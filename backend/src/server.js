require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const multer = require('multer');

const { connectDB, mongoose } = require('./db');
const { seedDatabase } = require('./seed');
const { authenticate } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 5050;

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 32);
    cb(null, `${Date.now()}-${safeBase || 'craft'}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  },
});

app.get('/api/health', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  res.json({
    status: 'ok',
    service: 'Kalakriti Heritage Marketplace API',
    database: readyState === 1 ? 'mongodb-connected' : 'mongodb-disconnected',
  });
});

app.post('/api/upload', authenticate, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ status: 'error', message: 'No image file provided.' });
  }
  return res.status(201).json({
    status: 'success',
    message: 'Image uploaded successfully.',
    data: { url: `/uploads/${req.file.filename}` },
  });
});

const docsDir = path.join(__dirname, '..', '..', 'docs');
app.get('/api/synopsis/pdf', (_req, res) => {
  res.download(path.join(docsDir, 'KALAKRITI_PROJECT_SYNOPSIS.pdf'));
});
app.get('/api/synopsis/editable-pdf', (_req, res) => {
  res.download(path.join(docsDir, 'KALAKRITI_PROJECT_SYNOPSIS_EDITABLE.pdf'));
});
app.get('/api/synopsis/docx', (_req, res) => {
  res.download(path.join(docsDir, 'KALAKRITI_PROJECT_SYNOPSIS.docx'));
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(400).json({
    status: 'error',
    message: err.message || 'An unexpected error occurred.',
  });
});

async function startServer() {
  try {
    await connectDB();
    await seedDatabase();
    console.log('Connected to MongoDB and verified Kalakriti seed data.');
    app.listen(PORT, () => {
      console.log(`Kalakriti API running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    console.error(
      'Set MONGODB_URI in kalakriti/backend/.env (local mongod or MongoDB Atlas URI).'
    );
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
