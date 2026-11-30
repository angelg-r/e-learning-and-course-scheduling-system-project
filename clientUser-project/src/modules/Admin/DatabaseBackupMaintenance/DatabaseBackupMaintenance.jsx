import { useRef, useState } from 'react'
import { apiFetch } from '../../../config/api'

export default function DatabaseBackupMaintenance() {
  const [logs, setLogs] = useState([])
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  const handleExport = async () => {
    setError('')
    setNotice('')
    try {
      const payload = await apiFetch('/api/backup/export')
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `grti-mongodb-backup-${Date.now()}.json`
      link.click()
      URL.revokeObjectURL(url)

      setLogs((prev) => [
        { id: Date.now(), date: new Date().toLocaleString(), type: 'Full MongoDB JSON Export', status: 'Completed' },
        ...prev,
      ])
    } catch (err) {
      setError(err.message)
    }
  }

  const handleRestore = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    setNotice('')
    try {
      const text = await file.text()
      const json = JSON.parse(text)
      const data = await apiFetch('/api/backup/restore', {
        method: 'POST',
        body: JSON.stringify(json),
      })
      setNotice(data.message)
      setLogs((prev) => [
        { id: Date.now(), date: new Date().toLocaleString(), type: 'JSON Backup Restore', status: 'Completed' },
        ...prev,
      ])
    } catch (err) {
      setError(err.message || 'Invalid backup JSON file.')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <section className="module-container">
      <h1>Database Backup &amp; Maintenance</h1>
      <p className="portal-subtitle">
        Export a full snapshot of your MongoDB collections (including inquiries &amp; notifications) or restore courses, venues, and inquiries from a backup JSON.
      </p>
      {notice && <p className="portal-notice" role="status">{notice}</p>}
      {error && <p className="portal-notice portal-notice-error">{error}</p>}

      <div className="portal-toolbar">
        <button type="button" className="portal-btn" onClick={handleExport}>
          Export MongoDB JSON Backup
        </button>

        <label className="portal-btn portal-btn-secondary" style={{ cursor: 'pointer' }}>
          Import / Restore JSON Backup
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleRestore}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      <div className="portal-table-wrap">
        <table className="portal-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Operation</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr><td colSpan={3}>No exports or restores run in this session yet.</td></tr>
            ) : logs.map((log) => (
              <tr key={log.id}>
                <td>{log.date}</td>
                <td>{log.type}</td>
                <td><span className="portal-badge portal-badge-success">{log.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
