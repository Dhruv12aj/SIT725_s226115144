
const booksService = require("../services/books.service");

// Send the complete book collection
const getAllBooks = (req, res) => {
  const books = booksService.getAllBooks();

  res.json({
    data: books
  });
};

// Find and return a book by its ID
const getBookById = (req, res) => {
  const book = booksService.getBookById(req.params.id);

  if (!book) {
    return res.status(404).json({
      message: "Book not found"
    });
  }

  res.json({
    data: book
  });
};

module.exports = {
  getAllBooks,
  getBookById
};
