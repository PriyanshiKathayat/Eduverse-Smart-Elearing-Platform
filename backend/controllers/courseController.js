// backend/controllers/courseController.js
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const User = require("../models/user");
const { sendCertificateEmail } = require("../services/emailService");
const { generateCertificatePDF } = require("../templates/certificateTemplate");

// ✅ Get all courses (public)
exports.getCourses = async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};

    const courses = await Course.find(query)
      .populate("teacher", "name email")
      .select("title description teacher category level createdAt")
      .sort({ createdAt: -1 });

    res.json(courses);
  } catch (err) {
    console.error("❌ Error fetching courses:", err);
    res.status(500).json({ error: "Server error while fetching courses" });
  }
};

// ✅ Create a new course (teacher only)
exports.createCourse = async (req, res) => {
  try {
    const course = await Course.create({
      title: req.body.title,
      description: req.body.description,
      teacher: req.user.id, // attach teacher ID
    });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};


// ✅ Get a single course by ID
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("teacher", "name email");
    if (!course) {
      return res.status(404).json({ msg: "Course not found" });
    }
    res.json(course);
  } catch (err) {
    console.error("❌ Error fetching course:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ Teacher-specific: get only courses created by logged-in teacher
exports.getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ teacher: req.user.id })
      .populate("teacher", "name email")
      .select("title description teacher category level status createdAt");
    res.json(courses);
  } catch (err) {
    console.error("❌ Error fetching teacher courses:", err);
    res.status(500).json({ error: err.message });
  }
};
// ✅ Update a course (teacher only)

exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: "Course not found" });

    if (course.teacher.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized to update this course" });
    }

    course.title = req.body.title || course.title;
    course.description = req.body.description || course.description;
    course.category = req.body.category || course.category;
    course.level = req.body.level || course.level;

    await course.save();
    res.json({ message: "Course updated", course });
  } catch (err) {
    console.error("❌ Error updating course:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: "Course not found" });

    if (course.teacher.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized to delete this course" });
    }

    await course.deleteOne();
    res.json({ message: "Course removed" });
  } catch (err) {
    console.error("❌ Error deleting course:", err);
    res.status(500).json({ error: "Server error" });
  }
};
exports.addVideo = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: "Course not found" });

    if (course.teacher.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    course.videos.push({
      filename: req.file.filename,
      path: req.file.path,
      uploadedAt: new Date()
    });

    await course.save();
    res.json(course);
  } catch (err) {
    console.error("Error uploading video:", err);
    res.status(500).json({ error: "Server error" });
  }
};


// Add a quiz to a course
exports.addQuiz = async (req, res) => {
  console.log("📥 Incoming quiz body:", req.body);

  try {
    const { title, passingScore, maxAttempts, questions } = req.body;

    // Find the course by ID
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    // Ensure only the teacher who owns the course can add quizzes
    if (course.teacher.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    // Push new quiz into the course
    course.quizzes.push({
      title,
      passingScore: passingScore || 50,

      maxAttempts: maxAttempts || 1,
      questions
    });

    await course.save();

    res.status(201).json({
      message: "✅ Quiz added successfully",
      quiz: course.quizzes[course.quizzes.length - 1], // return only the new quiz
      courseId: course._id
    });
  } catch (err) {
    console.error("❌ Error adding quiz:", err);
    res.status(500).json({ error: "Server error" });
  }
};
// backend/controllers/courseController.js

exports.submitQuiz = async (req, res) => {
  try {
    const { score } = req.body;
    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.params.id });

    if (!enrollment) return res.status(404).json({ error: "Enrollment not found" });

    enrollment.quizScore = score;
    enrollment.quizAttempts += 1;
    enrollment.quizCompleted = true;

    // Auto-complete course if all requirements are met
    if (enrollment.quizCompleted && enrollment.progress === 100) {
      enrollment.completed = true;
      enrollment.certificateIssuedAt = new Date();
      // 🔑 Trigger certificate email here if you want auto-send
    }

    await enrollment.save();
    res.json({ message: "✅ Quiz submitted", enrollment });
  } catch (err) {
    console.error("❌ Error submitting quiz:", err);
    res.status(500).json({ error: "Server error" });
  }
};
exports.addNote = async (req, res) => {
  const { title, content } = req.body;
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  course.notes.push({ title, content });
  await course.save();
  res.json(course);
};

exports.completeCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: "Course not found" });

    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.params.id });
    if (!enrollment) return res.status(404).json({ error: "Enrollment not found" });

    const hasContent = course.videos.length > 0 || course.quizzes.length > 0;
    if (hasContent && (!enrollment.quizCompleted || enrollment.progress < 100)) {
      return res.status(400).json({ error: "Complete all videos and quiz first" });
    }

    enrollment.completed = true;
    enrollment.certificateIssuedAt = new Date();
    await enrollment.save();

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    try {
      const pdfBuffer = await generateCertificatePDF({
        studentName: user.name,
        courseTitle: course.title,
        date: new Date()
      });

      await sendCertificateEmail(user.email, user.name, course.title, pdfBuffer, course._id, user._id);
    } catch (emailErr) {
      console.error("Error sending certificate email:", emailErr);
    }

    res.json({ message: "✅ Course completed, certificate issued!" });
  } catch (err) {
    console.error("❌ Error completing course:", err);
    res.status(500).json({ error: "Server error" });
  }
};
