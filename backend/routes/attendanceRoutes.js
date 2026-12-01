import express from "express";

import {
    checkIn,
    checkOut
} from "../controllers/attendanceController.js"

import { authenticateUser } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js"
import { getSessionCode } from "../controllers/attendanceController.js";

import rateLimit from "express-rate-limit";

// Counts only failed check-in attempts, per signed-in student
const checkInLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,        // 10 minutes
    limit: 8,                         // failed attempts allowed in that time
    skipSuccessfulRequests: true,     // successful check-ins don't count
    keyGenerator: (req) => req.user.userId,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many failed attempts. Please wait a few minutes and try again.",
    },
});

const router = express.Router();

router.get(
    "/session/:sessionId/code",
    authenticateUser,
    getSessionCode
);

router.post(
    "/check-in",
    authenticateUser,
    authorizeRoles("student"),
    checkInLimiter,
    checkIn
);

router.post(
    "/check-out",
    authenticateUser,
    authorizeRoles("student"),
    checkOut
);

export default router;
