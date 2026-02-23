import { useState } from 'react'
import { Icons } from '../components/Icons'
import { Modal } from '../components/UI'
import { fmt, invTotal } from '../lib/helpers'
import { addCustomer, deleteCustomer } from '../lib/db'

export default function CustomersPage({ customers, invoices, jobs, onRefresh }) {
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", notes: "" })
  const [saving, setSaving] = useState(false)

  const handleAdd = async () => {
    if (!form.name) return
    setSaving(true)
    try {
      await addCustomer(form)
      setForm({ name: "", phone: "", email: "", address: "", notes: "" })
      setShowNew(false)
      await onRefresh()
    } catch (e) { alert("Error: " + e.message) }
    setSaving(false)
  }

  const handleDelete = async (id) => {
    await deleteCustomer(id)
    await onRefresh()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-28">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">{customers.length} contacts</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}>{Icons.plus} Add Customer</button>
      </div>

      <div className="customer-grid">
        {customers.map(c => {
          const ci = invoices.filter(i => i.customer_id === c.id)
          const cj = jobs.filter(j => j.customer_id === c.id)
          const billed = ci.reduce((s, i) => s + invTotal(i.invoice_items), 0)
          return (
            <div className="customer-card" key={c.id}>
              <div className="flex justify-between" style={{ alignItems: "flex-start" }}>
                <div className="flex items-center gap-12">
                  <div className="avatar">{c.name.split(" ").map(n => n[0]).join("")}</div>
                  <div>
                    <div className="text-bold" style={{ fontSize: 15 }}>{c.name}</div>
                    <div className="text-muted text-sm">{c.phone}</div>
                  </div>
                </div>
                <button onClick={() => handleDelete(c.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#cbd5e1", padding: 4 }}>{Icons.trash}</button>
              </div>
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #f1f5f9" }}>
                <div className="text-muted text-sm" style={{ marginBottom: 4 }}>{c.email}</div>
                <div className="text-muted text-sm" style={{ marginBottom: c.notes ? 4 : 12 }}>{c.address}</div>
                {c.notes && <div className="text-xs" style={{ marginBottom: 12, fontStyle: "italic", background: "#fffbeb", padding: "6px 10px", borderRadius: 8, border: "1px solid #fef3c7", color: "#92400e" }}>📝 {c.notes}</div>}
                <div className="flex gap-16">
                  <span className="text-xs"><strong className="text-bold">{ci.length}</strong> invoices</span>
                  <span className="text-xs"><strong className="text-bold">{cj.length}</strong> jobs</span>
                  <span className="text-xs"><strong className="text-bold">{fmt(billed)}</strong> billed</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={showNew} onClose={() => setShowNew(false)} title="Add Customer">
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. John Smith" />
        </div>
        <div className="form-row" style={{ marginBottom: 18 }}>
          <div>
            <label className="form-label">Phone</label>
            <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="(303) 555-0100" />
          </div>
          <div>
            <label className="form-label">Email</label>
            <input className="form-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@email.com" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Address</label>
          <input className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="1234 Main St, Denver, CO" />
        </div>
        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-input" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="e.g. Has a gate code, prefers weekends, key under mat..." style={{ minHeight: 80, resize: "vertical" }} />
        </div>
        <button className="btn-primary btn-full" onClick={handleAdd} disabled={saving}>{saving ? "Saving..." : "Add Customer"}</button>
      </Modal>
    </div>
  )
}
