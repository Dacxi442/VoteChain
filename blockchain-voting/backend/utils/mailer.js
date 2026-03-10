/* eslint-disable no-undef */
import { Resend } from 'resend';
import dotenv from 'dotenv';
dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);
const SENDER_EMAIL = process.env.SENDER_EMAIL || "onboarding@resend.dev";

const sendVerificationCode = async (to, code) => {
  try {
    await resend.emails.send({
      from: `VoteChain <${SENDER_EMAIL}>`,
      to: [to],
      subject: 'Your Verification Code',
      html: `<p>Your verification code is:</p>
             <h2>${code}</h2>
             <p>It expires in 10 minutes.</p>`,
    });
    console.log("Verification code sent to:", to);
  } catch (error) {
    console.error("Error sending verification email:", error);
  }
};

export default sendVerificationCode;
