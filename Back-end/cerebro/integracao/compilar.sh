#!/usr/bin/env bash
set -euo pipefail
aqui="$(cd "$(dirname "$0")" && pwd)"
modulos="$(cd "$aqui/../.." && pwd)"
saida="${1:-$aqui/../out}"
fontes=()
while IFS= read -r -d '' fonte; do
  fontes+=("$fonte")
done < <(find "$modulos" -type f -name '*.java' -print0)
javac --release 17 -encoding UTF-8 -d "$saida" "${fontes[@]}"
java -Dfile.encoding=UTF-8 -cp "$saida" integracao.TesteIntegracao
