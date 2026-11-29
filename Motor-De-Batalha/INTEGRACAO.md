# Mark of Balance — Motor de Batalha e integração dos módulos

Pacote: `markofbalance.engine` (motor e contratos). Este guia diz o que cada integrante deve implementar
e como o motor reage quando algo dá errado.

## Estrutura de pacotes (combinada com o grupo)

| Pacote | Conteúdo | Quem mexe |
|---|---|---|
| `markofbalance.engine` | `Batalha` (motor) e os contratos: `Combatente`, `SistemaAtaques`, `SistemaItens`, `SistemaFuga`, `IAInimigo`, `ResultadoAcao`, `EventoBatalha`, `OpcaoAcao`, `AcaoInimiga`, `TipoAtaque`... | Dono do motor (mudar contrato = avisar todos) |
| `markofbalance.engine.simulacao` | Stubs para teste | Dono do motor; descartáveis |
| `markofbalance.engine.teste` | `SistemaBatalha` (terminal) e `TestesBatalha` | Dono do motor |
| `markofbalance.model` | Personagem, Guerreiro, Mago, Arqueiro, Inimigo, Ataque, CalculadoraDeBatalha... | Dono do modelo |
| `markofbalance.app` | `Main` | Dono do jogo principal |

Quem integra precisa de um único import: `import markofbalance.engine.Combatente;` (e os demais contratos do mesmo pacote).

## O que cada módulo implementa

| Módulo | Interface | O motor chama |
|---|---|---|
| Personagens | `Combatente` | `getNome()`, `estaVivo()`, `getVelocidade()` |
| Ataques/cálculos | `SistemaAtaques` | `listarAtaques(usuario, tipo)` (**para o jogador E para o inimigo**), `executar(usuario, alvo, tipo, idAtaque)` |
| Itens/inventário | `SistemaItens` | `listarItens(usuario)`, `usar(usuario, oponente, idItem)` |
| Regras (fuga) | `SistemaFuga` | `tentarFuga(jogador, inimigo)` → `NAO_PERMITIDA` / `FALHOU` / `SUCESSO` |
| IA | `IAInimigo` | `escolherAcao(inimigo, jogador)` → `AcaoInimiga` |

`Personagem` já tem `getNome()`, `estaVivo()` e `getVelocidade()`: basta `public abstract class Personagem implements Combatente`.

### Categorias de ataque
`TipoAtaque` = `SIMPLES`, `PESADO`, `ESPECIAL` (as mesmas do modelo). O menu "Atacar" mostra as três e,
dentro de cada uma, a lista devolvida por `listarAtaques`.

### Regras para quem devolve `ResultadoAcao`
- `executada(...)`: ação válida que **consome** o turno (padrão para ataques e itens usados).
- `semConsumirTurno(...)`: ação válida que não gasta o turno.
- `invalida(motivo)`: ação recusada; o turno **não** passa e o jogador continua no mesmo menu.
- **Nunca devolva `null`** (nem `ResultadoFuga` nulo, nem eventos nulos dentro do resultado): vira erro de integração.
- Os efeitos (dano, cura, gasto de estamina) acontecem dentro do seu módulo. O motor só lê `estaVivo()`.
- **A estamina deve ser gasta mesmo quando o ataque erra.**
- O módulo **não imprime nada**: devolve `EventoBatalha` com o texto/tipo para a interface mostrar.

### "Recuperar Fôlego" (sem estamina)
Em vez de devolver `null`, o personagem/IA usa a ação **"Recuperar Fôlego"** (dano 0, custo 0). Para o motor ela é
um ataque comum: precisa aparecer em `listarAtaques` (é conferida contra essa lista) e ser executada por
`SistemaAtaques.executar` (que devolve `executada(...)` e recupera a estamina).

### Regras para a IA (`IAInimigo`)
- Devolva sempre uma `AcaoInimiga` com tipo e **id preenchido** e que exista em `listarAtaques(inimigo, tipo)`.
- `null`, id vazio, ataque fora da lista, resultado nulo ou recusado do módulo de ataques → o motor emite
  `ERRO_INTEGRACAO` e o inimigo **perde o turno** (a vez volta ao jogador).

## Regras da batalha que a interface deve conhecer

| Situação | O que o motor faz |
|---|---|
| Quem começa | Quem tiver **maior velocidade** (`getVelocidade()`); empate: o jogador. Se o inimigo começa, a interface chama `executarTurnoInimigo()` antes de liberar o menu. |
| Limite de turnos | **30 rodadas** (jogador e inimigo agem uma vez = 1 rodada; até 60 ações). Ao atingir o limite a batalha termina em **`DERROTA` por exaustão** (evento `BATALHA_ENCERRADA` com a mensagem). Morte no último turno tem prioridade. Menus, "voltar" e ações inválidas não contam turno; o turno do inimigo que falhou conta. O limite pode ser trocado pelo construtor de 7 parâmetros. |
| `iniciar()` com jogador e/ou inimigo derrotado | Recusa: evento `ACAO_INVALIDA`, batalha **não** começa. Use `foiIniciada()`. |
| Ação fora do turno, no menu errado ou depois do fim | Evento `ACAO_INVALIDA`; nada muda. Nunca lança exceção. |
| Módulo devolve `null` em ação do jogador ou na fuga | Evento `ERRO_INTEGRACAO`; **não** consome turno; continua no mesmo menu. |
| Evento `null` dentro de um resultado | Descartado, com `ERRO_INTEGRACAO`; o resto vale. |
| `listarAtaques` / `listarItens` do motor | Cópia somente-leitura; lista nula vira vazia. |
| Fim | `VITORIA`, `DERROTA` ou `FUGA` fica fixo; toda ação nova é recusada. Se os dois morrerem juntos, `DERROTA`. |

`getEstado()` devolve `EM_ANDAMENTO` também **antes** de iniciar; para distinguir use `foiIniciada()`.

## Como a interface/Main usa o motor

```java
// antes: heroi.restaurar();  inimigo.escalonar(totalMelhorias);   (responsabilidade do jogo principal)
Batalha b = new Batalha(jogador, inimigo, ataques, itens, fuga, ia);  // objetos diferentes
List<EventoBatalha> ev = b.iniciar();
if (!b.foiIniciada()) { /* mostrar o motivo e não abrir a batalha */ }

while (b.batalhaAtiva()) {
    if (b.ehTurnoInimigo()) { mostrar(b.executarTurnoInimigo()); continue; }
    // Menus:  b.abrirMenuAtaques(), b.abrirMochila(), b.voltarMenuPrincipal()
    // Ações:  b.escolherAtaque(tipo, id), b.usarItem(id), b.tentarFugir()
    // Listas: b.listarAtaques(tipo), b.listarItens()
    // Consultas: b.getEstado(), b.getTurno(), b.getMenuAtual()
}
// ao fim: b.getEstado() é VITORIA, DERROTA ou FUGA
```

- O motor **não imprime nada**. Cada `EventoBatalha` tem `getTipo()` (para animar) e `getTexto()`.
- Tipos de evento: `BATALHA_INICIADA`, `TURNO_JOGADOR`, `TURNO_INIMIGO`, `MENU_ALTERADO`, `ACAO_INVALIDA`, `FUGA`,
  `BATALHA_ENCERRADA`, `MENSAGEM` e `ERRO_INTEGRACAO` (falha entre módulos; se usar `switch`, trate-o).
- A `Main` não deve ter um laço de combate próprio: o fluxo da batalha é do motor.

## Compilar e testar (a partir da pasta que contém `src`)

Linux/macOS:
```
javac -encoding UTF-8 -d out $(find src -name '*.java')
```
Windows (cmd):
```
dir /s /b src\*.java > fontes.txt
javac -encoding UTF-8 -d out @fontes.txt
```
Depois:
```
java -cp out markofbalance.engine.teste.TestesBatalha     # testes automáticos (sem dependências)
java -cp out markofbalance.engine.teste.SistemaBatalha    # jogo de teste no terminal
```
A pasta `out` e o `fontes.txt` não devem ir para o GitHub.

## Trocar as simulações pelos módulos reais

Em `SistemaBatalha` (e na `Main`), troque os construtores de `markofbalance.engine.simulacao.*` pelas
implementações reais dos contratos. `Batalha.java` não muda.

---

# Integração dos módulos (motor + itens + encontros)

## Layout desta pasta

| Pasta | Conteúdo | Dono |
|---|---|---|
| `engine/src` | Motor de batalha, contratos, simulações e testes (`markofbalance.engine...`) | Motor |
| `itens/src/main/java` | Inventário, loja, save e o novo `ItensDoJogo` (`com.ousia`) | Itens |
| `itens/src/test/java` | `TesteItensDoJogo` | Itens |
| `encontros/src` | Encontros: `modelo`, `controle`, `servico`, `testes` (+ `Principal`) | Encontros |
| `integracao/src` | `IniciadorDeBatalhaMotor` (liga encontros ao motor), demo e testes de ponta a ponta | Quem monta o jogo |

Os pacotes de cada módulo foram **mantidos como estão**: a unificação (por exemplo, `markofbalance.*`) fica com
o integrante que juntará tudo na `main`. Requisito de versão: o módulo de itens usa recursos do **Java 14 ou
mais novo** (`switch` com `->`, `isBlank`, `Path.of`); o motor e os encontros compilam em versões mais antigas.

## O fluxo de uma batalha

```
front-end --verificarPresenca--> ControladorEncontro -> ServicoEncontro (sorteia/detecta o encontro)
    -> IniciadorDeBatalhaMotor.iniciar(encontro)
         -> FabricaDeBatalha.criar(encontro)        (monta Batalha: herói, inimigo e módulos)  [Main/integrador]
         -> TelaDeBatalha.abrir(batalha, aoTerminar) (terminal ou interface 2D conduz a Batalha)
    ... a batalha acontece (motor) ...
         -> aoTerminar.run()
    -> ServicoEncontro.finalizarBatalha(VITORIA | DERROTA | FUGA | CANCELADA)
```
Montagem (3 linhas):
```java
IniciadorDeBatalhaMotor iniciador = new IniciadorDeBatalhaMotor(fabrica, tela);
ServicoEncontro servico = new ServicoEncontro(iniciador);
iniciador.aoFinalizar(servico::finalizarBatalha);
```
Enquanto uma batalha está em andamento o serviço **não inicia outra**; em `VITORIA` o gatilho ou a entidade
que causou o encontro sai do mundo; em `DERROTA`, `FUGA` e `CANCELADA` ele continua (decisão do grupo, ver abaixo).
O front-end informa o fim da batalha com `ControladorEncontro.finalizarBatalha("VITORIA")`.

## Módulo de itens no motor (`ItensDoJogo`)

`new ItensDoJogo(inventory, efeitosDoHeroi)` implementa `SistemaItens`. O herói é ligado por `EfeitosDoHeroi`
(5 métodos: vida atual/máxima, `curar` que devolve o quanto curou, `estaminaIncompleta`, `recuperarEstamina`).
Quem tem o `Personagem` real escreve essa ponte (ver `TesteItensDoJogo.HeroiSobreCombatente` e
`DemoEncontroBatalha.HeroiDaDemo`). Itens inválidos, sem estoque ou sem efeito não gastam turno nem item.

## Compilar e testar tudo

Linux/macOS: `sh compilar-e-testar.sh`. Windows: `compilar-e-testar.bat` (se o caminho da pasta tiver espaços,
use uma pasta sem espaços). Jogada completa no terminal: `java -cp out integracao.DemoEncontroBatalha`.
