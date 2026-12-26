'use strict';

// El alcance puede ser /cuadernodecampo/ en Pages o / en desarrollo.
const root = new URL(self.registration.scope);
const cacheName = `codex:${root.pathname}`;

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || !request.url.startsWith(root.href)) return;
    if (!request.destination && request.cache === 'reload') return;
    event.respondWith((async () => {
        try {
            return await fetch(request);
        } catch (error) {
            const url = new URL(request.url);
            if (url.pathname === root.pathname) url.pathname += 'index.html';
            const saved = await caches.match(url, {cacheName, ignoreSearch: true});
            if (saved) return saved;
            throw error;
        }
    })());
});
