const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const Course = require("./models/Course");
const {
    AFA_QUIZ,
    PALS_QUIZ,
    BLS_ACLS_QUIZ,
    BLS_QUIZ,
    EMTB_QUIZ
} = require("./grtiCourseQuizzes");
const { GRTI_COURSE_MATERIALS } = require("./grtiCourseMaterials");

const OFFICIAL_COURSES = [
    {
        code: "AFA",
        title: "Advanced First Aid (On-Site / Short Course)",
        trainingMode: "Office Training",
        modulesCount: 2,
        price: 3000,
        materials: GRTI_COURSE_MATERIALS.AFA,
        quizQuestions: AFA_QUIZ
    },
    {
        code: "PALS",
        title: "Pediatric Advanced Life Support (On-Site / Short Course)",
        trainingMode: "Office Training",
        modulesCount: 2,
        price: 4000,
        materials: GRTI_COURSE_MATERIALS.PALS,
        quizQuestions: PALS_QUIZ
    },
    {
        code: "BLS-ACLS",
        title: "Basic Life Support and Advanced Cardiovascular Life Support (On-Site / Short Course)",
        trainingMode: "Office Training",
        modulesCount: 2,
        price: 4000,
        materials: GRTI_COURSE_MATERIALS["BLS-ACLS"],
        quizQuestions: BLS_ACLS_QUIZ
    },
    {
        code: "BLS",
        title: "Basic Life Support (CPR and AED) (On-Site / Training)",
        trainingMode: "Office Training",
        modulesCount: 1,
        price: 2500,
        materials: GRTI_COURSE_MATERIALS.BLS,
        quizQuestions: BLS_QUIZ
    },
    {
        code: "EMT-B",
        title: "Emergency Medical Technician - Basic (On-Site / Training)",
        trainingMode: "Office Training",
        modulesCount: 30,
        price: 30000,
        materials: GRTI_COURSE_MATERIALS["EMT-B"],
        quizQuestions: EMTB_QUIZ
    },
    {
        code: "BLS-ONL",
        title: "Basic Life Support (CPR and AED) - Online (Zoom)",
        trainingMode: "Virtual Training",
        modulesCount: 1,
        price: 2500,
        materials: GRTI_COURSE_MATERIALS["BLS-ONL"],
        quizQuestions: BLS_QUIZ
    },
    {
        code: "BLS-ACLS-ONL",
        title: "Basic Life Support and ACLS - Online (Zoom)",
        trainingMode: "Virtual Training",
        modulesCount: 2,
        price: 4000,
        materials: GRTI_COURSE_MATERIALS["BLS-ACLS-ONL"],
        quizQuestions: BLS_ACLS_QUIZ
    },
    {
        code: "PALS-ONL",
        title: "Pediatric Advanced Life Support - Online (Zoom)",
        trainingMode: "Virtual Training",
        modulesCount: 2,
        price: 4000,
        materials: GRTI_COURSE_MATERIALS["PALS-ONL"],
        quizQuestions: PALS_QUIZ
    },
    {
        code: "AFA-ONL",
        title: "Advanced First Aid - Online (Zoom)",
        trainingMode: "Virtual Training",
        modulesCount: 2,
        price: 3000,
        materials: GRTI_COURSE_MATERIALS["AFA-ONL"],
        quizQuestions: AFA_QUIZ
    }
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    const officialCodes = OFFICIAL_COURSES.map((c) => c.code);
    await Course.deleteMany({ code: { $nin: officialCodes } });

    for (const item of OFFICIAL_COURSES) {
        const existing = await Course.findOne({ code: item.code });
        if (!existing) {
            await Course.create(item);
            continue;
        }

        existing.title = item.title;
        existing.trainingMode = item.trainingMode;
        existing.modulesCount = item.modulesCount;
        existing.price = item.price;
        existing.quizQuestions = item.quizQuestions;

        // Upsert official PDF learning materials without breaking existing _ids or deleting Admin uploads
        for (const seedMat of item.materials) {
            const match = existing.materials.find(
                (m) => m.fileName === seedMat.fileName || m.link === seedMat.link
            );
            if (match) {
                match.title = seedMat.title;
                match.format = seedMat.format;
                match.link = seedMat.link;
                match.fileName = seedMat.fileName;
                match.mimeType = seedMat.mimeType;
            } else {
                existing.materials.unshift(seedMat);
            }
        }

        await existing.save();
    }

    const total = await Course.countDocuments();
    console.log(
        `Synced 9 official GRTI courses with distinct PDF learning materials and 10-item quizzes. Total courses in MongoDB: ${total}`
    );
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
