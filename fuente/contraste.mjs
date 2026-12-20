// Reglas de contraste de Arcanos UI v1 (README del sistema de diseño, sección Color).

import { contraste } from "./color.mjs";

const par = (texto, fondo, minimo) => ({ texto, fondo, minimo });

export const REGLAS = [
  // Texto principal: 7:1
  par("tinta", "fondo", 7), par("tinta", "superficie", 7),
  // Texto secundario y texto sobre contenedores: 4,5:1
  par("tinta", "superficie-alta", 4.5),
  par("tinta-tenue", "fondo", 4.5), par("tinta-tenue", "superficie", 4.5), par("tinta-tenue", "superficie-alta", 4.5),
  par("acento-texto", "fondo", 4.5), par("acento-texto", "superficie", 4.5),
  par("sobre-primario", "primario", 4.5),
  // Pares que arma el esquema de Material 3 (ROLES_M3 en salidas/kotlin.mjs)
  par("sobre-primario", "acento-texto", 4.5), par("superficie", "exito", 4.5),
  par("superficie", "error", 4.5), par("fondo", "tinta", 4.5),
  par("sobre-contenedor-primario", "contenedor-primario", 4.5),
  par("sobre-contenedor-acento", "contenedor-acento", 4.5),
  par("sobre-contenedor-error", "contenedor-error", 4.5),
  par("error", "fondo", 4.5), par("error", "superficie", 4.5),
  par("exito", "fondo", 4.5), par("exito", "superficie", 4.5),
  // Controles, íconos y bordes que hay que ver: 3:1
  par("borde-control", "fondo", 3), par("borde-control", "superficie", 3),
  par("primario", "fondo", 3), par("primario", "superficie", 3),
];

const TEMAS = [["claro", "claro"], ["oscuro", "oscuro"]];

/** Devuelve la lista de fallas (vacía si todo cumple). */
export function revisarContraste(tokens, reglas = REGLAS) {
  const por = new Map(tokens.colores.map((c) => [c.nombre, c]));
  const buscar = (n) => {
    if (!por.has(n)) throw new Error(`Regla de contraste con un color que no existe: ${n}`);
    return por.get(n);
  };
  const fallas = [];
  for (const r of reglas) {
    const texto = buscar(r.texto), fondo = buscar(r.fondo);
    for (const [clave, etiqueta] of TEMAS) {
      const valor = contraste(texto[clave], fondo[clave]);
      if (valor < r.minimo) fallas.push(`${r.texto} sobre ${r.fondo} (${etiqueta}): ${valor.toFixed(2)} < ${r.minimo}`);
    }
  }
  return fallas;
}
