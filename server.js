import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { UAParser } from 'ua-parser-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', true);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(cors({ origin: isProduction ? false : true }));
app.use(express.json({ limit: '200kb' }));

const leadSchema = new mongoose.Schema(
  {
    course: { type: String, required: true, trim: true, maxlength: 80 },
    age: { type: Number, required: true, min: 12, max: 80 },
    district: { type: String, required: true, trim: true, maxlength: 80 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    ip: { type: String, trim: true },
    device: { type: String, trim: true },
    browser: { type: String, trim: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const visitorSchema = new mongoose.Schema(
  {
    ip: { type: String, trim: true },
    page: { type: String, required: true, trim: true, maxlength: 160 },
    category: { type: String, trim: true, maxlength: 80 },
    location: { type: String, default: 'Unknown', trim: true },
    device: { type: String, trim: true },
    browser: { type: String, trim: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const adSettingSchema = new mongoose.Schema(
  {
    key: { type: String, enum: ['global'], default: 'global', unique: true },
    headerAdCode: { type: String, default: '' },
    sidebarAdCode: { type: String, default: '' },
    footerAdCode: { type: String, default: '' }
  },
  { timestamps: true }
);

const Lead = mongoose.model('Lead', leadSchema);
const Visitor = mongoose.model('Visitor', visitorSchema);
const AdSetting = mongoose.model('AdSetting', adSettingSchema);

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  console.warn('MONGO_URI is not set. API calls will fail until MongoDB is configured.');
} else {
  mongoose
    .connect(mongoUri)
    .then(() => console.log('MongoDB connected'))
    .catch((error) => console.error('MongoDB connection error:', error.message));
}

const getClientInfo = (req) => {
  const parser = new UAParser(req.headers['user-agent'] || '');
  const result = parser.getResult();
  const device = result.device.type || (result.os.name ? `${result.os.name} Desktop` : 'Desktop');
  const browser = [result.browser.name, result.browser.version].filter(Boolean).join(' ') || 'Unknown';
  const ip = req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'Unknown';
  return { ip, device, browser };
};

const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mongo: mongoose.connection.readyState === 1 });
});

app.post('/api/lead', asyncHandler(async (req, res) => {
  const { course, age, district, city } = req.body;
  if (!course || !age || !district || !city) {
    return res.status(400).json({ message: 'Course, age, district, and city are required.' });
  }

  const lead = await Lead.create({
    course,
    age: Number(age),
    district,
    city,
    ...getClientInfo(req)
  });
  res.status(201).json({ message: 'Lead saved successfully.', lead });
}));

app.get('/api/leads', asyncHandler(async (req, res) => {
  const leads = await Lead.find().sort({ createdAt: -1 }).lean();
  res.json(leads);
}));

app.delete('/api/lead/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid lead id.' });
  }
  const deleted = await Lead.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Lead not found.' });
  res.json({ message: 'Lead deleted successfully.' });
}));

app.post('/api/visitor', asyncHandler(async (req, res) => {
  const { page = '/', category = '', location = 'Unknown' } = req.body;
  const visitor = await Visitor.create({ page, category, location, ...getClientInfo(req) });
  res.status(201).json({ message: 'Visitor tracked.', visitor });
}));

app.get('/api/visitors', asyncHandler(async (req, res) => {
  const visitors = await Visitor.find().sort({ createdAt: -1 }).limit(500).lean();
  res.json(visitors);
}));

app.get('/api/analytics', asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [totalVisitors, todayVisitors, totalPageViews, totalLeads, topCategories, pageViews, categoryClicks] = await Promise.all([
    Visitor.distinct('ip').then((ips) => ips.length),
    Visitor.distinct('ip', { createdAt: { $gte: startOfToday } }).then((ips) => ips.length),
    Visitor.countDocuments(),
    Lead.countDocuments(),
    Visitor.aggregate([{ $match: { category: { $ne: '' } } }, { $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 1 }]),
    Visitor.aggregate([{ $group: { _id: '$page', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Visitor.aggregate([{ $match: { category: { $ne: '' } } }, { $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
  ]);

  res.json({
    totalVisitors,
    todayVisitors,
    totalPageViews,
    totalLeads,
    topCategory: topCategories[0]?._id || 'No clicks yet',
    pageViews,
    categoryClicks
  });
}));

app.get('/api/ads', asyncHandler(async (req, res) => {
  const ads = await AdSetting.findOneAndUpdate({ key: 'global' }, {}, { upsert: true, new: true, setDefaultsOnInsert: true }).lean();
  res.json(ads);
}));

app.put('/api/ads', asyncHandler(async (req, res) => {
  const { headerAdCode = '', sidebarAdCode = '', footerAdCode = '' } = req.body;
  const ads = await AdSetting.findOneAndUpdate(
    { key: 'global' },
    { headerAdCode, sidebarAdCode, footerAdCode },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();
  res.json({ message: 'Ad settings saved.', ads });
}));

const clientDist = path.join(__dirname, 'client', 'dist');
app.use(express.static(clientDist, { maxAge: isProduction ? '1d' : 0 }));
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.name === 'ValidationError' ? 400 : 500).json({ message: error.message || 'Server error' });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
