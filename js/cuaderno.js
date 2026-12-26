// Preferencia por sitio, aplicada antes de pintar la página.
(() => {
    const root = document.documentElement;
    const preference = 'codex-naturae:tema';
    const system = matchMedia('(prefers-color-scheme: dark)');
    let mode = 'auto';
    try {
        mode = localStorage.getItem(preference) || mode;
    } catch (error) {
        if (error.name !== 'SecurityError') throw error;
    }

    function applyTheme() {
        const dark = mode === 'auto' ? system.matches : mode === 'dark';
        root.dataset.theme = dark ? 'dark' : 'light';
        for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
            meta.media = meta.content === (dark ? '#14211e' : '#faf9f3') ? 'all' : 'not all';
        }
    }
    applyTheme();
    system.addEventListener('change', applyTheme);

    document.addEventListener('DOMContentLoaded', () => {
        const theme = document.createElement('label');
        theme.className = 'theme';
        theme.innerHTML = `<span class="sr-only">Tema</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/></svg>
            <select title="Elegir tema">
                <option value="auto">Automático</option><option value="light">Claro</option><option value="dark">Oscuro</option>
            </select>`;
        const select = theme.querySelector('select');
        select.value = mode;
        select.addEventListener('change', () => {
            mode = select.value;
            applyTheme();
            try {
                localStorage.setItem(preference, mode);
            } catch (error) {
                if (!['SecurityError', 'QuotaExceededError'].includes(error.name)) throw error;
            }
        });
        document.querySelector('.masthead, .breadcrumb').append(theme);
        setupGallery();
    });

    function setupGallery() {
        const links = [...document.querySelectorAll('.detail-main__image a, .gallery__item a')];
        if (!links.length || !window.HTMLDialogElement) return;

        // La foto de cabecera también puede ser la primera de la galería.
        const photos = new Map(links.map(link => [link.href, link]));
        const slides = [...photos.values()];
        const dialog = document.createElement('dialog');
        dialog.className = 'viewer';
        dialog.setAttribute('aria-label', 'Visor de fotografías');
        dialog.innerHTML = `<form method="dialog"><button autofocus aria-label="Cerrar fotografía">Cerrar ×</button></form>
            <img alt=""><p aria-live="polite"></p>
            <div class="viewer-actions">
                <button type="button" class="prev">← Anterior</button>
                <a target="_blank" rel="noopener">Ver original</a>
                <button type="button" class="next">Siguiente →</button>
            </div>`;
        document.body.append(dialog);
        const image = dialog.querySelector('img');
        let current;
        function show(index) {
            current = (index + slides.length) % slides.length;
            const slide = slides[current];
            const credit = slide.parentElement.querySelector('.gallery__caption') || document.querySelector('.photo-credit');
            image.src = slide.href;
            image.alt = slide.querySelector('img').alt;
            dialog.querySelector('a').href = slide.href;
            dialog.querySelector('p').textContent = `${current + 1} / ${slides.length} · ${credit?.textContent.trim() || image.alt}`;
        }
        dialog.querySelector('.prev').onclick = () => show(current - 1);
        dialog.querySelector('.next').onclick = () => show(current + 1);
        if (slides.length === 1) {
            for (const button of dialog.querySelectorAll('.viewer-actions button')) button.hidden = true;
        }
        dialog.onkeydown = event => {
            if (event.key === 'ArrowLeft') show(current - 1);
            if (event.key === 'ArrowRight') show(current + 1);
        };
        for (const link of links) {
            link.setAttribute('aria-haspopup', 'dialog');
            link.addEventListener('click', event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                show(slides.indexOf(photos.get(link.href)));
                dialog.showModal();
            });
        }
    }
})();
