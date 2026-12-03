param([string]$Saida = (Join-Path $PSScriptRoot '..\out'))
$ErrorActionPreference = 'Stop'
$modulos = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$fontes = (Get-ChildItem -LiteralPath $modulos -Recurse -File -Filter '*.java').FullName
javac --release 17 -encoding UTF-8 -d $Saida $fontes
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
java '-Dfile.encoding=UTF-8' -cp $Saida integracao.TesteIntegracao
exit $LASTEXITCODE
