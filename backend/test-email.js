const dotenv = require("dotenv");
dotenv.config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.log("❌ SMTP Connection Failed:");
    console.log(error.message);
  } else {
    console.log("✅ SMTP Connection Successful!");
    console.log("Ready to send emails");
  }
  process.exit(0);
});
