
const { z } = require("zod");
const prisma = require("../config/database");
const {
  createCommentSchema,
  updateCommentSchema
} = require("../validators/commentValidator");

const isValidId = (id) => z.string().uuid().safeParse(id).success;

// Create a comment on a question
const createQuestionComment = async (req, res) => {
  try {
    const { questionId } = req.params;
    const parsed = createCommentSchema.safeParse(req.body);

    if (!isValidId(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.issues
      });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId }
    });

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    const comment = await prisma.comment.create({
      data: {
        body: parsed.data.body,
        authorId: req.user.id,
        questionId
      },
      include: {
        author: {
          select: { id: true, name: true }
        }
      }
    });

    return res.status(201).json({
      message: "Comment created successfully",
      comment
    });
  } catch (error) {
    console.error("Create question comment error:", error);
    return res.status(500).json({ message: "Failed to create comment" });
  }
};

// Create a comment on an answer
const createAnswerComment = async (req, res) => {
  try {
    const { answerId } = req.params;
    const parsed = createCommentSchema.safeParse(req.body);

    if (!isValidId(answerId)) {
      return res.status(400).json({ message: "Invalid answer ID" });
    }

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.issues
      });
    }

    const answer = await prisma.answer.findUnique({
      where: { id: answerId }
    });

    if (!answer) {
      return res.status(404).json({ message: "Answer not found" });
    }

    const comment = await prisma.comment.create({
      data: {
        body: parsed.data.body,
        authorId: req.user.id,
        answerId
      },
      include: {
        author: {
          select: { id: true, name: true }
        }
      }
    });

    return res.status(201).json({
      message: "Comment created successfully",
      comment
    });
  } catch (error) {
    console.error("Create answer comment error:", error);
    return res.status(500).json({ message: "Failed to create comment" });
  }
};

// Get comments for a question
const getQuestionComments = async (req, res) => {
  try {
    const { questionId } = req.params;

    if (!isValidId(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId }
    });

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    const comments = await prisma.comment.findMany({
      where: { questionId },
      orderBy: { createdAt: "asc" },
      include: {
        author: {
          select: { id: true, name: true }
        }
      }
    });

    return res.status(200).json({
      message: "Comments retrieved successfully",
      comments
    });
  } catch (error) {
    console.error("Get question comments error:", error);
    return res.status(500).json({ message: "Failed to retrieve comments" });
  }
};

// Get comments for an answer
const getAnswerComments = async (req, res) => {
  try {
    const { answerId } = req.params;

    if (!isValidId(answerId)) {
      return res.status(400).json({ message: "Invalid answer ID" });
    }

    const answer = await prisma.answer.findUnique({
      where: { id: answerId }
    });

    if (!answer) {
      return res.status(404).json({ message: "Answer not found" });
    }

    const comments = await prisma.comment.findMany({
      where: { answerId },
      orderBy: { createdAt: "asc" },
      include: {
        author: {
          select: { id: true, name: true }
        }
      }
    });

    return res.status(200).json({
      message: "Comments retrieved successfully",
      comments
    });
  } catch (error) {
    console.error("Get answer comments error:", error);
    return res.status(500).json({ message: "Failed to retrieve comments" });
  }
};

// Update your own comment
const updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updateCommentSchema.safeParse(req.body);

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid comment ID" });
    }

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.issues
      });
    }

    const comment = await prisma.comment.findUnique({
      where: { id }
    });

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.authorId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "You can only update your own comments"
      });
    }

    const updatedComment = await prisma.comment.update({
      where: { id },
      data: { body: parsed.data.body },
      include: {
        author: {
          select: { id: true, name: true }
        }
      }
    });

    return res.status(200).json({
      message: "Comment updated successfully",
      comment: updatedComment
    });
  } catch (error) {
    console.error("Update comment error:", error);
    return res.status(500).json({ message: "Failed to update comment" });
  }
};

// Delete your own comment
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid comment ID" });
    }

    const comment = await prisma.comment.findUnique({
      where: { id }
    });

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.authorId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "You can only delete your own comments"
      });
    }

    await prisma.comment.delete({
      where: { id }
    });

    return res.status(200).json({
      message: "Comment deleted successfully"
    });
  } catch (error) {
    console.error("Delete comment error:", error);
    return res.status(500).json({ message: "Failed to delete comment" });
  }
};

module.exports = {
  createQuestionComment,
  createAnswerComment,
  getQuestionComments,
  getAnswerComments,
  updateComment,
  deleteComment
};
