
const express = require("express");
const path = require("path");

const booksRoutes = require("./routes/books.routes");

const app = express();
const PORT = process.env.PORT || 3000;

// Configure request handling
app.use(express.json());

// Serve the frontend files
app.use(express.static(path.join(__dirname, "public")));

// Register the Books API
app.use("/api/books", booksRoutes);

// Start the application
app.listen(PORT, () => {
  console.log(`Books Catalog is running at http://localhost:${PORT}`);
});
