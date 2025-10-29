import { VendorRequest } from "../models/VendorRequest.js";
import { Event } from "../models/Event.js";
import dayjs from "dayjs";

/** VENDOR: create bazaar request */
export async function createBazaarRequest(req, res, next) {
  try {
    const { eventId, attendees = [], boothSize } = req.body || {};
    if (!eventId) return res.status(400).json({ message: "eventId is required" });
    if (!["2x2", "4x4"].includes(boothSize)) {
      return res.status(400).json({ message: "boothSize must be 2x2 or 4x4" });
    }
    if (!Array.isArray(attendees) || attendees.length < 1 || attendees.length > 5) {
      return res.status(400).json({ message: "Attendees must be 1–5" });
    }

    // 🔒 Enforce bazaar + deadline window
    const ev = await Event.findById(eventId).lean();
    if (!ev) return res.status(404).json({ message: "Bazaar event not found" });
    if (String(ev.type).toLowerCase() !== "bazaar") {
      return res.status(400).json({ message: "Event is not a bazaar" });
    }

    const now = dayjs();
    // If event has started or ended, disallow
    if (ev.startAt && now.isAfter(dayjs(ev.startAt))) {
      return res.status(400).json({ message: "Bazaar has already started" });
    }
    if (ev.endAt && now.isAfter(dayjs(ev.endAt))) {
      return res.status(400).json({ message: "Bazaar has already ended" });
    }

    // Deadline rule: if registrationDeadline exists, must be in the future
    if (ev.registrationDeadline && now.isAfter(dayjs(ev.registrationDeadline))) {
      return res.status(400).json({ message: "Bazaar registration is closed (deadline passed)" });
    }

    const norm = attendees
      .map((a) => ({
        name: String(a.name || "").trim(),
        email: String(a.email || "").trim(),
      }))
      .filter((a) => a.name && a.email);

    const vr = await VendorRequest.create({
      type: "bazaar",
      event: ev._id,
      vendor: req.user.id,
      vendorEmail: req.user.email,
      companyName: req.user.companyName,
      attendees: norm,
      boothSize,
      status: "pending",
    });

    res.status(201).json({ ok: true, request: vr });
  } catch (e) {
    next(e);
  }
}

/** VENDOR: create platform request */
export async function createPlatformRequest(req, res, next) {
  try {
    const { attendees = [], durationWeeks, locationCells = [], boothSize } = req.body;
    if (!Array.isArray(attendees) || attendees.length < 1 || attendees.length > 5)
      return res.status(400).json({ message: "Attendees must be 1–5 people" });
    if (!["2x2", "4x4"].includes(boothSize))
      return res.status(400).json({ message: "boothSize must be 2x2 or 4x4" });
    const weeks = Number(durationWeeks || 0);
    if (!Number.isFinite(weeks) || weeks < 1 || weeks > 4)
      return res.status(400).json({ message: "durationWeeks 1–4" });

    const norm = attendees
      .map((a) => ({
        name: String(a.name || "").trim(),
        email: String(a.email || "").trim(),
      }))
      .filter((a) => a.name && a.email);

    const doc = await VendorRequest.create({
      type: "platform",
      vendor: req.user.id,
      vendorEmail: req.user.email,
      companyName: req.user.companyName,
      attendees: norm,
      boothSize,
      durationWeeks: weeks,
      locationCells,
      status: "pending",
    });
    res.status(201).json({ ok: true, request: doc });
  } catch (e) {
    next(e);
  }
}

/** VENDOR: list my requests */
export async function listMyRequests(req, res, next) {
  try {
    const list = await VendorRequest.find({ vendor: req.user.id }).sort({ createdAt: -1 }).lean();
    const accepted = list.filter((r) => r.status === "accepted");
    const pendingOrRejected = list.filter((r) => r.status !== "accepted");
    res.json({ all: list, accepted, pendingOrRejected });
  } catch (e) {
    next(e);
  }
}

/** ADMIN/EO: list pending vendor requests (shared) */
export async function listPending(req, res, next) {
  try {
    const list = await VendorRequest.find({ status: "pending" }).sort({ createdAt: -1 }).lean();
    res.json({ requests: list });
  } catch (e) {
    next(e);
  }
}

/** ADMIN/EO: accept vendor request (platform -> event created handled by EO accept too) */
export async function acceptRequest(req, res, next) {
  try {
    const { id } = req.params;
    const r = await VendorRequest.findById(id);
    if (!r) return res.status(404).json({ message: "Request not found" });
    r.status = "accepted";
    await r.save();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

/** ADMIN/EO: reject vendor request */
export async function rejectRequest(req, res, next) {
  try {
    const { id } = req.params;
    const r = await VendorRequest.findById(id);
    if (!r) return res.status(404).json({ message: "Request not found" });
    r.status = "rejected";
    await r.save();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}
