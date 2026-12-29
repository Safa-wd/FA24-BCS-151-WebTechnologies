
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const session = require("express-session");
const flash = require("connect-flash");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 1000
    }
}));

app.use(flash());

app.use((req, res, next) => {
    res.locals.cartCount = (req.session.cart || [])
        .reduce((sum, item) => sum + item.qty, 0);

    res.locals.flash = {
        success: req.flash("success"),
        error: req.flash("error")
    };

    next();
});

app.use("/", require("./routes/products"));
app.use("/cart", require("./routes/cart"));

app.use((req, res) => {
    res.status(404).render("error", {
        status: 404,
        message: "Page not found"
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).render("error", {
        status: 500,
        message: "Something went wrong"
    });
});

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");

        app.listen(PORT, () => {
            console.log("Server running on port " + PORT);
        });
    })
    .catch(err => {
        console.error("MongoDB connection failed:", err.message);
        process.exit(1);
    });
