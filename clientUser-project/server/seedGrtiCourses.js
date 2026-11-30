const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const Course = require("./models/Course");

const OFFICIAL_COURSES = [
    { code: "AFA", title: "Advanced First Aid (On-Site / Short Course)", trainingMode: "Office Training", modulesCount: 2, price: 3000 },
    { code: "PALS", title: "Pediatric Advanced Life Support (On-Site / Short Course)", trainingMode: "Office Training", modulesCount: 2, price: 4000 },
    { code: "BLS-ACLS", title: "Basic Life Support and Advanced Cardiovascular Life Support (On-Site / Short Course)", trainingMode: "Office Training", modulesCount: 2, price: 4000 },
    { code: "BLS", title: "Basic Life Support (CPR and AED) (On-Site / Training)", trainingMode: "Office Training", modulesCount: 1, price: 2500 },
    { code: "EMT-B", title: "Emergency Medical Technician - Basic (On-Site / Training)", trainingMode: "Office Training", modulesCount: 30, price: 30000 },
    { code: "BLS-ONL", title: "Basic Life Support (CPR and AED) - Online (Zoom)", trainingMode: "Virtual Training", modulesCount: 1, price: 2500 },
    { code: "BLS-ACLS-ONL", title: "Basic Life Support and ACLS - Online (Zoom)", trainingMode: "Virtual Training", modulesCount: 2, price: 4000 },
    { code: "PALS-ONL", title: "Pediatric Advanced Life Support - Online (Zoom)", trainingMode: "Virtual Training", modulesCount: 2, price: 4000 },
    { code: "AFA-ONL", title: "Advanced First Aid - Online (Zoom)", trainingMode: "Virtual Training", modulesCount: 2, price: 3000 }
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    const officialCodes = OFFICIAL_COURSES.map((c) => c.code);
    await Course.deleteMany({ code: { $nin: officialCodes } });

    for (const item of OFFICIAL_COURSES) {
        await Course.findOneAndUpdate(
            { code: item.code },
            { $set: item },
            { upsert: true, new: true }
        );
    }
    const total = await Course.countDocuments();
    console.log(`Synced 9 recent official GRTI courses. Total courses in MongoDB: ${total}`);
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
