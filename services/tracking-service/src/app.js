const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const trackRoutes = require('./routes/track.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'tracking-service', timestamp: new Date().toISOString() });
});

app.use('/', trackRoutes);
app.use(errorHandler);

module.exports = app;
