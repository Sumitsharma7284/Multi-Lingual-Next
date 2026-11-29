import mongoose from 'mongoose';
import dns from 'dns';
import { env } from './environment';

// Configure reliable DNS servers for MongoDB Atlas SRV record resolution
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch {}

export const connectDB = async (): Promise<typeof mongoose> => {
  try {
    const isAtlas = env.MONGODB_URI.includes('mongodb+srv://') || env.MONGODB_URI.includes('.mongodb.net');
    console.log(`[Database] Connecting to ${isAtlas ? 'MongoDB Atlas Cloud' : 'Local MongoDB'}...`);

    const conn = await mongoose.connect(env.MONGODB_URI, {
      autoIndex: true,
      serverSelectionTimeoutMS: 15000, // 15 seconds for cloud Atlas initial connection
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 2
    });

    console.log(`[Database] MongoDB Connected successfully: ${conn.connection.host} (${conn.connection.name})`);

    mongoose.connection.on('error', (err) => {
      console.error(`[Database Error] Connection runtime error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[Database Warning] MongoDB disconnected. Mongoose will attempt reconnection...');
    });

    return conn;
  } catch (error: any) {
    console.error(`[Database Error] MongoDB connection failed: ${error.message}`);
    console.warn(`[Database Warning] Please ensure MongoDB service or Atlas URI is valid in MONGODB_URI`);
    throw error;
  }
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
  console.log('[Database] MongoDB Disconnected');
};
