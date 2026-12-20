import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { leerTokens } from "../fuente/tokens.mjs";
import { pagina } from "../fuente/pagina.mjs";

const tokens = () => leerTokens(JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8")));
const META = { version: 1, hash: "a".repeat(64) };
const p = pagina(tokens(), META);

test("es un HTML completo con encabezado, título y el arcanos.css local", () => {
  assert.match(p, /^<!DOCTYPE html>\n<!-- Arcanos UI v1 — generado desde tokens\.json \(sha256 aaaaaaaaaaaa\), no editar\. -->/);
  assert.match(p, /<title>Arcanos UI<\/title>/);
  assert.match(p, /<link rel="stylesheet" href="arcanos\.css">/);
});

test("muestra cada color con sus dos valores y cada estilo con su clase", () => {
  for (const c of tokens().colores) {
    assert.ok(p.includes(`<code>--${c.nombre}</code>`), c.nombre);
    assert.ok(p.includes(`<span style="background:${c.claro}"></span><span style="background:${c.oscuro}"></span>`), c.nombre);
  }
  for (const e of tokens().estilos) assert.ok(p.includes(`<div class="arc-${e.nombre}">`), e.nombre);
  assert.match(p, /<div class="arc-numero-grande">72 %<\/div>/);
  assert.match(p, /<div class="arc-codigo">node generar\.mjs<\/div>/);
  assert.match(p, /<div class="arc-carta-numero">II<\/div>/);
  assert.match(p, /<div class="arc-carta-nombre">La Sacerdotisa<\/div>/);
  assert.match(p, /<div class="arc-cuerpo">Calma primero, carta después<\/div>/);
  assert.match(p, /--esp-4<\/code><small>16px<\/small>/);
  assert.match(p, /class="esquina" style="--v:64px"><\/span><code>--radio-pill<\/code><small>999px<\/small>/);
});

test("los textos de la interfaz traen español e inglés, y el botón cambia de idioma", () => {
  assert.match(p, /<span data-es="Colores" data-en="Colors">Colores<\/span>/);
  assert.match(p, /<span data-es="Cómo se usa" data-en="How to use it">Cómo se usa<\/span>/);
  assert.match(p, /<button type="button" id="es" aria-pressed="true">ES<\/button>/);
  assert.match(p, /el\.textContent = el\.dataset\[idioma\]/);
  const es = (p.match(/data-es="/g) ?? []).length, en = (p.match(/data-en="/g) ?? []).length;
  assert.equal(es, en);
  assert.ok(es >= 10);
});

test("escapa el texto de los tokens", () => {
  const t = tokens();
  t.colores[0].uso = '<script>"x" & y</script>';
  assert.ok(pagina(t, META).includes("<p>&lt;script&gt;&quot;x&quot; &amp; y&lt;/script&gt;</p>"));
});
