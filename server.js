require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./src/config/swagger");
const authRoutes = require("./src/routes/authRoutes");
const userRoutes = require("./src/routes/userRoutes");
const questionRoutes = require("./src/routes/questionRoutes");
const answerRoutes = require("./src/routes/answerRoutes");
const commentRoutes = require("./src/routes/commentRoutes");
const voteRoutes = require("./src/routes/voteRoutes");
const adminRoutes = require("./src/routes/adminRoutes");
const searchRoutes = require("./src/routes/searchRoutes");
const app = express();
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(helmet());
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to KnowledgeHub API",
    status: "Running"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api", answerRoutes);
app.use("/api", commentRoutes);
app.use("/api", voteRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", searchRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`KnowledgeHub API running on port ${PORT}`);
});
