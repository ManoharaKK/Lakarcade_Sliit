/**
 * Create an admin user in MongoDB (password is hashed by the Admin model).
 *
 * Usage (from server/):
 *   node scripts/createAdmin.js <username> <password>
 *
 * Requires: MONGODB_URI and ADMIN_SETUP_SECRET in .env (setup secret is not used here;
 * this script is for trusted server-side use only).
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

async function main() {
  const [, , usernameArg, passwordArg] = process.argv;
  if (!usernameArg || !passwordArg) {
    console.error('Usage: node scripts/createAdmin.js <username> <password>');
    process.exit(1);
  }

  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const username = String(usernameArg).trim().toLowerCase();

  const existing = await Admin.findOne({ username });
  if (existing) {
    console.error('Admin with this username already exists.');
    process.exit(1);
  }

  await new Admin({ username, password: passwordArg }).save();
  console.log('Admin created:', username);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
