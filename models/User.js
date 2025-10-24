const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');
// const bcrypt = require('bcryptjs'); // You need to install and import this

const UserSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please use a valid email address'] 
  },
  
}, { 
    timestamps: true 
});

/* // Example of Pre-Save Hook for Hashing (Requires bcryptjs)
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
*/
UserSchema.plugin(passportLocalMongoose);
module.exports = mongoose.model('User', UserSchema);