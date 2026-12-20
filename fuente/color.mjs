// Colores: lectura de #rrggbb y contraste según WCAG 2.x.

const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

export function leerHex(texto) {
  const m = typeof texto === "string" ? HEX.exec(texto) : null;
  if (!m) throw new Error(`Color inválido: ${JSON.stringify(texto)} (se espera #rrggbb)`);
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

function canalLineal(valor) {
  const c = valor / 255;
  // Ningún canal entero da exactamente 0,03928, así que «<=» y «<» son equivalentes aquí.
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminancia(hex) {
  const { r, g, b } = leerHex(hex);
  return 0.2126 * canalLineal(r) + 0.7152 * canalLineal(g) + 0.0722 * canalLineal(b);
}

/** Relación de contraste entre dos colores, redondeada a dos decimales. */
export function contraste(a, b) {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return Math.round(((claro + 0.05) / (oscuro + 0.05)) * 100) / 100;
}

/** "#fbf8f6" → "FFFBF8F6" (opaco), para Kotlin y C#. */
export function aArgb(hex) {
  leerHex(hex);
  return "FF" + hex.slice(1).toUpperCase();
}
