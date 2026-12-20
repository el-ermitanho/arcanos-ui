// Fuentes de Arcanos UI en Android, descargadas con Google Fonts (Play Services).
// Si la descarga no está disponible, Compose usa la letra del sistema.

import { encabezado } from "../nombres.mjs";
import { PAQUETE } from "./kotlin.mjs";

export const NOMBRE_CERTIFICADOS = "arcanos_fuentes_certs";

/** Primer nombre de una pila CSS: `"Cormorant Garamond", Georgia, serif` → `Cormorant Garamond`. */
export function primeraFamilia(pila) {
  return pila.split(",")[0].trim().replace(/^"(.*)"$/, "$1");
}

/** Pesos que usan los estilos de cada familia, ordenados y sin repetir. */
export function pesosPorFamilia(t) {
  const pesos = new Map();
  for (const e of t.estilos) {
    if (!pesos.has(e.familia)) pesos.set(e.familia, new Set());
    pesos.get(e.familia).add(e.peso);
  }
  return Object.fromEntries([...pesos].map(([f, s]) => [f, [...s].sort((a, b) => a - b)]));
}

const CAMPOS = ["sans", "carta", "mono"];

/** Texto seguro dentro de una cadena Kotlin "…": sin plantillas ${} ni comillas sueltas. */
const cadenaKotlin = (s) => s.replace(/[\\"$]/g, (c) => `\\${c}`);

export function fuentes(t, meta, certificadosXml) {
  const pesos = pesosPorFamilia(t);
  const faltan = CAMPOS.filter((c) => !t.familias[c] || !pesos[c]);
  if (faltan.length) throw new Error(`La salida de fuentes necesita estilos de las familias: ${faltan.join(", ")}`);
  const filas = CAMPOS.map((c) =>
    `        ${c} = familia("${cadenaKotlin(primeraFamilia(t.familias[c]))}", ${pesos[c].join(", ")}),`).join("\n");

  const kt = `// ${encabezado(meta)}
package ${PAQUETE}

import androidx.annotation.ArrayRes
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.googlefonts.Font
import androidx.compose.ui.text.googlefonts.GoogleFont

/**
 * Familias de Arcanos UI descargadas con Google Fonts.
 * Necesita la dependencia androidx.compose.ui:ui-text-google-fonts y el recurso
 * R.array.${NOMBRE_CERTIFICADOS} (viene en salidas/android/res).
 *
 *     ArcanosTema(familias = arcanosFamiliasGoogle(R.array.${NOMBRE_CERTIFICADOS})) { … }
 */
fun arcanosFamiliasGoogle(@ArrayRes certificados: Int): ArcanosFamilias {
    val proveedor = GoogleFont.Provider(
        providerAuthority = "com.google.android.gms.fonts",
        providerPackage = "com.google.android.gms",
        certificates = certificados,
    )
    fun familia(nombre: String, vararg pesos: Int) =
        FontFamily(pesos.map { Font(googleFont = GoogleFont(nombre), fontProvider = proveedor, weight = FontWeight(it)) })
    return ArcanosFamilias(
${filas}
    )
}
`;
  if (!certificadosXml.includes(`name="${NOMBRE_CERTIFICADOS}"`)) {
    throw new Error(`El recurso de certificados debe definir el arreglo ${NOMBRE_CERTIFICADOS}`);
  }
  return {
    "android/ArcanosFuentes.kt": kt,
    [`android/res/values-v23/${NOMBRE_CERTIFICADOS}.xml`]: certificadosXml,
  };
}
