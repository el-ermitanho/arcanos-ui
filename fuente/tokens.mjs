// Frontera: valida tokens.json y lo convierte en un modelo simple.
// Todo lo que pasa de aquí ya es válido; las salidas no vuelven a revisar.

import { leerHex } from "./color.mjs";

const NOMBRE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const PX = /^(\d+(?:\.\d+)?)px$/;

function falla(mensaje) { throw new Error(`tokens.json: ${mensaje}`); }

function px(valor, donde) {
  const m = PX.exec(String(valor));
  if (!m) falla(`${donde}: «${valor}» debe ser una longitud en px`);
  return Number(m[1]);
}

function nombreValido(nombre, vistos) {
  if (!NOMBRE.test(String(nombre))) falla(`nombre inválido «${nombre}» (kebab-case en minúsculas)`);
  if (vistos.has(nombre)) falla(`nombre repetido «${nombre}»`);
  vistos.add(nombre);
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
  return { nombre, claro: de("light", "claro"), oscuro: de("dark", "oscuro"), uso: token.usage ?? "" };
}

function longitudes(familia, clave, vistos) {
  if (!Array.isArray(familia?.tokens)) falla(`falta la lista ${clave}.tokens`);
  return familia.tokens.map((t) => {
    const nombre = nombreValido(t.name, vistos);
    return { nombre, valor: px(t.value, nombre), uso: t.usage ?? "" };
  });
}

function estilos(type) {
  if (!type?.families || !Array.isArray(type.groups)) falla("falta type.families o type.groups");
  const familias = type.families;
  const lista = [];
  const vistos = new Set();
  for (const grupo of type.groups) {
    if (!Array.isArray(grupo.styles)) falla(`el grupo de texto ${grupo.name} no tiene styles`);
    for (const s of grupo.styles) {
      const familia = s.family ?? grupo.family;
      if (!(familia in familias)) falla(`el estilo ${s.name} usa la familia «${familia}», que no está en type.families`);
      lista.push({
        grupo: grupo.name, nombre: nombreValido(s.name, vistos), familia,
        tamano: px(s.fontSize, s.name), linea: px(s.lineHeight, s.name),
        peso: Number(s.fontWeight), espaciado: s.letterSpacing ? px(s.letterSpacing, s.name) : 0,
        uso: s.usage ?? "",
      });
    }
  }
  return { familias, lista };
}

export function leerTokens(json) {
  if (!Number.isInteger(json?.version) || json.version < 1) falla("la versión debe ser un entero positivo");
  if (!json.color || !Array.isArray(json.color.tokens)) falla("falta la sección color");
  if (!Array.isArray(json.color.themes)) falla("color.themes debe tener los temas light y dark");
  const temas = json.color.themes.map((t) => t.id);
  if (!temas.includes("light") || !temas.includes("dark")) falla("color.themes debe tener los temas light y dark");

  const vistos = new Set();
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
