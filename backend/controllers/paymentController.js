const Razorpay = require("razorpay");
const crypto = require("crypto");
const User = require("../models/User");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "rzp_secret_placeholder",
});

exports.createOrder = async (req, res) => {
  try {
    const options = {
      amount: 50000, // ₹500 in paise
      currency: "INR",
      receipt: `receipt_${req.userId}`,
    };

    const order = await razorpay.orders.create(options);
    // Send the order details plus the public key_id needed by the frontend SDK
    res.json({ ...order, key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "rzp_secret_placeholder")
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      // Payment verified, upgrade user
      await User.findByIdAndUpdate(req.userId, { isPremium: true });
      res.json({ message: "Payment successful. You are now Premium!" });
    } else {
      res.status(400).json({ error: "Invalid signature" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
