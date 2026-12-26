# 🌿 Codex Naturae

**Cuaderno de campo** donde registro las especies que me voy encontrando por el camino — desde la rosa silvestre en un margen de sendero hasta la bacteria que aparece bajo el microscopio.

### 👉 [vthot4.github.io/cuadernodecampo](https://vthot4.github.io/cuadernodecampo/)

`https://vthot4.github.io/cuadernodecampo/`

---

## Qué es

Plantas, aves, insectos, moluscos, invertebrados marinos, hongos, algas... todo lo que llama la atención merece una ficha. La idea es simple: **observar, identificar y anotar**.

Cada ficha incluye:

- Nombre científico, autoría y nombres comunes
- Rasgos de identificación, especies similares, temporadas y curiosidades
- Clasificación taxonómica, desde el reino hasta la especie
- Morfología, ecología, distribución, conservación y referencias de consulta
- Notas de campo: fecha, lugar y observaciones propias
- Fotografía principal y, cuando hay más imágenes, galería de detalles

Consulta los cinco **hábitats**, el glosario y las guías de botánica, zoología, ecología, microscopía y fotografía de campo.

## Diseño

Estética de cuaderno naturalista: papel crema, tinta verde, paisajes ilustrados y acentos dorados.

- Responsive: pensado para móvil, tableta y escritorio
- Tema automático, claro u oscuro desde el botón circular de la cabecera
- Búsqueda por nombre y filtros combinables por hábitat, grupo, familia y mes recomendado
- Diario por fecha con mapa de zonas aproximadas y estadísticas de las observaciones
- Visor de fotos con flechas de navegación y cierre con Escape
- Respeta `prefers-reduced-motion` y tiene estilos de impresión

## Tecnología

Sitio estático construido con HTML, CSS y JavaScript nativo, sin frameworks ni servicios de mapas externos. Publicado con GitHub Pages. El catálogo, las fichas y la biblioteca se pueden leer también sin JavaScript.

Para consultar el sitio sin cobertura, abre la portada por HTTPS o en localhost y pulsa **Guardar el cuaderno** en «Sin conexión». Espera la confirmación antes de cerrar la página. Vuelve a usar **Actualizar copia** para guardar novedades. La copia pertenece a ese navegador y puede perderse si borras sus datos. Los enlaces a fuentes externas requieren internet.

Para verlo en local basta con servir la carpeta:

```bash
git clone https://github.com/vthot4/cuadernodecampo.git
cd cuadernodecampo
python3 -m http.server 8000
# → http://localhost:8000
```

## Categorías

Cada categoría tiene su carpeta:

| Carpeta | Contenido |
|---|---|
| `plantas/` | Plantas |
| `aves/` | Aves |
| `insectos/` | Insectos |
| `mamiferos/` | Mamíferos |
| `reptiles/` | Reptiles |
| `peces/` | Peces |
| `moluscos/` | Caracoles, bivalvos, cefalópodos |
| `invertebrados-marinos/` | Crustáceos, equinodermos, cnidarios... |
| `bacterias/` | Bacterias |
| `protozoos/` | Protozoos |
| `microalgas/` | Microalgas |
| `otros/` | Lo que no encaje en ninguna anterior (hongos, algas, rotíferos, tardígrados...) |

## Estructura del proyecto

```
├── index.html              # Página principal con el catálogo
├── _template.html          # Plantilla base para fichas de especies
├── _template_teoria.html   # Plantilla base para artículos de teoría
├── css/
│   └── style.css           # Estilos del sitio (claro y oscuro)
├── js/                     # Catálogo, diario, visor, tema y descarga
├── sw.js                   # Consulta de la copia sin conexión
├── img/                    # Imágenes compartidas
├── habitats/               # Páginas de hábitats explorados
├── <categoria>/            # Fichas de especies (ej: plantas/rosa-canina.html)
│   └── img/<especie>/      # Fotos de cada especie
└── teoria/                 # Artículos de teoría y conocimiento general
    ├── botanica/
    ├── zoologia/
    ├── ecologia/
    ├── microscopia/
    ├── campo/
    └── glosario.html
```

## Cómo añadir una nueva especie

1. Copiar `_template.html` en la carpeta de la categoría correspondiente
2. Renombrar el archivo con el nombre científico en minúsculas y separado por guiones (ej: `rosa-canina.html`, `parus-major.html`)
3. Rellenar los datos de la ficha: taxonomía, morfología, ecología, notas de campo y galería
4. Guardar la foto principal en `categoria/img/nombre-especie/principal.jpg` y una versión reducida en `miniatura.webp` (176 px de ancho). Añadir autoría y licencia. Si no hay fotos adicionales, omitir la galería.
5. Añadir la especie a su grupo en `index.html`, actualizar el contador de la sección y el total de la portada. En `species-list__item`, indicar `data-aliases` (otros nombres), `data-habitats` (identificadores separados por espacios) y `data-months` (meses del 1 al 12, como en la guía de la ficha).
6. Para el diario, indicar `data-date` (fecha de la nota en formato `AAAA-MM-DD`) y `data-area` (zona del mapa). Si es una zona nueva, añadir su marcador en el mapa y situarlo mediante CSS. No incluir coordenadas privadas ni ubicaciones de nidos; retirar los metadatos GPS antes de publicar fotografías.

## Cómo añadir un hábitat

1. Crear un archivo HTML en `habitats/` con el nombre del hábitat en minúsculas (ej: `jardin.html`)
2. Seguir la estructura de los hábitats existentes: cabecera, descripción, especies registradas y footer
3. Añadir la tarjeta del hábitat en la sección «Explora por hábitat» de `index.html` y actualizar el total de la portada.

## Cómo añadir un artículo de teoría

1. Copiar `_template_teoria.html` en la subcarpeta temática correspondiente dentro de `teoria/` (ej: `teoria/botanica/`)
2. Renombrar el archivo con el tema en minúsculas y separado por guiones (ej: `partes-de-una-planta.html`)
3. Rellenar las secciones: introducción, contenido y referencias
4. Añadir el enlace al artículo en la biblioteca de `index.html`.

## Créditos

Cuando se dispone de los datos de autoría y licencia, figuran al pie de la fotografía o en su galería.
