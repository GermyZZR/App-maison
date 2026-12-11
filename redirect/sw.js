// Ancienne adresse : on vide le cache et on envoie l'app vers sa nouvelle adresse
const NEW = 'https://germyzzr.github.io/App-maison/';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k)));
  await self.registration.unregister();
  const cs = await self.clients.matchAll({ type: 'window' });
  cs.forEach((c) => { try { c.navigate(NEW); } catch (x) {} });
})()));
