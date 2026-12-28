// Contact Us messages: submission by anyone.
import { sequelize } from '../config/db.js';
import { ContactEmail } from '../models/ContactEmail.js';
import { deliverContactEmail, emailEnabled } from '../services/contactEmail.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { HttpError, asyncHandler } from '../utils/helpers.js';

const EMAIL_REGEX = /^[^\s@,;<>\x00-\x1f]+@[^\s@,;<>\x00-\x1f]+\.[^\s@,;<>\x00-\x1f]+$/;

// Bound this public form's mail volume per sender and across the service.
const submissions = [];
function checkLimit(sender) {
  const cutoff = Date.now() - 10 * 60000;
  while (submissions.length && submissions[0].time <= cutoff) submissions.shift();
  if (submissions.length >= 60 || submissions.filter(item => item.sender === sender).length >= 5) {
    throw new HttpError(429, 'Too many reports. Please wait 10 minutes before trying again.');
  }
  submissions.push({ sender, time: Date.now() });
}

export const ALLOWED_SUBJECTS = [
  'Question about a quiz',
  'Report a problem',
  'Suggestion',
  'Other',
];

/** Public: Send a contact message. Optional user attachment if authenticated. */
export const sendMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body || {};

  if (![name, email, subject, message].every(value => typeof value === 'string')) {
    throw new HttpError(400, 'Enter your name, email, subject and message');
  }
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanSubject = String(subject || '').trim();
  const cleanMessage = String(message || '').trim();

  if (/[\x00-\x1f\x7f]/.test(name + email + subject)) {
    throw new HttpError(400, 'Name, email and subject must each be on one line');
  }
  if (!cleanName) {
    throw new HttpError(400, 'Please enter your name');
  }
  if (cleanName.length < 2 || cleanName.length > 100) {
    throw new HttpError(400, 'Name must be between 2 and 100 characters');
  }

  if (!cleanEmail) {
    throw new HttpError(400, 'Please enter your email address');
  }
  if (cleanEmail.length > 254 || !EMAIL_REGEX.test(cleanEmail)) {
    throw new HttpError(400, 'Please enter a valid email address');
  }

  if (!ALLOWED_SUBJECTS.includes(cleanSubject)) {
    throw new HttpError(400, 'Please select a subject');
  }

  if (!cleanMessage) {
    throw new HttpError(400, 'Please enter a message');
  }
  if (cleanMessage.length < 10) {
    throw new HttpError(400, 'Message must be at least 10 characters long');
  }
  if (cleanMessage.length > 1000) {
    throw new HttpError(400, 'Message must not exceed 1000 characters');
  }

  const userId = req.user ? req.user._id : null;

  checkLimit(userId || cleanEmail);
  const { report, job } = await sequelize.transaction(async transaction => {
    const report = await ContactMessage.create({
      userId, name: cleanName, email: cleanEmail,
      subject: cleanSubject, message: cleanMessage, status: 'new',
    }, { transaction });
    // The initial request owns the first attempt. Recover after a restart if interrupted.
    const job = emailEnabled() ? await ContactEmail.create({
      messageId: report.id, role: req.user?.role || 'visitor',
      nextAttempt: new Date(Date.now() + 60000),
    }, { transaction }) : null;
    return { report, job };
  });

  const emailStatus = job ? await deliverContactEmail(job, report) : 'disabled';
  res.status(201).json({
    ok: true, id: report.id, emailStatus,
    message: 'EDUNEX saved your message.',
  });
});
