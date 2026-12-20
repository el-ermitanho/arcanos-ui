// C# para apps de Windows (WinForms). Compatible con C# 5: sin propiedades de solo lectura
// con inicializador ni miembros con cuerpo de expresión.

import { leerHex } from "../color.mjs";
import { pascal, encabezado, unaLinea } from "../nombres.mjs";

// En Windows la letra del sistema se siente nativa (README, sección Plataformas).
export const FAMILIAS_WINDOWS = { sans: "Segoe UI Variable Text", carta: "Georgia", mono: "Cascadia Mono" };

const resumen = (texto, sangria) =>
  texto ? `${sangria}/// <summary>${unaLinea(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</summary>\n` : "";

function colores(t, clave) {
  return t.colores.map((c) => {
    const { r, g, b } = leerHex(c[clave]);
    return `${resumen(c.uso, "            ")}            public static readonly Color ${pascal(c.nombre)} = Color.FromArgb(255, ${r}, ${g}, ${b});`;
  }).join("\n");
}

const medidas = (nombre, lista) => `    /// <summary>Medidas en px (a 96 ppp).</summary>
    public static class ${nombre}
    {
${lista.map((m) => `${resumen(m.uso, "        ")}        public const int ${pascal(m.nombre)} = ${m.valor};`).join("\n")}
    }`;

const pt = (px) => Math.round(px * 0.75 * 100) / 100;

export function csharp(t, meta) {
  const estilos = t.estilos.map((e) =>
    `${resumen(e.uso, "        ")}        public static readonly ArcanosEstilo ${pascal(e.nombre)} = new ArcanosEstilo("${FAMILIAS_WINDOWS[e.familia] ?? FAMILIAS_WINDOWS.sans}", ${pt(e.tamano)}f, ${e.peso}, ${e.linea});`).join("\n");
  return { "windows/ArcanosColores.cs": `// ${encabezado(meta)}
using System.Drawing;

namespace Arcanos.UI
{
    /// <summary>Colores de Arcanos UI por tema.</summary>
    public static class ArcanosColores
    {
        public static class Claro
        {
${colores(t, "claro")}
        }

        public static class Oscuro
        {
${colores(t, "oscuro")}
        }
    }

${medidas("ArcanosEspacios", t.espacios)}

${medidas("ArcanosRadios", t.radios)}

${medidas("ArcanosTamanos", t.tamanos)}

    /// <summary>Un estilo de texto: familia, tamaño en puntos, peso y altura de línea en px.</summary>
    public sealed class ArcanosEstilo
    {
        public readonly string Familia;
        public readonly float TamanoPt;
        public readonly int Peso;
        public readonly int LineaPx;

        public ArcanosEstilo(string familia, float tamanoPt, int peso, int lineaPx)
        {
            Familia = familia;
            TamanoPt = tamanoPt;
            Peso = peso;
            LineaPx = lineaPx;
        }

        public bool Negrita { get { return Peso >= 600; } }
    }

    /// <summary>Estilos de texto de Arcanos UI.</summary>
    public static class ArcanosTipos
    {
${estilos}
    }
}
` };
}
