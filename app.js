// Express app setup: middleware, routes and error handling
const path = require("path");
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

// View: home page listing the endpoints
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "views", "index.html")));

app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
