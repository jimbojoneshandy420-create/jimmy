import { useState } from 'react'
import { Icons } from '../components/Icons'
import { Badge, Modal } from '../components/UI'
import { fmtDate } from '../lib/helpers'
import { addJob, updateJobStatus, deleteJob } from '../lib/db'

export default function JobsPage({ customers, jobs, onRefresh }) {
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ customer_id: "", title: "", date: "", time: "", notes: "" })
  const [saving, setSaving] = useState(false)

  const handleAdd = async () => {
    if (!form.customer_id || !form.title || !form.date) return
    setSaving(true)
    try {
      await addJob(form)
      setForm({ customer_id: "", title: "", date: "", time: "", notes: "" })
      setShowNew(false)
      await onRefresh()
    } catch (e) { alert("Error: " + e.message) }
    setSaving(false)
  }

  const handleStatusChange = async (id, status) => {
    await updateJobStatus(id, status)
    await onRefresh()
  }

  const handleDelete = async (id) => {
    await deleteJob(id)
    await onRefresh()
  }

  const order = { "in-progress": 0, scheduled: 1, completed: 2 }
  const sorted = [...jobs].sort((a, b) => order[a.status] - order[b.status])

  return (
    <div>
      <div className="flex justify-between items-center mb-28">
        <div>
          <h1 className="page-title">Jobs</h1>
          <p className="page-subtitle">{jobs.filter(j => j.status !== "completed").length} active jobs</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}>{Icons.plus} New Job</button>
      </div>

      {sorted.map(job => (
        <div className="job-card" key={job.id}>
          <div style={{ flex: 1 }}>
            <div className="flex items-center gap-12" style={{ marginBottom: 6 }}>
              <span className="text-bold" style={{ fontSize: 15 }}>{job.title}</span>
              <Badge status={job.status} />
            </div>
            <div className="text-muted text-sm">{job.customers?.name} · {fmtDate(job.date)} {job.time && `at ${job.time}`}</div>
            {job.notes && <div className="text-xs" style={{ marginTop: 4, fontStyle: "italic" }}>📝 {job.notes}</div>}
          </div>
          <div className="flex gap-6" style={{ flexShrink: 0 }}>
            {job.status === "scheduled" && <button className="btn-sm btn-warning" onClick={() => handleStatusChange(job.id, "in-progress")}>Start</button>}
            {job.status === "in-progress" && <button className="btn-sm btn-success" onClick={() => handleStatusChange(job.id, "completed")}>{Icons.check} Complete</button>}
            <button className="btn-sm btn-danger" onClick={() => handleDelete(job.id)}>{Icons.trash}</button>
          </div>
        </div>
      ))}
      {jobs.length === 0 && <div className="panel"><div className="empty-state">No jobs scheduled yet.</div></div>}

      <Modal open={showNew} onClose={() => setShowNew(false)} title="Schedule Job">
        <div className="form-group">
          <label className="form-label">Customer</label>
          <select className="form-input" value={form.customer_id} onChange={e => setForm({ ...form, customer_id: e.target.value })}>
            <option value="">Select customer...</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Job Title</label>
          <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Fix kitchen sink" />
        </div>
        <div className="form-row" style={{ marginBottom: 18 }}>
          <div>
            <label className="form-label">Date</label>
            <input type="date" className="form-input" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="form-label">Time</label>
            <input className="form-input" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} placeholder="9:00 AM" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-input" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Special instructions, materials needed..." style={{ minHeight: 80, resize: "vertical" }} />
        </div>
        <button className="btn-primary btn-full" onClick={handleAdd} disabled={saving}>{saving ? "Saving..." : "Schedule Job"}</button>
      </Modal>
    </div>
  )
}
