#!/usr/bin/env node
// Uso:
//   node generar.mjs              escribe salidas/ y docs/ desde tokens.json
//   node generar.mjs --revisar    falla si salidas/ o docs/ no están al día (para el CI)
//   node generar.mjs --tokens <ruta> --salida <carpeta> --pagina <carpeta>

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { generar, generarPagina } from "./fuente/generador.mjs";

const aqui = dirname(fileURLToPath(import.meta.url));

function opcion(args, nombre, porDefecto) {
  const i = args.indexOf(nombre);
  return i >= 0 && args[i + 1] ? resolve(args[i + 1]) : porDefecto;
}

function viejos(carpeta, archivos) {
  return Object.entries(archivos)
    .filter(([ruta, texto]) => !existsSync(join(carpeta, ruta)) || readFileSync(join(carpeta, ruta), "utf8") !== texto)
    .map(([ruta]) => join(carpeta, ruta).replaceAll("\\", "/"));
}

function escribir(carpeta, archivos) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    mkdirSync(dirname(join(carpeta, ruta)), { recursive: true });
    writeFileSync(join(carpeta, ruta), texto);
  }
}

function principal(args) {
  const texto = readFileSync(opcion(args, "--tokens", join(aqui, "tokens.json")), "utf8");
  const certificados = readFileSync(join(aqui, "fuente/recursos/fuentes_certs.xml"), "utf8");
  const destinos = [
    [opcion(args, "--salida", join(aqui, "salidas")), generar(texto, certificados)],
    [opcion(args, "--pagina", join(aqui, "docs")), generarPagina(texto)],
  ];
  const total = destinos.reduce((n, [, a]) => n + Object.keys(a).length, 0);

  if (args.includes("--revisar")) {
    const cambian = destinos.flatMap(([carpeta, archivos]) => viejos(carpeta, archivos));
    if (cambian.length) {
      console.error(`Las salidas no están al día con tokens.json. Corre «node generar.mjs». Cambian:\n  ${cambian.join("\n  ")}`);
      return 1;
    }
    console.log(`Salidas al día (${total} archivos).`);
    return 0;
  }

  for (const [carpeta, archivos] of destinos) escribir(carpeta, archivos);
  console.log(`Generados ${total} archivos en ${destinos.map(([c]) => c).join(" y ")}`);
  return 0;
}

try {
  process.exitCode = principal(process.argv.slice(2));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
