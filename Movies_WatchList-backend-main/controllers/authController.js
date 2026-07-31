const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "changeme";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin1234";

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

async function register(req, res) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password required",
      });
    }

    if (username === ADMIN_USERNAME) {
      return res.status(400).json({
        message: "Username reserved",
      });
    }

    if (username.trim().length < 3) {
      return res.status(400).json({
        message: "Username must be at least 3 characters",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    console.log(`Register request received for ${username}`);

    const exists = await User.findOne({ username });

    if (exists) {
      return res.status(400).json({
        message: "Username already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      passwordHash,
      role: "user",
      watchlist: [],
    });

    res.status(201).json({
      id: user._id,
      username: user.username,
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({
      message: "Server error",
    });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password required",
      });
    }

    if (
      username === ADMIN_USERNAME &&
      password === ADMIN_PASSWORD
    ) {
      const token = signToken({
        username,
        role: "admin",
      });

      return res.json({
        token,
        username,
        role: "admin",
      });
    }

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const valid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!valid) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const token = signToken({
      username: user.username,
      role: user.role,
    });

    res.json({
      token,
      username: user.username,
      role: user.role,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      message: "Login failed",
    });
  }
}

function me(req, res) {
  res.json({
    username: req.user.username,
    role: req.user.role,
  });
}

module.exports = {
  register,
  login,
  me,
};