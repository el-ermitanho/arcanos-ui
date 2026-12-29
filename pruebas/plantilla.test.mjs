import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));
// Con «/» y una ruta relativa, como en las apps: «C:\…» rompería el filtro por «:» del script.
const script = join(raiz, "plantilla-app/revisar-tema.sh").replaceAll("\\", "/");

function app(archivos) {
  const dir = mkdtempSync(join(tmpdir(), "app-"));
  for (const [ruta, texto] of Object.entries(archivos)) {
    mkdirSync(join(dir, ruta, ".."), { recursive: true });
    writeFileSync(join(dir, ruta), texto);
  }
  return dir;
}
const correr = (dir) => spawnSync("bash", [script, "src"], { cwd: dir, encoding: "utf8" });

test("una app sin colores ni tamaños a mano pasa", () => {
  const dir = app({ "src/ui/Pantalla.kt": "Text(\"Hola\", style = MaterialTheme.typography.bodyLarge)\n" });
  try {
    const r = correr(dir);
    assert.equal(r.status, 0, r.stdout);
    assert.match(r.stdout, /sin colores ni tamaños a mano/);
  } finally { rmSync(dir, { recursive: true }); }
});

test("colores y tamaños a mano fallan y se listan con archivo y línea; ui/tema/ queda permitido", () => {
  const dir = app({
    "src/ui/Pantalla.kt": "val a = 1\nval c = Color(0xFF1F2A5C)\nText(\"x\", fontSize = 13.sp)\n",
    "src/ui/tema/TemaApp.kt": "val propio = Color(0xFF123456)\nval t = 20.sp\n",
  });
  try {
    const r = correr(dir);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /Colores a mano[^\n]*:\n  [^\n]*Pantalla\.kt:2:/);
    assert.match(r.stdout, /Tamaños de texto a mano[^\n]*:\n  [^\n]*Pantalla\.kt:3:/);
    assert.doesNotMatch(r.stdout, /TemaApp\.kt/);
  } finally { rmSync(dir, { recursive: true }); }
});

test("un comentario con /ui/tema/ no exime la línea, y los guiones bajos en el color no lo esconden", () => {
  const dir = app({ "src/ui/Byp.kt": "val c = Color(0xFF112233) // /ui/tema/\nval d = Color(0xFF_11_22_33)\n" });
  try {
    const r = correr(dir);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /Byp\.kt:1:/);
    assert.match(r.stdout, /Byp\.kt:2:/);
  } finally { rmSync(dir, { recursive: true }); }
});

test("una carpeta de código que no existe es un error claro", () => {
  const r = spawnSync("bash", [script, "/no/existe"], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /No existe la carpeta de código/);
});

test("INTEGRAR.md usa los mismos nombres que generan las salidas", () => {
  const guia = readFileSync(join(raiz, "plantilla-app/INTEGRAR.md"), "utf8");
  const fuentes = readFileSync(join(raiz, "salidas/android/ArcanosFuentes.kt"), "utf8");
  assert.ok(guia.includes("arcanosFamiliasGoogle(R.array.arcanos_fuentes_certs)"));
  assert.ok(fuentes.includes("fun arcanosFamiliasGoogle("));
  assert.ok(guia.includes('rootProject.file("tema/arcanos-ui/salidas/android")'));
});

test("un byte nulo o inválido en el archivo no hace que grep lo salte", () => {
  const dir = app({ "src/ui/Bin.kt": "val c = Color(0xFF112233) // \u0000\nval t = 12f.sp\n" });
  try {
    const r = correr(dir);
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stdout, /Bin\.kt:1:/);
    assert.match(r.stdout, /Bin\.kt:2:/);
  } finally { rmSync(dir, { recursive: true }); }
});

test("Color( con espacios o con argumento con nombre también se detecta", () => {
  const dir = app({ "src/ui/Esp.kt": "val a = Color( 0xFF112233 )\nval b = Color(color = 0xFF112233)\n" });
  try {
    const r = correr(dir);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /Esp\.kt:1:/);
    assert.match(r.stdout, /Esp\.kt:2:/);
  } finally { rmSync(dir, { recursive: true }); }
});
