**Español** · [English](README.en.md)

# Arcanos UI

Una sola fuente de colores, letras y medidas para todas las apps de los Arcanos, y un generador que la convierte en el tema de cada plataforma: Android (Compose y widgets), web, Windows y Arcanos Theme.

El diseño y sus reglas (cuándo usar cada color, la escala de texto, la anatomía de una pantalla) están en el sistema de diseño **Arcanos UI v1**. Este repo es la parte que se compila.

## Cómo funciona

```
tokens.json ──► generar.mjs ──► salidas/android/ArcanosTema.kt
                             ├─► salidas/android/res/…        (colores y medidas en XML)
                             ├─► salidas/web/arcanos.css
                             ├─► salidas/windows/ArcanosColores.cs
                             └─► salidas/vscode/paleta-arcanos.json
```

- `tokens.json` es la única fuente. Cada token tiene un nombre (`fondo`), un valor por tema (claro y oscuro) y una nota de para qué sirve.
- `generar.mjs` valida el archivo, revisa el contraste de los pares de texto y fondo, y escribe las salidas. Si un contraste no cumple, no escribe nada.
- Las salidas se guardan en el repo para quien no compile, y empiezan con la versión y el hash de `tokens.json`.

## Uso

Necesita Node 20 o más nuevo. No tiene dependencias ni usa la red.

```sh
node generar.mjs                     # escribe salidas/
node generar.mjs --revisar           # falla si salidas/ no está al día (CI)
node generar.mjs --tokens <ruta> --salida <carpeta>
node --test pruebas/*.test.mjs       # pruebas
```

## Salidas

| Archivo | Para | Contenido |
|---|---|---|
| `android/ArcanosTema.kt` | Apps Compose | `ArcanosTema { }`, esquemas de Material 3 claro y oscuro, tipografía, formas, espacios y `Arcanos.colores` |
| `android/res/values*/arcanos_*.xml` | Widgets y vistas clásicas | Colores (`values` y `values-night`), espacios, radios y tamaños de texto |
| `web/arcanos.css` | Catálogo y páginas | Variables CSS con claro y oscuro, y clases `.arc-<estilo>` |
| `windows/ArcanosColores.cs` | WinForms (C# 5) | Colores por tema, medidas en px y estilos en puntos con Segoe UI Variable |
| `vscode/paleta-arcanos.json` | Arcanos Theme | Los campos de `paletas.json` que salen de los tokens |

## En una app Compose

```kotlin
setContent {
    ArcanosTema {
        Text("Hola")                                   // bodyLarge, 16
        Text("72 %", style = Arcanos.estilos.numeroGrande)
    }
}
```

La integración por submódulo de git y la tarea de Gradle que regenera el tema al compilar llegan en la siguiente versión.

## Cambiar un token

1. Edita `tokens.json`.
2. Corre `node generar.mjs` y las pruebas.
3. Sube los cambios de `tokens.json` y `salidas/` en el mismo commit, y anota el cambio en `CHANGELOG.md`.

## Pruebas

- Lectura y validación de `tokens.json`, contraste WCAG y cada salida.
- Determinismo: el mismo `tokens.json` da los mismos bytes.
- `salidas/` al día con `tokens.json`.
- Este README y `README.en.md` con la misma estructura.
- En el CI, además: el Kotlin compila en un proyecto Android mínimo y el C# compila con C# 5.

## Idiomas

Este README existe en español (`README.md`) y en inglés (`README.en.md`). Un cambio en uno va con el mismo cambio en el otro; una prueba compara encabezados, bloques de código y enlaces. Los nombres de los tokens no se traducen.

## Licencia

MIT. Las fuentes que nombra el tema (Inter, Cormorant Garamond, JetBrains Mono) tienen licencia OFL y no vienen en este repo.
