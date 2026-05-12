# Vercel Deployment Guide

This repo is now structured so you can push it to GitHub and import it directly into Vercel.

## What Works on Vercel

- Public website pages
- Search, filters, and card detail pages
- Admin login
- Super admin team management
- Card CRUD in the admin panel
- MongoDB-backed API through serverless functions

## Required Environment Variables

Set these in the Vercel project settings:

```env
MONGODB_URI=your-mongodb-atlas-uri
JWT_SECRET=your-long-random-secret
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
SUPER_ADMIN_NAME=Super Admin
SUPER_ADMIN_EMAIL=admin@yourdomain.com
SUPER_ADMIN_PASSWORD=choose-a-strong-password
```

Optional frontend variable:

```env
VITE_API_URL=/api
```

## Deploy Steps

1. Push the repo to GitHub.
2. Import the repo into Vercel.
3. Add the environment variables above.
4. Deploy.

## Notes

- The frontend uses same-origin `/api` by default, so it works cleanly on Vercel.
- The backend is exposed through `api/index.js` and the rewrite rules in `vercel.json`.
- The first super admin is auto-created on the first successful serverless boot if the super admin env variables are set.
