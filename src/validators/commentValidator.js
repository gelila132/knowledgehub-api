
const { z } = require("zod");

const createCommentSchema = z.object({
  body: z.string().trim().min(2, "Comment must be at least 2 characters").max(2000, "Comment is too long")
}).strict();

const updateCommentSchema = createCommentSchema;

module.exports = {
  createCommentSchema,
  updateCommentSchema
};
