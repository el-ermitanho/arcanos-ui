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
                             ├─► salidas/vscode/paleta-arcanos.json
                             └─► docs/                         (página de GitHub Pages)
```

- `tokens.json` is the only source. Each token has a name (`fondo`), one value per theme (light and dark) and a note on what it is for.
- `generar.mjs` validates the file, checks the contrast of text and background pairs, and writes the outputs. If a contrast fails, it writes nothing.
- The outputs are committed for anyone who doesn't build, and start with the version and hash of `tokens.json`.

## Usage

Requires Node 20 or newer. No dependencies, no network.

```sh
node generar.mjs                     # escribe salidas/ y docs/
node generar.mjs --revisar           # falla si salidas/ o docs/ no están al día (CI)
node generar.mjs --tokens <ruta> --salida <carpeta> --pagina <carpeta>
node --test pruebas/*.test.mjs       # pruebas
```

## Outputs

| File | For | Contents |
|---|---|---|
| `android/ArcanosTema.kt` | Compose apps | `ArcanosTema { }`, light and dark Material 3 schemes, typography, shapes, spacing and `Arcanos.colores` |
| `android/ArcanosFuentes.kt` and `res/values-v23/arcanos_fuentes_certs.xml` | Compose apps | Inter, Cormorant Garamond and JetBrains Mono through Google Fonts |
| `android/res/values*/arcanos_*.xml` | Widgets and classic views | Colors (`values` and `values-night`), spacing, radii and text sizes |
| `web/arcanos.css` | Catalog and pages | CSS variables for light and dark, and `.arc-<style>` classes |
| `windows/ArcanosColores.cs` | WinForms (C# 5) | Colors per theme, sizes in px and styles in points with Segoe UI Variable |
| `vscode/paleta-arcanos.json` | Arcanos Theme | The `paletas.json` fields that come from the tokens |

## In a Compose app

The app includes this repo as a git submodule at `tema/arcanos-ui` and adds `salidas/android` to its sources; the steps are in [plantilla-app/INTEGRAR.md](plantilla-app/INTEGRAR.md). When `tokens.json` changes, Dependabot opens a PR in the app.

```kotlin
setContent {
    ArcanosTema(familias = arcanosFamiliasGoogle(R.array.arcanos_fuentes_certs)) {
        Text("Hola")                                   // bodyLarge, 16
        Text("72 %", style = Arcanos.estilos.numeroGrande)
    }
}
```

`plantilla-app/` also includes `revisar-tema.sh` (fails on hand-written colors or text sizes), the Dependabot entry and the `CLAUDE.md` snippet for each app.

## Page

`docs/` is the GitHub Pages site (`el-ermitanho.github.io/arcanos-ui/`): it shows colors, type, spacing and radii with the same `arcanos.css`, in Spanish or English. `generar.mjs` builds it; it is not edited by hand.

## Changing a token

1. Edit `tokens.json`.
2. Run `node generar.mjs` and the tests.
3. Commit the changes to `tokens.json`, `salidas/` and `docs/` together, and note the change in `CHANGELOG.md`.

## Tests

- Reading and validating `tokens.json`, WCAG contrast and every output.
- Determinism: the same `tokens.json` gives the same bytes.
- `salidas/` and `docs/` up to date with `tokens.json`.
- `revisar-tema.sh` on sample apps.
- This README and `README.md` with the same structure.
- In CI, also: the theme and fonts compile in a minimal Android project integrated the same way as an app, and the C# compiles as C# 5.

## Languages

This README exists in Spanish (`README.md`) and English (`README.en.md`). A change to one goes with the same change to the other; a test compares headings, code blocks and links. Token names are not translated.

## License

MIT. The fonts the theme names (Inter, Cormorant Garamond, JetBrains Mono) are OFL-licensed and are not included in this repo. `fuente/recursos/fuentes_certs.xml` is a modified copy of an Android resource (Apache 2.0) and keeps its notice.
