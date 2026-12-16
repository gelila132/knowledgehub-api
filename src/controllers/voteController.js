
const { z } = require("zod");
const prisma = require("../config/database");
const { voteSchema } = require("../validators/voteValidator");
const { updateAuthorReputation } = require("../utils/reputation");

const isValidId = (id) => z.string().uuid().safeParse(id).success;

// Vote on a question
const voteOnQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const parsed = voteSchema.safeParse(req.body);

    if (!isValidId(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid vote type",
        errors: parsed.error.issues
      });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId }
    });

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    if (question.authorId === req.user.id) {
      return res.status(403).json({
        message: "You cannot vote on your own question"
      });
    }

    const vote = await prisma.$transaction(async (tx) => {
      const existingVote = await tx.vote.findUnique({
        where: {
          userId_questionId: {
            userId: req.user.id,
            questionId
          }
        }
      });

      await updateAuthorReputation(
        tx,
        question.authorId,
        existingVote?.type,
        parsed.data.type,
        "QUESTION"
      );

      return tx.vote.upsert({
        where: {
          userId_questionId: {
            userId: req.user.id,
            questionId
          }
        },
        update: {
          type: parsed.data.type
        },
        create: {
          type: parsed.data.type,
          userId: req.user.id,
          questionId
        }
      });
    });

    return res.status(200).json({
      message: "Question vote saved successfully",
      vote
    });
  } catch (error) {
    console.error("Vote on question error:", error);
    return res.status(500).json({
      message: "Failed to vote on question"
    });
  }
};

// Vote on an answer
const voteOnAnswer = async (req, res) => {
  try {
    const { answerId } = req.params;
    const parsed = voteSchema.safeParse(req.body);

    if (!isValidId(answerId)) {
      return res.status(400).json({ message: "Invalid answer ID" });
    }

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid vote type",
        errors: parsed.error.issues
      });
    }

    const answer = await prisma.answer.findUnique({
      where: { id: answerId }
    });

    if (!answer) {
      return res.status(404).json({ message: "Answer not found" });
    }

    if (answer.authorId === req.user.id) {
      return res.status(403).json({
        message: "You cannot vote on your own answer"
      });
    }

    const vote = await prisma.$transaction(async (tx) => {
      const existingVote = await tx.vote.findUnique({
        where: {
          userId_answerId: {
            userId: req.user.id,
            answerId
          }
        }
      });

      await updateAuthorReputation(
        tx,
        answer.authorId,
        existingVote?.type,
        parsed.data.type,
        "ANSWER"
      );

      return tx.vote.upsert({
        where: {
          userId_answerId: {
            userId: req.user.id,
            answerId
          }
        },
        update: {
          type: parsed.data.type
        },
        create: {
          type: parsed.data.type,
          userId: req.user.id,
          answerId
        }
      });
    });

    return res.status(200).json({
      message: "Answer vote saved successfully",
      vote
    });
  } catch (error) {
    console.error("Vote on answer error:", error);
    return res.status(500).json({
      message: "Failed to vote on answer"
    });
  }
};

// Remove a question vote
const removeQuestionVote = async (req, res) => {
  try {
    const { questionId } = req.params;

    if (!isValidId(questionId)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingVote = await tx.vote.findUnique({
        where: {
          userId_questionId: {
            userId: req.user.id,
            questionId
          }
        }
      });

      if (!existingVote) {
        return { count: 0 };
      }

      const question = await tx.question.findUnique({
        where: { id: questionId }
      });

      if (!question) {
        return { count: 0 };
      }

      await updateAuthorReputation(
        tx,
        question.authorId,
        existingVote.type,
        null,
        "QUESTION"
      );

      await tx.vote.delete({
        where: { id: existingVote.id }
      });

      return { count: 1 };
    });

    return res.status(200).json({
      message: result.count
        ? "Question vote removed successfully"
        : "No question vote found to remove"
    });
  } catch (error) {
    console.error("Remove question vote error:", error);
    return res.status(500).json({
      message: "Failed to remove vote"
    });
  }
};

// Remove an answer vote
const removeAnswerVote = async (req, res) => {
  try {
    const { answerId } = req.params;

    if (!isValidId(answerId)) {
      return res.status(400).json({ message: "Invalid answer ID" });
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingVote = await tx.vote.findUnique({
        where: {
          userId_answerId: {
            userId: req.user.id,
            answerId
          }
        }
      });

      if (!existingVote) {
        return { count: 0 };
      }

      const answer = await tx.answer.findUnique({
        where: { id: answerId }
      });

      if (!answer) {
        return { count: 0 };
      }

      await updateAuthorReputation(
        tx,
        answer.authorId,
        existingVote.type,
        null,
        "ANSWER"
      );

      await tx.vote.delete({
        where: { id: existingVote.id }
      });

      return { count: 1 };
    });

    return res.status(200).json({
      message: result.count
        ? "Answer vote removed successfully"
        : "No answer vote found to remove"
    });
  } catch (error) {
    console.error("Remove answer vote error:", error);
    return res.status(500).json({
      message: "Failed to remove vote"
    });
  }
};

module.exports = {
  voteOnQuestion,
  voteOnAnswer,
  removeQuestionVote,
  removeAnswerVote
};
