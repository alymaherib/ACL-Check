import dayjs from 'dayjs';
import { GymSession } from '../models/GymSession.js';
import { Roles } from '../models/User.js';

export async function createSession(req, res, next) {
  try {
    const { type, date, durationMinutes, maxParticipants } = req.body;
    if (dayjs(date).isBefore(dayjs())) throw new Error('Cannot create sessions in the past');
    const s = await GymSession.create({ type, date, durationMinutes, maxParticipants, createdBy: req.user.id });
    res.status(201).json(s);
  } catch (e) { next(e); }
}

export async function updateSession(req, res, next) {
  try {
    const s = await GymSession.findById(req.params.id);
    if (!s) return res.status(404).json({ message: 'Not found' });
    if (dayjs(s.date).isBefore(dayjs())) throw new Error('Cannot edit a started session');

    const { date, durationMinutes } = req.body;
    if (date && dayjs(date).isBefore(dayjs())) throw new Error('New date cannot be past');
    if (date) s.date = date;
    if (durationMinutes) s.durationMinutes = durationMinutes;
    await s.save();
    res.json(s);
  } catch (e) { next(e); }
}

export async function deleteSession(req, res, next) {
  try {
    const s = await GymSession.findById(req.params.id);
    if (!s) return res.status(404).json({ message: 'Not found' });
    if (dayjs(s.date).isBefore(dayjs())) throw new Error('Cannot delete a started session');
    await s.deleteOne();
    res.json({ ok: true });
  } catch (e) { next(e); }
}

export async function listSessions(req, res, next) {
  try {
    const { month, day } = req.query; // month: YYYY-MM, day: YYYY-MM-DD
    const q = {};
    if (month) {
      const start = dayjs(`${month}-01T00:00:00`);
      const end = start.add(1, 'month');
      q.date = { $gte: start.toDate(), $lt: end.toDate() };
    }
    if (day) {
      const start = dayjs(`${day}T00:00:00`);
      const end = start.add(1, 'day');
      q.date = { $gte: start.toDate(), $lt: end.toDate() };
    }
    const items = await GymSession.find(q).sort({ date: 1 }).lean();
    res.json(items);
  } catch (e) { next(e); }
}
