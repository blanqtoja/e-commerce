// Global teardown for Jest
export default async function globalTeardown() {
  // Stop in-memory MongoDB server
  const mongoServer = global.__MONGOSERVER__;
  if (mongoServer) {
    await mongoServer.stop();
    console.log('Test MongoDB stopped');
  }
}
