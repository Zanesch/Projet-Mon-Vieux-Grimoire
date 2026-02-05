const jwt = require('jsonwebtoken');
const { User } = require("../Config/mongo");

const JWT_SECRET = "ma_cle_super_secrete"; // Idéalement depuis process.env.TOKEN_SECRET

module.exports = async (req, res, next) => {
  try {
    // Vérifier que le header Authorization existe
    if (!req.headers.authorization) {
      return res.status(401).json({ error: "Authorization header manquant" });
    }

    // Récupérer le token depuis le header "Bearer <token>"
    const token = req.headers.authorization.split(' ')[1];

    // Vérifier et décoder le token
    const decodedToken = jwt.verify(token, JWT_SECRET);
    const userId = decodedToken.userId;

    // Ajouter les infos de l'utilisateur à req
    req.auth = { userId };

    // Optionnel : vérifier que le userId du body correspond à celui du token
    if (req.body.userId && req.body.userId !== userId) {
      throw new Error("User ID invalide");
    }

    // Vérifier que l'utilisateur existe en DB
    const user = await User.findById(userId);
    if (!user || !user.token) {
      return res.status(401).json({ error: "Token invalide ou utilisateur non trouvé" });
    }

    // Vérifier que le token correspond à celui stocké en DB
    if (user.token !== token) {
      return res.status(401).json({ error: "Token ne correspond pas à celui en DB" });
    }

    next(); // Tout est OK, continuer vers la route
  } catch (err) {
    console.error(err);
    res.status(401).json({ error: "Vous n'êtes pas authentifié" });
  }
};
