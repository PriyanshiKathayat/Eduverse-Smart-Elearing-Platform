const express = require("express");
const router = express.Router();
const { submitQuiz } = require("../controllers/quizController");
const { protect } = require("../middleware/authmiddle");

// Student submit quiz
router.post("/:courseId/quizzes/submit", protect, submitQuiz);

module.exports = router;
