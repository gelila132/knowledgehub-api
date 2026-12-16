
const express = require("express");

const {
  createQuestionComment,
  createAnswerComment,
  getQuestionComments,
  getAnswerComments,
  updateComment,
  deleteComment
} = require("../controllers/commentController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Question comments
router.post("/questions/:questionId/comments", protect, createQuestionComment);
router.get("/questions/:questionId/comments", getQuestionComments);

// Answer comments
router.post("/answers/:answerId/comments", protect, createAnswerComment);
router.get("/answers/:answerId/comments", getAnswerComments);

// Update and delete comments
router.patch("/comments/:id", protect, updateComment);
router.delete("/comments/:id", protect, deleteComment);

module.exports = router;
