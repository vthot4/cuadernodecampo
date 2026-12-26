'use strict';

// La descarga es explícita: la primera visita no transfiere todo el archivo.
(() => {
    const panel = document.querySelector('#sin-conexion');
    const button = panel.querySelector('button');
    const status = document.querySelector('#estado-copia');
    panel.hidden = false;
    if (!window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) {
        button.hidden = true;
        status.textContent = 'Para guardar el cuaderno, ábrelo por HTTPS o en localhost en un navegador compatible.';
        return;
    }

    const root = new URL('./', location.href);
    const name = `codex:${root.pathname}`;
    const index = new URL('index.html', root);
    const reload = url => new Request(url, {cache: 'reload'});

    // Descubre las fotos e ilustraciones leyendo las páginas enlazadas, sin ejecutar su contenido.
    async function inventory() {
        const files = new Set([index.href, new URL('img/peninsula.svg', root).href]);
        const pages = [index.href];
        const template = document.createElement('template');
        for (let i = 0; i < pages.length; i++) {
            status.textContent = `Preparando páginas: ${i + 1} de ${pages.length}…`;
            const response = await fetch(reload(pages[i]));
            if (!response.ok) throw new Error(`No se pudo leer ${pages[i]}`);
            template.innerHTML = await response.text();
            for (const element of template.content.querySelectorAll('a[href], link[href], [src]')) {
                const url = new URL(element.getAttribute('src') || element.getAttribute('href'), pages[i]);
                url.hash = '';
                if (!url.href.startsWith(root.href) || files.has(url.href)) continue;
                files.add(url.href);
                if (url.pathname.endsWith('.html')) pages.push(url.href);
                if (url.pathname.endsWith('/miniatura.webp')) files.add(new URL('principal.jpg', url).href);
            }
        }
        return files;
    }

    button.onclick = async () => {
        button.disabled = true;
        status.textContent = 'Preparando el cuaderno…';
        try {
            await navigator.serviceWorker.register('sw.js');
            await navigator.serviceWorker.ready;
            const files = await inventory();
            const cache = await caches.open(name);
            status.textContent = `Guardando ${files.size} archivos. Mantén esta página abierta…`;
            // addAll es atómico: si falta un recurso, la copia anterior sigue intacta.
            await cache.addAll(Array.from(files, reload));
            button.textContent = 'Actualizar copia';
            status.textContent = 'Cuaderno guardado. Ya puedes abrir esta página sin conexión.';
        } catch (error) {
            status.textContent = error.name === 'QuotaExceededError'
                ? 'No hay espacio suficiente. Libera espacio y vuelve a intentarlo.'
                : 'No se pudo guardar la copia. Revisa la conexión y los permisos del navegador.';
            console.error(error);
        } finally {
            button.disabled = false;
        }
    };
    caches.match(index, {cacheName: name}).then(copy => {
        if (copy && !button.disabled) {
            button.textContent = 'Actualizar copia';
            status.textContent = 'Hay una copia guardada en este navegador. Actualízala antes de salir.';
        }
    }).catch(() => {
        status.textContent = 'El navegador ha bloqueado el acceso al almacenamiento local.';
    });
})();
