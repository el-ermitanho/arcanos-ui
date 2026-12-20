import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { leerTokens } from "../fuente/tokens.mjs";
import { REGLAS, revisarContraste } from "../fuente/contraste.mjs";

const tokens = () => leerTokens(JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8")));

test("los tokens reales cumplen todas las reglas en claro y oscuro", () => {
  assert.deepEqual(revisarContraste(tokens()), []);
});

test("las reglas cubren texto principal (7), secundario (4,5) y controles (3)", () => {
  const minimo = (t, f) => REGLAS.find((r) => r.texto === t && r.fondo === f).minimo;
  assert.equal(minimo("tinta", "fondo"), 7);
  assert.equal(minimo("tinta-tenue", "fondo"), 4.5);
  assert.equal(minimo("borde-control", "fondo"), 3);
});

test("un par que no llega al mínimo se reporta con tema, valores y relación", () => {
  const t = tokens();
  t.colores.find((c) => c.nombre === "tinta-tenue").claro = "#b0b0b0";
  const fallas = revisarContraste(t);
  assert.ok(fallas.length >= 1);
  assert.match(fallas[0], /tinta-tenue sobre fondo \(claro\): 2\.\d\d < 4\.5/);
});

test("justo en el mínimo cumple", () => {
  const t = { colores: [
    { nombre: "a", claro: "#767676", oscuro: "#767676" },
    { nombre: "b", claro: "#ffffff", oscuro: "#ffffff" }] };
  assert.deepEqual(revisarContraste(t, [{ texto: "a", fondo: "b", minimo: 4.54 }]), []);
  assert.equal(revisarContraste(t, [{ texto: "a", fondo: "b", minimo: 4.55 }]).length, 2);
});

test("una regla que nombra un color inexistente es un error, no un aprobado", () => {
  assert.throws(() => revisarContraste(tokens(), [{ texto: "fantasma", fondo: "fondo", minimo: 3 }]), /fantasma/);
});
