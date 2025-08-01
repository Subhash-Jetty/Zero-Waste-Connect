const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  amount: { 
    type: Number, 
    required: true 
  },
  type: { 
    type: String, 
    enum: ['Food', 'Money', 'Clothes', 'Others'],
    default: 'Money',
    required: true 
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Completed', 'Rejected'], // Allow multiple statuses
    default: 'Approved' // or use 'Pending' if you want admin approval before approval
  },
  paymentMethod: {
    type: String,
    enum: ['Credit Card', 'PayPal', 'Bank Transfer', 'Cash', 'Other'],
    default: 'Credit Card'
  },
  notes: { 
    type: String 
  },
  anonymous: { 
    type: Boolean, 
    default: false 
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual property to format date
DonationSchema.virtual('formattedDate').get(function () {
  return this.createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

module.exports = mongoose.model('Donation', DonationSchema);
