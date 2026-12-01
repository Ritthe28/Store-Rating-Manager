import Store from '../models/storeModel.js';
import Rating from '../models/ratingModel.js';
import User from '../models/userModel.js';

// Show the owner's store, its average rating, and the customers who rated it.
export async function getDashboard(req, res) {
  try {
    const { sortBy = 'name', order = 'asc' } = req.query;
    if (!['name', 'email', 'rating'].includes(sortBy) || !['asc', 'desc'].includes(order)) {
      return res.json({ success: false, message: 'Invalid sort option.' });
    }
    const store = await Store.findOne({ where: { ownerId: req.user.id } });
    if (!store) return res.json({ success: true, store: null, averageRating: null, raters: [] });

    const ratingList = await Rating.findAll({ where: { storeId: store.id } });
    const raters = [];
    let total = 0;
    for (const rating of ratingList) {
      const user = await User.findByPk(rating.userId, { attributes: ['id', 'name', 'email'] });
      if (!user) continue;
      total += rating.rating;
      raters.push({ id: user.id, name: user.name, email: user.email, rating: rating.rating, ratingId: rating.id });
    }
    // Sort the raters by the requested column.
    raters.sort((first, second) => {
      if (first[sortBy] === second[sortBy]) return first.ratingId - second.ratingId;
      const comparison = first[sortBy] < second[sortBy] ? -1 : 1;
      return order === 'asc' ? comparison : -comparison;
    });
    for (const rater of raters) delete rater.ratingId;

    let averageRating = null;
    if (raters.length > 0) averageRating = Number((total / raters.length).toFixed(2));

    res.json({ success: true, store, averageRating, raters });
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}
