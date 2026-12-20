# arcanos-ui — instrucciones para Claude Code

- `tokens.json` es la única fuente. Nunca edites `salidas/` ni `docs/` a mano: corre `node generar.mjs`.
- Cada cambio de `tokens.json` va con `salidas/` y `docs/` regenerados y una línea en `CHANGELOG.md`, en el mismo commit.
- `README.md` (español) y `README.en.md` (inglés) se cambian juntos; la prueba de sincronía falla si no.
- El generador no usa red ni dependencias npm. No agregues ninguna.
- Las apps consumen `salidas/android` desde el submódulo (ver `plantilla-app/INTEGRAR.md`): renombrar algo ahí rompe sus builds; anótalo en CHANGELOG como cambio incompatible.
- La salida C# debe compilar con C# 5 (las apps de Windows la cargan con `Add-Type` de PowerShell 5.1).
- TDD y modo-ub en `fuente/`. Pruebas: `node --test pruebas/*.test.mjs`.
- Idioma de código, comentarios y commits: español. Commits como `el-ermitanho`.
- No fusionar PR: lo hace el usuario.
