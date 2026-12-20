// Conversión de nombres kebab-case a los de cada lenguaje.

const partes = (n) => n.split("-");
const mayus = (p) => p.charAt(0).toUpperCase() + p.slice(1);

export const pascal = (n) => partes(n).map(mayus).join("");
export const camel = (n) => { const [p, ...r] = partes(n); return p + r.map(mayus).join(""); };
export const snake = (n) => partes(n).join("_");

/** Primera línea de cada archivo generado. */
export function encabezado(meta) {
  return `Arcanos UI v${meta.version} — generado desde tokens.json (sha256 ${meta.hash.slice(0, 12)}), no editar.`;
}

/** Colapsa saltos de línea y espacios repetidos: para meter texto libre en un comentario de una línea. */
export const unaLinea = (texto) => String(texto).replace(/[\s\u2028\u2029]+/g, " ").trim();
