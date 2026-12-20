
const mongoose = require('mongoose');
const Book = require('./models');

const MONGO_URI = 'mongodb://127.0.0.1:27017/sit725_books';

const books = [
  {
    id: 'b1',
    title: 'The Three-Body Problem',
    author: 'Liu Cixin',
    year: 2008,
    genre: 'Science Fiction',
    summary: 'A Chinese astrophysicist makes contact with an alien civilisation, changing humanity’s understanding of the universe.',
    price: mongoose.Types.Decimal128.fromString('24.99')
  },
  {
    id: 'b2',
    title: 'Jane Eyre',
    author: 'Charlotte Brontë',
    year: 1847,
    genre: 'Classic',
    summary: 'An orphaned girl grows into an independent woman while navigating love, hardship and personal identity.',
    price: mongoose.Types.Decimal128.fromString('18.50')
  },
  {
    id: 'b3',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    genre: 'Classic',
    summary: 'Elizabeth Bennet and Mr Darcy confront their first impressions, social expectations and growing affection.',
    price: mongoose.Types.Decimal128.fromString('16.99')
  },
  {
    id: 'b4',
    title: 'The English Patient',
    author: 'Michael Ondaatje',
    year: 1992,
    genre: 'Historical Fiction',
    summary: 'Four people come together in an Italian villa near the end of World War II, carrying memories of love and loss.',
    price: mongoose.Types.Decimal128.fromString('21.00')
  },
  {
    id: 'b5',
    title: 'Small Gods',
    author: 'Terry Pratchett',
    year: 1992,
    genre: 'Fantasy',
    summary: 'A humorous fantasy exploring belief, religion and power through an unlikely partnership between a novice and a god.',
    price: mongoose.Types.Decimal128.fromString('19.99')
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    await Book.deleteMany({});
    await Book.insertMany(books);

    console.log('Five books inserted successfully!');
    console.log('All book prices use Decimal128.');
  } catch (error) {
    console.error('Seeding failed:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
