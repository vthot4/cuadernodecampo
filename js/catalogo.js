'use strict';

(() => {
    const $ = selector => document.querySelector(selector);
    const groups = [...document.querySelectorAll('.type-section')];
    const entries = [];
    const form = $('.filters');
    const { texto, habitat, grupo, familia } = form.elements;
    const mapGroup = $('#grupo-mapa');
    const months = Array.from({length: 12}, (_, i) => new Date(2026, i, 1).toLocaleString('es', {month: 'long'}));
    const fold = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const count = n => `${n} ${n === 1 ? 'especie' : 'especies'}`;

    for (const link of document.querySelectorAll('.habitats-grid a')) {
        habitat.add(new Option(link.textContent, link.getAttribute('href').split('/')[1].split('.')[0]));
    }
    for (const group of groups) {
        const name = group.querySelector('h3').textContent;
        grupo.add(new Option(name, group.id));
        mapGroup.add(new Option(name, group.id));
        for (const row of group.querySelectorAll('.species-list__item')) {
            const { date, area, habitats, months, aliases } = row.dataset;
            const link = row.querySelector('a');
            entries.push({
                row, link, group, date, area,
                common: row.querySelector('.species-list__common').textContent,
                family: row.querySelector('.species-list__family').textContent,
                habitats: habitats.split(' '), months: months.split(' '),
                search: fold(`${link.textContent} ${name} ${aliases}`)
            });
        }
    }
    const families = new Set(entries.map(entry => entry.family));
    for (const family of [...families].sort()) familia.add(new Option(family));

    let month = '';
    const buttons = months.map((name, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.value = String(i + 1);
        button.textContent = name;
        button.onclick = () => {
            month = month === button.value ? '' : button.value;
            filter();
        };
        $('.months').append(button);
        return button;
    });

    function filter() {
        const terms = fold(texto.value).split(' ');
        const visible = new Map();
        let total = 0;
        for (const item of entries) {
            const match = (!grupo.value || grupo.value === item.group.id)
                && (!familia.value || familia.value === item.family)
                && (!habitat.value || item.habitats.includes(habitat.value))
                && (!month || item.months.includes(month))
                && terms.every(term => item.search.includes(term));
            item.row.hidden = !match;
            if (match) {
                total++;
                visible.set(item.group, (visible.get(item.group) || 0) + 1);
            }
        }
        for (const group of groups) {
            group.hidden = !visible.has(group);
            group.querySelector('.type-section__count').textContent = count(visible.get(group) || 0);
            $(`.quick-nav a[href="#${group.id}"]`).hidden = group.hidden;
        }
        $('.quick-nav').hidden = visible.size < 2;
        for (const button of buttons) button.setAttribute('aria-pressed', button.value === month);
        $('#mes-activo').textContent = month ? `· ${months[month - 1]}` : '';
        $('#resultados').textContent = total ? `${count(total)} de ${entries.length}` : 'Sin coincidencias. Prueba otro nombre o limpia los filtros.';
    }
    form.oninput = filter;
    form.onsubmit = event => event.preventDefault();
    form.onreset = () => {
        month = '';
        // El evento reset precede al restablecimiento de los controles.
        requestAnimationFrame(filter);
    };
    window.addEventListener('pageshow', filter);
    filter();
    $('#explorar').hidden = false;

    // La primera tarjeta rota sin repetir las otras tres ni perder sus enlaces.
    const current = new Date().getMonth();
    const features = [...document.querySelectorAll('.feature')];
    const selection = [
        'gyps-fulvus', 'salvia-rosmarinus', 'coccinella-septempunctata', 'apis-mellifera',
        'leptospermum-scoparium', 'sepia-officinalis', 'graphosoma-italicum', 'labrus-bergylta',
        'asterias-rubens', 'rosa-canina', 'trametes-versicolor', 'passer-domesticus'
    ];
    const pick = entries.find(entry => entry.link.pathname.endsWith(`/${selection[current]}.html`));
    const existing = features.find(card => card.href === pick.link.href);
    const card = existing || features[0];
    if (!existing) {
        card.href = pick.link.href;
        card.querySelector('img').src = pick.link.querySelector('img').src.replace('miniatura.webp', 'principal.jpg');
        card.querySelector('strong').textContent = pick.common;
        card.querySelector('i').textContent = pick.row.querySelector('.species-list__name').textContent;
    }
    card.querySelector('.tag').textContent = `Especie de ${months[current]}`;
    card.classList.add('monthly');
    $('.highlights-grid').prepend(card);

    const markers = new Map();
    for (const pin of document.querySelectorAll('.map button')) {
        const area = pin.dataset.area;
        markers.set(area, { pin, label: pin.textContent });
        pin.onclick = () => {
            selected = selected === area ? '' : area;
            renderDiary();
        };
    }
    const days = new Set(entries.map(item => item.date));
    for (const [label, value] of [['Especies', entries.length], ['Familias', families.size], ['Grupos', groups.length], ['Días de campo', days.size]]) {
        const stat = document.createElement('div');
        stat.innerHTML = `<dt>${label}</dt><dd>${value}</dd>`;
        $('.stats').append(stat);
    }

    // El mapa solo usa zonas generales, nunca la posición de una foto.
    let selected = '';
    const ordered = [...entries].sort((a, b) => b.date.localeCompare(a.date));
    function renderDiary() {
        const matching = ordered.filter(item => !mapGroup.value || item.group.id === mapGroup.value);
        for (const [area, { pin, label }] of markers) {
            const size = matching.filter(item => item.area === area).length;
            pin.textContent = `${label} · ${size}`;
            pin.setAttribute('aria-pressed', selected === area);
            pin.disabled = size === 0 && selected !== area;
        }
        const records = selected ? matching.filter(item => item.area === selected) : matching;
        const place = selected ? markers.get(selected).label : 'Todas las zonas';
        $('#zona-activa').textContent = `${place} · ${count(records.length)}`;
        const log = $('#salidas');
        log.replaceChildren();
        const outings = new Map();
        for (const item of records) {
            const key = `${item.date}:${item.area}`;
            if (!outings.has(key)) outings.set(key, []);
            outings.get(key).push(item);
        }
        for (const outing of outings.values()) {
            const { date, area } = outing[0];
            const day = new Date(`${date}T12:00:00`).toLocaleDateString('es', {dateStyle: 'long'});
            const details = document.createElement('details');
            details.name = 'salida';
            const summary = document.createElement('summary');
            summary.innerHTML = `<time datetime="${date}">${day}</time> · ${markers.get(area).label} <small>${count(outing.length)}</small>`;
            details.append(summary);
            const list = document.createElement('ul');
            for (const item of outing) {
                const row = document.createElement('li');
                const link = document.createElement('a');
                link.href = `${item.link.href}#notas`;
                link.textContent = item.common;
                row.append(link);
                list.append(row);
            }
            details.append(list);
            details.open = outings.size === 1;
            log.append(details);
        }
    }
    mapGroup.onchange = renderDiary;
    $('#todas-zonas').onclick = () => {
        selected = '';
        renderDiary();
    };
    renderDiary();
    $('#atlas').hidden = false;
    $('#ver-mapa').hidden = false;
})();
