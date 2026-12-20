const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 3000;

// MongoDB connection
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sit725_books';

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