import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser"
import sessionJob from "./jobs/sessionJob.js";
import "./jobs/attendanceJob.js";
import path from "path";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js"
import userRoutes from "./routes/userRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://127.0.0.1:5500",
    credentials: true,
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/classes", classRoutes);

app.use(express.static(path.join(import.meta.dirname, "../frontend/html")));
app.use(express.static(path.join(import.meta.dirname, "../frontend")));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

await connectDB();
sessionJob();

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});