function isValidUUID(id) {
  return z.string().uuid().safeParse(id).success;
}
function isValidUUID(id) {
  return z.string().uuid().safeParse(id).success;
}
const prisma = require("../config/database");
const { z } = require("zod");

const questionSchema = z.object({
  title: z.string().trim().min(10).max(200),
  description: z.string().trim().min(20),
  tags: z.array(z.string().trim().min(1).max(30)).optional().default([])
});

function prepareTags(tags) {
  return [...new Set(tags.map(tag => tag.trim()).filter(Boolean))];
}

function makeSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function tagRelations(tags) {
  return {
    create: prepareTags(tags).map(name => ({
      tag: {
        connectOrCreate: {
          where: { name },
          create: {
            name,
            slug: makeSlug(name)
          }
        }
      }
    }))
  };
}

// POST /api/questions
async function createQuestion(req, res) {
  try {
    const parsed = questionSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid question data",
        errors: parsed.error.issues
      });
    }

    const { title, description, tags } = parsed.data;

    const question = await prisma.question.create({
      data: {
        title,
        description,
        authorId: req.user.id,
        tags: tagRelations(tags)
      },
      include: {
        author: {
          select: { id: true, name: true }
        },
        tags: {
          include: {
            tag: true
          }
        }
      }
    });

    return res.status(201).json({
      message: "Question created successfully",
      question
    });
  } catch (error) {
    console.error("Create question error:", error);
    return res.status(500).json({
      message: "Could not create question"
    });
  }
}

// GET /api/questions
async function getQuestions(req, res) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const search = req.query.search?.trim();
    const tag = req.query.tag?.trim();

    const allowedSortFields = ["createdAt", "views", "title"];
    const sortBy = allowedSortFields.includes(req.query.sortBy)
      ? req.query.sortBy
      : "createdAt";

    const sortOrder = req.query.order === "asc" ? "asc" : "desc";

    const where = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } }
      ];
    }

    if (tag) {
      where.tags = {
        some: {
          tag: {
            name: { equals: tag, mode: "insensitive" }
          }
        }
      };
    }

    const [questions, total] = await prisma.$transaction([
      prisma.question.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          author: {
            select: { id: true, name: true }
          },
          tags: {
            include: { tag: true }
          }
        }
      }),
      prisma.question.count({ where })
    ]);

    return res.status(200).json({
      message: "Questions retrieved successfully",
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      questions
    });
  } catch (error) {
    console.error("Get questions error:", error);
    return res.status(500).json({
      message: "Could not retrieve questions"
    });
  }
}

// GET /api/questions/:id
async function getQuestionById(req, res) {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const questionExists = await prisma.question.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!questionExists) {
      return res.status(404).json({ message: "Question not found" });
    }

    const question = await prisma.question.update({
      where: { id },
      data: { views: { increment: 1 } },
      include: {
        author: {
          select: { id: true, name: true }
        },
        tags: {
          include: { tag: true }
        }
      }
    });

    return res.status(200).json({
      message: "Question retrieved successfully",
      question
    });
  } catch (error) {
    console.error("Get question error:", error);
    return res.status(500).json({
      message: "Could not retrieve question"
    });
  }
}

// PUT /api/questions/:id
async function updateQuestion(req, res) {
  try {
    const schema = z.object({
      title: z.string().trim().min(10).max(200).optional(),
      description: z.string().trim().min(20).optional(),
      tags: z.array(z.string().trim().min(1).max(30)).optional()
    }).refine(data => Object.keys(data).length > 0, {
      message: "Provide at least one field to update"
    });

    const parsed = schema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid question data",
        errors: parsed.error.issues
      });
    }

    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({ message: "Invalid question ID" });
    }

    const existingQuestion = await prisma.question.findUnique({
      where: { id: req.params.id }
    });

    if (!existingQuestion) {
      return res.status(404).json({ message: "Question not found" });
    }

    if (existingQuestion.authorId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "You can only update your own questions"
      });
    }

    const { tags, ...fields } = parsed.data;

    const question = await prisma.question.update({
      where: { id: req.params.id },
      data: {
        ...fields,
        ...(tags !== undefined
          ? {
              tags: {
                deleteMany: {},
                ...tagRelations(tags)
              }
            }
          : {})
      },
      include: {
        author: {
          select: { id: true, name: true }
        },
        tags: {
          include: { tag: true }
        }
      }
    });

    return res.status(200).json({
      message: "Question updated successfully",
      question
    });
  } catch (error) {
    console.error("Update question error:", error);
    return res.status(500).json({
      message: "Could not update question"
    });
  }
}

// DELETE /api/questions/:id
async function deleteQuestion(req, res) {
  try {
    const existingQuestion = await prisma.question.findUnique({
      where: { id: req.params.id }
    });

    if (!existingQuestion) {
      return res.status(404).json({ message: "Question not found" });
    }

    if (existingQuestion.authorId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "You can only delete your own questions"
      });
    }

    await prisma.question.delete({
      where: { id: req.params.id }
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

module.exports = {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion
};
