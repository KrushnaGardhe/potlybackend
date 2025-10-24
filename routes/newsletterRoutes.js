const express = require('express');
const router = express.Router();
const Subscriber = require('../models/Subscriber'); // Import the new model

// @route   POST /api/subscribe
// @desc    Add a new email to the newsletter subscription list
// @access  Public
router.post('/', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ msg: 'Email is required for subscription.' });
  }

  try {
    // Attempt to create the subscriber. If the email is already in the DB, 
    // the unique index constraint will catch it as an error.
    const newSubscriber = await Subscriber.create({ email });

    // Respond with success (201 Created)
    res.status(201).json({ 
        msg: 'Subscription successful!', 
        email: newSubscriber.email
    });

  } catch (error) {
    console.error(error.message);
    
    // Check for Mongoose duplicate key error (11000) for the unique email field
    if (error.code === 11000) {
        return res.status(409).json({ msg: 'This email is already subscribed to the newsletter.' });
    }
    
    // Handle other validation errors (e.g., invalid email format)
    if (error.name === 'ValidationError') {
        return res.status(400).json({ msg: error.message });
    }
    
    res.status(500).send('Server Error during subscription.');
  }
});

module.exports = router;
