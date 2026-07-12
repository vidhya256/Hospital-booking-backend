var express = require('express');
var router = express.Router();
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/usermodel');
const Doctor = require('../models/doctormodel');
const Department =require('../models/departmentmodel');

// Simple API
router.get('/simpleapi', (req, res) => {
  res.status(200).send({ text: 'Hello world, This is your first API call' });
});

// Generate JWT Secret Key (Optional)
const generateSecretKey = () => {
  return crypto.randomBytes(32).toString('hex');
};
console.log(generateSecretKey());

// Signup API
router.post('/signupapi', (req, res) => {
  const { name, email, address, age, gender, contact, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Password and Confirm Password do not match' });
  }

  const user = new User({ name, email, address, age, gender, contact, password });
  const validationError = user.validateSync();

  if (validationError) {
    return res.status(400).json({ error: validationError.errors });
  }

  User.findOne({ email })
    .then(existingUser => {
      if (existingUser) {
        return res.status(400).json({ message: 'Email already taken' });
      }
      return bcrypt.hash(password, 10);
    })
    .then(hashedPassword => {
      const newUser = new User({ name, email, address, age, gender, contact, password: hashedPassword });
      return newUser.save();
    })
    .then(() => {
      res.status(201).json({ message: 'Account created successfully' });
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});

// Login API
router.post('/loginapi', (req, res) => {
  User.findOne({ email: req.body.email })
    .then(user => {
      if (!user || !bcrypt.compareSync(req.body.password, user.password)) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET = generateSecretKey(), { expiresIn: '1h' });
      res.status(200).json({ token });
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});

// Verify Token Middleware
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized - Missing token' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: 'Unauthorized - Invalid token' });
    }

    req.userId = decoded.userId;
    next();
  });
};


//doctor list
router.get('/listofdoctors',verifyToken, (req, res) => {
  Doctor.find()  // Fetch all doctor records from MongoDB
    .then(data => {
      // Send the doctor data as JSON to the client (Postman)
      res.json({ data: data });
    })
    .catch(error => {
      console.error('Error fetching doctor data:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});
;


// Book Appointment API
// Book an appointment
router.post('/appointments', verifyToken, (req, res) => {
  const { doctorId, department, appointmentDate } = req.body;

  // Use the userId from the token (set by verifyToken middleware)
  const userId = req.userId;  // This userId is extracted from the token

  // Find the user by userId (we don't need to pass it in the request body anymore)
  User.findById(userId)
    .then(user => {
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Add the appointment to the user's appointments array
      user.appointments.push({
        doctorid: doctorId,       // Ensure this matches the schema field name
        department: department,
        date: appointmentDate,    // Ensure this matches the schema field name
      });

      return user.save();
    })
    .then(() => {
      res.status(201).json({ message: 'Appointment booked successfully' });
    })
    .catch(error => {
      console.error('Error booking appointment:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});




//list of bookings using user id


router.get('/listappointments', verifyToken, async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1]; // Extract token from Authorization header

  if (!token) {
    return res.status(400).json({ message: 'Authorization token is required' });
  }

  try {
    // Use consistent secret for verification
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret_key');
    const userId = decoded.userId;

    const user = await User.findById(userId)
      .populate('appointments.doctorid', 'name image')
      .populate('appointments.department', 'departmentname');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentDate = new Date(); // Current date and time
    currentDate.setHours(0, 0, 0, 0); // Normalize to start of the day

    const upcomingAppointments = user.appointments.filter(appointment => {
      const appointmentDate = new Date(appointment.date);
      appointmentDate.setHours(0, 0, 0, 0); // Normalize to start of the day
      return appointmentDate > currentDate;
    });

    const historyAppointments = user.appointments.filter(appointment => {
      const appointmentDate = new Date(appointment.date);
      appointmentDate.setHours(0, 0, 0, 0); // Normalize to start of the day
      return appointmentDate <= currentDate;
    });

    res.status(200).json({
      upcomingAppointments: upcomingAppointments.map(appointment => ({
        _id: appointment._id,
        date: appointment.date,
        doctorName: appointment.doctorid.name,
        doctorPhotoUrl: appointment.doctorid.image,
        departmentName: appointment.department.departmentname
      })),
      historyAppointments: historyAppointments.map(appointment => ({
        _id: appointment._id,
        date: appointment.date,
        doctorName: appointment.doctorid.name,
        doctorPhotoUrl: appointment.doctorid.image,
        departmentName: appointment.department.departmentname
      }))
    });
  } catch (error) {
    console.error('Error verifying token:', error);
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token has expired' });
    }
    return res.status(401).json({ message: 'Invalid token' });
  }
});


// Get User Information based on the current token
router.get('/userinfo', verifyToken, (req, res) => {
  const userId = req.userId;  // This is set in the verifyToken middleware

  // Fetch user information from the database
  User.findById(userId)
    .then(user => {
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Send the user data as a response, excluding password and sensitive data
      const userInfo = {
        name: user.name,
        email: user.email,
        address: user.address,
        age: user.age,
        gender: user.gender,
        contact: user.contact
      };

      res.status(200).json({ user: userInfo });
    })
    .catch(error => {
      console.error('Error fetching user data:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});


// Update User Information API
router.put('/updateuser', verifyToken, (req, res) => {
  const userId = req.userId;  // Extract userId from the token

  // Get the data from the request body
  const { name, email, address, age, gender, contact } = req.body;

  // Find the user by userId and update the information
  User.findById(userId)
    .then(user => {
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Update only the fields that are provided in the request body
      if (name) user.name = name;
      if (email) user.email = email;
      if (address) user.address = address;
      if (age) user.age = age;
      if (gender) user.gender = gender;
      if (contact) user.contact = contact;

      // Save the updated user data to the database
      return user.save();
    })
    .then(updatedUser => {
      // Return the updated user information (you can exclude sensitive data like password)
      res.status(200).json({
        message: 'User updated successfully',
        user: {
          name: updatedUser.name,
          email: updatedUser.email,
          address: updatedUser.address,
          age: updatedUser.age,
          gender: updatedUser.gender,
          contact: updatedUser.contact
        }
      });
    })
    .catch(error => {
      console.error('Error updating user:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});

//list of deprtment


router.get('/listofdepartment',verifyToken, (req, res) => {
  Department.find()  // Fetch all doctor records from MongoDB
    .then(data => {
      // Send the doctor data as JSON to the client (Postman)
      res.json({ data: data });
    })
    .catch(error => {
      console.error('Error fetching doctor data:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});

module.exports = router;