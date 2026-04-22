const nodemailer = require("nodemailer");
require("dotenv").config();

console.log("📋 EMAIL CONFIGURATION DIAGNOSTICS\n");
console.log("GMAIL_USER:", process.env.GMAIL_USER ? "✅ Set" : "❌ Missing");
console.log("GMAIL_PASS:", process.env.GMAIL_PASS ? `✅ Set (${process.env.GMAIL_PASS.length} chars)` : "❌ Missing");
console.log("GMAIL_FROM:", process.env.GMAIL_FROM ? "✅ Set" : "❌ Missing");
console.log("\nAttempting SMTP connection...\n");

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
    console.log("❌ ERROR:", error.message);
    console.log("Error Code:", error.code);
  } else {
    console.log("✅ Connection successful!");
  }
  process.exit(0);
});
