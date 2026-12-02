const router = require('express').Router();
const controller = require('../controllers/studentController');
const { requireRole } = require('../middleware/auth');
const { verifyCsrf } = require('../middleware/csrf');
const { parseMultipart } = require('../middleware/upload');
router.get('/', requireRole('siswa'), controller.home);
router.get('/siswa/form', requireRole('siswa'), controller.formPage);
router.post('/siswa/form', requireRole('siswa'), parseMultipart, verifyCsrf, controller.saveForm);
module.exports = router;
