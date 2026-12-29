# Run the server

Make sure Node.js and MongoDB Community Server are installed and MongoDB is running locally on port 27017.

Open a terminal in this server folder:

    npm.cmd install
    npm.cmd start

On Windows PowerShell, if port 3000 is busy:

    $env:PORT = "3001"
    npm.cmd start

Open http://localhost:3000 (or http://localhost:3001 if changed). Do not use Live Server.

Database: blaugrana_store. Collections: products, users, orders.
The seed file inserts missing catalog products; all API reads come from MongoDB.
JWT expires in two hours. Without JWT_SECRET, restarting the server requires a new login.

Express 5 handles async errors automatically. The authentication middleware verifies the token.
