import 'dotenv/config';
import mongoose from 'mongoose';

const email = process.argv[2];

if (!email) {
  console.error('Usage: node scripts/make-admin.js tu@email.com');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);

const result = await mongoose.connection.db
  .collection('users')
  .updateOne({ email }, { $set: { role: 'admin' } });

if (result.matchedCount === 0) {
  console.error(`No user found with email: ${email}`);
} else {
  console.log(`✓ User ${email} is now admin`);
}

await mongoose.disconnect();
