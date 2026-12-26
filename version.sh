#!/bin/sh
# Pone en index.html la versión de cada archivo según su contenido
cd "$(dirname "$0")" || exit 1
for f in css/app.css lib/supabase.js js/*.js; do
  v=$(sha256sum "$f" | cut -c1-8)
  sed -i "s#\"$f\(?v=[0-9a-f]*\)\{0,1\}\"#\"$f?v=$v\"#" index.html
done
