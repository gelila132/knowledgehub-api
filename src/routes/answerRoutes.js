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

/**
 * @swagger
 * tags:
 *   name: Answers
 *   description: Answer management
 */

/**
 * @swagger
 * /questions/{questionId}/answers:
 *   get:
 *     summary: Get all answers for a question
 *     tags: [Answers]
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Answers retrieved successfully
 *       400:
 *         description: Invalid question ID
 *       404:
 *         description: Question not found
 *
 *   post:
 *     summary: Create an answer for a question
 *     tags: [Answers]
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
 *               - body
 *             properties:
 *               body:
 *                 type: string
 *                 example: This is my answer to the question.
 *     responses:
 *       201:
 *         description: Answer created successfully
 *       400:
 *         description: Invalid answer data
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Question not found
 */

/**
 * @swagger
 * /answers/{id}:
 *   get:
 *     summary: Get one answer by ID
 *     tags: [Answers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Answer retrieved successfully
 *       404:
 *         description: Answer not found
 *
 *   patch:
 *     summary: Update an answer
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               - body
 *             properties:
 *               body:
 *                 type: string
 *                 example: This is my updated answer.
 *     responses:
 *       200:
 *         description: Answer updated successfully
 *       403:
 *         description: Not allowed to update this answer
 *       404:
 *         description: Answer not found
 *
 *   delete:
 *     summary: Delete an answer
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Answer deleted successfully
 *       403:
 *         description: Not allowed to delete this answer
 *       404:
 *         description: Answer not found
 */

/**
 * @swagger
 * /answers/{id}/accept:
 *   patch:
 *     summary: Accept an answer
 *     description: Only the owner of the question can accept an answer.
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Answer accepted successfully
 *       403:
 *         description: Only the question owner can accept an answer
 *       404:
 *         description: Answer not found
 */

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
