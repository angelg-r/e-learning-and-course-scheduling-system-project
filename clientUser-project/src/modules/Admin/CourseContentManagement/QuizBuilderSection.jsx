import { useState } from 'react'
import { apiFetch } from '../../../config/api'
import './QuizBuilderSection.css'

const LETTERS = ['A', 'B', 'C', 'D']

const EMPTY_FORM = {
  question: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  points: 1,
  explanation: '',
}

function QuestionForm({
  formTitle,
  submitLabel,
  values,
  onChange,
  onSubmit,
  onCancel,
  saving,
  error,
  idPrefix,
}) {
  const handleOptionChange = (idx, value) => {
    const nextOptions = values.options.map((item, i) => (i === idx ? value : item))
    onChange({ ...values, options: nextOptions })
  }

  return (
    <form className="qb-form" onSubmit={onSubmit}>
      <div className="qb-form-title">{formTitle}</div>
      {error && <p className="portal-notice portal-notice-error" role="alert">{error}</p>}

      <div className="portal-field">
        <label htmlFor={`${idPrefix}-prompt`}>Question Prompt</label>
        <textarea
          id={`${idPrefix}-prompt`}
          rows={2}
          placeholder="e.g. What is the recommended chest compression depth for adult CPR?"
          value={values.question}
          onChange={(e) => onChange({ ...values, question: e.target.value })}
          required
        />
      </div>

      <div className="qb-options-grid">
        {LETTERS.map((letter, idx) => (
          <div key={letter} className="portal-field">
            <label htmlFor={`${idPrefix}-opt-${letter}`}>
              Option {letter} {idx < 2 ? '*' : '(Optional)'}
            </label>
            <input
              id={`${idPrefix}-opt-${letter}`}
              placeholder={`Enter option ${letter}`}
              value={values.options[idx]}
              onChange={(e) => handleOptionChange(idx, e.target.value)}
              required={idx < 2}
            />
          </div>
        ))}
      </div>

      <div className="qb-meta-grid">
        <div className="portal-field">
          <label htmlFor={`${idPrefix}-correct`}>Correct Answer</label>
          <select
            id={`${idPrefix}-correct`}
            value={values.correctIndex}
            onChange={(e) => onChange({ ...values, correctIndex: Number(e.target.value) })}
          >
            {LETTERS.map((letter, idx) => (
              <option key={letter} value={idx} disabled={!values.options[idx].trim()}>
                Option {letter}
                {values.options[idx].trim() ? ` — ${values.options[idx].trim().slice(0, 28)}` : ' (empty)'}
              </option>
            ))}
          </select>
        </div>
        <div className="portal-field">
          <label htmlFor={`${idPrefix}-points`}>Points</label>
          <input
            id={`${idPrefix}-points`}
            type="number"
            min={1}
            max={100}
            value={values.points}
            onChange={(e) => onChange({ ...values, points: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="portal-field">
        <label htmlFor={`${idPrefix}-exp`}>Explanation (Optional — shown after trainee answers)</label>
        <input
          id={`${idPrefix}-exp`}
          placeholder="e.g. Adult CPR requires 5–6 cm (2–2.4 in) compression depth."
          value={values.explanation}
          onChange={(e) => onChange({ ...values, explanation: e.target.value })}
        />
      </div>

      <div className="portal-form-actions">
        <button type="submit" className="portal-btn portal-btn-sm" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="portal-btn portal-btn-sm portal-btn-secondary"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

function buildPayload(values) {
  const trimmedPrompt = values.question.trim()
  if (!trimmedPrompt) {
    return { error: 'Please enter a question prompt.' }
  }

  const filledEntries = values.options
    .map((text, idx) => ({ text: text.trim(), idx }))
    .filter((entry) => entry.text.length > 0)

  if (filledEntries.length < 2) {
    return { error: 'Please enter at least 2 answer options.' }
  }

  const mappedCorrect = filledEntries.findIndex((e) => e.idx === Number(values.correctIndex))
  if (mappedCorrect === -1) {
    return { error: 'The selected correct answer option cannot be empty.' }
  }

  const parsedPoints = Number(values.points)
  return {
    payload: {
      question: trimmedPrompt,
      options: filledEntries.map((e) => e.text),
      correctIndex: mappedCorrect,
      points: Number.isInteger(parsedPoints) && parsedPoints >= 1 && parsedPoints <= 100 ? parsedPoints : 1,
      explanation: values.explanation.trim(),
    },
  }
}

export default function QuizBuilderSection({ course, onCourseUpdated }) {
  const questions = course.quizQuestions || []

  // Inline Edit state (tracks index so even questions without _id can be edited)
  const [editingIndex, setEditingIndex] = useState(null)
  const [editingId, setEditingId] = useState('')
  const [editValues, setEditValues] = useState(EMPTY_FORM)
  const [editSaving, setEditSaving] = useState(false)
  const [editError, setEditError] = useState('')

  // Add New Question state (shown at top when toggled or when quiz is empty)
  const [showAddForm, setShowAddForm] = useState(questions.length === 0)
  const [addValues, setAddValues] = useState(EMPTY_FORM)
  const [addSaving, setAddSaving] = useState(false)
  const [addError, setAddError] = useState('')

  // Section-level feedback
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const cancelEdit = () => {
    setEditingIndex(null)
    setEditingId('')
    setEditValues(EMPTY_FORM)
    setEditError('')
  }

  const startEdit = (q, idx) => {
    const padded = [0, 1, 2, 3].map((i) => q.options?.[i] || '')
    setShowAddForm(false)
    setAddError('')
    setEditingIndex(idx)
    setEditingId(q._id ? String(q._id) : '')
    setEditValues({
      question: q.question || '',
      options: padded,
      correctIndex: q.correctIndex ?? 0,
      points: q.points || 1,
      explanation: q.explanation || '',
    })
    setEditError('')
    setError('')
    setNotice('')
  }

  const handleSaveEdit = async (event) => {
    event.preventDefault()
    if (editingIndex === null) return
    setEditError('')
    setNotice('')

    const { payload, error: validationErr } = buildPayload(editValues)
    if (validationErr) {
      setEditError(validationErr)
      return
    }

    setEditSaving(true)
    try {
      const url = editingId
        ? `/api/quizzes/${course._id}/questions/${editingId}`
        : `/api/quizzes/${course._id}/questions/index/${editingIndex}`
      const data = await apiFetch(url, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      onCourseUpdated(data.course)
      setNotice(`Question Q${editingIndex + 1} updated!`)
      cancelEdit()
    } catch (err) {
      setEditError(err.message || 'Failed to update quiz question.')
    } finally {
      setEditSaving(false)
    }
  }

  const handleAddSubmit = async (event) => {
    event.preventDefault()
    setAddError('')
    setNotice('')

    const { payload, error: validationErr } = buildPayload(addValues)
    if (validationErr) {
      setAddError(validationErr)
      return
    }

    setAddSaving(true)
    try {
      const data = await apiFetch(`/api/quizzes/${course._id}/questions`, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      onCourseUpdated(data.course)
      setAddValues(EMPTY_FORM)
      setShowAddForm(false)
      setNotice('New question added to quiz!')
    } catch (err) {
      setAddError(err.message || 'Failed to add quiz question.')
    } finally {
      setAddSaving(false)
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
      if (editingIndex === fromIndex) setEditingIndex(toIndex)
      else if (editingIndex === toIndex) setEditingIndex(fromIndex)
    } catch (err) {
      setError(err.message || 'Failed to reorder questions.')
    }
  }

  const handleDelete = async (q, idx) => {
    setError('')
    setNotice('')
    try {
      const url = q._id
        ? `/api/quizzes/${course._id}/questions/${q._id}`
        : `/api/quizzes/${course._id}/questions/index/${idx}`
      const data = await apiFetch(url, { method: 'DELETE' })
      onCourseUpdated(data.course)
      if (editingIndex === idx) cancelEdit()
      setNotice(`Question Q${idx + 1} removed.`)
    } catch (err) {
      setError(err.message || 'Failed to remove question.')
    }
  }

  return (
    <div className="qb-section">
      <div className="qb-header">
        <div>
          <h3>Course Assessment Quiz ({questions.length} Question{questions.length === 1 ? '' : 's'})</h3>
          <span className="portal-badge portal-badge-neutral">Pass Mark: 70%</span>
        </div>
        <button
          type="button"
          className="portal-btn portal-btn-sm"
          onClick={() => {
            if (!showAddForm) cancelEdit()
            setShowAddForm((prev) => !prev)
            setAddError('')
          }}
        >
          {showAddForm ? 'Hide Add Form' : '+ Add Question'}
        </button>
      </div>

      {notice && <p className="portal-notice" role="status">{notice}</p>}
      {error && <p className="portal-notice portal-notice-error" role="alert">{error}</p>}

      {showAddForm && (
        <div className="qb-add-wrap">
          <QuestionForm
            formTitle="Add New Quiz Question"
            submitLabel="Add Quiz Question"
            values={addValues}
            onChange={setAddValues}
            onSubmit={handleAddSubmit}
            onCancel={questions.length > 0 ? () => { setShowAddForm(false); setAddError('') } : null}
            saving={addSaving}
            error={addError}
            idPrefix="qb-add"
          />
        </div>
      )}

      {questions.length > 0 && (
        <ul className="qb-list">
          {questions.map((q, idx) => {
            const isEditing = editingIndex === idx
            return (
              <li
                key={q._id || `q-${idx}`}
                className={`qb-item ${isEditing ? 'is-editing' : ''}`}
              >
                {isEditing ? (
                  <QuestionForm
                    formTitle={`Editing Question Q${idx + 1}`}
                    submitLabel="Save Question Changes"
                    values={editValues}
                    onChange={setEditValues}
                    onSubmit={handleSaveEdit}
                    onCancel={cancelEdit}
                    saving={editSaving}
                    error={editError}
                    idPrefix={`qb-edit-${idx}`}
                  />
                ) : (
                  <>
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
                        className="portal-btn portal-btn-sm"
                        onClick={() => startEdit(q, idx)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="portal-btn portal-btn-sm portal-btn-danger"
                        onClick={() => handleDelete(q, idx)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
