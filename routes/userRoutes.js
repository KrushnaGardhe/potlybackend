const express = require('express');
const router = express.Router();
const User = require('../models/User'); 
const passport = require('passport');

/* * NOTE: For security in a production environment, ensure that you use 
 * a library like bcryptjs in your User model's pre-save hook to hash 
 * the password before storing it.
*/

// @route   POST /api/auth/signup
// @desc    Register a new user (signup)
// @access  Public
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // 1. Check if user already exists
    let user1 = await User.findOne({ email });
    if (user1) {
      return res.status(400).json({ msg: 'A user with this email already exists.' });
    }
    
    // 2. Create the user. 
    // The password hashing (encryption) logic should be implemented as a pre-save hook 
    // in the User model for security before saving the user.
    const newuser = new User({
      username: name.toLowerCase(),
      email,
      // password will be handled by passport-local-mongoose
    });

    const user = await User.register(newuser, password);

    
    // 3. Respond with user data (excluding password)
    res.status(201).json({
      username: user.username,
      email: user.email,
    });

  } catch (error) {
    console.error(error.name);
    console.error(error.message);
    // Mongoose validation errors often result in a 400 status
    if (error.name === 'ValidationError') {
        return res.status(400).json({ msg: error.message });
    }
    if (error.name === 'UserExistsError') {
        return res.status(400).json({ msg: 'plz chose different username' });
    }
    res.status(500).send('Server Error during signup');
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get user info (login) using manual Mongoose logic
// @access  Public
router.post('/login', passport.authenticate('local', { failureMessage: true, session: false }), async (req, res) => {
  const { username, password } = req.body;
  // console.log('Login attempt for user:', username,"and password:",password);
  try {
    // 1. Find the user, explicitly selecting the password field for comparison
    const user = await User.findOne({ username }).select('+password');

    // 3. Successful login response
    res.json({
        username: user.username,
        email: user.email,
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error during login');
  }
});

module.exports = router;
