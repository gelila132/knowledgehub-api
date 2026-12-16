
const express = require("express");

const {
  voteOnQuestion,
  voteOnAnswer,
  removeQuestionVote,
  removeAnswerVote
} = require("../controllers/voteController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Question voting
router.post("/questions/:questionId/vote", protect, voteOnQuestion);
router.delete("/questions/:questionId/vote", protect, removeQuestionVote);

// Answer voting
router.post("/answers/:answerId/vote", protect, voteOnAnswer);
router.delete("/answers/:answerId/vote", protect, removeAnswerVote);

module.exports = router;
