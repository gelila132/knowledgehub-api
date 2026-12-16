const prisma = require("../config/database");

// GET ALL USERS
async function getAllUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        reputation: true,
        createdAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      message: "Users retrieved successfully",
      count: users.length,
      users
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      message: "Could not retrieve users"
    });
  }
}

// UPDATE USER ROLE
async function updateUserRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["USER", "ADMIN"].includes(role)) {
      return res.status(400).json({
        message: "Role must be USER or ADMIN"
      });
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Prevent an admin from accidentally removing their own admin role.
    if (user.id === req.user.id && role !== "ADMIN") {
      return res.status(400).json({
        message: "You cannot remove your own admin role"
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    });

    return res.status(200).json({
      message: "User role updated successfully",
      user: updatedUser
    });
  } catch (error) {
    console.error("Update user role error:", error);

    return res.status(500).json({
      message: "Could not update user role"
    });
  }
}

// DELETE USER
async function deleteUser(req, res) {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({
        message: "You cannot delete your own account"
      });
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    await prisma.user.delete({
      where: { id }
    });

    return res.status(200).json({
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      message: "Could not delete user"
    });
  }
}

// GET ALL QUESTIONS
async function getAllQuestions(req, res) {
  try {
    const questions = await prisma.question.findMany({
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            answers: true,
            comments: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      message: "Questions retrieved successfully",
      count: questions.length,
      questions
    });
  } catch (error) {
    console.error("Get questions error:", error);

    return res.status(500).json({
      message: "Could not retrieve questions"
    });
  }
}

// DELETE QUESTION
async function deleteQuestion(req, res) {
  try {
    const { id } = req.params;

    const question = await prisma.question.findUnique({
      where: { id }
    });

    if (!question) {
      return res.status(404).json({
        message: "Question not found"
      });
    }

    await prisma.question.delete({
      where: { id }
    });

    return res.status(200).json({
      message: "Question deleted successfully"
    });
  } catch (error) {
    console.error("Delete question error:", error);

    return res.status(500).json({
      message: "Could not delete question"
    });
  }
}

// DELETE ANSWER
async function adminDeleteAnswer(req, res) {
  try {
    const { id } = req.params;

    const answer = await prisma.answer.findUnique({
      where: { id }
    });

    if (!answer) {
      return res.status(404).json({
        message: "Answer not found"
      });
    }

    await prisma.answer.delete({
      where: { id }
    });

    return res.status(200).json({
      message: "Answer deleted successfully"
    });
  } catch (error) {
    console.error("Admin delete answer error:", error);

    return res.status(500).json({
      message: "Could not delete answer"
    });
  }
}

module.exports = {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllQuestions,
  deleteQuestion,
  adminDeleteAnswer
};
