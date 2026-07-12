// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// const User = require('./models/usermodel'); // Adjust the path if your user model is in a different folder

// // Connect to MongoDB
// mongoose.connect('mongodb://localhost:27017/hospitale')

//   .then(() => {
//     console.log('MongoDB connected');

//     // Create an admin user
//     const adminUser  = new User({
//       email: 'admin@example.com',
//       password: bcrypt.hashSync('adminc', 10), // Hash the password
//       isAdmin: true // Set isAdmin to true
//     });

//     return adminUser .save(); // Save the user to the database
//   })
//   .then(() => {
//     console.log('Admin user created');
//     mongoose.connection.close(); // Close the database connection
//   })
//   .catch(err => {
//     console.error(err);
//     mongoose.connection.close(); // Close the connection in case of error
//   });