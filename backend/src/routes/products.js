const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const { authenticate, optionalAuth } = require('../middleware/auth');

const router = express.Router();

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { category, region, search, featured, seller_id, sort = 'newest' } = req.query;

    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (region && region !== 'All') {
      filter.region = { $regex: region.trim(), $options: 'i' };
    }
    if (featured === '1' || featured === 'true') {
      filter.is_featured = true;
    }
    if (seller_id && isValidObjectId(seller_id)) {
      filter.seller_id = seller_id;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { cultural_story: regex },
        { region: regex },
        { artisan_name: regex },
      ];
    }

    let sortObj = { is_featured: -1, created_at: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };

    const docs = await Product.find(filter)
      .populate('seller_id', 'avatar_color craft_specialty bio')
      .sort(sortObj);

    let wishlistedIds = new Set();
    if (req.user && isValidObjectId(req.user.id)) {
      const user = await User.findById(req.user.id).select('wishlist');
      if (user && Array.isArray(user.wishlist)) {
        wishlistedIds = new Set(user.wishlist.map((id) => String(id)));
      }
    }

    const products = docs.map((doc) => {
      const json = doc.toJSON();
      return {
        ...json,
        is_wishlisted: wishlistedIds.has(json.id),
      };
    });

    return res.json({ status: 'success', data: { products } });
  } catch (err) {
    console.error('List products error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to load crafts.' });
  }
});

router.get('/artisans/list', async (_req, res) => {
  try {
    const artisans = await User.find({ role: 'artisan' }).select(
      'name region craft_specialty bio avatar_color'
    );

    const counts = await Product.aggregate([
      { $group: { _id: '$seller_id', craft_count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.craft_count]));

    const result = artisans
      .map((a) => {
        const json = a.toJSON();
        return {
          ...json,
          craft_count: countMap.get(json.id) || 0,
        };
      })
      .sort((a, b) => b.craft_count - a.craft_count);

    return res.json({ status: 'success', data: { artisans: result } });
  } catch (err) {
    console.error('List artisans error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to load artisans.' });
  }
});

router.get('/wishlist/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist');
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found.' });
    }

    const products = (user.wishlist || []).map((doc) => ({
      ...doc.toJSON(),
      is_wishlisted: true,
    }));

    return res.json({ status: 'success', data: { products } });
  } catch (err) {
    console.error('Wishlist fetch error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to load wishlist.' });
  }
});

router.post('/wishlist/:productId', authenticate, async (req, res) => {
  try {
    const { productId } = req.params;
    if (!isValidObjectId(productId)) {
      return res.status(404).json({ status: 'error', message: 'Craft not found.' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Craft not found.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found.' });
    }

    const idx = user.wishlist.findIndex((id) => String(id) === String(productId));
    if (idx >= 0) {
      user.wishlist.splice(idx, 1);
      await user.save();
      return res.json({
        status: 'success',
        message: 'Removed from saved crafts.',
        data: { is_wishlisted: false },
      });
    }

    user.wishlist.push(product._id);
    await user.save();
    return res.json({
      status: 'success',
      message: 'Saved to your cultural wishlist.',
      data: { is_wishlisted: true },
    });
  } catch (err) {
    console.error('Wishlist toggle error:', err);
    return res.status(500).json({ status: 'error', message: 'Could not update wishlist.' });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ status: 'error', message: 'Craft item not found.' });
    }

    const product = await Product.findById(req.params.id).populate(
      'seller_id',
      'avatar_color craft_specialty bio'
    );
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Craft item not found.' });
    }

    let isWishlisted = false;
    if (req.user && isValidObjectId(req.user.id)) {
      const user = await User.findById(req.user.id).select('wishlist');
      isWishlisted = Boolean(
        user?.wishlist?.some((id) => String(id) === String(product._id))
      );
    }

    return res.json({
      status: 'success',
      data: { product: { ...product.toJSON(), is_wishlisted: isWishlisted } },
    });
  } catch (err) {
    console.error('Get product error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to load craft details.' });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User account not found.' });
    }

    if (user.role !== 'artisan') {
      return res.status(403).json({
        status: 'error',
        message:
          'Only Artisan Seller accounts can list crafts. Activate Artisan Studio in your profile.',
      });
    }

    const {
      title,
      description,
      cultural_story,
      category,
      region,
      price,
      stock = 1,
      image_url,
      materials = '',
    } = req.body;

    if (!title || !description || !cultural_story || !category || !region || !price) {
      return res.status(400).json({
        status: 'error',
        message: 'Please fill in title, description, cultural story, category, region, and price.',
      });
    }

    const numericPrice = Number(price);
    const numericStock = Math.max(0, parseInt(stock, 10) || 1);
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Price must be a valid positive amount in ₹.',
      });
    }

    const safeImageUrl =
      image_url && image_url.trim() ? image_url.trim() : '/images/terracotta-vase.svg';

    const created = await Product.create({
      seller_id: user._id,
      title: title.trim(),
      description: description.trim(),
      cultural_story: cultural_story.trim(),
      category: category.trim(),
      region: region.trim(),
      artisan_name: user.name,
      price: numericPrice,
      stock: numericStock,
      image_url: safeImageUrl,
      materials: materials.trim(),
      is_featured: false,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Your handmade craft is now live on Kalakriti!',
      data: { product: created.toJSON() },
    });
  } catch (err) {
    console.error('Create product error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to publish craft listing.' });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ status: 'error', message: 'Craft not found.' });
    }

    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ status: 'error', message: 'Craft not found.' });
    }
    if (String(existing.seller_id) !== String(req.user.id)) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only edit your own handmade craft listings.',
      });
    }

    const {
      title = existing.title,
      description = existing.description,
      cultural_story = existing.cultural_story,
      category = existing.category,
      region = existing.region,
      price = existing.price,
      stock = existing.stock,
      image_url = existing.image_url,
      materials = existing.materials,
    } = req.body;

    const numericPrice = Number(price);
    const numericStock = Math.max(0, parseInt(stock, 10));
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({ status: 'error', message: 'Price must be positive.' });
    }

    existing.title = title.trim();
    existing.description = description.trim();
    existing.cultural_story = cultural_story.trim();
    existing.category = category.trim();
    existing.region = region.trim();
    existing.price = numericPrice;
    existing.stock = Number.isNaN(numericStock) ? existing.stock : numericStock;
    existing.image_url = image_url.trim() || existing.image_url;
    existing.materials = materials.trim();

    await existing.save();

    return res.json({
      status: 'success',
      message: 'Craft listing updated.',
      data: { product: existing.toJSON() },
    });
  } catch (err) {
    console.error('Update product error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to update listing.' });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ status: 'error', message: 'Craft not found.' });
    }

    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ status: 'error', message: 'Craft not found.' });
    }
    if (String(existing.seller_id) !== String(req.user.id)) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only remove your own listings.',
      });
    }

    const orderRef = await Order.exists({ 'items.product_id': existing._id });
    if (orderRef) {
      existing.stock = 0;
      await existing.save();
      return res.json({
        status: 'success',
        message: 'Craft marked out-of-stock to preserve past order history.',
        data: { archived: true },
      });
    }

    await existing.deleteOne();
    await User.updateMany({}, { $pull: { wishlist: existing._id } });

    return res.json({
      status: 'success',
      message: 'Craft listing removed.',
      data: { deleted: true },
    });
  } catch (err) {
    console.error('Delete product error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to delete listing.' });
  }
});

module.exports = router;
