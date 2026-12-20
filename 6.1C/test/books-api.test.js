const { expect } = require('chai');
const sinon = require('sinon');
const request = require('supertest');

const app = require('../app');
const booksService = require('../services/books.service');

describe('Reading Atlas REST API Tests', function () {

  afterEach(function () {
    sinon.restore();
  });

  it('should return all books successfully', async function () {
    const mockBooks = [
  {
    price: {
      toString: () => '25.00'
    },

    toObject: () => ({
      id: 'b1',
      title: 'Cyber Security',
      author: 'John Smith',
      year: 2024,
      genre: 'Technology',
      summary: 'An introduction to cybersecurity concepts.',
      price: '25.00'
    })
  }
];

    sinon.stub(booksService, 'getAllBooks').resolves(mockBooks);

    const response = await request(app).get('/api/books');

    expect(response.status).to.equal(200);
    expect(response.body.success).to.equal(true);
    expect(response.body.count).to.equal(1);
    expect(response.body.data).to.be.an('array');
  });

  it('should return an empty list when no books exist', async function () {
    sinon.stub(booksService, 'getAllBooks').resolves([]);

    const response = await request(app).get('/api/books');

    expect(response.status).to.equal(200);
    expect(response.body.count).to.equal(0);
    expect(response.body.data).to.be.an('array').that.is.empty;
  });

  it('should return 404 when a book does not exist', async function () {
    sinon.stub(booksService, 'getBookById').resolves(null);

    const response = await request(app).get('/api/books/b999');

    expect(response.status).to.equal(404);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal('Book not found');
  });

  it('should return a server error when book retrieval fails', async function () {
    sinon.stub(booksService, 'getAllBooks')
      .rejects(new Error('Database connection failed'));

    const response = await request(app).get('/api/books');

    expect(response.status).to.equal(500);
    expect(response.body.success).to.equal(false);
    expect(response.body.message).to.equal('Unable to retrieve books');
  });

});