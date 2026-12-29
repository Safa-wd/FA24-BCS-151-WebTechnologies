
const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const Q = 4;
const T = 5100;

router.post("/add/:id", async (req, res, next) => {
    try {
        const id = req.params.id;
        const qty = Number(req.body.qty ?? 1);

        const back = req.body.source === "home"
            ? "/" : "/products/" + id;

        if (!mongoose.isValidObjectId(id)) {
            req.flash("error", "Product not found");
            return res.redirect("/");
        }

        const product = await Product.findById(id);

        if (!product) {
            req.flash("error", "Product not found");
            return res.redirect("/");
        }

        if (product.stock === 0) {
            req.flash("error", "Product is out of stock");
            return res.redirect(back);
        }

        if (!Number.isInteger(qty) || qty < 1) {
            req.flash("error", "Invalid quantity");
            return res.redirect(back);
        }

        if (!req.session.cart) {
            req.session.cart = [];
        }

        const item = req.session.cart.find(
            item => item.productId === id
        );

        const total = (item ? item.qty : 0) + qty;
        const limit = Math.min(Q, product.stock);

        if (total > limit) {
            req.flash("error",
                product.name + ": Maximum quantity is " + limit);
            return res.redirect(back);
        }

        if (item) {
            item.qty = total;
        } else {
            req.session.cart.push({
                productId: id,
                qty: qty
            });
        }

        req.flash("success", product.name + " added to cart");

        res.redirect(back);

    } catch (err) {
        next(err);
    }
});

router.get("/", async (req, res, next) => {
    try {
        const cart = req.session.cart || [];

        const ids = cart.map(item => item.productId);

        const products = await Product.find({
            _id: { $in: ids }
        });

        const items = cart.map(item => {
            const product = products.find(
                p => p._id.toString() === item.productId
            );

            if (!product) {
                return null;
            }

            return {
                product: product,
                qty: item.qty,
                lineTotal: product.price * item.qty
            };
        }).filter(item => item !== null);

        const subtotal = items.reduce(
            (sum, item) => sum + item.lineTotal, 0
        );

        const shipping = items.length === 0 || subtotal >= T
            ? 0 : 200;

        const grandTotal = subtotal + shipping;

        const remaining = Math.max(0, T - subtotal);

        res.render("cart", {
            items,
            subtotal,
            shipping,
            grandTotal,
            remaining
        });

    } catch (err) {
        next(err);
    }
});

module.exports = router;
