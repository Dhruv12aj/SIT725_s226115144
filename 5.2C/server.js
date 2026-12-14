const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const booksRoutes = require('./routes/books.routes');
const booksWriteRoutes = require('./routes/books.write.routes');

const app = express();
const PORT = 3000;

// MongoDB connection
const MONGO_URI = 'mongodb://127.0.0.1:27017/sit725_books';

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

// Connect to MongoDB and start server
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully!');

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
