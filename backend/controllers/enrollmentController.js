const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/user");
const { generateCertificatePDF } = require("../templates/certificateTemplate");
const { sendCertificateEmail } = require("../services/emailService");

// Student enroll in course
exports.enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    // Check if already enrolled
    const existing = await Enrollment.findOne({ student: studentId, course: courseId });
    if (existing) {
      return res.status(400).json({ msg: "Already enrolled" });
    }

    const enrollment = new Enrollment({ student: studentId, course: courseId });
    await enrollment.save();

    res.status(201).json(enrollment);
  } catch (err) {
    console.error("❌ Error enrolling:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get all enrollments for a student
exports.getEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .populate("course", "title description");
    res.json(enrollments);
  } catch (err) {
    console.error("❌ Error fetching enrollments:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get enrollment for a specific course
exports.getEnrollmentByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const enrollment = await Enrollment.findOne({ student: req.user.id, course: courseId })
      .populate("course", "title description");
    if (!enrollment) {
      return res.status(404).json({ msg: "Not enrolled in this course" });
    }
    res.json(enrollment);
  } catch (err) {
    console.error("❌ Error fetching enrollment by course:", err);
    res.status(500).json({ error: err.message });
  }
};

// Unenroll from a course
exports.unenrollCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const enrollment = await Enrollment.findOneAndDelete({ student: studentId, course: courseId });
    if (!enrollment) {
      return res.status(404).json({ msg: "Enrollment not found" });
    }

    res.json({ msg: "Unenrolled successfully" });
  } catch (err) {
    console.error("❌ Error unenrolling:", err);
    res.status(500).json({ error: err.message });
  }
};
exports.completeCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: "Course not found" });

    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.params.id });
    if (!enrollment) return res.status(404).json({ error: "Enrollment not found" });

    enrollment.completed = true;
    enrollment.certificateIssuedAt = new Date();
    await enrollment.save();

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const pdfBuffer = await generateCertificatePDF({
      studentName: user.name,
      courseTitle: course.title,
      date: new Date()
    });

    await sendCertificateEmail(user.email, user.name, course.title, pdfBuffer, course._id, user._id);

    res.json({ message: "✅ Course completed, certificate sent via Gmail!" });
  } catch (err) {
    console.error("❌ Error completing course:", err);
    res.status(500).json({ error: "Server error" });
  }
};
