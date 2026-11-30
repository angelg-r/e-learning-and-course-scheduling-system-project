const express = require("express");
const crypto = require("crypto");
const Course = require("../models/Course");
const QuizResult = require("../models/QuizResult");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const { validateObjectId, isNonEmptyString } = require("../utils/security");

const router = express.Router();

function makeCertCode() {
    const d = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    return `GRTI-CERT-${ymd}-${suffix}`;
}

router.get("/my-results", verifyToken, async (req, res) => {
    try {
        const results = await QuizResult.find({ trainee: req.user.id })
            .populate("course", "code title trainingMode")
            .sort({ updatedAt: -1 });
        res.json({ results });
    } catch {
        res.status(500).json({ message: "Failed to load quiz results." });
    }
});

router.post("/:courseId/questions", verifyToken, requireRole("admin"), validateObjectId("courseId"), async (req, res) => {
    try {
        const { question, options, correctIndex } = req.body;
        if (!isNonEmptyString(question, 500) || !Array.isArray(options) || options.length < 2) {
            return res.status(400).json({ message: "Question and at least 2 options are required." });
        }
        const cleanedOptions = options.map((o) => String(o || "").trim()).filter(Boolean);
        const idx = Number(correctIndex);
        if (cleanedOptions.length < 2 || !Number.isInteger(idx) || idx < 0 || idx >= cleanedOptions.length) {
            return res.status(400).json({ message: "Please provide a valid correct option index." });
        }

        const course = await Course.findById(req.params.courseId);
        if (!course) return res.status(404).json({ message: "Course not found." });

        course.quizQuestions.push({
            question: question.trim(),
            options: cleanedOptions,
            correctIndex: idx
        });
        await course.save();
        res.status(201).json({ course });
    } catch {
        res.status(500).json({ message: "Failed to add quiz question." });
    }
});

router.delete(
    "/:courseId/questions/:questionId",
    verifyToken,
    requireRole("admin"),
    validateObjectId("courseId", "questionId"),
    async (req, res) => {
        try {
            const course = await Course.findById(req.params.courseId);
            if (!course) return res.status(404).json({ message: "Course not found." });

            course.quizQuestions = course.quizQuestions.filter((q) => String(q._id) !== req.params.questionId);
            await course.save();
            res.json({ course });
        } catch {
            res.status(500).json({ message: "Failed to delete quiz question." });
        }
    }
);

router.post("/:courseId/submit", verifyToken, validateObjectId("courseId"), async (req, res) => {
    try {
        const { answers } = req.body;
        const course = await Course.findById(req.params.courseId);
        if (!course) return res.status(404).json({ message: "Course not found." });

        const questions = course.quizQuestions || [];
        if (questions.length === 0) {
            return res.status(400).json({ message: "This course does not have quiz questions yet." });
        }

        let score = 0;
        questions.forEach((q, i) => {
            if (Array.isArray(answers) && Number(answers[i]) === q.correctIndex) {
                score += 1;
            }
        });

        const total = questions.length;
        const percentage = Math.round((score / total) * 100);
        const passed = percentage >= 70;

        const existing = await QuizResult.findOne({ trainee: req.user.id, course: course._id });
        const certificateCode = passed
            ? (existing?.certificateCode || makeCertCode())
            : existing?.certificateCode;

        const result = await QuizResult.findOneAndUpdate(
            { trainee: req.user.id, course: course._id },
            {
                trainee: req.user.id,
                course: course._id,
                score,
                total,
                percentage,
                passed: passed || Boolean(existing?.passed),
                ...(certificateCode ? { certificateCode } : {})
            },
            { upsert: true, new: true }
        ).populate("course", "code title trainingMode");

        res.json({ result });
    } catch {
        res.status(500).json({ message: "Failed to submit quiz." });
    }
});

module.exports = router;
