const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authmiddle");
const { enrollCourse, getEnrollments } = require("../controllers/enrollmentController");

// Student enroll in a course
router.post("/:courseId/enroll", protect, enrollCourse);

// Student view their enrollments
router.get("/", protect, getEnrollments);

module.exports = router;

