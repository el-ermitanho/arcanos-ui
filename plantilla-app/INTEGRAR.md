# Integrar Arcanos UI en una app Android

Pasos para una app Compose de los Arcanos (AGP 9, Kotlin 2.4). Al terminar, el tema sale del submódulo y se actualiza con un PR de Dependabot.

## 1. Submódulo

```sh
git submodule add https://github.com/el-ermitanho/arcanos-ui tema/arcanos-ui
git commit -m "Tema: agregar Arcanos UI como submódulo"
```

El submódulo queda fijado a un commit. Para traerlo en otro clon: `git submodule update --init`.

## 2. `app/build.gradle.kts`

Las salidas ya vienen generadas y revisadas en el repo de Arcanos UI, así que la app solo las incluye como fuentes; no hace falta Node para compilar.

```kotlin
// Arcanos UI: tema y recursos desde el submódulo
val arcanosUi = rootProject.file("tema/arcanos-ui/salidas/android")
androidComponents {
    onVariants { variante ->
        variante.sources.kotlin?.addStaticSourceDirectory(arcanosUi.path)
        variante.sources.res?.addStaticSourceDirectory(arcanosUi.resolve("res").path)
    }
}
```

Y en `dependencies`:

```kotlin
implementation("androidx.compose.ui:ui-text-google-fonts")   // versión del BOM de Compose
```

(Con catálogo de versiones: `androidx-compose-ui-text-google-fonts = { group = "androidx.compose.ui", name = "ui-text-google-fonts" }`.)

## 3. Usar el tema

```kotlin
import io.github.el_ermitanho.arcanos.ui.ArcanosTema
import io.github.el_ermitanho.arcanos.ui.arcanosFamiliasGoogle

private val familias by lazy { arcanosFamiliasGoogle(R.array.arcanos_fuentes_certs) }

setContent {
    ArcanosTema(familias = familias) {
        // pantallas
    }
}
```

- Borra el `Tema.kt` propio de la app y cambia sus usos por `ArcanosTema`.
- Lo que Material 3 no tiene: `Arcanos.colores.durazno`, `Arcanos.colores.exito`, `Arcanos.estilos.numeroGrande`, `ArcanosEspacios.Esp4`.
- Si el celular no tiene Play Services, las fuentes caen a las del sistema sin romper nada.

## 4. CI

En el paso de checkout del workflow:

```yaml
- uses: actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09 # v5
  with:
    submodules: true
    persist-credentials: false
```

Y un paso que revise el tema:

```yaml
- name: Tema de Arcanos UI
  run: bash tema/arcanos-ui/plantilla-app/revisar-tema.sh
```

## 5. Dependabot y Claude Code

- Copia `plantilla-app/dependabot.yml` (o agrega su entrada `gitsubmodule`) a `.github/dependabot.yml`.
- Agrega el contenido de `plantilla-app/CLAUDE.md` al `CLAUDE.md` de la app.

Al revisar un PR de Dependabot del submódulo, abre el enlace a los commits de Arcanos UI: el diff del PR solo muestra el SHA, no el código que cambia en `salidas/`.

Desde ahí, un cambio en `tokens.json` llega así: PR de Dependabot «Tema: bump tema/arcanos-ui» → el CI compila → se fusiona → sale por OTA.
