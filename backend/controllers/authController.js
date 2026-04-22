const User = require("../models/user");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendEmail } = require("../services/emailService");
const { generateCertificatePDF } = require("../templates/certificateTemplate");

// Generate access token
const generateAccessToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET not configured!");
  }
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
};

// Generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || "refresh-secret",
    { expiresIn: "7d" }
  );
};

// Register
const registerUser = async (req, res) => {
  try {
    console.log("📝 Register request received");
    console.log("Request body:", { ...req.body, password: "***" });
    
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      console.warn("⚠️ Missing required fields");
      return res.status(400).json({ error: "All fields are required" });
    }

    console.log("✅ Validation passed, checking existing user...");
    
    const existing = await User.findOne({ email });
    if (existing) {
      console.warn(`⚠️ User already exists with email: ${email}`);
      return res.status(400).json({ error: "User already exists" });
    }

    console.log("✅ User does not exist, creating new user...");
    
    // Create user (password will be hashed by pre-save hook)
    const user = new User({ name, email, password, role: role || "student" });
    
    console.log("📦 User object created, saving to database...");
    await user.save();
    console.log(`✅ User saved successfully with ID: ${user._id}`);

    console.log("🔐 Generating tokens...");
    
    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    console.log("✅ Tokens generated, sending response");

    // Send welcome email
    const welcomeHTML = `
      <h2>Welcome to Smart E-Learning! 🎓</h2>
      <p>Hi <strong>${name}</strong>,</p>
      <p>Your account has been created successfully as a <strong>${role || 'student'}</strong>.</p>
      <p>Start learning today and explore our wide range of courses!</p>
      <p>Best regards,<br>Smart E-Learning Team</p>
    `;
    
    /*try {
      await sendEmail(email, "Welcome to Smart E-Learning!", `Welcome ${name}!`, welcomeHTML);
    } catch (err) {
      console.error("❌ Welcome email failed (non-critical):", err.message);
    }*/

    res.status(201).json({
      accessToken,
      refreshToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
    
    console.log(`✅ Registration completed for user: ${email}`);
  } catch (err) {
    console.error("❌ Error in registerUser:", err.message);
    console.error("Error type:", err.constructor.name);
    console.error("Error details:", {
      message: err.message,
      code: err.code,
      stack: err.stack
    });
    
    res.status(500).json({ 
      error: "Server error during registration", 
      message: err.message,
      type: err.constructor.name 
    });
  }
};

// Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Please fill all fields" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.json({
      accessToken,
      refreshToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error("❌ Error in loginUser:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Refresh Token
const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ error: "Refresh token required" });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || "refresh-secret"
    );

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    const newAccessToken = generateAccessToken(user);
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    console.error("❌ Refresh token error:", err.message);
    res.status(401).json({ error: "Invalid refresh token" });
  }
};

// Password Reset - Step 1: Request reset
const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Generate reset token (valid for 1 hour)
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    // Send reset email
    const resetLink = `${process.env.FRONTEND_URL || "http://localhost:5000"}/reset-password.html?token=${resetToken}`;
    const resetHTML = `
      <h2>Password Reset Request</h2>
      <p>Hi ${user.name},</p>
      <p>You requested a password reset. Click the link below to reset your password (valid for 1 hour):</p>
      <a href="${resetLink}" style="background-color: #0984e3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
      <p>If you didn't request this, please ignore this email.</p>
    `;

    await sendEmail(
      email,
      "Password Reset Request",
      "You requested a password reset",
      resetHTML
    );

    res.json({ msg: "Password reset email sent" });
  } catch (err) {
    console.error("❌ Password reset request error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Password Reset - Step 2: Reset password
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: "Token and new password required" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ msg: "Password reset successful. Please login with your new password." });
  } catch (err) {
    console.error("❌ Password reset error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Certificate email sender
const sendCertificate = async (studentEmail, studentName, courseTitle, pdfBuffer, courseId, studentId) => {
  const filename = `certificate-${courseId.slice(-6)}-${studentId.slice(-6)}.pdf`;

  try {
    await sendEmail(
      studentEmail,
      `Course Completion Certificate - ${courseTitle}`,
      `Congratulations ${studentName}! You completed ${courseTitle}. Certificate attached.`,
      `<p>Congratulations <strong>${studentName}</strong> 🎉<br/>You have successfully completed <em>${courseTitle}</em>. Your certificate is attached.</p>`,
      [{ filename, content: pdfBuffer, contentType: "application/pdf" }]
    );
    console.log(`✅ Certificate sent for "${courseTitle}" to ${studentName} (${studentEmail})`);
  } catch (err) {
    console.error(`❌ Failed to send certificate for "${courseTitle}" to ${studentEmail}:`, err);
    throw err;
  }
};

module.exports = { 
  registerUser, 
  loginUser, 
  refreshAccessToken,
  requestPasswordReset,
  resetPassword,
  sendCertificate 
};