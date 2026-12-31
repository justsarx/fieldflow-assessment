import mongoose from 'mongoose';
import { PRIORITIES, STATUSES } from '../validation.js';

const requestSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 90 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  status: { type: String, enum: STATUSES, default: 'Open' },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  owner: { type: String, trim: true, maxlength: 40, default: '' },
  dueDate: { type: Date, default: null }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Request', requestSchema);
