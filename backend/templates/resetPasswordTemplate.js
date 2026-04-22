module.exports = (resetLink) => `
  <h2>Password Reset Request</h2>
  <p>Click the button below to reset your password:</p>
  <a href="${resetLink}" target="_blank" rel="noopener noreferrer"
     style="display:inline-block;padding:10px 20px;background:#0984e3;color:#fff;text-decoration:none;border-radius:5px;">
     Reset Password
  </a>
  <p>If the button doesn’t work, copy and paste this link into your browser:</p>
  <p>${resetLink}</p>
  <p>This link will expire in 15 minutes.</p>
  <p>If you did not request a password reset, please ignore this email.</p>
`;