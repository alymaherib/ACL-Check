import { Event } from "../models/Event.js";
import { VendorRequest } from "../models/VendorRequest.js";

/** GET /api/vendor/my-events  (vendor) */
export async function myEvents(req, res, next) {
  try {
    // Platform events created from accepted platform requests
    const platformEvents = await Event.find({ type: "platform", vendorRequestRef: { $exists: true } }).lean();

    // Bazaars where vendor request accepted: return bazaar events for which vendor has accepted req
    const acceptedForVendor = await VendorRequest.find({ vendor: req.user.id, type: "bazaar", status: "accepted" })
      .select("event").lean();
    const bazaarIds = acceptedForVendor.map(v => v.event).filter(Boolean);
    const bazaarEvents = bazaarIds.length ? await Event.find({ _id: { $in: bazaarIds } }).lean() : [];

    res.json({ events: [...bazaarEvents, ...platformEvents] });
  } catch (e) { next(e); }
}
