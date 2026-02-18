const express = require("express");
const router = express.Router();

const multer = require("../Middlewares/multer-config");
const verifyToken = require("../Middlewares/auth");

// import des fonctions du controller
const bookController = require("../Controllers/Book.controller");

// 📚 Routes livres
router.get("/", bookController.getAllBooks);
router.get("/bestrating", bookController.getBestRating);
router.get("/:id", bookController.getBookById);

router.post("/", verifyToken, multer, bookController.createBook);
router.put("/:id", verifyToken, multer, bookController.updateBook);
router.delete("/:id", verifyToken, bookController.deleteBook);

router.post("/:id/rating", verifyToken, bookController.addRating);

module.exports = router;
