const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
    referenceCode: { type: String, unique: true, sparse: true, trim: true },
    trainee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    schedule: { type: mongoose.Schema.Types.ObjectId, ref: "Schedule", required: true },
    trainingMode: { type: String, default: "Office Training" },
    notes: { type: String, default: "" },
    status: { type: String, enum: ["Pending", "Confirmed", "Cancelled"], default: "Pending" },
    attendance: { type: String, enum: ["Pending", "Present", "Absent"], default: "Pending" },
    paymentStatus: { type: String, enum: ["Unpaid", "Submitted", "Verified"], default: "Unpaid" },
    paymentReference: { type: String, default: "", trim: true },
    receiptUrl: { type: String, default: "", trim: true }
}, { timestamps: true });

module.exports = mongoose.model("Reservation", reservationSchema);
