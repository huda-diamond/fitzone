const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { Payment, Member, User, MembershipPlan } = require('../models/models');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

const createPaymentSchema = z.object({
  planId: z.string().min(1, 'Plan ID is required'),
  paymentMethod: z.string().optional().default('Credit Card')
});

// @desc    Get all payment transactions
// @route   GET /api/payments
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    let payments = [];

    if (req.user.role === 'admin') {
      payments = await Payment.find({});
    } else {
      payments = await Payment.find({ member: req.user._id });
    }

    // Enrich payment records
    const enrichedPayments = await Promise.all(payments.map(async (p) => {
      const user = await User.findById(p.member);
      const plan = await MembershipPlan.findById(p.plan);
      
      return {
        _id: p._id,
        amount: p.amount,
        paymentDate: p.paymentDate,
        paymentMethod: p.paymentMethod,
        status: p.status,
        member: {
          _id: p.member,
          name: user?.name || 'Unknown User',
          email: user?.email || ''
        },
        plan: {
          _id: p.plan,
          name: plan?.name || 'Deleted Plan'
        }
      };
    }));

    res.json({ success: true, payments: enrichedPayments });
  } catch (error) {
    next(error);
  }
});

// @desc    Process membership purchase payment
// @route   POST /api/payments
// @access  Private/Member
router.post('/', protect, authorize('member'), validate(createPaymentSchema), async (req, res, next) => {
  try {
    const { planId, paymentMethod } = req.body;

    // 1. Fetch Membership Plan details
    const plan = await MembershipPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Membership plan not found' });
    }

    // 2. Fetch Member profile
    const memberProfile = await Member.findOne({ user: req.user._id });
    if (!memberProfile) {
      return res.status(404).json({ success: false, message: 'Member profile not found' });
    }

    // 3. Create payment record
    const payment = await Payment.create({
      member: req.user._id,
      amount: plan.price,
      paymentMethod: paymentMethod || 'Credit Card',
      status: 'completed',
      plan: planId,
      paymentDate: new Date()
    });

    // 4. Update Member's subscription status
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + plan.duration);

    await Member.findByIdAndUpdate(memberProfile._id, {
      membershipPlan: planId,
      membershipStatus: 'active',
      startDate,
      endDate
    });

    res.status(201).json({
      success: true,
      message: 'Payment completed successfully. Membership is now active!',
      payment
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
