const { expect } = require('chai');

const {
  calculateAveragePrice
} = require('../services/book-calculation.service');

describe('Book Price Calculation Tests', function () {

  it('should calculate the average price of multiple books', function () {
    const books = [
      { price: 10 },
      { price: 20 },
      { price: 30 }
    ];

    expect(calculateAveragePrice(books)).to.equal(20);
  });

  it('should calculate the price of a single book', function () {
    const books = [{ price: 25 }];

    expect(calculateAveragePrice(books)).to.equal(25);
  });

  it('should return zero for an empty book list', function () {
    expect(calculateAveragePrice([])).to.equal(0);
  });

  it('should reject invalid input', function () {
    expect(() => calculateAveragePrice(null))
      .to.throw(TypeError, 'Input must be an array of books');
  });

  it('should reject a zero book price', function () {
    const books = [{ price: 0 }];

    expect(() => calculateAveragePrice(books))
      .to.throw('Each book must have a valid price');
  });

});