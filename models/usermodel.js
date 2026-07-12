const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: String,
  name: String,
  confirmPassword: String,
  password: String,
  address: String,
  age: Number,
  contact: Number,
  gender: String,
  appointments: [{
    doctorid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor'
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department'
    },
    date: Date,
  }]
});

const User = mongoose.model('User', userSchema);

module.exports = User;
