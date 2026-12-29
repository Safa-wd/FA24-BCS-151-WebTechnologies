require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
    {
        name: "Barcelona Home Jersey",
        price: 3500,
        category: "Jerseys",
        image: "/images/jersey-main.png",
        description: "Classic Barcelona home football jersey.",
        stock: 15
    },
    {
        name: "Barcelona Away Jersey",
        price: 3200,
        category: "Jerseys",
        image: "/images/men-1.png",
        description: "Comfortable Barcelona away jersey.",
        stock: 12
    },
    {
        name: "Barcelona Third Jersey",
        price: 3000,
        category: "Jerseys",
        image: "/images/men-2.png",
        description: "Barcelona third kit for football fans.",
        stock: 8
    },
    {
        name: "Barcelona Training Shirt",
        price: 2200,
        category: "Training",
        image: "/images/men-3.jpg",
        description: "Lightweight shirt for football training.",
        stock: 10
    },
    {
        name: "Barcelona Training Top",
        price: 2500,
        category: "Training",
        image: "/images/men.png",
        description: "Comfortable top for daily training.",
        stock: 6
    },
    {
        name: "Barcelona Fan Shirt",
        price: 1800,
        category: "Casual",
        image: "/images/men-1.png",
        description: "Casual shirt for Barcelona supporters.",
        stock: 20
    },
    {
        name: "Barcelona Premium Jersey",
        price: 4500,
        category: "Jerseys",
        image: "/images/jersey-main.png",
        description: "Premium football jersey for fans.",
        stock: 5
    },
    {
        name: "Barcelona Casual Top",
        price: 2000,
        category: "Casual",
        image: "/images/men-2.png",
        description: "Comfortable everyday Barcelona apparel.",
        stock: 2
    },
    {
        name: "Barcelona Special Edition Shirt",
        price: 5500,
        category: "Casual",
        image: "/images/men-3.jpg",
        description: "Special edition Barcelona supporter shirt.",
        stock: 0
    }
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Connected to MongoDB");

        await Product.deleteMany({});
        await Product.insertMany(products);

        console.log("9 products inserted successfully");
    } catch (err) {
        console.error("Seeding failed:", err.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seed();