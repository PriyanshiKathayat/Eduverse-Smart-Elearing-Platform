const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { protect, authorize } = require("../middleware/authmiddle");

const {
  getCourses,
  getMyCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  addVideo,
  addNote,
  addQuiz,
  submitQuiz,
  completeCourse
} = require("../controllers/courseController");
const Course = require("../models/Course");

// Public: all courses
router.get("/", getCourses);

// Teacher-only: own courses
router.get("/mine", protect, authorize("teacher"), getMyCourses);

// Teacher-only: create/update/delete
router.post("/create", protect, authorize("teacher"), createCourse);
router.put("/:id", protect, authorize("teacher"), updateCourse);
router.delete("/:id", protect, authorize("teacher"), deleteCourse);

// Teacher-only: add content
router.post("/:id/videos", protect, authorize("teacher"), upload.single("video"), addVideo);
router.post("/:id/notes", protect, authorize("teacher"), addNote);
router.post("/:id/quizzes", protect, authorize("teacher"), addQuiz);

// Alternative route names for backward compatibility
router.post("/:id/video", protect, authorize("teacher"), upload.single("video"), addVideo);
router.post("/:id/note", protect, authorize("teacher"), addNote);
router.post("/:id/quiz", protect, authorize("teacher"), addQuiz);

// Student actions
router.post("/:id/quizzes/submit", protect, submitQuiz);
router.post("/:id/complete", protect, completeCourse);

// Get course by ID (public)
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("teacher", "name email");
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json(course);
  } catch (err) {
    console.error("❌ Error fetching course:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;