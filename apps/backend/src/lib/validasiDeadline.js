function deadlineSudahLewat(deadline) {
  return new Date(deadline) < new Date();
}

module.exports = { deadlineSudahLewat };
