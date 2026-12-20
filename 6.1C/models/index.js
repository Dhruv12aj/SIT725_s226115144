
const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Book ID is required'],
      unique: true,
      immutable: true,
      trim: true,
      match: [/^b\d+$/, 'Book ID must use the format b followed by numbers']
    },

    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      minlength: [2, 'Book title must contain at least 2 characters'],
      maxlength: [150, 'Book title cannot exceed 150 characters']
    },

    author: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      minlength: [2, 'Author name must contain at least 2 characters'],
      maxlength: [100, 'Author name cannot exceed 100 characters']
    },

    year: {
      type: Number,
      required: [true, 'Publication year is required'],
      min: [1000, 'Publication year cannot be earlier than 1000'],
      max: [2026, 'Publication year cannot be in the future'],
      validate: {
        validator: Number.isInteger,
        message: 'Publication year must be a whole number'
      }
    },

    genre: {
      type: String,
      required: [true, 'Genre is required'],
      trim: true,
      minlength: [2, 'Genre must contain at least 2 characters'],
      maxlength: [50, 'Genre cannot exceed 50 characters']
    },

    summary: {
      type: String,
      required: [true, 'Book summary is required'],
      trim: true,
      minlength: [20, 'Summary must contain at least 20 characters'],
      maxlength: [1000, 'Summary cannot exceed 1000 characters']
    },

    price: {
      type: mongoose.Schema.Types.Decimal128,
      required: [true, 'Book price is required'],
      validate: {
        validator: function (value) {
          if (!value) return false;

          const price = value.toString();

          // Positive monetary value with up to 2 decimal places
          return /^\d+(?:\.\d{1,2})?$/.test(price) &&
                 /[1-9]/.test(price);
        },
        message: 'Price must be a positive amount with up to 2 decimal places'
      }
    }
  },
  {
    strict: 'throw'
  }
);

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;
