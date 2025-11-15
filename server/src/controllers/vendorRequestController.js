import dayjs from 'dayjs';
import { VendorRequest } from '../models/VendorRequest.js';
import { Event } from '../models/Event.js';
import { User } from '../models/User.js';
import { sendMail } from '../services/mailer.js';

const BLOCKED_CELLS = (process.env.PLATFORM_BLOCKED_CELLS || '')
  .split(',').map(s => s.trim()).filter(Boolean);

function windowFor(startAt, durationWeeks) {
  const start = dayjs(startAt);
  const end = start.add(durationWeeks, 'week');
  return { start: start.toDate(), end: end.toDate() };
}

async function overlapsAccepted(cellIds, startAt, durationWeeks) {
  const { start, end } = windowFor(startAt, durationWeeks);
  const evs = await Event.find({
    type: 'platform',
    locationCells: { $in: cellIds },
    startAt: { $lt: end },
    endAt: { $gt: start },
  }).select('_id');
  return evs.length > 0;
}

// vendor can't overlap their own accepted booth
async function vendorHasOverlappingPlatform(vendorId, startAt, durationWeeks) {
  const { start, end } = windowFor(startAt, durationWeeks);
  const acceptedReqs = await VendorRequest.find({
    kind: 'platform', vendor: vendorId, status: 'accepted',
  }).select('_id');
  if (!acceptedReqs.length) return false;
  const acceptedEvents = await Event.find({
    type: 'platform',
    vendorRequestRef: { $in: acceptedReqs.map(r => r._id) },
    startAt: { $lt: end },
    endAt: { $gt: start },
  }).select('_id');
  return acceptedEvents.length > 0;
}

/* -------------------- Bazaar -------------------- */
export async function createBazaarRequest(req, res, next) {
  try {
    // NEW: always try to use signed-in vendor’s company name
    let companyName = req.user?.companyName || "";
    if (!companyName) {
      const me = await User.findById(req.user.id).select('companyName').lean();
      companyName = me?.companyName || "";
    }

    const { bazaarEvent, people, boothSize } = req.body;

    if (!companyName) throw new Error('companyName required');
    if (!bazaarEvent) throw new Error('bazaarEvent required');

    const active = await VendorRequest.findOne({
      kind: 'bazaar', vendor: req.user.id, bazaarEvent,
      status: { $in: ['pending', 'accepted'] },
    });
    if (active) throw new Error('You already have an active request for this bazaar');

    const attendees = Array.isArray(people) ? people.filter(p => p?.email).slice(0, 5) : [];
    if (attendees.length < 1) throw new Error('At least one attendee is required');
    if (!['2x2', '4x4'].includes(boothSize)) throw new Error('Invalid boothSize (2x2 | 4x4)');

    const vr = await VendorRequest.create({
      kind: 'bazaar',
      vendor: req.user.id,
      companyName,
      bazaarEvent,
      boothSize,
      people: attendees,
    });

    res.status(201).json(vr);
  } catch (e) { next(e); }
}

/* -------------------- Platform -------------------- */
export async function createPlatformRequest(req, res, next) {
  try {
    // NEW: always try to use signed-in vendor’s company name
    let companyName = req.user?.companyName || "";
    if (!companyName) {
      const me = await User.findById(req.user.id).select('companyName').lean();
      companyName = me?.companyName || "";
    }

    const { locationCells = [], durationWeeks, startAt, boothSize, people } = req.body;

    if (!companyName) throw new Error('companyName required');

    if (!['2x2', '4x4'].includes(boothSize)) throw new Error('Invalid boothSize (2x2 | 4x4)');
    if (!Array.isArray(locationCells) || locationCells.length === 0) throw new Error('Select grid cells');
    if (locationCells.some(c => BLOCKED_CELLS.includes(c))) throw new Error('Chosen cells include blocked area');
    if (![1, 2, 3, 4].includes(Number(durationWeeks))) throw new Error('durationWeeks must be 1-4');
    if (!startAt) throw new Error('startAt required');

    if (await vendorHasOverlappingPlatform(req.user.id, startAt, durationWeeks))
      throw new Error('You already have an active platform booth during this time');

    if (await overlapsAccepted(locationCells, startAt, durationWeeks))
      throw new Error('Overlaps with accepted platform booths');

    const attendees = Array.isArray(people) ? people.filter(p => p?.email).slice(0, 5) : [];
    if (attendees.length < 1) throw new Error('At least one attendee is required');

    const vr = await VendorRequest.create({
      kind: 'platform',
      vendor: req.user.id,
      companyName,
      locationCells,
      durationWeeks,
      startAt,
      boothSize,
      people: attendees,
    });
    res.status(201).json(vr);
  } catch (e) { next(e); }
}

// Admin/EO decide, respondToSuggestion, platformOccupancy, listAllVendorRequests remain unchanged…
export async function decideVendorRequest(req, res, next) {
  try {
    const { id } = req.params;
    const { action, note, suggestStartAt, suggestDurationWeeks } = req.body;
    const vr = await VendorRequest.findById(id).populate('bazaarEvent').populate('vendor');
    if (!vr) return res.status(404).json({ message: 'Not found' });

    if (action === 'suggest') {
      vr.lastSuggestedStartAt = suggestStartAt || null;
      vr.lastSuggestedDurationWeeks = suggestDurationWeeks || null;
      vr.vendorSuggestionResponse = null;
      await vr.save();

      if (vr.vendor?.email) {
        await sendMail(
          vr.vendor.email,
          'Platform window suggestion',
          `<p>Suggested window for <b>${vr.companyName}</b>: <b>${suggestStartAt || 'TBD'}</b> for <b>${suggestDurationWeeks || '?'}</b> week(s).</p>`
        );
      }
      return res.json(vr);
    }

    if (vr.status !== 'pending' && action !== 'suggest') return res.json(vr);

    if (action === 'reject') {
      vr.status = 'rejected';
      vr.decidedBy = req.user.id;
      vr.decisionAt = new Date();
      vr.decisionNote = note || 'Rejected';
      await vr.save();

      if (vr.vendor?.email) {
        await sendMail(vr.vendor.email, `Vendor request rejected`,
          `<p>Your ${vr.kind} request for <b>${vr.companyName}</b> was rejected.</p><p>Reason: ${vr.decisionNote}</p>`);
      }
      return res.json(vr);
    }

    if (action === 'accept') {
      if (vr.kind === 'platform') {
        const finalStart = vr.lastSuggestedStartAt || vr.startAt;
        const finalWeeks = vr.lastSuggestedDurationWeeks || vr.durationWeeks;

        if (await vendorHasOverlappingPlatform(vr.vendor, finalStart, finalWeeks))
          throw new Error('Vendor has another platform booth during that time');
        if (await overlapsAccepted(vr.locationCells, finalStart, finalWeeks))
          throw new Error('Overlaps with accepted platform booths');

        const start = dayjs(finalStart).toDate();
        const end = dayjs(finalStart).add(finalWeeks, 'week').toDate();

        await Event.create({
          type: 'platform',
          title: `Platform Booth — ${vr.companyName}`,
          startAt: start,
          endAt: end,
          location: 'Platform',
          creator: req.user.id,
          vendorRequestRef: vr._id,
          locationCells: vr.locationCells,
          boothSize: vr.boothSize,
          description: `Booth for ${vr.companyName}`,
        });
      }

      vr.status = 'accepted';
      vr.decidedBy = req.user.id;
      vr.decisionAt = new Date();
      vr.decisionNote = note || 'Accepted';
      await vr.save();

      if (vr.vendor?.email) {
        await sendMail(vr.vendor.email, `Vendor request accepted`,
          `<p>Your ${vr.kind} request for <b>${vr.companyName}</b> has been accepted.</p>`);
      }
      return res.json(vr);
    }

    throw new Error('Invalid action');
  } catch (e) { next(e); }
}

export async function respondToSuggestion(req, res, next) {
  try {
    const { id } = req.params;
    const { action } = req.body || {};
    const vr = await VendorRequest.findById(id);
    if (!vr) return res.status(404).json({ message: 'Not found' });
    if (String(vr.vendor) !== String(req.user.id)) throw new Error('Not your request');
    if (!vr.lastSuggestedStartAt || !vr.lastSuggestedDurationWeeks) throw new Error('No suggestion to respond to');

    if (action === 'accept') vr.vendorSuggestionResponse = 'accepted';
    else if (action === 'reject') vr.vendorSuggestionResponse = 'rejected';
    else throw new Error('Invalid action');

    await vr.save();
    res.json({ ok: true, status: vr.vendorSuggestionResponse });
  } catch (e) { next(e); }
}

export async function platformOccupancy(req, res, next) {
  try {
    const from = req.query.from ? new Date(`${req.query.from}T00:00:00`) : new Date();
    const to = req.query.to ? new Date(`${req.query.to}T23:59:59`) : dayjs().add(6, 'month').toDate();
    const evs = await Event.find({
      type: 'platform',
      startAt: { $lt: to },
      endAt: { $gt: from },
    }).select('startAt endAt locationCells');

    const map = {};
    evs.forEach(e => {
      (e.locationCells || []).forEach(c => {
        map[c] = map[c] || [];
        map[c].push({ start: e.startAt, end: e.endAt });
      });
    });

    BLOCKED_CELLS.forEach(c => {
      map[c] = map[c] || [];
      map[c].push({ start: new Date('1970-01-01'), end: new Date('2999-01-01') });
    });

    res.json(map);
  } catch (e) { next(e); }
}

export async function listAllVendorRequests(req, res, next) {
  try {
    const reqs = await VendorRequest.find({})
      .populate('vendor', 'email companyName name')
      .populate('bazaarEvent', 'title startAt endAt registrationDeadline')
      .sort({ createdAt: -1 })
      .lean();

    const shaped = reqs.map(r => ({
      id: String(r._id),
      kind: r.kind,
      status: r.status,
      companyName: r.companyName,
      vendor: r.vendor ? { id: String(r.vendor._id), email: r.vendor.email, companyName: r.vendor.companyName || r.companyName } : null,
      bazaar: r.kind === 'bazaar' && r.bazaarEvent ? {
        id: String(r.bazaarEvent._id),
        title: r.bazaarEvent.title,
        startAt: r.bazaarEvent.startAt,
        endAt: r.bazaarEvent.endAt,
        registrationDeadline: r.bazaarEvent.registrationDeadline,
      } : null,
      platform: r.kind === 'platform' ? {
        locationCells: r.locationCells || [],
        durationWeeks: r.durationWeeks || null,
        startAt: r.startAt || null,
        lastSuggestedStartAt: r.lastSuggestedStartAt || null,
        lastSuggestedDurationWeeks: r.lastSuggestedDurationWeeks || null,
        vendorSuggestionResponse: r.vendorSuggestionResponse || null,
        boothSize: r.boothSize || null,
      } : null,
      attendeesCount: Array.isArray(r.people) ? r.people.length : 0,
      decisionNote: r.decisionNote || null,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));

    res.json({
      pending: shaped.filter(x => x.status === 'pending'),
      accepted: shaped.filter(x => x.status === 'accepted'),
      rejected: shaped.filter(x => x.status === 'rejected'),
      all: shaped,
    });
  } catch (e) { next(e); }
}
