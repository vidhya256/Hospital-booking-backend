const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  department: String,
  name:String,
  experience: Number,
  qualification: String,
  address:String,
  contactnumber:Number,
  image:String,
  status: { type: Boolean, default: true }, // true means active, false means disabled
  date: { type: Date, default: Date.now }

});

const Doctor = mongoose.model('Doctor', doctorSchema);

module.exports = Doctor;