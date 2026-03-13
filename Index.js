const blogRoutes = require("./routes/blogRoutes");
const authRoutes = require("./routes/authRoutes");

const session = require("express-session")

const {isLoggedin} = require("./middleware/isLoggedin");

const express = require('express');
const db = require("./db");
const app = express();
const path = require("path"); // imp
const { Console } = require('console');
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.set("views", path.join(__dirname, "views")); //imp




app.use(session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false
}))

app.use(isLoggedin);

app.use("/", authRoutes);
app.use("/", blogRoutes);

app.listen(PORT, () => {
    console.log(`Server is running at the port ${PORT}`);
});