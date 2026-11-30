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

function handleQuizSaveError(res, error, fallbackMessage) {
    console.error(fallbackMessage, error);
    if (error?.name === "ValidationError") {
        return res.status(400).json({ message: error.message || fallbackMessage });
    }
    return res.status(500).json({ message: fallbackMessage });
}

router.get("/my-results", verifyToken, async (req, res) => {
    try {
        const results = await QuizResult.find({ trainee: req.user.id })
            .populate("course", "code title trainingMode")
            .sort({ updatedAt: -1 });
        res.json({ results });
    } catch (error) {
        console.error("Failed to load quiz results:", error);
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
        course.markModified("quizQuestions");
        await course.save({ validateModifiedOnly: true });
        res.status(201).json({ course });
    } catch (error) {
        return handleQuizSaveError(res, error, "Failed to add quiz question.");
    }
});

async function updateQuestionByIndexHandler(req, res) {
    try {
        const parsed = validateQuestionPayload(req.body);
        if (parsed.error) return res.status(400).json({ message: parsed.error });

        const qIndex = Number(req.params.questionIndex);
        if (!Number.isInteger(qIndex) || qIndex < 0) {
            return res.status(400).json({ message: "Invalid question index." });
        }

        const course = await Course.findById(req.params.courseId);
        if (!course) return res.status(404).json({ message: "Course not found." });

        const target = course.quizQuestions[qIndex];
        if (!target) return res.status(404).json({ message: "Quiz question not found." });

        target.question = parsed.data.question;
        target.options = parsed.data.options;
        target.correctIndex = parsed.data.correctIndex;
        target.points = parsed.data.points;
        target.explanation = parsed.data.explanation;

        course.markModified("quizQuestions");
        await course.save({ validateModifiedOnly: true });
        res.json({ course });
    } catch (error) {
        return handleQuizSaveError(res, error, "Failed to update quiz question.");
    }
}

router.patch(
    "/:courseId/questions/index/:questionIndex",
    verifyToken,
    requireRole("admin"),
    validateObjectId("courseId"),
    updateQuestionByIndexHandler
);

router.put(
    "/:courseId/questions/index/:questionIndex",
    verifyToken,
    requireRole("admin"),
    validateObjectId("courseId"),
    updateQuestionByIndexHandler
);

async function updateQuestionByIdHandler(req, res) {
    try {
        const parsed = validateQuestionPayload(req.body);
        if (parsed.error) return res.status(400).json({ message: parsed.error });

        const course = await Course.findById(req.params.courseId);
        if (!course) return res.status(404).json({ message: "Course not found." });

        const target =
            course.quizQuestions.id(req.params.questionId) ||
            course.quizQuestions.find((q) => String(q._id) === req.params.questionId);
        if (!target) return res.status(404).json({ message: "Quiz question not found." });

        target.question = parsed.data.question;
        target.options = parsed.data.options;
        target.correctIndex = parsed.data.correctIndex;
        target.points = parsed.data.points;
        target.explanation = parsed.data.explanation;

        course.markModified("quizQuestions");
        await course.save({ validateModifiedOnly: true });
        res.json({ course });
    } catch (error) {
        return handleQuizSaveError(res, error, "Failed to update quiz question.");
    }
}

router.patch(
    "/:courseId/questions/:questionId",
    verifyToken,
    requireRole("admin"),
    validateObjectId("courseId", "questionId"),
    updateQuestionByIdHandler
);

router.put(
    "/:courseId/questions/:questionId",
    verifyToken,
    requireRole("admin"),
    validateObjectId("courseId", "questionId"),
    updateQuestionByIdHandler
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
        course.markModified("quizQuestions");
        await course.save({ validateModifiedOnly: true });
        res.json({ course });
    } catch (error) {
        return handleQuizSaveError(res, error, "Failed to reorder quiz questions.");
    }
});

router.delete(
    "/:courseId/questions/index/:questionIndex",
    verifyToken,
    requireRole("admin"),
    validateObjectId("courseId"),
    async (req, res) => {
        try {
            const qIndex = Number(req.params.questionIndex);
            if (!Number.isInteger(qIndex) || qIndex < 0) {
                return res.status(400).json({ message: "Invalid question index." });
            }

            const course = await Course.findById(req.params.courseId);
            if (!course) return res.status(404).json({ message: "Course not found." });
            if (qIndex >= course.quizQuestions.length) {
                return res.status(404).json({ message: "Quiz question not found." });
            }

            course.quizQuestions.splice(qIndex, 1);
            course.markModified("quizQuestions");
            await course.save({ validateModifiedOnly: true });
            res.json({ course });
        } catch (error) {
            return handleQuizSaveError(res, error, "Failed to delete quiz question.");
        }
    }
);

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
            course.markModified("quizQuestions");
            await course.save({ validateModifiedOnly: true });
            res.json({ course });
        } catch (error) {
            return handleQuizSaveError(res, error, "Failed to delete quiz question.");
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
    } catch (error) {
        console.error("Failed to submit quiz:", error);
        res.status(500).json({ message: "Failed to submit quiz." });
    }
});

module.exports = router;
