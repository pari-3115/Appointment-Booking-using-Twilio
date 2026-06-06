# 📅 Appointment Reminder System
**Better Call Centers / El Paso Water Quality**

A full-stack Next.js app that books appointments and automatically sends **WhatsApp** (or SMS fallback) confirmations and reminders via Twilio.

---

## ✨ Features

| Feature | Details |
|---|---|
| 📋 Booking Form | Name, phone, date/time, service, notes |
| 💬 Instant Confirmation | WhatsApp message sent on form submit |
| 📊 Live Dashboard | All appointments, auto-refreshes every 30s |
| ⏰ Auto Reminders | Cron job sends reminder if appointment is within 1 hour |
| 🔄 SMS Fallback | Falls back to SMS if WhatsApp send fails |
| 🧪 Simulation Mode | Works without Twilio — logs messages to console |

---

## 🏗 Tech Stack

- **Frontend/Backend**: Next.js 14 (App Router, TypeScript)
- **Database**: SQLite (dev) / PostgreSQL (production via Supabase)
- **ORM**: Prisma
- **Messaging**: Twilio (WhatsApp Cloud API + SMS)
- **Styling**: Tailwind CSS
- **Hosting**: Vercel (with cron support)

---

## 📁 Project Structure

```
appt-reminder/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── appointments/
│   │   │   │   └── route.ts   # POST (create) + GET (list)
│   │   │   └── send-reminder/
│   │   │       └── route.ts   # BONUS: cron reminder endpoint
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx           # Main page
│   ├── components/
│   │   ├── BookingForm.tsx    # Form with validation
│   │   ├── AppointmentsDashboard.tsx  # Live table
│   │   └── SuccessModal.tsx   # Confirmation popup
│   └── lib/
│       ├── prisma.ts          # Prisma singleton
│       ├── messaging.ts       # Twilio WhatsApp/SMS logic
│       └── types.ts           # Shared TypeScript types
├── vercel.json                # Cron job schedule
├── .env.example               # Template for credentials
└── README.md
```

---

## 🚀 Quick Start (Local)

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment
```bash
cp .env.example .env
# Edit .env — at minimum the database URL is pre-configured for SQLite
```

### 3. Set up the database
```bash
npx prisma db push        # Creates the SQLite database + tables
npx prisma generate       # Generates Prisma client
```

### 4. Run the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the app works immediately in **simulation mode** (messages are logged to your terminal instead of being sent).

---

## 📱 Configuring Real WhatsApp / SMS (Twilio)

### Step 1 — Create a free Twilio account
Go to [https://console.twilio.com](https://console.twilio.com) and sign up.

### Step 2 — Get your credentials
From your Twilio Console dashboard, copy:
- **Account SID** (starts with `AC...`)
- **Auth Token**

### Step 3 — Set up WhatsApp Sandbox (for development)
1. In Twilio Console → Messaging → Try it out → Send a WhatsApp message
2. Follow instructions to join the sandbox (send a WhatsApp message to `+1 415 523 8886` with the sandbox code)
3. Use `whatsapp:+14155238886` as `TWILIO_WHATSAPP_FROM`

### Step 4 — Get an SMS number (for fallback)
1. Twilio Console → Phone Numbers → Buy a number
2. Copy the number to `TWILIO_SMS_FROM`

### Step 5 — Update .env
```env
TWILIO_ACCOUNT_SID="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
TWILIO_AUTH_TOKEN="your_actual_auth_token"
TWILIO_WHATSAPP_FROM="whatsapp:+14155238886"
TWILIO_SMS_FROM="+1xxxxxxxxxx"
USE_WHATSAPP="true"
```

Restart the dev server — messages will now send for real.

---

## 🗄 Switching to PostgreSQL (Production)

### 1. Create a free Supabase project at [supabase.com](https://supabase.com)

### 2. Copy the connection string (Settings → Database → Connection string → URI)

### 3. Update prisma/schema.prisma
```prisma
datasource db {
  provider = "postgresql"   // ← change from "sqlite"
  url      = env("DATABASE_URL")
}
```

### 4. Update .env (or Vercel env vars)
```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"
```

### 5. Push schema
```bash
npx prisma db push
```

---

## ⏰ Bonus: Automatic Reminders

The `/api/send-reminder` endpoint:
1. Finds all appointments within the next 60 minutes
2. Skips those already reminded
3. Sends a reminder WhatsApp/SMS
4. Marks them as reminded in the database

### Running locally (manual test)
```bash
curl -X POST http://localhost:3000/api/send-reminder \
  -H "x-cron-secret: dev-secret-change-in-production"
```

### On Vercel — automatic via cron
The `vercel.json` schedules this every 10 minutes automatically:
```json
{
  "crons": [{ "path": "/api/send-reminder", "schedule": "*/10 * * * *" }]
}
```
The Vercel cron sends a `GET` with `Authorization: Bearer <CRON_SECRET>`.
Set `CRON_SECRET` in your Vercel project environment variables.

### External cron (cron-job.org — free)
1. Go to [cron-job.org](https://cron-job.org)
2. Create a job: `POST https://your-domain.com/api/send-reminder`
3. Add header: `x-cron-secret: your_cron_secret`
4. Schedule: every 10 minutes

---

## 🌐 Deploy to Vercel

```bash
npm install -g vercel
vercel

# Set environment variables in Vercel dashboard:
# DATABASE_URL, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
# TWILIO_WHATSAPP_FROM, TWILIO_SMS_FROM, CRON_SECRET
```

---

## 🔌 API Reference

### `POST /api/appointments`
Create an appointment and send confirmation.

**Body:**
```json
{
  "customerName": "Jane Smith",
  "phoneNumber": "+19155550100",
  "appointmentAt": "2025-08-15T14:30:00.000Z",
  "service": "Water Quality Consultation",
  "notes": "Second floor unit"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "appointment": { "id": "...", "customerName": "...", ... },
    "messageSent": true,
    "messageChannel": "whatsapp",
    "simulated": false
  }
}
```

### `GET /api/appointments`
Returns all appointments, newest first.

### `POST /api/send-reminder`
Triggers reminder check (requires `x-cron-secret` header).

---

## 🧠 Data Flow

```
User fills form
      ↓
POST /api/appointments
      ↓
Prisma saves to DB (SQLite / Postgres)
      ↓
messaging.ts → Twilio WhatsApp API
      ↓        (falls back to SMS on error)
DB updated with confirmationSent: true
      ↓
Response → SuccessModal shown to user

Every 10 min (cron):
      ↓
GET /api/send-reminder
      ↓
Find appointments within next 60 min, reminderSent: false
      ↓
Send reminder → DB updated with reminderSent: true
```

---

## 🧪 Prisma Studio (Database GUI)

```bash
npx prisma studio
# Opens at http://localhost:5555 — browse all appointments visually
```

---

## 📝 Written Explanation (Test Submission)

**Tools used:** Next.js 14 (App Router) for both frontend and backend API routes, Prisma ORM with SQLite for local development (easily swapped to PostgreSQL via Supabase for production), Twilio for WhatsApp and SMS messaging, and Tailwind CSS for styling.

**How data flows:** A user submits the booking form → a `POST` request hits `/api/appointments` → Prisma saves the record → Twilio sends a WhatsApp confirmation (falling back to SMS automatically if WhatsApp fails) → the response updates the dashboard in real time without a page reload.

**Hardest part:** The reminder logic required careful handling of timezone-aware date comparisons and idempotency — ensuring a reminder is never sent twice even if the cron fires multiple times in the same window, solved by the `reminderSent` boolean flag checked atomically before sending.

**Bonus implemented:** Automatic 1-hour reminder via a cron-protected endpoint (`/api/send-reminder`), scheduled every 10 minutes via `vercel.json` on Vercel or any external cron service.
