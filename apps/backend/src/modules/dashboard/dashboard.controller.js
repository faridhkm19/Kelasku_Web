const dashboardService = require('./dashboard.service');

async function ambil(req, res, next) {
  try {
    const data = await dashboardService.ambilDashboard();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { ambil };
