const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    seller_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    cultural_story: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    region: { type: String, required: true, trim: true, index: true },
    artisan_name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    stock: { type: Number, required: true, default: 1, min: 0 },
    image_url: { type: String, required: true, default: '/images/terracotta-vase.svg' },
    materials: { type: String, default: '', trim: true },
    is_featured: { type: Boolean, default: false },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        if (ret.seller_id && typeof ret.seller_id === 'object' && ret.seller_id._id) {
          ret.seller_avatar_color = ret.seller_id.avatar_color;
          ret.seller_specialty = ret.seller_id.craft_specialty;
          ret.seller_bio = ret.seller_id.bio;
          ret.seller_id = String(ret.seller_id._id);
        } else if (ret.seller_id) {
          ret.seller_id = String(ret.seller_id);
        }
        delete ret._id;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Product', productSchema);
