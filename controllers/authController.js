// Controller: register, login and get the logged-in user's information
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function createToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { username, email, password } = req.body || {};
    const user = await User.create({ username, email, password });
    res.status(201).json({ success: true, message: "User registered successfully", data: user });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    // password has select:false, so ask for it here
    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");

    // Same message for both cases, so nobody can find out which emails are registered
    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      token: createToken(user),
      tokenType: "Bearer",
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/me  (protected: needs "Authorization: Bearer <token>")
async function getMe(req, res, next) {
  try {
    // req.user was attached by the protect middleware
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User no longer exists" });

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, getMe };
