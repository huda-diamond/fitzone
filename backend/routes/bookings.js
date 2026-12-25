const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { Booking, User, Member, Trainer } = require('../models/models');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

const bookingSchema = z.object({
  trainerId: z.string().min(1, 'Trainer ID is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  timeSlot: z.string().min(1, 'Time slot is required'),
  notes: z.string().optional()
});

const statusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled'])
});

// @desc    Get all bookings (filtered based on user role)
// @route   GET /api/bookings
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    let bookings = [];

    if (req.user.role === 'admin') {
      bookings = await Booking.find({});
    } else if (req.user.role === 'trainer') {
      bookings = await Booking.find({ trainer: req.user._id });
    } else {
      bookings = await Booking.find({ member: req.user._id });
    }

    // Enrich booking data with member & trainer details
    const enrichedBookings = await Promise.all(bookings.map(async (b) => {
      const memberUser = await User.findById(b.member);
      const trainerUser = await User.findById(b.trainer);
      const trainerProfile = await Trainer.findOne({ user: b.trainer });
      
      return {
        _id: b._id,
        date: b.date,
        timeSlot: b.timeSlot,
        status: b.status,
        notes: b.notes,
        createdAt: b.createdAt,
        member: {
          _id: b.member,
          name: memberUser?.name || 'Unknown Member',
          email: memberUser?.email || ''
        },
        trainer: {
          _id: b.trainer,
          name: trainerUser?.name || 'Unknown Trainer',
          specialization: trainerProfile?.specialization || 'Fitness'
        }
      };
    }));

    res.json({ success: true, bookings: enrichedBookings });
  } catch (error) {
    next(error);
  }
});

// @desc    Create a new booking session
// @route   POST /api/bookings
// @access  Private/Member
router.post('/', protect, authorize('member'), validate(bookingSchema), async (req, res, next) => {
  try {
    const { trainerId, date, timeSlot, notes } = req.body;

    // 1. Verify trainer exists and is actually a trainer
    const trainerUser = await User.findById(trainerId);
    if (!trainerUser || trainerUser.role !== 'trainer') {
      return res.status(404).json({ success: false, message: 'Trainer not found or user is not a trainer' });
    }

    // 2. Check if member has active membership
    const memberProfile = await Member.findOne({ user: req.user._id });
    if (!memberProfile || memberProfile.membershipStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Booking denied. You must have an ACTIVE membership to book training sessions.'
      });
    }

    // 3. Prevent double booking for the same member at the same date & time slot
    const existingMemberBooking = await Booking.findOne({
      member: req.user._id,
      date,
      timeSlot,
      status: { $ne: 'cancelled' }
    });
    if (existingMemberBooking) {
      return res.status(400).json({ success: false, message: 'You already have a training session booked at this time' });
    }

    // 4. Prevent trainer from being double booked
    const existingTrainerBooking = await Booking.findOne({
      trainer: trainerId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' }
    });
    if (existingTrainerBooking) {
      return res.status(400).json({ success: false, message: 'Trainer is already booked during this time slot' });
    }

    // Create booking
    const booking = await Booking.create({
      member: req.user._id,
      trainer: trainerId,
      date,
      timeSlot,
      notes: notes || '',
      status: 'pending'
    });

    res.status(201).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
});

// @desc    Update booking status (Members cancel, Trainers confirm/cancel, Admin all)
// @route   PUT /api/bookings/:id/status
// @access  Private
router.put('/:id/status', protect, validate(statusSchema), async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Role checks
    if (req.user.role === 'member') {
      // Members can only CANCEL their own bookings
      if (booking.member !== req.user._id) {
        return res.status(403).json({ success: false, message: 'Not authorized to change this booking' });
      }
      if (status !== 'cancelled') {
        return res.status(400).json({ success: false, message: 'Members can only cancel booking sessions' });
      }
    } else if (req.user.role === 'trainer') {
      // Trainers can only update bookings assigned to them
      if (booking.trainer !== req.user._id) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this session' });
      }
    }

    // Update status
    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({ success: true, booking: updatedBooking });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete booking (Admin only)
// @route   DELETE /api/bookings/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, message: 'Booking deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
