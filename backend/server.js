const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
require("dotenv").config();

const passport = require("./config/passport");
const authRoutes = require("./routes/authRoutes");
const todoRoutes = require("./routes/todoRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use("/api/payment", paymentRoutes);

// ✅ Session (needed for OAuth)
app.use(session({
  secret: "secret",
  resave: false,
  saveUninitialized: true,
}));

app.use(passport.initialize());
app.use(passport.session());

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);

// ✅ 🔥 SMART MONGODB CONNECTION
const isDocker = process.env.DOCKER_ENV === "true";

const mongoURI =
  process.env.MONGO_URI ||
  (isDocker
    ? "mongodb://host.docker.internal:27017/todo"
    : "mongodb://127.0.0.1:27017/todo");

mongoose.connect(mongoURI)
  .then(() => console.log(`MongoDB Connected ✅ (${mongoURI})`))
  .catch(err => console.log("Mongo Error ❌:", err.message));

// ✅ ROOT ROUTE (fixes "Cannot GET /")
app.get("/", (req, res) => {
  res.send("Backend is running ✅");
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});