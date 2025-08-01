const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// Get donation statistics
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Total donations
    const totalResult = await Donation.aggregate([
      { $match: { user: userId, status: 'Approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalAmount = totalResult.length ? totalResult[0].total : 0;
    
    // Current month donations
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const monthResult = await Donation.aggregate([
      { 
        $match: { 
          user: userId, 
          status: 'Approved',
          createdAt: { $gte: startOfMonth }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const monthAmount = monthResult.length ? monthResult[0].total : 0;
    
    // Count by type
    const foodCount = await Donation.countDocuments({ 
      user: userId, 
      type: 'Food',
      status: 'Approved'
    });
    
    const clothesCount = await Donation.countDocuments({ 
      user: userId, 
      type: 'Clothes',
      status: 'Approved'
    });
    
    // Monthly data for chart
    const monthlyData = await Donation.aggregate([
      { $match: { user: userId, status: 'Approved' } },
      { 
        $group: {
          _id: { $month: '$createdAt' },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);
    
    // Format monthly data for chart
    const formattedMonthlyData = Array(12).fill(0);
    monthlyData.forEach(item => {
      formattedMonthlyData[item._id - 1] = item.total;
    });
    
    res.json({
      totalAmount,
      monthAmount,
      foodCount,
      clothesCount,
      monthlyData: formattedMonthlyData
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin stats
router.get('/admin', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    // Total users
    const totalUsers = await User.countDocuments();
    
    // Total donations
    const totalResult = await Donation.aggregate([
      { $match: { status: 'Approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalAmount = totalResult.length ? totalResult[0].total : 0;
    
    // Current month donations
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const monthResult = await Donation.aggregate([
      { 
        $match: { 
          status: 'Approved',
          createdAt: { $gte: startOfMonth }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const monthAmount = monthResult.length ? monthResult[0].total : 0;
    
    res.json({
      totalUsers,
      totalAmount,
      monthAmount
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;