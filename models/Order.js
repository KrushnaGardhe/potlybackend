const mongoose = require('mongoose');

// --- OrderItem Schema (Sub-document) ---
// This represents one item line in the order (Product + Quantity)
const OrderItemSchema = new mongoose.Schema({
    // Embed a snapshot of essential product details at the time of order
    product: {
        type: new mongoose.Schema({ 
            // Link back to the original Product for future reference
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            name: { type: String, required: true },
            // Important: Store the price at the time of purchase
            price: { type: Number, required: true } 
        }, { _id: false }), 
        required: true
    },
    quantity: { type: Number, required: true, min: 1 }
}, { _id: false }); 

// --- Order Schema ---
const OrderSchema = new mongoose.Schema({
  // Links the order to the user who placed it
  userId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Reference the 'User' model
    required: true 
  },
  date: { type: Date, default: Date.now }, 
  totalAmount: { type: Number, required: true, min: 0 },
  items: { type: [OrderItemSchema], required: true }, // Array of embedded OrderItem documents
  status: { 
    type: String, 
    required: true, 
    enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled'], 
    default: 'Processing'
  },
  // Store shipping details required by your placeOrder function
  shippingDetails: { 
      // The keys depend on your specific shipping form
      name: { type: String, required: true },
      // email: { type: String, required: true },
      mobile: { type: String, required: true },
      pincode: { type: String, required: true },
      city: { type: String, required: true },
      country: { type: String, required: true },
      address: { type: String, required: true },
      // ... and any other required details (city, zip, country, etc.)
  }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Order', OrderSchema);