const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { Trainer, User } = require('../models/models');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

const trainerProfileSchema = z.object({
  specialization: z.string().optional(),
  bio: z.string().optional(),
  experience: z.number().optional(),
  availability: z.array(z.string()).optional(),
  image: z.string().optional()
});

// @desc    Get all trainers
// @route   GET /api/trainers
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const trainers = await Trainer.find({});
    
    // Enrich with user name and email
    const enrichedTrainers = await Promise.all(trainers.map(async (t) => {
      const user = await User.findById(t.user);
      return {
        _id: t._id,
        user: {
          _id: user?._id,
          name: user?.name,
          email: user?.email
        },
        specialization: t.specialization,
        bio: t.bio,
        experience: t.experience,
        rating: t.rating,
        availability: t.availability,
        image: t.image
      };
    }));

    res.json({ success: true, trainers: enrichedTrainers });
  } catch (error) {
    next(error);
  }
});

// @desc    Get trainer profile (by trainer user id or profile id)
// @route   GET /api/trainers/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    let trainer = await Trainer.findById(req.params.id);
    if (!trainer) {
      // Try searching by User ID
      trainer = await Trainer.findOne({ user: req.params.id });
    }
    
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }

    const user = await User.findById(trainer.user);

    res.json({
      success: true,
      trainer: {
        _id: trainer._id,
        user: {
          _id: user?._id,
          name: user?.name,
          email: user?.email
        },
        specialization: trainer.specialization,
        bio: trainer.bio,
        experience: trainer.experience,
        rating: trainer.rating,
        availability: trainer.availability,
        image: trainer.image
      }
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update trainer profile
// @route   PUT /api/trainers/profile
// @access  Private/Trainer
router.put('/profile', protect, authorize('trainer'), validate(trainerProfileSchema), async (req, res, next) => {
  try {
    const trainer = await Trainer.findOne({ user: req.user._id });
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Trainer profile not found' });
    }

    const { specialization, bio, experience, availability, image } = req.body;

    const updatedTrainer = await Trainer.findByIdAndUpdate(
      trainer._id,
      { specialization, bio, experience, availability, image },
      { new: true }
    );

    res.json({ success: true, trainer: updatedTrainer });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
