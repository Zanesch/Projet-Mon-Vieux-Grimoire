const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const path = require("path");

const User = require("./users.model.js");
const { Book } = require("../Config/books.js");
const multer = require("../Middlewares/multer-config.js");
const connectDB = require("../Config/mongo.js");
const userRoutes = require("../Routes/user.route.js");
const booksRoutes = require("../Routes/Books.routes.js"); // routes livres


const app = express();
const PORT = 4000;
const JWT_SECRET = "ma_cle_super_secrete";
connectDB();



app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "../images")));
app.use("/api/auth", userRoutes);
app.use("/api/books", require("../Routes/Books.routes.js"));



app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});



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
