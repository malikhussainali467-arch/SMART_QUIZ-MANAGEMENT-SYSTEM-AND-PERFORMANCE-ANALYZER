import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { once } from 'node:events';

process.env.DB_STORAGE = ':memory:';
const { default: app } = await import('../src/app.js');
const { connectDatabase, disconnectDatabase } = await import('../src/config/db.js');
const { User } = await import('../src/models/User.js');

let server;
const password = 'TestingOnly!234';
before(async () => {
  await connectDatabase();
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
});
after(async () => {
  await new Promise(resolve => server.close(resolve));
  await disconnectDatabase();
});

async function submit(action, email, role = 'student') {
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/auth/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name: 'Test Account', role, password, confirmPassword: password }),
  });
  return { status: response.status, data: await response.json() };
}

for (const role of ['teacher', 'student']) {
  test(role + ' can sign up and log in with Gmail', async () => {
    const email = 'edunex.test+' + role + '@gmail.com';
    const created = await submit('register', ' ' + email.toUpperCase() + ' ', role);
    assert.equal(created.status, 201);
    assert.equal(created.data.user.email, email);
    assert.equal(created.data.user.role, role);
    const login = await submit('login', email.toUpperCase(), role);
    assert.equal(login.status, 200);
    assert.equal(login.data.user.id, created.data.user.id);
    assert.equal((await submit('register', email, role)).status, 409);
  });

  test(role + ' signup rejects non-Gmail and malformed addresses before saving', async () => {
    const previous = await User.count();
    for (const invalid of ['new@quiz.com', 'new@yahoo.com', 'a@sub.gmail.com',
      'new@gmail.com.example', 'two@@gmail.com', 'sp ace@gmail.com', '@gmail.com',
      'bad..name@gmail.com', ['student@gmail.com'], null]) {
      const result = await submit('register', invalid, role);
      assert.equal(result.status, 400);
      assert.match(result.data.message, /@gmail\.com|Email is required/);
    }
    assert.equal(await User.count(), previous);
  });

  test(role + ' with an existing @quiz.com account can log in', async () => {
    const email = role + '@quiz.com';
    const user = await User.create({ name: 'Demo', role, email, passwordHash: await User.hashPassword(password) });
    const login = await submit('login', email, role);
    assert.equal(login.status, 200);
    assert.equal(login.data.user.id, user.id);
  });
}
