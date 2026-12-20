// Arcanos UI v1 — generado desde tokens.json (sha256 75ca664cba9d), no editar.
package io.github.el_ermitanho.arcanos.ui

import androidx.annotation.ArrayRes
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.googlefonts.Font
import androidx.compose.ui.text.googlefonts.GoogleFont

/**
 * Familias de Arcanos UI descargadas con Google Fonts.
 * Necesita la dependencia androidx.compose.ui:ui-text-google-fonts y el recurso
 * R.array.arcanos_fuentes_certs (viene en salidas/android/res).
 *
 *     ArcanosTema(familias = arcanosFamiliasGoogle(R.array.arcanos_fuentes_certs)) { … }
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
        sans = familia("Inter", 400, 500, 600),
        carta = familia("Cormorant Garamond", 600, 700),
        mono = familia("JetBrains Mono", 400),
    )
}
