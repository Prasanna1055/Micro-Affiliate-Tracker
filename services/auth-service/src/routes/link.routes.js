const express = require('express');
const { createLink, getLinks, updateLink, deleteLink } = require('../controllers/link.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticateToken);

router.post('/', createLink);
router.get('/', getLinks);
router.patch('/:id', updateLink);
router.delete('/:id', deleteLink);

module.exports = router;
