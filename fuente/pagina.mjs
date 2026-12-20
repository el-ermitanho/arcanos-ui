// Página de GitHub Pages (docs/): muestra los tokens usando el propio arcanos.css.
// Textos de la interfaz en español e inglés; las notas de uso de los tokens van en español.

import { encabezado } from "./nombres.mjs";

const html = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Un texto en los dos idiomas: el español se ve por defecto y el inglés lo pone el botón. */
const t = (es, en) => `<span data-es="${html(es)}" data-en="${html(en)}">${html(es)}</span>`;

const REPO = "https://github.com/el-ermitanho/arcanos-ui";

function colores(tokens) {
  return tokens.colores.map((c) => `
      <li class="color">
        <div class="muestra"><span style="background:${c.claro}"></span><span style="background:${c.oscuro}"></span></div>
        <code>--${html(c.nombre)}</code>
        <small>${c.claro} · ${c.oscuro}</small>
        <p>${html(c.uso)}</p>
      </li>`).join("");
}

function estilos(tokens) {
  return tokens.estilos.map((e) => `
      <li class="estilo">
        <div class="arc-${html(e.nombre)}">${html(e.nombre === "codigo" ? "node generar.mjs" : e.nombre === "numero-grande" ? "72 %" : e.nombre.startsWith("carta") ? (e.nombre === "carta-numero" ? "II" : "La Sacerdotisa") : "Calma primero, carta después")}</div>
        <code>.arc-${html(e.nombre)}</code>
        <small>${e.tamano}/${e.linea} · ${e.peso}</small>
        <p>${html(e.uso)}</p>
      </li>`).join("");
}

function medidas(lista, forma) {
  return lista.map((m) => `
      <li class="medida"><span class="${forma}" style="--v:${Math.min(m.valor, 64)}px"></span><code>--${html(m.nombre)}</code><small>${m.valor}px</small></li>`).join("");
}

export function pagina(tokens, meta) {
  return `<!DOCTYPE html>
<!-- ${encabezado(meta)} -->
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Arcanos UI</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono&display=swap" rel="stylesheet">
<link rel="stylesheet" href="arcanos.css">
<style>
  * { box-sizing: border-box; min-width: 0; }
  body { margin: 0; background: var(--fondo); color: var(--tinta); font: 400 16px/24px var(--font-sans); }
  main { max-width: 1100px; margin: 0 auto; padding: var(--esp-6) var(--esp-4) var(--esp-8); }
  header { display: flex; flex-wrap: wrap; gap: var(--esp-4); align-items: end; justify-content: space-between; padding-bottom: var(--esp-6); border-bottom: 1px solid var(--borde); }
  header p { margin: var(--esp-1) 0 0; color: var(--tinta-tenue); max-width: 60ch; }
  nav { display: flex; gap: var(--esp-2); flex-wrap: wrap; }
  nav a, nav button { font: 500 14px/20px var(--font-sans); padding: 10px 16px; border-radius: var(--radio-pill); border: 1px solid var(--borde-control); background: var(--superficie); color: var(--tinta); text-decoration: none; cursor: pointer; min-height: var(--toque-min); display: inline-flex; align-items: center; }
  nav button[aria-pressed="true"] { background: var(--primario); color: var(--sobre-primario); border-color: var(--primario); }
  nav a:focus-visible, nav button:focus-visible { outline: 2px solid var(--primario); outline-offset: 2px; }
  section { margin-top: var(--esp-8); }
  h2 { margin: 0 0 var(--esp-4); }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--esp-3); grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); }
  li { background: var(--superficie); border: 1px solid var(--borde); border-radius: var(--radio-l); padding: var(--esp-4); display: flex; flex-direction: column; gap: var(--esp-1); }
  li p { margin: 0; color: var(--tinta-tenue); font-size: 14px; line-height: 20px; }
  small { color: var(--tinta-tenue); }
  code { font-family: var(--font-mono); font-size: 14px; }
  .muestra { display: flex; height: 56px; border-radius: var(--radio-m); overflow: hidden; border: 1px solid var(--borde); margin-bottom: var(--esp-2); }
  .muestra span { flex: 1; }
  .estilos { grid-template-columns: 1fr; }
  .estilo div { color: var(--tinta); }
  .medida { flex-direction: row; align-items: center; gap: var(--esp-3); }
  .barra { display: block; height: 16px; width: var(--v); background: var(--durazno); border-radius: 4px; flex: none; }
  .esquina { display: block; width: 48px; height: 48px; border: 2px solid var(--primario); border-radius: var(--v); flex: none; }
  pre { background: var(--superficie-alta); border-radius: var(--radio-m); padding: var(--esp-4); overflow-x: auto; margin: 0 0 var(--esp-3); }
  .nota { color: var(--tinta-tenue); font-size: 14px; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
</style>
</head>
<body>
<main>
  <header>
    <div>
      <div class="arc-nota">IX·A · ${t("Rama de El Ermitaño", "A branch of The Hermit")}</div>
      <h1 class="arc-carta-nombre">Arcanos UI</h1>
      <p>${t("Colores, letras y medidas comunes de las apps de los Arcanos. Esta página usa el mismo arcanos.css que describe.", "Shared colors, type and sizes for the Arcanos apps. This page uses the same arcanos.css it describes.")}</p>
    </div>
    <nav>
      <button type="button" id="es" aria-pressed="true">ES</button>
      <button type="button" id="en" aria-pressed="false">EN</button>
      <a href="${REPO}">${t("Repositorio", "Repository")}</a>
      <a href="arcanos.css">arcanos.css</a>
    </nav>
  </header>

  <section>
    <h2 class="arc-titulo-seccion">${t("Colores", "Colors")}</h2>
    <p class="nota">${t("Cada muestra: tema claro a la izquierda, oscuro a la derecha. Las notas de uso están en español.", "Each swatch: light theme on the left, dark on the right. Usage notes are in Spanish.")}</p>
    <ul>${colores(tokens)}
    </ul>
  </section>

  <section>
    <h2 class="arc-titulo-seccion">${t("Texto", "Type")}</h2>
    <ul class="estilos">${estilos(tokens)}
    </ul>
  </section>

  <section>
    <h2 class="arc-titulo-seccion">${t("Espacios", "Spacing")}</h2>
    <ul>${medidas(tokens.espacios, "barra")}
    </ul>
  </section>

  <section>
    <h2 class="arc-titulo-seccion">${t("Radios", "Radii")}</h2>
    <ul>${medidas(tokens.radios, "esquina")}
    </ul>
  </section>

  <section>
    <h2 class="arc-titulo-seccion">${t("Cómo se usa", "How to use it")}</h2>
    <pre><code>&lt;link rel="stylesheet" href="https://el-ermitanho.github.io/arcanos-ui/arcanos.css"&gt;
&lt;p class="arc-cuerpo" style="color: var(--tinta-tenue)"&gt;…&lt;/p&gt;</code></pre>
    <pre><code>ArcanosTema(familias = arcanosFamiliasGoogle(R.array.arcanos_fuentes_certs)) {
    Text("Hola")
}</code></pre>
    <p class="nota">${t("Integración en una app Android: plantilla-app/INTEGRAR.md en el repositorio.", "Android app integration: plantilla-app/INTEGRAR.md in the repository.")}</p>
  </section>
</main>
<script>
{
  const poner = (idioma) => {
    document.documentElement.lang = idioma;
    for (const el of document.querySelectorAll("[data-es]")) el.textContent = el.dataset[idioma];
    for (const b of ["es", "en"]) document.getElementById(b).setAttribute("aria-pressed", String(b === idioma));
    try { localStorage.setItem("arcanos-ui-idioma", idioma); } catch {}
  };
  document.getElementById("es").addEventListener("click", () => poner("es"));
  document.getElementById("en").addEventListener("click", () => poner("en"));
  let guardado = null;
  try { guardado = localStorage.getItem("arcanos-ui-idioma"); } catch {}
  if (guardado === "en") poner("en");
}
</script>
</body>
</html>
`;
}
