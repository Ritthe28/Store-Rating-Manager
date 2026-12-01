import bcrypt from 'bcrypt';
import validator from 'validator';
import sequelize from './config/db.js';
import User from './models/userModel.js';

const email = (process.env.ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || 'Admin@123';

try {
  if (email.length > 254 || !validator.isEmail(email)) {
    throw new Error('Enter a valid ADMIN_EMAIL.');
  }
  if (!/^.{8,16}$/u.test(password) || !/\p{Lu}/u.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
    throw new Error('ADMIN_PASSWORD needs 8 to 16 characters, an uppercase letter and a special character.');
  }

  const admin = await User.findOne({ where: { email } });
  if (!admin) {
    await User.create({
      name: 'System Administrator',
      email,
      password: await bcrypt.hash(password, 10),
      address: 'Platform office',
      role: 'admin',
    });
  } else if (admin.role !== 'admin') {
    throw new Error('The admin email already belongs to a different role.');
  }
} catch (error) {
  console.error('Could not seed the database:', error.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
