#!/usr/bin/env bash
# Revisa que una app use Arcanos UI y no defina colores ni tamaños de texto a mano.
# Uso: bash tema/arcanos-ui/plantilla-app/revisar-tema.sh [carpeta de código]   (por defecto app/src/main)
# Lo permitido vive en cualquier carpeta ui/tema/ (lo propio de la app que usa los tokens).
set -u
carpeta="${1:-app/src/main}"
raiz_tema="$(cd "$(dirname "$0")/.." && pwd)"
fallas=0

if [ ! -f "$raiz_tema/salidas/android/ArcanosTema.kt" ]; then
  echo "Falta el tema: no encuentro salidas/android/ArcanosTema.kt. ¿Se trajo el submódulo? (git submodule update --init)"
  exit 1
fi
if [ ! -d "$carpeta" ]; then
  echo "No existe la carpeta de código: $carpeta"
  exit 1
fi

revisar() { # $1 = patrón, $2 = explicación
  local hallazgos
  hallazgos="$(grep -rnE --include='*.kt' "$1" "$carpeta" | grep -v '/ui/tema/' || true)"
  if [ -n "$hallazgos" ]; then
    echo "$2:"
    echo "$hallazgos" | sed 's/^/  /'
    fallas=1
  fi
}

revisar 'Color\(0x[0-9A-Fa-f]+\)' "Colores a mano (usa MaterialTheme.colorScheme o Arcanos.colores)"
revisar '[0-9]\.sp\b' "Tamaños de texto a mano (usa MaterialTheme.typography o Arcanos.estilos)"

if [ "$fallas" -eq 0 ]; then
  echo "Tema de Arcanos UI: sin colores ni tamaños a mano en $carpeta."
fi
exit "$fallas"
