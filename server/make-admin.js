// usage (from my-portfolio): node server/make-admin.js you@email.com
import './config/env.js';
import mongoose from 'mongoose';
import User from './models/User.js';

const email = process.argv[2]?.toLowerCase();
if (!email) {
  console.error('Usage: node server/make-admin.js you@email.com');
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
console.log(user ? `${user.email} is now admin` : 'User not found');
await mongoose.disconnect();
process.exit();