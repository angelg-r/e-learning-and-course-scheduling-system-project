const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const Course = require("../models/Course");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const { validateObjectId, isNonEmptyString, isSafeUrl } = require("../utils/security");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads", "materials");
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_EXTENSIONS = new Set([".pdf", ".mp4", ".webm", ".ppt", ".pptx"]);

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60);
        cb(null, `${Date.now()}-${base || "material"}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB max
    fileFilter: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext)) {
            return cb(new Error("Only .pdf, .mp4, .webm, .ppt, and .pptx files are allowed."));
        }
        return cb(null, true);
    }
});

router.get("/", verifyToken, async (_req, res) => {
    try {
        const courses = await Course.find().sort({ createdAt: -1 });
        res.json({ courses });
    } catch {
        res.status(500).json({ message: "Failed to load courses." });
    }
});

router.post("/", verifyToken, requireRole("admin"), async (req, res) => {
    try {
        const { code, title, trainingMode, modulesCount, price } = req.body;
        if (!isNonEmptyString(code, 40) || !isNonEmptyString(title, 150)) {
            return res.status(400).json({ message: "Course code and title are required." });
        }

        const course = await Course.create({
            code: code.trim(),
            title: title.trim(),
            trainingMode: typeof trainingMode === "string" ? trainingMode.trim() : undefined,
            modulesCount: Number.isFinite(Number(modulesCount)) ? Number(modulesCount) : undefined,
            price: Number.isFinite(Number(price)) && Number(price) >= 0 ? Number(price) : 0
        });
        res.status(201).json({ course });
    } catch (error) {
        res.status(400).json({ message: error.message || "Could not create course." });
    }
});

router.patch("/:id", verifyToken, requireRole("admin"), validateObjectId("id"), async (req, res) => {
    try {
        const { code, title, trainingMode, modulesCount, price } = req.body;
        if (!isNonEmptyString(code, 40) || !isNonEmptyString(title, 150)) {
            return res.status(400).json({ message: "Course code and title are required." });
        }

        const updated = await Course.findByIdAndUpdate(
            req.params.id,
            {
                code: code.trim(),
                title: title.trim(),
                trainingMode: typeof trainingMode === "string" ? trainingMode.trim() : undefined,
                modulesCount: Number.isFinite(Number(modulesCount)) ? Number(modulesCount) : undefined,
                price: Number.isFinite(Number(price)) && Number(price) >= 0 ? Number(price) : 0
            },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: "Course not found." });
        res.json({ course: updated });
    } catch (error) {
        res.status(400).json({ message: error.message || "Could not update course." });
    }
});

router.delete("/:id", verifyToken, requireRole("admin"), validateObjectId("id"), async (req, res) => {
    try {
        const deleted = await Course.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Course not found." });
        res.json({ message: "Course deleted." });
    } catch {
        res.status(500).json({ message: "Failed to delete course." });
    }
});

router.post(
    "/:id/materials",
    verifyToken,
    requireRole("admin"),
    validateObjectId("id"),
    upload.single("file"),
    async (req, res) => {
        try {
            const { title, format, link } = req.body;
            if (!isNonEmptyString(title, 150)) {
                return res.status(400).json({ message: "A valid material title is required." });
            }

            let materialLink = "";
            let fileName = "";
            let mimeType = "";

            if (req.file) {
                materialLink = `${req.protocol}://${req.get("host")}/uploads/materials/${req.file.filename}`;
                fileName = req.file.originalname;
                mimeType = req.file.mimetype;
            } else if (isSafeUrl(link)) {
                materialLink = link.trim();
            } else {
                return res.status(400).json({
                    message: "Please upload a .pdf, .mp4, .webm, or .ppt/.pptx file."
                });
            }

            const course = await Course.findById(req.params.id);
            if (!course) return res.status(404).json({ message: "Course not found." });

            course.materials.unshift({
                title: title.trim(),
                format: typeof format === "string" ? format.trim() : undefined,
                link: materialLink,
                fileName: fileName || undefined,
                mimeType: mimeType || undefined,
                uploadedBy: req.user.id
            });
            await course.save();
            res.status(201).json({ course });
        } catch (error) {
            res.status(400).json({ message: error.message || "Failed to add material." });
        }
    }
);

router.delete(
    "/:id/materials/:materialId",
    verifyToken,
    requireRole("admin"),
    validateObjectId("id", "materialId"),
    async (req, res) => {
        try {
            const course = await Course.findById(req.params.id);
            if (!course) return res.status(404).json({ message: "Course not found." });

            const target = course.materials.find((m) => String(m._id) === req.params.materialId);
            if (target?.link && target.link.includes("/uploads/materials/")) {
                const storedName = path.basename(target.link.split("?")[0]);
                const filePath = path.join(uploadDir, storedName);
                fs.promises.unlink(filePath).catch(() => null);
            }

            course.materials = course.materials.filter((m) => String(m._id) !== req.params.materialId);
            await course.save();
            res.json({ course });
        } catch {
            res.status(500).json({ message: "Failed to remove material." });
        }
    }
);

module.exports = router;
