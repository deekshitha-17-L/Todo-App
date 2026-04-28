const express = require("express");
const { createOrder, verifyPayment } = require("../controllers/paymentController");
const { authMiddleware } = require("../controllers/authController");

const router = express.Router();

router.use(authMiddleware);

router.post("/order", createOrder);
router.post("/verify", verifyPayment);

module.exports = router;
