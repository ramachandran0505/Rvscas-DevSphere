const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const opts = { timestamps: true };

const Project = model('Project', new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['Web', 'Mobile', 'AI/ML', 'IoT', 'Cloud', 'Cybersecurity', 'Data Science', 'Blockchain', 'Other'], default: 'Web' },
  techStack: [String],
  team: [String],
  guide: String,
  batch: String,
  type: { type: String, enum: ['Mini', 'Major'], default: 'Mini' },
  githubUrl: String,
  demoUrl: String,
  image: String,
  featured: { type: Boolean, default: false },
}, opts));

const App = model('App', new Schema({
  name: { type: String, required: true, trim: true },
  tagline: String,
  description: String,
  icon: String,
  developers: [String],
  rating: { type: Number, min: 0, max: 5, default: 0 },
  downloads: String,
  playStoreUrl: String,
  demoUrl: String,
}, opts));

const Event = model('Event', new Schema({
  title: { type: String, required: true, trim: true },
  description: String,
  type: { type: String, enum: ['Hackathon', 'Workshop', 'Guest Lecture', 'Orientation', 'Other'], default: 'Workshop' },
  date: { type: Date, required: true },
  venue: String,
  registrationUrl: String,
  image: String,
}, opts));

const Achievement = model('Achievement', new Schema({
  title: { type: String, required: true, trim: true },
  description: String,
  category: { type: String, enum: ['Hackathon', 'Publication', 'Certification', 'Award', 'Other'], default: 'Award' },
  winners: [String],
  date: Date,
  image: String,
}, opts));

const Faculty = model('Faculty', new Schema({
  name: { type: String, required: true, trim: true },
  designation: String,
  qualification: String,
  specialization: String,
  email: String,
  phone: String,
  photo: String,
  order: { type: Number, default: 0 },
}, opts));

const Alumni = model('Alumni', new Schema({
  name: { type: String, required: true, trim: true },
  batch: String,
  company: String,
  role: String,
  story: String,
  photo: String,
  linkedin: String,
}, opts));

const Idea = model('Idea', new Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  problem: { type: String, required: true, maxlength: 3000 },
  solution: { type: String, maxlength: 3000 },
  domain: { type: String, default: 'Web' },
  techStack: [String],
  submittedBy: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
  batch: String,
  status: { type: String, enum: ['Submitted', 'Under Review', 'Approved', 'In Progress', 'Completed', 'Rejected'], default: 'Submitted' },
  adminNote: String,
}, opts));

const Feedback = model('Feedback', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  batch: { type: String, maxlength: 50 },
  rating: { type: Number, min: 1, max: 5, required: true },
  message: { type: String, required: true, maxlength: 1000 },
  approved: { type: Boolean, default: false },
}, opts));

const Admin = model('Admin', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
}, opts));

module.exports = { Project, App, Event, Achievement, Faculty, Alumni, Idea, Feedback, Admin };
