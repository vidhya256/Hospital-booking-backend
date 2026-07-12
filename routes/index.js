var express = require('express');
var router = express.Router();
const User = require('../models/usermodel');
const Doctor = require('../models/doctormodel');
const multer = require('multer'); 
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const moment = require('moment'); 
/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});
// router.get('/login', function(req, res, next) {
//   res.render('login', { title: 'Express' });
// });

// router.get('/listofuser', function(req, res, next) {
//   res.render('listofuser', { title: 'Express' });
// });
// router.get('/listofdoctor', function(req, res, next) {
//   res.render('listofdoctor', { title: 'Express' });
// });
// router.get('/report', function(req, res, next) {
//   res.render('report', { title: 'Express' });
// });
// router.get('/navbar', function(req, res, next) {
//   res.render('navbar', { title: 'Express' });
// });
// router.get('/viewuser', function(req, res, next) {
//   res.render('viewuser', { title: 'Express' });
// });
// router.get('/viewdoctor', function(req, res, next) {
//   res.render('viewdoctor', { title: 'Express' });
// });
// router.get('/doctoredit', function(req, res, next) {
//   res.render('doctoredit', { title: 'Express' });
// });
router.get('/createdoctor', function(req, res, next) {
  res.render('createdoctor', { title: 'Express' });
});


// POST request for admin login
// Mock admin credentials
const adminCredentials = {
  email: 'admin@gmail.com',
  password: 'admin'
};

// Render the login page
router.get('/', (req, res) => {
  res.render('index', { title: 'Admin Login' });
});

// Handle login form submission
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  // Check if the email and password match the admin credentials
  if (email === adminCredentials.email && password === adminCredentials.password) {
    // Redirect to the appointment list if credentials are correct
    return res.redirect('/appointmentlist');
  } else {
    // Redirect back to the login page with an error message
    return res.redirect('/');
  }
});










// list of user
router.get('/listofuser', async function(req, res, next) {
  try {
    // Fetch all users from the database
    const users = await User.find(); // Fetching all users

    // Render the listofuser view and pass the users data
    res.render('listofuser', { title: 'List of Users', users });  // Passing users data to the view
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).send('Server Error');
  }
});

// user detsils 

// Route to fetch user profile and appointment history
// Route to fetch user profile and appointment history
router.get('/viewuser/:id', async function(req, res, next) {
  try {
    const userId = req.params.id;  // Get user ID from the URL
    const user = await User.findById(userId).populate('appointments.doctorid', 'name');  // Populate doctor name
    
    if (!user) {
      return res.status(404).send('User not found');
    }

    // Render the viewuser page and pass user details and appointments
    res.render('viewuser', { title: 'User Profile and History', user });
  } catch (err) {
    console.error('Error fetching user or appointments:', err);
    res.status(500).send('Server Error');
  }
});


// Route to fetch list of doctors
router.get('/listofdoctor', async (req, res) => {
  try {
      const doctors = await Doctor.find() || []; // Fallback to an empty array
      res.render('listofdoctor', { doctors, title: 'List of Doctors' });
  } catch (error) {
      console.error(error);
      res.status(500).send('Internal Server Error');
  }
});


// crete the doctor
// Configure Multer for file upload (if necessary)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
      cb(null, 'public/images/'); // Store uploaded images in the 'uploads' directory
  },
  filename: function (req, file, cb) {
      // cb(null, Date.now() + '-' + file.originalname); // Add a timestamp to avoid filename conflicts
      cb(null, Date.now() + path.extname(file.originalname));
  }
});

// Set up multer to handle a single file upload (image)
const upload = multer({ storage: storage });

//  for creating a doctor
router.post('/createdoctor', upload.single('image'), async (req, res) => {
  try {
      // Create a new doctor entry
      const newDoctor = new Doctor({
          name: req.body.name,
          department: req.body.department,
          qualification: req.body.qualification,
          experience: req.body.experience,
          contactnumber: req.body.contactnumber,
          address: req.body.address,
          image: req.file.filename, // Save the file path if an image was uploaded
          date: new Date(),
      });

      // Save the new doctor to the database
      await newDoctor.save();

      // Redirect or respond with success
      res.redirect('/listofdoctor'); // Replace this with your desired route
  } catch (error) {
      console.error(error);
      res.status(500).send('Server error');
  }
});


// view doctor page



router.get('/viewdoctor/:id', async (req, res) => {
  try {
      const doctorId = req.params.id; // Get doctor ID from URL
      
      // Validate the ID format
      if (!mongoose.Types.ObjectId.isValid(doctorId)) {
          return res.status(400).send('Invalid doctor ID format');
      }

      const doctor = await Doctor.findById(doctorId); // Find doctor by ID in DB
      
      if (!doctor) {
          return res.status(404).send('Doctor not found');
      }

      // Render the doctor details page with the doctor data
      res.render('viewdoctor', { doctor, title: 'Doctor Details' });
  } catch (error) {
      console.error(error);
      res.status(500).send('Internal Server Error');
  }
});



// edit doctor
router.get('/doctoredit/:id', async (req, res) => {
  try {
    const doctorId = req.params.id; // Get doctor ID from URL
    const doctor = await Doctor.findById(doctorId); // Fetch the doctor from DB

    if (!doctor) {
      return res.status(404).send('Doctor not found');
    }

    // Render the edit page and pass the doctor data
    res.render('doctoredit', { doctor, title: 'Edit Doctor' });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

//  the update of doctor data
router.post('/updateDoctor/:id', upload.single('image'), async (req, res) => {
  try {
    const doctorId = req.params.id;
    const updatedData = {
      name: req.body.name,
      department: req.body.department,
      qualification: req.body.qualification,
      experience: req.body.experience,
      contactnumber: req.body.contactnumber,
      address: req.body.address, // assuming address is part of the form as well
      image: req.file ? req.file.path : req.body.image // if a new image is uploaded, update it
    };

    // Update the doctor record in the database
    const doctor = await Doctor.findByIdAndUpdate(doctorId, updatedData, { new: true });

    if (!doctor) {
      return res.status(404).send('Doctor not found');
    }

    // Redirect to the doctor's details page after the update
    res.redirect(`/viewdoctor/${doctor._id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});




//disable doc

// Route to disable a doctor
router.get('/disabledoctor/:id', async (req, res) => {
  try {
    const doctorId = req.params.id;
    // Set the status to false (disabled)
    const doctor = await Doctor.findByIdAndUpdate(doctorId, { status: false }, { new: true });

    if (!doctor) {
      return res.status(404).send('Doctor not found');
    }

    // Redirect to the doctor list after disabling
    res.redirect('/listofdoctor');
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});




//  to enable a doctor
router.get('/enabledoctor/:id', async (req, res) => {
  try {
    const doctorId = req.params.id;
    // Set the status to true (enabled)
    const doctor = await Doctor.findByIdAndUpdate(doctorId, { status: true }, { new: true });

    if (!doctor) {
      return res.status(404).send('Doctor not found');
    }

    // Redirect to the doctor list after enabling
    res.redirect('/listofdoctor');
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});



// report page



// router.get('/report', async (req, res) => {
//   try {
//       // Aggregate to count the number of patients for each doctor
//       const report = await User.aggregate([
//           { $unwind: '$appointments' },  // Unwind the appointments array
//           { $group: { _id: '$appointments.doctorid', count: { $sum: 1 } } },  // Group by doctorid and count appointments
//           { $lookup: { from: 'doctors', localField: '_id', foreignField: '_id', as: 'doctor' } },  // Lookup doctor details from doctors collection
//           { $unwind: '$doctor' },  // Unwind the doctor array
//           { $project: { _id: 0, doctorName: '$doctor.name', count: 1 } }  // Project the doctor name and patient count
//       ]);

//       // Render the report view and pass the aggregated report data to the template
//       res.render('report', { reportData: report });
//   } catch (err) {
//       console.error('Error fetching report:', err);
//       res.status(500).send('Internal Server Error');
//   }
// });


 // To easily handle date comparisons

 router.get('/report', async (req, res) => {
  try {
    const month = parseInt(req.query.month, 10) || new Date().getMonth() + 1;
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    console.log('Start Date:', startDate);
    console.log('End Date:', endDate);

    const doctors = await Doctor.find().exec();

    console.log('Doctors:', doctors);

    const doctorReports = await Promise.all(doctors.map(async (doctor) => {
      const appointmentCount = await User.aggregate([
        { $unwind: "$appointments" },
        { $match: {
          "appointments.doctorid": doctor._id,
          "appointments.date": { $gte: startDate, $lte: endDate }
        }},
        { $group: {
          _id: "$appointments.doctorid",
          count: { $sum: 1 }
        }}
      ]);

      console.log(`Doctor: ${doctor.name}, Appointment Count:`, appointmentCount);

      return {
        doctorName: doctor.name,
        count: appointmentCount.length > 0 ? appointmentCount[0].count : 0
      };
    }));

    console.log('Doctor Reports:', doctorReports);

    doctorReports.sort((a, b) => b.count - a.count);

    res.render('report', { report: doctorReports, month, year });
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).send('Internal Server Error');
  }
});

//apointmnets  list
async function getAppointmentList(filterDate, searchQuery) {
  try {
    const dateFilter = filterDate ? new Date(filterDate) : null;
    const startDate = dateFilter ? new Date(dateFilter.setHours(0, 0, 0, 0)) : null;
    const endDate = dateFilter ? new Date(dateFilter.setHours(23, 59, 59, 999)) : null;

    const searchFilter = searchQuery ? {
      $or: [
        { name: { $regex: searchQuery, $options: 'i' } },
        { 'appointments.doctorid.name': { $regex: searchQuery, $options: 'i' } }
      ]
    } : {};

    const users = await User.find({
      ...searchFilter,
      ...(dateFilter && { "appointments.date": { $gte: startDate, $lte: endDate } })
    })
      .populate('appointments.doctorid', 'name')
      .populate('appointments.department', 'departmentname');

    const appointmentList = [];

    users.forEach(user => {
      user.appointments.forEach(appointment => {
        if (!dateFilter || (appointment.date >= startDate && appointment.date <= endDate)) {
          appointmentList.push({
            patientName: user.name,
            doctorName: appointment.doctorid ? appointment.doctorid.name : 'Unknown',
            department: appointment.department ? appointment.department.departmentname : 'Unknown',
          });
        }
      });
    });

    return appointmentList;
  } catch (error) {
    console.error('Error fetching appointment list:', error);
    return [];
  }
}

router.get('/appointmentlist', async (req, res) => {
  const filterDate = req.query.date || null;
  const searchQuery = req.query.search || null;
  const appointmentList = await getAppointmentList(filterDate, searchQuery);
  console.log("Appointment List being rendered:", JSON.stringify(appointmentList, null, 2)); // Debugging
  res.render('appointmentlist', { appointmentList });
});




// router.get('/appointmentlist', async (req, res) => {
//   try {
//       const users = await User.find({})
//           .populate({
//               path: 'appointments.doctorid',
//               model: 'Doctor',
//               select: 'name'
//           })
//           .populate({
//               path: 'appointments.department',
//               model: 'Department',
//               select: 'departmentname'
//           })
//           .exec();

//       // Extract appointment details from users
//       const appointmentList = users.reduce((acc, user) => {
//           user.appointments.forEach(appointment => {
//               acc.push({
//                   patientName: user.name,
//                   doctorName: appointment.doctorid.name,
//                   department: appointment.department.departmentname,
//               });
//           });
//           return acc;
//       }, []);

//       // Render the template and pass the appointmentList
//       res.render('appointmentlist', { appointmentList });
//   } catch (error) {
//       console.error('Error fetching appointments:', error);
//       res.status(500).send('Internal Server Error');
//   }
// });






module.exports = router;
