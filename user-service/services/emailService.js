const nodemailer = require('nodemailer');

const buildWelcomeEmailHtml = ({ name }) => {
  const safeName = name || 'Rider';

  return `
    <div style="font-family: Arial, sans-serif; background: #f8fafc; padding: 24px;">
      <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
        <h1 style="margin: 0 0 12px; color: #0f172a;">Welcome, ${safeName}!</h1>
        <p style="margin: 0 0 10px; color: #334155; font-size: 15px;">Registration Successful 🎉</p>
        <p style="margin: 0 0 20px; color: #475569; font-size: 14px; line-height: 1.6;">
          You have successfully registered.
        </p>
        <a href="#" style="display: inline-block; padding: 10px 16px; border-radius: 8px; text-decoration: none; background: #16a34a; color: #ffffff; font-weight: 600;">
          Start Booking Rides
        </a>
      </div>
    </div>
  `;
};

const createTransporter = () => {
  const emailUser = process.env.EMAIL_USER;
  const emailPassword = process.env.EMAIL_APP_PASSWORD;

  if (!emailUser || !emailPassword) {
    throw new Error('Email credentials are not configured');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPassword
    }
  });
};

const sendWelcomeEmail = async (email, name) => {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: 'Registration Successful 🎉',
      html: buildWelcomeEmailHtml({ name })
    });

    return true;
  } catch (error) {
    console.error('Welcome email send failed:', error.message);
    return false;
  }
};

module.exports = {
  sendWelcomeEmail
};
