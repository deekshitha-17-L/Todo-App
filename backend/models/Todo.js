const mongoose = require("mongoose");
const { encrypt, decrypt } = require("../utils/encryption");

const todoSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium'
    },
  },
  { timestamps: true }
);

// Mongoose middleware to encrypt before saving
todoSchema.pre("save", function () {
  if (this.isModified("text")) {
    this.text = encrypt(this.text);
  }
});

// We can add a method to decrypt
todoSchema.methods.getDecryptedText = function () {
  return decrypt(this.text);
};

module.exports = mongoose.model("Todo", todoSchema);
