const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  // Mongoose automatically uses '_id' (ObjectId) which maps to your frontend 'id'
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 }, // Store price in cents/lowest denomination
  category: { type: String, required: true, trim: true },
  origin: { type: String, required: true, trim: true },
  material: { type: String, required: true, trim: true },
  images: { type: [String], default: [] }, // Array of image URLs
  stock: { type: Number, required: true, min: 0 },
  artisanStory: { type: String },
  isFeatured: { type: Boolean, default: false },
  tagline: { type: String, trim: true }
}, {
    timestamps: true // Adds createdAt and updatedAt
});

module.exports = mongoose.model('Product', ProductSchema);