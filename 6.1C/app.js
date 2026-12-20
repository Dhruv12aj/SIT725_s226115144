const express = require('express');
const cors = require('cors');

const booksRoutes = require('./routes/books.routes');
const booksWriteRoutes = require('./routes/books.write.routes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Existing GET routes
app.use('/api/books', booksRoutes);

// Safe-write routes (POST and PUT)
app.use('/api/books', booksWriteRoutes);

// Integrity check endpoint
app.get('/api/integrity-check42', (req, res) => {
  res.status(204).end();
});

// Default route
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

module.exports = app;