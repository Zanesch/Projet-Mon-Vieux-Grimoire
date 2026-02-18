// Backend/routes/user.route.js
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../Models/users.model.js");

const router = express.Router();
const JWT_SECRET = "ma_cle_super_secrete";

// =======================
// Signup
// =======================
router.post("/signup", async (req, res) => {
  console.log("Body reçu :", req.body); // DEBUG : voir ce que React envoie

  const { email, password } = req.body;

  // Vérification des champs
  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe requis" });
  }

  try {
    // Vérifier si l'utilisateur existe déjà
    const userInDb = await User.findOne({ email });
    if (userInDb) return res.status(400).json({ message: "Email déjà utilisé" });

    // Hash du mot de passe
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Création de l'utilisateur
    const createdUser = await User.create({ email, password: hashedPassword });

    // Création du token JWT
    const token = jwt.sign(
      { userId: createdUser._id, email: createdUser.email },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(201).json({ userId: createdUser._id, token });
  } catch (error) {
    console.error("Erreur signup :", error); // DEBUG complet
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// =======================
// Login
// =======================
router.post("/login", async (req, res) => {
  console.log("Login body reçu :", req.body); // DEBUG

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe requis" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Identifiants invalides" });

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) return res.status(401).json({ message: "Identifiants invalides" });

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({ userId: user._id, token });
  } catch (error) {
    console.error("Erreur login :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
