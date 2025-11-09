import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import * as User from "../models/user.model.js";

const ACCESS_EXPIRES = process.env.ACCESS_EXPIRES || "15m";
const REFRESH_EXPIRES = process.env.REFRESH_EXPIRES || "7d";

function signAccessToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    {
      expiresIn: ACCESS_EXPIRES,
    }
  );
}

function signRefreshToken(user) {
  // create a signed refresh token containing userId and a jti
  const jti = crypto.randomBytes(16).toString("hex");
  return jwt.sign({ userId: user.id, jti }, process.env.REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES,
  });
}

export async function register(req, res) {
  const { fullname, email, password, credits } = req.body || {};
  if (!fullname || !email || !password)
    return res
      .status(400)
      .json({ message: "fullname, email and password required" });

  const exists = await User.findByEmail(email);
  if (exists)
    return res.status(409).json({ message: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await User.createUser({
    fullname,
    email,
    passwordHash,
    credits: credits || 0,
  });

  const accessToken = signAccessToken(created);
  const refreshToken = signRefreshToken(created);
  await User.addRefreshToken(created.id, refreshToken);

  res.json({ user: created, accessToken, refreshToken });
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ message: "email and password required" });

  const user = await User.findByEmail(email);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await User.addRefreshToken(user.id, refreshToken);

  res.json({ user: User.sanitize(user), accessToken, refreshToken });
}

export async function refreshToken(req, res) {
  const { refreshToken } = req.body || {};
  if (!refreshToken)
    return res.status(400).json({ message: "refreshToken required" });

  try {
    const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    const userId = payload.userId;

    const valid = await User.isRefreshTokenValid(userId, refreshToken);
    if (!valid)
      return res.status(403).json({ message: "Invalid refresh token" });

    // rotate: issue new refresh token and remove old one
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const newRefreshToken = signRefreshToken(user);
    await User.replaceRefreshToken(userId, refreshToken, newRefreshToken);

    const newAccessToken = signAccessToken(user);
    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    return res.status(403).json({ message: "Invalid refresh token" });
  }
}

export async function logout(req, res) {
  const { refreshToken } = req.body || {};
  if (!refreshToken)
    return res.status(400).json({ message: "refreshToken required" });

  try {
    const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    const userId = payload.userId;
    await User.removeRefreshToken(userId, refreshToken);
    res.json({ message: "Logged out" });
  } catch (err) {
    // even if invalid token, respond success to avoid token probing
    res.json({ message: "Logged out" });
  }
}

export async function me(req, res) {
  const userId = req.userId;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user: User.sanitize(user) });
}
