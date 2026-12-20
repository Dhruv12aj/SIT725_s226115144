
const booksService = require('../services/books.service');

// Format book response
const formatBook = (book) => ({
  ...book.toObject(),
  price: book.price.toString()
});

// Allowed book fields
const allowedFields = [
  'id',
  'title',
  'author',
  'year',
  'genre',
  'summary',
  'price'
];

// Validate request fields
const validateFields = (data, isUpdate = false) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Request body must be a JSON object';
  }

  const unexpectedFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field)
  );

  if (unexpectedFields.length > 0) {
    return `Unexpected field(s): ${unexpectedFields.join(', ')}`;
  }

  if (isUpdate && Object.hasOwn(data, 'id')) {
    return 'Book ID cannot be changed';
  }

  return null;
};

// GET all books
const getAllBooks = async (req, res) => {
  try {
    const books = await booksService.getAllBooks();

    const formattedBooks = books.map(formatBook);

    return res.status(200).json({
      success: true,
      count: formattedBooks.length,
      data: formattedBooks
    });
  } catch (error) {
    return res.status(500).json({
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

    return res.status(200).json({
      success: true,
      data: formatBook(book)
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve book',
      error: error.message
    });
  }
};

// POST /api/books - Create a book
const createBook = async (req, res) => {
  try {
    const fieldError = validateFields(req.body);

    if (fieldError) {
      return res.status(400).json({
        success: false,
        message: fieldError
      });
    }

    if (!Object.hasOwn(req.body, 'id')) {
      return res.status(400).json({
        success: false,
        message: 'Book ID is required'
      });
    }

    const existingBook = await booksService.getBookById(req.body.id);

    if (existingBook) {
      return res.status(409).json({
        success: false,
        message: 'A book with this ID already exists'
      });
    }

    const book = await booksService.createBook(req.body);

    return res.status(201).json({
      success: true,
      data: formatBook(book)
    });
  } catch (error) {
    if (
      error.name === 'ValidationError' ||
      error.name === 'StrictModeError' ||
      error.name === 'CastError'
    ) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A book with this ID already exists'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to create book'
    });
  }
};

// PUT /api/books/:id - Update a book
const updateBook = async (req, res) => {
  try {
    const fieldError = validateFields(req.body, true);

    if (fieldError) {
      return res.status(400).json({
        success: false,
        message: fieldError
      });
    }

    const book = await booksService.updateBook(
      req.params.id,
      req.body
    );

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: formatBook(book)
    });
  } catch (error) {
    if (
      error.name === 'ValidationError' ||
      error.name === 'StrictModeError' ||
      error.name === 'CastError'
    ) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to update book'
    });
  }
};

// Export controller functions
module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook
};
