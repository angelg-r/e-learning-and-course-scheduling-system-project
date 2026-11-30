import { useState } from 'react'
import { apiFetch } from '../../../config/api'
import './QuizBuilderSection.css'

const LETTERS = ['A', 'B', 'C', 'D']

export default function QuizBuilderSection({ course, onCourseUpdated }) {
  const [editingId, setEditingId] = useState('')
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', '', '', ''])
  const [correctIndex, setCorrectIndex] = useState(0)
  const [points, setPoints] = useState(1)
  const [explanation, setExplanation] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const questions = course.quizQuestions || []
  const filledEntries = options
    .map((text, idx) => ({ text: text.trim(), idx }))
    .filter((entry) => entry.text.length > 0)

  const resetForm = () => {
    setEditingId('')
    setQuestion('')
    setOptions(['', '', '', ''])
    setCorrectIndex(0)
    setPoints(1)
    setExplanation('')
  }

  const startEdit = (q) => {
    const padded = [0, 1, 2, 3].map((i) => q.options?.[i] || '')
    setEditingId(q._id)
    setQuestion(q.question || '')
    setOptions(padded)
    setCorrectIndex(q.correctIndex ?? 0)
    setPoints(q.points || 1)
    setExplanation(q.explanation || '')
    setNotice('')
    setError('')
  }

  const handleOptionChange = (idx, value) => {
    setOptions((prev) => prev.map((item, i) => (i === idx ? value : item)))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice('')
    setError('')

    const trimmedPrompt = question.trim()
    if (!trimmedPrompt) {
      setError('Please enter a question prompt.')
      return
    }
    if (filledEntries.length < 2) {
      setError('Please enter at least 2 answer options.')
      return
    }

    const mappedCorrect = filledEntries.findIndex((e) => e.idx === Number(correctIndex))
    if (mappedCorrect === -1) {
      setError('The selected correct answer option cannot be empty.')
      return
    }

    const payload = {
      question: trimmedPrompt,
      options: filledEntries.map((e) => e.text),
      correctIndex: mappedCorrect,
      points: Number(points) >= 1 ? Number(points) : 1,
      explanation: explanation.trim(),
    }

    setSaving(true)
    try {
      const url = editingId
        ? `/api/quizzes/${course._id}/questions/${editingId}`
        : `/api/quizzes/${course._id}/questions`
      const method = editingId ? 'PATCH' : 'POST'
      const data = await apiFetch(url, { method, body: JSON.stringify(payload) })
      onCourseUpdated(data.course)
      setNotice(editingId ? 'Question updated!' : 'Question added to quiz!')
      resetForm()
    } catch (err) {
      setError(err.message || 'Failed to save quiz question.')
    } finally {
      setSaving(false)
    }
  }

  const handleMove = async (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= questions.length) return
    setError('')
    setNotice('')
    try {
      const data = await apiFetch(`/api/quizzes/${course._id}/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ fromIndex, toIndex }),
      })
      onCourseUpdated(data.course)
    } catch (err) {
      setError(err.message || 'Failed to reorder questions.')
    }
  }

  const handleDelete = async (questionId) => {
    setError('')
    setNotice('')
    try {
      const data = await apiFetch(`/api/quizzes/${course._id}/questions/${questionId}`, {
        method: 'DELETE',
      })
      onCourseUpdated(data.course)
      if (editingId === questionId) resetForm()
      setNotice('Question removed.')
    } catch (err) {
      setError(err.message || 'Failed to remove question.')
    }
  }

  return (
    <div className="qb-section">
      <div className="qb-header">
        <h3>Course Assessment Quiz ({questions.length} Question{questions.length === 1 ? '' : 's'})</h3>
        <span className="portal-badge portal-badge-neutral">Pass Mark: 70%</span>
      </div>

      {notice && <p className="portal-notice" role="status">{notice}</p>}
      {error && <p className="portal-notice portal-notice-error" role="alert">{error}</p>}

      {questions.length > 0 && (
        <ul className="qb-list">
          {questions.map((q, idx) => (
            <li key={q._id} className="qb-item">
              <div className="qb-item-top">
                <span className="qb-q-num">Q{idx + 1}</span>
                <strong className="qb-q-text">{q.question}</strong>
                <span className="portal-badge portal-badge-success">
                  {q.points || 1} pt{(q.points || 1) === 1 ? '' : 's'}
                </span>
              </div>
              <div className="qb-item-options">
                {(q.options || []).map((opt, oIdx) => (
                  <span
                    key={oIdx}
                    className={`qb-opt-chip ${oIdx === q.correctIndex ? 'is-correct' : ''}`}
                  >
                    <strong>{LETTERS[oIdx] || oIdx + 1}.</strong> {opt}
                  </span>
                ))}
              </div>
              {q.explanation && (
                <p className="qb-explanation">Explanation: {q.explanation}</p>
              )}
              <div className="qb-item-actions">
                <button
                  type="button"
                  className="portal-btn portal-btn-sm portal-btn-secondary"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, idx - 1)}
                >
                  &uarr; Up
                </button>
                <button
                  type="button"
                  className="portal-btn portal-btn-sm portal-btn-secondary"
                  disabled={idx === questions.length - 1}
                  onClick={() => handleMove(idx, idx + 1)}
                >
                  &darr; Down
                </button>
                <button
                  type="button"
                  className="portal-btn portal-btn-sm portal-btn-secondary"
                  onClick={() => startEdit(q)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="portal-btn portal-btn-sm portal-btn-danger"
                  onClick={() => handleDelete(q._id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className="qb-form" onSubmit={handleSubmit}>
        <div className="qb-form-title">
          {editingId ? 'Edit Question' : 'Add New Question'}
        </div>

        <div className="portal-field">
          <label htmlFor="qb-prompt">Question Prompt</label>
          <textarea
            id="qb-prompt"
            rows={2}
            placeholder="e.g. What is the recommended chest compression depth for adult CPR?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          />
        </div>

        <div className="qb-options-grid">
          {LETTERS.map((letter, idx) => (
            <div key={letter} className="portal-field">
              <label htmlFor={`qb-opt-${letter}`}>
                Option {letter} {idx < 2 ? '*' : '(Optional)'}
              </label>
              <input
                id={`qb-opt-${letter}`}
                placeholder={`Enter option ${letter}`}
                value={options[idx]}
                onChange={(e) => handleOptionChange(idx, e.target.value)}
                required={idx < 2}
              />
            </div>
          ))}
        </div>

        <div className="qb-meta-grid">
          <div className="portal-field">
            <label htmlFor="qb-correct">Correct Answer</label>
            <select
              id="qb-correct"
              value={correctIndex}
              onChange={(e) => setCorrectIndex(Number(e.target.value))}
            >
              {LETTERS.map((letter, idx) => (
                <option key={letter} value={idx} disabled={!options[idx].trim()}>
                  Option {letter}{options[idx].trim() ? ` — ${options[idx].trim().slice(0, 24)}` : ' (empty)'}
                </option>
              ))}
            </select>
          </div>
          <div className="portal-field">
            <label htmlFor="qb-points">Points</label>
            <input
              id="qb-points"
              type="number"
              min={1}
              max={100}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="portal-field">
          <label htmlFor="qb-exp">Explanation (Optional — shown after trainee answers)</label>
          <input
            id="qb-exp"
            placeholder="e.g. Adult CPR requires 5–6 cm (2–2.4 in) compression depth."
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
          />
        </div>

        <div className="portal-form-actions">
          <button type="submit" className="portal-btn portal-btn-sm" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Save Question Changes' : 'Add Quiz Question'}
          </button>
          {editingId && (
            <button type="button" className="portal-btn portal-btn-sm portal-btn-secondary" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
