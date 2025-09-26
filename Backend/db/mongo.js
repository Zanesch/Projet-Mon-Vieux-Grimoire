const mongoose = require('mongoose');
const password = "Zanesch95220";
const user = "Zanesch";

const DB_URL = `mongodb+srv://${user}:${password}@cluster0.stg7fo0.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

async function connect() {
    try{
  await mongoose.connect(DB_URL);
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
