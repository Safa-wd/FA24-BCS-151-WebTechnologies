const express = require("express");
const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const path = require("path");
const seedProducts = require("./seed-products.json");

const app = express();
const client = new MongoClient("mongodb://127.0.0.1:27017");
const db = client.db("blaugrana_store");
const products = db.collection("products");
const users = db.collection("users");
const orders = db.collection("orders");
const secret = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");

app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// Custom middleware: check the login token.
function requireLogin(req, res, next) {
    try {
        const [type, token] = (req.headers.authorization || "").split(" ");
        if (type !== "Bearer") throw new Error("Missing token");
        req.user = jwt.verify(token, secret);
        next();
    } catch (error) {
        res.status(401).json({ message: "Please log in first." });
    }
}

// 1. All products
app.get("/api/products", async (req, res) => {
    const list = await products.find({}).sort({ id: 1 }).toArray();
    res.status(200).json(list);
});

// 2. Single product
app.get("/api/products/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1)
        return res.status(400).json({ message: "Invalid product ID." });
    const product = await products.findOne({ id });
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.status(200).json(product);
});

// 3. Register
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
app.post("/api/auth/register", async (req, res) => {
    const { name, email, password } = req.body || {};
    if (typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !emailPattern.test(email.trim()) ||
        typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72)
        return res.status(400).json({ message: "Enter valid details and password (minimum 8 characters)." });

    const address = email.trim().toLowerCase();
    if (await users.findOne({ email: address }))
        return res.status(409).json({ message: "Email already registered." });

    const passwordHash = await bcrypt.hash(password, 10);
    await users.insertOne({ name: name.trim(), email: address, passwordHash });
    res.status(201).json({ message: "Account created." });
});

// 4. Login
app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || !emailPattern.test(email.trim()) ||
        typeof password !== "string" || Buffer.byteLength(password) > 72)
        return res.status(400).json({ message: "Enter valid email and password." });

    const user = await users.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
        return res.status(401).json({ message: "Incorrect email or password." });

    const token = jwt.sign({ id: user._id.toString() }, secret, { expiresIn: "2h" });
    res.status(200).json({ token, name: user.name });
});

// 5. Place order (protected)
app.post("/api/orders", requireLogin, async (req, res) => {
    const { items, customer } = req.body || {};
    if (!Array.isArray(items) || items.length === 0 || items.length > 100 ||
        !customer || typeof customer.name !== "string" || !customer.name.trim() ||
        typeof customer.email !== "string" || !emailPattern.test(customer.email) ||
        typeof customer.phone !== "string" || !/^\+?[0-9]{10,15}$/.test(customer.phone.replace(/[ -]/g, "")) ||
        typeof customer.address !== "string" || customer.address.trim().length < 5)
        return res.status(400).json({ message: "Invalid checkout details." });

    const orderItems = [];
    for (const item of items) {
        if (!item || !Number.isInteger(item.id) || !Number.isInteger(item.quantity) ||
            item.quantity < 1 || item.quantity > 99 || !["XS", "S", "M", "L", "XL"].includes(item.size))
            return res.status(400).json({ message: "Invalid cart item." });

        const product = await products.findOne({ id: item.id });
        if (!product) return res.status(404).json({ message: "Product not found." });
        orderItems.push({ productId: product.id, name: product.name, price: product.price,
            quantity: item.quantity, size: item.size });
    }
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await orders.insertOne({ userId: req.user.id, customer,
        items: orderItems, total, createdAt: new Date() });
    res.status(201).json({ message: "Order placed successfully!", orderId: order.insertedId, total });
});

// Express 5 forwards rejected async requests here automatically.
app.use("/api", (req, res) => res.status(404).json({ message: "API not found." }));
app.use((error, req, res, next) => {
    console.error(error.message);
    const status = error.code === 11000 ? 409 : error.status === 400 ? 400 : 500;
    res.status(status).json({ message: status === 409 ? "Email already registered." : status === 400 ? "Invalid JSON." : "Server error." });
});

async function start() {
    await client.connect();
    await users.createIndex({ email: 1 }, { unique: true });
    await products.createIndex({ id: 1 }, { unique: true });
    for (const product of seedProducts) {
        await products.updateOne({ id: product.id }, { $setOnInsert: product }, { upsert: true });
    }
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log("Store running at http://localhost:" + port));
}
start().catch(error => console.error(error.message));
