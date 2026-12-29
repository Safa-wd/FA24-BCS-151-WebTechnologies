
# Blaugrana Store - Web Technologies Lab Final

## Student Information

- Name: Safa
- Registration Number: FA24-BCS-151
- Project: Blaugrana Store

## Personalized Values

- N = 51
- P = (51 mod 5) + 8 = 9 products
- Q = (51 mod 5) + 3 = 4 units per product
- T = 51 * 100 = Rs. 5100
- Standard shipping charges = Rs. 200

## Technologies Used

- Node.js
- Express.js
- EJS
- MongoDB
- Mongoose
- Bootstrap
- Express Session
- Connect Flash
- Dotenv

## Installation and Execution

1. Open the final folder in VS Code.
2. Run npm install.
3. Create a .env file using .env.example.
4. Set PORT, MONGO_URI and SESSION_SECRET.
5. Make sure MongoDB is running.
6. Run npm run seed to insert 9 products.
7. Run npm start to start the server.
8. Open http://localhost:3000 in the browser.

## Environment Variables

PORT=3000

MONGO_URI=mongodb://127.0.0.1:27017/blaugrana

SESSION_SECRET=your_session_secret

## Routes

| Method | Route | Purpose |
|--------|-------|---------|
| GET | / | Display all products from MongoDB |
| GET | /products/:id | Display individual product details |
| GET | /cart | Display cart and calculate totals |
| POST | /cart/add/:id | Add a product to the session cart |
| POST | /cart/update/:id | Update product quantity |
| POST | /cart/remove/:id | Remove a product from the cart |
| POST | /cart/clear | Remove all products from the cart |
| GET | /customize.html | Display the original customization page |

## Implemented Features

### Task 1 - Express and EJS

Configured Express server, static assets, EJS templates,
and reusable header and footer partials.

### Task 2 - MongoDB

Created the Product model with validation and timestamps.
Implemented database connection and a seed script containing
9 products.

### Task 3 - Dynamic Products

Displayed products dynamically using MongoDB queries.
Implemented product details, stock status, empty product
messages, and styled error pages.

### Task 4 - Session Cart

Implemented session-based cart functionality with quantity
and stock validation, flash messages, and redirects.

### Task 5 - Cart and Shipping

Displayed cart items using a single database query.
Calculated line totals, subtotal, shipping and grand total.
Shipping is free when subtotal reaches Rs. 5100.

### Task 6 - Cart Management

Implemented quantity updates, product removal, clear cart,
and automatic removal of deleted products.

### Task 7 - Custom Middleware

Implemented cart count middleware, flash message handling,
and a custom request logger displaying HTTP method, URL,
response status and response time.

## Files Added or Modified

- app.js
- package.json
- package-lock.json
- .gitignore
- .env.example
- models/Product.js
- routes/products.js
- routes/cart.js
- seed.js
- views/index.ejs
- views/product.ejs
- views/cart.ejs
- views/error.ejs
- views/partials/header.ejs
- views/partials/footer.ejs
- public/styles.css
- public/images/
- public/customize.html
- README.md

## AI Assistance

ChatGPT was used for implementation assistance,
debugging, code explanations and documentation.

## Security

Environment variables are stored in .env.
The .env file and node_modules are excluded from Git.
Session cookies use httpOnly, SameSite=Lax and a
one-hour expiration time.

## Original Design

The original Blaugrana Store design from Assignment 2
was retained using its existing CSS, Bootstrap, fonts,
images, header, footer and product card styling.
