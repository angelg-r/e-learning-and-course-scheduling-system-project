const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const Course = require("./models/Course");

const OFFICIAL_COURSES = [
    { code: "ITLS", title: "International Trauma Life Support (ITLS)", trainingMode: "Office Training", modulesCount: 2, price: 15000 },
    { code: "HSE-OM", title: "HSE Offshore Medic Course", trainingMode: "Office Training", modulesCount: 14, price: 30000 },
    { code: "BLS-ACLS", title: "BLS/ACLS Course", trainingMode: "Office Training", modulesCount: 2, price: 4000 },
    { code: "PALS", title: "Pediatric Advanced Life Support Course (PALS)", trainingMode: "Office Training", modulesCount: 2, price: 5000 },
    { code: "BLS", title: "Basic Life Support (CPR & AED)", trainingMode: "Office Training", modulesCount: 1, price: 2000 },
    { code: "MHW", title: "Mental Health and Well-being", trainingMode: "Virtual Training", modulesCount: 1, price: 3000 },
    { code: "EMR", title: "Emergency Medical Response (EMR)", trainingMode: "Office Training", modulesCount: 5, price: 15000 },
    { code: "BWSR", title: "Basic Water Safety and Rescue", trainingMode: "Group Training", modulesCount: 3, price: 6000 },
    { code: "ICBP", title: "Infection Control / Blood Borne Pathogen", trainingMode: "Virtual Training", modulesCount: 1, price: 3000 },
    { code: "EMT-B", title: "Emergency Medical Technician - Basic (EMT-B)", trainingMode: "Office Training", modulesCount: 30, price: 30000 },
    { code: "BWSD", title: "Basic Wound Suturing and Dressing", trainingMode: "Office Training", modulesCount: 1, price: 3000 },
    { code: "BFST", title: "Basic Fire Safety Training", trainingMode: "Group Training", modulesCount: 1, price: 3000 },
    { code: "SFAT", title: "Standard First Aid Training", trainingMode: "Office Training", modulesCount: 1, price: 2000 },
    { code: "HARR", title: "High Angle Rescue (Rope Rescue)", trainingMode: "Group Training", modulesCount: 3, price: 10000 },
    { code: "EVOT", title: "Transport for Emergency Vehicle Operation Training", trainingMode: "Group Training", modulesCount: 2, price: 6000 },
    { code: "DMERT", title: "Disaster Management and Emergency Response Training", trainingMode: "Group Training", modulesCount: 1, price: 4000 },
    { code: "AETN", title: "Accident and Emergency Trauma for Nurses", trainingMode: "Office Training", modulesCount: 2, price: 3500 },
    { code: "EEMT", title: "Emergency Evacuation Management Training", trainingMode: "Group Training", modulesCount: 1, price: 1500 }
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    for (const item of OFFICIAL_COURSES) {
        await Course.findOneAndUpdate(
            { code: item.code },
            { $setOnInsert: item },
            { upsert: true, new: true }
        );
    }
    const total = await Course.countDocuments();
    console.log(`Seeded official GRTI courses. Total courses in MongoDB: ${total}`);
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
