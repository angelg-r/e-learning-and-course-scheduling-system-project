const mongoose = require("mongoose");

const contactInquirySchema = new mongoose.Schema({
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    courseInterest: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ["New", "Reviewed"], default: "New" }
}, { timestamps: true });

module.exports = mongoose.model("ContactInquiry", contactInquirySchema);
