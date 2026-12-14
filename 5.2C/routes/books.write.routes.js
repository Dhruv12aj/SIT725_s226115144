
const express = require('express');
const router = express.Router();

const {
  createBook,
  updateBook
} = require('../controllers');

// POST /api/books
router.post('/', createBook);

// PUT /api/books/:id
router.put('/:id', updateBook);

module.exports = router;
