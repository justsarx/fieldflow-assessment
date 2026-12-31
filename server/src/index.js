import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const port = Number(process.env.PORT) || 4000;
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fieldflow';
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  app.listen(port, () => console.log(`Fieldflow API listening on http://localhost:${port}`));
} catch (error) {
  console.error(`MongoDB connection failed: ${error.message}`);
  process.exit(1);
}
