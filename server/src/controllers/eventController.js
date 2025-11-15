import { Event } from '../models/Event.js';
import { VendorRequest } from '../models/VendorRequest.js';
import { User, Roles } from '../models/User.js';

export async function listEvents(req, res, next) {
  try {
    const role = req.user?.role;
    const now = new Date();
    const base = {};
    if (![Roles.EVENT_OFFICE, Roles.ADMIN].includes(role)) base.startAt = { $gt: now };
    const events = await Event.find(base).sort({ startAt: 1 }).lean();
    res.json(events);
  } catch (e) { next(e); }
}

export async function getEvent(req, res, next) {
  try {
    const event = await Event.findById(req.params.id)
      .populate('creator', 'firstName lastName email role')
      .lean();
    if (!event) return res.status(404).json({ message: 'Not found' });

    // accepted vendors for bazaar
    let acceptedVendors = [];
    if (event.type === 'bazaar') {
      const reqs = await VendorRequest.find({
        kind: 'bazaar',
        bazaarEvent: event._id,
        status: 'accepted',
      })
        .select('companyName vendor')
        .populate('vendor', 'email companyName name')
        .lean();
      acceptedVendors = reqs.map(r => ({
        companyName: r.companyName || r.vendor?.companyName || '',
        vendorId: r.vendor?._id || null,
        vendorEmail: r.vendor?.email || null,
      }));
    }

    res.json({ ...event, acceptedVendors });
  } catch (e) { next(e); }
}

export async function searchEvents(req, res, next) {
  try {
    const { q = '', type, prof } = req.query;
    const rx = s => new RegExp(String(s).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const where = {};
    if (type) {
      const types = String(type).split(',').map(s => s.trim()).filter(Boolean);
      if (types.length) where.type = { $in: types };
    }

    const or = [];
    if (q) {
      const r = rx(q);
      or.push({ title: r }, { location: r }, { description: r }, { faculty: r }, { professors: r });
    }

    if (prof) {
      const pr = rx(prof);
      or.push({ professors: pr }, { faculty: pr });

      const profUsers = await User.find({ role: Roles.PROFESSOR, lastName: pr }).select('_id').lean();
      if (profUsers.length) {
        const profIds = profUsers.map(u => u._id);
        or.push({ type: 'workshop', creator: { $in: profIds } });
      }
    }

    if (or.length) where.$or = or;

    const items = await Event.find(where).sort({ startAt: 1 }).lean();
    res.json(items);
  } catch (e) { next(e); }
}

export async function getEventById(id) {
  return Event.findById(id).lean();
}
