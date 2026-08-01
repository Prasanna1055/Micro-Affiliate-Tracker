const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const linkRoutes = require('./routes/link.routes');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'auth-service', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/links', linkRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Auth Service Error]:', err);
  res.status(500).json({ error: err.message || 'Internal Auth Service Error' });
});

module.exports = app;
