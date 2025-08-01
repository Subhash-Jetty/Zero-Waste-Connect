const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
const User = require('../models/User'); // Required to update user's donation list
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

// Create donation
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { amount, type, paymentMethod, notes, anonymous } = req.body;

    const donation = new Donation({
      user: req.user.id,
      amount,
      type,
      paymentMethod,
      notes,
      anonymous,
      status: 'approved' // Set default status to 'approved'
    });

    await donation.save();

    // Link donation to user
    await User.findByIdAndUpdate(req.user.id, {
      $push: { donations: donation._id }
    });

    res.status(201).json(donation);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get current user's donations
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const donations = await Donation.find({ user: req.user.id })
      .sort('-createdAt')
      .populate('user', 'name email');

    res.json(donations);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all donations (admin only)
router.get('/', [authMiddleware, adminMiddleware], async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;

    const donations = await Donation.find(query)
      .sort('-createdAt')
      .populate('user', 'name email')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Donation.countDocuments(query);

    res.json({
      donations,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page)
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update donation status (admin only)
router.patch('/:id/status', [authMiddleware, adminMiddleware], async (req, res) => {
  try {
    const { status } = req.body;

    const donation = await Donation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email');

    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    res.json(donation);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
