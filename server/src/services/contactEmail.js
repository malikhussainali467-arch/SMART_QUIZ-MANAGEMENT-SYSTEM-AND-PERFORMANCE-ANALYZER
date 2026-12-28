import { Op } from 'sequelize';
import { env } from '../config/env.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { ContactEmail } from '../models/ContactEmail.js';

const retryMinutes = [1, 5, 15, 60, 180];

export function emailEnabled() {
  return Boolean(env.resendApiKey && env.contactTo);
}

async function sendReport(report, role) {
  const reference = report.id.slice(0, 8).toUpperCase();
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(6000),
    headers: {
      Authorization: 'Bearer ' + env.resendApiKey,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'edunex-contact/' + report.id,
    },
    body: JSON.stringify({
      from: 'EDUNEX <' + env.contactFrom + '>',
      to: [env.contactTo],
      reply_to: report.email,
      subject: '[EDUNEX #' + reference + '] ' + report.subject + ' (' + role + ')',
      text: [
        'EDUNEX support request #' + reference,
        'Submitted: ' + report.createdAt.toISOString(),
        'Role: ' + role,
        'Name: ' + report.name,
        'Reply address (provided by sender): ' + report.email,
        'Subject: ' + report.subject,
        '', report.message,
      ].join('\n'),
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || typeof data?.id !== 'string' || !data.id) {
    // Never log provider response bodies, API keys or report contents.
    console.warn('EDUNEX contact email rejected', report.id, response.status);
    return null;
  }
  return data.id;
}

export async function deliverContactEmail(job, report) {
  let providerId;
  try {
    providerId = await sendReport(report, job.role);
  } catch {
    console.warn('EDUNEX contact email connection failed', report.id);
  }
  const delay = retryMinutes[job.attempts];
  const nextAttempt = !providerId && delay ? new Date(Date.now() + delay * 60000) : null;
  try {
    await job.update({ attempts: job.attempts + 1, providerId: providerId || null, nextAttempt });
  } catch {
    // The persisted job remains due. Reuse the same idempotency key on retry.
    console.warn('EDUNEX contact delivery status could not be saved', report.id);
  }
  if (providerId) return 'accepted';
  if (!nextAttempt) console.warn('EDUNEX contact email retries exhausted', report.id);
  return nextAttempt ? 'queued' : 'failed';
}

// Atomically lease a due job so overlapping polls cannot send it twice.
export async function retryContactEmail() {
  if (!emailEnabled()) return;
  const due = { nextAttempt: { [Op.lte]: new Date() } };
  const job = await ContactEmail.findOne({ where: due, order: [['nextAttempt', 'ASC']] });
  if (!job) return;
  const [claimed] = await ContactEmail.update({ nextAttempt: new Date(Date.now() + 60000) },
    { where: { messageId: job.messageId, ...due } });
  if (!claimed) return;
  const report = await ContactMessage.findByPk(job.messageId);
  if (report) await deliverContactEmail(job, report);
}

export function startEmailRetries() {
  if (!emailEnabled()) {
    console.warn('Contact Us is in save-only mode. Set CONTACT_TO and RESEND_API_KEY to enable email.');
    return;
  }
  const timer = setInterval(() => {
    retryContactEmail().catch(() => console.warn('EDUNEX could not process the contact email queue'));
  }, 10000);
  timer.unref();
  return timer;
}
