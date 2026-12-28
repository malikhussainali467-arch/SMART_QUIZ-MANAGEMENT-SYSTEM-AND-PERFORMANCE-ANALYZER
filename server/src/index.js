// Entry point: connect database -> seed demo data (first run only) -> start HTTP & Socket.IO server.
import http from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { seedDemoData } from './seed/seedData.js';
import { initSocket } from './socket/index.js';
import { startEmailRetries } from './services/contactEmail.js';

let emailTimer;
async function main() {
  console.log('Starting EDUNEX...');
  await connectDatabase();
  if (env.seedDemo) await seedDemoData();

  emailTimer = startEmailRetries();
  const server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    console.log(`\n  EDUNEX is ready ->  http://localhost:${env.port}\n`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n[ERROR] Port ${env.port} is already in use by another running process.`);
      console.error(`Please stop the existing process or change PORT in your .env file.\n`);
    } else {
      console.error('Server error:', err.message);
    }
    process.exit(1);
  });
}

async function shutdown() {
  clearInterval(emailTimer);
  await disconnectDatabase();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

main().catch((error) => {
  console.error('Could not start:', error.message);
  process.exit(1);
});
