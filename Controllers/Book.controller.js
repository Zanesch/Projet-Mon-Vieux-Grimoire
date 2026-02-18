const { Book } = require("../Config/books");

// 📚 GET /api/books
exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ⭐ GET /api/books/bestrating
exports.getBestRating = async (req, res) => {
  try {
    const bestBooks = await Book.find().sort({ averageRating: -1 }).limit(3);
    res.json(bestBooks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// 📖 avoir un livre suivant son id
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre non trouvé" });
    res.json(book);
  } catch (error) {
    res.status(400).json({ message: "ID invalide" });
  }
};

// ajout d'un livre
exports.createBook = async (req, res) => {
  try {
    const bookObject = JSON.parse(req.body.book);
    const imageUrl = `${req.protocol}://${req.get("host")}/images/${req.file.filename}`;

    const book = new Book({
      userId: req.auth.userId,
      title: bookObject.title,
      author: bookObject.author,
      year: bookObject.year,
      genre: bookObject.genre,
      imageUrl,
      ratings: [],
    });

    await book.save();
    res.status(201).json(book);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Erreur lors de l'ajout du livre" });
  }
};

// ➕ PUT /api/books/:id
exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre non trouvé" });

    if (book.userId.toString() !== req.auth.userId)
      return res.status(403).json({ message: "Action non autorisée" });

    let updatedBookData;
    if (req.file) {
      const bookObject = JSON.parse(req.body.book);
      const imageUrl = `${req.protocol}://${req.get("host")}/images/${req.file.filename}`;
      updatedBookData = { ...bookObject, imageUrl };
    } else {
      updatedBookData = req.body;
    }

    const updatedBook = await Book.findByIdAndUpdate(req.params.id, updatedBookData, { new: true });
    res.json(updatedBook);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Erreur lors de la modification du livre" });
  }
};

// suppresion d'un livre
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre non trouvé" });

    if (book.userId.toString() !== req.auth.userId)
      return res.status(403).json({ message: "Action non autorisée" });

    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Livre supprimé" });
  } catch (error) {
    res.status(400).json({ message: "ID invalide" });
  }
};

// Ajout d'une note
exports.addRating = async (req, res) => {
  try {
    const { rating } = req.body;
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre non trouvé" });

    const existingRating = book.ratings.find(r => r.userId.toString() === req.auth.userId);
    if (existingRating)
      return res.status(400).json({ message: "Vous avez déjà noté ce livre" });

    book.ratings.push({ userId: req.auth.userId, grade: rating });
    book.averageRating = Math.round((book.ratings.reduce((sum, r) => sum + r.grade, 0) / book.ratings.length) * 100) / 100;

    await book.save();
    res.status(200).json(book);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur lors de l'ajout de la note" });
  }
};
