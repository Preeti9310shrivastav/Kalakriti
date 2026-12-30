const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  const { items, shipping_address, payment_method = 'UPI' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Your cart is empty. Add handmade crafts before placing an order.',
    });
  }

  if (!shipping_address || shipping_address.trim().length < 8) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide a complete shipping address.',
    });
  }

  const decremented = [];

  try {
    let totalAmount = 0;
    const preparedItems = [];

    for (const item of items) {
      const productId = item.product_id;
      const quantity = parseInt(item.quantity, 10);

      if (!mongoose.Types.ObjectId.isValid(productId) || Number.isNaN(quantity) || quantity <= 0) {
        throw new Error('INVALID_ITEM:Invalid product or quantity in cart.');
      }

      // Atomic conditional stock decrement
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { returnDocument: 'after' }
      );

      if (!updatedProduct) {
        const exists = await Product.findById(productId);
        if (!exists) {
          throw new Error('NOT_FOUND:One of the crafts in your basket is no longer available.');
        }
        throw new Error(
          `OUT_OF_STOCK:Only ${exists.stock} left in stock for "${exists.title}".`
        );
      }

      decremented.push({ productId: updatedProduct._id, quantity });
      totalAmount += updatedProduct.price * quantity;
      preparedItems.push({
        product_id: updatedProduct._id,
        seller_id: updatedProduct.seller_id,
        title: updatedProduct.title,
        image_url: updatedProduct.image_url,
        quantity,
        unit_price: updatedProduct.price,
      });
    }

    const order = await Order.create({
      buyer_id: req.user.id,
      total_amount: totalAmount,
      shipping_address: shipping_address.trim(),
      payment_method: payment_method.trim() || 'UPI',
      status: 'Confirmed',
      items: preparedItems,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Dhanyawad! Your order has been confirmed and sent to the artisan.',
      data: { order: order.toJSON() },
    });
  } catch (err) {
    // Rollback any decremented stock on partial failure
    for (const entry of decremented) {
      await Product.updateOne(
        { _id: entry.productId },
        { $inc: { stock: entry.quantity } }
      ).catch(() => {});
    }

    const msg = err.message || '';
    if (
      msg.startsWith('INVALID_ITEM:') ||
      msg.startsWith('NOT_FOUND:') ||
      msg.startsWith('OUT_OF_STOCK:')
    ) {
      return res.status(400).json({
        status: 'error',
        message: msg.split(':').slice(1).join(':'),
      });
    }

    console.error('Checkout error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Could not complete checkout. Please try again.',
    });
  }
});

router.get('/my', authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ buyer_id: req.user.id }).sort({ created_at: -1 });
    return res.json({
      status: 'success',
      data: { orders: orders.map((o) => o.toJSON()) },
    });
  } catch (err) {
    console.error('Fetch buyer orders error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to load orders.' });
  }
});

router.get('/sales', authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller_id': req.user.id })
      .populate('buyer_id', 'name email')
      .sort({ created_at: -1 });

    const sales = [];
    for (const order of orders) {
      const buyerName = order.buyer_id?.name || 'Patron';
      const buyerEmail = order.buyer_id?.email || '';
      for (const item of order.items) {
        if (String(item.seller_id) === String(req.user.id)) {
          sales.push({
            id: String(item._id),
            order_id: String(order._id),
            product_id: String(item.product_id),
            title: item.title,
            image_url: item.image_url,
            quantity: item.quantity,
            unit_price: item.unit_price,
            shipping_address: order.shipping_address,
            payment_method: order.payment_method,
            order_status: order.status,
            order_date: order.created_at,
            buyer_name: buyerName,
            buyer_email: buyerEmail,
          });
        }
      }
    }

    return res.json({ status: 'success', data: { sales } });
  } catch (err) {
    console.error('Fetch artisan sales error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to load artisan sales.' });
  }
});

router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ['Confirmed', 'Crafted & Packed', 'Shipped', 'Delivered'];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ status: 'error', message: 'Order not found.' });
    }
    if (!allowed.includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Invalid order status.' });
    }

    const order = await Order.findOne({
      _id: id,
      'items.seller_id': req.user.id,
    });

    if (!order) {
      return res.status(403).json({
        status: 'error',
        message: 'Only the fulfilling artisan can update this order status.',
      });
    }

    order.status = status;
    await order.save();

    return res.json({
      status: 'success',
      message: `Order #${String(order._id).slice(-6).toUpperCase()} updated to "${status}".`,
      data: { status },
    });
  } catch (err) {
    console.error('Update order status error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to update status.' });
  }
});

module.exports = router;
