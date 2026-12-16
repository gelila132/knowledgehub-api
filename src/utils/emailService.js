
const nodemailer = require("nodemailer");

const sendEmail = async (to, subject, html) => {
  // Skip email sending if SMTP settings are missing.
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log("Email skipped: SMTP settings are missing.");
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html
    });

    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    // Email failure should not stop answer creation.
    console.error("Email sending failed:", error.message);
  }
};

module.exports = { sendEmail };
