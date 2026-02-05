const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const path = require("path");

const User = require("../Models/users.model.js");
const { Book } = require("../Config/books.js");
const multer = require("../Middlewares/multer-config.js");

const app = express();
const PORT = 4000;
const JWT_SECRET = "ma_cle_super_secrete";

// ==================
// Connexion MongoDB
// ==================
mongoose
  .connect("mongodb://127.0.0.1:27017/p7_livres")
  .then(() => console.log("📌 MongoDB connecté"))
  .catch((err) => console.error("❌ Erreur MongoDB :", err));

// ==================
// Middlewares
// ==================
app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "../images")));

// ==================
// Routes publiques
// ==================
app.get("/", (req, res) => {
  res.send("API Livres opérationnelle 🚀");
});

// ==================
// AUTH
// ==================
app.post("/api/auth/signup", signup);
app.post("/api/auth/login", login);

// ==================
// BOOKS (MongoDB)
// ==================

// 📚 Tous les livres
app.get("/api/books", async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books); // id inclus automatiquement
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// ⭐ Meilleures notes
app.get("/api/books/bestrating", async (req, res) => {
  try {
    const bestBooks = await Book.find()
      .sort({ averageRating: -1 })
      .limit(3);

    res.json(bestBooks); // id inclus automatiquement
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// 📖 Livre par ID
app.get("/api/books/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre non trouvé" });

    res.json(book); // id inclus automatiquement
  } catch (error) {
    res.status(400).json({ message: "ID invalide" });
  }
});

// ➕ Ajouter un livre (protégé)
app.post("/api/books", verifyToken, multer, async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Aucune image reçue" });

    const bookObject = JSON.parse(req.body.book);
    const imageUrl = `${req.protocol}://${req.get("host")}/images/${req.file.filename}`;

    const book = new Book({
      userId: req.user.userId,
      title: bookObject.title,
      author: bookObject.author,
      year: bookObject.year,
      genre: bookObject.genre,
      imageUrl,
      ratings: [],
    });

    await book.save();
    res.status(201).json(book); // id inclus automatiquement
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Erreur lors de l'ajout du livre" });
  }
});

// ➕ Modifier un livre (protégé)
app.put("/api/books/:id", verifyToken, multer, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre non trouvé" });

    if (book.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Action non autorisée" });
    }

    let updatedBookData;

    if (req.file) {
      const bookObject = JSON.parse(req.body.book);
      const imageUrl = `${req.protocol}://${req.get("host")}/images/${req.file.filename}`;
      updatedBookData = { ...bookObject, imageUrl };
    } else {
      updatedBookData = req.body;
    }

    const updatedBook = await Book.findByIdAndUpdate(req.params.id, updatedBookData, { new: true });
    res.json(updatedBook); // id inclus automatiquement
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Erreur lors de la modification du livre" });
  }
});

// ➖ Supprimer un livre (protégé)
app.delete("/api/books/:id", verifyToken, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Livre non trouvé" });

    if (book.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Action non autorisée" });
    }

    const deletedBook = await Book.findByIdAndDelete(req.params.id);
    res.json(deletedBook); // id inclus automatiquement
  } catch (error) {
    res.status(400).json({ message: "ID invalide" });
  }
});

// ➕ Ajouter une note à un livre (protégé)
app.post("/api/books/:id/rating", verifyToken, async (req, res) => {
  try {
    const { rating } = req.body;
    const bookId = req.params.id;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({ message: "ID de livre invalide" });
    }

    if (rating === undefined || rating < 0 || rating > 5) {
      return res.status(400).json({ message: "Note invalide (0 à 5)" });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Livre non trouvé" });

    const existingRating = book.ratings.find(r => r.userId.toString() === req.user.userId);
    if (existingRating) return res.status(400).json({ message: "Vous avez déjà noté ce livre" });

    book.ratings.push({ userId: req.user.userId, grade: rating });

    // Calculer la moyenne
    book.averageRating = Math.round(
      (book.ratings.reduce((sum, r) => sum + r.grade, 0) / book.ratings.length) * 100
    ) / 100;

    await book.save();
    res.status(200).json(book); // id inclus automatiquement
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur lors de l'ajout de la note" });
  }
});

// ==================
// Server
// ==================
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});

// ==================
// Fonctions Auth
// ==================
async function signup(req, res) {
  const { email, password } = req.body;

  try {
    const userInDb = await User.findOne({ email });
    if (userInDb) return res.status(400).json({ message: "Email déjà utilisé" });

    const hashedPassword = bcrypt.hashSync(password, 10);

    const createdUser = await User.create({ email, password: hashedPassword });

    const token = jwt.sign({ userId: createdUser._id, email: createdUser.email }, JWT_SECRET, { expiresIn: "24h" });

    res.json({ userId: createdUser._id, token });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
}

async function login(req, res) {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Identifiants invalides" });

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) return res.status(401).json({ message: "Identifiants invalides" });

    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: "24h" });

    res.json({ userId: user._id, token });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
}

// ==================
// Middleware JWT
// ==================
async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Token manquant" });

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Token invalide" });
  }
}
