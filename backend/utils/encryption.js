const crypto = require("crypto");

const ALGORITHM = "chacha20-poly1305";
// For a production app, the key must be exactly 32 bytes.
// Using a default fallback for development purposes only.
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY
  ? Buffer.from(process.env.ENCRYPTION_KEY, "hex")
  : crypto.scryptSync("super-secret-password-todo-app", "salt", 32);

function encrypt(text) {
  if (!text) return text;
  // ChaCha20-Poly1305 requires a 12-byte nonce
  const nonce = crypto.randomBytes(12);
  
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, nonce, {
    authTagLength: 16,
  });
  
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  
  // Return the combined payload: nonce:authTag:encryptedText
  return `${nonce.toString("hex")}:${authTag}:${encrypted}`;
}

function decrypt(encryptedPayload) {
  if (!encryptedPayload || !encryptedPayload.includes(":")) return encryptedPayload;
  
  const parts = encryptedPayload.split(":");
  if (parts.length !== 3) return encryptedPayload;
  
  const nonce = Buffer.from(parts[0], "hex");
  const authTag = Buffer.from(parts[1], "hex");
  const encryptedText = parts[2];
  
  try {
    const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, nonce, {
      authTagLength: 16,
    });
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (err) {
    console.error("Decryption failed:", err.message);
    return "[Encrypted/Unreadable]";
  }
}

module.exports = { encrypt, decrypt };
