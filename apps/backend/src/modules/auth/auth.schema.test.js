// describe, it, expect tersedia sebagai global via vitest.config.js (globals: true)
const { loginSchema } = require('./auth.schema');

describe('loginSchema, validasi NPM (FR-3)', () => {
  it('menerima NPM 8 digit angka', () => {
    expect(loginSchema.safeParse({ npm: '12345678', password: 'apapun' }).success).toBe(true);
  });

  it('menolak NPM kurang dari 8 digit', () => {
    expect(loginSchema.safeParse({ npm: '1234567', password: 'apapun' }).success).toBe(false);
  });

  it('menolak NPM lebih dari 8 digit', () => {
    expect(loginSchema.safeParse({ npm: '123456789', password: 'apapun' }).success).toBe(false);
  });

  it('menolak NPM yang mengandung huruf', () => {
    expect(loginSchema.safeParse({ npm: '1234567a', password: 'apapun' }).success).toBe(false);
  });
});
