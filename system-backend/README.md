# Baranggay Navotas - Backend (Node.js + Express + MySQL)

REST API for the facility reservation and complaint system: accounts with National ID verification,
reservations, complaints with photos, tanod dispatch and incident reports, notices, notifications, analytics.

## Setup (XAMPP, Windows)

1. Open **XAMPP Control Panel** and start **MySQL**.
2. Open **phpMyAdmin** -> **Import** -> choose `database/schema.sql` -> **Go**.
   This creates the `baranggay_db` database, the tables, the 4 facilities, and the demo accounts. (Safe to import again.)
3. In this folder, copy `.env.example` to `.env` and set `JWT_SECRET` to a long random text.
   If your MySQL root has a password, put it in `DB_PASSWORD`.
4. Run:
   ```
   npm install
   npm run dev
   ```
5. Open http://localhost:5000/api/health - you should see `{"ok":true}`.
6. Optional: with the server running, `npm run test:smoke` checks the whole API (about 95 checks).
   It adds test data, so run it on a practice database.

## Demo accounts (change the passwords before real use!)

| Role     | Email                    | Password     |
|----------|--------------------------|--------------|
| Admin    | admin@barangay.local     | Admin@123    |
| Tanod    | ernesto@barangay.local   | Tanod@123    |
| Resident | juan@email.com           | Resident@123 |

New residents register on the website and stay **Pending** until an admin approves their National ID.

## How the code is organised

```
app.js                 starts the server, security headers, CORS, login rate limit
config/                env.js (reads .env), db.js (MySQL connection pool)
middleware/            auth.js (login token + roles), upload.js (file checks), errors.js
routes/                which URL goes to which controller
controllers/           read the request, call a service, send the answer
services/              the real rules + SQL queries (this is where the logic lives)
database/schema.sql    tables and starter data
tests/smoke.mjs        end-to-end check of the API
```

Every error has the same shape: `{ "message": "...", "errors": { "field": "..." }, "code": "..." }`.
Send the token as `Authorization: Bearer <token>` after logging in.

## Endpoints

**Public**
- `GET /api/facilities` - facilities with their next booking
- `GET /api/announcements`
- `POST /api/auth/register` - `multipart/form-data`: name, email, birth (YYYY-MM-DD), contact, address, password, **idFile** (jpg/png/webp/pdf, max 5 MB)
- `POST /api/auth/login` - `{ email, password, role: "Resident" | "Admin" | "Tanod" }` -> `{ token, user }`
  (a pending account gets `403` with `code: "PENDING"`)

**Any logged-in user**
- `GET /api/auth/me`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`

**Resident**
- `POST /api/reservations` - `{ facilityId, date, startTime, endTime, purpose }` (name and contact come from the account if not sent)
- `GET /api/reservations/mine`, `GET /api/reservations/:id`
- `POST /api/complaints` - `multipart/form-data`: category, house, description, **photo**
- `GET /api/complaints/mine`, `GET /api/complaints/:id/photo`

**Admin** (`/api/admin/...`)
- `summary` (menu badges), `analytics`, `tanods`
- `accounts` (`?status=Pending`) + `PATCH accounts/:id/approve`, `PATCH accounts/:id/reject {reason}`, `GET accounts/:id/id-file`
- `reservations` (`?status=Pending,Approved`) + `PATCH :id/approve`, `:id/reject {reason}`, `:id/schedule {date,time}`, `:id/pickup`, `POST :id/notify-return`, `PATCH :id/return`
- `complaints` + `PATCH :id/dispatch {tanodId}`, `:id/resolve`, `:id/reject {reason}`
- `reports` + `PATCH reports/:id/close`
- `notices` (GET list, POST `{audience,type,title,message}`)

**Tanod** (`/api/tanod/...`)
- `GET dispatches`, `PATCH dispatches/:id/accept`, `POST dispatches/:id/report {arrivalTime,outcome,findings,action}`
- `POST incidents {type,house,time,description,action}`, `GET history`, `PATCH duty {onDuty}`

Status flow: reservation `Pending -> Approved -> Scheduled -> Picked up -> Returned` (or `Rejected`);
complaint `Pending -> Dispatched -> Report submitted -> Resolved` (or `Resolved` directly / `Rejected`).
Each step only works from the right status, so nothing can be done twice.

## Security built in

- Passwords are hashed (bcrypt). Login answers the same for a wrong email or a wrong password.
- Login token (JWT, 8 hours); every request also re-checks that the account is still approved.
- Role checks on every route; people only see their own reservations, complaints, and photos.
- All SQL uses placeholders (no SQL injection). Booking uses a database lock, so two people cannot book the same slot.
- Uploads: max 5 MB, type checked by the file's real bytes, saved under a random name, and **never served publicly**
  (National ID and complaint photos are only returned to the people allowed to see them).
- Helmet headers, CORS limited to `CLIENT_URL`, 100 KB JSON limit, login rate limit.

Before going live: set a strong `JWT_SECRET`, change the demo passwords, serve over HTTPS, and keep `.env` out of git (already in `.gitignore`).

## Using it from React (example)

```js
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function api(path, { method = "GET", body, form } = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && { "Content-Type": "application/json" }) },
    body: form || (body && JSON.stringify(body)),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.message), { errors: data.errors, code: data.code, status: res.status });
  return data;
}

// login:        const { token, user } = await api("/auth/login", { method: "POST", body: { email, password, role } });
// reserve:      await api("/reservations", { method: "POST", body: { facilityId, date, startTime, endTime, purpose } });
// complaint:    const f = new FormData(); f.append("category", c); f.append("house", h); f.append("description", d); f.append("photo", file);
//               await api("/complaints", { method: "POST", form: f });
// show a photo: fetch with the token, then URL.createObjectURL(await res.blob())  (an <img src> cannot send the token)
```
