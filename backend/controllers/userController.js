import Store from '../models/storeModel.js';
import Rating from '../models/ratingModel.js';

const pendingRatings = new Map();

// List stores with their average rating and this customer's rating.
export async function getStores(req, res) {
  try {
    const { sortBy = 'name', order = 'asc' } = req.query;
    if (!['name', 'address', 'averageRating', 'myRating'].includes(sortBy) || !['asc', 'desc'].includes(order)) {
      return res.json({ success: false, message: 'Invalid sort option.' });
    }
    const name = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    const address = typeof req.query.address === 'string' ? req.query.address.trim() : '';

    const storeList = await Store.findAll();
    const ratingList = await Rating.findAll();
    const stores = [];

    for (const store of storeList) {
      if (!store.name.toLowerCase().includes(name.toLowerCase()) ||
          !store.address.toLowerCase().includes(address.toLowerCase())) continue;

      let total = 0;
      let count = 0;
      let myRating = null;
      for (const rating of ratingList) {
        if (rating.storeId !== store.id) continue;
        total += rating.rating;
        count++;
        if (rating.userId === req.user.id) myRating = rating.rating;
      }

      stores.push({
        id: store.id, name: store.name, address: store.address, email: store.email,
        averageRating: count ? total / count : null, myRating,
      });
    }

    // Sort the directory and leave missing ratings at the end.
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

// Create a rating or update the existing one for the same store.
export async function rateStore(req, res) {
  try {
    const { storeId, rating } = req.body || {};
    if ((typeof storeId !== 'number' && typeof storeId !== 'string') ||
        !/^[1-9]\d*$/.test(String(storeId)) || Number(storeId) > 2147483647) {
      return res.json({ success: false, message: 'Invalid ID.' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.json({ success: false, message: 'Choose a rating from 1 to 5.' });
    }

    const store = await Store.findByPk(storeId);
    if (!store) return res.json({ success: false, message: 'Store not found.' });

    const userId = req.user.id;
    const key = userId + ':' + store.id;
    // Let any earlier save for this user and store finish first.
    while (pendingRatings.has(key)) await pendingRatings.get(key);
    let finish;
    pendingRatings.set(key, new Promise((resolve) => { finish = resolve; }));

    try {
      const existingRating = await Rating.findOne({ where: { userId, storeId: store.id } });
      if (existingRating) {
        existingRating.rating = rating;
        await existingRating.save();
      } else {
        await Rating.create({ userId, storeId: store.id, rating });
      }
    } finally {
      pendingRatings.delete(key);
      finish();
    }

    res.json({ success: true, message: 'Rating saved.' });
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}
