
const booksService = require('../services/books.service');

// GET all books
const getAllBooks = async (req, res) => {
  try {
    const books = await booksService.getAllBooks();

    const formattedBooks = books.map((book) => ({
      ...book.toObject(),
      price: book.price.toString()
    }));

    res.status(200).json({
      success: true,
      count: formattedBooks.length,
      data: formattedBooks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve books',
      error: error.message
    });
  }
};

// GET one book by custom ID
const getBookById = async (req, res) => {
  try {
    const book = await booksService.getBookById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    const formattedBook = {
      ...book.toObject(),
      price: book.price.toString()
    };

    res.status(200).json({
      success: true,
      data: formattedBook
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve book',
      error: error.message
    });
  }
};

module.exports = {
  getAllBooks,
  getBookById
};
