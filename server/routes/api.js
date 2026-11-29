const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const requireAdmin = require('../middleware/auth');
const M = require('../models');

const router = express.Router();

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- Auth ----------
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { message: 'Too many attempts, try later' } });

router.post('/auth/login', loginLimiter, wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const admin = await M.Admin.findOne({ email: String(email || '').trim().toLowerCase() });
  if (!admin || !(await bcrypt.compare(String(password || ''), admin.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, email: admin.email });
}));

// ---------- Generic content CRUD (public read, admin write) ----------
const content = {
  projects: { model: M.Project, sort: { featured: -1, createdAt: -1 } },
  apps: { model: M.App, sort: { createdAt: -1 } },
  events: { model: M.Event, sort: { date: -1 } },
  achievements: { model: M.Achievement, sort: { date: -1 } },
  faculty: { model: M.Faculty, sort: { order: 1, name: 1 } },
  alumni: { model: M.Alumni, sort: { createdAt: -1 } },
};

for (const [path, { model, sort }] of Object.entries(content)) {
  router.get(`/${path}`, wrap(async (req, res) => {
    const filter = {};
    if (path === 'projects') {
      const { category, batch, type, q, featured } = req.query;
      if (category && category !== 'All') filter.category = String(category);
      if (batch) filter.batch = String(batch);
      if (type) filter.type = String(type);
      if (featured === 'true') filter.featured = true;
      if (q) {
        const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ title: rx }, { description: rx }, { techStack: rx }];
      }
    }
    res.json(await model.find(filter).sort(sort).limit(500));
  }));

  router.get(`/${path}/:id`, wrap(async (req, res) => {
    const doc = await model.findById(req.params.id).catch(() => null);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  }));

  router.post(`/${path}`, requireAdmin, wrap(async (req, res) => {
    res.status(201).json(await model.create(req.body));
  }));

  router.put(`/${path}/:id`, requireAdmin, wrap(async (req, res) => {
    const doc = await model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  }));

  router.delete(`/${path}/:id`, requireAdmin, wrap(async (req, res) => {
    const doc = await model.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json({ ok: true });
  }));
}

// ---------- Ideas ----------
const submitLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 15, message: { message: 'Too many submissions, try later' } });

router.post('/ideas', submitLimiter, wrap(async (req, res) => {
  const { title, problem, solution, domain, techStack, submittedBy, email, batch } = req.body || {};
  const idea = await M.Idea.create({ title, problem, solution, domain, techStack, submittedBy, email, batch });
  res.status(201).json({ ok: true, id: idea._id });
}));

// Public tracking: only needs the idea id (given to student after submit) + email
router.get('/ideas/track/:id', wrap(async (req, res) => {
  const idea = await M.Idea.findById(req.params.id).catch(() => null);
  if (!idea || idea.email !== String(req.query.email || '').trim().toLowerCase()) {
    return res.status(404).json({ message: 'No idea found for this ID and email' });
  }
  res.json({ title: idea.title, status: idea.status, adminNote: idea.adminNote, updatedAt: idea.updatedAt });
}));

router.get('/ideas', requireAdmin, wrap(async (req, res) => {
  const filter = req.query.status ? { status: String(req.query.status) } : {};
  res.json(await M.Idea.find(filter).sort({ createdAt: -1 }));
}));

router.patch('/ideas/:id', requireAdmin, wrap(async (req, res) => {
  const { status, adminNote } = req.body || {};
  const update = {};
  if (status !== undefined) update.status = status;
  if (adminNote !== undefined) update.adminNote = adminNote;
  const doc = await M.Idea.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json(doc);
}));

router.delete('/ideas/:id', requireAdmin, wrap(async (req, res) => {
  const doc = await M.Idea.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json({ ok: true });
}));

// ---------- Feedback ----------
router.get('/feedback', wrap(async (req, res) => {
  const list = await M.Feedback.find({ approved: true }).sort({ createdAt: -1 }).limit(100);
  const all = await M.Feedback.find({ approved: true }, 'rating');
  const avg = all.length ? all.reduce((s, f) => s + f.rating, 0) / all.length : 0;
  res.json({ average: Math.round(avg * 10) / 10, count: all.length, items: list });
}));

router.post('/feedback', submitLimiter, wrap(async (req, res) => {
  const { name, batch, rating, message } = req.body || {};
  await M.Feedback.create({ name, batch, rating, message, approved: false });
  res.status(201).json({ ok: true });
}));

router.get('/admin/feedback', requireAdmin, wrap(async (req, res) => {
  res.json(await M.Feedback.find().sort({ createdAt: -1 }));
}));

router.patch('/feedback/:id', requireAdmin, wrap(async (req, res) => {
  const doc = await M.Feedback.findByIdAndUpdate(req.params.id, { approved: !!req.body.approved }, { new: true });
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json(doc);
}));

router.delete('/feedback/:id', requireAdmin, wrap(async (req, res) => {
  const doc = await M.Feedback.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json({ ok: true });
}));

// ---------- Stats ----------
router.get('/stats', wrap(async (req, res) => {
  const [projects, apps, awards, events, faculty, alumni] = await Promise.all([
    M.Project.countDocuments(), M.App.countDocuments(), M.Achievement.countDocuments(),
    M.Event.countDocuments(), M.Faculty.countDocuments(), M.Alumni.countDocuments(),
  ]);
  res.json({ projects, apps, awards, events, faculty, alumni });
}));

router.get('/admin/stats', requireAdmin, wrap(async (req, res) => {
  const [projects, apps, ideas, pendingIdeas, feedback, pendingFeedback, awards, events] = await Promise.all([
    M.Project.countDocuments(), M.App.countDocuments(), M.Idea.countDocuments(),
    M.Idea.countDocuments({ status: 'Submitted' }), M.Feedback.countDocuments(),
    M.Feedback.countDocuments({ approved: false }), M.Achievement.countDocuments(), M.Event.countDocuments(),
  ]);
  const byCategory = await M.Project.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
  const byStatus = await M.Idea.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const since = new Date(); since.setMonth(since.getMonth() - 5); since.setDate(1);
  const monthly = await M.Idea.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, count: { $sum: 1 } } },
  ]);
  res.json({ projects, apps, ideas, pendingIdeas, feedback, pendingFeedback, awards, events, byCategory, byStatus, monthly });
}));

module.exports = router;
