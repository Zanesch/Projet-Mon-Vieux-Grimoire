// ==============================
// Middleware d'authentification JWT
// ==============================

const jwt = require('jsonwebtoken');

// 🔹 Clé secrète pour signer et vérifier le token
// Idéalement, tu devrais la mettre dans process.env.TOKEN_SECRET
const JWT_SECRET = "ma_cle_super_secrete";

// Middleware
module.exports = (req, res, next) => {
  try {
    // 🔹 Vérification que le header Authorization existe
    // Le token doit être envoyé avec la requête : "Authorization: Bearer <token>"
    if (!req.headers.authorization) {
      return res.status(401).json({ error: "Authorization header manquant" });
    }

    // 🔹 Extraction du token depuis le header
    const token = req.headers.authorization.split(' ')[1]; // "Bearer <token>"
    if (!token) {
      return res.status(401).json({ error: "Token manquant" });
    }

    // 🔹 Vérification et décodage du token JWT
    const decoded = jwt.verify(token, JWT_SECRET);

    // 🔹 Ajout de l'ID de l'utilisateur décodé dans req.auth
    // Pour que les routes protégées puissent accéder à req.auth.userId
    req.auth = { userId: decoded.userId };

    // 🔹 Tout est OK, on passe à la route suivante
    next();

  } catch (err) {
    // 🔹 Si le token est invalide ou expiré
    console.error("Erreur auth middleware :", err.message);

    // ⚠️ On renvoie 401 Unauthorized
    res.status(401).json({ error: "Vous n'êtes pas authentifié" });
  }
};
