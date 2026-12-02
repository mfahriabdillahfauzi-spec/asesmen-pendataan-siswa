const { layout, statePage } = require('../views/layout');

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user) return res.redirect('/login');
    if (req.session.user.role !== role) {
      return res.status(403).send(layout(
        'Akses ditolak',
        statePage({ iconName: 'ban', code: 'Kesalahan 403', title: 'Akses ditolak',
          text: 'Akun Anda tidak memiliki izin untuk membuka halaman ini.' }),
        req.session.user,
        res.locals.csrfToken
      ));
    }
    next();
  };
}

module.exports = { requireLogin, requireRole };
