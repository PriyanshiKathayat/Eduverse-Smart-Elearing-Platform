const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  enrolledAt: { type: Date, default: Date.now },
  quizScore: { type: Number, default: 0 },
  quizCompleted: { type: Boolean, default: false },
  quizAttempts: { type: Number, default: 0 },
  progress: { type: Number, default: 0, min: 0, max: 100 }, // ✅ added validation
  completed: { type: Boolean, default: false },
  certificateIssuedAt: { type: Date }
});

// Prevent duplicate enrollments
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

// Helpful index for course analytics
enrollmentSchema.index({ course: 1 });

module.exports = mongoose.model("Enrollment", enrollmentSchema);