#!/bin/sh
# Compila motor + itens + encontros + integração e roda TODOS os testes. Rode de dentro desta pasta.
set -e
rm -rf out && mkdir out
javac -encoding UTF-8 -d out $(find engine/src itens/src encontros/src integracao/src -name '*.java')
for t in markofbalance.engine.teste.TestesBatalha testes.TesteServicoEncontro testes.TesteBatalhaEmAndamento \
         com.ousia.TesteItensDoJogo integracao.TesteIntegracao; do
  echo "== $t"; java -Dstdout.encoding=UTF-8 -cp out $t | tail -1
done
