const express = require('express');
const router = express.Router();
const { User, Member, Trainer, Booking, Payment, MembershipPlan } = require('../models/models');
const { protect, authorize } = require('../middleware/auth');

// @desc    Get dashboard metrics & statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', protect, authorize('admin'), async (req, res, next) => {
  try {
    // 1. Core metrics counts
    const users = await User.find({});
    const members = await Member.find({});
    const trainers = await Trainer.find({});
    const bookings = await Booking.find({});
    const payments = await Payment.find({});

    const totalUsers = users.length;
    const totalTrainers = trainers.length;
    
    const activeMembersCount = members.filter(m => m.membershipStatus === 'active').length;
    const totalMembersCount = members.length;

    // Revenue calculation
    const totalRevenue = payments
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0);

    // Bookings summary
    const bookingsSummary = {
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'pending').length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length
    };

    // 2. Recent Bookings (limit 5)
    const sortedBookings = [...bookings]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    const recentBookings = await Promise.all(sortedBookings.map(async (b) => {
      const memberUser = await User.findById(b.member);
      const trainerUser = await User.findById(b.trainer);
      return {
        _id: b._id,
        date: b.date,
        timeSlot: b.timeSlot,
        status: b.status,
        memberName: memberUser?.name || 'Unknown',
        trainerName: trainerUser?.name || 'Unknown'
      };
    }));

    // 3. Recent Payments (limit 5)
    const sortedPayments = [...payments]
      .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))
      .slice(0, 5);

    const recentPayments = await Promise.all(sortedPayments.map(async (p) => {
      const user = await User.findById(p.member);
      const plan = await MembershipPlan.findById(p.plan);
      return {
        _id: p._id,
        amount: p.amount,
        paymentDate: p.paymentDate,
        memberName: user?.name || 'Unknown',
        planName: plan?.name || 'Plan'
      };
    }));

    // 4. Membership Plans Popularity
    const planCounts = {};
    for (let m of members) {
      if (m.membershipPlan) {
        planCounts[m.membershipPlan] = (planCounts[m.membershipPlan] || 0) + 1;
      }
    }

    const plans = await MembershipPlan.find({});
    const planPopularity = plans.map(p => ({
      name: p.name,
      value: planCounts[p._id] || 0,
      price: p.price
    }));

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalMembers: totalMembersCount,
        activeMembers: activeMembersCount,
        totalTrainers,
        totalRevenue,
        bookings: bookingsSummary,
        recentBookings,
        recentPayments,
        planPopularity
      }
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private/Admin
router.get('/users', protect, authorize('admin'), async (req, res, next) => {
  try {
    const users = await User.find({});
    const cleanedUsers = users.map(({ password, ...u }) => u);
    res.json({ success: true, users: cleanedUsers });
  } catch (error) {
    next(error);
  }
});

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
router.put('/users/:id/role', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['member', 'trainer', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid user role' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Role changed
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    // Sync profiles
    if (role === 'trainer') {
      const trainerExists = await Trainer.findOne({ user: user._id });
      if (!trainerExists) {
        await Trainer.create({
          user: user._id,
          specialization: 'General Fitness',
          bio: 'Gym trainer',
          experience: 1,
          availability: ['Monday', 'Wednesday', 'Friday'],
          image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=400'
        });
      }
      // Delete member profile if exists
      await Member.deleteMany({ user: user._id });
    } else if (role === 'member') {
      const memberExists = await Member.findOne({ user: user._id });
      if (!memberExists) {
        await Member.create({
          user: user._id,
          membershipStatus: 'inactive'
        });
      }
      // Delete trainer profile if exists
      await Trainer.deleteMany({ user: user._id });
    } else if (role === 'admin') {
      // Admins don't strictly require member/trainer profiles
      await Trainer.deleteMany({ user: user._id });
      await Member.deleteMany({ user: user._id });
    }

    res.json({
      success: true,
      message: `User role updated successfully to ${role}`,
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
