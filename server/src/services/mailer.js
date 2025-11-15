import nodemailer from 'nodemailer';

const secure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true';
const port = Number(process.env.SMTP_PORT || (secure ? 465 : 587));

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.mail.yahoo.com',
  port,
  secure, // true for 465, false for 587
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  tls: { rejectUnauthorized: String(process.env.SMTP_IGNORE_TLS_ERRORS || '').toLowerCase() !== 'true' ? true : false }
});

export async function sendMail(to, subject, html) {
  if (process.env.NODE_ENV !== 'production') {
    console.log('📧 [DEV] Email preview');
    console.log('→ To:', to);
    console.log('→ Subject:', subject);
    console.log('→ HTML:', html);
  }
  try {
    await transporter.sendMail({
      from: process.env.FROM_EMAIL || process.env.SMTP_USER || 'no-reply@campusconnect3',
      to, subject, html
    });
  } catch (err) {
    console.log('📧 Email send error:', err.message);
    if (process.env.NODE_ENV === 'production') throw err;
  }
}

export const sendEmail = sendMail;
