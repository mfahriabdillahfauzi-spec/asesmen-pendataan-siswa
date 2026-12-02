const router = require('express').Router();
const controller = require('../controllers/authController');
const { verifyCsrf } = require('../middleware/csrf');
router.get('/login', controller.loginPage);
router.post('/login', verifyCsrf, controller.login);
router.get('/register', controller.registerPage);
router.post('/register', verifyCsrf, controller.register);
router.post('/logout', verifyCsrf, controller.logout);
module.exports = router;
