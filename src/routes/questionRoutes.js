
const express = require("express");

const {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion
} = require("../controllers/questionController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getQuestions);
router.get("/:id", getQuestionById);

// Protected routes
router.post("/", protect, createQuestion);
router.put("/:id", protect, updateQuestion);
router.delete("/:id", protect, deleteQuestion);

module.exports = router;
