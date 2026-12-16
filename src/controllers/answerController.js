
const { z } = require("zod");
const prisma = require("../config/database");

const {
  createAnswerSchema,
  updateAnswerSchema
} = require("../validators/answerValidator");

const { sendEmail } = require("../utils/emailService");

function isValidUUID(id) {
  return z.string().uuid().safeParse(id).success;
}

// GET /api/questions/:questionId/answers
async function getAnswersForQuestion(req, res) {
  try {
    const { questionId } = req.params;

    if (!isValidUUID(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: { id: true }
    });

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    const answers = await prisma.answer.findMany({
      where: { questionId },
      orderBy: { createdAt: "asc" },
      include: {
        author: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return res.status(200).json({
      message: "Answers retrieved successfully",
      answers
    });
  } catch (error) {
    console.error("Get answers error:", error);

    return res.status(500).json({
      message: "Could not retrieve answers"
    });
  }
}

// POST /api/questions/:questionId/answers
async function createAnswer(req, res) {
  try {
    const { questionId } = req.params;

    if (!isValidUUID(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const parsed = createAnswerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid answer data",
        errors: parsed.error.issues
      });
    }

    // Find the question and its owner.
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: {
        author: true
      }
    });

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    // Create the answer.
    const answer = await prisma.answer.create({
      data: {
        body: parsed.data.body,
        questionId,
        authorId: req.user.id
      },
      include: {
        author: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    // Send an email notification to the question owner.
    if (question && question.authorId !== req.user.id) {
      await sendEmail(
        question.author.email,
        "New Answer to Your Question - KnowledgeHub",
        `
          <h2>Hello ${question.author.name},</h2>
          <p>Someone has posted a new answer to your question:</p>
          <h3>${question.title}</h3>
          <p>Log in to KnowledgeHub to view the answer.</p>
          <p>Thank you for using KnowledgeHub!</p>
        `
      );
    }

    return res.status(201).json({
      message: "Answer created successfully",
      answer
    });
  } catch (error) {
    console.error("Create answer error:", error);

    return res.status(500).json({
      message: "Could not create answer"
    });
  }
}

// GET /api/answers/:id
async function getAnswerById(req, res) {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ message: "Invalid answer ID" });
    }

    const answer = await prisma.answer.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true
          }
        },
        question: {
          select: {
            id: true,
            title: true
          }
        }
      }
    });

    if (!answer) {
      return res.status(404).json({ message: "Answer not found" });
    }

    return res.status(200).json({
      message: "Answer retrieved successfully",
      answer
    });
  } catch (error) {
    console.error("Get answer error:", error);

    return res.status(500).json({
      message: "Could not retrieve answer"
    });
  }
}

// PATCH /api/answers/:id
async function updateAnswer(req, res) {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ message: "Invalid answer ID" });
    }

    const parsed = updateAnswerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid answer data",
        errors: parsed.error.issues
      });
    }

    const existingAnswer = await prisma.answer.findUnique({
      where: { id }
    });

    if (!existingAnswer) {
      return res.status(404).json({ message: "Answer not found" });
    }

    if (
      existingAnswer.authorId !== req.user.id &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({
        message: "You can only update your own answers"
      });
    }

    const answer = await prisma.answer.update({
      where: { id },
      data: { body: parsed.data.body },
      include: {
        author: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return res.status(200).json({
      message: "Answer updated successfully",
      answer
    });
  } catch (error) {
    console.error("Update answer error:", error);

    return res.status(500).json({
      message: "Could not update answer"
    });
  }
}

// DELETE /api/answers/:id
async function deleteAnswer(req, res) {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ message: "Invalid answer ID" });
    }

    const existingAnswer = await prisma.answer.findUnique({
      where: { id }
    });

    if (!existingAnswer) {
      return res.status(404).json({ message: "Answer not found" });
    }

    if (
      existingAnswer.authorId !== req.user.id &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({
        message: "You can only delete your own answers"
      });
    }

    await prisma.answer.delete({
      where: { id }
    });

    return res.status(200).json({
      message: "Answer deleted successfully"
    });
  } catch (error) {
    console.error("Delete answer error:", error);

    return res.status(500).json({
      message: "Could not delete answer"
    });
  }
}

// PATCH /api/answers/:id/accept
async function acceptAnswer(req, res) {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ message: "Invalid answer ID" });
    }

    // Find the answer and its question.
    const answer = await prisma.answer.findUnique({
      where: { id },
      include: {
        question: true
      }
    });

    if (!answer) {
      return res.status(404).json({
        message: "Answer not found"
      });
    }

    // Only the owner of the question can accept an answer.
    if (answer.question.authorId !== req.user.id) {
      return res.status(403).json({
        message: "Only the question owner can accept an answer"
      });
    }

    // Save this answer as the accepted answer.
    const updatedQuestion = await prisma.question.update({
      where: { id: answer.questionId },
      data: {
        acceptedAnswerId: answer.id
      }
    });

    return res.status(200).json({
      message: "Answer accepted successfully",
      question: updatedQuestion,
      acceptedAnswer: answer
    });
  } catch (error) {
    console.error("Accept answer error:", error);

    return res.status(500).json({
      message: "Failed to accept answer"
    });
  }
}

module.exports = {
  getAnswersForQuestion,
  createAnswer,
  getAnswerById,
  updateAnswer,
  deleteAnswer,
  acceptAnswer
};
