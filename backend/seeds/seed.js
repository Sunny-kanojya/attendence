/**
 * Seed script: creates default admin and sample students.
 * Run: node seeds/seed.js (from backend directory, with MONGODB_URI set)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Student = require('../models/Student');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_attendance_db';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Default admin (password: admin123)
    const existingAdmin = await Admin.findOne({ email: 'admin@school.com' });
    if (!existingAdmin) {
      await Admin.create({
        email: 'admin@school.com',
        password: 'admin123',
        name: 'School Admin',
      });
      console.log('Created default admin: admin@school.com / admin123');
    } else {
      console.log('Admin already exists: admin@school.com');
    }

    // Sample students
    const sampleStudents = [
      { rollNo: '101', name: 'Rahul Sharma', className: '10-A', parentContact: '9876543210' },
      { rollNo: '102', name: 'Priya Patel', className: '10-A', parentContact: '9876543211' },
      { rollNo: '103', name: 'Amit Kumar', className: '10-B', parentContact: '9876543212' },
      { rollNo: '104', name: 'Sneha Singh', className: '10-B', parentContact: '9876543213' },
      { rollNo: '105', name: 'Vikram Reddy', className: '10-A', parentContact: '9876543214' },
    ];

    for (const s of sampleStudents) {
      await Student.findOneAndUpdate(
        { rollNo: s.rollNo },
        { $setOnInsert: s },
        { upsert: true }
      );
    }
    console.log('Sample students upserted:', sampleStudents.length);

    console.log('Seed completed.');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
