export const fmt = (n) => "$" + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")

export const fmtDate = (d) => {
  if (!d) return "—"
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

export const invTotal = (items) => {
  if (!items || !Array.isArray(items)) return 0
  return items.reduce((s, i) => s + i.qty * Number(i.rate), 0)
}
