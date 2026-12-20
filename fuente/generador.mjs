// Une todo: tokens.json (texto) → archivos de salida. Sin E/S: quien llama lee y escribe.

import { createHash } from "node:crypto";
import { leerTokens } from "./tokens.mjs";
import { revisarContraste } from "./contraste.mjs";
import { kotlin } from "./salidas/kotlin.mjs";
import { xml } from "./salidas/xml.mjs";
import { css } from "./salidas/css.mjs";
import { csharp } from "./salidas/csharp.mjs";
import { vscode } from "./salidas/vscode.mjs";
import { fuentes } from "./salidas/fuentes.mjs";
import { pagina } from "./pagina.mjs";

export class ContrasteInsuficiente extends Error {
  constructor(fallas) {
    super(`Contraste insuficiente:\n  ${fallas.join("\n  ")}`);
    this.fallas = fallas;
  }
}

function preparar(textoTokens) {
  const normalizado = textoTokens.replace(/\r\n/g, "\n");
  const tokens = leerTokens(JSON.parse(normalizado));
  const fallas = revisarContraste(tokens);
  if (fallas.length) throw new ContrasteInsuficiente(fallas);
  return { tokens, meta: { version: tokens.version, hash: createHash("sha256").update(normalizado).digest("hex") } };
}

const ordenar = (archivos) => Object.fromEntries(Object.keys(archivos).sort().map((k) => [k, archivos[k]]));

/**
 * Archivos de salidas/: { ruta relativa → contenido }, ordenado por ruta.
 * Lanza si los tokens no son válidos o no cumplen el contraste.
 */
export function generar(textoTokens, certificadosXml) {
  const { tokens, meta } = preparar(textoTokens);
  return ordenar({
    "android/ArcanosTema.kt": kotlin(tokens, meta),
    ...xml(tokens, meta),
    ...css(tokens, meta),
    ...csharp(tokens, meta),
    ...vscode(tokens, meta),
    ...fuentes(tokens, meta, certificadosXml.replace(/\r\n/g, "\n")),
  });
}

/** Archivos de docs/ (GitHub Pages): la página de muestra y una copia de arcanos.css. */
export function generarPagina(textoTokens) {
  const { tokens, meta } = preparar(textoTokens);
  return ordenar({ "index.html": pagina(tokens, meta), "arcanos.css": css(tokens, meta)["web/arcanos.css"] });
}
