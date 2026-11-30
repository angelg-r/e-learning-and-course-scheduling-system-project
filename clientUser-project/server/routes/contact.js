const express = require("express");
const ContactInquiry = require("../models/ContactInquiry");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const { validateObjectId, isNonEmptyString, isValidEmail } = require("../utils/security");
const { sendEmail } = require("../utils/notifications");

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { fullName, email, courseInterest, message } = req.body;
        if (
            !isNonEmptyString(fullName, 120) ||
            !isValidEmail(email) ||
            !isNonEmptyString(courseInterest, 150) ||
            !isNonEmptyString(message, 2000)
        ) {
            return res.status(400).json({
                message: "Please provide a valid name, email, course of interest, and message."
            });
        }

        const inquiry = await ContactInquiry.create({
            fullName: fullName.trim(),
            email: email.toLowerCase().trim(),
            courseInterest: courseInterest.trim(),
            message: message.trim()
        });

        await sendEmail({
            to: inquiry.email,
            subject: `GRTI Inquiry Received: ${inquiry.courseInterest}`,
            message: `Hi ${inquiry.fullName},\n\nThank you for contacting Good Responder Training Institute (GRTI). We have received your inquiry regarding "${inquiry.courseInterest}".\n\nOur training coordinator will respond shortly. For urgent inquiries, call +63-916-711-64-12 or 0956-224-2221.\n\n- GRTI Team`,
            event: "contact_inquiry_confirmation"
        });

        const adminInbox = process.env.ADMIN_EMAIL || process.env.SMTP_USER;
        if (adminInbox) {
            await sendEmail({
                to: adminInbox,
                subject: `New GRTI Website Inquiry from ${inquiry.fullName}`,
                message: `Name: ${inquiry.fullName}\nEmail: ${inquiry.email}\nCourse: ${inquiry.courseInterest}\n\nMessage:\n${inquiry.message}`,
                event: "contact_inquiry_admin"
            });
        }

        res.status(201).json({
            message: `Thank you, ${inquiry.fullName}! Your inquiry for ${inquiry.courseInterest} has been saved and sent to GRTI.`,
            inquiry
        });
    } catch (error) {
        console.error("Contact inquiry error:", error);
        res.status(500).json({ message: "Failed to submit inquiry." });
    }
});

router.get("/", verifyToken, requireRole("admin"), async (_req, res) => {
    try {
        const inquiries = await ContactInquiry.find().sort({ createdAt: -1 });
        res.json({ inquiries });
    } catch {
        res.status(500).json({ message: "Failed to load inquiries." });
    }
});

router.patch("/:id/status", verifyToken, requireRole("admin"), validateObjectId("id"), async (req, res) => {
    try {
        const inquiry = await ContactInquiry.findById(req.params.id);
        if (!inquiry) return res.status(404).json({ message: "Inquiry not found." });
        inquiry.status = inquiry.status === "New" ? "Reviewed" : "New";
        await inquiry.save();
        res.json({ inquiry });
    } catch {
        res.status(500).json({ message: "Failed to update inquiry status." });
    }
});

router.delete("/:id", verifyToken, requireRole("admin"), validateObjectId("id"), async (req, res) => {
    try {
        const deleted = await ContactInquiry.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Inquiry not found." });
        res.json({ message: "Inquiry deleted." });
    } catch {
        res.status(500).json({ message: "Failed to delete inquiry." });
    }
});

module.exports = router;
