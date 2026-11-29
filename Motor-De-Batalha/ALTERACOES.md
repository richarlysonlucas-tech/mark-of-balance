# O que foi alterado, por responsável

Nada de pacotes foi mexido (a unificação será feita por quem juntar tudo na `main`).
Todos os testes anteriores continuam passando. Para ver cada mudança, compare com a versão original.

## Motor de batalha (engine)
- `simulacao/ItensSimulados`: agora espelha o catálogo real de batalha (`pocao` = Poção Vital, cura 40; e
  `pocao_estamina`), em vez das 6 poções antigas.
- `teste/TestesBatalha`: 7 verificações ajustadas aos novos ids e quantidades (216 OK, sem remoções).

## Colaborador de ENCONTROS (`encontros/src`)
Problema encontrado: nada avisava o sistema de encontros quando a batalha terminava. Com isso, uma nova
chamada de `verificar` podia iniciar outra batalha por cima da primeira, e o inimigo vencido (entidade ou
gatilho) continuava no mundo e disparava o encontro para sempre.
- `modelo/ResultadoEncontro` (NOVO): `VITORIA`, `DERROTA`, `FUGA`, `CANCELADA`.
- `servico/ServicoEncontro`: guarda a batalha em andamento (não inicia outra enquanto ela existe);
  `finalizarBatalha(resultado)` libera o serviço e, em VITORIA, remove o gatilho/entidade que causou o
  encontro; `batalhaEmAndamento()`; se o iniciador lançar erro o serviço não fica travado;
  `getInimigosPossiveis()` (que copia a lista) passou a ser chamado uma vez só.
- `controle/ControladorEncontro`: novo `finalizarBatalha(String)` para o front-end informar o fim; durante
  uma batalha, `verificarPresenca` responde `SEM_ENCONTRO` com a mensagem "Há uma batalha em andamento.".
- `testes/TesteBatalhaEmAndamento` (NOVO, 31 verificações). Os 19 testes originais passam sem alteração.
- Ainda do colaborador, não mexi: `IniciadorDeBatalhaConsole` continua como demo; o nome `modelo.Inimigo`
  conflita com a classe de inimigo da batalha (sugestão: renomear para `InimigoDoMundo`).

## Colaborador de ITENS (`itens/src`)
- `ItensDoJogo` (NOVO): implementa `SistemaItens`, a peça que o motor chama (lista só consumíveis com estoque;
  usar valida, remove 1 e devolve o resultado; nada imprime; inválido não gasta turno).
- `EfeitosDoHeroi` (NOVO): interface de 5 métodos para ligar a vida e a estamina do herói real.
- `Item`: campo novo `staminaFraction` (o construtor antigo continua funcionando).
- `Items`: item novo `pocao_estamina` (PROPOSTA de preço 30/15 e 100% de estamina: o grupo ainda não fechou).
- `Main`: só a lista de IDs da loja ganhou `pocao_estamina`.
- `test/.../TesteItensDoJogo` (NOVO, 52 verificações).
- Já corrigido por ele antes (conferi): vender equipamento equipado, `getTotalPower`, `getItems()` protegido,
  `Recompensas` extraída.

## Integração (`integracao/src`) — NOVO
- `IniciadorDeBatalhaMotor`: implementa `IniciadorDeBatalha`; monta a batalha, entrega à tela e devolve o resultado.
- `DemoEncontroBatalha`: jogada completa no terminal. `TesteIntegracao`: 33 verificações de ponta a ponta.

## Ainda pendente (precisa de dados ou de decisão)
1. **`Player` ainda guarda a vida do herói** (`MAX_HEALTH = 100`, `heal`, `setHealth` com mínimo 1). A vida deve
   existir só no `Personagem`; falta ver o `Personagem`/`Heroi` atual para ligar `EfeitosDoHeroi`, o menu de
   itens do hub e o save.
2. `CalculadoraDeBatalha` ainda precisa implementar `SistemaAtaques`; a `IAInimigo` e a `SistemaFuga` reais
   (e a `FabricaDeBatalha`: converter `modelo.Inimigo` id+nível em inimigo de batalha, usando `escalonar`).
3. Decisões do grupo: preço/percentual da Poção de Estamina; o que acontece na DERROTA e na FUGA perto do
   inimigo (hoje um novo encontro pode começar logo em seguida; sugestão: tempo de proteção); como o poder
   do equipamento entra no cálculo; frequência da chamada de `verificarPresenca` (uma vez por passo, não por
   quadro, pois a chance de encontro é sorteada a cada chamada).
