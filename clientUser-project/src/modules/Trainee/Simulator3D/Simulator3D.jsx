import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { apiFetch } from '../../../config/api'
import './Simulator3D.css'

const SCENARIO_STEPS = [
  { id: 'scene', title: '1. Scene Size-Up & Safety', desc: 'Inspect surroundings in 3D view and confirm responder PPE.' },
  { id: 'assess', title: '2. Primary Assessment', desc: 'Check responsiveness, airway, and breathing zone.' },
  { id: 'action', title: '3. Hands-On Intervention', desc: 'Execute targeted responder procedure on the 3D model.' },
  { id: 'stabilize', title: '4. Stabilize & Monitor', desc: 'Verify vital posture and prepare handover.' },
]

const SIMULATOR_URL = '/3DSimulator/index.html'

export default function Simulator3D() {
  const { courseId: routeCourseId } = useParams()
  const [courses, setCourses] = useState([])
  const [selectedCourseId, setSelectedCourseId] = useState(routeCourseId || '')
  const [completedSteps, setCompletedSteps] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [error, setError] = useState('')

  const iframeRef = useRef(null)

  useEffect(() => {
    let active = true
    apiFetch('/api/courses')
      .then((data) => {
        if (!active) return
        const list = data.courses || []
        setCourses(list)
        if (!routeCourseId && list.length > 0) {
          setSelectedCourseId((prev) => prev || list[0]._id)
        }
      })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [routeCourseId])

  const activeCourse = courses.find((c) => c._id === selectedCourseId) || courses[0] || null

  const toggleStep = (id) => {
    setCompletedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleFullscreen = () => {
    const el = iframeRef.current
    if (!el) return
    if (el.requestFullscreen) {
      el.requestFullscreen()
    }
  }

  const progressPct = Math.round((completedSteps.length / SCENARIO_STEPS.length) * 100)

  return (
    <section className="module-container">
      <h1>3D Course Training Simulator</h1>
      <p className="portal-subtitle">
        Interactive 3D simulation workspace for practicing course procedures before hands-on assessment.
      </p>
      {error && <p className="portal-notice portal-notice-error">{error}</p>}

      <div className="portal-toolbar">
        <select
          aria-label="Select course for 3D simulator"
          value={activeCourse?._id || ''}
          onChange={(e) => {
            setSelectedCourseId(e.target.value)
            setCompletedSteps([])
          }}
        >
          {courses.length === 0 && <option value="">No courses available</option>}
          {courses.map((c) => (
            <option key={c._id} value={c._id}>{c.code} — {c.title}</option>
          ))}
        </select>

        <Link to="/goodrespondertraininginstitute/trainee/portal" className="portal-btn portal-btn-sm portal-btn-secondary">
          &larr; Back to E-Learning Portal
        </Link>
      </div>

      <div className="sim3d-layout">
        <div className="sim3d-viewport-card">
          <div className="sim3d-viewport-bar">
            <span className="sim3d-viewport-title">
              {activeCourse ? `${activeCourse.code}: ${activeCourse.title}` : 'GRTI 3D Responder Simulator'}
            </span>
            <div className="sim3d-controls">
              <button
                type="button"
                className="portal-btn portal-btn-sm portal-btn-secondary"
                onClick={() => setReloadKey((k) => k + 1)}
              >
                Reload
              </button>
              <button
                type="button"
                className="portal-btn portal-btn-sm portal-btn-secondary"
                onClick={handleFullscreen}
              >
                Fullscreen
              </button>
              <a
                href={SIMULATOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="portal-btn portal-btn-sm portal-btn-secondary"
              >
                Open in New Tab
              </a>
            </div>
          </div>

          <iframe
            key={reloadKey}
            ref={iframeRef}
            src={SIMULATOR_URL}
            title="GRTI 3D Training Simulator"
            className="sim3d-iframe"
            allow="fullscreen; autoplay"
            allowFullScreen
          />

          <p className="sim3d-viewport-hint">
            Click inside the 3D simulator to interact. First load may take a moment while downloading assets (~39 MB).
          </p>
        </div>

        <div className="sim3d-steps-card">
          <h2>Simulation Checklist ({progressPct}%)</h2>
          <ul className="sim3d-step-list">
            {SCENARIO_STEPS.map((step) => {
              const done = completedSteps.includes(step.id)
              return (
                <li key={step.id} className={`sim3d-step-item ${done ? 'is-done' : ''}`}>
                  <div className="sim3d-step-header">
                    <span>{step.title}</span>
                    <button
                      type="button"
                      className={`portal-btn portal-btn-sm ${done ? '' : 'portal-btn-secondary'}`}
                      onClick={() => toggleStep(step.id)}
                    >
                      {done ? '✓ Done' : 'Practice'}
                    </button>
                  </div>
                  <p className="sim3d-step-desc">{step.desc}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
