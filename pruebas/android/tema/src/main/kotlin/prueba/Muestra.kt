package prueba

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import io.github.el_ermitanho.arcanos.ui.Arcanos
import io.github.el_ermitanho.arcanos.ui.ArcanosEspacios
import io.github.el_ermitanho.arcanos.ui.ArcanosTema

/** Uso típico del tema: si esto compila, la API que documenta el README existe. */
@Composable
fun Muestra() {
    ArcanosTema {
        Card(Modifier.padding(ArcanosEspacios.Esp4)) {
            Text("72 %", style = Arcanos.estilos.numeroGrande, color = Arcanos.colores.acentoTexto)
            Text("CPU", style = MaterialTheme.typography.bodySmall)
        }
    }
}
