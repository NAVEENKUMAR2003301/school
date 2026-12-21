# 🏫 School Portal — MERN Stack

Bilingual (தமிழ் + English) attendance portal for **Ooratchi Ontriya Nadunilai Palli, Aathinatham**.

## Stack
- **Backend:** Node + Express + MongoDB + Mongoose + JWT + bcrypt
- **Frontend:** React + Vite + Tailwind v4 + React Router
- **Export:** SheetJS (`xlsx`)

## Setup

### 1. Backend

```bash
cd server
cp .env.example .env
# edit MONGODB_URI + JWT secrets
npm install
npm run dev          # → http://localhost:5000