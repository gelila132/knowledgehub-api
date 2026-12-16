
const { z } = require("zod");

const voteSchema = z.object({
  type: z.enum(["UPVOTE", "DOWNVOTE"])
}).strict();

module.exports = { voteSchema };
