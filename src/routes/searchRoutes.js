const express = require("express");
const { searchContent } = require("../controllers/searchController");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Search
 *   description: Search questions and answers
 */

/**
 * @swagger
 * /search:
 *   get:
 *     summary: Search questions and answers
 *     description: Search by keyword in question titles, descriptions, and answer bodies. Supports pagination and sorting.
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         example: JavaScript
 *         description: Search keyword
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *         example: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 50
 *         example: 10
 *         description: Number of results per page
 *       - in: query
 *         name: sort
 *         required: false
 *         schema:
 *           type: string
 *           enum: [newest, oldest]
 *           default: newest
 *         example: newest
 *         description: Sort results by creation date
 *     responses:
 *       200:
 *         description: Search completed successfully
 *       400:
 *         description: Missing search keyword or invalid sorting option
 *       500:
 *         description: Internal server error
 */

router.get("/search", searchContent);

module.exports = router;
