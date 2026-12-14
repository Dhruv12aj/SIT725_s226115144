
const Book = require('../models');

// Retrieve all books
const getAllBooks = async () => {
  return await Book.find().sort({ id: 1 });
};

// Retrieve one book using its custom ID
const getBookById = async (id) => {
  return await Book.findOne({ id });
};

// Create a new book
const createBook = async (bookData) => {
  const book = new Book(bookData);
  return await book.save();
};

// Update an existing book
const updateBook = async (id, updateData) => {
  const book = await Book.findOne({ id });

  if (!book) {
    return null;
  }

  Object.assign(book, updateData);

  await book.save();

  return book;
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook
};
