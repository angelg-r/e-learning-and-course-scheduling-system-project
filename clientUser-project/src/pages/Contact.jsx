import { useState } from 'react'
import { apiFetch } from '../config/api'
import './ContentSections.css'

const CONTACT_CARDS = [
    {
        tag: 'Main Branch',
        title: 'Las Piñas Training Center',
        body: 'Block 1 Lot 3 Beacon 2 Place, Inabong Naga Road, Pulang Lupa 2, Las Piñas City, Metro Manila.',
    },
    {
        tag: 'Direct Hotline',
        title: '+63-916-711-64-12 / 0956-224-2221',
        body: 'Call or text our training coordinators for course fees, schedules, and corporate group bookings.',
    },
    {
        tag: 'Nationwide Onsite',
        title: 'Luzon, Visayas & Mindanao',
        body: 'In-house and onsite company or hospital training anywhere in the Philippines (minimum of 10 participants).',
    },
]

const COURSE_OPTIONS = [
    'Basic Life Support (CPR & AED)',
    'BLS / ACLS Course',
    'Pediatric Advanced Life Support (PALS)',
    'International Trauma Life Support (ITLS)',
    'HSE Offshore Medic Course',
    'Emergency Medical Technician – Basic (EMT-B)',
    'Emergency Medical Response (EMR)',
    'Standard First Aid Training',
    'Mental Health and Well-being',
    'Basic Water Safety and Rescue',
    'Infection Control / Blood Borne Pathogen',
    'Basic Wound Suturing and Dressing',
    'Basic Fire Safety Training',
    'High Angle Rescue (Rope Rescue)',
    'Transport for Emergency Vehicle Operation',
    'Disaster Management & Emergency Response',
    'Accident and Emergency Trauma for Nurses',
    'Emergency Evacuation Management Training',
]

const Contact = () => {
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [courseInterest, setCourseInterest] = useState(COURSE_OPTIONS[0])
    const [message, setMessage] = useState('')
    const [submitted, setSubmitted] = useState('')
    const [error, setError] = useState('')
    const [sending, setSending] = useState(false)

    const handleInquiry = async (event) => {
        event.preventDefault()
        setSending(true)
        setSubmitted('')
        setError('')
        try {
            const data = await apiFetch('/api/contact', {
                method: 'POST',
                body: JSON.stringify({ fullName, email, courseInterest, message }),
            })
            setSubmitted(data.message)
            setFullName('')
            setEmail('')
            setMessage('')
        } catch (err) {
            setError(err.message || 'Failed to send inquiry. Please try again.')
        } finally {
            setSending(false)
        }
    }

    return (
        <div className="linear-home">
            <section className="opswat-dark-band" aria-labelledby="contact-heading">
                <div className="opswat-container">
                    <div className="opswat-hero" style={{ paddingBottom: '1.5rem' }}>
                        <span className="linear-pill">
                            <span className="linear-pill-dot" />
                            GRTI Support &amp; Inquiries
                        </span>
                        <h1 id="contact-heading" className="opswat-hero-title">
                            Connect with Good Responder Training Institute
                        </h1>
                        <p className="opswat-hero-sub">
                            Official Website: www.goodrespondertraininginstitute.webs.com &bull; Ask about any of our 18 accredited courses or onsite group training.
                        </p>
                    </div>

                    <div className="contact-bento-grid">
                        {CONTACT_CARDS.map((card) => (
                            <article key={card.title} className="contact-glass-card">
                                <span className="linear-bento-tag">{card.tag}</span>
                                <h3>{card.title}</h3>
                                <p>{card.body}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="opswat-light-band" aria-label="Send an Inquiry">
                <div className="opswat-container">
                    <div className="contact-form-card">
                        <h2>Send a Training Inquiry</h2>
                        <p className="portal-subtitle">
                            Share the course and training mode you need, and our team will assist you.
                        </p>

                        {submitted && (
                            <p className="portal-notice" role="status">{submitted}</p>
                        )}
                        {error && (
                            <p className="portal-notice portal-notice-error" role="alert">{error}</p>
                        )}

                        <form className="portal-form" style={{ marginBottom: 0 }} onSubmit={handleInquiry}>
                            <div className="portal-form-grid">
                                <div className="portal-field">
                                    <label htmlFor="inq-name">Full Name</label>
                                    <input
                                        id="inq-name"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder="Juan Dela Cruz"
                                        required
                                    />
                                </div>
                                <div className="portal-field">
                                    <label htmlFor="inq-email">Email Address</label>
                                    <input
                                        id="inq-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@example.com"
                                        required
                                    />
                                </div>
                                <div className="portal-field">
                                    <label htmlFor="inq-course">Course of Interest</label>
                                    <select
                                        id="inq-course"
                                        value={courseInterest}
                                        onChange={(e) => setCourseInterest(e.target.value)}
                                    >
                                        {COURSE_OPTIONS.map((opt) => (
                                            <option key={opt}>{opt}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="portal-field">
                                    <label htmlFor="inq-msg">Message</label>
                                    <input
                                        id="inq-msg"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Preferred dates or participant count"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="portal-form-actions">
                                <button type="submit" className="portal-btn" disabled={sending}>
                                    {sending ? 'Sending...' : 'Send Inquiry'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Contact
