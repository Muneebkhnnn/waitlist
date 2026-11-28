# Waitlist

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `MONGODB_URI`
3. `npm run dev` then open http://localhost:3000

Emails are stored in the `waitlist` collection (unique index on `email`).
No emails are sent. View signups in MongoDB Atlas (Browse Collections).
