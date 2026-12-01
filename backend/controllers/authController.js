import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import validator from 'validator';
import { randomUUID } from 'node:crypto';
import User from '../models/userModel.js';

const fallbackPassword = await bcrypt.hash(randomUUID(), 10);
const changingPasswords = new Set();

// Register a customer and return their token.
export async function signup(req, res) {
  res.set('Cache-Control', 'no-store');
  try {
    let { name, email, address, password } = req.body || {};
    name = typeof name === 'string' ? name.trim() : '';
    email = typeof email === 'string' ? email.trim().toLowerCase() : '';
    address = typeof address === 'string' ? address.trim() : '';

    if ([...name].length < 20 || [...name].length > 60) {
      return res.json({ success: false, message: 'Name must be 20 to 60 characters.' });
    }
    if (email.length > 254 || !validator.isEmail(email)) {
      return res.json({ success: false, message: 'Enter a valid email address.' });
    }
    if (!address || [...address].length > 400) {
      return res.json({ success: false, message: 'Enter an address of up to 400 characters.' });
    }
    if (typeof password !== 'string' || !/^.{8,16}$/u.test(password) ||
        !/\p{Lu}/u.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
      return res.json({ success: false, message: 'Password must be 8 to 16 characters with an uppercase letter and a special character.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const account = await User.create({ name, email, password: hashedPassword, address, role: 'user' });
    const user = { id: account.id, name: account.name, email: account.email, address: account.address, role: account.role };
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ success: true, user, token });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.json({ success: false, message: 'This email address is already registered.' });
    }
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// Check the email and password for any role.
export async function login(req, res) {
  res.set('Cache-Control', 'no-store');
  try {
    let { email, password } = req.body || {};
    email = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!email || email.length > 254 || typeof password !== 'string' || Buffer.byteLength(password) > 72) {
      return res.json({ success: false, message: 'Email or password is incorrect.' });
    }

    const account = await User.findOne({ where: { email } });
    const correctPassword = await bcrypt.compare(password, account?.password || fallbackPassword);
    if (!account || !correctPassword) {
      return res.json({ success: false, message: 'Email or password is incorrect.' });
    }

    const user = { id: account.id, name: account.name, email: account.email, address: account.address, role: account.role };
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ success: true, user, token });
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// Return the signed-in user's profile.
export function getProfile(req, res) {
  res.json({ success: true, user: req.user });
}

// Confirm the old password before saving the new one.
export async function changePassword(req, res) {
  try {
    const { currentPassword, password } = req.body || {};
    if (typeof currentPassword !== 'string' || !currentPassword || Buffer.byteLength(currentPassword) > 72) {
      return res.json({ success: false, message: 'Enter your current password.' });
    }
    if (typeof password !== 'string' || !/^.{8,16}$/u.test(password) ||
        !/\p{Lu}/u.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
      return res.json({ success: false, message: 'Password must be 8 to 16 characters with an uppercase letter and a special character.' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user || !await bcrypt.compare(currentPassword, user.password)) {
      return res.json({ success: false, message: 'Current password is incorrect.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    if (changingPasswords.has(user.id)) {
      return res.json({ success: false, message: 'The password changed. Try again with your current password.' });
    }
    changingPasswords.add(user.id);
    try {
      const latestUser = await User.findByPk(user.id);
      if (!latestUser || latestUser.password !== user.password) {
        return res.json({ success: false, message: 'The password changed. Try again with your current password.' });
      }
      latestUser.password = hashedPassword;
      await latestUser.save();
    } finally {
      changingPasswords.delete(user.id);
    }
    res.json({ success: true, message: 'Password updated.' });
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}
