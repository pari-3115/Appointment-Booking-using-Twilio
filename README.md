# Aphrodite Esthetics Clinic — Appointment Reminder System

https://github.com/user-attachments/assets/8e829c01-d10e-4ed1-b382-f993b6a3dd62

The application provides a booking form where clinic staff can enter a client's name, phone number, appointment date and time, and the requested treatment. On submission, the appointment is saved to a PostgreSQL database and a WhatsApp confirmation message is sent immediately to the client's number via the Twilio API. If WhatsApp delivery fails for any reason, the system retries automatically over SMS.

<img width="1920" height="858" alt="Screenshot (1530)" src="https://github.com/user-attachments/assets/1bdff553-ae0a-4be2-8174-0662a5f8dd1a" />

A dashboard on the same page displays all appointments pulled live from the database, updating every 30 seconds. Appointments are filterable by upcoming or past status, and each row shows whether the confirmation and reminder messages were successfully delivered.

<img width="1846" height="887" alt="Screenshot (1529)" src="https://github.com/user-attachments/assets/c73f6383-dc7c-4786-a388-ee9823a8c748" />


<img width="1057" height="882" alt="Screenshot 2026-06-06 162341" src="https://github.com/user-attachments/assets/512067ea-afd5-47be-ba8d-0aceeac90aea" />

---

## ✨ Features

| Feature | Details |
|---|---|
| 📋 Booking Form | Name, phone, date/time, service, notes |
| 💬 Instant Confirmation | WhatsApp message sent on form submit |
| 📊 Live Dashboard | All appointments, auto-refreshes every 30s |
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
## Twilio WhatsApp Sandbox

This project uses the Twilio WhatsApp sandbox rather than a fully approved business number. The sandbox is a testing environment that Twilio provides for development — messages can only be sent to numbers that have opted in by texting a join keyword to the sandbox number.

The limitation this creates in practice is that only phone numbers which have explicitly joined the sandbox will receive messages. In a production deployment, this would be replaced with an approved WhatsApp Business sender, at which point the opt-in requirement falls away entirely and messages can be sent to any number without prior contact.

Everything else in the send logic — the API calls, the fallback to SMS, the delivery status tracking — works identically to how it would in production. The sandbox is purely a sender-side restriction.

