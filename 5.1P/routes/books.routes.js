
const express = require("express");
const router = express.Router();

const Controllers = require("../controllers");

// Return all books
router.get("/", Controllers.booksController.getAllBooks);

// Return a book using its ID
router.get("/:id", Controllers.booksController.getBookById);

module.exports = router;
