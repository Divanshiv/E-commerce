import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const email = process.argv[2];

if (!email) {
  console.error('Usage: node make-admin.js your@email.com');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const User = (await import('./src/models/User.js')).default;
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { role: 'admin' },
      { new: true }
    );
    if (user) {
      console.log(`✅ User ${user.email} is now an ADMIN`);
      console.log(`Name: ${user.name}`);
      console.log(`Role: ${user.role}`);
    } else {
      console.error(`❌ No user found with email: ${email}`);
      console.log('Create an account first at http://localhost:5173/login');
    }
    process.exit(0);
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
