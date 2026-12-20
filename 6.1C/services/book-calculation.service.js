// Calculate the average price of books
const calculateAveragePrice = (books) => {
  if (!Array.isArray(books)) {
    throw new TypeError('Input must be an array of books');
  }

  if (books.length === 0) {
    return 0;
  }

  const prices = books.map((book) => {
    const price = Number(book.price);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error('Each book must have a valid price');
    }

    return price;
  });

  const total = prices.reduce((sum, price) => sum + price, 0);

  return Number((total / prices.length).toFixed(2));
};

module.exports = { calculateAveragePrice };