import { Router } from 'express';
import mongoose from 'mongoose';
import Request from '../models/Request.js';
import { validateRequest } from '../validation.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      if (!['Open', 'In progress', 'Blocked', 'Done'].includes(req.query.status)) return res.status(400).json({ message: 'Choose a valid status.' });
      filter.status = req.query.status;
    }
    if (req.query.priority) {
      if (!['Low', 'Medium', 'High'].includes(req.query.priority)) return res.status(400).json({ message: 'Choose a valid priority.' });
      filter.priority = req.query.priority;
    }
    if (req.query.q) {
      if (typeof req.query.q !== 'string' || req.query.q.length > 80) return res.status(400).json({ message: 'Search must be 80 characters or fewer.' });
      const term = req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { owner: { $regex: term, $options: 'i' } }
      ];
    }
    res.json(await Request.find(filter).sort({ createdAt: -1 }).limit(100));
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { errors, value } = validateRequest(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please check the highlighted fields.', errors });
    res.status(201).json(await Request.create(value));
  } catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid request ID.' });
    const { errors, value } = validateRequest(req.body, { partial: true });
    if (!Object.keys(value).length) errors.body = 'Provide at least one field to update.';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please check the highlighted fields.', errors });
    const item = await Request.findByIdAndUpdate(req.params.id, value, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Request not found.' });
    res.json(item);
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid request ID.' });
    const item = await Request.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Request not found.' });
    res.status(204).end();
  } catch (error) { next(error); }
});

export default router;
