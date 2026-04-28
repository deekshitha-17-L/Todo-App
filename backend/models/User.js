const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      // Optional, as OAuth users might not have a password
    },
    googleId: {
      type: String,
      // For OAuth users
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    mfaEnabled: {
      type: Boolean,
      default: true, // Forcing MFA based on user's request
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
