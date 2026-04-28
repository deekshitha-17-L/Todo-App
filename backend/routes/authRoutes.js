const express = require("express");
const { register, login, verifyOtp, githubOAuth, googleOAuth } = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/verify-otp", verifyOtp);
router.post("/github", githubOAuth);
router.post("/google", googleOAuth);

module.exports = router;
