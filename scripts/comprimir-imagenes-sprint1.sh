#!/usr/bin/env bash
# Convierte las 9 portadas pesadas de /noticias a WebP optimizado (máx. 1600 px)
# y actualiza los nombres. Requiere cwebp (libwebp).
# Ejecutar desde la raíz del repositorio: bash scripts/comprimir-imagenes-sprint1.sh
set -euo pipefail

if ! command -v cwebp >/dev/null 2>&1; then
  echo "Falta cwebp. Instálalo con: brew install webp (Mac) o apt install webp (Linux)."
  echo "Alternativa sin instalar nada: usa https://squoosh.app (ver GUIA_SPRINT1.md)."
  exit 1
fi

convertir() {
  local src="$1"
  local dst="$2"
  if [[ -f "$src" ]]; then
    cwebp -q 80 -resize 1600 0 "$src" -o "$dst"
    echo "OK: $src -> $dst"
  else
    echo "SALTADO (no existe): $src"
  fi
}

convertir "public/images/DSC03852.JPG" "public/images/gelpack-tres-osos-planta.webp"
convertir "public/images/foto-principal.jpeg" "public/images/cadena-de-frio-vacunas-chile.webp"
convertir "public/images/portada_augusto.jpeg" "public/images/control-calidad-aenor-planta.webp"
convertir "public/images/gemini_generated_image_pn2g6jpn2g6jpn2g.jpeg" "public/images/sobre-termico-freddo-b2b.webp"
convertir "public/images/gemini_generated_image_ruldseruldseruld.jpeg" "public/images/caso-origenes-del-sur-gourmet.webp"
convertir "public/images/portada-hidromax-corregida.jpeg" "public/images/hidromax60-papel-absorbente.webp"
convertir "public/images/portada_horizontal.jpeg" "public/images/torneo-padel-chicureo-recuperacion.webp"
convertir "public/images/gemini_generated_image_xme9sgxme9sgxme9.jpeg" "public/images/padel-chicureo-eventos-frio.webp"
convertir "public/images/portada_horizontal_marea_alta_video3.jpg" "public/images/sobre-termico-freddo-supermercado.webp"

echo ""
echo "Listo. Ahora actualiza 'imagen_destacada' en cada noticia (ver GUIA_SPRINT1.md)."
echo "Verifica que ningún otro archivo use los JPG/JPEG antiguos antes de borrarlos."
