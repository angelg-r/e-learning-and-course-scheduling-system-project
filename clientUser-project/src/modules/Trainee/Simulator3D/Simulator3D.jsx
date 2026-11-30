import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { apiFetch } from '../../../config/api'
import './Simulator3D.css'

const SCENARIO_STEPS = [
  { id: 'mode', title: '1. Select CPR Mode', desc: 'Tap [1] Standard CPR (30:2) or [2] Hands-only CPR, or press 1 / 2 on keyboard.' },
  { id: 'beat', title: '2. Enable Metronome', desc: 'Tap [M] Metronome (or press M) to turn on the compression beat guide.' },
  { id: 'compress', title: '3. Perform Chest Compressions', desc: 'Press and hold Chest Compression (or SPACE) to push down, then release to recoil.' },
  { id: 'breaths', title: '4. Rescue Breaths & Cycles', desc: 'When prompted in Standard CPR, tap [B] Rescue Breath (or press B) twice.' },
]

const SIMULATOR_URL = '/3DSimulator/index.html'

export default function Simulator3D() {
  const { courseId: routeCourseId } = useParams()
  const [courses, setCourses] = useState([])
  const [selectedCourseId, setSelectedCourseId] = useState(routeCourseId || '')
  const [completedSteps, setCompletedSteps] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [compressing, setCompressing] = useState(false)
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

  const focusSimulator = () => {
    const frame = iframeRef.current
    if (!frame) return
    frame.focus()
    try {
      frame.contentWindow?.focus()
      const canvas = frame.contentDocument?.getElementById('canvas')
      canvas?.focus()
    } catch {
      // Ignore cross-origin access errors if ever hosted externally
    }
  }

  const dispatchSimKey = (type, key, code, keyCode) => {
    const frame = iframeRef.current
    if (!frame) return
    focusSimulator()
    try {
      const win = frame.contentWindow
      const doc = frame.contentDocument
      const canvas = doc?.getElementById('canvas')
      const eventInit = {
        key,
        code,
        keyCode,
        which: keyCode,
        bubbles: true,
        cancelable: true,
      }
      if (canvas) canvas.dispatchEvent(new KeyboardEvent(type, eventInit))
      if (doc) doc.dispatchEvent(new KeyboardEvent(type, eventInit))
      if (win) win.dispatchEvent(new KeyboardEvent(type, eventInit))
    } catch {
      // Ignore cross-origin access errors
    }
  }

  const tapSimKey = (key, code, keyCode) => {
    dispatchSimKey('keydown', key, code, keyCode)
    window.setTimeout(() => {
      dispatchSimKey('keyup', key, code, keyCode)
    }, 90)
  }

  const startCompression = (e) => {
    e.preventDefault()
    if (compressing) return
    setCompressing(true)
    dispatchSimKey('keydown', ' ', 'Space', 32)
  }

  const endCompression = () => {
    if (!compressing) return
    setCompressing(false)
    dispatchSimKey('keyup', ' ', 'Space', 32)
  }

  const handleFullscreen = () => {
    const el = iframeRef.current
    if (!el) return
    if (el.requestFullscreen) {
      el.requestFullscreen()
    }
    focusSimulator()
  }

  const progressPct = Math.round((completedSteps.length / SCENARIO_STEPS.length) * 100)

  return (
    <section className="module-container">
      <h1>3D CPR Training Simulator</h1>
      <p className="portal-subtitle">
        Interactive Godot 3D CPR simulation workspace for practicing compression rate, depth, and timing on any device.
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
              {activeCourse ? `${activeCourse.code}: ${activeCourse.title}` : 'GRTI 3D CPR Simulator'}
            </span>
            <div className="sim3d-controls">
              <button
                type="button"
                className="portal-btn portal-btn-sm portal-btn-secondary"
                onClick={focusSimulator}
              >
                Focus Controls
              </button>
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
            title="GRTI 3D CPR Training Simulator"
            className="sim3d-iframe"
            allow="fullscreen; autoplay"
            allowFullScreen
            onLoad={focusSimulator}
          />

          <div className="sim3d-touch-pad" aria-label="On-screen simulator controls for phone and tablet">
            <div className="sim3d-touch-row">
              <button
                type="button"
                className="sim3d-touch-btn"
                onClick={() => tapSimKey('1', 'Digit1', 49)}
              >
                [1] Standard CPR (30:2)
              </button>
              <button
                type="button"
                className="sim3d-touch-btn"
                onClick={() => tapSimKey('2', 'Digit2', 50)}
              >
                [2] Hands-Only CPR
              </button>
              <button
                type="button"
                className="sim3d-touch-btn"
                onClick={() => tapSimKey('m', 'KeyM', 77)}
              >
                [M] Metronome
              </button>
              <button
                type="button"
                className="sim3d-touch-btn"
                onClick={() => tapSimKey('b', 'KeyB', 66)}
              >
                [B] Rescue Breath
              </button>
              <button
                type="button"
                className="sim3d-touch-btn"
                onClick={() => tapSimKey('e', 'KeyE', 69)}
              >
                [E] Interact / Action
              </button>
            </div>
            <button
              type="button"
              className={`sim3d-compress-btn ${compressing ? 'is-pressed' : ''}`}
              onPointerDown={startCompression}
              onPointerUp={endCompression}
              onPointerLeave={endCompression}
              onPointerCancel={endCompression}
              onContextMenu={(e) => e.preventDefault()}
            >
              {compressing ? 'Pushing Chest Down... Release to Recoil' : 'HOLD HERE: Chest Compression (SPACE)'}
            </button>
          </div>

          <div className="sim3d-viewport-hint">
            <strong>Keyboard (PC/Laptop):</strong>{' '}
            <kbd className="sim3d-kbd">1</kbd> Standard CPR &middot;{' '}
            <kbd className="sim3d-kbd">2</kbd> Hands-only &middot;{' '}
            <kbd className="sim3d-kbd">Hold SPACE</kbd> Compress &middot;{' '}
            <kbd className="sim3d-kbd">B</kbd> Breath &middot;{' '}
            <kbd className="sim3d-kbd">E</kbd> Interact &middot;{' '}
            <kbd className="sim3d-kbd">M</kbd> Metronome
          </div>
        </div>

        <div className="sim3d-steps-card">
          <h2>CPR Simulation Checklist ({progressPct}%)</h2>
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
