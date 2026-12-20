import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { leerTokens } from "../fuente/tokens.mjs";

const real = () => JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8"));

test("lee el tokens.json real: versión, 20 colores, estilos y escalas", () => {
  const t = leerTokens(real());
  assert.equal(t.version, 1);
  assert.equal(t.colores.length, 20);
  assert.deepEqual(t.colores.find((c) => c.nombre === "fondo"), {
    nombre: "fondo", claro: "#fbf8f6", oscuro: "#12183a",
    uso: "Fondo de pantalla. Es el 60 % de lo que se ve: neutro y tranquilo.",
  });
  const cuerpo = t.estilos.find((e) => e.nombre === "cuerpo");
  assert.deepEqual(
    { familia: cuerpo.familia, tamano: cuerpo.tamano, linea: cuerpo.linea, peso: cuerpo.peso, espaciado: cuerpo.espaciado },
    { familia: "sans", tamano: 16, linea: 24, peso: 400, espaciado: 0 });
  assert.equal(t.estilos.find((e) => e.nombre === "etiqueta").espaciado, 0.1);
  assert.deepEqual(t.espacios.map((e) => e.valor), [4, 8, 12, 16, 24, 32]);
  assert.equal(t.radios.find((r) => r.nombre === "radio-pill").valor, 999);
  assert.equal(t.tamanos.find((r) => r.nombre === "toque-min").valor, 48);
  assert.match(t.familias.sans, /^Inter,/);
});

function con(cambio) { const j = real(); cambio(j); return j; }

test("rechaza un color sin valor para el tema oscuro", () => {
  const j = con((x) => { x.color.tokens[0].value = { light: "#ffffff" }; });
  assert.throws(() => leerTokens(j), /el color noche no tiene valor para el tema oscuro/);
});

test("rechaza un color que no es #rrggbb", () => {
  const j = con((x) => { x.color.tokens[0].value.dark = "navy"; });
  assert.throws(() => leerTokens(j), /noche.*navy/);
});

test("rechaza nombres repetidos entre familias", () => {
  const j = con((x) => { x.spacing.tokens[0].name = "fondo"; });
  assert.throws(() => leerTokens(j), /repetido.*fondo/);
});

test("rechaza nombres que no son kebab-case en minúsculas", () => {
  const j = con((x) => { x.radius.tokens[0].name = "Radio S"; });
  assert.throws(() => leerTokens(j), /nombre inválido.*Radio S/);
});

test("rechaza longitudes que no están en px", () => {
  const j = con((x) => { x.spacing.tokens[0].value = "1rem"; });
  assert.throws(() => leerTokens(j), /esp-1.*1rem/);
});

test("rechaza un estilo con una familia que no existe", () => {
  const j = con((x) => { x.type.groups[0].family = "serif"; });
  assert.throws(() => leerTokens(j), /familia.*serif/);
});

test("rechaza que falte un tema o la sección de color", () => {
  assert.throws(() => leerTokens(con((x) => { x.color.themes = [{ id: "light" }]; })), /temas/);
  assert.throws(() => leerTokens(con((x) => { delete x.color; })), /color/);
});

test("rechaza una versión que no es entero positivo", () => {
  assert.throws(() => leerTokens(con((x) => { x.version = "1"; })), /versión/);
});

test("rechaza dos estilos de texto con el mismo nombre", () => {
  const j = con((x) => { x.type.groups[0].styles[1].name = "titulo-pantalla"; });
  assert.throws(() => leerTokens(j), /repetido.*titulo-pantalla/);
});

test("acepta espaciado de letras con decimales y rechaza basura antes o después", () => {
  assert.equal(leerTokens(con((x) => { x.type.groups[0].styles[0].letterSpacing = "1.25px"; })).estilos[0].espaciado, 1.25);
  for (const malo of ["x16px", "16pxx", "16", 16, "-4px", "1.25px"]) {
    assert.throws(() => leerTokens(con((x) => { x.spacing.tokens[0].value = malo; })), /esp-1/, String(malo));
  }
});

test("los nombres deben ser kebab-case completos", () => {
  for (const malo of ["-fondo", "fondo-", "fondo--x", "Fondo", "x fondo", 7]) {
    assert.throws(() => leerTokens(con((x) => { x.radius.tokens[0].name = malo; })), /nombre inválido/, String(malo));
  }
});

test("una nota de uso que falta queda vacía", () => {
  const t = leerTokens(con((x) => {
    delete x.color.tokens[0].usage; delete x.spacing.tokens[0].usage; delete x.type.groups[0].styles[0].usage;
  }));
  assert.equal(t.colores[0].uso, "");
  assert.equal(t.espacios[0].uso, "");
  assert.equal(t.estilos[0].uso, "");
});

test("rechaza secciones de medidas o de texto que faltan o no son listas", () => {
  assert.throws(() => leerTokens(con((x) => { delete x.tamano; })), /tamano\.tokens/);
  assert.throws(() => leerTokens(con((x) => { x.radius = {}; })), /radius\.tokens/);
  assert.throws(() => leerTokens(con((x) => { delete x.type.groups; })), /type/);
  assert.throws(() => leerTokens(con((x) => { delete x.type; })), /type/);
  assert.throws(() => leerTokens(con((x) => { delete x.type.groups[0].styles; })), /Interfaz.*styles/);
  assert.throws(() => leerTokens(con((x) => { delete x.color.themes; })), /temas/);
});

test("rechaza un JSON vacío o nulo con el mensaje de versión", () => {
  assert.throws(() => leerTokens(null), /versión/);
  assert.throws(() => leerTokens({ version: 0 }), /versión/);
});

test("los mensajes nombran el tema claro y la sección spacing", () => {
  assert.throws(() => leerTokens(con((x) => { x.color.tokens[0].value.light = "x"; })), /noche \(claro\)/);
  assert.throws(() => leerTokens(con((x) => { delete x.spacing; })), /spacing\.tokens/);
});
