const jwt = require('jsonwebtoken');

// Memverifikasi token JWT pada setiap permintaan yang memerlukan sesi pengurus
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      error: { message: 'Token tidak valid atau tidak ditemukan' },
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({
      error: { message: 'Token tidak valid atau tidak ditemukan' },
    });
  }
}

module.exports = authenticate;
