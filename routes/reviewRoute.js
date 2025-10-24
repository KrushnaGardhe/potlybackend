const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Review = require('../models/Review');

// --- (Existing Product Fetch Routes Go Here) ---

// @route   GET /api/products/:productId/reviews
// @desc    Get all reviews for a single product (getReviewsByProductId)
// @access  Public
router.get('/:productId/reviews', async (req, res) => {
  try {
    // Find reviews where the productId field matches the route parameter
    const reviews = await Review.find({ productId: req.params.productId })
                                .sort({ createdAt: -1 }); // Newest reviews first

    res.json(reviews);
  } catch (error) {
    console.error(`Error fetching reviews for ${req.params.productId}:`, error.message);
    res.status(500).send('Server Error fetching reviews');
  }
});

// @route   POST /api/products/:productId/reviews
// @desc    Submit a new review for a product (addReview)
// @access  Private (Authentication middleware should precede this in a real app)
router.post('/:productId/reviews', async (req, res) => {
  // Frontend sends: { author, rating, comment } in the body (req.body)
  const { author, rating, comment } = req.body;
  const { productId } = req.params; // Get the ID from the URL path
    // console.log("Received review submission:", { author, rating, comment, productId });
  // In a real app, you would get the 'author' name and 'userId' from an auth token.

  try {
    // 1. Basic validation
    if (!rating || !comment || !author) {
      return res.status(400).json({ msg: 'Review must include a rating, comment, and author.' });
    }

    // 2. Ensure product exists before adding review
    const product = await Product.findById(productId);
    if (!product) {
        return res.status(404).json({ msg: 'Product not found.' });
    }

    // 3. Create and save the new review
    const newReview = await Review.create({
      // Mongoose expects 'productId' to be in the document
      productId, 
      author,
      rating: Number(rating),
      comment
    });

    res.status(201).json(newReview);
  } catch (error) {
    console.error("Error submitting review:", error.message);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(val => val.message);
        return res.status(400).json({ msg: 'Validation Failed', errors: messages });
    }
    
    res.status(500).send('Server Error submitting review');
  }
});

module.exports = router; // Ensure the router is exported
