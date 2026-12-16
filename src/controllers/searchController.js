
const prisma = require("../config/database");

// GET /api/search?q=javascript&page=1&limit=10&sort=newest
async function searchContent(req, res) {
  try {
    const { q, sort = "newest" } = req.query;

    // Pagination values
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    if (!q || !q.trim()) {
      return res.status(400).json({
        message: "Please provide a search keyword using q"
      });
    }

    if (!["newest", "oldest"].includes(sort)) {
      return res.status(400).json({
        message: "Sort must be newest or oldest"
      });
    }

    const keyword = q.trim();
    const orderBy = {
      createdAt: sort === "newest" ? "desc" : "asc"
    };

    // Search questions by title, description, or answer content.
    const questionWhere = {
      OR: [
        {
          title: {
            contains: keyword,
            mode: "insensitive"
          }
        },
        {
          description: {
            contains: keyword,
            mode: "insensitive"
          }
        },
        {
          answers: {
            some: {
              body: {
                contains: keyword,
                mode: "insensitive"
              }
            }
          }
        }
      ]
    };

    // Search answers by their body.
    const answerWhere = {
      body: {
        contains: keyword,
        mode: "insensitive"
      }
    };

    const [
      questions,
      totalQuestions,
      answers,
      totalAnswers
    ] = await Promise.all([
      prisma.question.findMany({
        where: questionWhere,
        skip,
        take: limit,
        orderBy,
        include: {
          author: {
            select: {
              id: true,
              name: true
            }
          },
          _count: {
            select: {
              answers: true,
              comments: true
            }
          }
        }
      }),

      prisma.question.count({
        where: questionWhere
      }),

      prisma.answer.findMany({
        where: answerWhere,
        skip,
        take: limit,
        orderBy,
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
      }),

      prisma.answer.count({
        where: answerWhere
      })
    ]);

    return res.status(200).json({
      message: "Search completed successfully",
      keyword,
      pagination: {
        page,
        limit,
        sort,
        totalQuestions,
        totalAnswers,
        totalPagesQuestions: Math.ceil(totalQuestions / limit),
        totalPagesAnswers: Math.ceil(totalAnswers / limit)
      },
      results: {
        questions,
        answers
      }
    });
  } catch (error) {
    console.error("Search error:", error);

    return res.status(500).json({
      message: "Could not search content"
    });
  }
}

module.exports = {
  searchContent
};
