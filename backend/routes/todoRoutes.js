const express = require("express");
const router = express.Router();

const Todo = require("../models/Todo");
const auth = require("../middleware/authMiddleware");
const redisClient = require("../config/redisClient");


// =====================
// ✅ CREATE TODO
// =====================
router.post("/", auth, async (req, res) => {
  try {
    console.log("AUTH HEADER:", req.headers.authorization);
    console.log("USER:", req.user);
    console.log("BODY:", req.body);

    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    if (!req.body.text) {
      return res.status(400).json({ message: "Text is required" });
    }

    const todo = new Todo({
      text: req.body.text,
      userId: req.user.userId,
    });

    await todo.save();

    // 🔥 clear cache after adding
    await redisClient.del(req.user.userId);

    res.status(201).json(todo);

  } catch (err) {
    console.log("POST ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


// =====================
// ✅ GET TODOS
// =====================
router.get("/", auth, async (req, res) => {
  try {
    console.log("AUTH HEADER:", req.headers.authorization);
    console.log("USER:", req.user);

    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const userId = req.user.userId;

    // 🔥 Try Redis first
    const cached = await redisClient.get(userId);

    if (cached) {
      console.log("Serving from Redis ⚡");
      return res.json(JSON.parse(cached));
    }

    // 🔥 Fetch from MongoDB
    const todos = await Todo.find({ userId });

    console.log("Serving from MongoDB 🐢");

    // 🔥 Store in Redis (60 seconds)
    await redisClient.setEx(userId, 60, JSON.stringify(todos));

    res.json(todos);

  } catch (err) {
    console.log("GET ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


// =====================
// ✅ DELETE TODO
// =====================
router.delete("/:id", auth, async (req, res) => {
  try {
    console.log("USER:", req.user);

    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    await Todo.findByIdAndDelete(req.params.id);

    // 🔥 clear cache after delete
    await redisClient.del(req.user.userId);

    res.json({ message: "Todo deleted" });

  } catch (err) {
    console.log("DELETE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;