const crypto = require("crypto");
const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const mongoose = require("mongoose");
const Reservation = require("../models/Reservation");
const Schedule = require("../models/Schedule");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const { validateObjectId } = require("../utils/security");
const { notifyUser } = require("../utils/notifications");

const router = express.Router();
const ALLOWED_STATUSES = ["Pending", "Confirmed", "Cancelled"];
const ALLOWED_ATTENDANCE = ["Pending", "Present", "Absent"];

const receiptDir = path.join(__dirname, "..", "uploads", "receipts");
fs.mkdirSync(receiptDir, { recursive: true });
const RECEIPT_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);

const receiptUpload = multer({
    storage: multer.diskStorage({
        destination: (_req, _file, cb) => {
            fs.mkdirSync(receiptDir, { recursive: true });
            cb(null, receiptDir);
        },
        filename: (_req, file, cb) => {
            const ext = path.extname(file.originalname).toLowerCase();
            cb(null, `receipt-${Date.now()}${ext}`);
        }
    }),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (!RECEIPT_EXTS.has(ext)) {
            return cb(new Error("Only .jpg, .png, .webp, or .pdf receipt files are allowed."));
        }
        return cb(null, true);
    }
});

function generateReferenceCode() {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randPart = crypto.randomBytes(2).toString("hex").toUpperCase();
    return `GRTI-${datePart}-${randPart}`;
}

router.get("/", verifyToken, async (req, res) => {
    try {
        const role = (req.user.role || "").toLowerCase();
        const filter = {};

        if (role === "trainee") {
            filter.trainee = req.user.id;
        } else if (role === "trainor") {
            const mySchedules = await Schedule.find({ trainor: req.user.id }).select("_id");
            filter.schedule = { $in: mySchedules.map((s) => s._id) };
        }

        const reservations = await Reservation.find(filter)
            .populate("trainee", "fullName email")
            .populate({
                path: "schedule",
                populate: [
                    { path: "course", select: "code title" },
                    { path: "venue", select: "name location" },
                    { path: "trainor", select: "fullName" }
                ]
            })
            .sort({ createdAt: -1 });

        res.json({ reservations });
    } catch {
        res.status(500).json({ message: "Failed to load reservations." });
    }
});

router.post("/", verifyToken, requireRole("trainee", "admin"), async (req, res) => {
    try {
        const { scheduleId, trainingMode, notes } = req.body;
        if (!mongoose.isValidObjectId(scheduleId)) {
            return res.status(400).json({ message: "Invalid schedule ID." });
        }

        const schedule = await Schedule.findById(scheduleId);
        if (!schedule) return res.status(404).json({ message: "Schedule not found." });

        const existing = await Reservation.findOne({
            trainee: req.user.id,
            schedule: scheduleId,
            status: { $ne: "Cancelled" }
        });
        if (existing) {
            return res.status(409).json({ message: "You already have a reservation for this schedule." });
        }

        const activeCount = await Reservation.countDocuments({
            schedule: scheduleId,
            status: { $ne: "Cancelled" }
        });
        if (activeCount >= schedule.maxSlots) {
            return res.status(400).json({ message: "This schedule is already full." });
        }

        const created = await Reservation.create({
            referenceCode: generateReferenceCode(),
            trainee: req.user.id,
            schedule: scheduleId,
            trainingMode: typeof trainingMode === "string" ? trainingMode.trim() : undefined,
            notes: typeof notes === "string" ? notes.trim().slice(0, 500) : ""
        });

        const populated = await Reservation.findById(created._id)
            .populate("trainee", "fullName email phone")
            .populate({
                path: "schedule",
                populate: [
                    { path: "course", select: "code title" },
                    { path: "venue", select: "name location" },
                    { path: "trainor", select: "fullName" }
                ]
            });

        await notifyUser({
            user: populated.trainee,
            event: "reservation_created",
            subject: `GRTI Reservation Slip (${populated.referenceCode})`,
            message: `Hi ${populated.trainee?.fullName || "Trainee"}, your reservation ${populated.referenceCode} for ${populated.schedule?.course?.title || "training"} on ${populated.schedule?.date} (${populated.schedule?.slot}) is Pending. Present your reference code at GRTI to confirm your slot.`
        });

        res.status(201).json({ reservation: populated });
    } catch {
        res.status(500).json({ message: "Failed to submit reservation." });
    }
});

router.patch("/:id/status", verifyToken, validateObjectId("id"), async (req, res) => {
    try {
        const nextStatus = req.body.status;
        if (!ALLOWED_STATUSES.includes(nextStatus)) {
            return res.status(400).json({ message: "Invalid reservation status." });
        }

        const role = (req.user.role || "").toLowerCase();
        const reservation = await Reservation.findById(req.params.id)
            .populate("trainee", "fullName email phone")
            .populate({
                path: "schedule",
                populate: [
                    { path: "course", select: "title" },
                    { path: "venue", select: "name" }
                ]
            });
        if (!reservation) return res.status(404).json({ message: "Reservation not found." });

        const isOwner = String(reservation.trainee?._id || reservation.trainee) === req.user.id;
        if (role !== "admin" && !(isOwner && nextStatus === "Cancelled")) {
            return res.status(403).json({ message: "Forbidden." });
        }

        reservation.status = nextStatus;
        await reservation.save();

        await notifyUser({
            user: reservation.trainee,
            event: "reservation_status_update",
            subject: `GRTI Reservation ${nextStatus} (${reservation.referenceCode || ""})`,
            message: `Hi ${reservation.trainee?.fullName || "Trainee"}, your reservation ${reservation.referenceCode || ""} for ${reservation.schedule?.course?.title || "training"} on ${reservation.schedule?.date} (${reservation.schedule?.slot}) at ${reservation.schedule?.venue?.name || "GRTI"} is now ${nextStatus}.`
        });

        res.json({ reservation });
    } catch {
        res.status(500).json({ message: "Failed to update reservation status." });
    }
});

router.patch("/:id/attendance", verifyToken, requireRole("trainor", "admin"), validateObjectId("id"), async (req, res) => {
    try {
        const nextAttendance = req.body.attendance;
        if (!ALLOWED_ATTENDANCE.includes(nextAttendance)) {
            return res.status(400).json({ message: "Invalid attendance status." });
        }

        const reservation = await Reservation.findById(req.params.id).populate("schedule", "trainor");
        if (!reservation) return res.status(404).json({ message: "Reservation not found." });

        const role = (req.user.role || "").toLowerCase();
        if (role === "trainor" && String(reservation.schedule?.trainor) !== req.user.id) {
            return res.status(403).json({ message: "Forbidden: you can only mark attendance for your own schedules." });
        }

        reservation.attendance = nextAttendance;
        await reservation.save();
        res.json({ reservation });
    } catch {
        res.status(500).json({ message: "Failed to update attendance." });
    }
});

router.post(
    "/:id/receipt",
    verifyToken,
    validateObjectId("id"),
    receiptUpload.single("receipt"),
    async (req, res) => {
        try {
            const reservation = await Reservation.findById(req.params.id);
            if (!reservation) return res.status(404).json({ message: "Reservation not found." });

            const role = (req.user.role || "").toLowerCase();
            const isOwner = String(reservation.trainee) === req.user.id;
            if (role !== "admin" && !isOwner) {
                return res.status(403).json({ message: "Forbidden." });
            }
            if (!req.file) {
                return res.status(400).json({ message: "Please attach a payment receipt image or PDF." });
            }

            reservation.receiptUrl = `${req.protocol}://${req.get("host")}/uploads/receipts/${req.file.filename}`;
            reservation.paymentReference = String(req.body.paymentReference || "").trim().slice(0, 80);
            reservation.paymentStatus = "Submitted";
            await reservation.save();

            res.json({ reservation });
        } catch (error) {
            res.status(400).json({ message: error.message || "Failed to upload receipt." });
        }
    }
);

router.patch("/:id/payment", verifyToken, requireRole("admin"), validateObjectId("id"), async (req, res) => {
    try {
        const nextPayment = req.body.paymentStatus;
        if (!["Unpaid", "Submitted", "Verified"].includes(nextPayment)) {
            return res.status(400).json({ message: "Invalid payment status." });
        }
        const reservation = await Reservation.findById(req.params.id)
            .populate("trainee", "fullName email phone")
            .populate({
                path: "schedule",
                populate: [{ path: "course", select: "title" }]
            });
        if (!reservation) return res.status(404).json({ message: "Reservation not found." });

        reservation.paymentStatus = nextPayment;
        if (nextPayment === "Verified" && reservation.status === "Pending") {
            reservation.status = "Confirmed";
        }
        await reservation.save();

        if (nextPayment === "Verified") {
            await notifyUser({
                user: reservation.trainee,
                event: "payment_verified",
                subject: `GRTI Payment Verified (${reservation.referenceCode || ""})`,
                message: `Hi ${reservation.trainee?.fullName || "Trainee"}, your payment for ${reservation.schedule?.course?.title || "training"} (${reservation.referenceCode || ""}) has been verified and your slot is Confirmed.`
            });
        }

        res.json({ reservation });
    } catch {
        res.status(500).json({ message: "Failed to update payment status." });
    }
});

module.exports = router;
