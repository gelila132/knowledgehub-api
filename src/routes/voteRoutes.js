const express = require("express");

const {
  voteOnQuestion,
  voteOnAnswer,
  removeQuestionVote,
  removeAnswerVote
} = require("../controllers/voteController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Votes
 *   description: Question and answer voting
 */

/**
 * @swagger
 * /questions/{questionId}/vote:
 *   post:
 *     summary: Vote on a question
 *     tags: [Votes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [UPVOTE, DOWNVOTE]
 *                 example: UPVOTE
 *     responses:
 *       200:
 *         description: Vote submitted successfully
 *       400:
 *         description: Invalid vote type or cannot vote on own question
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Question not found
 *
 *   delete:
 *     summary: Remove a vote from a question
 *     tags: [Votes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Vote removed successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Question or vote not found
 */

/**
 * @swagger
 * /answers/{answerId}/vote:
 *   post:
 *     summary: Vote on an answer
 *     tags: [Votes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: answerId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [UPVOTE, DOWNVOTE]
 *                 example: UPVOTE
 *     responses:
 *       200:
 *         description: Vote submitted successfully
 *       400:
 *         description: Invalid vote type or cannot vote on own answer
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Answer not found
 *
 *   delete:
 *     summary: Remove a vote from an answer
 *     tags: [Votes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: answerId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Vote removed successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Answer or vote not found
 */

// Question voting
router.post("/questions/:questionId/vote", protect, voteOnQuestion);
router.delete("/questions/:questionId/vote", protect, removeQuestionVote);

// Answer voting
router.post("/answers/:answerId/vote", protect, voteOnAnswer);
router.delete("/answers/:answerId/vote", protect, removeAnswerVote);

module.exports = router;
