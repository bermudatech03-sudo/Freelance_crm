# FreelanceCRM — B2B Sales & Project Tracker

A full-stack CRM for freelancers to track cold calls, clients, projects, payments, and tasks.

## Tech Stack
- **Backend**: Django 4.2 + Django REST Framework
- **Database**: PostgreSQL
- **Frontend**: React 18 + React Router + Recharts

---

## Quick Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL running locally

---

### 1. Create the PostgreSQL Database

```bash
psql -U postgres
CREATE DATABASE freelance_crm;
\q
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# On Mac/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create your admin/superuser (optional)
python manage.py createsuperuser

# Start backend server (runs on port 8000)
python manage.py runserver
```

---

### 3. Frontend Setup

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start frontend (runs on port 3000)
npm start
```

---

### 4. Open the App

Visit **http://localhost:3000** in your browser.

- Click **Register** to create your account
- Start adding clients, logging calls, and tracking projects!

---

## Environment Variables (Optional)

Create a `.env` file in the `backend/` folder to customize:

```
SECRET_KEY=your-secret-key-here
DEBUG=True
DB_NAME=freelance_crm
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
```

---

## Features

### 📞 Call Logging
- Log every cold call with date, duration, outcome
- Outcomes: No Answer, Voicemail, Not Interested, Callback Requested, Interested, Converted
- Add notes and schedule follow-up dates
- Dashboard shows upcoming follow-ups

### 👥 Client Management
- Add clients with company, contact, email, phone, website, industry
- View full call history per client
- See all projects linked to a client

### 📁 Project Tracking
- Create projects: Product Sale, Custom Dev, Maintenance, Consulting
- Track status: Proposal → Negotiation → Active → Completed
- Visual payment progress bar
- Task progress bar

### 💰 Payment Tracking
- Add payment milestones per project
- Track status: Pending → Invoiced → Received / Overdue
- Dashboard alerts for overdue payments
- Indian Rupee (₹) formatting

### ✅ Task Management
- Add tasks per project with priority and status
- One-click mark as done
- Visual progress tracking

### 📊 Dashboard
- Call outcome chart
- Revenue earned vs pending
- Recent calls feed
- Upcoming follow-ups
- Overdue payment alerts
