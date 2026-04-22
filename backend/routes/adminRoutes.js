const express = require("express");
const router = express.Router();
const { protect, authorize, adminOnly } = require("../middleware/authmiddle");
const { 
  getUsers, 
  deleteUser, 
  getAnalytics, 
  getAllCourses, 
  deleteCourse 
} = require("../controllers/adminController");

// Admin-only routes (protected with admin ID verification)
router.get("/users", protect, authorize("admin"), adminOnly, getUsers);
router.delete("/users/:id", protect, authorize("admin"), adminOnly, deleteUser);
router.get("/analytics", protect, authorize("admin"), adminOnly, getAnalytics);
router.get("/courses", protect, authorize("admin"), adminOnly, getAllCourses);
router.delete("/courses/:id", protect, authorize("admin"), adminOnly, deleteCourse);

module.exports = router;