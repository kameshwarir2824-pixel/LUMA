import express from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '100kb' }));

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

app.post('/api/book', async (req, res) => {
  const { name, email, service, date, time, note } = req.body || {};
  if (!name || !email || !date || !time) {
    return res.status(400).json({ ok: false, error: 'Please fill in all required fields.' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.BOOKING_EMAIL,
      replyTo: email,
      subject: `New appointment: ${service} on ${date} at ${time}`,
      text: `Name: ${name}\nEmail: ${email}\nService: ${service}\nDate: ${date}\nTime: ${time}\n\nNote:\n${note || '-'}`,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Booking email failed:', err.message);
    res.status(500).json({ ok: false, error: 'Could not send the request. Please try again.' });
  }
});

app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Luma running on port ${port}`));
