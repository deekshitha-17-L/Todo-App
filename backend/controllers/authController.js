const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { redisClient } = require("../utils/redis");
const { sendOtpEmail } = require("../utils/mailer");

const SECRET = process.env.JWT_SECRET || "super-secret-123";
// Storing OTPs in Redis for better scalability (with TTL) instead of memory
// TTL = 5 minutes = 300 seconds

exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashed });

    res.status(201).json({ message: "Registered successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid password" });

    // Generate OTP for MFA
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store in Redis with 5 min expiration
    await redisClient.setEx(`otp:${email}`, 300, otp);
    
    // Send the email
    await sendOtpEmail(email, otp);

    res.json({ message: "OTP sent to your email. Please verify.", email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    const storedOtp = await redisClient.get(`otp:${email}`);
    if (!storedOtp || storedOtp !== otp) {
      return res.status(401).json({ error: "Invalid or expired OTP" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const token = jwt.sign({ id: user._id, isPremium: user.isPremium }, SECRET, { expiresIn: "1d" });
    
    // Cleanup OTP
    await redisClient.del(`otp:${email}`);

    res.json({ token, user: { id: user._id, email: user.email, isPremium: user.isPremium } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.githubOAuth = async (req, res) => {
  try {
    // Usually, you'd verify a GitHub code token here via their API.
    // For simplicity, we just accept the email from the frontend if verified.
    const { email, githubId } = req.body;
    
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ email, googleId: githubId }); // Reusing googleId field for simplicity or rename to githubId
    }

    // Still enforce MFA even for OAuth
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await redisClient.setEx(`otp:${email}`, 300, otp);
    
    // Send the email
    await sendOtpEmail(email, otp);

    res.json({ message: "OTP sent to your email. Please verify.", email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.googleOAuth = async (req, res) => {
  try {
    const { email, googleId } = req.body;
    
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ email, googleId });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await redisClient.setEx(`otp:${email}`, 300, otp);
    
    await sendOtpEmail(email, otp);

    res.json({ message: "OTP sent to your email. Please verify.", email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.userId = decoded.id;
    req.isPremium = decoded.isPremium;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};
