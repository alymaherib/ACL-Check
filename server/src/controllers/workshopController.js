import { WorkshopRequest } from "../models/WorkshopRequest.js";

/** Professor: create workshop request */
export async function createWorkshopRequest(req, res, next) {
  try {
    const {
      title, location, startAt, endAt, shortDescription, fullAgenda,
      faculty, professors = [], requiredBudget, fundingSource, extraResources,
      capacity, registrationDeadline
    } = req.body || {};

    const wr = await WorkshopRequest.create({
      title, location, startAt, endAt, shortDescription, fullAgenda,
      faculty, professors, requiredBudget, fundingSource, extraResources,
      capacity, registrationDeadline,
      createdBy: req.user.id,
      status: "pending",
    });
    res.status(201).json({ ok: true, request: wr });
  } catch (e) { next(e); }
}

/** Professor: edit workshop request (makes it pending again) */
export async function editWorkshopRequest(req, res, next) {
  try {
    const { id } = req.params;
    const wr = await WorkshopRequest.findById(id);
    if (!wr) return res.status(404).json({ message: "Request not found" });
    if (String(wr.createdBy) !== String(req.user.id)) return res.status(403).json({ message: "Not your request" });

    const allowed = [
      "title","location","startAt","endAt","shortDescription","fullAgenda","faculty","professors",
      "requiredBudget","fundingSource","extraResources","capacity","registrationDeadline"
    ];
    for (const k of allowed) if (k in req.body) wr[k] = req.body[k];
    wr.status = "pending";
    await wr.save();
    res.json({ ok: true, request: wr });
  } catch (e) { next(e); }
}

/** Professor: my workshop requests split by status */
export async function myWorkshopRequests(req, res, next) {
  try {
    const mine = await WorkshopRequest.find({ createdBy: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({
      accepted: mine.filter(r => r.status === "accepted"),
      pendingOrRejected: mine.filter(r => r.status !== "accepted"),
    });
  } catch (e) { next(e); }
}
