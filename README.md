# Store Rating Platform

A web app where users can rate registered stores from 1 to 5. It has a single login for all users, and each role sees different features.

## Tech Stack

- **Backend:** Node.js, Express, Sequelize
- **Database:** PostgreSQL
- **Frontend:** React (Vite), Tailwind CSS

## Roles and Features

**System Administrator**
- Dashboard with total users, stores and ratings
- Add users (admin, normal, store owner) and stores
- View, filter and sort the users and stores lists
- View user details (store owners also show their store rating)

**Normal User**
- Sign up, log in and change password
- View and search stores by name and address
- Submit and modify a rating (1 to 5) for a store

**Store Owner**
- Log in and change password
- Dashboard with the store's average rating and the users who rated it

## Folder Structure

```
backend/    Express API, models, controllers, routes
frontend/   React app
```

## Setup

### 1. Database
Create an empty PostgreSQL database, for example `store_rating`.

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env     # then fill in your database details and JWT_SECRET
npm start                # tables are created automatically on first start
node seed.js      # creates the default admin (run once)
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env     # set VITE_BACKEND_URL, e.g. http://localhost:4000
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

## Default Admin Login

- **Email:** admin@example.com
- **Password:** Admin@123

## Form Validations

- **Name:** 20 to 60 characters
- **Address:** maximum 400 characters
- **Password:** 8 to 16 characters, at least one uppercase letter and one special character
- **Email:** valid email format
- **Rating:** 1 to 5