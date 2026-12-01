import bcrypt from 'bcrypt';
import validator from 'validator';
import User from '../models/userModel.js';
import Store from '../models/storeModel.js';
import Rating from '../models/ratingModel.js';

const pendingOwners = new Set();

// Count the users, stores, and ratings.
export async function getDashboard(req, res) {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();
    res.json({ success: true, totalUsers, totalStores, totalRatings });
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// Create a user with the role picked by the administrator.
export async function addUser(req, res) {
  try {
    let { name, email, address, password, role } = req.body || {};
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
    if (!['admin', 'user', 'owner'].includes(role)) {
      return res.json({ success: false, message: 'Choose a valid role.' });
    }
    if (typeof password !== 'string' || !/^.{8,16}$/u.test(password) ||
        !/\p{Lu}/u.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
      return res.json({ success: false, message: 'Password must be 8 to 16 characters with an uppercase letter and a special character.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, address, role });
    res.json({ success: true, id: user.id, message: 'User added.' });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.json({ success: false, message: 'This email address is already registered.' });
    }
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// Add a store and make sure the selected account is an owner.
export async function addStore(req, res) {
  try {
    let { name, email, address, ownerId } = req.body || {};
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
    if (!ownerId) return res.json({ success: false, message: 'Choose a store owner.' });
    if ((typeof ownerId !== 'number' && typeof ownerId !== 'string') ||
        !/^[1-9]\d*$/.test(String(ownerId)) || Number(ownerId) > 2147483647) {
      return res.json({ success: false, message: 'Invalid ID.' });
    }

    ownerId = Number(ownerId);
    const owner = await User.findOne({ where: { id: ownerId, role: 'owner' } });
    if (!owner) return res.json({ success: false, message: 'Choose a valid store owner.' });

    // Keep two requests from assigning the same owner at once.
    if (pendingOwners.has(ownerId)) {
      return res.json({ success: false, message: 'This owner already has a store.' });
    }
    pendingOwners.add(ownerId);
    try {
      const existingStore = await Store.findOne({ where: { ownerId } });
      if (existingStore) return res.json({ success: false, message: 'This owner already has a store.' });
      const store = await Store.create({ name, email, address, ownerId });
      res.json({ success: true, id: store.id, message: 'Store added.' });
    } finally {
      pendingOwners.delete(ownerId);
    }
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.json({ success: false, message: 'This owner already has a store.' });
    }
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// List users, with optional search, sorting, and available owner filters.
export async function getUsers(req, res) {
  try {
    const { sortBy = 'name', order = 'asc' } = req.query;
    if (!['name', 'email', 'address', 'role'].includes(sortBy) || !['asc', 'desc'].includes(order)) {
      return res.json({ success: false, message: 'Invalid sort option.' });
    }

    const name = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    const email = typeof req.query.email === 'string' ? req.query.email.trim() : '';
    const address = typeof req.query.address === 'string' ? req.query.address.trim() : '';
    let role = typeof req.query.role === 'string' ? req.query.role.trim() : '';
    if (!['', 'admin', 'user', 'owner'].includes(role)) {
      return res.json({ success: false, message: 'Choose a valid role.' });
    }

    const available = req.query.available === 'true';
    if (available) role = 'owner';

    const userList = await User.findAll({
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt', 'updatedAt'],
    });
    const assignedOwners = new Set();
    if (available) {
      const storeList = await Store.findAll();
      for (const store of storeList) assignedOwners.add(store.ownerId);
    }

    const users = userList.filter((user) => {
      return user.name.toLowerCase().includes(name.toLowerCase()) &&
        user.email.toLowerCase().includes(email.toLowerCase()) &&
        user.address.toLowerCase().includes(address.toLowerCase()) &&
        (!role || user.role === role) &&
        !assignedOwners.has(user.id);
    });

    // Keep the original role order when sorting by role.
    const roleOrder = ['admin', 'user', 'owner'];
    users.sort((first, second) => {
      if (first[sortBy] === second[sortBy]) return first.id - second.id;
      let comparison = first[sortBy] < second[sortBy] ? -1 : 1;
      if (sortBy === 'role') comparison = roleOrder.indexOf(first.role) - roleOrder.indexOf(second.role);
      return order === 'asc' ? comparison : -comparison;
    });
    res.json({ success: true, users });
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// Show one user's details and their store rating if they own a store.
export async function getUserDetails(req, res) {
  try {
    const id = req.params.id;
    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
      return res.json({ success: false, message: 'Invalid ID.' });
    }

    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt', 'updatedAt'],
    });
    if (!user) return res.json({ success: false, message: 'User not found.' });

    let ownerStore = null;
    if (user.role === 'owner') {
      const store = await Store.findOne({ where: { ownerId: user.id } });
      if (store) {
        const ratingList = await Rating.findAll({ where: { storeId: store.id } });
        let total = 0;
        for (const rating of ratingList) total += rating.rating;
        let averageRating = null;
        if (ratingList.length > 0) averageRating = Number((total / ratingList.length).toFixed(2));
        ownerStore = { name: store.name, averageRating };
      }
    }
    res.json({ success: true, user, ownerStore });
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// List stores and their average ratings.
export async function getStores(req, res) {
  try {
    const { sortBy = 'name', order = 'asc' } = req.query;
    if (!['name', 'email', 'address', 'averageRating'].includes(sortBy) || !['asc', 'desc'].includes(order)) {
      return res.json({ success: false, message: 'Invalid sort option.' });
    }

    const name = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    const email = typeof req.query.email === 'string' ? req.query.email.trim() : '';
    const address = typeof req.query.address === 'string' ? req.query.address.trim() : '';
    const role = typeof req.query.role === 'string' ? req.query.role.trim() : '';
    if (role && role !== 'owner') {
      return res.json({ success: false, message: 'Store listings can only filter by the owner role.' });
    }

    const storeList = await Store.findAll();
    const ratingList = await Rating.findAll();
    const showOwnerRole = req.query.includeOwnerRole === 'true';
    const ownerRoles = new Map();
    if (role || showOwnerRole) {
      const users = await User.findAll({ attributes: ['id', 'role'] });
      for (const user of users) ownerRoles.set(user.id, user.role);
    }

    const stores = [];
    for (const store of storeList) {
      if (!store.name.toLowerCase().includes(name.toLowerCase()) ||
          !store.email.toLowerCase().includes(email.toLowerCase()) ||
          !store.address.toLowerCase().includes(address.toLowerCase())) continue;
      const ownerRole = ownerRoles.get(store.ownerId) ?? null;
      if (role && ownerRole !== role) continue;

      let total = 0;
      let count = 0;
      for (const rating of ratingList) {
        if (rating.storeId === store.id) {
          total += rating.rating;
          count++;
        }
      }

      const storeData = {
        id: store.id, name: store.name, address: store.address, email: store.email,
        averageRating: count ? total / count : null,
      };
      if (showOwnerRole) storeData.ownerRole = ownerRole;
      stores.push(storeData);
    }

    // Sort the stores before rounding the averages for display.
    stores.sort((first, second) => {
      if (first[sortBy] === second[sortBy]) return first.id - second.id;
      if (first[sortBy] === null) return 1;
      if (second[sortBy] === null) return -1;
      const comparison = first[sortBy] < second[sortBy] ? -1 : 1;
      return order === 'asc' ? comparison : -comparison;
    });
    for (const store of stores) {
      if (store.averageRating !== null) store.averageRating = Number(store.averageRating.toFixed(2));
    }
    res.json({ success: true, stores });
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}
