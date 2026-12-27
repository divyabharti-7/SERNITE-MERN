# Sernite (MERN)
## Run
Needs Node 20+ and MongoDB (local or Atlas).
    cd server && cp .env.example .env   # edit values
    npm install && npm start
    cd ../client && npm install && npm run dev
Admin is created on first start from ADMIN_EMAIL / ADMIN_PASSWORD.

## Pages
1-5: / /about /services /industries /contact
6-15: /services/{web,software,mobile,android,ios,cloud,ai-ml,ui-ux,ecommerce,crm-erp}
16-20: /portfolio /case-studies /projects /team /careers
21-25: /blog /blog/:id /testimonials /faq /quote
26-30: /register /login /dashboard /admin /admin/inquiries

## API (/api)
POST register, login, contacts, inquiries, apply
GET mine (user), stats (admin)
blogs, projects, testimonials, careers: public GET; admin POST, PUT, DELETE
contacts, inquiries: admin GET, PUT, DELETE

## Architecture
React (Vite, React Router) -> Express REST API (JWT, bcrypt) -> MongoDB (Mongoose).
Collections: users, admins, contacts, inquiries, blogs, projects, testimonials, careers.

## Deploy
Database: MongoDB Atlas. API: Render (root server, start npm start, add env values).
Frontend: Vercel (root client, VITE_API=https://your-api/api). Set CLIENT_URL to the Vercel URL.
