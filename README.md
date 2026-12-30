# Sernite Technology Services (MERN)

A 30-page technology services website with user login, admin dashboard and MongoDB storage.

- Live website: https://sernite-mern.vercel.app
- Backend API: https://sernite-mern.onrender.com
- The backend runs on a free plan, so the first request may take about a minute.

## Tech stack
React (Vite, React Router), Node.js, Express, MongoDB (Mongoose), JWT, bcrypt.

## Architecture
React app (Vercel) -> Express REST API (Render) -> MongoDB Atlas

- `client/src`: `main.jsx` (routes), `pages.jsx` (public and user pages), `admin.jsx` (admin pages), `ui.jsx` (reusable components), `api.js` (API calls), `data.js` (static content)
- `server`: `server.js` (API, authentication, roles), `models.js` (database schemas)

## Local setup
Requires Node.js 20+ and MongoDB.

1. In `server`, copy `.env.example` to `.env` and set the values.
2. Run `npm install` and `npm start` inside `server`.
3. Run `npm install` and `npm run dev` inside `client`.
4. Open http://localhost:5173

## Environment variables
| Name | Where | Purpose |
|---|---|---|
| MONGO_URI | server | Database connection string |
| JWT_SECRET | server | Signs login tokens |
| ADMIN_EMAIL, ADMIN_PASSWORD | server | Creates the admin on first start |
| CLIENT_URL | server | Website allowed to call the API |
| VITE_API | client | API address ending in `/api` |

## Database
Database name: `sernite`. Collections are created automatically.

| Collection | Stores |
|---|---|
| users | Registered users |
| admins | Admin account and role |
| contacts | Contact form messages |
| inquiries | Quote requests |
| blogs | Blog posts |
| projects | Portfolio projects |
| testimonials | Client feedback |
| careers | Jobs and applications |

## API endpoints
Protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/register, /api/login | Public |
| POST | /api/contacts, /api/inquiries, /api/apply | Public |
| GET | /api/mine | Logged-in user |
| GET | /api/stats | Admin |
| GET | /api/blogs, /api/projects, /api/testimonials, /api/careers (and /:id) | Public (careers shows jobs only) |
| POST, PUT, DELETE | /api/blogs, /api/projects, /api/testimonials, /api/careers | Admin |
| GET, PUT, DELETE | /api/contacts, /api/inquiries | Admin |

PUT and DELETE use `/:id`.

## Security
Passwords are hashed with bcrypt, logins use JWT (1 day), admin routes check the role, public forms are rate limited, and secrets are kept out of the repository.

## Pages
1. Main: `/`, `/about`, `/services`, `/industries`, `/contact`
2. Services: `/services/` + `web`, `software`, `mobile`, `android`, `ios`, `cloud`, `ai-ml`, `ui-ux`, `ecommerce`, `crm-erp`
3. Company: `/portfolio`, `/case-studies`, `/projects`, `/team`, `/careers`
4. Additional: `/blog`, `/blog/:id`, `/testimonials`, `/faq`, `/quote`
5. Accounts: `/register`, `/login`, `/dashboard`, `/admin`, `/admin/inquiries`
