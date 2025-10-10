
const express = require('express');
const bcrypt = require('bcrypt');
const cors = require("cors");
const {User } = require("./db/mongo");
const app = express();
const Port = 4000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello World 2');
});

app.post("/api/auth/signup", Signup);
app.post("/api/auth/login", login);

app.listen(Port, () => {
  console.log(`Serveur démarré sur le port:${Port}`);
});

async function Signup(req, res){
  const email =req.body.email;
  const password = req.body.password;
  const userinDb = await User.findOne({
    email: email
  });
  console.log("userinDb:",userinDb);
  if (userinDb !=null){
    res.status(400).send("Email already exist");
    return;
  }
  const user ={
    email: email,
    password: hashPassword(password),
  };
  try{
  await User.create(user);
   
  } catch(e){
    console.error(e);
    res.status(500).send("Something went wrong")
    return;
  }
  res.send("Signup");
}

const admin = {
  email: "clemsanchez@gmail.com",
  password: "azeaze"

}
const users =[]

async function login(req, res){
  const body = req.body;
  const userinDb = await User.findOne({
    email: body.email
  });
  console.log("userinDb:", userinDb);
  if (userinDb== null){
    res.status(401).send("Wrong email");
    return
  }
  const passwordIndb = userinDb.password;
  if (!Passwordcorrect(req.body.password, passwordIndb)) {
    res.status(401).send("Wrong password or Email");
    return
  }
 
  res.send({
    userId: userinDb._id,
    token : "token"

  });
}
function hashPassword(password){
    console.log("password:",password);
  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password,salt);
  console.log("hash:",hash);
  return hash;

}
function Passwordcorrect (password, hash){
  const isOk = bcrypt.compareSync(password,hash);
  console.log("isoK:", isOk);
  return isOk;
}
