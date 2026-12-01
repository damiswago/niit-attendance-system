import Attendance from "../models/Attendance.js";
import Session from "../models/Session.js";
import Timetable from "../models/Timetable.js";
import User from "../models/User.js";
import { checkInStudent } from "../services/attendanceService.js";
import { checkOutStudent } from "../services/attendanceService.js";
import { getCurrentCode } from "../utils/attendanceCode.js";
import { isCodeValid } from "../utils/attendanceCode.js";
import { checkLocation } from "../utils/location.js";
import crypto from "crypto";

// A student may only attend sessions that belong to their own class.
// Returns an error message, or null when it is fine.
const classMismatch = async (studentId, session) => {
  const [student, timetable] = await Promise.all([
    User.findById(studentId).select("class"),
    Timetable.findById(session.timetable).select("class"),
  ]);

  if (!student || !student.class) {
    return "You have not been assigned to a class yet";
  }

  if (
    !timetable ||
    !timetable.class ||
    timetable.class.toString() !== student.class.toString()
  ) {
    return "This session is not for your class";
  }

  return null;
};

export const checkIn = async (req, res) => {
  try {
    const { sessionId, code, latitude, longitude, accuracy } = req.body;

    if (!sessionId) {
      return res.status(400).json({ message: "SessionId is required" });
    }

    if (!code) {
      return res.status(400).json({ message: "Attendance code is required" });
    }

    const session = await Session.findById(sessionId).select("+codeSecret");

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const mismatch = await classMismatch(req.user.userId, session);

    if (mismatch) {
      return res.status(403).json({ message: mismatch });
    }

    if (!session.codeSecret) {
      return res.status(400).json({
        message: "The attendance code has not been opened for this session yet",
      });
    }

    if (!isCodeValid(session.codeSecret, code)) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    const location = checkLocation({ latitude, longitude, accuracy });

    if (!location.ok) {
      return res.status(400).json({ message: location.message });
    }

    const attendance = await checkInStudent(
      req.user.userId,
      session,
      new Date(),
      { location: location.details, verifiedBy: "code+gps" },
    );

    return res.status(201).json({
      message: "Attendance checked in successfully",
      attendance,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const checkOut = async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        message: "sessionId is required",
      });
    }

    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        message: "Session not found",
      });
    }

    const attendance = await checkOutStudent(req.user.userId, session);

    return res.status(200).json({
      message: "Attendance checked out successfully",
      attendance,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

export const getSessionCode = async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Sessions created before this feature have no secret yet; add one safely
    await Session.updateOne(
      { _id: sessionId, codeSecret: { $exists: false } },
      { $set: { codeSecret: crypto.randomBytes(20).toString("hex") } },
    );

    const session = await Session.findById(sessionId).select("+codeSecret");

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (
      req.user.role === "instructor" &&
      session.instructor.toString() !== req.user.userId.toString()
    ) {
      return res.status(403).json({ message: "This is not your session" });
    }

    if (session.status !== "active") {
      return res.status(400).json({ message: "Session is not active" });
    }

    res.set("Cache-Control", "no-store");
    return res.json(getCurrentCode(session.codeSecret));
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
