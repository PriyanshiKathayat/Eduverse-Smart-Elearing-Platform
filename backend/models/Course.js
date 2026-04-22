const mongoose = require("mongoose");

// Question schema
const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correct: { type: Number, required: true } // index of correct option
});

// Quiz schema
const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  passingScore: { type: Number, default: 50 },

  maxAttempts: { type: Number, default: 1 },
  questions: [questionSchema]
});

// Video schema
const videoSchema = new mongoose.Schema({
  filename: { type: String },
  path: { type: String }, // ✅ added to match controller
  uploadedAt: { type: Date, default: Date.now }
});

// Note schema
const noteSchema = new mongoose.Schema({
  title: { type: String },
  content: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Course schema
const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true },
    description: { type: String },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String },
    tags: [{ type: String }],
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner"
    },
    status: { type: String, enum: ["draft", "published"], default: "draft" }, // ✅ added
    videos: [videoSchema],
    notes: [noteSchema],
    quizzes: [quizSchema]
  },
  { timestamps: true }
);

// Indexes for faster queries
courseSchema.index({ category: 1 });
courseSchema.index({ tags: 1 });

module.exports = mongoose.model("Course", courseSchema);