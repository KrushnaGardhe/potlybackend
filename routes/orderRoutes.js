const express = require('express');
const router = express.Router();
const Order = require('../models/Order'); 
const Product = require('../models/Product'); 
const User = require('../models/User');
const { use } = require('passport');

// --- Placeholder Auth Middleware ---
// NOTE: In a production application, this middleware would verify a JWT token, 
// ensuring the user is logged in and setting req.userId based on the token payload.
const authMiddleware = (req, res, next) => {
    // For development testing, we use the username sent in the body (or a mock ID)
    req.username = req.body.username || 'mock_user_id_from_auth';

    if (!req.username || req.username === 'mock_user_id_from_auth') {
        console.warn("Using mock authentication. User ID:", req.username);
    }
    next();
};


// @route   POST /api/orders (placeOrder)
// @desc    Place a new order
// @access  Private (Requires authentication)
router.post('/', authMiddleware, async (req, res) => {
  // We extract all necessary data from the request body
  const { items, totalAmount, shippingDetails } = req.body;
  
  // Use the userId extracted by the auth middleware (or sent in the body if using the mock approach)
  const user = await User.findOne({ username: req.username });
  const userId = user._id;

  if (!items || items.length === 0 || !shippingDetails || !totalAmount) {
    return res.status(400).json({ msg: 'Missing required order details (items, totalAmount, or shippingDetails).' });
  }

  try {
    // 1. Check inventory and prepare stock updates transactionally
    const updates = []; 

    for (const item of items) {
        // CRITICAL FIX: The incoming item from the frontend should have the ID 
        // under 'productId' to match the Mongoose sub-schema.

         item.product.productId = item.product._id; // Ensure productId is set for stock checking

        const productId = item.product._id; 
        
        // Find the product to check stock
        const product = await Product.findById(productId);
        // console.log("Checking stock for product:", productId, "Requested quantity:", item.quantity);
        
        if (!product) {
            return res.status(404).json({ msg: `Product not found with ID: ${productId}.` });
        }
        
        if (product.stock < item.quantity) {
            return res.status(400).json({ msg: `Insufficient stock for product: ${product.name}. Requested: ${item.quantity}, Available: ${product.stock}.` });
        }
        
        // Prepare the stock update
        updates.push({
            id: productId,
            newStock: product.stock - item.quantity,
        });
    }
    // console.log(items[0].productId, "items passed stock check.");
    // console.log(items);
    // 2. Create the Order
    const newOrder = await Order.create({
      userId,
      date: new Date(),
      items,
      totalAmount,
      status: 'Processing',
      shippingDetails: shippingDetails.shippingDetails, // Correctly pass the shippingDetails object
    });
    // console.log("Order created successfully with ID:", newOrder._id);

    // 3. Update product stock (decrement stock)
    for (const update of updates) {
        await Product.findByIdAndUpdate(update.id, { $set: { stock: update.newStock } });
    }

    // 4. Respond with the new order object
    res.status(201).json(newOrder);

  } catch (error) {
    console.error("Order processing error:", error.message);
    
    // Send a more detailed validation error if it's a Mongoose validation issue
    

    res.status(500).send('Server Error placing order');
  }
});

// @route   GET /api/orders/user/:userId (getOrdersByUserId)
// @desc    Get order history for a specific user
// @access  Private (Requires authentication)
router.get('/user/:userId', async (req, res) => {
    // SECURITY: In a real app, ensure req.userId (from token) matches req.params.userId 
    // to prevent users from viewing others' orders.

    try {
        const user = await User.findOne({ username: req.params.userId });
        // console.log(user._id);
        const orders = await Order.find({ userId: user._id })
                                  .sort({ date: -1 });
        
        res.json(orders || []);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error fetching order history');
    }
});

router.get('/:orderId', async (req, res) => {
    // SECURITY: In a real app, ensure req.userId (from token) matches req.params.userId 
    // to prevent users from viewing others' orders.

    try {
        const order = await Order.findById({ _id: req.params.orderId });
        // console.log(order);
        if (!order) {
            return res.status(404).json({ msg: 'Order not found' });
        }
        // console.log(order);
        res.json(order);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error fetching order');
    }
});



module.exports = router;
