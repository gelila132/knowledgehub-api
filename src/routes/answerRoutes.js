
const express = require("express");

const {
  getAnswersForQuestion,
  createAnswer,
  getAnswerById,
  updateAnswer,
  deleteAnswer,
  acceptAnswer
} = require("../controllers/answerController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Get all answers for a question
router.get("/questions/:questionId/answers", getAnswersForQuestion);

// Create an answer
router.post("/questions/:questionId/answers", protect, createAnswer);

// Accept an answer (question owner only)
router.patch("/answers/:id/accept", protect, acceptAnswer);

// Get one answer
router.get("/answers/:id", getAnswerById);

// Update an answer
router.patch("/answers/:id", protect, updateAnswer);

// Delete an answer
router.delete("/answers/:id", protect, deleteAnswer);

module.exports = router;
