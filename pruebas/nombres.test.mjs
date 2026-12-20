import { test } from "node:test";
import assert from "node:assert/strict";
import { pascal, camel, snake, encabezado, unaLinea } from "../fuente/nombres.mjs";

test("convierte kebab-case a cada lenguaje", () => {
  assert.equal(pascal("sobre-contenedor-primario"), "SobreContenedorPrimario");
  assert.equal(camel("sobre-contenedor-primario"), "sobreContenedorPrimario");
  assert.equal(snake("sobre-contenedor-primario"), "sobre_contenedor_primario");
  assert.equal(pascal("esp-1"), "Esp1");
  assert.equal(camel("fondo"), "fondo");
});

test("el encabezado lleva versión y los primeros 12 caracteres del hash", () => {
  assert.equal(encabezado({ version: 3, hash: "abcdef0123456789ffff" }),
    "Arcanos UI v3 — generado desde tokens.json (sha256 abcdef012345), no editar.");
});

test("unaLinea colapsa saltos de línea, tabuladores y U+2028 en un espacio", () => {
  assert.equal(unaLinea("  a\n\tb\r\n\u2028c  "), "a b c");
  assert.equal(unaLinea(""), "");
});
