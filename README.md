# Store Rating Platform

A single sign-in for administrators, customers, and store owners. The backend uses Express, Sequelize, and PostgreSQL. The frontend uses React, Vite, Tailwind CSS v4, Axios, React Router, and React Toastify.

## Local setup

Use Node.js 22.12 or newer and a running PostgreSQL server. Create a database named `store_rating_platform` in pgAdmin, or run `createdb -U postgres store_rating_platform` from a terminal with the PostgreSQL tools on your PATH.

In PowerShell, open two terminals in the project folder. In the first terminal:

```powershell
cd backend
Copy-Item .env.example .env
npm.cmd install
```

Update `backend/.env` with your PostgreSQL username and password, database port if needed, and a random `JWT_SECRET`. Keep the sample `ADMIN_EMAIL` and `ADMIN_PASSWORD` for a local demo, or set your own before seeding. Then run:

```powershell
npm.cmd start
```

Once the backend is running, open the second terminal in the project folder and create the administrator:

```powershell
cd backend
npm.cmd run seed
```

Then start the frontend in that terminal:

```powershell
cd ../frontend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Open http://localhost:5173. The default backend address is `http://localhost:4000/api`. If you change a default address, update `FRONTEND_URL` in the backend and `VITE_BACKEND_URL` in the frontend accordingly. On other shells, use `cp` and `npm` in place of `Copy-Item` and `npm.cmd`.

## Default local administrator

- Email: `admin@example.com`
- Password: `Admin@123`

Rerunning the seed preserves the existing administrator's password. The backend creates missing tables on startup.

API responses use HTTP 200 for both success and errors. Check the JSON `success` field and read `message` when it is false.

## Try the role flows

1. Log in as the administrator. Open **Users** and add a **Store owner** with a name between 20 and 60 characters. Open **Stores** and add a store linked to that owner.
2. Log out, sign up as a customer, and rate the store. Change the rating from the same row. The submitted rating count stays at one.
3. Log in as the owner to see the new average and the customer who rated the store. Each owner can manage one store. Customer and owner accounts can change their password from the navbar.
4. Log back in as the administrator to view platform totals and check the owner's rating in **Users → View details**. Use **Search** to apply filters or click a column header to change the sort order.

## Build the frontend

In the `frontend` folder, run `npm.cmd run build`. The generated files are in `frontend/dist`.

