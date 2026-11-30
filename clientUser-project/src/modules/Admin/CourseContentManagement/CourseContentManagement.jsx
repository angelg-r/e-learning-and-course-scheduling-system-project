import { useEffect, useState } from 'react'
import { apiFetch } from '../../../config/api'
import CourseMaterialsSection from '../../../components/CourseMaterialsSection/CourseMaterialsSection'
import '../../Trainee/ELearningPortal/ELearningPortal.css'

const TRAINING_MODES = ['All', 'Office Training', 'Virtual Training', 'Group Training', '1-to-1 Training']

export default function CourseContentManagement() {
  const [courses, setCourses] = useState([])
  const [editingId, setEditingId] = useState('')
  const [code, setCode] = useState('')
  const [title, setTitle] = useState('')
  const [trainingMode, setTrainingMode] = useState('Office Training')
  const [modulesCount, setModulesCount] = useState(3)
  const [price, setPrice] = useState(2500)
  const [search, setSearch] = useState('')
  const [modeFilter, setModeFilter] = useState('All')
  const [activeCourseId, setActiveCourseId] = useState('')
  const [quizQuestion, setQuizQuestion] = useState('')
  const [quizOptA, setQuizOptA] = useState('')
  const [quizOptB, setQuizOptB] = useState('')
  const [quizOptC, setQuizOptC] = useState('')
  const [quizCorrect, setQuizCorrect] = useState(0)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch('/api/courses')
      .then((data) => { if (active) setCourses(data.courses || []) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  const resetCourseForm = () => {
    setEditingId('')
    setCode('')
    setTitle('')
    setTrainingMode('Office Training')
    setModulesCount(3)
    setPrice(2500)
  }

  const startEditCourse = (c) => {
    setEditingId(c._id)
    setCode(c.code)
    setTitle(c.title)
    setTrainingMode(c.trainingMode || 'Office Training')
    setModulesCount(c.modulesCount || 1)
    setPrice(c.price || 0)
    setNotice('')
    setError('')
  }

  const handleAdd = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      const payload = { code, title, trainingMode, modulesCount: Number(modulesCount), price: Number(price) }
      if (editingId) {
        const data = await apiFetch(`/api/courses/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setCourses((prev) => prev.map((c) => (c._id === editingId ? data.course : c)))
        setNotice('Course updated!')
        resetCourseForm()
      } else {
        const data = await apiFetch('/api/courses', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setCourses((prev) => [data.course, ...prev])
        setNotice('Course added!')
        resetCourseForm()
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const handleAddQuizQuestion = async (event) => {
    event.preventDefault()
    if (!activeCourseId) return
    setError('')
    try {
      const options = [quizOptA, quizOptB, quizOptC].map((o) => o.trim()).filter(Boolean)
      const data = await apiFetch(`/api/quizzes/${activeCourseId}/questions`, {
        method: 'POST',
        body: JSON.stringify({ question: quizQuestion, options, correctIndex: Number(quizCorrect) }),
      })
      setCourses((prev) => prev.map((c) => (c._id === activeCourseId ? data.course : c)))
      setQuizQuestion('')
      setQuizOptA('')
      setQuizOptB('')
      setQuizOptC('')
      setQuizCorrect(0)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeleteQuizQuestion = async (courseId, questionId) => {
    setError('')
    try {
      const data = await apiFetch(`/api/quizzes/${courseId}/questions/${questionId}`, { method: 'DELETE' })
      setCourses((prev) => prev.map((c) => (c._id === courseId ? data.course : c)))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    try {
      await apiFetch(`/api/courses/${id}`, { method: 'DELETE' })
      setCourses((prev) => prev.filter((item) => item._id !== id))
      if (activeCourseId === id) setActiveCourseId('')
    } catch (err) {
      setError(err.message)
    }
  }

  const filtered = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase())
    const matchesMode = modeFilter === 'All' || c.trainingMode === modeFilter
    return matchesSearch && matchesMode
  })

  const activeCourse = courses.find((c) => c._id === activeCourseId) || null

  return (
    <section className="module-container">
      <h1>Course &amp; Self-Paced Content Management</h1>
      <p className="portal-subtitle">Create, edit, and manage training courses, self-paced materials, and assessment quizzes.</p>
      {notice && <p className="portal-notice" role="status">{notice}</p>}
      {error && <p className="portal-notice portal-notice-error">{error}</p>}

      <form className="portal-form" onSubmit={handleAdd}>
        <div className="portal-form-grid">
          <div className="portal-field">
            <label htmlFor="course-code">Course Code</label>
            <input id="course-code" placeholder="e.g. GRTI-101" value={code} onChange={(e) => setCode(e.target.value)} required />
          </div>
          <div className="portal-field">
            <label htmlFor="course-title">Course Title</label>
            <input id="course-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="portal-field">
            <label htmlFor="course-mode">Training Mode</label>
            <select id="course-mode" value={trainingMode} onChange={(e) => setTrainingMode(e.target.value)}>
              <option>Office Training</option>
              <option>Virtual Training</option>
              <option>Group Training</option>
              <option>1-to-1 Training</option>
            </select>
          </div>
          <div className="portal-field">
            <label htmlFor="course-mods">Self-Paced Modules</label>
            <input id="course-mods" type="number" min={1} value={modulesCount} onChange={(e) => setModulesCount(e.target.value)} required />
          </div>
          <div className="portal-field">
            <label htmlFor="course-price">Training Fee (PHP)</label>
            <input id="course-price" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
        </div>
        <div className="portal-form-actions">
          <button type="submit" className="portal-btn">{editingId ? 'Save Course Changes' : 'Add Course'}</button>
          {editingId && (
            <button type="button" className="portal-btn portal-btn-secondary" onClick={resetCourseForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <h2 className="portal-section-title">Course Catalog</h2>
      <div className="academy-filter-bar">
        <div className="academy-mode-pills" role="group" aria-label="Filter by training mode">
          {TRAINING_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              className={`academy-pill ${modeFilter === mode ? 'is-active' : ''}`}
              onClick={() => setModeFilter(mode)}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="portal-toolbar" style={{ margin: 0 }}>
          <input
            type="search"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {(search || modeFilter !== 'All') && (
            <button
              type="button"
              className="portal-btn portal-btn-sm portal-btn-secondary"
              onClick={() => {
                setSearch('')
                setModeFilter('All')
              }}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="portal-notice">No courses added yet.</p>
      ) : (
        <div className="academy-grid">
          {filtered.map((c) => {
            const total = c.materials?.length || 0
            return (
              <article key={c._id} className="academy-card">
                <div className="academy-card-banner">
                  <div className="academy-card-top">
                    <span className="academy-code-badge">{c.code}</span>
                    <span className="academy-mode-tag">{c.trainingMode}</span>
                  </div>
                  <h2 className="academy-card-title">{c.title}</h2>
                </div>

                <div className="academy-card-body">
                  <div className="academy-card-meta">
                    <span>{c.modulesCount} Modules &bull; {total} Material{total === 1 ? '' : 's'}</span>
                    <span>{c.price ? `PHP ${Number(c.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}` : 'Free'}</span>
                  </div>

                  <div className="academy-card-actions">
                    <button
                      type="button"
                      className="portal-btn portal-btn-sm"
                      onClick={() => setActiveCourseId(c._id)}
                    >
                      Materials &amp; Quiz
                    </button>
                    <button
                      type="button"
                      className="portal-btn portal-btn-sm portal-btn-secondary"
                      onClick={() => startEditCourse(c)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="portal-btn portal-btn-sm portal-btn-danger"
                      onClick={() => handleDelete(c._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {activeCourse && (
        <div className="portal-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="admin-course-modal">
          <div className="portal-modal-card">
            <div className="portal-modal-header">
              <div>
                <span className="portal-badge portal-badge-success">{activeCourse.code}</span>
                <h2 id="admin-course-modal" style={{ marginTop: '0.4rem' }}>{activeCourse.title}</h2>
              </div>
              <button
                type="button"
                className="portal-btn portal-btn-sm portal-btn-secondary"
                onClick={() => setActiveCourseId('')}
              >
                Close
              </button>
            </div>
            <p className="portal-subtitle">
              {activeCourse.trainingMode} &bull; {activeCourse.modulesCount} Modules
            </p>
            {activeCourse.materials?.length ? (
              <ul className="academy-material-list">
                {activeCourse.materials.map((m) => (
                  <li key={m._id} className="academy-material-item">
                    <div className="academy-material-info">
                      <strong>{m.title}</strong>
                      <span className="portal-badge portal-badge-neutral" style={{ alignSelf: 'flex-start' }}>
                        {m.format}
                      </span>
                    </div>
                    <a href={m.link} target="_blank" rel="noreferrer" className="portal-btn portal-btn-sm">
                      Open
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="portal-notice">No materials uploaded for this course yet.</p>
            )}

            <hr style={{ margin: '1.1rem 0', border: 0, borderTop: '1px solid var(--beige)' }} />
            <h3 style={{ margin: '0 0 0.5rem', color: 'var(--olive)', fontSize: '1rem' }}>
              Course Assessment Quiz ({activeCourse.quizQuestions?.length || 0} Questions)
            </h3>
            {activeCourse.quizQuestions?.length > 0 && (
              <ul className="academy-material-list" style={{ marginBottom: '0.85rem' }}>
                {activeCourse.quizQuestions.map((q, idx) => (
                  <li key={q._id} className="academy-material-item">
                    <div className="academy-material-info">
                      <strong>Q{idx + 1}. {q.question}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Answer: {q.options?.[q.correctIndex]}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="portal-btn portal-btn-sm portal-btn-danger"
                      onClick={() => handleDeleteQuizQuestion(activeCourse._id, q._id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddQuizQuestion} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <input
                placeholder="Quiz question..."
                value={quizQuestion}
                onChange={(e) => setQuizQuestion(e.target.value)}
                required
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.4rem' }}>
                <input placeholder="Option A" value={quizOptA} onChange={(e) => setQuizOptA(e.target.value)} required />
                <input placeholder="Option B" value={quizOptB} onChange={(e) => setQuizOptB(e.target.value)} required />
                <input placeholder="Option C (opt)" value={quizOptC} onChange={(e) => setQuizOptC(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <select value={quizCorrect} onChange={(e) => setQuizCorrect(e.target.value)}>
                  <option value={0}>Correct: Option A</option>
                  <option value={1}>Correct: Option B</option>
                  {quizOptC.trim() && <option value={2}>Correct: Option C</option>}
                </select>
                <button type="submit" className="portal-btn portal-btn-sm">Add Quiz Question</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CourseMaterialsSection courses={courses} setCourses={setCourses} onError={setError} />
    </section>
  )
}
