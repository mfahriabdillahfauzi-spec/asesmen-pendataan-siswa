const { layout, e, statePage } = require('./layout');
module.exports = (req, res) => {
  res.send(layout(res.locals.title || 'Informasi',
    statePage({ iconName: 'info', title: e(res.locals.title || 'Informasi'), text: e(res.locals.message || '') }),
    req.session.user, res.locals.csrfToken));
};
