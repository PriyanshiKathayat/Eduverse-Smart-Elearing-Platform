const express = require("express");
const router = express.Router();
const { generateCertificate } = require("../controllers/certificateController");
const { protect } = require("../middleware/authmiddle");

// Student claim/generate certificate after completion
router.post("/:courseId", protect, generateCertificate);

module.exports = router;