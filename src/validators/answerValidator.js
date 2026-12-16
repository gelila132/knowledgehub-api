const { z } = require("zod");

const createAnswerSchema = z.object({
  body: z.string().trim().min(10, "Answer must be at least 10 characters")
});

const updateAnswerSchema = z.object({
  body: z.string().trim().min(10, "Answer must be at least 10 characters")
}).strict();

module.exports = {
  createAnswerSchema,
  updateAnswerSchema
};
