const mongoose = require('mongoose');
const { defineModel } = require('../config/db');

// User Model
const User = defineModel('User', {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['member', 'trainer', 'admin'], default: 'member' }
});

// Member Profile Model
const Member = defineModel('Member', {
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  membershipPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'MembershipPlan' },
  membershipStatus: { type: String, enum: ['active', 'inactive', 'pending'], default: 'inactive' },
  startDate: { type: Date },
  endDate: { type: Date },
  height: { type: Number }, // in cm
  weight: { type: Number }, // in kg
  phone: { type: String },
  gender: { type: String }
});

// Trainer Profile Model
const Trainer = defineModel('Trainer', {
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  bio: { type: String },
  experience: { type: Number }, // in years
  rating: { type: Number, default: 4.8 },
  availability: { type: [String], default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] }, // days available
  image: { type: String } // Image URL
});

// Membership Plan Model
const MembershipPlan = defineModel('MembershipPlan', {
  name: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: Number, required: true }, // in months
  features: { type: [String], default: [] }
});

// Booking Model
const Booking = defineModel('Booking', {
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // User role 'member'
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // User role 'trainer'
  date: { type: String, required: true }, // format: YYYY-MM-DD
  timeSlot: { type: String, required: true }, // e.g. "10:00 AM - 11:00 AM"
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  notes: { type: String }
});

// Payment Model
const Payment = defineModel('Payment', {
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, default: Date.now },
  paymentMethod: { type: String, default: 'Credit Card' },
  status: { type: String, enum: ['completed', 'failed', 'pending'], default: 'completed' },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: 'MembershipPlan', required: true }
});

module.exports = {
  User,
  Member,
  Trainer,
  MembershipPlan,
  Booking,
  Payment
};
