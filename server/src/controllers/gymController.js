// server/src/controllers/gymController.js
import dayjs from "dayjs";
import { GymSession } from "../models/GymSession.js";

/**
 * Academic read-only daily schedule
 * GET /api/gym/schedule?date=YYYY-MM-DD
 */
export async function getScheduleByDate(req, res) {
  const date = req.query.date || dayjs().format("YYYY-MM-DD");

  const start = dayjs(date).startOf("day").toDate();
  const end = dayjs(date).endOf("day").toDate();

  const items = await GymSession.find({ startAt: { $gte: start, $lte: end } })
    .select("type startAt endAt duration maxParticipants")
    .sort({ startAt: 1 })
    .lean();

  const sessions = items.map((s) => ({
    _id: s._id,
    type: s.type,
    time: dayjs(s.startAt).format("HH:mm"),
    date: dayjs(s.startAt).format("YYYY-MM-DD"),
    duration: s.duration,
    maxParticipants: s.maxParticipants,
  }));

  res.json({ sessions });
}
