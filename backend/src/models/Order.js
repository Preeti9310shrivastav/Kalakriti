const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    seller_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, required: true },
    image_url: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unit_price: { type: Number, required: true },
  },
  {
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        ret.product_id = String(ret.product_id);
        ret.seller_id = String(ret.seller_id);
        delete ret._id;
        return ret;
      },
    },
  }
);

const orderSchema = new mongoose.Schema(
  {
    buyer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    total_amount: { type: Number, required: true },
    shipping_address: { type: String, required: true, trim: true },
    payment_method: { type: String, default: 'UPI', trim: true },
    status: {
      type: String,
      enum: ['Confirmed', 'Crafted & Packed', 'Shipped', 'Delivered'],
      default: 'Confirmed',
    },
    items: [orderItemSchema],
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        ret.buyer_id = String(ret.buyer_id);
        delete ret._id;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Order', orderSchema);
