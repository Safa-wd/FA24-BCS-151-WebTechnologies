const express = require("express");
const app = express();

const products = [
    {
        "id": 1,
        "name": "Men's home jersey 26/27",
        "price": 18500
    },
    {
        "id": 2,
        "name": "Men's away jersey 26/27",
        "price": 18500
    },
    {
        "id": 3,
        "name": "Men's third jersey 26/27",
        "price": 18500
    },
    {
        "id": 9,
        "name": "Junior's home jersey 26/27",
        "price": 5900
    },
    {
        "id": 17,
        "name": "Women's home jersey 26/27",
        "price": 17500
    }
];

app.get("/api/products", (req, res) => {
    res.status(200).json(products);
});

app.use(express.static(__dirname + "/public"));

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
