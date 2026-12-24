import mongoose from 'mongoose';
import { Patient } from './models/Patient.js';

export async function connectDatabase(
  uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/uelcare',
) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Patient.init();
  return mongoose.connection;
}

export function disconnectDatabase() {
  return mongoose.disconnect();
}
