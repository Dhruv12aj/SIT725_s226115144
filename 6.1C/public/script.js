
const API_URL = "/api/books";

const homeSection = document.getElementById("homeSection");
const collectionSection = document.getElementById("collectionSection");
const detailsSection = document.getElementById("detailsSection");

const getBooksBtn = document.getElementById("getBooksBtn");
const backBtn = document.getElementById("backBtn");

const bookList = document.getElementById("bookList");
const bookCount = document.getElementById("bookCount");

const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const sortSelect = document.getElementById("sortSelect");

const collectionMessage = document.getElementById("collectionMessage");
const detailsMessage = document.getElementById("detailsMessage");
const detailContent = document.getElementById("detailContent");

let allBooks = [];
let isLoading = false;

function showMessage(element, text, isError = false) {
  element.textContent = text;
  element.classList.toggle("error", isError);
  element.style.display = "block";
}

function hideMessage(element) {
  element.style.display = "none";
}

function formatPrice(price) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD"
  }).format(amount);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

async function fetchBooks() {
  if (isLoading) return;

  isLoading = true;
  getBooksBtn.disabled = true;
  getBooksBtn.textContent = "LOADING...";

  showMessage(collectionMessage, "Loading the literary archive...");
  bookList.innerHTML = "";

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Unable to connect to the book collection.");
    }

    const result = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error("Invalid data received from the server.");
    }

    allBooks = result.data;

    populateGenres();
    displayBooks();

    homeSection.style.display = "none";
    detailsSection.style.display = "none";
    collectionSection.style.display = "block";

    hideMessage(collectionMessage);

    collectionSection.scrollIntoView({
      behavior: "smooth"
    });

  } catch (error) {
    collectionSection.style.display = "block";
    showMessage(collectionMessage, error.message, true);

  } finally {
    isLoading = false;
    getBooksBtn.disabled = false;
    getBooksBtn.innerHTML = 'GET ALL BOOKS <span>→</span>';
  }
}

function populateGenres() {
  const genres = [...new Set(
    allBooks.map(book => book.genre).filter(Boolean)
  )].sort();

  genreFilter.innerHTML = '<option value="">All genres</option>';

  genres.forEach(genre => {
    const option = document.createElement("option");
    option.value = genre;
    option.textContent = genre;

    genreFilter.appendChild(option);
  });
}

function getVisibleBooks() {
  const term = searchInput.value.trim().toLowerCase();
  const genre = genreFilter.value;

  let books = allBooks.filter(book => {
    const title = String(book.title || "").toLowerCase();
    const author = String(book.author || "").toLowerCase();

    return (
      (title.includes(term) || author.includes(term)) &&
      (!genre || book.genre === genre)
    );
  });

  if (sortSelect.value === "title") {
    books.sort((a, b) => a.title.localeCompare(b.title));
  }

  if (sortSelect.value === "price-low") {
    books.sort((a, b) => Number(a.price) - Number(b.price));
  }

  if (sortSelect.value === "price-high") {
    books.sort((a, b) => Number(b.price) - Number(a.price));
  }

  return books;
}

function displayBooks() {
  const books = getVisibleBooks();

  bookCount.textContent = `${books.length} BOOKS`;

  if (books.length === 0) {
    bookList.innerHTML =
      '<div class="empty">No books found. Try a different search.</div>';

    return;
  }

  bookList.innerHTML = books.map((book, index) => `
    <article class="book-row">
      <div class="book-number">
        ${String(index + 1).padStart(2, "0")}
      </div>

      <div>
        <button
          type="button"
          class="book-title"
          data-book-id="${escapeHTML(book.id)}"
        >
          ${escapeHTML(book.title)}
        </button>

        <p class="book-author">
          ${escapeHTML(book.author)} · ${escapeHTML(book.year)}
        </p>
      </div>

      <div class="book-right">
        <span class="book-genre">
          ${escapeHTML(book.genre)}
        </span>

        <span class="book-price">
          ${formatPrice(book.price)}
        </span>
      </div>
    </article>
  `).join("");
}

async function showBook(bookId) {
  collectionSection.style.display = "none";
  detailsSection.style.display = "block";

  detailContent.hidden = true;

  showMessage(detailsMessage, "Loading book details...");

  detailsSection.scrollIntoView({
    behavior: "smooth"
  });

  try {
    const response = await fetch(
      `${API_URL}/${encodeURIComponent(bookId)}`
    );

    if (!response.ok) {
      throw new Error(
        response.status === 404
          ? "This book could not be found."
          : "Unable to load book details."
      );
    }

    const result = await response.json();

    if (!result.success || !result.data) {
      throw new Error("Invalid book details received.");
    }

    const book = result.data;

    const bookIndex = allBooks.findIndex(
      item => String(item.id) === String(book.id)
    );

    document.getElementById("detailNumber").textContent =
      bookIndex >= 0
        ? `ARCHIVE ENTRY / ${String(bookIndex + 1).padStart(2, "0")}`
        : "ARCHIVE ENTRY";

    document.getElementById("detailTitle").textContent =
      book.title || "Untitled";

    document.getElementById("detailAuthor").textContent =
      `Written by ${book.author || "Unknown author"}`;

    document.getElementById("detailYear").textContent =
      `Published ${book.year ?? "Unknown"}`;

    document.getElementById("detailGenre").textContent =
      book.genre || "Unclassified";

    document.getElementById("detailSummary").textContent =
      book.summary || "No summary available.";

    document.getElementById("detailPrice").textContent =
      formatPrice(book.price);

    hideMessage(detailsMessage);
    detailContent.hidden = false;

  } catch (error) {
    showMessage(detailsMessage, error.message, true);
  }
}

function goBack() {
  detailsSection.style.display = "none";
  collectionSection.style.display = "block";

  detailContent.hidden = true;

  collectionSection.scrollIntoView({
    behavior: "smooth"
  });
}

getBooksBtn.addEventListener("click", fetchBooks);
backBtn.addEventListener("click", goBack);

searchInput.addEventListener("input", displayBooks);
genreFilter.addEventListener("change", displayBooks);
sortSelect.addEventListener("change", displayBooks);

bookList.addEventListener("click", event => {
  const button = event.target.closest(".book-title");

  if (!button || !bookList.contains(button)) return;

  const bookId = button.dataset.bookId;

  if (bookId) {
    showBook(bookId);
  }
});
