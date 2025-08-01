const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
const authMiddleware = require('../middleware/auth');

router.get('/summary', authMiddleware, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const summary = await Donation.aggregate([
      {
        $group: {
          _id: '$type',
          totalValue: { $sum: '$totalValue' },
          count: { $sum: 1 }
        }
      }
    ]);

    const statusBreakdown = await Donation.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      typeSummary: summary,
      statusBreakdown
    });
  } catch (err) { next(err); }
});

module.exports = router;