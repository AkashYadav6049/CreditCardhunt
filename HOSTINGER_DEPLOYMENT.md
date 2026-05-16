# Hostinger Deployment Guide

This project is ready to run on a Hostinger VPS with a single Node.js server that serves both the React frontend and the admin API.

## Recommended Setup

- Hostinger VPS or Cloud Hosting with Node.js support
- MongoDB Atlas for the database
- Nginx as a reverse proxy
- PM2 for process management

## Why VPS instead of shared hosting

- The website includes a protected admin panel
- The admin panel requires an API server
- Shared hosting is fine for static sites, but not for a Node/Express backend

## Hostinger Node.js Web App (hPanel + GitHub)

Use these settings when importing `toolsp3/creditcardhunt` from GitHub:

| Setting | Value |
|---------|--------|
| Framework | **Other** (not static-only / not Vite-only) |
| Root directory | `./` |
| Node version | **20.x** or **22.x** |
| Install | `npm install` (runs `postinstall` → installs `server/` deps) |
| Build | `npm run build` |
| Start / Entry file | `server.js` or `npm start` → `node server/index.js` |
| Output directory | `dist` |

**Environment variables** (hPanel → Environment Variables):

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
SUPER_ADMIN_EMAIL=admin@yourdomain.com
SUPER_ADMIN_PASSWORD=...
```

Hostinger sets `PORT` automatically (often `3000`). Do not deploy as a static-only site — the Express server must run.

---

## VPS Deployment Steps

1. Create a Hostinger VPS and install Ubuntu.
2. Install Node.js 20+, npm, and PM2.
3. Point your domain to the VPS IP.
4. Create a MongoDB Atlas cluster and whitelist the VPS IP.
5. Clone the repository on the server.
6. Install dependencies in the root folder and in `server/` if you prefer separate installs.
7. Set environment variables in `server/.env`.
8. Build the frontend with `npm run build` from the project root.
9. Start the backend with `cd server && npm start` or PM2.
10. Configure Nginx to proxy `/api` and serve the app.

## Example Environment Variables

### `server/.env`

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/creditcardhunt
JWT_SECRET=replace-with-a-long-random-string
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
SUPER_ADMIN_NAME=Super Admin
SUPER_ADMIN_EMAIL=admin@yourdomain.com
SUPER_ADMIN_PASSWORD=choose-a-strong-password
```

### Root `.env`

```env
VITE_API_URL=https://yourdomain.com/api
```

## Nginx Example

```nginx
server {
  listen 80;
  server_name yourdomain.com www.yourdomain.com;

  location /api/ {
    proxy_pass http://127.0.0.1:5000/api/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }

  location / {
    proxy_pass http://127.0.0.1:5000/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

## PM2 Commands

```bash
cd /var/www/creditcardhunt
pm2 start server/index.js --name creditcardhunt-api
pm2 save
pm2 startup
```

## Admin Access

- The first super admin is created automatically on startup if `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` are present.
- Super admins can create and manage team members from the admin panel.
- Team members can update listings, but only super admins can manage user accounts.

## Updating Listings

Use the admin panel at `/admin`:

- Add new cards
- Edit existing card details
- Mark cards featured or trending
- Deactivate old listings
- Manage team accounts if you are a super admin
