#!/usr/bin/env node
// Uso:
//   node generar.mjs                      escribe salidas/ desde tokens.json
//   node generar.mjs --revisar            falla si salidas/ no está al día (para el CI)
//   node generar.mjs --tokens <ruta> --salida <carpeta>   (lo usa la tarea de Gradle)

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { generar } from "./fuente/generador.mjs";

const aqui = dirname(fileURLToPath(import.meta.url));

function opcion(args, nombre, porDefecto) {
  const i = args.indexOf(nombre);
  return i >= 0 && args[i + 1] ? resolve(args[i + 1]) : porDefecto;
}

function principal(args) {
  const tokens = opcion(args, "--tokens", join(aqui, "tokens.json"));
  const salida = opcion(args, "--salida", join(aqui, "salidas"));
  const archivos = generar(readFileSync(tokens, "utf8"));

  if (args.includes("--revisar")) {
    const viejos = Object.entries(archivos)
      .filter(([ruta, texto]) => !existsSync(join(salida, ruta)) || readFileSync(join(salida, ruta), "utf8") !== texto)
      .map(([ruta]) => ruta);
    if (viejos.length) {
      console.error(`salidas/ no está al día con tokens.json. Corre «node generar.mjs». Cambian:\n  ${viejos.join("\n  ")}`);
      return 1;
    }
    console.log(`salidas/ al día (${Object.keys(archivos).length} archivos).`);
    return 0;
  }

  for (const [ruta, texto] of Object.entries(archivos)) {
    mkdirSync(dirname(join(salida, ruta)), { recursive: true });
    writeFileSync(join(salida, ruta), texto);
  }
  console.log(`Generados ${Object.keys(archivos).length} archivos en ${salida}`);
  return 0;
}

try {
  process.exitCode = principal(process.argv.slice(2));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
