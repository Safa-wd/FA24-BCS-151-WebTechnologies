const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

router.get("/", async (req, res, next) => {
    try {
        const products = await Product.find();
        res.render("index", { products });
    } catch (err) {
        next(err);
    }
});

router.get("/products/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).render("error", {
                status: 404,
                message: "Product not found"
            });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).render("error", {
                status: 404,
                message: "Product not found"
            });
        }

        res.render("product", { product });
    } catch (err) {
        next(err);
    }
});

module.exports = router;