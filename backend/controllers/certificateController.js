const PDFDocument = require("pdfkit");
const Course = require("../models/Course");
const User = require("../models/user");
const Enrollment = require("../models/Enrollment");
const { sendCertificateEmail } = require("../services/emailService");

exports.generateCertificate = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: "Course not found" });

    const student = await User.findById(req.user.id);
    if (!student) return res.status(404).json({ error: "Student not found" });

    const enrollment = await Enrollment.findOne({ student: req.user.id, course: courseId });
    if (!enrollment || !enrollment.completed) {
      return res.status(400).json({ error: "Course not completed or not enrolled" });
    }
    if (enrollment.certificateIssuedAt) {
      return res.status(400).json({ error: "Certificate already issued" });
    }

    // Create PDF
    const doc = new PDFDocument();
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", async () => {
      const pdfBuffer = Buffer.concat(chunks);
      try {
        await sendCertificateEmail(
          student.email,
          student.name,
          course.title,
          pdfBuffer,
          courseId,
          student._id
        );

        enrollment.certificateIssuedAt = new Date();
        await enrollment.save();

        res.json({ success: true, message: "Certificate sent to your email!" });
      } catch (emailErr) {
        console.error(`❌ Email sending failed for ${student.email} / ${course.title}:`, emailErr);
        res.status(500).json({ error: "PDF generated but email failed — contact support" });
      }
    });

    // PDF content
    doc.font("Helvetica-Bold").fontSize(28).fillColor("#2d3436")
      .text("Certificate of Completion", { align: "center" });
    doc.moveDown();
    doc.fontSize(18).fillColor("black").text("This is to certify that", { align: "center" });
    doc.moveDown();
    doc.fontSize(24).fillColor("#0984e3").text(student.name.toUpperCase(), { align: "center" });
    doc.moveDown();
    doc.fontSize(18).text("has successfully completed the course", { align: "center" });
    doc.moveDown();
    doc.fontSize(24).fillColor("#00b894").text(course.title, { align: "center" });
    doc.moveDown();
    doc.fontSize(18).fillColor("black").text(`on ${new Date().toLocaleDateString()}`, { align: "center" });

    doc.end();
  } catch (error) {
    console.error("❌ Error generating certificate:", error);
    res.status(500).json({ error: "Server error" });
  }
};