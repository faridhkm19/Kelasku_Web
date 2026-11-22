// Memeriksa apakah salah satu peran pengguna sesuai dengan peran yang diizinkan
// Token JWT membawa daftar peran (larik), bukan satu nilai tunggal (FR-6)
function authorize(...allowedRoles) {
  return (req, res, next) => {
    const punyaAkses = req.user.roles.some((peran) => allowedRoles.includes(peran));
    if (!punyaAkses) {
      return res.status(403).json({ error: 'Akses ditolak' });
    }
    next();
  };
}

module.exports = authorize;
