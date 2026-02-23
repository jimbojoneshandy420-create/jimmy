import { Icons } from '../components/Icons'
import { Badge } from '../components/UI'
import { fmt, fmtDate, invTotal } from '../lib/helpers'

export default function Dashboard({ customers, invoices, jobs, setPage }) {
  const totalRevenue = invoices.filter(i => i.status === "paid").reduce((s, i) => s + invTotal(i.invoice_items), 0)
  const outstanding = invoices.filter(i => i.status !== "paid").reduce((s, i) => s + invTotal(i.invoice_items), 0)
  const overdueCount = invoices.filter(i => i.status === "overdue").length
  const activeJobs = jobs.filter(j => j.status !== "completed").length

  const cards = [
    { label: "Revenue Collected", value: fmt(totalRevenue), icon: Icons.dollar, color: "#2e7d32", bg: "#e8f5e9" },
    { label: "Outstanding", value: fmt(outstanding), icon: Icons.clock, color: "#e65100", bg: "#fff3e0" },
    { label: "Overdue Invoices", value: overdueCount, icon: Icons.inv, color: "#c62828", bg: "#fce4ec" },
    { label: "Active Jobs", value: activeJobs, icon: Icons.wrench, color: "#1565c0", bg: "#e3f2fd" },
  ]

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>Good morning, Jimmy 👋</h1>
        <p className="text-muted" style={{ marginTop: 6, fontSize: 15 }}>Here's your business at a glance.</p>
      </div>

      <div className="stat-grid">
        {cards.map((c, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-icon" style={{ background: c.bg, color: c.color }}>{c.icon}</div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Recent Invoices</h3>
            <button className="panel-link" onClick={() => setPage("invoices")}>View All →</button>
          </div>
          {invoices.slice(-3).reverse().map(inv => (
            <div className="panel-row" key={inv.id}>
              <div>
                <div className="text-bold" style={{ fontSize: 14 }}>{inv.customers?.name || "—"}</div>
                <div className="text-xs">{fmtDate(inv.date)}</div>
              </div>
              <div className="flex items-center gap-12">
                <span className="text-bold" style={{ fontSize: 14 }}>{fmt(invTotal(inv.invoice_items))}</span>
                <Badge status={inv.status} />
              </div>
            </div>
          ))}
          {invoices.length === 0 && <div style={{ padding: "20px 24px", color: "#94a3b8", fontSize: 14 }}>No invoices yet</div>}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Upcoming Jobs</h3>
            <button className="panel-link" onClick={() => setPage("jobs")}>View All →</button>
          </div>
          {jobs.filter(j => j.status !== "completed").slice(0, 3).map(job => (
            <div className="panel-row" key={job.id}>
              <div>
                <div className="text-bold" style={{ fontSize: 14 }}>{job.title}</div>
                <div className="text-xs">{job.customers?.name} · {fmtDate(job.date)} at {job.time}</div>
              </div>
              <Badge status={job.status} />
            </div>
          ))}
          {jobs.filter(j => j.status !== "completed").length === 0 && <div style={{ padding: "20px 24px", color: "#94a3b8", fontSize: 14 }}>No active jobs</div>}
        </div>
      </div>
    </div>
  )
}
