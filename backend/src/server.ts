import http from 'http';
import app from './app';
import { connectDB } from './config/db';
import { initSocketIO } from './sockets/socketManager';
import { env } from './config/environment';
import { User } from './models/User';
import { seedDatabase } from './utils/seed';

const server = http.createServer(app);

// Initialize real-time Socket.IO
initSocketIO(server);

// Start Server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Auto-seed if database has no users (e.g. initial cloud deploy on Render)
    try {
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('[Auto-Seed] Empty database detected. Seeding initial departments, users and demo orders...');
        await seedDatabase(false);
      }
    } catch (seedErr: any) {
      console.warn(`[Auto-Seed Warning] Could not check or run auto-seed: ${seedErr.message}`);
    }

    server.listen(env.PORT, '0.0.0.0', () => {
      console.log(`=======================================================`);
      console.log(`[GOV PLATFORM BACKEND] Server running on port ${env.PORT}`);
      console.log(`[ENVIRONMENT] ${env.NODE_ENV}`);
      console.log(`[HEALTH CHECK] http://localhost:${env.PORT}/api/health`);
      console.log(`=======================================================`);
    });
  } catch (error: any) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

export { server };
