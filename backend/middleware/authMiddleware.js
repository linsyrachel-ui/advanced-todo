const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    // Get Authorization header
    const authHeader = req.headers["authorization"];

    console.log("AUTH HEADER:", authHeader); // debug

    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Expected format: Bearer TOKEN
    const parts = authHeader.split(" ");

    if (parts.length !== 2) {
      return res.status(401).json({ message: "Token format invalid" });
    }

    const token = parts[1];

    console.log("TOKEN:", token); // debug

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    console.log("DECODED:", decoded); // debug

    // Attach user to request
    req.user = {
      userId: decoded.userId,
    };

    next();
  } catch (err) {
    console.log("AUTH ERROR:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};