import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { once } from 'node:events';

// Use real Express routes and isolated SQLite. Only the provider is simulated.
process.env.DB_STORAGE = ':memory:';
process.env.RESEND_API_KEY = 'mock-only';
process.env.CONTACT_TO = 'support@example.org';
process.env.CONTACT_FROM = 'notify@example.org';
const { default: app } = await import('../src/app.js');
const { connectDatabase, disconnectDatabase } = await import('../src/config/db.js');
const { env } = await import('../src/config/env.js');
const { ContactMessage, User } = await import('../src/models/index.js');
const { ContactEmail } = await import('../src/models/ContactEmail.js');
const { signToken } = await import('../src/middleware/auth.js');
const { retryContactEmail } = await import('../src/services/contactEmail.js');

const request = globalThis.fetch;
const report = {
  name: 'Sam Test', email: 'Sam@example.com', subject: 'Report a problem',
  message: 'My results page is blank after submitting a quiz.',
};
let server, calls, provider;
before(async () => {
  await connectDatabase();
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  globalThis.fetch = async (url, options) => {
    calls.push({ url, headers: options.headers, payload: JSON.parse(options.body) });
    return provider();
  };
});
beforeEach(() => {
  calls = [];
  provider = () => Response.json({ id: 'provider-123' });
  env.resendApiKey = 'mock-only';
});
after(async () => {
  globalThis.fetch = request;
  await new Promise(resolve => server.close(resolve));
  await disconnectDatabase();
});

async function submit(data = {}, token) {
  const res = await request('http://127.0.0.1:' + server.address().port + '/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify({ ...report, ...data }),
  });
  return { status: res.status, data: await res.json() };
}

for (const role of ['student', 'teacher', 'visitor']) {
  test(role + ' report is saved and addressed only to support', async () => {
    const user = role === 'visitor' ? null : await User.create({
      email: role + '@example.org', name: 'Test User', role, passwordHash: 'test-only',
    });
    const { status, data } = await submit({ role: 'admin', to: 'other@example.org' }, user && signToken(user));
    assert.equal(status, 201);
    assert.equal(data.emailStatus, 'accepted');
    const saved = await ContactMessage.findByPk(data.id);
    assert.equal(saved.userId, user?.id ?? null);
    assert.equal(saved.message, report.message);
    assert.equal(saved.subject, report.subject);
    assert.equal(calls.length, 1);
    const { url, payload, headers } = calls[0];
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(headers.Authorization, 'Bearer mock-only');
    assert.deepEqual(payload.to, ['support@example.org']);
    assert.equal(payload.from, 'EDUNEX <notify@example.org>');
    assert.equal(payload.reply_to, 'sam@example.com');
    assert.ok(payload.subject.includes(data.id.slice(0, 8).toUpperCase()));
    assert.ok(payload.text.includes('Role: ' + role));
    assert.ok(payload.text.includes(report.message));
    assert.equal((await ContactEmail.findByPk(data.id)).providerId, 'provider-123');
    assert.ok(!JSON.stringify(data).includes('mock-only'));
  });
}
test('missing configuration saves the report without claiming email was sent', async () => {
  env.resendApiKey = '';
  const { data } = await submit();
  assert.equal(data.emailStatus, 'disabled');
  assert.ok(await ContactMessage.findByPk(data.id));
  assert.equal(await ContactEmail.findByPk(data.id), null);
  assert.equal(calls.length, 0);
});
test('provider failure preserves the report and a retry uses the same delivery key', async () => {
  provider = () => Response.json({ error: 'unavailable' }, { status: 503 });
  const { status, data } = await submit();
  assert.equal(status, 201);
  assert.equal(data.emailStatus, 'queued');
  assert.ok(await ContactMessage.findByPk(data.id));
  const job = await ContactEmail.findByPk(data.id);
  assert.ok(job.nextAttempt > new Date());
  await job.update({ nextAttempt: new Date(0) });
  provider = () => Response.json({ id: 'retry-ok' });
  await retryContactEmail();
  await retryContactEmail();
  assert.equal(calls.length, 2);
  assert.equal(calls[0].headers['Idempotency-Key'], 'edunex-contact/' + data.id);
  assert.equal(calls[0].headers['Idempotency-Key'], calls[1].headers['Idempotency-Key']);
  assert.deepEqual(calls[0].payload, calls[1].payload);
  await job.reload();
  assert.equal(job.providerId, 'retry-ok');
  assert.equal(job.nextAttempt, null);
});
test('network error queues a retry without exposing sensitive errors', async () => {
  provider = () => { throw new Error('private error'); };
  const { data } = await submit();
  assert.equal(data.emailStatus, 'queued');
  assert.ok(!JSON.stringify(data).includes('private error'));
});
test('invalid email, header injection, wrong subject and short reports are rejected', async () => {
  const initial = await ContactMessage.count();
  for (const invalid of [{ email: 'abc' }, { email: 'a@b.co,c@d.co' }, { email: 'a@b.co\r\nBcc:x@y.co' },
    { subject: 'unsupported' }, { name: 'Test\nName' }, { message: 'short' }, { message: 'x'.repeat(1001) }]) {
    assert.equal((await submit(invalid)).status, 400);
  }
  assert.equal(await ContactMessage.count(), initial);
  assert.equal(calls.length, 0);
});
test('rate limit protects support from repeated submissions', async () => {
  const burst = { email: 'burst@example.org' };
  for (let i = 0; i < 5; i++) assert.equal((await submit(burst)).status, 201);
  assert.equal((await submit(burst)).status, 429);
  assert.equal(calls.length, 5);
});
