const User = require("../models/user");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// Get all users (admin only)
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users, count: users.length });
  } catch (err) {
    console.error("❌ Error in getUsers:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete user (admin only, cannot delete self)
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    if (userId === req.user.id) {
      return res.status(400).json({ error: "Cannot delete yourself" });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    await user.deleteOne();
    res.json({ msg: "User deleted" });
  } catch (err) {
    console.error("❌ Error in deleteUser:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get all courses (admin only)
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("teacher", "name")
      .sort({ createdAt: -1 });
    res.json({ courses, count: courses.length });
  } catch (err) {
    console.error("❌ Error in getAllCourses:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete any course (admin only)
const deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: "Course not found" });
    await course.deleteOne();
    res.json({ msg: "Course deleted" });
  } catch (err) {
    console.error("❌ Error in deleteCourse:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Admin analytics dashboard
const getAnalytics = async (req, res) => {
  try {
    const [totalUsers, totalCourses, totalEnrollments, activeTeachers, recentUsers] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      User.countDocuments({ role: "teacher" }),
      User.find({ role: "student" }).limit(5).select("name email createdAt")
    ]);

    res.json({ totalUsers, totalCourses, totalEnrollments, activeTeachers, recentUsers });
  } catch (err) {
    console.error("❌ Error in getAnalytics:", err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { getUsers, deleteUser, getAnalytics, getAllCourses, deleteCourse };
