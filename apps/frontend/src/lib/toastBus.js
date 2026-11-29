let pendengar = [];
let idBerikutnya = 1;

export function tampilkanToast(pesan, jenis = 'error') {
  const toast = { id: idBerikutnya++, pesan, jenis };
  pendengar.forEach((fn) => fn(toast));
}

export function subscribeToast(fn) {
  pendengar.push(fn);
  return () => {
    pendengar = pendengar.filter((f) => f !== fn);
  };
}
