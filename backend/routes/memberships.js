const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { MembershipPlan } = require('../models/models');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

const planSchema = z.object({
  name: z.string().min(2, 'Plan name must be at least 2 characters'),
  price: z.number().nonnegative('Price must be a positive number'),
  duration: z.number().int().positive('Duration must be at least 1 month'),
  features: z.array(z.string()).default([])
});

// @desc    Get all membership plans
// @route   GET /api/memberships
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const plans = await MembershipPlan.find({});
    res.json({ success: true, plans });
  } catch (error) {
    next(error);
  }
});

// @desc    Get specific membership plan by ID
// @route   GET /api/memberships/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const plan = await MembershipPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }
    res.json({ success: true, plan });
  } catch (error) {
    next(error);
  }
});

// @desc    Create a new membership plan
// @route   POST /api/memberships
// @access  Private/Admin
router.post('/', protect, authorize('admin'), validate(planSchema), async (req, res, next) => {
  try {
    const { name, price, duration, features } = req.body;
    const plan = await MembershipPlan.create({ name, price, duration, features });
    res.status(201).json({ success: true, plan });
  } catch (error) {
    next(error);
  }
});

// @desc    Update a membership plan
// @route   PUT /api/memberships/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), validate(planSchema), async (req, res, next) => {
  try {
    const { name, price, duration, features } = req.body;
    const plan = await MembershipPlan.findByIdAndUpdate(
      req.params.id,
      { name, price, duration, features },
      { new: true }
    );
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }
    res.json({ success: true, plan });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete a membership plan
// @route   DELETE /api/memberships/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const plan = await MembershipPlan.findByIdAndDelete(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }
    res.json({ success: true, message: 'Plan deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
