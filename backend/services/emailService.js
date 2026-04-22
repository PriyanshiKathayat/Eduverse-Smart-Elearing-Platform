const nodemailer = require("nodemailer");

// Create transporter with proper configuration
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // TLS (use false for port 587)
  auth: {
    user: process.env.GMAIL_USER?.trim(),
    pass: process.env.GMAIL_PASS?.trim(), // 16-char Gmail App Password
  },
  connectionTimeout: 5000,
  socketTimeout: 5000,
});

// Verify connection on startup
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ SMTP Connection Error:", error.message);
    console.error("📋 Gmail Configuration Debug:");
    console.error("   - User (first 10 chars):", process.env.GMAIL_USER?.substring(0, 10));
    console.error("   - Pass length:", process.env.GMAIL_PASS?.length);
    console.error("   - From email:", process.env.GMAIL_FROM);
  } else {
    console.log("✅ SMTP Server is ready to send emails");
  }
});

// General email sender
exports.sendEmail = async (to, subject, text, html = null, attachments = []) => {
  try {
    // Validate email format
    if (!to || !to.includes("@")) {
      throw new Error(`Invalid email address: ${to}`);
    }

    const mailOptions = {
      from: process.env.GMAIL_FROM,
      to,
      subject,
      text,
      html,
      attachments,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully!");
    console.log(`   📧 To: ${to}`);
    console.log(`   📬 Message ID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error("❌ Error sending email:", err.message);
    console.error("📋 Details:", err.response || err);
    throw err;
  }
};

// Certificate email sender
exports.sendCertificateEmail = async (
  to,
  studentName,
  courseTitle,
  pdfBuffer,
  courseId,
  studentId
) => {
  try {
    const filename = `certificate-${courseId}-${studentId}.pdf`;

    const mailOptions = {
      from: process.env.GMAIL_FROM,
      to,
      subject: `Course Completion Certificate - ${courseTitle}`,
      text: `Congratulations ${studentName}! You have successfully completed ${courseTitle}. Certificate attached.`,
      html: `<p>Congratulations <strong>${studentName}</strong> 🎉<br/>You have successfully completed <em>${courseTitle}</em>. Your certificate is attached.</p>`,
      attachments: [
        {
          filename,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Certificate email sent successfully!");
    console.log(`   👤 To: ${to}`);
    console.log(`   📜 Course: ${courseTitle}`);
    console.log(`   📬 Message ID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error("❌ Error sending certificate email:", err.message);
    console.error("📋 Details:", err.response || err);
    throw err;
  }
};