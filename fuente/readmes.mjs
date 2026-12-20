// Estructura de un README para comparar las versiones de cada idioma.

const SELECTOR = /^(\*\*Español\*\*|\[Español\]\(README\.md\)) · (\*\*English\*\*|\[English\]\(README\.en\.md\))$/;

/** Niveles de encabezado, bloques de código y destinos de enlaces, sin la línea del selector. */
export function estructura(texto) {
  const lineas = texto.replace(/\r\n/g, "\n").split("\n");
  const cuerpo = SELECTOR.test(lineas[0]) ? lineas.slice(1).join("\n") : lineas.join("\n");
  const bloques = [...cuerpo.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]);
  const sinBloques = cuerpo.replace(/```[\s\S]*?```/g, "");
  return {
    encabezados: [...sinBloques.matchAll(/^(#{1,6}) /gm)].map((m) => m[1].length),
    bloques,
    enlaces: [...sinBloques.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]),
    filasDeTabla: [...sinBloques.matchAll(/^\|/gm)].length,
  };
}

export function tieneSelector(texto, idioma) {
  const primera = texto.split(/\r?\n/, 1)[0];
  return idioma === "es"
    ? primera === "**Español** · [English](README.en.md)"
    : primera === "[Español](README.md) · **English**";
}
