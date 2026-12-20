// Recursos XML de Android: para widgets RemoteViews, temas XML y vistas clásicas.

import { snake, encabezado, unaLinea } from "../nombres.mjs";

const escapar = (s) => unaLinea(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/-+/g, "-");

function recursos(meta, filas) {
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- ${encabezado(meta)} -->
<resources>
${filas.join("\n")}
</resources>
`;
}

const color = (c, clave) =>
  `    <!-- ${escapar(c.uso)} -->\n    <color name="arcanos_${snake(c.nombre)}">${c[clave]}</color>`;

export function xml(t, meta) {
  const dimen = (m, unidad) => `    <dimen name="arcanos_${snake(m.nombre)}">${m.valor}${unidad}</dimen>`;
  const texto = t.estilos.map((e) => `    <dimen name="arcanos_texto_${snake(e.nombre)}">${e.tamano}sp</dimen>`);
  return {
    "android/res/values/arcanos_colors.xml": recursos(meta, t.colores.map((c) => color(c, "claro"))),
    "android/res/values-night/arcanos_colors.xml": recursos(meta, t.colores.map((c) => color(c, "oscuro"))),
    "android/res/values/arcanos_dimens.xml": recursos(meta, [
      ...t.espacios.map((m) => dimen(m, "dp")),
      ...t.radios.map((m) => dimen(m, "dp")),
      ...t.tamanos.map((m) => dimen(m, "dp")),
      ...texto,
    ]),
  };
}
