import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { estructura, tieneSelector } from "../fuente/readmes.mjs";

const leer = (n) => readFileSync(new URL(`../${n}`, import.meta.url), "utf8");

test("cada README abre con el selector de idioma", () => {
  assert.ok(tieneSelector(leer("README.md"), "es"));
  assert.ok(tieneSelector(leer("README.en.md"), "en"));
});

test("README.md y README.en.md tienen la misma estructura", () => {
  assert.deepEqual(estructura(leer("README.en.md")), estructura(leer("README.md")));
});

test("la estructura detecta una sección de más", () => {
  const base = "**Español** · [English](README.en.md)\n\n# A\n\n## B\n";
  assert.notDeepEqual(estructura(base + "\n## C\n"), estructura(base));
});

test("la estructura detecta un bloque de código distinto y un enlace distinto", () => {
  const a = "# T\n\n```sh\nnode generar.mjs\n```\n\n[x](uno.md)\n";
  assert.notDeepEqual(estructura(a.replace("generar", "otro")), estructura(a));
  assert.notDeepEqual(estructura(a.replace("uno.md", "dos.md")), estructura(a));
});

test("los # dentro de un bloque de código no cuentan como encabezado", () => {
  assert.deepEqual(estructura("# T\n\n```sh\n# comentario\n```\n").encabezados, [1]);
});

test("una tabla con otra cantidad de filas se detecta", () => {
  assert.notDeepEqual(estructura("| a |\n| b |\n"), estructura("| a |\n"));
});

test("el selector equivocado no cuenta", () => {
  assert.ok(!tieneSelector("[English](README.en.md) · **Español**\n", "es"));
  assert.ok(!tieneSelector("**Español** · [English](README.en.md)\n", "en"));
});

test("solo una línea que es exactamente el selector se quita", () => {
  assert.deepEqual(estructura("**Español** · [English](README.en.md) [a](a.md)\n").enlaces, ["README.en.md", "a.md"]);
  assert.deepEqual(estructura("[b](b.md) **Español** · [English](README.en.md)\n").enlaces, ["b.md", "README.en.md"]);
});

test("los finales de línea de Windows no cambian la estructura", () => {
  const a = "# T\n\n```sh\nnode generar.mjs\n```\n";
  assert.deepEqual(estructura(a.replace(/\n/g, "\r\n")), estructura(a));
});

test("enlaces dentro de un bloque de código, # o | a mitad de línea no cuentan", () => {
  const e = estructura("# T\n\n```md\n[x](x.md)\n```\n\ntexto # no y a | b\n");
  assert.deepEqual(e.enlaces, []);
  assert.deepEqual(e.encabezados, [1]);
  assert.equal(e.filasDeTabla, 0);
});
