const express = require('express');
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
  const userinDb = User.find({
    email: email
  });
  console.log("userinDb:",userinDb);
  const user ={
    email: email,
    password: password,
  };
  try{
  await User.create(user)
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

function login(req, res){
  const body = req.body;
  console.log("Login body:", body);
  if (body.email != "clemsanchez@gmail.com"){
    res.status(401).send(" Mauvais email ou mot de passe");
    return;
  }
   if (body.password != "azeaze"){
    res.status(401).send(" Mauvais email ou mot de passe");
    return;
  }
  res.send({
    userId: "123",
    token : "token"

  });
}
