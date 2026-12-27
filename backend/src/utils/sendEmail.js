
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },

  requireTLS: true,
  connectionTimeout: 20000,
  greetingTimeout: 20000,
  socketTimeout: 30000,
});

export const sendOtpEmail = async (email, otp) => {
  try {
    await transporter.sendMail({
      from: `"OpenCircle" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "OpenCircle Verification OTP",

      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>OpenCircle</h2>

          <p>Your verification OTP is:</p>

          <h1>${otp}</h1>

          <p>This OTP will expire in 10 minutes.</p>

          <p>
            If you did not request this OTP, you can safely ignore this email.
          </p>
        </div>
      `,
    });

    console.log(`OTP email sent to: ${email}`);
  } catch (error) {
    console.error("Email sending error:", error);

    throw new Error("Unable to send OTP email");
  }
};
