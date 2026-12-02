// Middleware: checks the Bearer token in the Authorization header
const jwt = require("jsonwebtoken");

function protect(req, res, next) {
  const header = req.headers.authorization || "";

  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Not authorized: no token provided" });
  }

  const token = header.split(" ")[1];

  try {
    // Decode the token and attach the user's information to the request
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, username: decoded.username, email: decoded.email };
    next();
  } catch (error) {
    const message = error.name === "TokenExpiredError" ? "Token has expired, please log in again" : "Invalid token";
    res.status(401).json({ success: false, message: `Not authorized: ${message}` });
  }
}

module.exports = { protect };
