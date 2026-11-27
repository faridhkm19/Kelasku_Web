const { loginSchema, gantiPasswordSchema, resetPasswordSchema } = require('./auth.schema');
const authService = require('./auth.service');

async function login(req, res, next) {
  try {
    const data = loginSchema.parse(req.body);
    const hasil = await authService.login(data.npm, data.password);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function gantiPasswordSendiri(req, res, next) {
  try {
    const data = gantiPasswordSchema.parse(req.body);
    const hasil = await authService.gantiPasswordSendiri(
      req.user.id,
      data.passwordLama,
      data.passwordBaru
    );
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function resetPasswordOlehKetuaKelas(req, res, next) {
  try {
    const data = resetPasswordSchema.parse(req.body);
    const targetUserId = Number(req.params.id);
    const hasil = await authService.resetPasswordOlehKetuaKelas(targetUserId, data.passwordBaru);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function daftarUsers(req, res, next) {
  try {
    const data = await authService.daftarUsers();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { login, gantiPasswordSendiri, resetPasswordOlehKetuaKelas, daftarUsers };
