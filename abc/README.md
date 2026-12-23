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

## Updating photos (no code changes)

Log in under **Heart of the School**, then open **Admin Panel**:

| To change | Go to |
|---|---|
| School photos (several at once) | School photos & HM |
| Headmaster photo and name | School photos & HM |
| Class teacher photos and names | Teacher Admin (tap the photo) |
| Student photos | Student Admin |

The newest six school photos rotate in the home page banner.
Photos need the three `CLOUDINARY_*` values set on the server.
Only publish photos of children when the school has parents' consent.

## After updating from the previous version

Run `npm install` in both the root and `server/`, then redeploy both.
The server updates the student roll-number index on its first start.
