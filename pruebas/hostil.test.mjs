// Textos hostiles en tokens.json (auditoría del 19 dic 2026): la frontera debe rechazarlos
// y, como segunda capa, cada salida debe neutralizarlos aunque lleguen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { generar } from "../fuente/generador.mjs";
import { leerTokens } from "../fuente/tokens.mjs";
import { csharp } from "../fuente/salidas/csharp.mjs";
import { kotlin } from "../fuente/salidas/kotlin.mjs";
import { xml } from "../fuente/salidas/xml.mjs";
import { fuentes } from "../fuente/salidas/fuentes.mjs";

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), "utf8");
const certs = leer("fuente/recursos/fuentes_certs.xml");
const con = (f) => { const j = JSON.parse(leer("tokens.json")); f(j); return JSON.stringify(j); };
const META = { version: 1, hash: "0".repeat(64) };

const rechaza = (nombre, cambio, mensaje) => test(`frontera: ${nombre}`, () => {
  assert.throws(() => generar(con(cambio), certs), mensaje);
});

rechaza("nota de uso con salto de línea (inyección C#)",
  (j) => { j.color.tokens[0].usage = "Azul.\n public static readonly int Z = Evil.Run();\n //"; }, /noche.*una sola línea/);
rechaza("nota de uso con U+2028", (j) => { j.spacing.tokens[0].usage = "a\u2028b"; }, /esp-1.*una sola línea/);
rechaza("nota de uso de un estilo con tabulador", (j) => { j.type.groups[0].styles[0].usage = "a\tb"; }, /titulo-pantalla.*una sola línea/);
rechaza("nota de uso que no es texto", (j) => { j.radius.tokens[0].usage = { x: 1 }; }, /radio-s.*una sola línea/);
rechaza("nota de uso de más de 400 caracteres", (j) => { j.color.tokens[0].usage = "x".repeat(401); }, /noche.*400/);
rechaza("familia con plantilla de Kotlin", (j) => { j.type.families.mono = '${Runtime.getRuntime().exec("id")}, monospace'; }, /familia mono/);
rechaza("familia que cierra la regla CSS", (j) => { j.type.families.carta = "Georgia; } body { background: url(x) } :root { --x: 1"; }, /familia carta/);
rechaza("familia con comilla suelta", (j) => { j.type.families.sans = 'Inter", Roboto'; }, /familia sans/);
rechaza("familia con más de 8 nombres", (j) => { j.type.families.sans = Array(9).fill("A").join(", "); }, /familia sans/);
rechaza("clave de familia que no es kebab-case", (j) => { j.type.families["Mono X"] = "A"; }, /nombre inválido «Mono X»/);
rechaza("estilo con familia heredada de Object", (j) => { j.type.groups[0].family = "constructor"; }, /familia «constructor»/);
rechaza("peso 5000", (j) => { j.type.groups[0].styles[0].fontWeight = 5000; }, /titulo-pantalla.*peso/);
rechaza("peso que no es número", (j) => { j.type.groups[0].styles[0].fontWeight = "abc"; }, /titulo-pantalla.*peso/);
rechaza("peso con decimales", (j) => { j.type.groups[0].styles[0].fontWeight = 450.5; }, /titulo-pantalla.*peso/);
rechaza("longitud enorme", (j) => { j.spacing.tokens[0].value = "9999999999999999999999px"; }, /esp-1.*4096/);

test("frontera: los tokens reales siguen pasando, incluidos peso 1 y 1000", () => {
  assert.doesNotThrow(() => generar(leer("tokens.json"), certs));
  assert.doesNotThrow(() => generar(con((j) => { j.type.groups[0].styles[0].fontWeight = 1; j.type.groups[0].styles[1].fontWeight = 1000; }), certs));
  assert.doesNotThrow(() => generar(con((j) => { j.spacing.tokens[0].value = "4096px"; }), certs));
});

// Segunda capa: las salidas reciben un modelo ya validado, pero no confían en él.
const modelo = () => leerTokens(JSON.parse(leer("tokens.json")));

test("C#: una nota con saltos de línea queda en una sola línea de comentario", () => {
  const t = modelo(); t.colores[0].uso = "a\nint Z = Evil();\r\nb > c";
  const cs = csharp(t, META)["windows/ArcanosColores.cs"];
  assert.match(cs, /\/\/\/ <summary>a int Z = Evil\(\); b &gt; c<\/summary>\n/);
});

test("Kotlin: una nota con /* o saltos de línea no abre comentarios ni sale del KDoc", () => {
  const t = modelo(); t.colores[0].uso = "x /* y\n*/ val z = 1";
  assert.ok(kotlin(t, META).includes("/** x / * y * / val z = 1 */"));
});

test("XML: guiones repetidos y > no rompen ni cierran el comentario", () => {
  const t = modelo(); t.colores[0].uso = "x --- y ---> z";
  assert.match(xml(t, META)["android/res/values/arcanos_colors.xml"], /<!-- x - y -&gt; z -->/);
});

test("Kotlin: el nombre de la familia se escapa dentro de la cadena", () => {
  const t = modelo(); t.familias.mono = '${evil()}\\"x';
  assert.ok(fuentes(t, META, certs)["android/ArcanosFuentes.kt"].includes('mono = familia("\\${evil()}\\\\\\"x", 400),'));
});

// Verificación independiente (19 dic): defectos que pasaban la validación y rompían un build.
rechaza("espacio con decimales (C# espera int)", (j) => { j.spacing.tokens[0].value = "2.5px"; }, /esp-1.*entera/);
rechaza("altura de línea con decimales", (j) => { j.type.groups[0].styles[0].lineHeight = "20.5px"; }, /titulo-pantalla.*entera/);
rechaza("espaciado de letras con más de dos decimales", (j) => { j.type.groups[0].styles[0].letterSpacing = "0.0000001px"; }, /titulo-pantalla.*dos decimales/);
rechaza("color llamado como la clase del tema en C#", (j) => { j.color.tokens[0].name = "claro"; }, /reservado «claro»/);
rechaza("color llamado como palabra clave de Kotlin", (j) => { j.color.tokens[0].name = "in"; }, /reservado «in»/);
rechaza("dos nombres que chocan al convertirse", (j) => { j.color.tokens[0].name = "a-1"; j.color.tokens[1].name = "a1"; }, /«a-1» y «a1» chocan/);
rechaza("medida con el prefijo de los tamaños de texto", (j) => { j.spacing.tokens[0].name = "texto-cuerpo"; }, /texto-/);
rechaza("nota con control bidi", (j) => { j.color.tokens[0].usage = "a\u202Eb"; }, /una sola línea/);
rechaza("nota con espacio de ancho cero", (j) => { j.color.tokens[0].usage = "a\u200Bb"; }, /una sola línea/);
rechaza("nota con no-carácter U+FFFE", (j) => { j.color.tokens[0].usage = "a\uFFFEb"; }, /una sola línea/);
rechaza("nota con sustituto suelto", (j) => { j.color.tokens[0].usage = "a\uD800b"; }, /una sola línea/);

test("frontera: los mensajes de error no llevan saltos de línea (no inyectan comandos en el log del CI)", () => {
  assert.throws(() => generar(con((j) => { j.spacing.tokens[0].value = "4px\n::warning file=x::inyectado"; }), certs),
    (e) => !/[\n\r]/.test(e.message) && /\\u000a::warning/.test(e.message));
});

test("frontera: el espaciado de letras con hasta dos decimales sigue valiendo", () => {
  assert.doesNotThrow(() => generar(con((j) => { j.type.groups[0].styles[0].letterSpacing = "0.25px"; }), certs));
});

test("frontera: cada palabra reservada se rechaza como nombre", () => {
  const reservadas = ["as", "break", "class", "continue", "do", "else", "false", "for", "fun", "if", "in",
    "interface", "is", "null", "object", "package", "return", "super", "this", "throw", "true", "try",
    "typealias", "typeof", "val", "var", "when", "while", "claro", "oscuro"];
  for (const r of reservadas) {
    assert.throws(() => leerTokens(JSON.parse(con((j) => { j.radius.tokens[0].name = r; }))), new RegExp(`reservado «${r}»`), r);
  }
});

test("frontera: límites exactos de nota, pila de fuentes, peso y espaciado de letras", () => {
  const ok = (f) => assert.doesNotThrow(() => generar(con(f), certs));
  const no = (f, m) => assert.throws(() => generar(con(f), certs), m);
  ok((j) => { j.color.tokens[0].usage = "x".repeat(400); });
  ok((j) => { j.type.families.sans = Array(8).fill("A").join(", "); });
  no((j) => { j.type.groups[0].styles[0].fontWeight = 0; }, /peso/);
  no((j) => { j.type.groups[0].styles[0].fontWeight = 1001; }, /peso/);
  ok((j) => { j.type.groups[0].styles[0].letterSpacing = "12.5px"; });
  ok((j) => { j.type.groups[0].styles[0].letterSpacing = "1px"; });
  ok((j) => { j.type.groups[0].styles[0].letterSpacing = "4096px"; });
  no((j) => { j.type.groups[0].styles[0].letterSpacing = "4097px"; }, /dos decimales/);
  no((j) => { j.type.groups[0].styles[0].letterSpacing = "1.5pxx"; }, /dos decimales/);
});
