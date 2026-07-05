require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/privacyguard-ai');

    const adminExists = await User.findOne({ email: 'admin@privacyguard.ai' });
    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: 'admin@privacyguard.ai',
        password: 'admin123',
        role: 'admin',
        organization: 'PrivacyGuard AI',
      });
      console.log('Admin user created: admin@privacyguard.ai / admin123');
    }

    const demoExists = await User.findOne({ email: 'demo@privacyguard.ai' });
    if (!demoExists) {
      await User.create({
        name: 'Demo User',
        email: 'demo@privacyguard.ai',
        password: 'demo123',
        role: 'user',
        organization: 'Demo Corp',
      });
      console.log('Demo user created: demo@privacyguard.ai / demo123');
    }

    console.log('Seed completed');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
