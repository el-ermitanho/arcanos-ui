[Español](README.md) · **English**

# Arcanos UI

A single source of colors, type and sizes for every Arcanos app, and a generator that turns it into each platform's theme: Android (Compose and widgets), web, Windows and Arcanos Theme.

The design and its rules (when to use each color, the type scale, the anatomy of a screen) live in the **Arcanos UI v1** design system. This repo is the part that gets compiled.

## How it works

```
tokens.json ──► generar.mjs ──► salidas/android/ArcanosTema.kt
                             ├─► salidas/android/res/…        (colores y medidas en XML)
                             ├─► salidas/web/arcanos.css
                             ├─► salidas/windows/ArcanosColores.cs
                             └─► salidas/vscode/paleta-arcanos.json
```

- `tokens.json` is the only source. Each token has a name (`fondo`), one value per theme (light and dark) and a note on what it is for.
- `generar.mjs` validates the file, checks the contrast of text and background pairs, and writes the outputs. If a contrast fails, it writes nothing.
- The outputs are committed for anyone who doesn't build, and start with the version and hash of `tokens.json`.

## Usage

Requires Node 20 or newer. No dependencies, no network.

```sh
node generar.mjs                     # escribe salidas/
node generar.mjs --revisar           # falla si salidas/ no está al día (CI)
node generar.mjs --tokens <ruta> --salida <carpeta>
node --test pruebas/*.test.mjs       # pruebas
```

## Outputs

| File | For | Contents |
|---|---|---|
| `android/ArcanosTema.kt` | Compose apps | `ArcanosTema { }`, light and dark Material 3 schemes, typography, shapes, spacing and `Arcanos.colores` |
| `android/res/values*/arcanos_*.xml` | Widgets and classic views | Colors (`values` and `values-night`), spacing, radii and text sizes |
| `web/arcanos.css` | Catalog and pages | CSS variables for light and dark, and `.arc-<style>` classes |
| `windows/ArcanosColores.cs` | WinForms (C# 5) | Colors per theme, sizes in px and styles in points with Segoe UI Variable |
| `vscode/paleta-arcanos.json` | Arcanos Theme | The `paletas.json` fields that come from the tokens |

## In a Compose app

```kotlin
setContent {
    ArcanosTema {
        Text("Hola")                                   // bodyLarge, 16
        Text("72 %", style = Arcanos.estilos.numeroGrande)
    }
}
```

Integration through a git submodule, and the Gradle task that regenerates the theme on build, come in the next version.

## Changing a token

1. Edit `tokens.json`.
2. Run `node generar.mjs` and the tests.
3. Commit the changes to `tokens.json` and `salidas/` together, and note the change in `CHANGELOG.md`.

## Tests

- Reading and validating `tokens.json`, WCAG contrast and every output.
- Determinism: the same `tokens.json` gives the same bytes.
- `salidas/` up to date with `tokens.json`.
- This README and `README.md` with the same structure.
- In CI, also: the Kotlin compiles in a minimal Android project and the C# compiles as C# 5.

## Languages

This README exists in Spanish (`README.md`) and English (`README.en.md`). A change to one goes with the same change to the other; a test compares headings, code blocks and links. Token names are not translated.

## License

MIT. The fonts the theme names (Inter, Cormorant Garamond, JetBrains Mono) are OFL-licensed and are not included in this repo.
