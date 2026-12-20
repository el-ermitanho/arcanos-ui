// Variables CSS para la web: catálogo, páginas de las apps, extensiones de navegador.

import { encabezado } from "../nombres.mjs";

const variables = (colores, clave, sangria) =>
  colores.map((c) => `${sangria}--${c.nombre}: ${c[clave]};`).join("\n");

export function css(t, meta) {
  const medidas = [...t.espacios, ...t.radios, ...t.tamanos].map((m) => `  --${m.nombre}: ${m.valor}px;`).join("\n");
  const familias = Object.entries(t.familias).map(([k, v]) => `  --font-${k}: ${v};`).join("\n");
  const clases = t.estilos.map((e) =>
    `.arc-${e.nombre} { font: ${e.peso} ${e.tamano}px/${e.linea}px var(--font-${e.familia}); letter-spacing: ${e.espaciado}px;${e.nombre === "numero-grande" ? " font-variant-numeric: tabular-nums;" : ""} }`).join("\n");
  return { "web/arcanos.css": `/* ${encabezado(meta)} */

:root {
  color-scheme: light dark;
${variables(t.colores, "claro", "  ")}
${medidas}
${familias}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${variables(t.colores, "oscuro", "    ")}
  }
}

:root[data-theme="light"] { color-scheme: light; }

:root[data-theme="dark"] {
  color-scheme: dark;
${variables(t.colores, "oscuro", "  ")}
}

${clases}
` };
}
