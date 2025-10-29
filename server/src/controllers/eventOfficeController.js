import { Event } from "../models/Event.js";
import { GymSession } from "../models/GymSession.js";
import { VendorRequest } from "../models/VendorRequest.js";
import { WorkshopRequest } from "../models/WorkshopRequest.js";
import { Registration } from "../models/Registration.js";
import { sendEmail } from "../services/mailer.js";
import dayjs from "dayjs";

const notStarted = (d) => !d || new Date(d) > new Date();

/* ------------------- Helpers ------------------- */

async function notifyRegistrants(ev, subject, htmlBuilder) {
  const regs = await Registration.find({ event: ev._id })
    .populate("user", "email firstName lastName role")
    .lean();
  for (const r of regs) {
    const to = r.user?.email || r.email;
    if (!to) continue;
    try {
      await sendEmail({ to, subject, html: htmlBuilder(r) });
    } catch {}
  }
}

async function notifyVendorsForBazaar(ev, subject, htmlBuilder) {
  const list = await VendorRequest.find({
    type: "bazaar",
    event: ev._id,
    status: { $in: ["accepted", "pending"] },
  }).lean();
  for (const v of list) {
    const to = v.vendorEmail;
    if (!to) continue;
    try {
      await sendEmail({ to, subject, html: htmlBuilder(v) });
    } catch {}
  }
}

/* ------------------- CREATE ------------------- */

export async function createBazaar(req, res, next) {
  try {
    const { title, startAt, endAt, location, description, registrationDeadline } = req.body || {};
    const ev = await Event.create({
      type: "bazaar",
      title,
      startAt,
      endAt,
      location,
      description,
      registrationDeadline,
      createdBy: req.user.id,
    });
    res.status(201).json({ ok: true, event: ev });
  } catch (e) {
    next(e);
  }
}

export async function createTrip(req, res, next) {
  try {
    const { title, startAt, endAt, location, description, registrationDeadline, capacity, price } = req.body || {};
    const ev = await Event.create({
      type: "trip",
      title,
      startAt,
      endAt,
      location,
      description,
      registrationDeadline,
      capacity,
      price,
      createdBy: req.user.id,
    });
    res.status(201).json({ ok: true, event: ev });
  } catch (e) {
    next(e);
  }
}

export async function createConference(req, res, next) {
  try {
    const {
      title,
      startAt,
      endAt,
      description,
      fullAgenda,
      website,
      requiredBudget,
      fundingSource,
      extraResources,
    } = req.body || {};
    const ev = await Event.create({
      type: "conference",
      title,
      startAt,
      endAt,
      description,
      fullAgenda,
      website,
      requiredBudget,
      fundingSource,
      extraResources,
      createdBy: req.user.id,
    });
    res.status(201).json({ ok: true, event: ev });
  } catch (e) {
    next(e);
  }
}

/* ------------------- PATCH (edit limited fields) ------------------- */

export async function patchBazaar(req, res, next) {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev || ev.type !== "bazaar") return res.status(404).json({ message: "Bazaar not found" });
    if (!notStarted(ev.startAt)) return res.status(400).json({ message: "Bazaar already started" });

    const beforeStart = ev.startAt?.toISOString();
    const beforeEnd = ev.endAt?.toISOString();

    const allowed = ["title", "location", "description", "startAt", "endAt", "registrationDeadline"];
    for (const k of allowed) if (k in req.body) ev[k] = req.body[k];
    await ev.save();

    const dateChanged =
      (beforeStart && ev.startAt?.toISOString() !== beforeStart) ||
      (beforeEnd && ev.endAt?.toISOString() !== beforeEnd);

    if (dateChanged) {
      // NEW BEHAVIOR:
      // - Any ACCEPTED vendor bazaar request becomes REJECTED.
      // - Email vendors to inform date change & that they MUST re-apply.
      const accepted = await VendorRequest.find({ type: "bazaar", event: ev._id, status: "accepted" }).lean();

      if (accepted.length) {
        const ids = accepted.map((r) => r._id);
        await VendorRequest.updateMany({ _id: { $in: ids } }, { $set: { status: "rejected" } });
      }

      await notifyVendorsForBazaar(
        ev,
        `Bazaar schedule changed — re-application needed: ${ev.title}`,
        (_v) => `
          <div style="font-family:system-ui,Segoe UI,Arial">
            <p>Hello vendor,</p>
            <p>The bazaar <b>${ev.title}</b> has changed its dates.</p>
            <p>New schedule: <b>${dayjs(ev.startAt).format("YYYY-MM-DD HH:mm")}</b> → <b>${dayjs(ev.endAt).format(
              "YYYY-MM-DD HH:mm"
            )}</b></p>
            <p><b>Important:</b> Your previous acceptance was voided due to the schedule change, and your request has been set to <b>rejected</b>. You must submit a new application for the updated dates.</p>
            <p>Please re-apply from your vendor dashboard.</p>
          </div>`
      );
    }
    res.json({ ok: true, event: ev });
  } catch (e) {
    next(e);
  }
}

export async function patchTrip(req, res, next) {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev || ev.type !== "trip") return res.status(404).json({ message: "Trip not found" });
    if (!notStarted(ev.startAt)) return res.status(400).json({ message: "Trip already started" });

    const beforeStart = ev.startAt?.toISOString();
    const beforeEnd = ev.endAt?.toISOString();

    const allowed = ["title", "location", "description", "startAt", "endAt", "capacity", "price", "registrationDeadline"];
    for (const k of allowed) if (k in req.body) ev[k] = req.body[k];
    await ev.save();

    const dateChanged =
      (beforeStart && ev.startAt?.toISOString() !== beforeStart) ||
      (beforeEnd && ev.endAt?.toISOString() !== beforeEnd);

    if (dateChanged) {
      await notifyRegistrants(
        ev,
        `Trip schedule changed — ${ev.title}`,
        (_r) => `<p>Hello,</p>
                 <p>The trip <b>${ev.title}</b> changed its dates.</p>
                 <p>New schedule: ${dayjs(ev.startAt).format("YYYY-MM-DD HH:mm")} → ${dayjs(ev.endAt).format(
                   "YYYY-MM-DD HH:mm"
                 )}</p>`
      );
    }
    res.json({ ok: true, event: ev });
  } catch (e) {
    next(e);
  }
}

export async function patchConference(req, res, next) {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev || ev.type !== "conference") return res.status(404).json({ message: "Conference not found" });
    if (!notStarted(ev.startAt)) return res.status(400).json({ message: "Conference already started" });

    const beforeStart = ev.startAt?.toISOString();
    const beforeEnd = ev.endAt?.toISOString();

    const allowed = [
      "title",
      "description",
      "fullAgenda",
      "website",
      "requiredBudget",
      "fundingSource",
      "extraResources",
      "startAt",
      "endAt",
    ];
    for (const k of allowed) if (k in req.body) ev[k] = req.body[k];
    await ev.save();

    const dateChanged =
      (beforeStart && ev.startAt?.toISOString() !== beforeStart) ||
      (beforeEnd && ev.endAt?.toISOString() !== beforeEnd);

    if (dateChanged) {
      await notifyRegistrants(
        ev,
        `Conference schedule changed — ${ev.title}`,
        (_r) => `<p>Hello,</p>
                 <p>The conference <b>${ev.title}</b> changed its dates.</p>
                 <p>New schedule: ${dayjs(ev.startAt).format("YYYY-MM-DD HH:mm")} → ${dayjs(ev.endAt).format(
                   "YYYY-MM-DD HH:mm"
                 )}</p>`
      );
    }
    res.json({ ok: true, event: ev });
  } catch (e) {
    next(e);
  }
}

/* ------------------- DELETE (EO/Admin) ------------------- */
/**
 * Rules:
 * - Only delete if there are ZERO registrations for this event.
 * - Bazaar: also delete vendor requests (any status) & email vendors cancellation.
 * - Workshop: email professor and delete linked WorkshopRequest.
 * - All: send appropriate notifications where relevant.
 */
export async function deleteEventWithRules(req, res, next) {
  try {
    const { id } = req.params;
    const ev = await Event.findById(id);
    if (!ev) return res.status(404).json({ message: "Event not found" });

    const countRegs = await Registration.countDocuments({ event: ev._id });
    if (countRegs > 0) {
      return res.status(400).json({ message: "Cannot delete event with existing registrations" });
    }

    if (ev.type === "bazaar") {
      // notify vendors & delete their requests
      await notifyVendorsForBazaar(
        ev,
        `Bazaar cancelled — ${ev.title}`,
        (_v) => `<p>Hello vendor,</p><p>The bazaar <b>${ev.title}</b> has been cancelled.</p>`
      );
      await VendorRequest.deleteMany({ event: ev._id });
    }

    if (ev.type === "workshop" && ev.requestRef) {
      // notify professor who created the request
      const wr = await WorkshopRequest.findById(ev.requestRef).populate("professors").populate("createdBy");
      const to = wr?.createdBy?.email;
      if (to) {
        try {
          await sendEmail({
            to,
            subject: `Workshop cancelled — ${ev.title}`,
            html: `<p>Hello,</p><p>Your workshop <b>${ev.title}</b> has been cancelled by Event Office/Admin.</p>`,
          });
        } catch {}
      }
      // delete the workshop request record too
      await WorkshopRequest.deleteOne({ _id: ev.requestRef });
    }

    await Event.deleteOne({ _id: ev._id });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

/* ------------------- GYM (EO) ------------------- */

export async function listEO(_req, res) {
  const now = new Date();
  const items = await GymSession.find({ startAt: { $gte: now } })
    .select("type startAt endAt duration maxParticipants")
    .sort({ startAt: 1 })
    .lean();

  const sessions = items.map((s) => ({
    _id: s._id,
    type: s.type,
    date: dayjs(s.startAt).format("YYYY-MM-DD"),
    time: dayjs(s.startAt).format("HH:mm"),
    duration: s.duration,
    maxParticipants: s.maxParticipants,
  }));

  res.json({ sessions });
}

export async function createSession(req, res) {
  const { date, time, duration, type, maxParticipants } = req.body || {};
  if (!date || !time || !duration || !type) {
    return res.status(400).json({ message: "Missing required fields (date, time, duration, type)" });
  }
  const start = dayjs(`${date} ${time}`);
  if (!start.isValid()) return res.status(400).json({ message: "Invalid date/time" });

  const startAt = start.toDate();
  const endAt = start.add(Number(duration) || 60, "minute").toDate();

  const doc = await GymSession.create({
    type: String(type),
    startAt,
    endAt,
    duration: Number(duration) || 60,
    maxParticipants: Number(maxParticipants) || 20,
    createdBy: null,
  });

  res.status(201).json({ ok: true, id: doc._id });
}

export async function updateSession(req, res) {
  const { id } = req.params;
  const { date, time, duration } = req.body || {};

  const row = await GymSession.findById(id);
  if (!row) return res.status(404).json({ message: "Session not found" });
  if (row.startAt <= new Date()) {
    return res.status(400).json({ message: "Cannot edit a session that has started or passed" });
  }

  let nextStartAt = row.startAt;
  if (date || time) {
    const d = date || dayjs(row.startAt).format("YYYY-MM-DD");
    const t = time || dayjs(row.startAt).format("HH:mm");
    const combined = dayjs(`${d} ${t}`);
    if (!combined.isValid()) return res.status(400).json({ message: "Invalid date/time" });
    nextStartAt = combined.toDate();
  }

  const nextDuration = duration != null ? Number(duration) : row.duration;
  const nextEndAt = dayjs(nextStartAt).add(nextDuration, "minute").toDate();

  row.startAt = nextStartAt;
  row.endAt = nextEndAt;
  row.duration = nextDuration;
  await row.save();

  res.json({ ok: true });
}

export async function deleteSession(req, res) {
  const { id } = req.params;
  const row = await GymSession.findById(id);
  if (!row) return res.status(404).json({ message: "Session not found" });
  if (row.startAt <= new Date()) {
    return res.status(400).json({ message: "Cannot delete a session that has started or passed" });
  }
  await GymSession.deleteOne({ _id: id });
  res.json({ ok: true });
}
