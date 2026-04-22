const express = require("express");
const router = express.Router();
const { 
  registerUser, 
  loginUser,
  refreshAccessToken,
  requestPasswordReset,
  resetPassword
} = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh", refreshAccessToken);
router.post("/password-reset", requestPasswordReset);
router.post("/reset-password", resetPassword);

module.exports = router;