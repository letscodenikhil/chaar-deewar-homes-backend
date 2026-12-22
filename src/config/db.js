import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    console.error('\n[MongoDB Atlas] Missing or placeholder MONGODB_URI in server/.env');
    console.error('Copy server/.env.example to server/.env and add your Atlas connection string.');
    console.error('Example: mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/nikhil_estates?retryWrites=true&w=majority\n');
    throw new Error('MONGODB_URI is not configured with a valid MongoDB Atlas connection string.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    const { host, name } = mongoose.connection;
    console.log(`[MongoDB Atlas] Connected to database "${name}" on ${host}`);
  });

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB Atlas] Connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB Atlas] Disconnected');
  });

  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}
