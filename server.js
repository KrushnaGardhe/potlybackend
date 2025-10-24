const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); 
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/User');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const dotenv = require('dotenv');

dotenv.config();
// --- 1. Mongoose Connection ---
// const dburl = process.env.MONGODB_URI;
const connectDB = async () => {
  try {
    // console.log(dburl);
    // IMPORTANT: Replace 'ecomm_artisan_db' if you use a different database name
    // let kanta='mongodb+srv://krushnagardhe988_db_user:UZKYIcqRN9qPrGnR@potlydata.eyfwseo.mongodb.net/?appName=potlydata';
    // console.log(kanta);
    // In a real environment, you'd load this URI from process.env
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB Connected successfully!');
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Exit process with failure
    process.exit(1); 
  }
};
connectDB();

// --- 2. Express Server Setup ---
const store=MongoStore.create({
  mongoUrl:process.env.MONGODB_URI,
  crypto: {
    secret: process.env.SECRET
  },
  touchAfter: 24 * 3600 // time period in seconds
});
const app = express();
app.use(session({
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: false,
  store: store
}));

// Middleware
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use(cors()); // Allows cross-origin requests from your React app
app.use(express.json()); // Allows parsing of JSON request bodies (for POST/PUT requests)
app.use(express.urlencoded({ extended: true })); // Allows parsing of URL-encoded request bodies

// --- 3. Route Imports ---
const productRoutes = require('./routes/productRoutes');
const userRoutes = require('./routes/userRoutes'); 
const orderRoutes = require('./routes/orderRoutes');
const SubscriberRoutes=require('./routes/newsletterRoutes');
const reviewRoute=require('./routes/reviewRoute');

// Define API Endpoints
// All requests starting with /api/products will be handled by productRoutes
app.use('/api/products', productRoutes);
// All requests starting with /api/auth will be handled by userRoutes (login/signup)
app.use('/api/auth', userRoutes); 
// All requests starting with /api/orders will be handled by orderRoutes (placeOrder, history)
app.use('/api/orders', orderRoutes); 
// All requests starting with /api/subscribe will be handled by SubscriberRoutes
app.use('/api/subscribe', SubscriberRoutes);
//
app.use('/api/products', reviewRoute);

// Simple welcome route
app.get('/', (req, res) => {
  res.send('Artisan E-Commerce API is running...');
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}. Access the API at http://localhost:${PORT}/api/products`));