import { useEffect, useState } from 'react'
import { apiFetch } from '../../../config/api'

export default function ContactInquiries() {
  const [inquiries, setInquiries] = useState([])
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch('/api/contact')
      .then((data) => { if (active) setInquiries(data.inquiries || []) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  const toggleStatus = async (id) => {
    setError('')
    try {
      const data = await apiFetch(`/api/contact/${id}/status`, { method: 'PATCH' })
      setInquiries((prev) => prev.map((item) => (item._id === id ? data.inquiry : item)))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    setError('')
    try {
      await apiFetch(`/api/contact/${id}`, { method: 'DELETE' })
      setInquiries((prev) => prev.filter((item) => item._id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const rows = inquiries.filter((i) => filter === 'All' || i.status === filter)

  return (
    <section className="module-container">
      <h1>Contact Inquiries</h1>
      <p className="portal-subtitle">Review and manage training inquiries submitted through the public Contact page.</p>
      {error && <p className="portal-notice portal-notice-error">{error}</p>}

      <div className="portal-toolbar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Inquiries</option>
          <option value="New">New</option>
          <option value="Reviewed">Reviewed</option>
        </select>
      </div>

      <div className="portal-table-wrap">
        <table className="portal-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Sender</th>
              <th>Course of Interest</th>
              <th>Message</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6}>No contact inquiries found.</td></tr>
            ) : rows.map((inq) => (
              <tr key={inq._id}>
                <td>{inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : '—'}</td>
                <td>
                  <strong>{inq.fullName}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{inq.email}</div>
                </td>
                <td>{inq.courseInterest}</td>
                <td>{inq.message}</td>
                <td>
                  <span className={`portal-badge ${inq.status === 'Reviewed' ? 'portal-badge-success' : 'portal-badge-warning'}`}>
                    {inq.status}
                  </span>
                </td>
                <td className="portal-actions-cell">
                  <button
                    type="button"
                    className="portal-btn portal-btn-sm portal-btn-secondary"
                    onClick={() => toggleStatus(inq._id)}
                  >
                    {inq.status === 'New' ? 'Mark Reviewed' : 'Reopen'}
                  </button>
                  <button
                    type="button"
                    className="portal-btn portal-btn-sm portal-btn-danger"
                    onClick={() => handleDelete(inq._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
