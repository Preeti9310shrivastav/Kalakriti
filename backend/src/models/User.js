const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password_hash: { type: String, required: true },
    role: {
      type: String,
      enum: ['buyer', 'artisan'],
      default: 'buyer',
    },
    region: { type: String, default: '', trim: true },
    craft_specialty: { type: String, default: '', trim: true },
    bio: { type: String, default: '', trim: true },
    avatar_color: { type: String, default: '#B84A27' },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.password_hash;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('User', userSchema);
