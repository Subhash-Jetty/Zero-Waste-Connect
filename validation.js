const Joi = require('joi');

const donationSchema = Joi.object({
  type: Joi.string().valid('food', 'money', 'volunteer').required(),
  foodItems: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      category: Joi.string().valid('perishable', 'non-perishable', 'prepared').required(),
      quantity: Joi.number().positive().required(),
      unit: Joi.string().valid('kg', 'liters', 'units').required(),
      expiryDate: Joi.date().optional()
    })
  ).when('type', { is: 'food', then: Joi.required() }),
  monetaryAmount: Joi.number().positive().when('type', { is: 'money', then: Joi.required() }),
  volunteerHours: Joi.number().positive().when('type', { is: 'volunteer', then: Joi.required() }),
  pickupLocation: Joi.object({
    lat: Joi.number().required(),
    lng: Joi.number().required()
  }).when('type', { is: 'food', then: Joi.required() }),
  notes: Joi.string().max(500).optional()
});

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('donor', 'organization').optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

module.exports = {
  validateDonation: (data) => donationSchema.validate(data),
  validateRegister: (data) => registerSchema.validate(data),
  validateLogin: (data) => loginSchema.validate(data)
};