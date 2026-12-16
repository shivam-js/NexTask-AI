import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

let server;

async function startServer() {
  try {
    await connectDB();
    server = app.listen(env.port, () => {
      console.log(`[Server] NexTask-AI API running on http://localhost:${env.port} (${env.nodeEnv})`);
      console.log(`[AI] Provider mode: ${env.geminiApiKey ? `Gemini (${env.geminiModel})` : 'Intelligent Mock Fallback'}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[Server] ${signal} received, shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
