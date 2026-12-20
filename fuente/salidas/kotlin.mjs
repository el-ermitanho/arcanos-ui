// Salida para Android con Jetpack Compose y Material 3.

import { aArgb } from "../color.mjs";
import { camel, pascal, encabezado, unaLinea } from "../nombres.mjs";

export const PAQUETE = "io.github.el_ermitanho.arcanos.ui";

// Rol de Material 3 → token. Un texto vale para los dos temas; un objeto da uno por tema.
export const ROLES_M3 = [
  ["primary", "primario"], ["onPrimary", "sobre-primario"],
  ["primaryContainer", "contenedor-primario"], ["onPrimaryContainer", "sobre-contenedor-primario"],
  ["inversePrimary", { claro: "durazno", oscuro: "noche" }],
  ["secondary", "acento-texto"], ["onSecondary", "sobre-primario"],
  ["secondaryContainer", "contenedor-acento"], ["onSecondaryContainer", "sobre-contenedor-acento"],
  ["tertiary", "exito"], ["onTertiary", "superficie"],
  ["tertiaryContainer", "contenedor-primario"], ["onTertiaryContainer", "sobre-contenedor-primario"],
  ["background", "fondo"], ["onBackground", "tinta"],
  ["surface", "fondo"], ["onSurface", "tinta"],
  ["surfaceVariant", "superficie-alta"], ["onSurfaceVariant", "tinta-tenue"],
  ["surfaceTint", "primario"],
  ["inverseSurface", "tinta"], ["inverseOnSurface", "fondo"],
  ["error", "error"], ["onError", "superficie"],
  ["errorContainer", "contenedor-error"], ["onErrorContainer", "sobre-contenedor-error"],
  ["outline", "borde-control"], ["outlineVariant", "borde"],
  ["surfaceBright", "superficie"], ["surfaceDim", "superficie-alta"],
  ["surfaceContainerLowest", "superficie"], ["surfaceContainerLow", "superficie"],
  ["surfaceContainer", "superficie"], ["surfaceContainerHigh", "superficie-alta"],
  ["surfaceContainerHighest", "superficie"],
];

// Estilo de Material 3 → estilo de Arcanos UI. Los demás toman la familia sans.
export const TIPOGRAFIA_M3 = {
  headlineSmall: "titulo-pantalla", titleMedium: "titulo-seccion",
  bodyLarge: "cuerpo", bodyMedium: "secundario", bodySmall: "nota",
  labelLarge: "etiqueta", labelSmall: "nota",
};
const ESTILOS_M3 = [
  "displayLarge", "displayMedium", "displaySmall", "headlineLarge", "headlineMedium", "headlineSmall",
  "titleLarge", "titleMedium", "titleSmall", "bodyLarge", "bodyMedium", "bodySmall",
  "labelLarge", "labelMedium", "labelSmall",
];

// Forma de Material 3 → radio. extraLarge queda en el valor de Material (28 dp).
export const FORMAS_M3 = { extraSmall: "radio-s", small: "radio-s", medium: "radio-l", large: "radio-l" };

const kdoc = (texto, sangria) =>
  (texto ? `${sangria}/** ${unaLinea(texto).replace(/\*\//g, "* /").replace(/\/\*/g, "/ *")} */\n` : "");

function exigir(nombres, usados, que) {
  for (const n of usados) if (!nombres.has(n)) throw new Error(`La salida Kotlin necesita el ${que} «${n}», que no está en tokens.json`);
}

function paleta(t) {
  const campos = t.colores.map((c) => `${kdoc(c.uso, "    ")}    val ${camel(c.nombre)}: Color,`).join("\n");
  const instancia = (clave) =>
    t.colores.map((c) => `        ${camel(c.nombre)} = Color(0x${aArgb(c[clave])}),`).join("\n");
  return `/** Todos los colores de Arcanos UI para un tema. */
@Immutable
class ArcanosPaleta(
${campos}
)

object ArcanosColores {
    val claro = ArcanosPaleta(
${instancia("claro")}
    )
    val oscuro = ArcanosPaleta(
${instancia("oscuro")}
    )
}`;
}

function esquemas() {
  const una = (clave) => ROLES_M3.map(([rol, token]) => {
    const nombre = typeof token === "string" ? token : token[clave];
    return `        ${rol} = p.${camel(nombre)},`;
  }).join("\n");
  return `object ArcanosEsquemas {
    val claro: ColorScheme = ArcanosColores.claro.let { p ->
        lightColorScheme(
${una("claro")}
        )
    }
    val oscuro: ColorScheme = ArcanosColores.oscuro.let { p ->
        darkColorScheme(
${una("oscuro")}
        )
    }
}`;
}

function medidas(objeto, doc, lista) {
  const filas = lista.map((m) => `${kdoc(m.uso, "    ")}    val ${pascal(m.nombre)} = ${m.valor}.dp`).join("\n");
  return `/** ${doc} */\nobject ${objeto} {\n${filas}\n}`;
}

function estilos(t) {
  const familia = { sans: "familias.sans", carta: "familias.carta", mono: "familias.mono" };
  const filas = t.estilos.map((e) => `${kdoc(e.uso, "    ")}    val ${camel(e.nombre)} = TextStyle(
        fontFamily = ${familia[e.familia] ?? "familias.sans"},
        fontSize = ${e.tamano}.sp,
        lineHeight = ${e.linea}.sp,
        fontWeight = FontWeight(${e.peso}),
        letterSpacing = ${e.espaciado}.sp,${e.nombre === "numero-grande" ? '\n        fontFeatureSettings = "tnum",' : ""}
    )`).join("\n");
  return `/** Familias de letra. Por defecto, las del sistema; las fuentes de Arcanos se conectan al aplicar el tema. */
@Immutable
class ArcanosFamilias(
    val sans: FontFamily = FontFamily.Default,
    val carta: FontFamily = FontFamily.Serif,
    val mono: FontFamily = FontFamily.Monospace,
)

/** Estilos de texto de Arcanos UI. */
@Immutable
class ArcanosEstilos(familias: ArcanosFamilias = ArcanosFamilias()) {
${filas}
}

fun arcanosTypography(familias: ArcanosFamilias = ArcanosFamilias()): Typography {
    val e = ArcanosEstilos(familias)
    val base = Typography()
    return Typography(
${ESTILOS_M3.map((s) => `        ${s} = ${TIPOGRAFIA_M3[s] ? `e.${camel(TIPOGRAFIA_M3[s])}` : `base.${s}.copy(fontFamily = familias.sans)`},`).join("\n")}
    )
}`;
}

function formas() {
  const filas = Object.entries(FORMAS_M3).map(([f, r]) => `    ${f} = RoundedCornerShape(ArcanosRadios.${pascal(r)}),`).join("\n");
  return `val ArcanosFormas = Shapes(\n${filas}\n)`;
}

export function kotlin(t, meta) {
  exigir(new Set(t.colores.map((c) => c.nombre)),
    ROLES_M3.flatMap(([, v]) => (typeof v === "string" ? [v] : [v.claro, v.oscuro])), "color");
  exigir(new Set(t.estilos.map((e) => e.nombre)), Object.values(TIPOGRAFIA_M3), "estilo");
  exigir(new Set(t.radios.map((r) => r.nombre)), Object.values(FORMAS_M3), "radio");

  return `// ${encabezado(meta)}
@file:Suppress("unused", "MagicNumber")

package ${PAQUETE}

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

${paleta(t)}

${esquemas()}

${medidas("ArcanosEspacios", "Escala de espacios (dp).", t.espacios)}

${medidas("ArcanosRadios", "Radios de las esquinas (dp).", t.radios)}

${medidas("ArcanosTamanos", "Medidas sueltas (dp).", t.tamanos)}

${estilos(t)}

${formas()}

val LocalArcanosPaleta = staticCompositionLocalOf { ArcanosColores.claro }
val LocalArcanosEstilos = staticCompositionLocalOf { ArcanosEstilos() }

/** Acceso a lo que Material 3 no tiene: \`Arcanos.colores.durazno\`, \`Arcanos.estilos.numeroGrande\`. */
object Arcanos {
    val colores: ArcanosPaleta
        @Composable @ReadOnlyComposable get() = LocalArcanosPaleta.current
    val estilos: ArcanosEstilos
        @Composable @ReadOnlyComposable get() = LocalArcanosEstilos.current
}

/** Tema de Arcanos UI. Sigue el modo claro/oscuro del sistema. \`Text()\` sin estilo queda en bodyLarge (16). */
@Composable
fun ArcanosTema(
    oscuro: Boolean = isSystemInDarkTheme(),
    familias: ArcanosFamilias = ArcanosFamilias(),
    contenido: @Composable () -> Unit,
) {
    val estilos = remember(familias) { ArcanosEstilos(familias) }
    val tipografia = remember(familias) { arcanosTypography(familias) }
    CompositionLocalProvider(
        LocalArcanosPaleta provides if (oscuro) ArcanosColores.oscuro else ArcanosColores.claro,
        LocalArcanosEstilos provides estilos,
    ) {
        MaterialTheme(
            colorScheme = if (oscuro) ArcanosEsquemas.oscuro else ArcanosEsquemas.claro,
            typography = tipografia,
            shapes = ArcanosFormas,
            content = contenido,
        )
    }
}
`;
}
