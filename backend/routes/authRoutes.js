const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

const ADMIN_ID = (process.env.ADMIN_ID || "admin").trim();
const ADMIN_PASS = process.env.ADMIN_PASS || "admin@123";

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const ensureFixedAdmin = async () => {
  const hashedAdminPass = await bcrypt.hash(ADMIN_PASS, 10);
  const safeAdminEmail = `admin_${ADMIN_ID.toLowerCase().replace(/[^a-z0-9]/g, "_")}@campus.local`;

  let adminUser = await User.findOne({ role: "admin" });

  if (!adminUser) {
    adminUser = await User.create({
      name: "Campus Admin",
      username: ADMIN_ID,
      email: safeAdminEmail,
      password: hashedAdminPass,
      role: "admin",
    });
  } else {
    adminUser.username = ADMIN_ID;
    adminUser.email = safeAdminEmail;
    adminUser.password = hashedAdminPass;
    adminUser.role = "admin";
    await adminUser.save();
  }

  return adminUser;
};

// Public registration ALWAYS creates a student
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail === ADMIN_ID.toLowerCase() ||
      normalizedEmail.endsWith("@campus.local")
    ) {
      return res.status(400).json({ message: "Admin account cannot be registered" });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "student",
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login supports fixed admin ID ("admin" / "admin@123") or student email + password
router.post("/login", async (req, res) => {
  try {
    const { identifier, email, password } = req.body;
    const loginId = (identifier || email || "").trim();

    if (!loginId || !password) {
      return res.status(400).json({ message: "ID/Email and password are required" });
    }

    // Check fixed admin credentials
    if (loginId === ADMIN_ID) {
      if (password !== ADMIN_PASS) {
        return res.status(401).json({ message: "Invalid admin credentials" });
      }
      const adminUser = await ensureFixedAdmin();
      return res.json({
        token: generateToken(adminUser._id),
        user: {
          id: adminUser._id,
          name: adminUser.name,
          username: adminUser.username,
          role: "admin",
        },
      });
    }

    // Otherwise log in as student by email
    const user = await User.findOne({ email: loginId.toLowerCase(), role: "student" });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;