let pendengar = [];
let sedangBangun = false;

export function setSedangBangun(nilai) {
  if (sedangBangun === nilai) return;
  sedangBangun = nilai;
  pendengar.forEach((fn) => fn(sedangBangun));
}

export function getSedangBangun() {
  return sedangBangun;
}

export function subscribeSedangBangun(fn) {
  pendengar.push(fn);
  return () => {
    pendengar = pendengar.filter((f) => f !== fn);
  };
}
