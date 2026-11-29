@echo off
rem Compila motor + itens + encontros + integracao e roda TODOS os testes. Rode de dentro desta pasta.
if exist out rmdir /s /q out
mkdir out
dir /s /b engine\src\*.java itens\src\*.java encontros\src\*.java integracao\src\*.java > fontes.txt
javac -encoding UTF-8 -d out @fontes.txt || exit /b 1
for %%T in (markofbalance.engine.teste.TestesBatalha testes.TesteServicoEncontro testes.TesteBatalhaEmAndamento com.ousia.TesteItensDoJogo integracao.TesteIntegracao) do (
  echo == %%T
  java -Dstdout.encoding=UTF-8 -cp out %%T
)
del fontes.txt
