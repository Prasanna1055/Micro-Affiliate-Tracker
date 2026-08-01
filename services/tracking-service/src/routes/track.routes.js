const express = require('express');
const { handleTrackRedirect } = require('../controllers/track.controller');

const router = express.Router();

// GET /r/:slug -> Intercept, set cookie, redirect to destination
router.get('/r/:slug', handleTrackRedirect);

module.exports = router;
