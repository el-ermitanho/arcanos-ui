import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { generar as generarCon, generarPagina, ContrasteInsuficiente } from "../fuente/generador.mjs";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const texto = () => readFileSync(join(raiz, "tokens.json"), "utf8");
const certs = readFileSync(join(raiz, "fuente/recursos/fuentes_certs.xml"), "utf8");
const generar = (t) => generarCon(t, certs);
const conCambio = (f) => { const j = JSON.parse(texto()); f(j); return JSON.stringify(j, null, 1); };

test("genera los nueve archivos de salidas/, ordenados por ruta", () => {
  assert.deepEqual(Object.keys(generar(texto())), [
    "android/ArcanosFuentes.kt",
    "android/ArcanosTema.kt",
    "android/res/values-night/arcanos_colors.xml",
    "android/res/values-v23/arcanos_fuentes_certs.xml",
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

test("cada archivo generado empieza con el encabezado de versión y hash", () => {
  const propios = { ...generar(texto()), ...generarPagina(texto()) };
  delete propios["android/res/values-v23/arcanos_fuentes_certs.xml"]; // copia de un recurso de Android, con su licencia
  for (const [ruta, contenido] of Object.entries(propios)) {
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

test("salidas/ y docs/ en el repo están al día con tokens.json", () => {
  for (const [ruta, contenido] of Object.entries(generar(texto()))) {
    assert.equal(readFileSync(join(raiz, "salidas", ruta), "utf8"), contenido, `salidas/${ruta} está viejo: corre node generar.mjs`);
  }
  for (const [ruta, contenido] of Object.entries(generarPagina(texto()))) {
    assert.equal(readFileSync(join(raiz, "docs", ruta), "utf8"), contenido, `docs/${ruta} está viejo: corre node generar.mjs`);
  }
});

test("los certificados con finales de línea de Windows dan la misma salida", () => {
  assert.deepEqual(generarCon(texto(), certs.replace(/\n/g, "\r\n")), generar(texto()));
});

test("la página de docs/ lleva el mismo arcanos.css y no se genera con contraste insuficiente", () => {
  const p = generarPagina(texto());
  assert.deepEqual(Object.keys(p), ["arcanos.css", "index.html"]);
  assert.equal(p["arcanos.css"], generar(texto())["web/arcanos.css"]);
  const malo = conCambio((j) => { j.color.tokens.find((t) => t.name === "tinta").value.dark = "#30355a"; });
  assert.throws(() => generarPagina(malo), ContrasteInsuficiente);
});

test("la línea de comandos escribe, revisa y falla con un mensaje si algo no cuadra", () => {
  const dir = mkdtempSync(join(tmpdir(), "arcanos-"));
  const correr = (...args) => execFileSync("node", [join(raiz, "generar.mjs"), ...args], { encoding: "utf8", stdio: "pipe" });
  try {
    const docs = join(dir, "docs");
    const args = ["--salida", dir, "--pagina", docs];
    assert.match(correr(...args), /Generados 11 archivos/);
    assert.ok(existsSync(join(dir, "web/arcanos.css")));
    assert.ok(existsSync(join(docs, "index.html")));
    assert.match(correr(...args, "--revisar"), /al día \(11 archivos\)/);

    writeFileSync(join(dir, "web/arcanos.css"), "viejo");
    writeFileSync(join(docs, "index.html"), "viejo");
    assert.throws(() => correr(...args, "--revisar"),
      (e) => e.status === 1 && /web\/arcanos\.css/.test(e.stderr) && /docs\/index\.html/.test(e.stderr));

    const malos = join(dir, "malos.json");
    writeFileSync(malos, conCambio((j) => { j.version = 0; }));
    assert.throws(() => correr("--tokens", malos, ...args), (e) => e.status === 1 && /versión/.test(e.stderr));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
