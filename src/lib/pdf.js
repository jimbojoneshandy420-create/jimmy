import jsPDF from 'jspdf'

const fmt = (n) => "$" + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
const fmtDate = (d) => {
  if (!d) return "—"
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}
const invTotal = (items) => items.reduce((s, i) => s + i.qty * Number(i.rate), 0)

export function generateInvoicePDF(inv, cust, items) {
  const doc = new jsPDF()
  const W = doc.internal.pageSize.getWidth()
  const navy = [30, 58, 95]
  const gray = [100, 116, 139]
  const dark = [15, 23, 42]
  const gold = [251, 191, 36]

  // Header bar
  doc.setFillColor(...navy)
  doc.rect(0, 0, W, 38, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont("helvetica", "bold")
  doc.text("Jimmy Hernandez", 20, 18)
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.text("Handyman Services", 20, 26)
  doc.setFontSize(11)
  doc.text("INVOICE", W - 20, 18, { align: "right" })

  // Gold accent
  doc.setFillColor(...gold)
  doc.rect(0, 38, W, 2, "F")

  let y = 52

  // Status badge
  const statusColors = { paid: [46, 125, 50], unpaid: [245, 127, 23], overdue: [198, 40, 40] }
  const sc = statusColors[inv.status] || gray
  doc.setFillColor(...sc)
  doc.roundedRect(W - 52, y - 6, 32, 10, 2, 2, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont("helvetica", "bold")
  doc.text(inv.status.toUpperCase(), W - 36, y + 1, { align: "center" })

  // Bill To
  doc.setTextColor(...gray)
  doc.setFontSize(9)
  doc.setFont("helvetica", "bold")
  doc.text("BILL TO", 20, y)
  y += 7
  doc.setTextColor(...dark)
  doc.setFontSize(13)
  doc.text(cust?.name || "—", 20, y)
  y += 6
  doc.setFontSize(10)
  doc.setTextColor(...gray)
  doc.setFont("helvetica", "normal")
  if (cust?.address) { doc.text(cust.address, 20, y); y += 5 }
  if (cust?.phone) { doc.text(cust.phone, 20, y); y += 5 }
  if (cust?.email) { doc.text(cust.email, 20, y) }

  // Dates
  let ry = 52
  doc.setTextColor(...gray)
  doc.setFontSize(9)
  doc.setFont("helvetica", "bold")
  doc.text("INVOICE DATE", W - 70, ry)
  ry += 6
  doc.setTextColor(...dark)
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(fmtDate(inv.date), W - 70, ry)
  ry += 10
  doc.setTextColor(...gray)
  doc.setFontSize(9)
  doc.setFont("helvetica", "bold")
  doc.text("DUE DATE", W - 70, ry)
  ry += 6
  doc.setTextColor(...dark)
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(fmtDate(inv.due_date), W - 70, ry)

  // Table
  y = 100
  doc.setFillColor(241, 245, 249)
  doc.rect(20, y - 5, W - 40, 10, "F")
  doc.setFontSize(8)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...gray)
  doc.text("DESCRIPTION", 24, y + 1)
  doc.text("QTY", W - 80, y + 1, { align: "center" })
  doc.text("RATE", W - 50, y + 1, { align: "right" })
  doc.text("AMOUNT", W - 24, y + 1, { align: "right" })

  y += 12
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)

  items.forEach((item) => {
    doc.setTextColor(...dark)
    doc.text(item.description, 24, y)
    doc.setTextColor(...gray)
    doc.text(String(item.qty), W - 80, y, { align: "center" })
    doc.text(fmt(item.rate), W - 50, y, { align: "right" })
    doc.setTextColor(...dark)
    doc.setFont("helvetica", "bold")
    doc.text(fmt(item.qty * Number(item.rate)), W - 24, y, { align: "right" })
    doc.setFont("helvetica", "normal")
    y += 4
    doc.setDrawColor(241, 245, 249)
    doc.line(20, y, W - 20, y)
    y += 8
  })

  // Total
  y += 4
  doc.setFillColor(248, 250, 252)
  doc.roundedRect(W - 90, y - 6, 70, 18, 3, 3, "F")
  doc.setTextColor(...gray)
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text("Total", W - 84, y + 4)
  doc.setTextColor(...navy)
  doc.setFontSize(16)
  doc.setFont("helvetica", "bold")
  doc.text(fmt(invTotal(items)), W - 24, y + 5, { align: "right" })

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 20
  doc.setDrawColor(...gold)
  doc.setLineWidth(0.5)
  doc.line(20, footerY - 6, W - 20, footerY - 6)
  doc.setTextColor(...gray)
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.text("Thank you for your business!", 20, footerY)
  doc.text("Jimmy Hernandez · Handyman Services", W - 20, footerY, { align: "right" })

  const custName = (cust?.name || "invoice").replace(/\s+/g, "-").toLowerCase()
  doc.save(`invoice-${custName}-${inv.date}.pdf`)
}
