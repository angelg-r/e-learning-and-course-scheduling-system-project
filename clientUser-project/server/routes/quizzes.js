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

function validateQuestionPayload(body) {
    const { question, options, correctIndex, points, explanation } = body || {};
    if (!isNonEmptyString(question, 500)) {
        return { error: "Question prompt is required (max 500 characters)." };
    }
    if (!Array.isArray(options) || options.length < 2) {
        return { error: "At least 2 non-empty answer options are required." };
    }
    const cleanedOptions = options.map((o) => String(o || "").trim()).filter(Boolean);
    if (cleanedOptions.length < 2) {
        return { error: "At least 2 non-empty answer options are required." };
    }
    const idx = Number(correctIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= cleanedOptions.length) {
        return { error: "Please select a valid correct answer option." };
    }
    const parsedPoints = Number(points);
    const finalPoints = Number.isInteger(parsedPoints) && parsedPoints >= 1 && parsedPoints <= 100 ? parsedPoints : 1;
    const finalExplanation = typeof explanation === "string" ? explanation.trim().slice(0, 500) : "";

    return {
        data: {
            question: question.trim(),
            options: cleanedOptions,
            correctIndex: idx,
            points: finalPoints,
            explanation: finalExplanation
        }
    };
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
        const parsed = validateQuestionPayload(req.body);
        if (parsed.error) return res.status(400).json({ message: parsed.error });

        const course = await Course.findById(req.params.courseId);
        if (!course) return res.status(404).json({ message: "Course not found." });

        course.quizQuestions.push(parsed.data);
        await course.save();
        res.status(201).json({ course });
    } catch {
        res.status(500).json({ message: "Failed to add quiz question." });
    }
});

router.patch(
    "/:courseId/questions/:questionId",
    verifyToken,
    requireRole("admin"),
    validateObjectId("courseId", "questionId"),
    async (req, res) => {
        try {
            const parsed = validateQuestionPayload(req.body);
            if (parsed.error) return res.status(400).json({ message: parsed.error });

            const course = await Course.findById(req.params.courseId);
            if (!course) return res.status(404).json({ message: "Course not found." });

            const target = course.quizQuestions.id(req.params.questionId);
            if (!target) return res.status(404).json({ message: "Quiz question not found." });

            target.question = parsed.data.question;
            target.options = parsed.data.options;
            target.correctIndex = parsed.data.correctIndex;
            target.points = parsed.data.points;
            target.explanation = parsed.data.explanation;

            await course.save();
            res.json({ course });
        } catch {
            res.status(500).json({ message: "Failed to update quiz question." });
        }
    }
);

router.patch("/:courseId/reorder", verifyToken, requireRole("admin"), validateObjectId("courseId"), async (req, res) => {
    try {
        const fromIndex = Number(req.body?.fromIndex);
        const toIndex = Number(req.body?.toIndex);

        const course = await Course.findById(req.params.courseId);
        if (!course) return res.status(404).json({ message: "Course not found." });

        const list = course.quizQuestions || [];
        if (
            !Number.isInteger(fromIndex) ||
            !Number.isInteger(toIndex) ||
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= list.length ||
            toIndex >= list.length
        ) {
            return res.status(400).json({ message: "Invalid question indices for reordering." });
        }

        const [moved] = list.splice(fromIndex, 1);
        list.splice(toIndex, 0, moved);
        await course.save();
        res.json({ course });
    } catch {
        res.status(500).json({ message: "Failed to reorder quiz questions." });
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
        let total = 0;
        questions.forEach((q, i) => {
            const pts = Number(q.points) > 0 ? Number(q.points) : 1;
            total += pts;
            if (Array.isArray(answers) && Number(answers[i]) === q.correctIndex) {
                score += pts;
            }
        });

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
