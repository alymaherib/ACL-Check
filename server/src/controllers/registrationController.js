import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';

const ACADEMIC = new Set(['student', 'staff', 'ta', 'professor']);

export async function createReg(req, res, next) {
  try {
    const userId = req.user?.id;
    const role = String(req.user?.role || '').toLowerCase();
    if (!userId || !ACADEMIC.has(role)) throw new Error('Not allowed');

    const { eventId, idNumber } = req.body;
    const ev = await Event.findById(eventId);
    if (!ev) throw new Error('Event not found');
    if (!['workshop', 'trip'].includes(ev.type))
      throw new Error('Registration not allowed for this event');

    if (role === 'professor' && ev.type === 'workshop' && String(ev.creator) === String(userId)) {
      throw new Error('You cannot register for your own workshop');
    }

    const now = new Date();
    if (ev.registrationDeadline && now > ev.registrationDeadline) throw new Error('Registration deadline passed');
    if (now >= ev.startAt) throw new Error('Event already started');

    if (ev.capacity) {
      const count = await Registration.countDocuments({ event: ev._id });
      if (count >= ev.capacity) throw new Error('Event is full');
    }

    const exists = await Registration.findOne({ event: ev._id, user: userId });
    if (exists) return res.json({ ok: true, message: 'Already registered' });

    const reg = await Registration.create({
      event: ev._id,
      user: userId,
      name: req.user.firstName || req.user.lastName ? `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() : req.user.email,
      email: req.user.email,
      idNumber: idNumber || '',
    });

    res.status(201).json({ ok: true, id: reg._id });
  } catch (e) { next(e); }
}

export async function deleteReg(req, res, next) {
  try {
    const userId = req.user?.id;
    const reg = await Registration.findById(req.params.id).populate('event');
    if (!reg) return res.status(404).json({ message: 'Not found' });
    if (String(reg.user) !== String(userId)) throw new Error('Not yours');
    if (new Date() >= reg.event.startAt) throw new Error('Event started');
    await reg.deleteOne();
    res.json({ ok: true });
  } catch (e) { next(e); }
}

export async function myRegistrations(req, res, next) {
  try {
    const uid = req.user?.id;
    const regs = await Registration.find({ user: uid }).populate('event').lean();

    const now = new Date();
    const upcoming = [];
    const past = [];
    regs.forEach(r => {
      if (r.event?.endAt && r.event.endAt < now) past.push(r);
      else upcoming.push(r);
    });
    res.json({ upcoming, past });
  } catch (e) { next(e); }
}
