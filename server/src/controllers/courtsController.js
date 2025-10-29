import { CourtReservation } from "../models/CourtReservation.js";

const TYPES = ["basketball", "tennis", "football"];
const OPEN_HOUR = 8;
const CLOSE_HOUR = 18;
const SLOT_MINUTES = 30;
const FRIDAY = 5;

function parseDateOnly(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ""))) throw new Error("date must be YYYY-MM-DD");
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) throw new Error("invalid date");
  return d;
}
function isFriday(d) { return d.getDay() === FRIDAY; }
function addMinutes(d, mins) { const x = new Date(d); x.setMinutes(x.getMinutes() + mins); return x; }
function atTime(d, hour, minute = 0) { const x = new Date(d); x.setHours(hour, minute, 0, 0); return x; }
function generateSlotsForDate(date) {
  const slots = [];
  let start = atTime(date, OPEN_HOUR, 0);
  const endOfDay = atTime(date, CLOSE_HOUR, 0);
  while (start < endOfDay) {
    const end = addMinutes(start, SLOT_MINUTES);
    slots.push({ start: new Date(start), end });
    start = end;
  }
  return slots;
}

export async function getAvailability(req, res, next) {
  try {
    const { date, type } = req.query;
    if (!date) return res.status(400).json({ message: "date is required (YYYY-MM-DD)" });
    const base = parseDateOnly(date);
    if (isFriday(base)) return res.json({ date, closed: true, reason: "Friday off", types: TYPES });

    const askedTypes = type && TYPES.includes(type) ? [type] : TYPES;
    const template = generateSlotsForDate(base).map((s) => ({ start: s.start.toISOString(), end: s.end.toISOString() }));

    const result = {};
    for (const t of askedTypes) {
      const windowStart = new Date(template[0].start);
      const windowEnd = new Date(template[template.length - 1].end);
      const reservations = await CourtReservation.find({ type: t, startAt: { $gte: windowStart, $lt: windowEnd } })
        .populate("user", "email firstName lastName role").lean();

      const byStartIso = new Map(reservations.map((r) => [new Date(r.startAt).toISOString(), r]));
      const slots = template.map((s) => {
        const r = byStartIso.get(s.start);
        const me = r && String(r.user?._id || r.user) === String(req.user?.id);
        return {
          ...s,
          status: r ? (me ? "mine" : "reserved") : "free",
          reservationId: r ? String(r._id) : null,
          holder: r
            ? { id: String(r.user?._id || r.user), email: r.user?.email,
                name: [r.user?.firstName, r.user?.lastName].filter(Boolean).join(" ") }
            : null,
        };
      });
      result[t] = slots;
    }

    res.json({ date, open: true, hours: { open: OPEN_HOUR, close: CLOSE_HOUR }, stepMinutes: SLOT_MINUTES, types: askedTypes, slots: result });
  } catch (e) { next(e); }
}

export async function reserveSlot(req, res, next) {
  try {
    const { type, date, start } = req.body || {};
    if (!TYPES.includes(type)) return res.status(400).json({ message: "Invalid type" });
    if (!date || !start) return res.status(400).json({ message: "date and start are required" });

    const base = parseDateOnly(date);
    if (isFriday(base)) return res.status(400).json({ message: "Friday is closed" });

    const startAt = new Date(start);
    if (Number.isNaN(startAt.getTime())) return res.status(400).json({ message: "Invalid start ISO" });

    const endAt = addMinutes(startAt, SLOT_MINUTES);
    const dayOpen = atTime(base, OPEN_HOUR, 0);
    const dayClose = atTime(base, CLOSE_HOUR, 0);

    if (startAt < dayOpen || endAt > dayClose) return res.status(400).json({ message: "Outside working hours" });
    if (endAt <= new Date()) return res.status(400).json({ message: "Past slot" });

    const exists = await CourtReservation.findOne({ type, startAt });
    if (exists) return res.status(409).json({ message: "Slot already reserved" });

    const doc = await CourtReservation.create({ type, date: base, startAt, endAt, user: req.user.id });
    res.status(201).json({ ok: true, reservation: doc });
  } catch (e) { next(e); }
}

export async function unreserveSlot(req, res, next) {
  try {
    const { id } = req.params;
    const r = await CourtReservation.findById(id);
    if (!r) return res.status(404).json({ message: "Reservation not found" });
    if (String(r.user) !== String(req.user.id)) return res.status(403).json({ message: "Not your reservation" });
    if (new Date(r.startAt) <= new Date()) return res.status(400).json({ message: "Cannot cancel past/ongoing slot" });

    await CourtReservation.deleteOne({ _id: r._id });
    res.json({ ok: true });
  } catch (e) { next(e); }
}
