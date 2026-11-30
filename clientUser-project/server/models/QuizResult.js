const mongoose = require("mongoose");

const quizResultSchema = new mongoose.Schema({
    trainee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    score: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    passed: { type: Boolean, default: false },
    certificateCode: { type: String, trim: true }
}, { timestamps: true });

quizResultSchema.index({ trainee: 1, course: 1 }, { unique: true });

module.exports = mongoose.model("QuizResult", quizResultSchema);
