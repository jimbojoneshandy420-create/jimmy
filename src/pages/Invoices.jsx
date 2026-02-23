import { useState } from 'react'
import { Icons } from '../components/Icons'
import { Badge, Modal, CustomerSearch } from '../components/UI'
import { fmt, fmtDate, invTotal } from '../lib/helpers'
import { addInvoice, updateInvoiceStatus, deleteInvoice } from '../lib/db'
import { generateInvoicePDF } from '../lib/pdf'

export default function InvoicesPage({ customers, invoices, onRefresh }) {
  const [showNew, setShowNew] = useState(false)
  const [showDetail, setShowDetail] = useState(null)
  const [form, setForm] = useState({ customer_id: "", due_date: "", items: [{ desc: "", qty: 1, rate: "" }] })
  const [saving, setSaving] = useState(false)

  const handleAdd = async () => {
    if (!form.customer_id || !form.due_date || !form.items[0].desc) return
    setSaving(true)
    try {
      await addInvoice(
        { customer_id: form.customer_id, date: new Date().toISOString().split("T")[0], due_date: form.due_date },
        form.items.map(i => ({ ...i, rate: Number(i.rate) }))
      )
      setForm({ customer_id: "", due_date: "", items: [{ desc: "", qty: 1, rate: "" }] })
      setShowNew(false)
      await onRefresh()
    } catch (e) { alert("Error: " + e.message) }
    setSaving(false)
  }

  const handleStatusChange = async (id, status) => {
    await updateInvoiceStatus(id, status)
    await onRefresh()
  }

  const handleDelete = async (id) => {
    await deleteInvoice(id)
    setShowDetail(null)
    await onRefresh()
  }

  const updateItem = (idx, field, val) => {
    const items = [...form.items]; items[idx] = { ...items[idx], [field]: val }; setForm({ ...form, items })
  }

  const detailInv = showDetail ? invoices.find(i => i.id === showDetail) : null
  const detailCust = detailInv?.customers || null

  return (
    <div>
      <div className="flex justify-between items-center mb-28">
        <div>
          <h1 className="page-title">Invoices</h1>
          <p className="page-subtitle">{invoices.length} total invoices</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}>{Icons.plus} New Invoice</button>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <table className="data-table">
          <thead>
            <tr><th>Customer</th><th>Date</th><th>Due Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {invoices.map(inv => (
              <tr key={inv.id} onClick={() => setShowDetail(inv.id)}>
                <td className="text-bold">{inv.customers?.name || "—"}</td>
                <td className="text-muted">{fmtDate(inv.date)}</td>
                <td className="text-muted">{fmtDate(inv.due_date)}</td>
                <td className="text-bold">{fmt(invTotal(inv.invoice_items))}</td>
                <td><Badge status={inv.status} /></td>
                <td onClick={e => e.stopPropagation()}>
                  <div className="flex gap-6">
                    {inv.status !== "paid" && <button className="btn-sm btn-success" onClick={() => handleStatusChange(inv.id, "paid")}>{Icons.check} Paid</button>}
                    <button className="btn-sm" style={{ background: "#e3f2fd", color: "#1565c0" }} onClick={() => generateInvoicePDF(inv, inv.customers, inv.invoice_items)} title="Download PDF">{Icons.download} PDF</button>
                    <button className="btn-sm btn-danger" onClick={() => handleDelete(inv.id)}>{Icons.trash}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoices.length === 0 && <div className="empty-state">No invoices yet. Create your first one!</div>}
      </div>

      {/* New Invoice */}
      <Modal open={showNew} onClose={() => setShowNew(false)} title="Create Invoice">
        <CustomerSearch customers={customers} value={form.customer_id} onChange={id => setForm({ ...form, customer_id: id })} />
        <div className="form-group">
          <label className="form-label">Due Date</label>
          <input type="date" className="form-input" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Line Items</label>
          {form.items.map((item, idx) => (
            <div className="line-item-row" key={idx}>
              <input className="form-input" placeholder="Description" value={item.desc} onChange={e => updateItem(idx, "desc", e.target.value)} />
              <input className="form-input" type="number" placeholder="Qty" value={item.qty} onChange={e => updateItem(idx, "qty", Number(e.target.value))} />
              <input className="form-input" type="number" placeholder="Rate ($)" value={item.rate} onChange={e => updateItem(idx, "rate", e.target.value)} />
            </div>
          ))}
          <button className="btn-secondary" style={{ fontSize: 12, padding: "7px 14px" }} onClick={() => setForm({ ...form, items: [...form.items, { desc: "", qty: 1, rate: "" }] })}>+ Add Line</button>
        </div>
        {form.items[0]?.rate && (
          <div style={{ textAlign: "right", fontSize: 18, fontWeight: 800, marginBottom: 16 }}>
            Total: {fmt(form.items.reduce((s, i) => s + (i.qty || 0) * (Number(i.rate) || 0), 0))}
          </div>
        )}
        <button className="btn-primary btn-full" onClick={handleAdd} disabled={saving}>{saving ? "Saving..." : "Create Invoice"}</button>
      </Modal>

      {/* Invoice Detail */}
      <Modal open={!!showDetail} onClose={() => setShowDetail(null)} title="Invoice Detail">
        {detailInv && (
          <div>
            <div className="inv-detail-header">
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#1e3a5f" }}>Jimmy Hernandez</div>
                <div className="text-muted text-sm">Handyman Services</div>
              </div>
              <Badge status={detailInv.status} />
            </div>
            <div className="inv-detail-grid">
              <div>
                <div className="inv-detail-label">Bill To</div>
                <div className="text-bold" style={{ fontSize: 14, marginTop: 4 }}>{detailCust?.name}</div>
                <div className="text-muted text-sm">{detailCust?.address}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="inv-detail-label">Invoice Date</div>
                <div style={{ fontSize: 14, marginTop: 4 }}>{fmtDate(detailInv.date)}</div>
                <div className="inv-detail-label" style={{ marginTop: 12 }}>Due Date</div>
                <div style={{ fontSize: 14, marginTop: 4 }}>{fmtDate(detailInv.due_date)}</div>
              </div>
            </div>
            <table className="inv-detail-table">
              <thead><tr><th style={{ textAlign: "left" }}>Description</th><th style={{ textAlign: "center" }}>Qty</th><th style={{ textAlign: "right" }}>Rate</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
              <tbody>
                {detailInv.invoice_items?.map((item, i) => (
                  <tr key={i}>
                    <td>{item.description}</td>
                    <td style={{ textAlign: "center" }} className="text-muted">{item.qty}</td>
                    <td style={{ textAlign: "right" }} className="text-muted">{fmt(item.rate)}</td>
                    <td style={{ textAlign: "right" }} className="text-bold">{fmt(item.qty * Number(item.rate))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="inv-total">
              <span className="text-muted" style={{ marginRight: 12 }}>Total</span>
              <span style={{ fontSize: 24, fontWeight: 800, color: "#1e3a5f" }}>{fmt(invTotal(detailInv.invoice_items))}</span>
            </div>
            <button className="btn-primary btn-full" style={{ marginTop: 20 }} onClick={() => generateInvoicePDF(detailInv, detailCust, detailInv.invoice_items)}>
              {Icons.download} Download PDF
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}
