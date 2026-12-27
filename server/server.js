import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { User, Admin, Contact, Inquiry, Blog, Project, Testimonial, Career } from './models.js';

const { MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET');
const app = express();
app.use(cors({ origin: CLIENT_URL }), express.json({ limit: '100kb' }));

const fail = (res, code, message) => res.status(code).json({ message });
const pick = (body = {}, keys) => Object.fromEntries(keys.split(' ').filter(k => body[k] !== undefined).map(k => [k, String(body[k])]));
const read = req => { try { return jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET); } catch { return null; } };
const auth = role => (req, res, next) => {
  req.user = read(req);
  if (!req.user) return fail(res, 401, 'Please log in');
  if (role && req.user.role !== role) return fail(res, 403, 'Admins only');
  next();
};
const session = (u, role) => ({ token: jwt.sign({ id: u._id, role }, JWT_SECRET, { expiresIn: '1d' }), user: { name: u.name, email: u.email, role } });
const limit = rateLimit({ windowMs: 15 * 60000, limit: 50 });

app.post('/api/register', limit, async (req, res) => {
  const d = pick(req.body, 'name email password');
  if (!d.password || d.password.length < 8) return fail(res, 400, 'Password needs 8+ characters');
  if (await Admin.exists({ email: d.email?.toLowerCase() })) return fail(res, 409, 'Email already registered');
  d.password = await bcrypt.hash(d.password, 12);
  res.status(201).json(session(await User.create(d), 'user'));
});
app.post('/api/login', limit, async (req, res) => {
  const { email = '', password = '' } = pick(req.body, 'email password');
  const q = { email: email.toLowerCase() };
  const admin = await Admin.findOne(q), u = admin || await User.findOne(q);
  if (!u || !await bcrypt.compare(password, u.password)) return fail(res, 401, 'Wrong email or password');
  res.json(session(u, admin ? 'admin' : 'user'));
});

app.post('/api/contacts', limit, async (req, res) => {
  await Contact.create(pick(req.body, 'name email message'));
  res.status(201).json({ message: 'Message sent' });
});
app.post('/api/inquiries', limit, async (req, res) => {
  const u = read(req);
  await Inquiry.create({ ...pick(req.body, 'name email service budget message'), user: u?.role === 'user' ? u.id : undefined });
  res.status(201).json({ message: 'Quote request sent' });
});
app.post('/api/apply', limit, async (req, res) => {
  const d = pick(req.body, 'title name email resumeUrl');
  if (!d.name || !d.email || !d.resumeUrl) return fail(res, 400, 'All fields are required');
  await Career.create({ ...d, kind: 'application' });
  res.status(201).json({ message: 'Application sent' });
});
app.get('/api/mine', auth(), async (req, res) => res.json(await Inquiry.find({ user: req.user.id }).sort('-createdAt')));
app.get('/api/stats', auth('admin'), async (req, res) => res.json({
  users: await User.countDocuments(), inquiries: await Inquiry.countDocuments(), contacts: await Contact.countDocuments(),
  applications: await Career.countDocuments({ kind: 'application' }) }));

// CRUD: public read only for content collections, everything else admin
function crud(path, M, publicFilter) {
  const open = publicFilter ? (req, res, next) => next() : auth('admin');
  app.get(`/api/${path}`, open, async (req, res) => {
    const filter = read(req)?.role === 'admin' ? {} : publicFilter;
    res.json(await M.find(filter).sort('-createdAt'));
  });
  app.get(`/api/${path}/:id`, open, async (req, res) => {
    const doc = await M.findOne({ ...(read(req)?.role === 'admin' ? {} : publicFilter), _id: req.params.id });
    doc ? res.json(doc) : fail(res, 404, 'Not found');
  });
  app.post(`/api/${path}`, auth('admin'), async (req, res) => res.status(201).json(await M.create(req.body)));
  app.put(`/api/${path}/:id`, auth('admin'), async (req, res) => {
    const doc = await M.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    doc ? res.json(doc) : fail(res, 404, 'Not found');
  });
  app.delete(`/api/${path}/:id`, auth('admin'), async (req, res) => { await M.findByIdAndDelete(req.params.id); res.status(204).end(); });
}
crud('blogs', Blog, {}); crud('projects', Project, {}); crud('testimonials', Testimonial, {});
crud('careers', Career, { kind: 'job' }); crud('contacts', Contact); crud('inquiries', Inquiry);

app.use((req, res) => fail(res, 404, 'Route not found'));
app.use((e, req, res, next) => {
  if (e.code === 11000) return fail(res, 409, 'Email already registered');
  if (e.name === 'ValidationError' || e.name === 'CastError') return fail(res, 400, e.message);
  console.error(e); fail(res, e.status || 500, 'Something went wrong');
});

await mongoose.connect(MONGO_URI);
if (ADMIN_EMAIL && ADMIN_PASSWORD && !await Admin.exists({ email: ADMIN_EMAIL.toLowerCase() }))
  await Admin.create({ name: 'Admin', email: ADMIN_EMAIL, password: await bcrypt.hash(ADMIN_PASSWORD, 12) });
if (!await Blog.exists({})) {
  await Blog.create({ title: 'Planning your first cloud migration', category: 'Cloud', content: 'List every system, move a low-risk one first, measure cost and speed, then plan the rest.' });
  await Project.create({ title: 'Clinic booking portal (sample)', category: 'Web', description: 'Online appointments that replace phone bookings.' });
  await Testimonial.create({ name: 'Sample Client', company: 'Demo Co', message: 'Clear updates and on-time delivery.' });
  await Career.create({ title: 'Junior React Developer', description: 'Build and test interfaces. React and JavaScript required.' });
}
app.listen(PORT, () => console.log('API on ' + PORT));
