// server/src/controllers/registrationController.js
import dayjs from "dayjs";

let Registration = null;
let EventModel = null;

async function lazy(path, nameCandidates = []) {
  try {
    const mod = await import(path);
    if (mod.default) return mod.default;
    for (const n of nameCandidates) {
      if (mod[n]) return mod[n];
    }
    return null;
  } catch {
    return null;
  }
}

export async function createRegistration(req, res) {
  if (!Registration) Registration = await lazy("../models/Registration.js", ["Registration"]);
  if (!EventModel) EventModel = await lazy("../models/Event.js", ["Event"]);
  if (!Registration || !EventModel) {
    return res.status(501).json({ message: "Registration not available yet" });
  }

  const { eventId, name, email, idNumber } = req.body || {};
  if (!eventId || !name || !email || !idNumber) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const ev = await EventModel.findById(eventId).lean();
  if (!ev) return res.status(404).json({ message: "Event not found" });

  const t = String(ev.type || "").toLowerCase();
  if (!["workshop", "trip"].includes(t)) {
    return res.status(400).json({ message: "This event type is not registerable" });
  }

  // Deadline
  if (ev.registrationDeadline && dayjs().isAfter(dayjs(ev.registrationDeadline))) {
    return res.status(400).json({ message: "Registration deadline has passed" });
  }

  // Capacity
  if (ev.capacity != null) {
    const current = await Registration.countDocuments({ event: ev._id });
    if (current >= Number(ev.capacity)) {
      return res.status(400).json({ message: "Event capacity is full" });
    }
  }

  const r = await Registration.create({
    event: ev._id,
    user: req.user.id,
    name,
    email,
    idNumber,
  });

  res.status(201).json({ ok: true, id: r._id });
}

export async function listMyRegistrations(req, res) {
  if (!Registration) Registration = await lazy("../models/Registration.js", ["Registration"]);
  if (!Registration) return res.json({ registrations: [] });

  const rows = await Registration.find({ user: req.user.id })
    .populate("event", "title type startAt endAt")
    .sort({ createdAt: -1 })
    .lean();

  const shaped = rows.map(r => ({
    id: String(r._id),
    eventTitle: r.event?.title,
    eventType: r.event?.type,
    when:
      r.event?.startAt && r.event?.endAt
        ? `${dayjs(r.event.startAt).format("YYYY-MM-DD")} → ${dayjs(r.event.endAt).format("YYYY-MM-DD")}`
        : null,
  }));

  res.json({ registrations: shaped });
}

export async function deleteMyRegistration(req, res) {
  if (!Registration) Registration = await lazy("../models/Registration.js", ["Registration"]);
  if (!Registration) return res.status(404).json({ message: "Registration model missing" });

  const row = await Registration.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!row) return res.status(404).json({ message: "Registration not found" });
  res.json({ ok: true });
}
