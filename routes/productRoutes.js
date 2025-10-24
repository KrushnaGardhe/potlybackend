const express = require('express');
const router = express.Router();
const Product = require('../models/Product'); // Import the Mongoose Product Model
const Review = require('../models/Review'); // Import the Mongoose Review Model

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Finds all products in the database
    const products = await Product.find({}); 
    
    // The model's toJSON virtual field (defined in Product.js) handles mapping '_id' to 'id'
    res.json(products);

  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error fetching products');
  }
});

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
        return res.status(404).json({ msg: 'Product not found' });
    }

    res.json(product);

  } catch (error) {
    // Handle case where the ID format is invalid (e.g., not a valid MongoDB ObjectId)
    if (error.kind === 'ObjectId') {
        return res.status(404).json({ msg: 'Product not found' });
    }
    console.error(error.message);
    res.status(500).send('Server Error fetching product');
  }
});

// @route   GET /api/products/:productId/reviews
// @desc    Get all reviews for a single product (getReviewsByProductId)
// @access  Public
router.get('/:productId/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId })
                                .sort({ createdAt: -1 }); // Sort by newest first
    if (!reviews  || reviews.length === 0) {
      res.json([]) ;
      return;
    }
    res.json(reviews);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error fetching reviews');
  }
});

// @route   POST /api/products/:productId/reviews
// @desc    Submit a new review for a product (addReview)
// @access  Private (Auth should be required in a real app)
router.post('/:productId/reviews', async (req, res) => {
  // In a production app, the 'author' would likely be derived from a JWT token
  const { author, rating, comment } = req.body;
  const { productId } = req.params;

  try {
    // 1. Basic validation
    if (!rating || !comment || !author) {
      return res.status(400).json({ msg: 'Please include a rating, comment, and author.' });
    }

    // 2. Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
        return res.status(404).json({ msg: 'Product not found' });
    }

    // 3. Create the review
    const newReview = await Review.create({
      productId,
      author,
      rating: Number(rating),
      comment
    });

    res.status(201).json(newReview);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error submitting review');
  }
});


module.exports = router;
