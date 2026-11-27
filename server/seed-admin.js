import './config/env.js';
import mongoose from 'mongoose';
import User from './models/User.js';

const ADMIN = {
  name: 'Administrator',
  email: process.env.ADMIN_EMAIL || 'admin@portfolio.com',
  password: process.env.ADMIN_PASSWORD || 'Admin123!',
  role: 'admin',
};

await mongoose.connect(process.env.MONGO_URI);

const existing = await User.findOne({ email: ADMIN.email.toLowerCase() });

if (existing) {
  existing.role = 'admin';
  existing.password = ADMIN.password; // re-hashed by the pre('save') hook
  await existing.save();
  console.log(`Admin updated: ${ADMIN.email}`);
} else {
  await User.create(ADMIN);
  console.log(`Admin created: ${ADMIN.email}`);
}

await mongoose.disconnect();
process.exit();