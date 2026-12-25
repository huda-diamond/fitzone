require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { connectDB, getIsConnectedToMongo } = require('./config/db');
const { User, Trainer, Member, MembershipPlan } = require('./models/models');
const { errorHandler } = require('./middleware/errorHandler');

// Initialize Express app
const app = express();

// Standard Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Import Router Files
const authRouter = require('./routes/auth');
const membersRouter = require('./routes/members');
const trainersRouter = require('./routes/trainers');
const membershipsRouter = require('./routes/memberships');
const bookingsRouter = require('./routes/bookings');
const paymentsRouter = require('./routes/payments');
const adminRouter = require('./routes/admin');

// Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/members', membersRouter);
app.use('/api/trainers', trainersRouter);
app.use('/api/memberships', membershipsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/admin', adminRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'FitZone API is healthy and running',
    database: getIsConnectedToMongo() ? 'MongoDB Connected' : 'Local JSON File DB Active'
  });
});

// Register Global Error Handler
app.use(errorHandler);

// Seed Database Function
const seedDatabase = async () => {
  try {
    // 1. Seed Membership Plans if empty
    const existingPlans = await MembershipPlan.find({});
    let basicPlanId, premiumPlanId, vipPlanId;
    
    if (existingPlans.length === 0) {
      console.log('Seeding default membership plans...');
      const basic = await MembershipPlan.create({
        name: 'Basic Plan',
        price: 29.99,
        duration: 1,
        features: ['Full access to cardio & weight room', 'Standard locker room access', '1 free physical evaluation']
      });
      const premium = await MembershipPlan.create({
        name: 'Premium Elite Plan',
        price: 79.99,
        duration: 3,
        features: ['All cardio & weight room access', 'Unlimited group fitness classes', '3 personal training sessions', 'Luxury towel service']
      });
      const vip = await MembershipPlan.create({
        name: 'VIP Unlimited Year',
        price: 249.99,
        duration: 12,
        features: ['24/7 keycard gym access', 'Unlimited personal trainer booking', 'Access to sauna & steam room', 'Monthly body composition scans', '15% discount at juice bar']
      });
      basicPlanId = basic._id;
      premiumPlanId = premium._id;
      vipPlanId = vip._id;
      console.log('Membership plans seeded.');
    } else {
      basicPlanId = existingPlans[0]?._id;
      premiumPlanId = existingPlans[1]?._id;
      vipPlanId = existingPlans[2]?._id;
    }

    // 2. Seed Users & Profiles if empty
    const existingUsers = await User.find({});
    if (existingUsers.length === 0) {
      console.log('Seeding default users (Admin, Trainers, and Member)...');
      
      const salt = await bcrypt.genSalt(10);
      
      // Hash passwords
      const adminPass = await bcrypt.hash('adminpassword', salt);
      const trainerPass = await bcrypt.hash('trainerpassword', salt);
      const memberPass = await bcrypt.hash('memberpassword', salt);

      // Seed Admin
      const adminUser = await User.create({
        name: 'Muna Admin',
        email: 'admin@fitzone.com',
        password: adminPass,
        role: 'admin'
      });
      console.log(`Admin user created: email: admin@fitzone.com, password: adminpassword`);

      // Seed Trainer 1
      const trainer1User = await User.create({
        name: 'huda',
        email: 'huda@fitzone.com',
        password: trainerPass,
        role: 'trainer'
      });
      await Trainer.create({
        user: trainer1User._id,
        specialization: 'Strength & Conditioning',
        bio: 'Certified strength coach with 6+ years of experience helping clients build muscle and burn fat.',
        experience: 6,
        rating: 4.9,
        availability: ['Monday', 'Wednesday', 'Friday'],
        image: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&q=80&w=400'
      });

      // Seed Trainer 2
      const trainer2User = await User.create({
        name: 'happy',
        email: 'happy@fitzone.com',
        password: trainerPass,
        role: 'trainer'
      });
      await Trainer.create({
        user: trainer2User._id,
        specialization: 'Yoga & Pilates',
        bio: 'Vinyasa yoga trainer dedicated to improving flexibility, core stability, and mental mindfulness.',
        experience: 4,
        rating: 4.8,
        availability: ['Tuesday', 'Thursday', 'Saturday'],
        image: 'https://images.unsplash.com/photo-1548690312-e3b507d8c110?auto=format&fit=crop&q=80&w=400'
      });
      console.log('Trainers seeded.');

      // Seed Member
      const memberUser = await User.create({
        name: 'abdale',
        email: 'abdale@fitzone.com',
        password: memberPass,
        role: 'member'
      });
      
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1); // 1 month plan

      await Member.create({
        user: memberUser._id,
        membershipPlan: basicPlanId,
        membershipStatus: 'active',
        startDate,
        endDate,
        phone: '+1 555-019-2834',
        gender: 'male',
        height: 168,
        weight: 62
      });
      console.log(`Member user created: email: abdale@fitzone.com, password: memberpassword`);
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

// Start Server Function
const startServer = async () => {
  // Connect to DB
  await connectDB();
  
  // Run seeds
  await seedDatabase();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`FitZone Gym Backend running on port ${PORT}`);
  });
};

startServer();
