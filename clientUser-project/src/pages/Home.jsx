import { useState } from 'react'
import { NavLink } from 'react-router'
import './ContentSections.css'

const PARTNERS = [
    { code: 'ASHI', sub: 'American Safety & Health Inst.' },
    { code: 'ITLS', sub: 'Int. Trauma Life Support (PH)' },
    { code: 'IBOEHS', sub: 'Int. Board of Env., Safety & Health' },
    { code: 'PRC', sub: 'CPD Units Recognized' },
    { code: 'DOLE / DTI', sub: 'Registered Training Center' },
    { code: 'ECSI', sub: 'Emergency Care & Safety Inst.' },
    { code: 'IADC', sub: 'Drilling Contractors Assoc.' },
    { code: 'PhilGEPS', sub: 'Gov. Procurement Registered' },
    { code: 'PSEMT', sub: 'EMT-B Recognized' },
]

const CORE_VALUES = ['Trustworthiness', 'Excellence', 'Integrity', 'Diversity', 'Passion']

const OFFERINGS = [
    {
        id: 'catalog',
        icon: '📚',
        label: '18 Official Courses',
        detail: 'Browse 18 specialized health, trauma, rescue, and safety certifications—from BLS and Standard First Aid to EMT-B and HSE Offshore Medic.',
    },
    {
        id: 'online',
        icon: '💻',
        label: 'Online Training',
        detail: 'Study self-paced lecture modules remotely with online schedules and guided materials before your practical session.',
    },
    {
        id: 'onsite',
        icon: '🏥',
        label: 'On-Site Trainings',
        detail: 'Attend hands-on classroom and skill assessments at Block 1 Lot 3 Beacon 2 Place, Inabong Naga Road, Pulang Lupa 2, Las Piñas City.',
    },
    {
        id: 'inhouse',
        icon: '👥',
        label: 'In-House / Group',
        detail: 'Book company or hospital onsite training anywhere in Luzon, Visayas, or Mindanao (minimum of 10 participants).',
    },
    {
        id: 'oneonone',
        icon: '🎯',
        label: '1-to-1 Coaching',
        detail: 'Focused instruction led by experienced nurses, EMT-Bs, and safety officers with international training backgrounds.',
    },
    {
        id: 'sim3d',
        icon: '🧭',
        label: '3D Simulator',
        detail: 'Practice step-by-step emergency response procedures inside our interactive 3D course simulator.',
    },
]

const OFFICIAL_COURSES = [
    { code: 'ITLS', title: 'International Trauma Life Support (ITLS)', days: '2 Days', price: 'Php 15,000.00', cat: 'Trauma Care' },
    { code: 'HSE-OM', title: 'HSE Offshore Medic Course', days: '14 Days', price: 'Php 30,000.00', cat: 'Offshore Safety' },
    { code: 'BLS-ACLS', title: 'BLS / ACLS Course', days: '2 Days', price: 'Php 4,000.00', cat: 'Cardiac Life Support' },
    { code: 'PALS', title: 'Pediatric Advanced Life Support (PALS)', days: '2 Days', price: 'Php 5,000.00', cat: 'Pediatric Care' },
    { code: 'BLS', title: 'Basic Life Support (CPR & AED)', days: '1 Day', price: 'Php 2,000.00', cat: 'Core Certification' },
    { code: 'MHW', title: 'Mental Health and Well-being', days: '1 Day', price: 'Php 3,000.00', cat: 'Workplace Health' },
    { code: 'EMR', title: 'Emergency Medical Response (EMR)', days: '5 Days', price: 'Php 15,000.00', cat: 'Emergency Response' },
    { code: 'BWSR', title: 'Basic Water Safety and Rescue', days: '3 Days', price: 'Php 6,000.00', cat: 'Water Rescue' },
    { code: 'ICBP', title: 'Infection Control / Blood Borne Pathogen', days: '1 Day', price: 'Php 3,000.00', cat: 'Infection Control' },
    { code: 'EMT-B', title: 'Emergency Medical Technician – Basic (EMT-B)', days: '30 Days', price: 'Php 30,000.00', cat: 'Pre-Hospital Care' },
    { code: 'BWSD', title: 'Basic Wound Suturing and Dressing', days: '1 Day', price: 'Php 3,000.00', cat: 'Clinical Skills' },
    { code: 'BFST', title: 'Basic Fire Safety Training', days: '1 Day', price: 'Php 3,000.00', cat: 'Fire & Safety' },
    { code: 'SFAT', title: 'Standard First Aid Training', days: '1 Day', price: 'Php 2,000.00', cat: 'First Aid' },
    { code: 'HARR', title: 'High Angle Rescue (Rope Rescue)', days: '3 Days', price: 'Php 10,000.00', cat: 'Technical Rescue' },
    { code: 'EVOT', title: 'Transport for Emergency Vehicle Operation', days: '2 Days', price: 'Php 6,000.00', cat: 'Vehicle Operations' },
    { code: 'DMERT', title: 'Disaster Management & Emergency Response', days: '1 Day', price: 'Php 4,000.00', cat: 'Disaster Readiness' },
    { code: 'AETN', title: 'Accident and Emergency Trauma for Nurses', days: '2 Days', price: 'Php 3,500.00', cat: 'Nursing Trauma' },
    { code: 'EEMT', title: 'Emergency Evacuation Management Training', days: '1 Day', price: 'Php 1,500.00', cat: 'Evacuation Safety' },
]

const OFFICERS = [
    { name: 'Myron M. Panlilio, RN, MSN, RRM, CSSP', role: 'President / CEO' },
    { name: 'Alexander B. Bundok', role: 'Marketing Manager' },
    { name: 'Angielyn A. Ramirez', role: 'Liaison Officer' },
    { name: 'Jacqueline A. Panlilio, CPA', role: 'Finance Officer' },
    { name: 'John Kenneth De Monteverde, EMT-B', role: 'Operation Manager / Instructor' },
    { name: 'Anthony Roberto V. Jarvina, RN, EMT-B', role: 'Instructor' },
    { name: 'Albert B. Pelagio, EMT-B', role: 'Instructor' },
    { name: 'Capt. Remer Q. Orlanda, Ret.', role: 'Safety Officer' },
]

const Home = () => {
    const [activeOffering, setActiveOffering] = useState(OFFERINGS[0])
    const [partnerStart, setPartnerStart] = useState(0)
    const [showAllCourses, setShowAllCourses] = useState(false)

    const visiblePartners = Array.from({ length: 5 }, (_, idx) => PARTNERS[(partnerStart + idx) % PARTNERS.length])
    const displayedCourses = showAllCourses ? OFFICIAL_COURSES : OFFICIAL_COURSES.slice(0, 4)

    return (
        <div className="linear-home">
            <section className="opswat-dark-band" aria-labelledby="hero-heading">
                <div className="opswat-container">
                    <div className="opswat-hero">
                        <span className="linear-pill">
                            <span className="linear-pill-dot" />
                            Established June 2011 &bull; Las Piñas City
                        </span>
                        <h1 id="hero-heading" className="opswat-hero-title">
                            Good Responder Training Institute
                        </h1>
                        <p className="opswat-hero-sub">
                            Providing training assistance to companies, agencies, and organizations—dedicated to delivering premium quality health and safety training at affordable prices.
                        </p>
                        <div className="linear-cta-row">
                            <NavLink className="linear-btn-primary" to="/goodrespondertraininginstitute/login">
                                Enroll / Log In &rarr;
                            </NavLink>
                            <NavLink className="linear-btn-ghost" to="/goodrespondertraininginstitute/register">
                                Create Trainee Account
                            </NavLink>
                            <NavLink className="linear-btn-ghost" to="/goodrespondertraininginstitute/contact">
                                Inquire Now
                            </NavLink>
                        </div>
                    </div>
                </div>
            </section>

            <section className="opswat-light-band" aria-label="Accreditations, Offerings, Mission, Courses, and Officers">
                <div className="opswat-container">
                    <div className="opswat-section-head" style={{ marginTop: 0 }}>
                        <h2>Our Accreditations &amp; Partners</h2>
                        <p>
                            A registered training center with DOLE and DTI, accredited by ASHI, ITLS (Philippine Chapter), IBOEHS, and recognized by PRC (CPD Units).
                        </p>
                    </div>

                    <div className="opswat-partners-row">
                        <button
                            type="button"
                            className="opswat-arrow-btn"
                            aria-label="Previous partners"
                            onClick={() => setPartnerStart((prev) => (prev - 1 + PARTNERS.length) % PARTNERS.length)}
                        >
                            &lsaquo;
                        </button>
                        <div className="opswat-partners-grid">
                            {visiblePartners.map((p) => (
                                <div key={p.code} className="opswat-partner-chip">
                                    <strong>{p.code}</strong>
                                    <span>{p.sub}</span>
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            className="opswat-arrow-btn"
                            aria-label="Next partners"
                            onClick={() => setPartnerStart((prev) => (prev + 1) % PARTNERS.length)}
                        >
                            &rsaquo;
                        </button>
                    </div>

                    <div className="opswat-section-head">
                        <h2>GRTI Training Offerings</h2>
                        <p>
                            Select a training format below to see how Good Responder Training Institute delivers medical and safety readiness.
                        </p>
                    </div>

                    <div className="opswat-offerings-grid" role="tablist" aria-label="GRTI Training Offerings">
                        {OFFERINGS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                role="tab"
                                aria-selected={activeOffering.id === item.id}
                                className={`opswat-offering-card ${activeOffering.id === item.id ? 'is-active' : ''}`}
                                onClick={() => setActiveOffering(item)}
                            >
                                <span className="opswat-offering-icon" aria-hidden="true">{item.icon}</span>
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="opswat-offering-detail" role="tabpanel">
                        <strong>{activeOffering.label}:</strong> {activeOffering.detail}
                    </div>

                    <div className="opswat-credentials-split" style={{ marginTop: '4rem' }}>
                        <div>
                            <h2>Mission, Vision &amp; Core Values</h2>
                            <p className="opswat-credentials-eyebrow">Established June 2011 &bull; Leading Health &amp; Safety Provider</p>
                            <p>
                                <strong>Mission:</strong> To provide training assistance to companies, agencies, and organizations. We are dedicated to providing premium quality training at affordable prices.
                            </p>
                            <p>
                                <strong>Vision:</strong> To be the leading health and safety training provider in the country.
                            </p>
                            <div className="grti-values-row">
                                {CORE_VALUES.map((val) => (
                                    <span key={val} className="grti-value-pill">{val}</span>
                                ))}
                            </div>
                        </div>

                        <div className="opswat-credential-badge-card">
                            <div className="opswat-credential-mark">
                                <strong>ASHI</strong>
                                <span>ITLS &bull; DOLE</span>
                            </div>
                            <div className="opswat-credential-divider" />
                            <div className="opswat-credential-mark">
                                <strong>IBOEHS</strong>
                                <span>PRC CPD &bull; DTI</span>
                            </div>
                        </div>
                    </div>

                    <div className="opswat-section-head">
                        <h2>Training Courses Offered</h2>
                        <p>Official GRTI medical, trauma, rescue, and safety programs with duration and course fees.</p>
                    </div>

                    <div className="opswat-courses-grid">
                        {displayedCourses.map((c) => (
                            <article key={c.code} className="opswat-course-card">
                                <div className="opswat-course-banner">
                                    <div className="opswat-shield">
                                        <strong>{c.code}</strong>
                                        <span>{c.days}</span>
                                    </div>
                                </div>
                                <div className="opswat-course-body">
                                    <span className="opswat-course-cat">{c.cat}</span>
                                    <h3>{c.title}</h3>
                                    <p>Duration: {c.days} &bull; Accredited GRTI Certification</p>
                                    <div className="opswat-course-footer">
                                        <span>{c.price}</span>
                                        <NavLink to="/goodrespondertraininginstitute/login">Enroll Now &rarr;</NavLink>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="opswat-view-all-row">
                        <button
                            type="button"
                            className="linear-btn-primary"
                            onClick={() => setShowAllCourses((prev) => !prev)}
                        >
                            {showAllCourses ? 'Show Fewer Courses' : `View All ${OFFICIAL_COURSES.length} Official Courses`}
                        </button>
                    </div>

                    <div className="opswat-section-head" style={{ marginTop: '4rem' }}>
                        <h2>Company Officers &amp; Instructors</h2>
                        <p>Led by experienced nurses, EMT-Bs, finance/operations leaders, and safety officers.</p>
                    </div>

                    <div className="grti-officers-grid">
                        {OFFICERS.map((officer) => (
                            <article key={officer.name} className="grti-officer-card">
                                <strong>{officer.name}</strong>
                                <span>{officer.role}</span>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Home
