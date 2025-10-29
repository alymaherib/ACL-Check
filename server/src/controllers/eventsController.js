// server/src/controllers/eventsController.js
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

/**
 * GET /api/events?scope=shared|admin
 * - Vendors: always [] (vendors don't see All Events)
 * - Academic (student/staff/ta/professor): shared events
 * - Admin / Event Office: scope=admin returns all events (otherwise shared)
 */
export async function listEvents(req, res) {
  if (!EventModel) EventModel = await lazy("../models/Event.js", ["Event"]);
  if (!EventModel) return res.json({ events: [] });

  const role = String(req.user?.role || "").toLowerCase();
  if (role === "vendor") return res.json({ events: [] });

  const scope = String(req.query.scope || "shared").toLowerCase();
  const isAdminScope = scope === "admin" && (role === "admin" || role === "event_office");

  // For now "shared" === all events; client will filter what is registerable.
  const query = isAdminScope ? {} : {};

  const items = await EventModel.find(query)
    .select("type title startAt endAt registrationDeadline capacity")
    .sort({ startAt: 1 })
    .lean();

  const shaped = items.map(ev => ({
    id: String(ev._id),
    type: ev.type,
    title: ev.title,
    startAt: ev.startAt,
    endAt: ev.endAt,
    registrationDeadline: ev.registrationDeadline || null,
    capacity: ev.capacity != null ? Number(ev.capacity) : null,
  }));

  res.json({ events: shaped });
}
