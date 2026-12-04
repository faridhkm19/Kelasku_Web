import api from '../lib/api';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export function dukunganPushTersedia() {
  return 'serviceWorker' in navigator && 'PushManager' in window;
}

export async function daftarkanServiceWorker() {
  return navigator.serviceWorker.register('/service-worker.js');
}

export async function aktifkanNotifikasiPush() {
  const izin = await Notification.requestPermission();
  if (izin !== 'granted') {
    throw new Error('Izin notifikasi ditolak');
  }

  const registrasi = await daftarkanServiceWorker();
  const subscription = await registrasi.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY),
  });

  await api.post('/api/notifikasi-push/subscribe', subscription.toJSON());
  return subscription;
}

export async function nonaktifkanNotifikasiPush() {
  const registrasi = await navigator.serviceWorker.getRegistration();
  const subscription = await registrasi?.pushManager.getSubscription();
  if (subscription) {
    await api.delete('/api/notifikasi-push/subscribe', { data: { endpoint: subscription.endpoint } });
    await subscription.unsubscribe();
  }
}
