const mongoose = require('mongoose');
const Course = require('./models/Course');
const connectDB = require('./config/db');

connectDB();

async function seedCourses() {
  await Course.deleteMany({});
  
  const sampleCourses = [
    {
      title: 'Complete Web Development Bootcamp',
      description: 'Learn HTML, CSS, JS, React, Node from scratch',
      category: 'web',
      level: 'beginner',
      teacher: '64f4b1234567890abcdef123'
    },
    {
      title: 'Python Data Science Masterclass', 
      description: 'Pandas, NumPy, Machine Learning, Data Visualization',
      category: 'data',
      level: 'intermediate',
      teacher: '64f4b1234567890abcdef123'
    }
  ];

  await Course.insertMany(sampleCourses);
  console.log('✅ 2 sample courses seeded!');
  process.exit();
}

seedCourses();
