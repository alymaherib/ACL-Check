import dayjs from 'dayjs';
import { Event } from '../models/Event.js';
import { VendorRequest } from '../models/VendorRequest.js';
import { WorkshopRequest } from '../models/WorkshopRequest.js';
import { Registration } from '../models/Registration.js';
import { sendMail } from '../services/mailer.js';

export async function createEvent(req, res, next) {
  try {
    const {
      type, title, startAt, endAt, location, description, capacity, registrationDeadline,
      fullAgenda, faculty, professors, website, requiredBudget, fundingSource, extraResources, price
    } = req.body;

    if (!['trip', 'bazaar', 'conference'].includes(type)) throw new Error('Invalid event type');

    const ev = await Event.create({
      type, title, startAt, endAt, location, description, capacity, registrationDeadline,
      fullAgenda, faculty, professors, website, requiredBudget, fundingSource, extraResources,
      creator: req.user.id,
    });

    if (type === 'trip' && price != null) {
      ev.description = `${description || ''}\nPrice: ${price}`;
      await ev.save();
    }

    res.status(201).json(ev);
  } catch (e) { next(e); }
}

export async function editEvent(req, res, next) {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: 'Not found' });
    if (new Date(ev.startAt) <= new Date()) throw new Error('Only upcoming events can be edited');

    const before = ev.toObject();
    const allowed = [
      'title','startAt','endAt','location','description','capacity','registrationDeadline',
      'fullAgenda','faculty','professors','website','requiredBudget','fundingSource','extraResources'
    ];
    for (const k of allowed) if (k in req.body) ev[k] = req.body[k];
    await ev.save();

    if (ev.type === 'trip') {
      const regs = await Registration.find({ event: ev._id }).populate('user');
      for (const r of regs) {
        await sendMail(r.user.email, 'Trip updated',
          `<p>Your trip "<b>${ev.title}</b>" has updated details. Please check the new schedule.</p>`);
      }
    }

    if (ev.type === 'bazaar') {
      if (String(before.startAt) !== String(ev.startAt) || String(before.endAt) !== String(ev.endAt)) {
        const accepted = await VendorRequest.find({ kind: 'bazaar', bazaarEvent: ev._id, status: 'accepted' }).populate('vendor');
        for (const vr of accepted) {
          vr.status = 'rejected';
          vr.decisionNote = 'Dates changed—please re-apply';
          await vr.save();
          await sendMail(vr.vendor.email, 'Bazaar dates changed',
            `<p>Dates changed for "<b>${ev.title}</b>". Please re-apply.</p>`);
        }
      }
    }

    res.json(ev);
  } catch (e) { next(e); }
}

export async function deleteEventEO(req, res, next) {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: 'Not found' });
    if (ev.type === 'trip' || ev.type === 'workshop') {
      const count = await Registration.countDocuments({ event: ev._id });
      if (count > 0) throw new Error('Cannot delete event with registrations');
    }
    await cascadeDeleteEvent(ev, { notify: true });
    res.json({ ok: true });
  } catch (e) { next(e); }
}

export async function decideWorkshop(req, res, next) {
  try {
    const wr = await WorkshopRequest.findById(req.params.id).populate('createdBy');
    if (!wr) return res.status(404).json({ message: 'Not found' });

    const { action, note } = req.body;
    if (action === 'suggest') {
      await sendMail(
        wr.createdBy.email,
        'Workshop edit suggestions',
        `<p>Suggested edits for "<b>${wr.title}</b>": ${note || 'Please update your workshop details.'}</p>`
      );
      return res.json({ ok: true });
    }
    if (action === 'reject') {
      wr.status = 'rejected'; wr.statusNote = note; await wr.save();
      return res.json(wr);
    }
    if (action === 'accept') {
      wr.status = 'accepted'; wr.statusNote = note; await wr.save();
      const ev = await Event.create({
        type: 'workshop',
        creator: wr.createdBy._id,
        title: wr.title,
        location: wr.location,
        description: wr.shortDescription,
        fullAgenda: wr.fullAgenda,
        faculty: wr.faculty,
        professors: wr.professors,
        requiredBudget: wr.requiredBudget,
        fundingSource: wr.fundingSource,
        extraResources: wr.extraResources,
        capacity: wr.capacity,
        startAt: wr.startAt,
        endAt: wr.endAt,
        registrationDeadline: wr.registrationDeadline,
      });
      return res.json({ ok: true, eventId: ev._id });
    }
    throw new Error('Invalid action');
  } catch (e) { next(e); }
}

/** EO/Admin helper used by Admin controller too */
export async function cascadeDeleteEvent(ev, { notify }) {
  if (ev.type === 'workshop') {
    const regs = await Registration.find({ event: ev._id }).populate('user');
    await Registration.deleteMany({ event: ev._id });
    if (notify) for (const r of regs) await sendMail(r.user.email, 'Workshop deleted', `<p>Workshop "<b>${ev.title}</b>" was deleted.</p>`);
  }
  if (ev.type === 'trip') {
    const regs = await Registration.find({ event: ev._id }).populate('user');
    await Registration.deleteMany({ event: ev._id });
    if (notify) for (const r of regs) await sendMail(r.user.email, 'Trip deleted', `<p>Trip "<b>${ev.title}</b>" was deleted.</p>`);
  }
  if (ev.type === 'bazaar') {
    const reqs = await VendorRequest.find({ kind: 'bazaar', bazaarEvent: ev._id }).populate('vendor');
    await VendorRequest.deleteMany({ kind: 'bazaar', bazaarEvent: ev._id });
    if (notify) for (const vr of reqs) await sendMail(vr.vendor.email, 'Bazaar deleted', `<p>Bazaar "<b>${ev.title}</b>" was deleted.</p>`);
  }
  if (ev.type === 'platform') {
    const req = await VendorRequest.findOne({ kind: 'platform', _id: ev.vendorRequestRef }).populate('vendor');
    if (req) {
      await VendorRequest.deleteOne({ _id: req._id });
      if (notify && req.vendor) await sendMail(req.vendor.email, 'Platform booth deleted', `<p>Your platform booth was deleted.</p>`);
    }
  }
  await ev.deleteOne();
}

/* NEW: EO — list full workshop queue */
export async function listWorkshopQueue(_req, res, next) {
  try {
    const items = await WorkshopRequest.find({})
      .populate('createdBy', 'email firstName lastName role')
      .sort({ createdAt: -1 })
      .lean();

    const shaped = items.map(w => ({
      id: String(w._id),
      title: w.title,
      location: w.location,
      startAt: w.startAt,
      endAt: w.endAt,
      registrationDeadline: w.registrationDeadline,
      faculty: w.faculty,
      professors: w.professors || [],
      status: w.status,
      statusNote: w.statusNote || null,
      createdBy: w.createdBy
        ? { id: String(w.createdBy._id), email: w.createdBy.email, firstName: w.createdBy.firstName, lastName: w.createdBy.lastName }
        : null,
      createdAt: w.createdAt,
    }));

    res.json({
      pending: shaped.filter(x => x.status === 'pending'),
      accepted: shaped.filter(x => x.status === 'accepted'),
      rejected: shaped.filter(x => x.status === 'rejected'),
      all: shaped,
    });
  } catch (e) { next(e); }
}
