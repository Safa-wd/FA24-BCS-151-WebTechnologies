// Shared page elements
const $ = id => document.getElementById(id);
let products = [];
let cart = [];
try {
    cart = JSON.parse(localStorage.getItem("easyCart4") || "[]").filter(item =>
        Number.isInteger(item.id) && Number.isInteger(item.quantity) &&
        item.quantity >= 1 && item.quantity <= 99 && ["XS", "S", "M", "L", "XL"].includes(item.size)
    );
} catch (error) {
    localStorage.removeItem("easyCart4");
}
let group = "all";
let category = "all";

$("site-header").innerHTML = `
<nav class="navbar bg-white px-3">
    <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menu" aria-label="Menu">
        <span class="navbar-toggler-icon"></span>
    </button>
    <a class="brand text-decoration-none" href="index.html">BLAUGRANA STORE</a>
    <div class="d-flex align-items-center gap-3">
    <a href="login.html" class="text-dark" aria-label="Account"><i class="bi bi-person"></i></a>
    <a href="cart.html" class="text-dark text-decoration-none" aria-label="Shopping bag">
        <i class="bi bi-bag"></i> <span id="cart-count">0</span>
    </a>
    </div>
    <div class="collapse w-100" id="menu">
        <a class="nav-link" href="index.html#products">All Products</a>
        <a class="nav-link" href="index.html#men">Men</a>
        <a class="nav-link" href="index.html#women">Women</a>
        <a class="nav-link" href="index.html#kids">Kids</a>
        <a class="nav-link" href="index.html#accessories">Accessories</a>
    </div>
</nav>`;

$("site-footer").innerHTML = `
<div class="row g-3">
    <section class="col-md-4"><h2>BLAUGRANA STORE</h2><p>Wear the colours. Live the game.</p></section>
    <section class="col-md-4"><h3>Shop</h3><a href="index.html#products">Products</a><br><a href="cart.html">Shopping Bag</a></section>
    <section class="col-md-4"><h3>Contact</h3><p>support@blaugrana.example</p><p>+92 300 000 0000</p></section>
</div>`;

function money(price) {
    return "Rs. " + price.toLocaleString("en-PK");
}

// Save the cart and update its count.
function saveCart() {
    localStorage.setItem("easyCart4", JSON.stringify(cart));
    $("cart-count").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}
saveCart();

function addToCart(id, quantity = 1, size = "M") {
    const product = products.find(p => p.id === id);
    const message = $("product-feedback") || $("shop-message");
    message.classList.remove("text-success");
    message.classList.add("text-danger");
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        message.textContent = "Enter a quantity from 1 to 99.";
        return;
    }

    const item = cart.find(p => p.id === id && p.size === size);
    if (item) item.quantity = Math.min(99, item.quantity + quantity);
    else cart.push({ id, size, quantity });
    saveCart();
    message.classList.replace("text-danger", "text-success");
    message.textContent = "Added to cart!";
}

function photo(product) {
    return product.available
        ? `<img class="product-image" src="images/${product.image}" alt="${product.name}">`
        : '<div class="product-image"></div>';
}

// Homepage: filter, search and render.
function showProducts() {
    const keyword = $("search").value.toLowerCase().trim();
    const matches = products.filter(p =>
        (group === "all" || p.group === group) &&
        (category === "all" || p.category === category) &&
        p.name.toLowerCase().includes(keyword)
    );
    $("shop-message").classList.remove("text-success");
    $("shop-message").classList.add("text-danger");
    $("shop-message").textContent = matches.length ? "" : "No products found";
    $("product-grid").innerHTML = matches.map(p => `
        <article class="col d-flex">
            <div class="card border-0 w-100">
                <a href="product.html?id=${p.id}">${photo(p)}</a>
                <div class="card-body px-0 d-flex flex-column">
                    <p class="collection mb-1">${p.category}</p>
                    <a class="product-name text-dark text-decoration-none" href="product.html?id=${p.id}">${p.name}</a>
                    <p class="price mb-2">${money(p.price)}</p>
                    <button class="btn btn-yellow mt-auto" onclick="addToCart(${p.id})">Add to Cart</button>
                </div>
            </div>
        </article>
    `).join("");
}

function selectGroup() {
    const hash = location.hash.slice(1);
    group = ["men", "women", "kids", "accessories"].includes(hash) ? hash : "all";
    category = "all";
    $("shop-title").textContent = group === "all" ? "Shop" : group;
    $("search").value = "";
    document.querySelectorAll("[data-category]").forEach(b => b.classList.toggle("active", b.dataset.category === "all"));
    showProducts();
    if (hash) $("products").scrollIntoView();
}

if ($("product-grid")) {
    $("search").oninput = showProducts;
    $("show-all").onclick = selectGroup;
    window.onhashchange = selectGroup;
    document.querySelectorAll("[data-category]").forEach(button => {
        button.onclick = () => {
            category = button.dataset.category;
            document.querySelectorAll("[data-category]").forEach(b => b.classList.remove("active"));
            button.classList.add("active");
            showProducts();
        };
    });
}

// Product details
function showProduct(product) {
    $("product-detail").innerHTML = `
        <div class="col-md-6">${photo(product)}</div>
        <section class="col-md-6">
            <p class="collection">${product.category}</p>
            <h1>${product.name}</h1>
            <p class="price">${money(product.price)}</p>
            <p>Show your colours on match day with the Blaugrana collection.</p>
            <label for="size">Size</label>
            <select id="size" class="form-select mb-3">
                <option>XS</option><option>S</option><option selected>M</option><option>L</option><option>XL</option>
            </select>
            <label for="qty">Quantity</label>
            <input id="qty" type="number" class="form-control mb-3" value="1" min="1" max="99">
            <button class="btn btn-yellow" onclick="addToCart(${product.id}, Number($('qty').value), $('size').value)">Add to Cart</button>
            <p id="product-feedback" class="mt-3 text-danger" role="status"></p>
        </section>`;
}

// Cart
function showCart() {
    cart = cart.filter(item => products.some(p => p.id === item.id));
    $("cart-items").innerHTML = cart.map((item, i) => {
        const p = products.find(p => p.id === item.id);
        return `<article class="border-bottom py-3">
            <div class="d-flex gap-3 align-items-start">
                <div class="cart-photo">${photo(p)}</div>
                <div class="flex-grow-1">
                    <h3 class="h5">${p.name}</h3>
                    <p class="mb-2">Size: ${item.size} · ${money(p.price)}</p>
                    <button class="btn btn-outline-secondary btn-sm" onclick="changeQty(${i}, -1)">−</button>
                    <span class="mx-2">${item.quantity}</span>
                    <button class="btn btn-outline-secondary btn-sm" onclick="changeQty(${i}, 1)">+</button>
                    <button class="btn btn-sm text-danger" onclick="removeItem(${i})">Remove</button>
                </div>
                <strong>${money(p.price * item.quantity)}</strong>
            </div>
        </article>`;
    }).join("") || "<p>Your bag is empty.</p>";

    const total = cart.reduce((sum, item) => {
        const p = products.find(p => p.id === item.id);
        return sum + p.price * item.quantity;
    }, 0);
    $("cart-total").textContent = money(total);
    saveCart();
}

function changeQty(i, amount) {
    cart[i].quantity = Math.max(1, Math.min(99, cart[i].quantity + amount));
    showCart();
}

function removeItem(i) {
    cart = cart.filter((item, index) => index !== i);
    showCart();
}

async function checkout(event) {
    event.preventDefault();
    const customer = Object.fromEntries(new FormData(event.target));
    for (const field in customer) customer[field] = customer[field].trim();
    const message = $("checkout-message");
    message.classList.remove("text-success");
    message.classList.add("text-danger");
    if (!cart.length) return message.textContent = "Your cart is empty.";
    if (!/^[A-Za-z][A-Za-z .'-]+$/.test(customer.name.trim())) return message.textContent = "Enter a valid name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) return message.textContent = "Enter a valid email.";
    if (!/^\+?[0-9]{10,15}$/.test(customer.phone.replace(/[ -]/g, ""))) return message.textContent = "Enter a valid phone number.";
    if (customer.address.trim().length < 5) return message.textContent = "Enter a valid address.";

    const token = sessionStorage.getItem("token");
    if (!token) {
        message.innerHTML = 'Please <a class="text-danger" href="login.html?next=cart">log in</a> first.';
        return;
    }

    const button = event.target.querySelector("button");
    button.disabled = true;
    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
            body: JSON.stringify({ items: cart, customer })
        });
        const data = await response.json();
        if (response.status === 401) {
            sessionStorage.removeItem("token");
            message.innerHTML = 'Please <a class="text-danger" href="login.html?next=cart">log in</a> again.';
            return;
        }
        if (!response.ok) throw new Error(data.message);
        cart = [];
        showCart();
        event.target.reset();
        message.classList.replace("text-danger", "text-success");
        message.textContent = data.message + " Order ID: " + data.orderId;
    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}

// Fetch product data when a shop, product or cart page opens.
async function loadProducts() {
    try {
        const detail = $("product-detail");
        const id = new URLSearchParams(location.search).get("id") || 1;
        const response = await fetch(detail ? "/api/products/" + id : "/api/products");
        if (!response.ok) throw new Error("Products could not be loaded.");
        const data = await response.json();
        products = detail ? [data] : data;
        if ($("product-grid")) selectGroup();
        if ($("cart-items")) {
            showCart();
            $("checkout-form").onsubmit = checkout;
            $("checkout-form").querySelector("button").disabled = false;
        }
        if (detail) showProduct(data);
    } catch (error) {
        const message = $("shop-message") || $("product-message") || $("checkout-message");
        if (message) {
            message.classList.add("text-danger");
            message.textContent = error.message;
        }
    }
}
if ($("product-grid") || $("product-detail") || $("cart-items")) loadProducts();
