import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connects to MongoDB using MONGODB_URI, or an in-memory MongoDB instance
 * when USE_IN_MEMORY_DB=true (for local demos/tests without a local mongod).
 */
export async function connectDB() {
  let uri = env.mongodbUri;

  if (env.useInMemoryDb) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('[DB] Using in-memory MongoDB instance');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`[DB] Connected to MongoDB (${env.useInMemoryDb ? 'in-memory' : 'configured URI'})`);
}

/**
 * Gracefully closes the MongoDB connection and stops any in-memory server.
 */
export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
