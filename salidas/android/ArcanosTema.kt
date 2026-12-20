// Arcanos UI v1 — generado desde tokens.json (sha256 75ca664cba9d), no editar.
@file:Suppress("unused", "MagicNumber")

package io.github.el_ermitanho.arcanos.ui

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

/** Todos los colores de Arcanos UI para un tema. */
@Immutable
class ArcanosPaleta(
    /** Azul noche de la marca. Barra superior, tarjeta destacada, íconos y cartas. En oscuro no se usa como fondo de pantalla: para eso está fondo. */
    val noche: Color,
    /** Durazno de la marca. Solo acento: la acción principal, lo seleccionado, un dato que importa. Nunca párrafos ni bordes de todo. Sobre fondo claro no sirve como texto (usa acento-texto). */
    val durazno: Color,
    /** Fondo de pantalla. Es el 60 % de lo que se ve: neutro y tranquilo. */
    val fondo: Color,
    /** Tarjetas, hojas y diálogos sobre fondo. */
    val superficie: Color,
    /** Campos de texto, filas seleccionadas, zonas hundidas dentro de una tarjeta. */
    val superficieAlta: Color,
    /** Separadores y contorno de tarjetas cuando hace falta. Decorativo: no para controles. */
    val borde: Color,
    /** Contorno de campos, interruptores apagados y casillas (≥3:1). */
    val bordeControl: Color,
    /** Texto principal y títulos. */
    val tinta: Color,
    /** Texto secundario: ayudas, metadatos, «hace 5 min». Nunca para el texto principal. */
    val tintaTenue: Color,
    /** Botón principal (uno por pantalla), interruptor encendido, pestaña activa. */
    val primario: Color,
    /** Texto e íconos sobre primario. */
    val sobrePrimario: Color,
    /** Botón tonal, chip seleccionado, tarjeta informativa. */
    val contenedorPrimario: Color,
    /** Texto sobre contenedor-primario. */
    val sobreContenedorPrimario: Color,
    /** El durazno cuando tiene que ser texto: un enlace, un número destacado, la etiqueta «Gemini». */
    val acentoTexto: Color,
    /** Fondo de un aviso amable o de lo nuevo. Poca superficie. */
    val contenedorAcento: Color,
    /** Texto sobre contenedor-acento. */
    val sobreContenedorAcento: Color,
    /** Errores reales. Nunca durazno para un error. */
    val error: Color,
    /** Fondo de un mensaje de error. */
    val contenedorError: Color,
    /** Texto sobre contenedor-error. */
    val sobreContenedorError: Color,
    /** Confirmaciones y estados correctos (✓ sin avisos, PC en línea). */
    val exito: Color,
)

object ArcanosColores {
    val claro = ArcanosPaleta(
        noche = Color(0xFF1F2A5C),
        durazno = Color(0xFFF4A582),
        fondo = Color(0xFFFBF8F6),
        superficie = Color(0xFFFFFFFF),
        superficieAlta = Color(0xFFF1ECE8),
        borde = Color(0xFFE4DDD8),
        bordeControl = Color(0xFF8A8FA8),
        tinta = Color(0xFF1B2040),
        tintaTenue = Color(0xFF555B7A),
        primario = Color(0xFF1F2A5C),
        sobrePrimario = Color(0xFFFFFFFF),
        contenedorPrimario = Color(0xFFDDE1F5),
        sobreContenedorPrimario = Color(0xFF1F2A5C),
        acentoTexto = Color(0xFFA3471F),
        contenedorAcento = Color(0xFFFDE3D6),
        sobreContenedorAcento = Color(0xFF4A1E0A),
        error = Color(0xFFB3261E),
        contenedorError = Color(0xFFF9DEDC),
        sobreContenedorError = Color(0xFF410E0B),
        exito = Color(0xFF2E6B4F),
    )
    val oscuro = ArcanosPaleta(
        noche = Color(0xFF1F2A5C),
        durazno = Color(0xFFF4A582),
        fondo = Color(0xFF12183A),
        superficie = Color(0xFF1D2656),
        superficieAlta = Color(0xFF222C60),
        borde = Color(0xFF2E3A75),
        bordeControl = Color(0xFF6E78AE),
        tinta = Color(0xFFECE6F2),
        tintaTenue = Color(0xFFA3ABD6),
        primario = Color(0xFFF4A582),
        sobrePrimario = Color(0xFF1F2A5C),
        contenedorPrimario = Color(0xFF2E3B78),
        sobreContenedorPrimario = Color(0xFFFDE3D6),
        acentoTexto = Color(0xFFF4A582),
        contenedorAcento = Color(0xFF5A3424),
        sobreContenedorAcento = Color(0xFFFDE3D6),
        error = Color(0xFFF2B8B5),
        contenedorError = Color(0xFF5C1A16),
        sobreContenedorError = Color(0xFFF9DEDC),
        exito = Color(0xFF8FD3B0),
    )
}

object ArcanosEsquemas {
    val claro: ColorScheme = ArcanosColores.claro.let { p ->
        lightColorScheme(
        primary = p.primario,
        onPrimary = p.sobrePrimario,
        primaryContainer = p.contenedorPrimario,
        onPrimaryContainer = p.sobreContenedorPrimario,
        inversePrimary = p.durazno,
        secondary = p.acentoTexto,
        onSecondary = p.sobrePrimario,
        secondaryContainer = p.contenedorAcento,
        onSecondaryContainer = p.sobreContenedorAcento,
        tertiary = p.exito,
        onTertiary = p.superficie,
        tertiaryContainer = p.contenedorPrimario,
        onTertiaryContainer = p.sobreContenedorPrimario,
        background = p.fondo,
        onBackground = p.tinta,
        surface = p.fondo,
        onSurface = p.tinta,
        surfaceVariant = p.superficieAlta,
        onSurfaceVariant = p.tintaTenue,
        surfaceTint = p.primario,
        inverseSurface = p.tinta,
        inverseOnSurface = p.fondo,
        error = p.error,
        onError = p.superficie,
        errorContainer = p.contenedorError,
        onErrorContainer = p.sobreContenedorError,
        outline = p.bordeControl,
        outlineVariant = p.borde,
        surfaceBright = p.superficie,
        surfaceDim = p.superficieAlta,
        surfaceContainerLowest = p.superficie,
        surfaceContainerLow = p.superficie,
        surfaceContainer = p.superficie,
        surfaceContainerHigh = p.superficieAlta,
        surfaceContainerHighest = p.superficie,
        )
    }
    val oscuro: ColorScheme = ArcanosColores.oscuro.let { p ->
        darkColorScheme(
        primary = p.primario,
        onPrimary = p.sobrePrimario,
        primaryContainer = p.contenedorPrimario,
        onPrimaryContainer = p.sobreContenedorPrimario,
        inversePrimary = p.noche,
        secondary = p.acentoTexto,
        onSecondary = p.sobrePrimario,
        secondaryContainer = p.contenedorAcento,
        onSecondaryContainer = p.sobreContenedorAcento,
        tertiary = p.exito,
        onTertiary = p.superficie,
        tertiaryContainer = p.contenedorPrimario,
        onTertiaryContainer = p.sobreContenedorPrimario,
        background = p.fondo,
        onBackground = p.tinta,
        surface = p.fondo,
        onSurface = p.tinta,
        surfaceVariant = p.superficieAlta,
        onSurfaceVariant = p.tintaTenue,
        surfaceTint = p.primario,
        inverseSurface = p.tinta,
        inverseOnSurface = p.fondo,
        error = p.error,
        onError = p.superficie,
        errorContainer = p.contenedorError,
        onErrorContainer = p.sobreContenedorError,
        outline = p.bordeControl,
        outlineVariant = p.borde,
        surfaceBright = p.superficie,
        surfaceDim = p.superficieAlta,
        surfaceContainerLowest = p.superficie,
        surfaceContainerLow = p.superficie,
        surfaceContainer = p.superficie,
        surfaceContainerHigh = p.superficieAlta,
        surfaceContainerHighest = p.superficie,
        )
    }
}

/** Escala de espacios (dp). */
object ArcanosEspacios {
    /** Entre un título y su ayuda. */
    val Esp1 = 4.dp
    /** Entre elementos de una fila, entre chips. */
    val Esp2 = 8.dp
    /** Entre filas de una lista. */
    val Esp3 = 12.dp
    /** Margen de pantalla y relleno de tarjetas. */
    val Esp4 = 16.dp
    /** Entre secciones. */
    val Esp6 = 24.dp
    /** Antes de un bloque nuevo grande o al final del scroll. */
    val Esp8 = 32.dp
}

/** Radios de las esquinas (dp). */
object ArcanosRadios {
    /** Chips cuadrados, miniaturas. */
    val RadioS = 8.dp
    /** Campos de texto, avisos. */
    val RadioM = 12.dp
    /** Tarjetas y hojas. */
    val RadioL = 16.dp
    /** Las cartas de los Arcanos (280×460) y sus miniaturas proporcionales. */
    val RadioCarta = 20.dp
    /** Botones y chips redondeados (Material 3). */
    val RadioPill = 999.dp
}

/** Medidas sueltas (dp). */
object ArcanosTamanos {
    /** Área mínima tocable de cualquier control. */
    val ToqueMin = 48.dp
    /** Ancho máximo de un párrafo en tableta, web o PC. */
    val AnchoTexto = 600.dp
}

/** Familias de letra. Por defecto, las del sistema; las fuentes de Arcanos se conectan al aplicar el tema. */
@Immutable
class ArcanosFamilias(
    val sans: FontFamily = FontFamily.Default,
    val carta: FontFamily = FontFamily.Serif,
    val mono: FontFamily = FontFamily.Monospace,
)

/** Estilos de texto de Arcanos UI. */
@Immutable
class ArcanosEstilos(familias: ArcanosFamilias = ArcanosFamilias()) {
    /** Un título por pantalla. Compose: headlineSmall. */
    val tituloPantalla = TextStyle(
        fontFamily = familias.sans,
        fontSize = 24.sp,
        lineHeight = 32.sp,
        fontWeight = FontWeight(600),
        letterSpacing = 0.sp,
    )
    /** Encabezado de sección o de tarjeta, en oración (no MAYÚSCULAS). Compose: titleMedium redefinido a 18. */
    val tituloSeccion = TextStyle(
        fontFamily = familias.sans,
        fontSize = 18.sp,
        lineHeight = 24.sp,
        fontWeight = FontWeight(600),
        letterSpacing = 0.sp,
    )
    /** El texto por defecto de toda app. Compose: bodyLarge. Es el estilo de Text() cuando no se dice nada. */
    val cuerpo = TextStyle(
        fontFamily = familias.sans,
        fontSize = 16.sp,
        lineHeight = 24.sp,
        fontWeight = FontWeight(400),
        letterSpacing = 0.sp,
    )
    /** El dato principal de una fila o tarjeta. */
    val cuerpoFuerte = TextStyle(
        fontFamily = familias.sans,
        fontSize = 16.sp,
        lineHeight = 24.sp,
        fontWeight = FontWeight(600),
        letterSpacing = 0.sp,
    )
    /** Ayuda bajo una opción, descripción de tarjeta. Color tinta-tenue. Compose: bodyMedium. */
    val secundario = TextStyle(
        fontFamily = familias.sans,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight(400),
        letterSpacing = 0.sp,
    )
    /** Botones, chips, pestañas. Compose: labelLarge. */
    val etiqueta = TextStyle(
        fontFamily = familias.sans,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight(500),
        letterSpacing = 0.1.sp,
    )
    /** El mínimo. Solo metadatos y leyendas de gráficas; nunca instrucciones. Compose: bodySmall y labelSmall. */
    val nota = TextStyle(
        fontFamily = familias.sans,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        fontWeight = FontWeight(400),
        letterSpacing = 0.2.sp,
    )
    /** La cifra protagonista de un widget o monitor. Con cifras tabulares (tnum) para que no salten. */
    val numeroGrande = TextStyle(
        fontFamily = familias.sans,
        fontSize = 40.sp,
        lineHeight = 44.sp,
        fontWeight = FontWeight(600),
        letterSpacing = 0.sp,
        fontFeatureSettings = "tnum",
    )
    /** Solo en «Acerca de», la pantalla de bienvenida y el catálogo. Nunca en la interfaz de trabajo. */
    val cartaNombre = TextStyle(
        fontFamily = familias.carta,
        fontSize = 28.sp,
        lineHeight = 32.sp,
        fontWeight = FontWeight(700),
        letterSpacing = 0.sp,
    )
    /** El número romano junto al nombre de la carta. */
    val cartaNumero = TextStyle(
        fontFamily = familias.carta,
        fontSize = 16.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight(600),
        letterSpacing = 0.sp,
    )
    /** Comandos, claves enmascaradas, rutas. No para cifras de un monitor (usa numero-grande). */
    val codigo = TextStyle(
        fontFamily = familias.mono,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight(400),
        letterSpacing = 0.sp,
    )
}

fun arcanosTypography(familias: ArcanosFamilias = ArcanosFamilias()): Typography {
    val e = ArcanosEstilos(familias)
    val base = Typography()
    return Typography(
        displayLarge = base.displayLarge.copy(fontFamily = familias.sans),
        displayMedium = base.displayMedium.copy(fontFamily = familias.sans),
        displaySmall = base.displaySmall.copy(fontFamily = familias.sans),
        headlineLarge = base.headlineLarge.copy(fontFamily = familias.sans),
        headlineMedium = base.headlineMedium.copy(fontFamily = familias.sans),
        headlineSmall = e.tituloPantalla,
        titleLarge = base.titleLarge.copy(fontFamily = familias.sans),
        titleMedium = e.tituloSeccion,
        titleSmall = base.titleSmall.copy(fontFamily = familias.sans),
        bodyLarge = e.cuerpo,
        bodyMedium = e.secundario,
        bodySmall = e.nota,
        labelLarge = e.etiqueta,
        labelMedium = base.labelMedium.copy(fontFamily = familias.sans),
        labelSmall = e.nota,
    )
}

val ArcanosFormas = Shapes(
    extraSmall = RoundedCornerShape(ArcanosRadios.RadioS),
    small = RoundedCornerShape(ArcanosRadios.RadioS),
    medium = RoundedCornerShape(ArcanosRadios.RadioL),
    large = RoundedCornerShape(ArcanosRadios.RadioL),
)

val LocalArcanosPaleta = staticCompositionLocalOf { ArcanosColores.claro }
val LocalArcanosEstilos = staticCompositionLocalOf { ArcanosEstilos() }

/** Acceso a lo que Material 3 no tiene: `Arcanos.colores.durazno`, `Arcanos.estilos.numeroGrande`. */
object Arcanos {
    val colores: ArcanosPaleta
        @Composable @ReadOnlyComposable get() = LocalArcanosPaleta.current
    val estilos: ArcanosEstilos
        @Composable @ReadOnlyComposable get() = LocalArcanosEstilos.current
}

/** Tema de Arcanos UI. Sigue el modo claro/oscuro del sistema. `Text()` sin estilo queda en bodyLarge (16). */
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
