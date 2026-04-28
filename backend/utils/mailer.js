const nodemailer = require("nodemailer");

async function sendOtpEmail(toEmail, otp) {
  let transporter;

  // Check if real email credentials are provided in .env
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: "gmail", // You can change this to your email provider
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } else {
    // Generate a temporary test account using Ethereal Email if no credentials are set
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }

  try {
    const info = await transporter.sendMail({
      from: '"SecureTask Security" <security@securetask.com>',
      to: toEmail,
      subject: "Your SecureTask Login Code",
      text: `Your One-Time Password is: ${otp}. It expires in 5 minutes.`,
      html: `<div style="font-family: sans-serif; padding: 20px;">
              <h2>SecureTask Verification</h2>
              <p>Your One-Time Password (OTP) to complete sign-in is:</p>
              <h1 style="letter-spacing: 5px; color: #6366f1;">${otp}</h1>
              <p><i>This code expires in 5 minutes.</i></p>
             </div>`,
    });

    // If using the test account, log the URL to view the email
    if (!process.env.EMAIL_USER) {
      console.log("\n=======================================================");
      console.log("📨 E-MAIL SENT! (Using Test Mode because EMAIL_USER is not set in .env)");
      console.log(`View the email here: ${nodemailer.getTestMessageUrl(info)}`);
      console.log("=======================================================\n");
    } else {
      console.log(`✉️ Real OTP email successfully delivered to ${toEmail}`);
    }
  } catch (err) {
    console.error("Nodemailer error:", err.message);
    throw new Error(`Email sending failed: ${err.message}. If using Gmail, you need an App Password.`);
  }
}

module.exports = { sendOtpEmail };
