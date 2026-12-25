const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { Member, User, MembershipPlan } = require('../models/models');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

const updateProfileSchema = z.object({
  phone: z.string().optional(),
  gender: z.string().optional(),
  height: z.number().positive().optional(),
  weight: z.number().positive().optional()
});

// @desc    Get all members list (Admin only)
// @route   GET /api/members
// @access  Private/Admin
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const members = await Member.find({});
    
    // Enrich with user name and email, and plan name
    const enrichedMembers = await Promise.all(members.map(async (m) => {
      const user = await User.findById(m.user);
      let planName = 'None';
      if (m.membershipPlan) {
        const plan = await MembershipPlan.findById(m.membershipPlan);
        if (plan) planName = plan.name;
      }
      return {
        _id: m._id,
        user: {
          _id: user?._id,
          name: user?.name,
          email: user?.email
        },
        membershipPlan: m.membershipPlan,
        planName,
        membershipStatus: m.membershipStatus,
        startDate: m.startDate,
        endDate: m.endDate,
        phone: m.phone,
        gender: m.gender,
        height: m.height,
        weight: m.weight
      };
    }));

    res.json({ success: true, members: enrichedMembers });
  } catch (error) {
    next(error);
  }
});

// @desc    Get current logged in member's profile
// @route   GET /api/members/profile
// @access  Private
router.get('/profile', protect, async (req, res, next) => {
  try {
    const member = await Member.findOne({ user: req.user._id });
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member profile not found' });
    }

    let planDetails = null;
    if (member.membershipPlan) {
      planDetails = await MembershipPlan.findById(member.membershipPlan);
    }

    res.json({
      success: true,
      member: {
        ...member,
        planDetails
      }
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update member profile details
// @route   PUT /api/members/profile
// @access  Private
router.put('/profile', protect, validate(updateProfileSchema), async (req, res, next) => {
  try {
    const member = await Member.findOne({ user: req.user._id });
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member profile not found' });
    }

    const { phone, gender, height, weight } = req.body;
    
    const updatedMember = await Member.findByIdAndUpdate(
      member._id,
      { phone, gender, height, weight },
      { new: true }
    );

    res.json({ success: true, member: updatedMember });
  } catch (error) {
    next(error);
  }
});

// @desc    Update membership status (Admin only)
// @route   PUT /api/members/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const updateFields = { membershipStatus: status };
    if (status === 'active' && !member.startDate) {
      updateFields.startDate = new Date();
      // Calculate end date based on plan (default 1 month if none)
      let durationMonths = 1;
      if (member.membershipPlan) {
        const plan = await MembershipPlan.findById(member.membershipPlan);
        if (plan) durationMonths = plan.duration;
      }
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + durationMonths);
      updateFields.endDate = endDate;
    }

    const updatedMember = await Member.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    );

    res.json({ success: true, member: updatedMember });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
