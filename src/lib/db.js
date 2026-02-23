import { supabase } from './supabase'

// ---- Customers ----
export async function fetchCustomers() {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function addCustomer(customer) {
  const { data, error } = await supabase
    .from('customers')
    .insert([customer])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCustomer(id) {
  const { error } = await supabase.from('customers').delete().eq('id', id)
  if (error) throw error
}

// ---- Invoices ----
export async function fetchInvoices() {
  const { data, error } = await supabase
    .from('invoices')
    .select(`*, invoice_items(*), customers(name, address, phone, email)`)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function addInvoice(invoice, items) {
  // Insert invoice
  const { data: inv, error: invErr } = await supabase
    .from('invoices')
    .insert([{
      customer_id: invoice.customer_id,
      date: invoice.date,
      due_date: invoice.due_date,
      status: 'unpaid',
    }])
    .select()
    .single()
  if (invErr) throw invErr

  // Insert line items
  const itemRows = items.map(i => ({
    invoice_id: inv.id,
    description: i.desc,
    qty: i.qty,
    rate: Number(i.rate),
  }))
  const { error: itemErr } = await supabase.from('invoice_items').insert(itemRows)
  if (itemErr) throw itemErr

  return inv
}

export async function updateInvoiceStatus(id, status) {
  const updates = { status }
  if (status === 'paid') updates.paid_date = new Date().toISOString().split('T')[0]
  else updates.paid_date = null

  const { error } = await supabase.from('invoices').update(updates).eq('id', id)
  if (error) throw error
}

export async function deleteInvoice(id) {
  // invoice_items cascade-deleted automatically
  const { error } = await supabase.from('invoices').delete().eq('id', id)
  if (error) throw error
}

// ---- Jobs ----
export async function fetchJobs() {
  const { data, error } = await supabase
    .from('jobs')
    .select(`*, customers(name)`)
    .order('date', { ascending: true })
  if (error) throw error
  return data
}

export async function addJob(job) {
  const { data, error } = await supabase
    .from('jobs')
    .insert([{
      customer_id: job.customer_id,
      title: job.title,
      date: job.date,
      time: job.time,
      notes: job.notes,
      status: 'scheduled',
    }])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateJobStatus(id, status) {
  const { error } = await supabase.from('jobs').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteJob(id) {
  const { error } = await supabase.from('jobs').delete().eq('id', id)
  if (error) throw error
}
