# RVSCAS DevSphere

Innovation portal of the **Department of MCA, RVS College of Arts and Science**.
MERN stack: React (Vite) + Node/Express + MongoDB. Admin-only login, public idea and feedback forms.

## Pages

Home · Projects · Apps (Play Store) · Events · Achievements · Faculty · Alumni · Feedback · Submit Idea (with status tracker) · Admin (dashboard, ideas review, feedback approval, add/edit/delete for every section).

Theme: maroon `#6B0000`, charcoal `#262626`, amber `#FFC107`, with a dark/light toggle.

## Run on your computer

You need Node.js 24 or 26 and MongoDB (local, or a free MongoDB Atlas cluster).

```bash
# 1. Backend
cd server
cp .env.example .env        # then edit .env (set JWT_SECRET, MONGO_URI, admin password)
npm install
npm run seed                # loads sample data + creates the admin account
npm run dev                 # API on http://localhost:5001

# 2. Frontend (new terminal)
cd client
cp .env.example .env        # VITE_API_URL=http://localhost:5001/api
npm install
npm run dev                 # site on http://localhost:5173
```

> `npm run seed` deletes all projects, apps, events, ideas, feedback etc. and re-inserts the sample data.
> Run it once at the start, not after you have added real data. (It only resets the admin password, it never deletes admins.)

## Replace the sample data

Log in at `/admin` and edit or delete the sample items in each section. Names like "Student A" and "Dr. Guide One" are placeholders.

## Free hosting (Atlas + Render + Vercel)

1. **MongoDB Atlas** (database)
   - Create a free M0 cluster, add a database user, and under *Network Access* allow `0.0.0.0/0`.
   - Copy the connection string, add a database name: `mongodb+srv://USER:PASS@cluster.mongodb.net/rvscas_devsphere`.
2. **Seed once from your computer**
   - `cd server && MONGO_URI="<atlas string>" ADMIN_PASSWORD="<strong password>" npm run seed`
3. **Render** (backend): New → Web Service → connect your GitHub repo.
   - Root directory `server`, build `npm install`, start `npm start`.
   - Environment: `MONGO_URI`, `JWT_SECRET` (long random text), `CLIENT_ORIGIN` (comma-separated exact frontend origins, including scheme).
4. **Vercel** (frontend) — import the GitHub repo with root directory `client`, Vite preset, install `npm ci`, build `npm run build`, output `dist`.
   - Set Production `VITE_API_URL` to the public HTTPS backend URL ending in `/api`. Never put credentials in client variables.
   - Set Preview separately to a staging API with its own database and JWT secret. Add the exact trusted preview origin to the staging server's `CLIENT_ORIGIN`. Avoid wildcard access. Until isolated, avoid submissions or admin changes on previews.
   - Redeploy after changing variables. Check a direct visit to `/projects` and verify the API returns JSON from the intended host.
5. Before merging, run `cd client && npm ci && npm test && npm run build` with the deployment URL configured. Local `npm run dev` defaults to localhost.

Notes:
- Render's free plan sleeps when idle, so the first visit can take ~30 seconds. The site shows a message while it waits.
- Push to GitHub without `.env` files (they are in `.gitignore`).

## Folder structure

```
server/   Express API (models, routes, JWT auth, seed script)
client/   React app (public pages in src/pages, admin in src/admin)
```

## How the main features work

- **Ideas:** public form → status `Submitted`. Admin reviews, changes status, adds a note. The student tracks it with Idea ID + email on the Submit Idea page.
- **Feedback:** hidden until an admin approves it.
- **Admin CRUD:** field lists in `client/src/admin/resources.js`. To add a field, add it there and in `server/models/index.js`.
- **Security basics:** passwords hashed (bcrypt), JWT sessions (8h), rate limits on login and public forms, Helmet headers, CORS limited to `CLIENT_ORIGIN`.
