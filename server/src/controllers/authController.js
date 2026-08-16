import jwt from "jsonwebtoken";
import User from "../models/User.js";

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    addresses: user.addresses,
  };
}

export async function signup(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user);
  res.status(201).json({ token, user: sanitizeUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = signToken(user);
  res.json({ token, user: sanitizeUser(user) });
}

export async function me(req, res) {
  res.json({ user: sanitizeUser(req.user) });
}

export async function addAddress(req, res) {
  const { label, line1, city, state, pincode } = req.body;
  if (!line1 || !city || !state || !pincode) {
    return res.status(400).json({ message: "line1, city, state and pincode are required" });
  }
  req.user.addresses.push({ label, line1, city, state, pincode });
  await req.user.save();
  res.status(201).json({ user: sanitizeUser(req.user) });
}
