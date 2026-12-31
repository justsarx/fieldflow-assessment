import 'dotenv/config';
import mongoose from 'mongoose';
import Request from './models/Request.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fieldflow';
await mongoose.connect(uri);
try {
  if (await Request.countDocuments()) {
    console.log('Seed skipped: this database already has requests.');
  } else {
    await Request.insertMany([
      { title: 'Review the new onboarding flow', description: 'Share a quick pass on the first five minutes of the product.', owner: 'Maya Chen', priority: 'High', status: 'In progress', dueDate: new Date('2027-01-08') },
      { title: 'Add billing FAQ to the help center', description: 'Cover invoice downloads and common plan questions.', owner: 'Theo Park', priority: 'Medium', status: 'Open', dueDate: new Date('2027-01-12') },
      { title: 'Confirm launch checklist with support', description: 'Waiting on final support coverage for launch day.', owner: 'Aisha Rahman', priority: 'High', status: 'Blocked', dueDate: new Date('2027-01-06') },
      { title: 'Share the December customer notes', description: 'Highlights and recurring themes from customer calls.', owner: 'Leo Martin', priority: 'Low', status: 'Done', dueDate: new Date('2027-01-03') }
    ]);
    console.log('Added four sample requests.');
  }
} finally { await mongoose.disconnect(); }
