import { useEffect, useState } from 'react'
import { apiFetch } from '../../../config/api'

export default function ReservationManagement() {
  const [reservations, setReservations] = useState([])
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch('/api/reservations')
      .then((data) => { if (active) setReservations(data.reservations || []) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  const updateStatus = async (id, status) => {
    setError('')
    try {
      await apiFetch(`/api/reservations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setReservations((prev) => prev.map((r) => (r._id === id ? { ...r, status } : r)))
    } catch (err) {
      setError(err.message)
    }
  }

  const verifyPayment = async (id) => {
    setError('')
    try {
      const data = await apiFetch(`/api/reservations/${id}/payment`, {
        method: 'PATCH',
        body: JSON.stringify({ paymentStatus: 'Verified' }),
      })
      setReservations((prev) => prev.map((r) => (r._id === id ? data.reservation : r)))
    } catch (err) {
      setError(err.message)
    }
  }

  const rows = reservations.filter((r) => filter === 'All' || r.status === filter)

  return (
    <section className="module-container">
      <h1>Reservation Management</h1>
      <p className="portal-subtitle">Confirm reservations, verify uploaded payment receipts, or cancel slots.</p>
      {error && <p className="portal-notice portal-notice-error">{error}</p>}

      <div className="portal-toolbar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Reservations</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="portal-table-wrap">
        <table className="portal-table">
          <thead>
            <tr>
              <th>Booking Ref</th>
              <th>Trainee</th>
              <th>Course &amp; Schedule</th>
              <th>Payment / Receipt</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6}>No reservations found.</td></tr>
            ) : rows.map((r) => (
              <tr key={r._id}>
                <td><strong>{r.referenceCode || '—'}</strong></td>
                <td><strong>{r.trainee?.fullName}</strong></td>
                <td>
                  {r.schedule?.course?.title}
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {r.schedule ? `${r.schedule.date} (${r.schedule.slot}) • ${r.schedule.venue?.name || ''}` : '—'}
                  </div>
                </td>
                <td>
                  <span className={`portal-badge ${r.paymentStatus === 'Verified' ? 'portal-badge-success' : r.paymentStatus === 'Submitted' ? 'portal-badge-warning' : 'portal-badge-neutral'}`}>
                    {r.paymentStatus || 'Unpaid'}
                  </span>
                  {r.paymentReference && (
                    <div style={{ fontSize: '0.75rem', marginTop: '0.2rem' }}>Ref: {r.paymentReference}</div>
                  )}
                  {r.receiptUrl && (
                    <div style={{ marginTop: '0.2rem' }}>
                      <a href={r.receiptUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.78rem' }}>
                        View Receipt
                      </a>
                    </div>
                  )}
                </td>
                <td>
                  <span className={`portal-badge ${r.status === 'Confirmed' ? 'portal-badge-success' : r.status === 'Pending' ? 'portal-badge-warning' : 'portal-badge-neutral'}`}>
                    {r.status}
                  </span>
                </td>
                <td className="portal-actions-cell">
                  {r.paymentStatus !== 'Verified' && r.status !== 'Cancelled' && (
                    <button type="button" className="portal-btn portal-btn-sm" onClick={() => verifyPayment(r._id)}>
                      Verify Payment
                    </button>
                  )}
                  {r.status !== 'Confirmed' && (
                    <button type="button" className="portal-btn portal-btn-sm portal-btn-secondary" onClick={() => updateStatus(r._id, 'Confirmed')}>
                      Confirm
                    </button>
                  )}
                  {r.status !== 'Cancelled' && (
                    <button type="button" className="portal-btn portal-btn-sm portal-btn-danger" onClick={() => updateStatus(r._id, 'Cancelled')}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
