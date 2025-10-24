const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  // Links the review to the product using the Product's ObjectId
  productId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product', // Reference the 'Product' model
    required: true 
  },
  // We can also link to the User, but storing the author name is simpler for this structure
  author: { type: String, required: true, trim: true }, 
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Review', ReviewSchema);