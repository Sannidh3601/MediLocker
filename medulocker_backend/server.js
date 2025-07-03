const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const morgan = require('morgan');

// Import routes
const userRoutes = require('./routes/user.route.js');
const ehrRoutes = require('./routes/ehr.route.js');
const accessRoutes = require('./routes/access.route.js');
const documentRoutes = require('./routes/document.route.js');

const app = express();

// Middleware
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('dev'));
app.use(cors({
  origin: '*', 
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  allowedHeaders: 'Content-Type, Authorization'
}));

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/ehr', ehrRoutes);
app.use('/api/access', accessRoutes);
app.use('/api/documents', documentRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    message: 'MedULocker Backend is running',
    timestamp: new Date().toISOString(),
    endpoints: {
      users: '/api/users',
      ehr: '/api/ehr',
      access: '/api/access',
      documents: '/api/documents'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

const PORT = process.env.PORT || 12000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});