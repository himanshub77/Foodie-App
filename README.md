# 🍔 Foodie: Full-Stack Food Ordering App

A food ordering web application built with the **MERN stack** (MongoDB, Express, React, Node.js). Users can browse a menu, search and filter dishes, build a cart, check out, and track their orders. Admins can manage the menu and update order status.

## Features

**Customers**
- Register and login with JWT authentication
- Search dishes, filter by category, veg-only toggle, sort by price or rating
- Server-side pagination and loading skeletons
- Slide-in cart with quantity controls, saved in the browser so it survives a refresh
- Checkout with delivery address and a demo payment flow (UPI, card, cash on delivery). UPI and card are simulated, no real money is used
- Order history with a status timeline (placed → preparing → on the way → delivered), refreshed every 8 seconds

**Admin**
- Add and delete menu items
- View all orders and update their status

**Engineering highlights**
- Passwords hashed with bcrypt; protected routes and role-based access (user / admin)
- Order totals (5% GST + ₹30 delivery) are calculated on the server from database prices, never trusted from the client
- Debounced search to reduce unnecessary API calls
- Central error handling; backend split into models, auth and routes; environment variables for secrets
- Context API with `useReducer` for cart state; axios interceptor attaches the token to every request
- Responsive layout, toast notifications and animations

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Context API, plain CSS |
| Backend | Node.js, Express, JWT, bcryptjs |
| Database | MongoDB, Mongoose |
| Tools | Git, GitHub, VS Code |

## Project Structure

```
foodie-app/
├── client/                  # React frontend
│   ├── public/images/       # Dish photos
│   └── src/
│       ├── components/      # Navbar, FoodCard, CartDrawer, ...
│       ├── context/         # Auth, Cart, Toast providers
│       ├── hooks/           # useDebounce
│       ├── pages/           # Home, Login, Register, Checkout, Orders, Admin
│       └── api.js           # Axios instance + interceptors
└── server/                  # Express backend
    ├── index.js             # Starts the server and connects to MongoDB
    ├── models.js            # User, Food, Order
    ├── auth.js              # Login check and admin check
    ├── routes.js            # All APIs
    └── seed.js              # Sample data + admin user
```

## Getting Started

**Prerequisites:** Node.js (LTS) and a MongoDB database (local or a free MongoDB Atlas cluster).

### 1. Clone the repository
```bash
git clone https://github.com/himanshub77/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Set up the server
```bash
cd server
npm install
```
Create a `.env` file in `server/` (see `.env.example`):
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```
Add sample data and start the server:
```bash
npm run seed
npm run dev
```
The seed script replaces all dishes with 12 sample dishes and creates the admin user.

### 3. Set up the client
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open **http://localhost:5173** in your browser. The client sends `/api` requests to the server on port 5000 through the Vite proxy.

### Dish photos
Put photos in `client/public/images/`, named after the dish in lowercase with hyphens, for example `margherita-pizza.jpg`, `veg-burger.jpg`, `masala-dosa.jpg`. Dishes without a photo show a plate emoji.

### Admin login (created by the seed script)
```
Email:    admin@food.com
Password: admin123
```
This is for demo only. Change it before deploying anywhere public.

## API Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Login and receive a JWT |
| GET | `/api/foods` | Public | List foods (`search`, `category`, `veg`, `sort`, `page`, `limit`) |
| GET | `/api/foods/categories` | Public | List categories |
| POST | `/api/foods` | Admin | Add a menu item |
| DELETE | `/api/foods/:id` | Admin | Delete a menu item |
| POST | `/api/orders` | User | Place an order |
| GET | `/api/orders/mine` | User | Get my orders |
| GET | `/api/orders` | Admin | Get all orders |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |

## Future Improvements
- Real-time order updates with Socket.io
- Razorpay payment integration (test mode)
- Reviews, ratings and coupon codes
- Multiple restaurants and image uploads with Cloudinary
- Automated tests with Jest and Supertest

## Author
**Himanshu Bhavsar** — [GitHub](https://github.com/himanshub77) · [LinkedIn](https://www.linkedin.com/in/himanshu-bhavsar-5b50353a4/)
