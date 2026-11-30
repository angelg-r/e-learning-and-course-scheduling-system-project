import { useEffect, useState } from 'react'
import { apiFetch } from '../../../config/api'

export default function OnlineReservation() {
  const [schedules, setSchedules] = useState([])
  const [reservations, setReservations] = useState([])
  const [scheduleId, setScheduleId] = useState('')
  const [trainingMode, setTrainingMode] = useState('Office Training')
  const [notes, setNotes] = useState('')
  const [activeSlip, setActiveSlip] = useState(null)
  const [paymentRef, setPaymentRef] = useState('')
  const [receiptFile, setReceiptFile] = useState(null)
  const [uploadingReceipt, setUploadingReceipt] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([apiFetch('/api/schedules'), apiFetch('/api/reservations')])
      .then(([schedRes, resRes]) => {
        if (!active) return
        const list = schedRes.schedules || []
        setSchedules(list)
        if (list.length > 0) setScheduleId(list[0]._id)
        setReservations(resRes.reservations || [])
      })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  const handleReserve = async (event) => {
    event.preventDefault()
    setNotice('')
    setError('')
    try {
      const data = await apiFetch('/api/reservations', {
        method: 'POST',
        body: JSON.stringify({ scheduleId, trainingMode, notes }),
      })
      setReservations((prev) => [data.reservation, ...prev])
      setNotes('')
      setNotice('Reservation saved! Your booking transaction slip is ready.')
      setActiveSlip(data.reservation)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCancel = async (id) => {
    try {
      await apiFetch(`/api/reservations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Cancelled' }),
      })
      setReservations((prev) => prev.map((r) => (r._id === id ? { ...r, status: 'Cancelled' } : r)))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleUploadReceipt = async (event) => {
    event.preventDefault()
    if (!activeSlip || !receiptFile) return
    setUploadingReceipt(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('receipt', receiptFile)
      formData.append('paymentReference', paymentRef)
      const data = await apiFetch(`/api/reservations/${activeSlip._id}/receipt`, {
        method: 'POST',
        body: formData,
      })
      const updated = { ...activeSlip, ...data.reservation }
      setActiveSlip(updated)
      setReservations((prev) => prev.map((r) => (r._id === activeSlip._id ? { ...r, ...data.reservation } : r)))
      setPaymentRef('')
      setReceiptFile(null)
      setNotice('Payment receipt uploaded! Admin will verify it shortly.')
    } catch (err) {
      setError(err.message)
    } finally {
      setUploadingReceipt(false)
    }
  }

  return (
    <section className="module-container">
      <h1>Online Plotting &amp; Reservation</h1>
      <p className="portal-subtitle">Reserve your slot in an active training schedule and view your booking slip.</p>

      {notice && <p className="portal-notice" role="status">{notice}</p>}
      {error && <p className="portal-notice portal-notice-error" role="alert">{error}</p>}

      <form className="portal-form" onSubmit={handleReserve}>
        <div className="portal-form-grid">
          <div className="portal-field">
            <label htmlFor="res-schedule">Select Plotted Schedule</label>
            <select id="res-schedule" value={scheduleId} onChange={(e) => setScheduleId(e.target.value)} required>
              {schedules.length === 0 && <option value="">No schedules available</option>}
              {schedules.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.course?.title} — {s.date} ({s.slot}) [{s.openSlots} left]
                </option>
              ))}
            </select>
          </div>
          <div className="portal-field">
            <label htmlFor="res-mode">Training Mode</label>
            <select id="res-mode" value={trainingMode} onChange={(e) => setTrainingMode(e.target.value)}>
              <option>Office Training</option>
              <option>Virtual Training</option>
              <option>Group Training</option>
              <option>1-to-1 Training</option>
            </select>
          </div>
          <div className="portal-field">
            <label htmlFor="res-notes">Notes (Optional)</label>
            <input id="res-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any special requirements" />
          </div>
        </div>
        <div className="portal-form-actions">
          <button type="submit" className="portal-btn" disabled={!scheduleId}>Submit Reservation</button>
        </div>
      </form>

      <h2 className="portal-section-title">My Reservations</h2>
      <div className="portal-table-wrap">
        <table className="portal-table">
          <thead>
            <tr>
              <th>Booking Ref</th>
              <th>Course &amp; Schedule</th>
              <th>Venue</th>
              <th>Mode</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length === 0 ? (
              <tr><td colSpan={6}>No reservations yet.</td></tr>
            ) : reservations.map((r) => (
              <tr key={r._id}>
                <td><strong>{r.referenceCode || '—'}</strong></td>
                <td><strong>{r.schedule?.course?.title}</strong> — {r.schedule?.date} ({r.schedule?.slot})</td>
                <td>{r.schedule?.venue?.name}</td>
                <td>{r.trainingMode}</td>
                <td>
                  <span className={`portal-badge ${r.status === 'Confirmed' ? 'portal-badge-success' : r.status === 'Pending' ? 'portal-badge-warning' : 'portal-badge-neutral'}`}>
                    {r.status}
                  </span>
                </td>
                <td className="portal-actions-cell">
                  <button type="button" className="portal-btn portal-btn-sm portal-btn-secondary" onClick={() => setActiveSlip(r)}>
                    View Slip
                  </button>
                  {r.status !== 'Cancelled' && (
                    <button type="button" className="portal-btn portal-btn-sm portal-btn-danger" onClick={() => handleCancel(r._id)}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {activeSlip && (
        <div className="portal-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="slip-title">
          <div className="portal-modal-card">
            <div className="portal-modal-header">
              <h2 id="slip-title">GRTI Booking Transaction Slip</h2>
              <button
                type="button"
                className="portal-btn portal-btn-sm portal-btn-secondary"
                onClick={() => setActiveSlip(null)}
              >
                Close
              </button>
            </div>
            <p className="portal-subtitle">
              View-only transaction summary. Please present this reference code at the GRTI branch to settle fees and confirm your slot.
            </p>
            <dl className="portal-slip-grid">
              <div>
                <dt>Transaction Reference</dt>
                <dd><strong>{activeSlip.referenceCode || 'Pending Ref'}</strong></dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{activeSlip.status}</dd>
              </div>
              <div>
                <dt>Course</dt>
                <dd>{activeSlip.schedule?.course?.title || '—'}</dd>
              </div>
              <div>
                <dt>Schedule</dt>
                <dd>{activeSlip.schedule ? `${activeSlip.schedule.date} (${activeSlip.schedule.slot})` : '—'}</dd>
              </div>
              <div>
                <dt>Venue</dt>
                <dd>{activeSlip.schedule?.venue?.name || '—'}</dd>
              </div>
              <div>
                <dt>Training Mode</dt>
                <dd>{activeSlip.trainingMode}</dd>
              </div>
              <div>
                <dt>Payment Status</dt>
                <dd><strong>{activeSlip.paymentStatus || 'Unpaid'}</strong></dd>
              </div>
              {activeSlip.receiptUrl && (
                <div>
                  <dt>Uploaded Receipt</dt>
                  <dd><a href={activeSlip.receiptUrl} target="_blank" rel="noreferrer">View Receipt</a></dd>
                </div>
              )}
            </dl>

            {activeSlip.status !== 'Cancelled' && activeSlip.paymentStatus !== 'Verified' && (
              <form onSubmit={handleUploadReceipt} style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <strong style={{ fontSize: '0.85rem', color: 'var(--olive)' }}>Upload Payment Receipt (GCash / Bank / Branch)</strong>
                <input
                  placeholder="Reference # (optional)"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                />
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                  required
                />
                <button type="submit" className="portal-btn portal-btn-sm" disabled={!receiptFile || uploadingReceipt}>
                  {uploadingReceipt ? 'Uploading Receipt...' : 'Submit Payment Receipt'}
                </button>
              </form>
            )}
            <div className="portal-form-actions">
              <button type="button" className="portal-btn" onClick={() => window.print()}>
                Print Slip
              </button>
              <button type="button" className="portal-btn portal-btn-secondary" onClick={() => setActiveSlip(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
