const AFA_QUIZ = [
    {
        question: "Who is the Advanced First Aid (AFA) program primarily designed for?",
        options: [
            "Non-EMS responders such as corporate, government, security, and lifeguard teams",
            "Board-certified emergency physicians only",
            "Pediatric intensive care unit surgeons",
            "Hospital pharmacy technicians only"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "AFA is designed for non-EMS responders needing more training than Basic First Aid but not to EMR level."
    },
    {
        question: "What is the participant pre-requisite for Advanced First Aid if BLS is not incorporated into the class?",
        options: [
            "Current, valid professional-level BLS certification",
            "280 hours of EMT-B didactic training",
            "Advanced ECG interpretation license",
            "No prior certification is ever mentioned"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Participants must hold a current, valid professional-level BLS certification if not included in the class."
    },
    {
        question: "How long is the certification validity for the Advanced First Aid course?",
        options: ["6 months", "1 year", "2 years", "5 years"],
        correctIndex: 2,
        points: 1,
        explanation: "Course highlights specify a 2-year certification."
    },
    {
        question: "Which of the following is a core class topic in Advanced First Aid?",
        options: [
            "Airway Management and Rescue Breathing",
            "Hazardous Materials Highway Extrication",
            "Basic Resuscitation Pharmacology for Bradycardia",
            "Air Medical Evacuation"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "AFA covers Airway Management and Rescue Breathing alongside assessment and injury care."
    },
    {
        question: "Which topic prepares responders to handle multiple patients at a single scene in Advanced First Aid?",
        options: [
            "Multiple-Casualty Incidents and Principles of Triage",
            "Pediatric Intensive Care Pharmacology",
            "Crime Scene Preservation",
            "EMS Response to Terrorism"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Multiple-Casualty Incidents and Principles of Triage is a core AFA class topic."
    },
    {
        question: "Which body-system topic introduces learners to human structure in Advanced First Aid?",
        options: [
            "Introduction to Anatomy",
            "Principles of Pathophysiology",
            "Hematologic and Renal Emergencies",
            "Geriatric Pharmacology"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "AFA begins with Introduction to Anatomy."
    },
    {
        question: "Which injury topics are included in the Advanced First Aid class outline?",
        options: [
            "Soft Tissue, Muscle & Bone, and Head & Spine injuries",
            "Only minor paper cuts and sunburn",
            "Only cardiac arrhythmias",
            "Surgical wound suturing only"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "AFA covers Soft Tissue Injuries and Shock, Muscle and Bone Injuries, and Head and Spine injuries."
    },
    {
        question: "What safe patient-handling topic is taught in Advanced First Aid?",
        options: [
            "Principles of Lifting, Moving and Positioning",
            "Ambulance Highway Operations",
            "Vehicle Extrication",
            "ECG Lead Placement"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Principles of Lifting, Moving and Positioning is included in the AFA outline."
    },
    {
        question: "Which special emergency situation is included in the Advanced First Aid topics list?",
        options: ["Childbirth", "Open-heart surgery", "Radiation therapy", "Dental anesthesia"],
        correctIndex: 0,
        points: 1,
        explanation: "Childbirth is explicitly listed among the Advanced First Aid class topics."
    },
    {
        question: "What type of instructional materials are highlighted for the Advanced First Aid course?",
        options: [
            "Full-color printed materials and clear, concise course content",
            "Audio-only cassette recordings",
            "Handwritten notes without manuals",
            "Unstructured self-study without materials"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Course highlights include full-color printed materials and clear, concise course content."
    }
];

const PALS_QUIZ = [
    {
        question: "Who is the Pediatric Advanced Life Support (PALS) course intended for?",
        options: [
            "Trained healthcare providers directing or participating in pediatric cardiopulmonary emergencies",
            "Laypersons with no prior medical training",
            "Corporate security guards only",
            "Vehicle mechanics and drivers"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "PALS is an expert-level course for trained healthcare providers managing resuscitation emergencies in children."
    },
    {
        question: "Which pre-requisite skill must all PALS participants already be able to perform?",
        options: [
            "Perform high-quality pediatric basic life support (PBLS)",
            "Operate heavy rescue cranes",
            "Perform surgical appendectomies",
            "Manage corporate fire extinguishers only"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Participants must be previously trained in high-quality PBLS, basic ECG interpretation, and resuscitation pharmacology."
    },
    {
        question: "How many Continuing Education Hours (CEH) are awarded for initial PALS training?",
        options: ["6.25 CEH", "10.0 CEH", "14.0 CEH", "24.0 CEH"],
        correctIndex: 2,
        points: 1,
        explanation: "PALS provides 14.0 CEH for initial training and 6.25 CEH for renewal training."
    },
    {
        question: "How many Continuing Education Hours (CEH) are awarded for PALS renewal training?",
        options: ["2.0 CEH", "6.25 CEH", "14.0 CEH", "20.0 CEH"],
        correctIndex: 1,
        points: 1,
        explanation: "Renewal training provides 6.25 CEH."
    },
    {
        question: "Through which accrediting bodies are PALS Continuing Education Hours provided?",
        options: [
            "HSI, accredited by CAPCE",
            "Department of Agriculture only",
            "Maritime Fishing Council",
            "Local Barangay Council"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "EMS CEH are provided through HSI, accredited by CAPCE."
    },
    {
        question: "How long is the PALS certification valid?",
        options: ["1 year", "2 years", "3 years", "5 years"],
        correctIndex: 1,
        points: 1,
        explanation: "Course highlights specify a 2-year certification."
    },
    {
        question: "Which two heart-rate rhythm emergencies are covered in PALS class topics?",
        options: [
            "Bradycardias and Tachycardias",
            "Only normal sinus rhythm",
            "Musculoskeletal fractures",
            "Sunstroke and frostbite"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "PALS class topics explicitly include Bradycardias, Tachycardias, Shock, and Cardiac Arrest."
    },
    {
        question: "Which pre-requisite diagnostic skill is required before taking PALS?",
        options: [
            "Read and interpret basic electrocardiograms (ECGs)",
            "Perform MRI brain scans",
            "Interpret dental X-rays",
            "Conduct blood typing lab tests"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Participants must be able to read and interpret basic ECGs."
    },
    {
        question: "What learning format does PALS use according to the course details?",
        options: [
            "CAPCE-approved, scenario (case-based) continuing education",
            "Silent reading only without scenarios",
            "Non-medical office orientation",
            "Practicum-free self-reading"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "PALS is a CAPCE-approved, scenario (case-based) course with real-life scenario videos."
    },
    {
        question: "Which topic focuses on equipment familiarity and collaboration in PALS?",
        options: [
            "Simulation Equipment Orientation & High-Quality Skills and Teamwork",
            "Crime Scene Preservation",
            "Vehicle Extrication",
            "Childbirth Delivery"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "PALS includes Simulation Equipment Orientation and High-Quality Skills and Teamwork."
    }
];

const BLS_ACLS_QUIZ = [
    {
        question: "What does ACLS stand for in the BLS/ACLS course?",
        options: [
            "Advanced Cardiovascular Life Support",
            "Automated Clinical Lab Systems",
            "Acute Care Life Saving",
            "Ambulance Care & Logistics Service"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "ACLS stands for Advanced Cardiovascular Life Support."
    },
    {
        question: "What key elements does the ACLS course highlight?",
        options: [
            "Team dynamics, communication, systems of care, and immediate post-cardiac-arrest care",
            "Only solo wound bandaging",
            "Office ergonomics and posture",
            "Fire extinguisher inspection"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "ACLS highlights team dynamics and communication, systems of care, and immediate post-cardiac-arrest care."
    },
    {
        question: "Which international guidelines does the BLS/ACLS outline reflect?",
        options: [
            "ASHI / American Heart Association / ILCOR Guidelines",
            "Local Traffic Enforcement Manual",
            "International Maritime Fishing Code",
            "ISO Building Construction Code"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "The outline reflects science from the ASHI / AHA / ILCOR Guidelines."
    },
    {
        question: "Which airway and breathing tools are included in Basic Life Support skills under BLS/ACLS?",
        options: [
            "Effective chest compressions, bag-mask device, and AED",
            "Stethoscope only",
            "Surgical scalpel and sutures",
            "Splints and slings only"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "BLS skills include effective chest compressions, use of a bag-mask device, and use of an AED."
    },
    {
        question: "Which acute cardiovascular and neurological conditions are covered in the BLS/ACLS outline?",
        options: [
            "Acute Coronary Syndrome (ACS) and stroke",
            "Sports ankle sprains only",
            "Food poisoning only",
            "Mild seasonal allergies"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "The outline covers Management of Acute Coronary Syndrome (ACS) and stroke."
    },
    {
        question: "What peri-arrest condition is specifically mentioned in the BLS/ACLS outline?",
        options: [
            "Symptomatic bradycardia",
            "Mild dehydration",
            "Simple nosebleed",
            "Minor skin abrasion"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Recognition and early management of peri-arrest conditions such as symptomatic bradycardia is included."
    },
    {
        question: "Besides airway management, what medication-related area does ACLS cover?",
        options: [
            "Related pharmacology",
            "Herbal supplements",
            "Cosmetic dermatology",
            "Agricultural chemicals"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "ACLS covers airway management and related pharmacology."
    },
    {
        question: "What team roles are emphasized in the resuscitation team dynamics topic?",
        options: [
            "Effective communication as both a member and leader of a resuscitation team",
            "Working completely independently without speaking",
            "Administrative billing only",
            "Equipment warehousing only"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "The course stresses effective communication as a member and leader of a resuscitation team."
    },
    {
        question: "Which emergency arrests are trainees trained to recognize and manage early in BLS/ACLS?",
        options: [
            "Respiratory and cardiac arrest",
            "Only minor fainting",
            "Only dental emergencies",
            "Only musculoskeletal cramps"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Recognition and early management of respiratory and cardiac arrest is a core objective."
    },
    {
        question: "What is the course fee for the BLS and ACLS short course?",
        options: ["PHP 2,500.00", "PHP 3,000.00", "PHP 4,000.00", "PHP 30,000.00"],
        correctIndex: 2,
        points: 1,
        explanation: "Both On-Site and Online BLS/ACLS courses are PHP 4,000.00."
    }
];

const BLS_QUIZ = [
    {
        question: "When is Basic Life Support (BLS) required according to the course details?",
        options: [
            "To revive or sustain a person in cardiac arrest, respiratory failure, drowning, or heart attack",
            "Only for routine annual physical checkups",
            "Only for surgical anesthesia",
            "For administrative office filing"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "BLS is required to revive, resuscitate, or sustain a person whose breathing or heartbeat is compromised."
    },
    {
        question: "What is the definition of First Aid provided in the BLS course details?",
        options: [
            "Immediate and temporary care given to an accident or sudden illness victim before a physician arrives",
            "Long-term hospital surgery",
            "Permanent prescription medication therapy",
            "Laboratory diagnostic testing"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "First aid is immediate and temporary care given before the services of a physician are obtained."
    },
    {
        question: "Which Philippine government agency's Basic Life Support and First Aid requirements can this course satisfy?",
        options: [
            "Department of Labor and Employment (DOLE)",
            "Department of Tourism",
            "Department of Finance",
            "Department of Agriculture"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "The course can suffice for DOLE Basic Life Support and First Aid Training requirements."
    },
    {
        question: "Which three international organizations accredit this BLS (CPR and AED) course?",
        options: [
            "ASHI, ECSI, and IADC",
            "FIFA, FIBA, and IOC",
            "UNESCO, WTO, and IMF",
            "FAA, NASA, and NOAA"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "The course is accredited by ASHI, ECSI, and IADC."
    },
    {
        question: "What minimum number of participants is required for GRTI in-house or onsite company/hospital training?",
        options: ["3 participants", "5 participants", "10 participants", "50 participants"],
        correctIndex: 2,
        points: 1,
        explanation: "In-house/onsite training anywhere in Luzon, Visayas, or Mindanao requires a minimum of 10 participants."
    },
    {
        question: "What does AED stand for in Basic Life Support (CPR and AED)?",
        options: [
            "Automated External Defibrillator",
            "Advanced Emergency Diagnostics",
            "Airway Extraction Device",
            "Acute Emergency Drug"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "AED stands for Automated External Defibrillator, used alongside CPR compressions."
    },
    {
        question: "Where is this combined BLS and First Aid course useful for healthcare providers?",
        options: [
            "At work, at home, and in long-term care facilities",
            "Only inside ambulances",
            "Only in offshore oil rigs",
            "Only in pediatric ICUs"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Course details state it is useful for healthcare providers at work, at home, and in long-term care facilities."
    },
    {
        question: "Which regions in the Philippines can GRTI conduct onsite BLS training?",
        options: [
            "Luzon, Visayas, and Mindanao",
            "Metro Manila only",
            "Cavite and Las Piñas only",
            "Luzon only"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "GRTI offers onsite training anywhere in the Philippines (Luzon, Visayas, Mindanao)."
    },
    {
        question: "What is the course fee for Basic Life Support (CPR and AED)?",
        options: ["PHP 1,500.00", "PHP 2,500.00", "PHP 3,000.00", "PHP 4,000.00"],
        correctIndex: 1,
        points: 1,
        explanation: "Both On-Site and Online BLS (CPR and AED) courses cost PHP 2,500.00."
    },
    {
        question: "What two key certifications are combined in this BLS training?",
        options: [
            "Basic Life Support and First Aid",
            "EMT-B and Offshore Medic",
            "PALS and Rope Rescue",
            "ACLS and Fire Safety"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "It is a combined Basic Life Support and First Aid certification course."
    }
];

const EMTB_QUIZ = [
    {
        question: "Who is the Emergency Medical Technician - Basic (EMT-B) course designed for?",
        options: [
            "Entry-level pre-hospital emergency care providers",
            "Hospital accounting staff",
            "Non-medical office receptionists",
            "Licensed neurosurgeons only"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "EMT-B focuses on entry-level pre-hospital emergency care providers."
    },
    {
        question: "How many total hours of didactic and practicum training compose the EMT-B course?",
        options: [
            "280 hours didactic and 400 hours practicum",
            "40 hours didactic and 40 hours practicum",
            "100 hours didactic and 100 hours practicum",
            "16 hours didactic only"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "EMT-B consists of 280 hours didactic and 400 hours practicum."
    },
    {
        question: "Which patient-care skills are taught in the EMT-B program?",
        options: [
            "Vital signs, bandaging, immobilization, stabilization, and patient transportation",
            "Only clerical filing",
            "Only laboratory blood analysis",
            "Only pediatric vaccination"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Participants learn vital signs, bandaging, immobilization, stabilization, and transportation."
    },
    {
        question: "What must EMT-B participants be able to do when endorsing patients to hospital providers?",
        options: [
            "Communicate and document their patient care accurately",
            "Leave without giving any handover report",
            "Perform major surgery in the ER",
            "Discharge patients independently"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Participants learn to communicate and document patient care when endorsing to hospital providers."
    },
    {
        question: "Which topic is part of the Foundations of EMT-B Practice?",
        options: [
            "Medical, Legal, and Ethical Issues",
            "Highway Vehicle Extrication",
            "Air Medical Evacuation",
            "Hazardous Materials Operations"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Medical, Legal, and Ethical Issues is under Foundations of EMT-B Practice."
    },
    {
        question: "Which assessment step is taught under Fundamentals of EMT-B Practice?",
        options: [
            "Scene Size-up and The Primary Assessment",
            "Only post-hospital billing",
            "Only long-term physical therapy",
            "Only dietary planning"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Fundamentals of EMT-B Practice includes Scene Size-up, Primary Assessment, Trauma/Medical Assessment, and Reassessment."
    },
    {
        question: "Which Part of Principles of Clinical Practice covers Bleeding, Shock, and Soft Tissue Trauma?",
        options: [
            "Part 3 – Trauma Emergencies",
            "Part 1 – Airway Respiration",
            "Part 2 – Medical Emergencies",
            "Part 4 – Special Populations"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Part 3 covers Trauma Emergencies including Bleeding and Shock, Soft Tissue, Musculoskeletal, Chest/Abdominal, Head/Neck/Spine, and Environmental."
    },
    {
        question: "Which populations are covered under Part 4 – Special Populations?",
        options: [
            "Obstetric/Gynecologic, Pediatric, Geriatric, and Patients with Special Challenges",
            "Only adult athletes",
            "Only military pilots",
            "Only office employees"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Part 4 covers OB/GYN, Pediatric, Geriatric, Patients with Special Challenges, and Air Medical Evacuation."
    },
    {
        question: "Which operations are included under Ambulance Operations in EMT-B?",
        options: [
            "EMS Operations, Hazardous Materials, Multiple-Casualty Incidents, Highway Safety & Vehicle Extrication, and EMS Response to Terrorism",
            "Only ambulance washing and fueling",
            "Only hospital cafeteria logistics",
            "Only office scheduling"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "Ambulance Operations covers EMS Operations, HazMat, MCI/Incident Management, Highway Safety & Vehicle Extrication, and EMS Response to Terrorism."
    },
    {
        question: "What are the three Advancement Topics listed at the end of the EMT-B outline?",
        options: [
            "Basic Life Support, Advanced Cardiovascular Life Support, and International Trauma Life Support",
            "Anatomy, Physiology, and Pathophysiology",
            "Documentation, Communication, and Pharmacology",
            "Childbirth, Triage, and Lifting"
        ],
        correctIndex: 0,
        points: 1,
        explanation: "The Advancement Topics are BLS, ACLS, and ITLS."
    }
];

module.exports = {
    AFA_QUIZ,
    PALS_QUIZ,
    BLS_ACLS_QUIZ,
    BLS_QUIZ,
    EMTB_QUIZ
};
