import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { generar, ContrasteInsuficiente } from "../fuente/generador.mjs";

const raiz = new URL("..", import.meta.url).pathname;
const texto = () => readFileSync(join(raiz, "tokens.json"), "utf8");
const conCambio = (f) => { const j = JSON.parse(texto()); f(j); return JSON.stringify(j, null, 1); };

test("genera los siete archivos, ordenados por ruta", () => {
  assert.deepEqual(Object.keys(generar(texto())), [
    "android/ArcanosTema.kt",
    "android/res/values-night/arcanos_colors.xml",
    "android/res/values/arcanos_colors.xml",
    "android/res/values/arcanos_dimens.xml",
    "vscode/paleta-arcanos.json",
    "web/arcanos.css",
    "windows/ArcanosColores.cs",
  ]);
});

test("es determinista y no depende de los finales de línea", () => {
  assert.deepEqual(generar(texto()), generar(texto()));
  assert.deepEqual(generar(texto().replace(/\n/g, "\r\n")), generar(texto()));
});

test("cada archivo empieza con el encabezado de versión y hash", () => {
  for (const [ruta, contenido] of Object.entries(generar(texto()))) {
    const primeras = contenido.split("\n").slice(0, 2).join("\n");
    assert.match(primeras, /Arcanos UI v1 — generado desde tokens\.json \(sha256 [0-9a-f]{12}\), no editar\./, ruta);
  }
});

test("el hash cambia cuando cambia un token", () => {
  const hash = (s) => /sha256 ([0-9a-f]{12})/.exec(generar(s)["web/arcanos.css"])[1];
  assert.notEqual(hash(texto()), hash(conCambio((j) => { j.color.tokens[2].value.light = "#fdfbfa"; })));
});

test("varias fallas de contraste salen una por línea", () => {
  const malo = conCambio((j) => { j.color.tokens.find((t) => t.name === "tinta-tenue").value.light = "#cccccc"; });
  assert.throws(() => generar(malo), (e) => e.fallas.length > 1 && e.message === `Contraste insuficiente:\n  ${e.fallas.join("\n  ")}`);
});

test("un tokens.json con contraste insuficiente no genera nada", () => {
  const malo = conCambio((j) => { j.color.tokens.find((t) => t.name === "tinta").value.dark = "#30355a"; });
  assert.throws(() => generar(malo), (e) => e instanceof ContrasteInsuficiente && /^Contraste insuficiente:\n  tinta sobre fondo \(oscuro\)/.test(e.message) && e.fallas.length >= 1);
});

test("salidas/ en el repo está al día con tokens.json", () => {
  for (const [ruta, contenido] of Object.entries(generar(texto()))) {
    assert.equal(readFileSync(join(raiz, "salidas", ruta), "utf8"), contenido, `salidas/${ruta} está viejo: corre node generar.mjs`);
  }
});

test("la línea de comandos escribe, revisa y falla con un mensaje si algo no cuadra", () => {
  const dir = mkdtempSync(join(tmpdir(), "arcanos-"));
  const correr = (...args) => execFileSync("node", [join(raiz, "generar.mjs"), ...args], { encoding: "utf8", stdio: "pipe" });
  try {
    assert.match(correr("--salida", dir), /Generados 7 archivos/);
    assert.ok(existsSync(join(dir, "web/arcanos.css")));
    assert.match(correr("--salida", dir, "--revisar"), /al día/);

    writeFileSync(join(dir, "web/arcanos.css"), "viejo");
    assert.throws(() => correr("--salida", dir, "--revisar"), (e) => e.status === 1 && /web\/arcanos\.css/.test(e.stderr));

    const malos = join(dir, "malos.json");
    writeFileSync(malos, conCambio((j) => { j.version = 0; }));
    assert.throws(() => correr("--tokens", malos, "--salida", dir), (e) => e.status === 1 && /versión/.test(e.stderr));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
