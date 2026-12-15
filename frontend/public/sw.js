// Service worker: solo muestra los avisos de asamblea (sin caché ni uso sin internet)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  const aviso = e.data?.json();
  if (!aviso) return;
  e.waitUntil(
    self.registration.showNotification(aviso.titulo, {
      body: aviso.cuerpo,
      icon: "/icons/icon-192.png",
      tag: aviso.etiqueta,
      data: { url: aviso.url },
    }),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const destino = new URL(e.notification.data?.url ?? "/", self.location.origin).href;
  e.waitUntil(
    (async () => {
      const [abierta] = await self.clients.matchAll({ type: "window" });
      if (!abierta) return self.clients.openWindow(destino);
      await abierta.focus();
      return abierta.navigate(destino).catch(() => self.clients.openWindow(destino));
    })(),
  );
});
