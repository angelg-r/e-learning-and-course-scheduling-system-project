import { useState } from 'react'

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E']

export default function InteractiveQuiz({ course, savedResult, onSubmitQuiz, onOpenCertificate }) {
  const questions = course.quizQuestions || []
  const [phase, setPhase] = useState('intro') // 'intro' | 'playing' | 'summary'
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState(null)
  const [checked, setChecked] = useState(false)
  const [answers, setAnswers] = useState([])
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  if (questions.length === 0) return null

  const currentQ = questions[currentIdx]
  const isLast = currentIdx === questions.length - 1
  const isCorrect = checked && selectedOpt === currentQ?.correctIndex

  const startQuiz = () => {
    setPhase('playing')
    setCurrentIdx(0)
    setSelectedOpt(null)
    setChecked(false)
    setAnswers([])
    setStreak(0)
    setBestStreak(0)
  }

  const handleCheck = () => {
    if (selectedOpt === null || checked) return
    setChecked(true)
    if (selectedOpt === currentQ.correctIndex) {
      const nextStreak = streak + 1
      setStreak(nextStreak)
      setBestStreak((prev) => Math.max(prev, nextStreak))
    } else {
      setStreak(0)
    }
  }

  const handleNext = async () => {
    const nextAnswers = [...answers, selectedOpt]
    if (!isLast) {
      setAnswers(nextAnswers)
      setCurrentIdx((i) => i + 1)
      setSelectedOpt(null)
      setChecked(false)
      return
    }

    setSubmitting(true)
    try {
      await onSubmitQuiz(course, nextAnswers)
      setPhase('summary')
    } finally {
      setSubmitting(false)
    }
  }

  const progressPct = phase === 'summary'
    ? 100
    : Math.round(((currentIdx + (checked ? 1 : 0)) / questions.length) * 100)

  return (
    <div className="quiz-box">
      {phase === 'intro' && (
        <div className="quiz-intro">
          <div className="quiz-intro-head">
            <div>
              <span className="portal-badge portal-badge-neutral">Course Assessment</span>
              <h3 className="quiz-title">Interactive Knowledge Check</h3>
            </div>
            <span className="quiz-meta-pill">{questions.length} Question{questions.length === 1 ? '' : 's'} &bull; Pass: 70%</span>
          </div>

          {savedResult && (
            <div className={`quiz-saved-banner ${savedResult.passed ? 'is-pass' : 'is-retry'}`}>
              <span>
                Latest Score: <strong>{savedResult.score}/{savedResult.total} ({savedResult.percentage}%)</strong>
              </span>
              <span className={`portal-badge ${savedResult.passed ? 'portal-badge-success' : 'portal-badge-warning'}`}>
                {savedResult.passed ? 'Passed' : 'Try Again'}
              </span>
            </div>
          )}

          <div className="portal-form-actions" style={{ marginTop: '0.75rem' }}>
            <button type="button" className="portal-btn portal-btn-sm" onClick={startQuiz}>
              {savedResult ? 'Retake Quiz Challenge' : 'Start Quiz Challenge'}
            </button>
            {savedResult?.passed && (
              <button
                type="button"
                className="portal-btn portal-btn-sm portal-btn-secondary"
                onClick={() => onOpenCertificate(course, savedResult)}
              >
                View / Print E-Certificate
              </button>
            )}
          </div>
        </div>
      )}

      {phase === 'playing' && currentQ && (
        <div className="quiz-stage">
          <div className="quiz-topbar">
            <span className="quiz-step-label">
              Question <strong>{currentIdx + 1}</strong> of {questions.length} &bull; {currentQ.points || 1} pt{(currentQ.points || 1) === 1 ? '' : 's'}
            </span>
            {streak > 0 && (
              <span className="quiz-streak-badge">
                {streak} in a row!
              </span>
            )}
          </div>

          <div className="academy-progress-track" style={{ marginBottom: '0.85rem' }}>
            <div className="academy-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <p className="quiz-question-text">{currentQ.question}</p>

          <div className="quiz-options">
            {currentQ.options.map((opt, idx) => {
              let stateClass = ''
              if (checked) {
                if (idx === currentQ.correctIndex) stateClass = 'is-correct'
                else if (idx === selectedOpt) stateClass = 'is-wrong'
              } else if (idx === selectedOpt) {
                stateClass = 'is-selected'
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={checked}
                  className={`quiz-option-card ${stateClass}`}
                  onClick={() => setSelectedOpt(idx)}
                >
                  <span className="quiz-option-letter">{OPTION_LETTERS[idx] || idx + 1}</span>
                  <span className="quiz-option-text">{opt}</span>
                </button>
              )
            })}
          </div>

          {checked && (
            <div className={`quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`} role="status">
              <div>
                {isCorrect
                  ? `Correct! (+${currentQ.points || 1} pt${(currentQ.points || 1) === 1 ? '' : 's'})`
                  : `Not quite. Correct answer: ${currentQ.options[currentQ.correctIndex]}`}
              </div>
              {currentQ.explanation && (
                <div style={{ marginTop: '0.25rem', fontWeight: 500 }}>{currentQ.explanation}</div>
              )}
            </div>
          )}

          <div className="portal-form-actions" style={{ marginTop: '0.85rem' }}>
            {!checked ? (
              <button
                type="button"
                className="portal-btn portal-btn-sm"
                disabled={selectedOpt === null}
                onClick={handleCheck}
              >
                Check Answer
              </button>
            ) : (
              <button
                type="button"
                className="portal-btn portal-btn-sm"
                disabled={submitting}
                onClick={handleNext}
              >
                {submitting ? 'Saving Score...' : isLast ? 'Finish & Save Score' : 'Next Question →'}
              </button>
            )}
            <button
              type="button"
              className="portal-btn portal-btn-sm portal-btn-secondary"
              onClick={() => setPhase('intro')}
            >
              Exit Quiz
            </button>
          </div>
        </div>
      )}

      {phase === 'summary' && savedResult && (
        <div className="quiz-summary">
          <div className={`quiz-score-ring ${savedResult.passed ? 'is-pass' : 'is-retry'}`}>
            <strong>{savedResult.percentage}%</strong>
            <span>{savedResult.score}/{savedResult.total}</span>
          </div>
          <h3 className="quiz-title" style={{ marginTop: '0.6rem' }}>
            {savedResult.passed ? 'Congratulations! You Passed!' : 'Keep Practicing!'}
          </h3>
          <p className="portal-subtitle" style={{ marginBottom: '0.6rem' }}>
            {savedResult.passed
              ? `Best streak: ${bestStreak} in a row. Your GRTI E-Certificate is ready.`
              : `You need 70% to pass. Best streak: ${bestStreak}. Review the materials and try again!`}
          </p>
          <div className="portal-form-actions" style={{ justifyContent: 'center' }}>
            {savedResult.passed && (
              <button
                type="button"
                className="portal-btn portal-btn-sm"
                onClick={() => onOpenCertificate(course, savedResult)}
              >
                View / Print E-Certificate
              </button>
            )}
            <button type="button" className="portal-btn portal-btn-sm portal-btn-secondary" onClick={startQuiz}>
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
