const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const analyticsRoutes = require('./routes/analytics.routes');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'analytics-service', timestamp: new Date().toISOString() });
});

app.use('/api', analyticsRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Analytics Service Error]:', err);
  res.status(500).json({ error: err.message || 'Internal Analytics Service Error' });
});

module.exports = app;
