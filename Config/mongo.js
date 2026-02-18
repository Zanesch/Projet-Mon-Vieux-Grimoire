// Config/mongo.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');


const password = process.env.DB_password;
const user = process.env.DB_user;

const URL = process.env.DB_URL;

if (!URL) {
  console.error("❌ DB_URL non définie dans le fichier .env");
  process.exit(1);
}

async function connectDB() {
  try {
    await mongoose.connect(URL);
    console.log("📌 MongoDB connecté ✅");
  } catch (error) {
    console.error("❌ Erreur MongoDB :", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
