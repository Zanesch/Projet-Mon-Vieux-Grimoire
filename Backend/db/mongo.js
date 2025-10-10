
require("dotenv").config()
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');


const password = process.env.DB_password;
const user = process.env.DB_user;

const URL = process.env.DB_URL;



async function connect() {
    try{
  await mongoose.connect(URL);
  console.log("Connected to Database"); 

} catch (e){
    console.error(e);
}
}

connect();

const UserSchema = new mongoose.Schema({
    email: String,
    password: String,
});
const User = mongoose.model("User", UserSchema);




module.exports = { User };
