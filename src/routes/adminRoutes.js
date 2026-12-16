const express = require("express");

const {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllQuestions,
  deleteQuestion,
  adminDeleteAnswer
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

// All admin routes require authentication and ADMIN role.
router.use(protect, adminOnly);

router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

router.get("/questions", getAllQuestions);
router.delete("/questions/:id", deleteQuestion);

router.delete("/answers/:id", adminDeleteAnswer);

module.exports = router;
