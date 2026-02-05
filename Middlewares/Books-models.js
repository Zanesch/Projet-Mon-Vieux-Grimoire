const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,   // équivalent à allowNull: false
    unique: true      // équivalent à unique: true
  },
  author: {
    type: String,
    required: true
  },
  publishedYear: {
    type: Number
  },
  genre: {
    type: String
  }
}, {
  timestamps: false // équivalent à {timestamps: false} dans Sequelize
});

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;
