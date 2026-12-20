# Cambios

## 1.1.0 — 19 dic 2026

- Fuentes en Android: `ArcanosFuentes.kt` (`arcanosFamiliasGoogle`) con Inter, Cormorant Garamond y JetBrains Mono por Google Fonts, y el recurso de certificados `arcanos_fuentes_certs`.
- `plantilla-app/`: guía de integración por submódulo (`INTEGRAR.md`), `revisar-tema.sh`, entrada de Dependabot `gitsubmodule` y fragmento de `CLAUDE.md`.
- Página de GitHub Pages en `docs/`, generada desde los tokens, en español e inglés.
- Las apps incluyen `salidas/android` como fuentes: no necesitan Node para compilar. El proyecto Android del CI se integra igual que una app.
- Seguridad (auditoría del 19 dic): `tokens.json` ahora valida las notas de uso (una línea, sin caracteres de control, máx. 400), las pilas de fuentes (hasta 8 nombres, lista blanca), las claves de familia, el peso (entero 1–1000) y las longitudes (máx. 4096px). Cada salida además escapa su texto (C#, KDoc, cadena Kotlin, comentarios XML). El recurso de fuentes confía solo en el certificado de producción de Play Services. `revisar-tema.sh` filtra por ruta y distingue errores de lectura. El CI hace checkout sin credenciales persistentes.
- Verificación independiente: longitudes enteras (salvo `letterSpacing`, hasta dos decimales), nombres reservados (palabras clave de Kotlin, `claro`, `oscuro`) y choques al convertir nombres, sin caracteres Unicode invisibles en las notas, mensajes de error sin caracteres de control (no inyectan comandos en el log del CI), y `revisar-tema.sh` con `grep -a` y detección de `Color( … 0x…`.

## 1.0.0 — 19 dic 2026

- `tokens.json` de Arcanos UI v1: 20 colores con tema claro y oscuro, 11 estilos de texto (interfaz, identidad y código), 6 espacios, 5 radios y 2 tamaños.
- `generar.mjs`: valida los tokens, revisa 24 pares de contraste en los dos temas y escribe 7 archivos: tema de Compose, colores y medidas en XML, CSS, C# 5 y la paleta de Arcanos Theme.
- README en español e inglés con selector y prueba de sincronía.
- CI: pruebas, `salidas/` al día, compilación del Kotlin en un proyecto Android mínimo y del C# con C# 5.
