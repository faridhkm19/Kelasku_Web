const LABEL_PERAN = {
  KETUA_KELAS: 'Ketua Kelas',
  PJ: 'PJ Mata Kuliah',
  BENDAHARA: 'Bendahara',
};

export function formatNamaPeran(role) {
  return LABEL_PERAN[role] ?? role;
}
