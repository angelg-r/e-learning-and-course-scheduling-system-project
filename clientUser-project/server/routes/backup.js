const express = require("express");
const Course = require("../models/Course");
const Venue = require("../models/Venue");
const Schedule = require("../models/Schedule");
const ContactInquiry = require("../models/ContactInquiry");
const NotificationLog = require("../models/NotificationLog");
const Reservation = require("../models/Reservation");
const User = require("../models/User");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/export", verifyToken, requireRole("admin"), async (_req, res) => {
    try {
        const [users, courses, venues, schedules, reservations, contactInquiries, notifications] = await Promise.all([
            User.find().select("-password"),
            Course.find(),
            Venue.find(),
            Schedule.find(),
            Reservation.find(),
            ContactInquiry.find(),
            NotificationLog.find().sort({ createdAt: -1 }).limit(200)
        ]);
        res.json({
            exportedAt: new Date().toISOString(),
            users,
            courses,
            venues,
            schedules,
            reservations,
            contactInquiries,
            notifications
        });
    } catch {
        res.status(500).json({ message: "Failed to export backup." });
    }
});

router.post("/restore", verifyToken, requireRole("admin"), async (req, res) => {
    try {
        const { courses = [], venues = [], contactInquiries = [] } = req.body || {};
        let restoredCourses = 0;
        let restoredVenues = 0;
        let restoredInquiries = 0;

        for (const c of Array.isArray(courses) ? courses : []) {
            if (!c?.code || !c?.title) continue;
            await Course.findOneAndUpdate(
                { code: String(c.code).trim() },
                {
                    code: String(c.code).trim(),
                    title: String(c.title).trim(),
                    trainingMode: c.trainingMode || "Office Training",
                    modulesCount: Number(c.modulesCount) || 1,
                    price: Number(c.price) || 0,
                    materials: Array.isArray(c.materials) ? c.materials : [],
                    quizQuestions: Array.isArray(c.quizQuestions) ? c.quizQuestions : []
                },
                { upsert: true }
            );
            restoredCourses += 1;
        }

        for (const v of Array.isArray(venues) ? venues : []) {
            if (!v?.name || !v?.location) continue;
            await Venue.findOneAndUpdate(
                { name: String(v.name).trim() },
                {
                    name: String(v.name).trim(),
                    location: String(v.location).trim(),
                    capacity: Number(v.capacity) || 20,
                    status: v.status || "Available"
                },
                { upsert: true }
            );
            restoredVenues += 1;
        }

        for (const inq of Array.isArray(contactInquiries) ? contactInquiries : []) {
            if (!inq?.fullName || !inq?.email || !inq?.message) continue;
            await ContactInquiry.findOneAndUpdate(
                { _id: inq._id },
                {
                    fullName: String(inq.fullName).trim(),
                    email: String(inq.email).toLowerCase().trim(),
                    courseInterest: String(inq.courseInterest || "General Inquiry").trim(),
                    message: String(inq.message).trim(),
                    status: inq.status || "New"
                },
                { upsert: true }
            );
            restoredInquiries += 1;
        }

        res.json({
            message: `Restore complete: ${restoredCourses} courses, ${restoredVenues} venues, ${restoredInquiries} inquiries.`,
            restoredCourses,
            restoredVenues,
            restoredInquiries
        });
    } catch {
        res.status(500).json({ message: "Failed to restore backup JSON." });
    }
});

module.exports = router;
