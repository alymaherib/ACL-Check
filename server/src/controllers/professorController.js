import { WorkshopRequest } from '../models/WorkshopRequest.js';

export async function listWorkshopRequests(_req, res, next) {
  try {
    const items = await WorkshopRequest.find({})
      .populate('professor', 'name email role')
      .sort({ createdAt: -1 })
      .lean();
    res.json(items);
  } catch (err) { next(err); }
}
