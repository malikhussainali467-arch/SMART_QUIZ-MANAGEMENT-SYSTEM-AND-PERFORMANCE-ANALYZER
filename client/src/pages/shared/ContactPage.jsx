import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MessageSquare, Send } from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';

export const SUBJECT_OPTIONS = [
  'Question about a quiz',
  'Report a problem',
  'Suggestion',
  'Other',
];

export default function ContactPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: SUBJECT_OPTIONS[0],
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const accepted = receipt?.emailStatus === 'accepted';
  const queued = receipt?.emailStatus === 'queued';
  const ReceiptIcon = queued ? Clock : CheckCircle2;

  // Update prefilled name and email when user loads or changes
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user?.name, user?.email]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName) {
      setError('Please enter your name');
      return;
    }
    if (!trimmedEmail) {
      setError('Please enter your email address');
      return;
    }
    if (trimmedMessage.length < 10) {
      setError('Message must be at least 10 characters long');
      return;
    }
    if (trimmedMessage.length > 1000) {
      setError('Message must not exceed 1000 characters');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/contact', {
        name: trimmedName,
        email: trimmedEmail,
        subject: form.subject,
        message: trimmedMessage,
      });

      setReceipt({ ...res, email: trimmedEmail });
      toast.success(res.message || 'Thanks, we received your message.');
    } catch (err) {
      setError(err.message || 'Failed to send message. Please try again.');
      toast.error(err.message || 'Failed to send message.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setReceipt(null);
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      subject: SUBJECT_OPTIONS[0],
      message: '',
    });
    setError('');
  }

  const charCount = form.message.trim().length;

  return (
    <div className="contact-page">
      <PageHeader
        title="Contact Us"
        subtitle="Report an issue, ask about a quiz or suggest an improvement."
      />

      {receipt ? (
        <div className="card contact-receipt" role="status">
          <span className={accepted ? 'stat-icon good' : 'stat-icon'}>
            <ReceiptIcon size={26} />
          </span>
          <h2>{accepted ? 'Message submitted' : 'Message saved'}</h2>
          <p className="muted">
            {accepted
              ? 'EDUNEX submitted your report for email delivery to support.'
              : queued
                ? 'Email is delayed. EDUNEX will retry automatically. You don’t need to submit again.'
                : 'EDUNEX saved your report, but email notifications are unavailable. No email was sent.'}
          </p>
          <strong>Reference #{receipt.id.slice(0, 8).toUpperCase()}</strong>
          <p className="small muted">Replies will go to <strong>{receipt.email}</strong>.</p>
          <div className="row-wrap" style={{ justifyContent: 'center', gap: 12 }}>
            <button type="button" className="btn btn-primary" onClick={handleReset}>
              <MessageSquare size={16} /> Send another message
            </button>
            {user ? (
              <Link to={user.role === 'teacher' ? '/teacher/quizzes' : '/dashboard'} className="btn btn-ghost">
                Back to dashboard
              </Link>
            ) : (
              <Link to="/login" className="btn btn-ghost">
                Back to login
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="card">
          <form className="stack" onSubmit={handleSubmit} style={{ gap: 20 }}>
            {error && (
              <div className="notice notice-bad" role="alert">
                {error}
              </div>
            )}

            <fieldset className="form-grid contact-fields" disabled={submitting}>
              <div className="field">
                <label htmlFor="contact-name">
                  Your name <span className="muted">*</span>
                </label>
                <input
                  id="contact-name"
                  className="input"
                  placeholder="e.g. Alex Johnson"
                  value={form.name}
                  onChange={handleChange('name')}
                  required
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                />
              </div>

              <div className="field">
                <label htmlFor="contact-email">
                  Reply email <span className="muted">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  className="input"
                  placeholder="e.g. alex@example.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  required
                />
              </div>

              <div className="field full">
                <label htmlFor="contact-subject">
                  Subject <span className="muted">*</span>
                </label>
                <select
                  id="contact-subject"
                  className="select"
                  value={form.subject}
                  onChange={handleChange('subject')}
                  required
                >
                  {SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field full">
                <div className="row spread">
                  <label htmlFor="contact-message">
                    Message <span className="muted">*</span>
                  </label>
                  <span
                    className={`small ${charCount > 1000 ? 'badge-bad' : 'muted'}`}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {charCount}/1000 (min 10)
                  </span>
                </div>
                <textarea
                  aria-describedby="contact-note"
                  id="contact-message"
                  className="textarea"
                  style={{ minHeight: 140 }}
                  placeholder="Which quiz or page were you using? What happened?"
                  value={form.message}
                  onChange={handleChange('message')}
                  required
                  minLength={10}
                  maxLength={1000}
                />
                <div id="contact-note" className="small muted contact-note">
                  <Mail size={16} aria-hidden="true" />
                  <span>EDUNEX saves your report and emails it to support when enabled. Leave out passwords and access codes.</span>
                </div>
              </div>
            </fieldset>

            <div className="row-wrap contact-actions">
              <span className="small muted">
                {user ? (
                  <>
                    Logged in as <strong>{user.name}</strong> ({user.role})
                  </>
                ) : (
                  <>
                    Submitting as visitor. Have an account? <Link to="/login">Log in</Link>
                  </>
                )}
              </span>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || charCount < 10 || charCount > 1000}
              >
                <Send size={16} /> {submitting ? 'Sending…' : 'Send message'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
