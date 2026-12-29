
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

        const validCart = cart.filter(item =>
            products.some(p =>
                p._id.toString() === item.productId
            )
        );

        if (validCart.length !== cart.length) {
            req.session.cart = validCart;

            res.locals.flash.error.push(
                "Unavailable products were removed from your cart"
            );
        }

        res.locals.cartCount = validCart.reduce(
            (sum, item) => sum + item.qty, 0
        );

        const items = validCart.map(item => {
            const product = products.find(
                p => p._id.toString() === item.productId
            );

            return {
                product: product,
                qty: item.qty,
                lineTotal: product.price * item.qty
            };
        });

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

router.post("/update/:id", async (req, res, next) => {
    try {
        const id = req.params.id;
        const qty = Number(req.body.qty);

        const cart = req.session.cart || [];

        const item = cart.find(
            item => item.productId === id
        );

        if (!item) {
            req.flash("error", "Product not found in cart");
            return res.redirect("/cart");
        }

        if (!Number.isInteger(qty)) {
            req.flash("error", "Invalid quantity");
            return res.redirect("/cart");
        }

        if (qty <= 0) {
            req.session.cart = cart.filter(
                item => item.productId !== id
            );

            req.flash("success", "Product removed from cart");
            return res.redirect("/cart");
        }

        const product = mongoose.isValidObjectId(id)
            ? await Product.findById(id) : null;

        if (!product) {
            req.session.cart = cart.filter(
                item => item.productId !== id
            );

            req.flash("error", "Unavailable product removed");
            return res.redirect("/cart");
        }

        const limit = Math.min(Q, product.stock);

        if (qty > limit) {
            req.flash("error",
                product.name + ": Maximum quantity is " + limit);

            return res.redirect("/cart");
        }

        item.qty = qty;

        req.flash("success", "Quantity updated");

        res.redirect("/cart");

    } catch (err) {
        next(err);
    }
});

router.post("/remove/:id", (req, res) => {
    const cart = req.session.cart || [];

    req.session.cart = cart.filter(
        item => item.productId !== req.params.id
    );

    req.flash("success", "Product removed from cart");

    res.redirect("/cart");
});

router.post("/clear", (req, res) => {
    req.session.cart = [];

    req.flash("success", "Cart cleared");

    res.redirect("/cart");
});

module.exports = router;
