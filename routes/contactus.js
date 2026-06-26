import express from 'express';
import { body, validationResult } from 'express-validator';
import ContactMessage from '../models/ContactMessage.js';
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();

router.get('/contactus', (req, res) => {
  res.render('listings/contactus', { errors: [], old: {} });
});

router.post(
  '/contactus',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('A valid email is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters long'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('listings/contactus', { errors: errors.array(), old: req.body });
    }
    try {
      const { name, email, subject, message } = req.body;
      await ContactMessage.create({ name, email, subject, message });

      const htmlMessage = `
        <h3>Hi ${name},</h3>
        <p>Thank you for contacting ALLSERVEZ. We have received your message:</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong> ${message}</p>
        <br>
        <p>Our team will get back to you shortly.</p>
        <p>Best Regards,<br>ALLSERVEZ Team</p>
      `;

      await sendEmail(email, "We've received your message", htmlMessage);
res.render('listings/response', { name });

    } catch (err) {
      console.error('❌ Error sending contact message:', err);
      res.status(500).render('listings/contactus', {
        errors: [{ msg: 'Something went wrong. Please try again later.' }],
        old: req.body,
      });
    }
  }
);

export default router;
