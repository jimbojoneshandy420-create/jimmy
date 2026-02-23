# Jimmy Hernandez — Handyman Services

A business management app with invoicing, customer tracking, job scheduling, and PDF invoice generation.

**Stack:** React + Vite · Supabase (database) · Cloudflare Pages (hosting)

---

## 🚀 Setup Guide (30 minutes)

### Step 1: Create a Supabase Project (Free)

1. Go to [supabase.com](https://supabase.com) and sign up / log in
2. Click **"New Project"**
3. Name it `jimmy-handyman`, set a database password, pick a region close to you
4. Wait ~2 minutes for it to spin up

### Step 2: Create the Database Tables

1. In your Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Open the file `supabase-schema.sql` from this project
4. Copy the entire contents and paste it into the SQL editor
5. Click **"Run"** — you should see "Success" for each statement

### Step 3: Get Your Supabase Keys

1. Go to **Settings → API** in your Supabase dashboard
2. Copy the **Project URL** (looks like `https://abcdefg.supabase.co`)
3. Copy the **anon/public** key (the long string)

### Step 4: Push to GitHub

1. Create a new repo on [github.com](https://github.com/new) called `jimmy-handyman`
2. On your computer, open a terminal:

```bash
cd jimmy-handyman
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jimmy-handyman.git
git push -u origin main
```

### Step 5: Deploy to Cloudflare Pages (Free)

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages**
2. Click **"Create"** → **"Pages"** → **"Connect to Git"**
3. Select your `jimmy-handyman` repo
4. Set build settings:
   - **Framework preset:** `Vite`  
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Click **"Environment variables"** and add:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
6. Click **"Save and Deploy"**

Your site will be live at `jimmy-handyman.pages.dev` (or similar) in ~2 minutes!

### Step 6: (Optional) Custom Domain

In Cloudflare Pages → your project → **Custom domains** → add your domain (e.g., `jimmyhandyman.com`).

---

## 🧪 Local Development

```bash
# Install dependencies
npm install

# Create .env file with your Supabase keys
cp .env.example .env
# Edit .env with your actual keys

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📁 Project Structure

```
jimmy-handyman/
├── public/
│   └── wrench.svg          # Favicon
├── src/
│   ├── components/
│   │   ├── Icons.jsx        # SVG icon components
│   │   └── UI.jsx           # Badge, Modal, CustomerSearch, Spinner
│   ├── lib/
│   │   ├── supabase.js      # Supabase client
│   │   ├── db.js            # Database CRUD operations
│   │   ├── helpers.js        # Formatters (currency, dates)
│   │   └── pdf.js           # PDF invoice generator
│   ├── pages/
│   │   ├── Dashboard.jsx    # Overview with stats
│   │   ├── Invoices.jsx     # Create/manage/download invoices
│   │   ├── Customers.jsx    # Customer contact list
│   │   └── Jobs.jsx         # Job scheduling & tracking
│   ├── App.jsx              # Main app with sidebar nav
│   ├── index.css            # Global styles
│   └── main.jsx             # Entry point
├── supabase-schema.sql       # Database setup script
├── .env.example              # Environment variable template
├── package.json
├── vite.config.js
└── README.md
```

---

## ✨ Features

- **Dashboard** — Revenue, outstanding payments, overdue count, active jobs
- **Invoices** — Create with line items, mark paid, download as professional PDF
- **Customers** — Contact list with notes, search, per-customer stats
- **Jobs** — Schedule → In Progress → Completed workflow
- **PDF Export** — Branded invoices with your business info
- **Responsive** — Works on desktop, tablet, and mobile
- **Persistent Data** — Everything saved in Supabase (free tier: 500MB)
