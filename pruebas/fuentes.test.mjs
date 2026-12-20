import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { leerTokens } from "../fuente/tokens.mjs";
import { fuentes, primeraFamilia, pesosPorFamilia, NOMBRE_CERTIFICADOS } from "../fuente/salidas/fuentes.mjs";

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), "utf8");
const tokens = () => leerTokens(JSON.parse(leer("tokens.json")));
const certs = () => leer("fuente/recursos/fuentes_certs.xml");
const META = { version: 1, hash: "0".repeat(64) };

test("primeraFamilia toma el primer nombre de la pila, sin comillas", () => {
  assert.equal(primeraFamilia('Inter, "Roboto Flex", Roboto, system-ui, sans-serif'), "Inter");
  assert.equal(primeraFamilia('"Cormorant Garamond", Georgia, serif'), "Cormorant Garamond");
  assert.equal(primeraFamilia('  "JetBrains Mono"  , monospace'), "JetBrains Mono");
});

test("pesosPorFamilia junta los pesos de los estilos de cada familia", () => {
  assert.deepEqual(pesosPorFamilia(tokens()), { sans: [400, 500, 600], carta: [600, 700], mono: [400] });
});

test("genera ArcanosFuentes.kt con las tres familias y sus pesos", () => {
  const kt = fuentes(tokens(), META, certs())["android/ArcanosFuentes.kt"];
  assert.match(kt, /^\/\/ Arcanos UI v1 — generado/);
  assert.match(kt, /sans = familia\("Inter", 400, 500, 600\),/);
  assert.match(kt, /carta = familia\("Cormorant Garamond", 600, 700\),/);
  assert.match(kt, /mono = familia\("JetBrains Mono", 400\),/);
  assert.match(kt, /fun arcanosFamiliasGoogle\(@ArrayRes certificados: Int\): ArcanosFamilias/);
  assert.match(kt, /^package io\.github\.el_ermitanho\.arcanos\.ui$/m);
});

test("copia los certificados con el nombre de arreglo de Arcanos y la atribución Apache", () => {
  const xml = fuentes(tokens(), META, certs())[`android/res/values-v23/${NOMBRE_CERTIFICADOS}.xml`];
  assert.match(xml, /<array name="arcanos_fuentes_certs">/);
  assert.match(xml, /Licensed under the Apache License, Version 2\.0/);
  assert.doesNotMatch(xml, /com_google_android_gms_fonts_certs/);
  assert.doesNotMatch(xml, /_dev/, "solo el certificado de producción de Play Services");
  assert.equal((xml.match(/<item>/g) ?? []).length, 2);
});

test("rechaza un recurso de certificados sin el arreglo esperado", () => {
  assert.throws(() => fuentes(tokens(), META, "<resources/>"), /arcanos_fuentes_certs/);
});

test("falla si una familia no tiene estilos", () => {
  const t = tokens();
  t.estilos = t.estilos.filter((e) => e.familia !== "mono");
  assert.throws(() => fuentes(t, META, certs()), /familias: mono/);
  const sinCarta = tokens();
  delete sinCarta.familias.carta;
  assert.throws(() => fuentes(sinCarta, META, certs()), /familias: carta/);
});

test("primeraFamilia solo quita comillas que envuelven el nombre completo", () => {
  assert.equal(primeraFamilia('a"b"'), 'a"b"');
  assert.equal(primeraFamilia('"Inter" x, serif'), '"Inter" x');
});

test("varias familias sin estilos se nombran separadas por coma", () => {
  const t = tokens();
  t.estilos = t.estilos.filter((e) => e.familia === "sans");
  assert.throws(() => fuentes(t, META, certs()), /familias: carta, mono$/);
});

test("pesosPorFamilia no se confunde con claves heredadas de Object", () => {
  const t = tokens();
  t.estilos[0].familia = "constructor";
  assert.deepEqual(pesosPorFamilia(t).constructor, [t.estilos[0].peso]);
});
