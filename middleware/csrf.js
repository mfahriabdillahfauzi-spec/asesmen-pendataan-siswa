const crypto = require('crypto');
const { layout, statePage } = require('../views/layout');

function csrfToken(req, res, next) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  res.locals.csrfToken = req.session.csrfToken;
  next();
}

function verifyCsrf(req, res, next) {
  const token = req.body && req.body._csrf;
  const expected = req.session.csrfToken;
  const supplied = Buffer.from(String(token || ''));
  const saved = Buffer.from(String(expected || ''));
  if (!token || !expected || supplied.length !== saved.length ||
      !crypto.timingSafeEqual(supplied, saved)) {
    return res.status(403).send(layout('Permintaan ditolak',
      statePage({ iconName: 'alertCircle', code: 'Kesalahan 403', title: 'Permintaan ditolak',
        text: 'Token keamanan tidak valid. Muat ulang halaman dan coba kembali.' }),
      req.session.user || null, res.locals.csrfToken));
  }
  next();
}

module.exports = { csrfToken, verifyCsrf };
