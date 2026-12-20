// Insumo para Arcanos Theme: los campos de paletas.json que salen de los tokens.

import { encabezado } from "../nombres.mjs";

// Campo de paletas.json → token. Un objeto da uno por tema.
export const CAMPOS_VSCODE = {
  fondo: "fondo", panel: "superficie", resalte: "superficie-alta", borde: "borde",
  texto: "tinta", tenue: "tinta-tenue",
  acento: { claro: "acento-texto", oscuro: "durazno" },
  acentoTexto: { claro: "sobre-primario", oscuro: "noche" },
  error: "error", exito: "exito",
};

export function vscode(t, meta) {
  const por = new Map(t.colores.map((c) => [c.nombre, c]));
  const tema = (clave) => Object.fromEntries(Object.entries(CAMPOS_VSCODE).map(([campo, token]) => {
    const nombre = typeof token === "string" ? token : token[clave];
    if (!por.has(nombre)) throw new Error(`La salida de VS Code necesita el color «${nombre}»`);
    return [campo, por.get(nombre)[clave]];
  }));
  const datos = {
    _comentario: encabezado(meta),
    version: meta.version,
    fuenteEditor: "JetBrains Mono",
    claro: tema("claro"),
    oscuro: tema("oscuro"),
  };
  return { "vscode/paleta-arcanos.json": JSON.stringify(datos, null, 2) + "\n" };
}
