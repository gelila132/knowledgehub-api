const express = require("express");

const {
  getAnswersForQuestion,
  createAnswer,
  getAnswerById,
  updateAnswer,
  deleteAnswer
} = require("../controllers/answerController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// List answers for a question
router.get("/questions/:questionId/answers", getAnswersForQuestion);

// Create an answer (login required)
router.post("/questions/:questionId/answers", protect, createAnswer);

// View one answer
router.get("/answers/:id", getAnswerById);

// Update or delete an answer (login required)
router.patch("/answers/:id", protect, updateAnswer);
router.delete("/answers/:id", protect, deleteAnswer);

module.exports = router;
