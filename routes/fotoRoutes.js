const router = require('express').Router();
const controller = require('../controllers/fotoController');
const { requireLogin } = require('../middleware/auth');
router.get('/foto/:id', requireLogin, controller.show);
module.exports = router;
