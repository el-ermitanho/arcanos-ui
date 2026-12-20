import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { generar } from "../fuente/generador.mjs";
import { ROLES_M3, TIPOGRAFIA_M3 } from "../fuente/salidas/kotlin.mjs";

const salidas = generar(readFileSync(new URL("../tokens.json", import.meta.url), "utf8"),
  readFileSync(new URL("../fuente/recursos/fuentes_certs.xml", import.meta.url), "utf8"));
const kt = salidas["android/ArcanosTema.kt"];

test("Kotlin: cada color en las dos paletas con su ARGB", () => {
  const claro = kt.slice(kt.indexOf("val claro = ArcanosPaleta("), kt.indexOf("val oscuro = ArcanosPaleta("));
  const oscuro = kt.slice(kt.indexOf("val oscuro = ArcanosPaleta("), kt.indexOf("object ArcanosEsquemas"));
  assert.match(claro, /fondo = Color\(0xFFFBF8F6\),/);
  assert.match(oscuro, /fondo = Color\(0xFF12183A\),/);
  assert.match(claro, /sobreContenedorPrimario = Color\(0xFF1F2A5C\),/);
  assert.equal((claro.match(/= Color\(0x/g) ?? []).length, 20);
});

test("Kotlin: el esquema de Material 3 usa los roles de la tabla, con inversePrimary distinto por tema", () => {
  for (const [rol] of ROLES_M3) assert.ok(kt.includes(`        ${rol} = p.`), rol);
  assert.match(kt, /lightColorScheme\([\s\S]*inversePrimary = p\.durazno,[\s\S]*darkColorScheme/);
  assert.match(kt, /darkColorScheme\([\s\S]*inversePrimary = p\.noche,/);
  assert.match(kt, /error = p\.error,/);
});

test("Kotlin: tipografía con cuerpo 16 como bodyLarge y cifras tabulares en numero-grande", () => {
  assert.match(kt, /val cuerpo = TextStyle\(\s*fontFamily = familias\.sans,\s*fontSize = 16\.sp,\s*lineHeight = 24\.sp,\s*fontWeight = FontWeight\(400\),/);
  assert.match(kt, /val numeroGrande = TextStyle\((?:(?!val )[\s\S])*fontFeatureSettings = "tnum",/);
  assert.equal(kt.match(/"tnum"/g).length, 1);
  assert.match(kt, /val carta[A-Z]\w* = TextStyle\(\s*fontFamily = familias\.carta,/);
  assert.match(kt, /val codigo = TextStyle\(\s*fontFamily = familias\.mono,/);
  for (const [rol, estilo] of Object.entries(TIPOGRAFIA_M3)) {
    assert.ok(kt.includes(`${rol} = e.${estilo.replace(/-(\w)/g, (_, l) => l.toUpperCase())},`), rol);
  }
  assert.match(kt, /titleLarge = base\.titleLarge\.copy\(fontFamily = familias\.sans\),/);
});

test("Kotlin: medidas, formas y el composable del tema", () => {
  assert.match(kt, /val Esp4 = 16\.dp/);
  assert.match(kt, /val RadioPill = 999\.dp/);
  assert.match(kt, /val ToqueMin = 48\.dp/);
  assert.match(kt, /medium = RoundedCornerShape\(ArcanosRadios\.RadioL\),/);
  assert.match(kt, /fun ArcanosTema\(\s*oscuro: Boolean = isSystemInDarkTheme\(\),/);
  assert.match(kt, /^package io\.github\.el_ermitanho\.arcanos\.ui$/m);
});

test("Kotlin: un comentario con */ no rompe el KDoc", async () => {
  const { kotlin } = await import("../fuente/salidas/kotlin.mjs");
  const { leerTokens } = await import("../fuente/tokens.mjs");
  const j = JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8"));
  j.color.tokens[0].usage = "cierra */ aquí";
  const salida = kotlin(leerTokens(j), { version: 1, hash: "0".repeat(64) });
  assert.ok(salida.includes("/** cierra * / aquí */"));
});

test("Kotlin: falla con un mensaje si falta un token que usa el esquema", async () => {
  const { kotlin } = await import("../fuente/salidas/kotlin.mjs");
  const t = { colores: [], estilos: [], radios: [], espacios: [], tamanos: [], familias: {} };
  assert.throws(() => kotlin(t, { version: 1, hash: "0".repeat(64) }), /color «primario»/);
});

test("XML: colores claros en values, oscuros en values-night, con el mismo nombre", () => {
  assert.match(salidas["android/res/values/arcanos_colors.xml"], /<color name="arcanos_fondo">#fbf8f6<\/color>/);
  assert.match(salidas["android/res/values-night/arcanos_colors.xml"], /<color name="arcanos_fondo">#12183a<\/color>/);
  assert.match(salidas["android/res/values/arcanos_colors.xml"], /<color name="arcanos_sobre_contenedor_primario">/);
  const dimens = salidas["android/res/values/arcanos_dimens.xml"];
  assert.match(dimens, /<dimen name="arcanos_esp_4">16dp<\/dimen>/);
  assert.match(dimens, /<dimen name="arcanos_texto_cuerpo">16sp<\/dimen>/);
});

test("XML: los comentarios no llevan -- ni < sin escapar", () => {
  for (const ruta of Object.keys(salidas).filter((r) => r.endsWith(".xml"))) {
    for (const [, cuerpo] of salidas[ruta].matchAll(/<!--([\s\S]*?)-->/g)) {
      assert.ok(!cuerpo.includes("--") && !cuerpo.includes("<"), `${ruta}: ${cuerpo}`);
    }
  }
});

test("CSS: claro en :root, oscuro por preferencia y por data-theme, y clases de texto", () => {
  const c = salidas["web/arcanos.css"];
  assert.match(c, /:root \{\n  color-scheme: light dark;\n  --noche: #1f2a5c;/);
  assert.match(c, /@media \(prefers-color-scheme: dark\) \{\n  :root:not\(\[data-theme="light"\]\) \{\n    --noche: #1f2a5c;[\s\S]*--fondo: #12183a;/);
  assert.match(c, /:root\[data-theme="dark"\] \{[\s\S]*--fondo: #12183a;/);
  assert.match(c, /--esp-4: 16px;/);
  assert.match(c, /--font-sans: Inter,/);
  assert.match(c, /\.arc-cuerpo \{ font: 400 16px\/24px var\(--font-sans\); letter-spacing: 0px; \}/);
  assert.match(c, /\.arc-numero-grande \{[^}]*font-variant-numeric: tabular-nums;/);
});

test("C#: colores por tema, estilos en puntos con la letra de Windows y nada de C# 6+", () => {
  const cs = salidas["windows/ArcanosColores.cs"];
  assert.match(cs, /class Claro[\s\S]*public static readonly Color Fondo = Color\.FromArgb\(255, 251, 248, 246\);[\s\S]*class Oscuro/);
  assert.match(cs, /class Oscuro[\s\S]*public static readonly Color Fondo = Color\.FromArgb\(255, 18, 24, 58\);/);
  assert.match(cs, /Cuerpo = new ArcanosEstilo\("Segoe UI Variable Text", 12f, 400, 24\);/);
  assert.match(cs, /Etiqueta = new ArcanosEstilo\("Segoe UI Variable Text", 10\.5f, 500, 20\);/);
  assert.match(cs, /CartaNombre = new ArcanosEstilo\("Georgia",/);
  assert.match(cs, /public const int Esp4 = 16;/);
  assert.doesNotMatch(cs, /=>|\{ get; \}|\$"|nameof|\?\./);
});

test("VS Code: los campos de paletas.json con acento distinto por tema", () => {
  const v = JSON.parse(salidas["vscode/paleta-arcanos.json"]);
  assert.deepEqual(Object.keys(v), ["_comentario", "version", "fuenteEditor", "claro", "oscuro"]);
  assert.equal(v.oscuro.fondo, "#12183a");
  assert.equal(v.claro.acento, "#a3471f");
  assert.equal(v.oscuro.acento, "#f4a582");
  assert.equal(v.oscuro.acentoTexto, "#1f2a5c");
  assert.equal(v.fuenteEditor, "JetBrains Mono");
});

async function salidaCon(cambio) {
  const { leerTokens } = await import("../fuente/tokens.mjs");
  const j = JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8"));
  cambio(j);
  return leerTokens(j);
}
const META = { version: 1, hash: "0".repeat(64) };

test("notas de uso con & < -- se escapan en XML y C#, y una nota vacía no deja comentario", async () => {
  const { xml } = await import("../fuente/salidas/xml.mjs");
  const { csharp } = await import("../fuente/salidas/csharp.mjs");
  const { kotlin } = await import("../fuente/salidas/kotlin.mjs");
  const t = await salidaCon((j) => { j.color.tokens[0].usage = "a & b < c -- d"; j.color.tokens[1].usage = ""; });
  assert.match(xml(t, META)["android/res/values/arcanos_colors.xml"], /<!-- a &amp; b &lt; c - - d -->/);
  const cs = csharp(t, META)["windows/ArcanosColores.cs"];
  assert.match(cs, /<summary>a &amp; b &lt; c -- d<\/summary>/);
  assert.match(cs, /Noche = [^\n]*\n            public static readonly Color Durazno/);
  assert.match(kotlin(t, META), /val noche: Color,\n    val durazno: Color,/);
});

test("Kotlin: una familia que no es sans, carta ni mono usa sans", async () => {
  const { kotlin } = await import("../fuente/salidas/kotlin.mjs");
  const t = await salidaCon((j) => { j.type.families.display = "X"; j.type.groups[0].styles[0].family = "display"; });
  assert.match(kotlin(t, META), /val tituloPantalla = TextStyle\(\s*fontFamily = familias\.sans,/);
});

test("Kotlin y VS Code nombran el token que falta", async () => {
  const { kotlin } = await import("../fuente/salidas/kotlin.mjs");
  const { vscode } = await import("../fuente/salidas/vscode.mjs");
  const sin = (lista, nombre) => lista.filter((x) => x.nombre !== nombre);
  const t = await salidaCon(() => {});
  assert.throws(() => kotlin({ ...t, colores: sin(t.colores, "exito") }, META), /color «exito»/);
  assert.throws(() => kotlin({ ...t, colores: sin(t.colores, "durazno") }, META), /color «durazno»/);
  assert.throws(() => kotlin({ ...t, estilos: sin(t.estilos, "nota") }, META), /estilo «nota»/);
  assert.throws(() => kotlin({ ...t, radios: sin(t.radios, "radio-l") }, META), /radio «radio-l»/);
  assert.throws(() => vscode({ ...t, colores: sin(t.colores, "exito") }, META), /VS Code necesita el color «exito»/);
});
