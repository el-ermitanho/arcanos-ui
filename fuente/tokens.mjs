// Frontera: valida tokens.json y lo convierte en un modelo simple.
// Todo lo que pasa de aquí ya es válido. Las salidas igual escapan sus textos (segunda capa).

import { leerHex } from "./color.mjs";
import { pascal } from "./nombres.mjs";

const NOMBRE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const PX = /^(\d+)px$/;                       // espacios, radios, tamaños, letra y línea: enteros
const PX_DECIMAL = /^(\d+(?:\.\d{1,2})?)px$/;   // solo letterSpacing
const PX_MAXIMO = 4096;
// Texto libre (notas de uso): una sola línea, sin caracteres de control. Va a comentarios
// de Kotlin, C# y XML; un salto de línea en un comentario `///` de C# sería código.
// También fuera: formato invisible (bidi, ancho cero), no-caracteres y sustitutos sueltos.
const UNA_LINEA = /^[^\p{Cc}\p{Cf}\p{Cn}\p{Cs}\u2028\u2029]*$/u;
const USO_MAXIMO = 400;
// Cada nombre de una pila de fuentes: "Con Espacios" entre comillas o una-palabra.
const FUENTE = /^("[A-Za-z0-9 ]+"|[A-Za-z0-9-]+)$/;
const FUENTES_MAXIMO = 8;
// Nombres que chocan con el código generado: palabras clave de Kotlin y las clases Claro/Oscuro de C#.
const RESERVADOS = new Set(["as", "break", "class", "continue", "do", "else", "false", "for", "fun", "if", "in",
  "interface", "is", "null", "object", "package", "return", "super", "this", "throw", "true", "try",
  "typealias", "typeof", "val", "var", "when", "while", "claro", "oscuro"]);

// El mensaje repite valores de tokens.json: sin caracteres de control, para que un salto de
// línea no se convierta en un comando «::…» en el log de GitHub Actions.
const visible = (texto) => texto.replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
function falla(mensaje) { throw new Error(`tokens.json: ${visible(mensaje)}`); }

function px(valor, donde) {
  const m = PX.exec(String(valor));
  if (!m) falla(`${donde}: «${valor}» debe ser una longitud entera en px`);
  const n = Number(m[1]);
  if (n > PX_MAXIMO) falla(`${donde}: ${valor} pasa del máximo de ${PX_MAXIMO}px`);
  return n;
}

function pxDecimal(valor, donde) {
  const m = PX_DECIMAL.exec(String(valor));
  if (!m || Number(m[1]) > PX_MAXIMO) falla(`${donde}: «${valor}» debe ser una longitud en px con hasta dos decimales`);
  return Number(m[1]);
}

function uso(valor, donde) {
  if (valor === undefined) return "";
  if (typeof valor !== "string" || !UNA_LINEA.test(valor)) falla(`${donde}: la nota de uso debe ser texto de una sola línea`);
  if (valor.length > USO_MAXIMO) falla(`${donde}: la nota de uso pasa de ${USO_MAXIMO} caracteres`);
  return valor;
}

function peso(valor, donde) {
  if (!Number.isInteger(valor) || valor < 1 || valor > 1000) falla(`${donde}: el peso «${valor}» debe ser un entero entre 1 y 1000`);
  return valor;
}

function familias(valor) {
  const vistos = new Map();
  for (const [clave, pila] of Object.entries(valor)) {
    nombreValido(clave, vistos);
    const partes = String(pila).split(",").map((p) => p.trim());
    if (partes.length > FUENTES_MAXIMO || !partes.every((p) => FUENTE.test(p))) {
      falla(`familia ${clave}: «${pila}» debe ser una lista de hasta ${FUENTES_MAXIMO} nombres: "Con Espacios" o una-palabra`);
    }
  }
  return valor;
}

/** vistos: Map de nombre convertido (PascalCase) → nombre original, compartido por una familia de nombres. */
function nombreValido(nombre, vistos) {
  if (!NOMBRE.test(String(nombre))) falla(`nombre inválido «${nombre}» (kebab-case en minúsculas)`);
  if (RESERVADOS.has(nombre)) falla(`nombre reservado «${nombre}» (choca con el código generado)`);
  const clave = pascal(nombre);
  if (vistos.has(clave)) {
    falla(vistos.get(clave) === nombre ? `nombre repetido «${nombre}»` : `los nombres «${vistos.get(clave)}» y «${nombre}» chocan al convertirse (${clave})`);
  }
  vistos.set(clave, nombre);
  return nombre;
}

function color(token, vistos) {
  const nombre = nombreValido(token.name, vistos);
  const valor = token.value ?? {};
  const de = (tema, etiqueta) => {
    if (valor[tema] === undefined) falla(`el color ${nombre} no tiene valor para el tema ${etiqueta}`);
    try { leerHex(valor[tema]); } catch { falla(`el color ${nombre} (${etiqueta}): «${valor[tema]}» no es #rrggbb`); }
    return valor[tema].toLowerCase();
  };
  return { nombre, claro: de("light", "claro"), oscuro: de("dark", "oscuro"), uso: uso(token.usage, nombre) };
}

function longitudes(familia, clave, vistos) {
  if (!Array.isArray(familia?.tokens)) falla(`falta la lista ${clave}.tokens`);
  return familia.tokens.map((t) => {
    const nombre = nombreValido(t.name, vistos);
    if (nombre.startsWith("texto-")) falla(`${nombre}: el prefijo texto- es de los tamaños de texto en arcanos_dimens.xml`);
    return { nombre, valor: px(t.value, nombre), uso: uso(t.usage, nombre) };
  });
}

function estilos(type) {
  if (!type?.families || !Array.isArray(type.groups)) falla("falta type.families o type.groups");
  const pilas = familias(type.families);
  const lista = [];
  const vistos = new Map();
  for (const grupo of type.groups) {
    if (!Array.isArray(grupo.styles)) falla(`el grupo de texto ${grupo.name} no tiene styles`);
    for (const s of grupo.styles) {
      const familia = s.family ?? grupo.family;
      if (!Object.hasOwn(pilas, familia)) falla(`el estilo ${s.name} usa la familia «${familia}», que no está en type.families`);
      lista.push({
        grupo: grupo.name, nombre: nombreValido(s.name, vistos), familia,
        tamano: px(s.fontSize, s.name), linea: px(s.lineHeight, s.name),
        peso: peso(s.fontWeight, s.name), espaciado: s.letterSpacing ? pxDecimal(s.letterSpacing, s.name) : 0,
        uso: uso(s.usage, s.name),
      });
    }
  }
  return { familias: pilas, lista };
}

export function leerTokens(json) {
  if (!Number.isInteger(json?.version) || json.version < 1) falla("la versión debe ser un entero positivo");
  if (!json.color || !Array.isArray(json.color.tokens)) falla("falta la sección color");
  if (!Array.isArray(json.color.themes)) falla("color.themes debe tener los temas light y dark");
  const temas = json.color.themes.map((t) => t.id);
  if (!temas.includes("light") || !temas.includes("dark")) falla("color.themes debe tener los temas light y dark");

  const vistos = new Map();
  const colores = json.color.tokens.map((t) => color(t, vistos));
  const { familias, lista } = estilos(json.type);
  return {
    version: json.version,
    colores,
    familias,
    estilos: lista,
    espacios: longitudes(json.spacing, "spacing", vistos),
    radios: longitudes(json.radius, "radius", vistos),
    tamanos: longitudes(json.tamano, "tamano", vistos),
  };
}
