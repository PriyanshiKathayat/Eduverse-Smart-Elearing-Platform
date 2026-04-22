const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/user");
const { generateCertificatePDF } = require("../templates/certificateTemplate");
const { sendCertificateEmail } = require("../services/emailService");

exports.submitQuiz = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { answers } = req.body;

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId,
    }).populate("course");

    if (!enrollment) return res.status(404).json({ error: "Not enrolled" });
    if (enrollment.quizCompleted) return res.status(400).json({ error: "Quiz already completed" });

    const course = enrollment.course;
    if (!course.quizzes || !course.quizzes[0]) {
      return res.status(400).json({ error: "No quiz available" });
    }

    const quiz = course.quizzes[0];

    // Check max attempts
    if (enrollment.quizAttempts >= (quiz.maxAttempts || 1)) {
      return res.status(400).json({ error: "Max quiz attempts reached" });
    }

    const score = answers.reduce(
      (points, ans, i) => points + (ans === quiz.questions[i]?.correct ? 1 : 0),
      0
    );
    const total = quiz.questions.length;
    const percentage = Math.round((score / total) * 100);

    enrollment.quizScore = score;
    enrollment.quizAttempts += 1;
    enrollment.quizCompleted = true;
    enrollment.completed = percentage >= (quiz.passingScore || 70);

    await enrollment.save();

    res.json({ score, total, percentage, passed: enrollment.completed });

    // Background certificate generation if passed
    if (enrollment.completed) {
      try {
        // Fetch full user data for certificate
        const user = await User.findById(req.user.id);
        if (!user) {
          console.error("❌ User not found for certificate generation");
          return;
        }

        const pdfBuffer = await generateCertificatePDF({
          studentName: user.name,
          courseTitle: course.title,
          date: new Date(),
        });

        await sendCertificateEmail(
          user.email,
          user.name,
          course.title,
          pdfBuffer,
          course._id,
          user._id
        );
      } catch (err) {
        console.error("❌ Certificate generation failed:", err);
      }
    }
  } catch (error) {
    console.error("❌ Error in submitQuiz:", error);
    res.status(500).json({ error: "Server error" });
  }
};