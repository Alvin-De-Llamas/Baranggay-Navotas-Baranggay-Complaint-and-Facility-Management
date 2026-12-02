# Barangay Navotas - Facility Reservation and Complaint System

Two projects that work together:

| Folder            | What it is                          | Runs on                 |
|-------------------|-------------------------------------|-------------------------|
| `system-backend`  | Node.js + Express + MySQL API       | http://localhost:5000   |
| `system-frontend` | React + Vite website and 3 portals  | http://localhost:5173   |

Roles: **Resident** (reserve facilities, file complaints), **Admin** (verify National IDs, approve reservations, dispatch tanod,
close cases, send notices), **Tanod** (accept dispatches, send incident reports).

## First-time setup (about 10 minutes)

You need **Node.js 18 or newer** and **XAMPP**.

**1. Database**
1. XAMPP Control Panel -> start **MySQL** and **Apache**.
2. Open http://localhost/phpmyadmin -> **Import** -> choose `system-backend/database/schema.sql` -> **Go**.
   You should now see the database `baranggay_db` with 7 tables.

**2. Backend** (first terminal)
```
cd system-backend
npm install
npm run create-user
npm run dev
```
`create-user` asks for the role (type `admin`), your name, email, mobile number and a password. This is your first admin.
Check http://localhost:5000/api/health shows `{"ok":true}` and http://localhost:5000/api/facilities lists 4 facilities.

**3. Frontend** (second terminal)
```
cd system-frontend
npm install
npm run dev
```
Open http://localhost:5173. (`.env` already points to the backend: `VITE_API_URL=http://localhost:5000`.)
If `react-router-dom` is reported missing, run `npm i react-router-dom`.

## Using it

1. Log in as the **Admin** you created (Login -> Admin).
2. Create the real tanod accounts: `npm run create-user` in `system-backend` again, with role `tanod`.
3. A resident opens the website -> **Get Started** -> fills the form and uploads a photo of the National ID. The account is **Pending**.
4. The admin opens **Accounts**, views the ID, and approves. Now the resident can log in.
5. The resident reserves a facility or files a complaint (with a photo). The admin approves/schedules, or dispatches a tanod;
   the tanod accepts and sends a report; the admin closes the case. Everyone gets notifications (the bell updates every 20 seconds).

Admin -> **Notify** sends notices. Notices of type "Announcement" to "All residents" also show on the public website.

## Things you edit by hand

- Officials, About, Contact details and the captain's message are website content, not database data: `system-frontend/src/data/officials.js` and the files in `src/components/site` and `src/pages/site`.
- Facilities are rows in the `facilities` table (phpMyAdmin). Pictures and icons for each facility id are in `src/data/facilities.js`.
- The Contact page form and "Forgot password" are not connected yet (they tell the user so).

## Checks

| Command (in the folder)       | What it does                                                                 |
|-------------------------------|------------------------------------------------------------------------------|
| `npm run build` (frontend)    | builds the website; fails if any file has an error                          |
| `npm run test:smoke` (backend)| 94 checks of the API. Needs `database/demo-data.sql` in a PRACTICE database |

## Troubleshooting

| You see                                      | Meaning                                                                    |
|----------------------------------------------|----------------------------------------------------------------------------|
| `ECONNREFUSED ...3306`                       | MySQL is not started in XAMPP                                              |
| `Unknown database 'baranggay_db'`            | `schema.sql` was not imported, or `DB_NAME` in `.env` is spelled differently |
| `Access denied for user 'root'`              | your MySQL has a password: put it in `DB_PASSWORD` in `system-backend/.env` |
| "Cannot reach the server" on the website      | the backend is not running (`npm run dev`) or `VITE_API_URL` is wrong      |
| Login says "Incorrect email, password, or role" | check the role tab you chose matches the account                        |
| Browser blocks the request (CORS)             | `CLIENT_URL` in `system-backend/.env` must be the website address (`http://localhost:5173`) |

## Before showing it for real

Use a strong `JWT_SECRET`, serve both parts over HTTPS, and do not commit `system-backend/.env`
(it is in `.gitignore`). National ID files and complaint photos are private: only the allowed people can open them.
