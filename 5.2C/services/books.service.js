
const Book = require('../models');

// Retrieve all books
const getAllBooks = async () => {
  return await Book.find().sort({ id: 1 });
};

// Retrieve one book using its custom ID
const getBookById = async (id) => {
  return await Book.findOne({ id });
};

module.exports = {
  getAllBooks,
  getBookById
};
