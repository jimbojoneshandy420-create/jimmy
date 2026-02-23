import { useState } from 'react'
import { Icons } from './Icons'

export function Badge({ status }) {
  return <span className={`badge badge-${status}`}>{status.replace("-", " ")}</span>
}

export function Modal({ open, onClose, title, children }) {
  return (
    <div className={`modal-overlay ${open ? "open" : ""}`}>
      <div className="modal-backdrop" onClick={onClose}></div>
      <div className="modal-content">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>{Icons.x}</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function CustomerSearch({ customers, value, onChange }) {
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const selected = customers.find(c => c.id === value)
  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="form-group" style={{ position: "relative" }}>
      <label className="form-label">Customer</label>
      {selected && !open ? (
        <div className="form-input" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => { setOpen(true); setSearch("") }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#1e3a5f", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{selected.name.split(" ").map(n => n[0]).join("")}</div>
            <span style={{ fontWeight: 600 }}>{selected.name}</span>
          </div>
          <button onClick={e => { e.stopPropagation(); onChange(""); setSearch(""); setOpen(true) }} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", fontSize: 12 }}>✕</button>
        </div>
      ) : (
        <div>
          <input className="form-input" placeholder="Search by name, phone, or email..." value={search} onChange={e => { setSearch(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} autoComplete="off" />
          {open && (
            <div style={{ position: "absolute", left: 0, right: 0, top: "100%", zIndex: 50, background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 10, marginTop: 4, maxHeight: 200, overflowY: "auto", boxShadow: "0 12px 32px rgba(0,0,0,0.1)" }}>
              {filtered.length === 0 && <div style={{ padding: "14px 16px", color: "#94a3b8", fontSize: 13 }}>No customers found</div>}
              {filtered.map(c => (
                <div key={c.id} onClick={() => { onChange(c.id); setOpen(false); setSearch("") }}
                  style={{ padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, transition: "background 0.15s", borderBottom: "1px solid #f1f5f9" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: "#1e3a5f", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{c.name.split(" ").map(n => n[0]).join("")}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{c.phone} · {c.email}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 60 }}>
      <div style={{ width: 36, height: 36, border: "3px solid #e2e8f0", borderTopColor: "#1e3a5f", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
    </div>
  )
}
