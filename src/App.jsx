import { useState, useEffect, useCallback } from 'react'
import { Icons } from './components/Icons'
import { Spinner } from './components/UI'
import { fetchCustomers, fetchInvoices, fetchJobs } from './lib/db'
import Dashboard from './pages/Dashboard'
import InvoicesPage from './pages/Invoices'
import CustomersPage from './pages/Customers'
import JobsPage from './pages/Jobs'

export default function App() {
  const [page, setPage] = useState("dashboard")
  const [customers, setCustomers] = useState([])
  const [invoices, setInvoices] = useState([])
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadData = useCallback(async () => {
    try {
      const [c, i, j] = await Promise.all([fetchCustomers(), fetchInvoices(), fetchJobs()])
      setCustomers(c)
      setInvoices(i)
      setJobs(j)
      setError(null)
    } catch (e) {
      console.error('Failed to load data:', e)
      setError(e.message)
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Icons.dash },
    { id: "invoices", label: "Invoices", icon: Icons.inv },
    { id: "customers", label: "Customers", icon: Icons.cust },
    { id: "jobs", label: "Jobs", icon: Icons.jobs },
  ]

  if (error) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
        <div style={{ textAlign: "center", maxWidth: 420, padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Connection Error</h2>
          <p style={{ color: "#64748b", fontSize: 14, marginBottom: 20 }}>{error}</p>
          <p style={{ color: "#94a3b8", fontSize: 13 }}>Check your <code>.env</code> file has the correct Supabase URL and anon key.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="icon">{Icons.wrench}</div>
          <div>
            <div className="name">Jimmy Hernandez</div>
            <div className="sub">Handyman Services</div>
          </div>
        </div>
        <nav>
          {navItems.map(item => (
            <button key={item.id} className={`nav-btn ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
              {item.icon} <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">© 2026 Jimmy Hernandez</div>
      </aside>
      <div className="main">
        {loading ? <Spinner /> : (
          <>
            {page === "dashboard" && <Dashboard customers={customers} invoices={invoices} jobs={jobs} setPage={setPage} />}
            {page === "invoices" && <InvoicesPage customers={customers} invoices={invoices} onRefresh={loadData} />}
            {page === "customers" && <CustomersPage customers={customers} invoices={invoices} jobs={jobs} onRefresh={loadData} />}
            {page === "jobs" && <JobsPage customers={customers} jobs={jobs} onRefresh={loadData} />}
          </>
        )}
      </div>
    </div>
  )
}
