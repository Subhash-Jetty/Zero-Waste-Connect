const User = require('../models/User');
const Donation = require('../models/Donation');

// Assume io is globally available via the server instance
let io;

const initializeNotification = (socketIO) => {
  io = socketIO;
};

const sendNotification = async ({ type, donationId, location }) => {
  try {
    const donation = await Donation.findById(donationId).populate('userId');
    if (!donation) throw new Error('Donation not found');

    // Find nearby verified organizations within 10km
    const organizations = await User.find({
      role: 'organization',
      'organizationDetails.verified': true,
      location: {
        $geoWithin: {
          $centerSphere: [location.coordinates, 10 / 6378.1] // 10km radius in radians
        }
      }
    });

    // Emit real-time notifications
    organizations.forEach(org => {
      if (io) {
        io.to(`org_${org._id}`).emit('new_notification', {
          type,
          message: `New ${donation.type} donation available from ${donation.userId.name}`,
          donationId: donation._id,
          timestamp: new Date()
        });
      }
    });

    // Placeholder for email notifications (implement with a service like Nodemailer if needed)
    // await sendEmailNotifications(organizations, donation);
  } catch (err) {
    console.error('Notification error:', err.message);
    throw err;
  }
};

module.exports = { initializeNotification, sendNotification };