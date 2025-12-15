// Global setup for Jest - configures in-memory MongoDB for tests
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

// This runs once before all tests
export default async function globalSetup() {
  // Create in-memory MongoDB instance
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  
  // Set URI for tests - will be picked up by db.js
  process.env.TEST_MONGODB_URI = uri;
  
  // Store the server instance globally for teardown
  global.__MONGOSERVER__ = mongoServer;
  
  console.log('Test MongoDB started:', uri);
}
