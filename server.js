const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const mongoose = require("mongoose");
const schema = require("./schema");
require("dotenv").config();

const app = express();

// Middleware: simple logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Async function to connect to MongoDB and start server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Atlas connected");

    app.use(
      "/graphql",
      graphqlHTTP({
        schema,
        graphiql: true,
      })
    );

    app.listen(3100, () =>
      console.log("Server running on http://localhost:3100/graphql")
    );
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}

startServer();

