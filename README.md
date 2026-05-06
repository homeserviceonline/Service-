# MP Career Guide

A production-ready full-stack course guidance website for Madhya Pradesh students.

## Stack

- React + Vite frontend
- Node.js + Express backend
- MongoDB + Mongoose
- Render-ready deployment

## Features

- Homepage with modern hero, search UI, badges, category cards, blog cards, and WhatsApp CTA
- Courses page with category grid and modal lead form
- Lead capture without mobile number
- Visitor and category click tracking
- Admin dashboard with leads, visitors, analytics, and ad-code settings
- Backend APIs for leads, visitors, analytics, and ads
- Backend serves the frontend production build

## Environment

Create `.env` in the project root:

```bash
PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=production
```

## Local development

```bash
npm run install-all
npm run dev
```

## Production build and start

```bash
npm run build
npm start
```

## Render deployment

1. Create a new Web Service from this repository.
2. Set the build command to `npm install && npm run build`.
3. Set the start command to `npm start`.
4. Add `MONGO_URI` and `NODE_ENV=production` environment variables.
