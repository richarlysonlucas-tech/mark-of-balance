package integracao;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.io.UnsupportedEncodingException;
import java.util.Scanner;

import com.ousia.EfeitosDoHeroi;
import com.ousia.Inventory;
import com.ousia.ItensDoJogo;
import controle.ControladorEncontro;
import integracao.IniciadorDeBatalhaMotor.FabricaDeBatalha;
import integracao.IniciadorDeBatalhaMotor.TelaDeBatalha;
import markofbalance.engine.Batalha;
import markofbalance.engine.EstadoBatalha;
import markofbalance.engine.ResultadoFuga;
import markofbalance.engine.simulacao.AtaquesSimulados;
import markofbalance.engine.simulacao.CombatenteSimulado;
import markofbalance.engine.simulacao.FugaSimulada;
import markofbalance.engine.simulacao.IASimulada;
import markofbalance.engine.teste.SistemaBatalha;
import modelo.EntidadeMundo;
import modelo.Inimigo;
import modelo.Jogador;
import modelo.ResultadoEncontro;
import servico.ServicoEncontro;

/**
 * Testes de ponta a ponta: sistema de encontros + módulo de itens + motor de batalha,
 * com o terminal como tela e simulações para personagens, ataques, fuga e IA.
 */
public class TesteIntegracao {
    private static int ok = 0;

    public static void main(String[] args) {
        vitoriaRemoveAEntidade();
        fugaMantemAEntidade();
        derrotaMantemAEntidade();
        itemUsadoDentroDaBatalha();
        telaAssincronaNaoPermiteBatalhaSobreposta();
        batalhaRecusadaViraCancelada();
        resultadoEhInformadoUmaSoVez();
        montagemIncorretaNaoTravaOServico();
        contratoJsonDePontaAPonta();
        System.out.println(ok + " verificações de integração OK.");
    }

    private static void vitoriaRemoveAEntidade() {
        Cenario c = new Cenario(100, 10, ResultadoFuga.SUCESSO, "1\n1\n1\n");
        verificar(c.servico.verificar(c.jogador).ocorreu(), "A aproximação deveria causar o encontro.");
        verificar(c.texto().contains("Resultado final: VITORIA"), "A batalha deveria terminar em vitória.");
        verificar(c.batalhasCriadas == 1, "Deveria ter montado uma batalha.");
        verificar(!c.servico.batalhaEmAndamento(), "O serviço deveria estar livre depois da vitória.");
        verificar(!c.servico.verificar(c.jogador).ocorreu(), "O lobo vencido não deveria voltar.");
        verificar(c.batalhasCriadas == 1, "Não deveria haver nova batalha.");
    }

    private static void fugaMantemAEntidade() {
        Cenario c = new Cenario(100, 100, ResultadoFuga.SUCESSO, "3\n");
        c.servico.verificar(c.jogador);
        verificar(c.texto().contains("Resultado final: FUGA"), "A batalha deveria terminar em fuga.");
        verificar(c.servico.verificar(c.jogador).ocorreu(), "Depois de fugir, o inimigo continua no mundo.");
        verificar(c.batalhasCriadas == 2, "Um novo encontro deveria ter montado outra batalha.");
    }

    private static void derrotaMantemAEntidade() {
        Cenario c = new Cenario(5, 100, ResultadoFuga.SUCESSO, "1\n1\n1\n");
        c.servico.verificar(c.jogador);
        verificar(c.texto().contains("Resultado final: DERROTA"), "A batalha deveria terminar em derrota.");
        verificar(!c.servico.batalhaEmAndamento(), "O serviço deveria estar livre depois da derrota.");
        verificar(c.servico.verificar(c.jogador).ocorreu(), "Depois da derrota, o inimigo continua no mundo.");
    }

    private static void itemUsadoDentroDaBatalha() {
        // Mochila -> item 1 (poção) gasta o turno; o inimigo ataca; depois foge.
        Cenario c = new Cenario(60, 100, ResultadoFuga.SUCESSO, "2\n1\n3\n");
        c.inventario.add("pocao", 1);
        c.servico.verificar(c.jogador);
        verificar(c.inventario.getQuantity("pocao") == 0, "A poção deveria ter sido gasta no inventário real.");
        verificar(c.heroi.getPv() == 90, "60 + 40 de cura - 10 do ataque do inimigo = 90.");
        verificar(c.texto().contains("Resultado final: FUGA"), "Depois da poção, a fuga deveria encerrar a batalha.");
    }

    private static void telaAssincronaNaoPermiteBatalhaSobreposta() {
        // Como na interface 2D: a tela só avisa o fim mais tarde.
        final Runnable[] fim = new Runnable[1];
        final Batalha[] batalha = new Batalha[1];
        final int[] criadas = new int[1];
        IniciadorDeBatalhaMotor iniciador = new IniciadorDeBatalhaMotor(encontro -> {
            criadas[0]++;
            batalha[0] = batalhaSimples(100, 100, ResultadoFuga.SUCESSO);
            return batalha[0];
        }, (b, aoTerminar) -> fim[0] = aoTerminar);
        ServicoEncontro servico = new ServicoEncontro(iniciador);
        iniciador.aoFinalizar(servico::finalizarBatalha);
        servico.cadastrarEntidade(new EntidadeMundo("LOBO", "AREA_1", 5, 5, 3, new Inimigo("LOBO", "Lobo", 1)));

        verificar(servico.verificar(new Jogador("J1", 5, 6, "AREA_1")).ocorreu(), "O encontro deveria ocorrer.");
        verificar(!servico.verificar(new Jogador("J1", 5, 6, "AREA_1")).ocorreu(), "Não pode haver outra batalha enquanto a tela não termina.");
        verificar(criadas[0] == 1, "Só uma batalha deveria ter sido montada.");
        batalha[0].iniciar();
        batalha[0].tentarFugir();
        fim[0].run(); // a tela avisa que terminou
        verificar(!servico.batalhaEmAndamento(), "Depois do aviso da tela, o serviço fica livre.");
        verificar(servico.verificar(new Jogador("J1", 5, 6, "AREA_1")).ocorreu(), "Depois de fugir, o lobo volta a ser encontrado.");
        verificar(criadas[0] == 2, "O novo encontro deveria montar outra batalha.");
    }

    private static void batalhaRecusadaViraCancelada() {
        Cenario c = new Cenario(0, 100, ResultadoFuga.SUCESSO, "");
        verificar(c.servico.verificar(c.jogador).ocorreu(), "O encontro ocorre mesmo que a batalha seja recusada.");
        verificar(c.texto().contains("não pôde ser iniciada"), "O terminal deveria avisar que a batalha não iniciou.");
        verificar(!c.servico.batalhaEmAndamento(), "Batalha recusada não pode travar o serviço.");
        verificar(c.servico.verificar(c.jogador).ocorreu(), "CANCELADA não remove o inimigo do mundo.");
    }

    private static void resultadoEhInformadoUmaSoVez() {
        final Runnable[] fim = new Runnable[1];
        final Batalha[] batalha = new Batalha[1];
        final int[] avisos = new int[1];
        IniciadorDeBatalhaMotor iniciador = new IniciadorDeBatalhaMotor(encontro -> {
            batalha[0] = batalhaSimples(100, 100, ResultadoFuga.SUCESSO);
            return batalha[0];
        }, (b, aoTerminar) -> fim[0] = aoTerminar);
        iniciador.aoFinalizar(resultado -> avisos[0]++);
        iniciador.iniciar(encontroDeTeste());
        batalha[0].iniciar();
        batalha[0].tentarFugir();
        fim[0].run();
        fim[0].run();
        verificar(avisos[0] == 1, "O resultado deveria ser informado uma única vez.");
        verificar(IniciadorDeBatalhaMotor.converter(batalha[0]) == ResultadoEncontro.FUGA, "FUGA deveria ser traduzida para FUGA.");
        verificar(IniciadorDeBatalhaMotor.converter(batalhaSimples(100, 100, ResultadoFuga.SUCESSO)) == ResultadoEncontro.CANCELADA,
            "Batalha que não terminou deveria virar CANCELADA.");
        Batalha vencida = batalhaSimples(100, 10, ResultadoFuga.SUCESSO);
        vencida.iniciar();
        vencida.abrirMenuAtaques();
        vencida.escolherAtaque(markofbalance.engine.TipoAtaque.SIMPLES, "golpe");
        verificar(vencida.getEstado() == EstadoBatalha.VITORIA && IniciadorDeBatalhaMotor.converter(vencida) == ResultadoEncontro.VITORIA,
            "VITORIA deveria ser traduzida para VITORIA.");
    }

    private static void montagemIncorretaNaoTravaOServico() {
        IniciadorDeBatalhaMotor semDestino = new IniciadorDeBatalhaMotor(e -> batalhaSimples(100, 100, ResultadoFuga.SUCESSO), (b, f) -> { });
        ServicoEncontro servico = new ServicoEncontro(semDestino);
        servico.cadastrarEntidade(new EntidadeMundo("LOBO", "AREA_1", 5, 5, 3, new Inimigo("LOBO", "Lobo", 1)));
        boolean falhou = false;
        try { servico.verificar(new Jogador("J1", 5, 6, "AREA_1")); } catch (IllegalStateException e) { falhou = true; }
        verificar(falhou && !servico.batalhaEmAndamento(), "Sem aoFinalizar deve falhar sem travar o serviço.");

        IniciadorDeBatalhaMotor fabricaNula = new IniciadorDeBatalhaMotor(e -> null, (b, f) -> { });
        ServicoEncontro servico2 = new ServicoEncontro(fabricaNula);
        fabricaNula.aoFinalizar(servico2::finalizarBatalha);
        servico2.cadastrarEntidade(new EntidadeMundo("LOBO", "AREA_1", 5, 5, 3, new Inimigo("LOBO", "Lobo", 1)));
        falhou = false;
        try { servico2.verificar(new Jogador("J1", 5, 6, "AREA_1")); } catch (IllegalStateException e) { falhou = true; }
        verificar(falhou && !servico2.batalhaEmAndamento(), "Fábrica que devolve null deve falhar sem travar o serviço.");
    }

    private static void contratoJsonDePontaAPonta() {
        Cenario c = new Cenario(100, 10, ResultadoFuga.SUCESSO, "1\n1\n1\n");
        String primeira = c.controlador.verificarPresenca("J1", 5, 6, "AREA_1");
        verificar(primeira.contains("INICIAR_BATALHA") && primeira.contains("PROXIMIDADE_LOBO"),
            "A resposta ao front-end deveria iniciar a batalha e dizer a origem.");
        String segunda = c.controlador.verificarPresenca("J1", 5, 6, "AREA_1");
        verificar(segunda.contains("SEM_ENCONTRO") && !segunda.contains("em andamento"),
            "Depois da vitória, não há encontro nem batalha em andamento.");
    }

    // ------------------------------------------------------------------ montagem de teste

    private static Batalha batalhaSimples(int pvHeroi, int pvInimigo, ResultadoFuga fuga) {
        return new Batalha(new CombatenteSimulado("Herói", pvHeroi, 5), new CombatenteSimulado("Lobo", pvInimigo, 1),
            new AtaquesSimulados(10), new ItensDoJogo(new Inventory(30), new HeroiSobre(new CombatenteSimulado("X", 1))),
            new FugaSimulada(fuga), new IASimulada());
    }

    private static modelo.Encontro encontroDeTeste() {
        return modelo.Encontro.comEncontro(new Jogador("J1", 5, 6, "AREA_1"), new Inimigo("LOBO", "Lobo", 1));
    }

    private static void verificar(boolean condicao, String mensagem) {
        if (!condicao) {
            throw new AssertionError(mensagem);
        }
        ok++;
    }

    /** Monta o mundo, o motor e o terminal com entrada pronta. */
    private static class Cenario {
        final Inventory inventario = new Inventory(30);
        final CombatenteSimulado heroi;
        final ByteArrayOutputStream saida = new ByteArrayOutputStream();
        final ServicoEncontro servico;
        final ControladorEncontro controlador;
        final Jogador jogador = new Jogador("J1", 5, 6, "AREA_1");
        int batalhasCriadas = 0;

        Cenario(int pvHeroi, int pvInimigo, ResultadoFuga fuga, String entrada) {
            heroi = new CombatenteSimulado("Herói", pvHeroi, 5);
            FabricaDeBatalha fabrica = encontro -> {
                batalhasCriadas++;
                return new Batalha(heroi, new CombatenteSimulado(encontro.getInimigo().getNome(), pvInimigo, 1),
                    new AtaquesSimulados(10), new ItensDoJogo(inventario, new HeroiSobre(heroi)),
                    new FugaSimulada(fuga), new IASimulada());
            };
            TelaDeBatalha tela = (batalha, aoTerminar) -> {
                SistemaBatalha.executar(batalha, new Scanner(entrada), novoPrintStream(saida));
                aoTerminar.run();
            };
            IniciadorDeBatalhaMotor iniciador = new IniciadorDeBatalhaMotor(fabrica, tela);
            servico = new ServicoEncontro(iniciador);
            iniciador.aoFinalizar(servico::finalizarBatalha);
            controlador = new ControladorEncontro(servico);
            servico.cadastrarEntidade(new EntidadeMundo("LOBO", "AREA_1", 5, 5, 3, new Inimigo("LOBO", "Lobo", 1)));
        }

        String texto() {
            try {
                return saida.toString("UTF-8");
            } catch (UnsupportedEncodingException e) {
                throw new IllegalStateException(e);
            }
        }
    }

    private static PrintStream novoPrintStream(ByteArrayOutputStream destino) {
        try {
            return new PrintStream(destino, true, "UTF-8");
        } catch (UnsupportedEncodingException e) {
            throw new IllegalStateException(e);
        }
    }

    /** Liga o herói simulado ao módulo de itens, como o jogo real faz sobre o Personagem. */
    private static class HeroiSobre implements EfeitosDoHeroi {
        private final CombatenteSimulado heroi;

        HeroiSobre(CombatenteSimulado heroi) { this.heroi = heroi; }

        public int getVidaAtual() { return heroi.getPv(); }

        public int getVidaMaxima() { return 100; }

        public int curar(int quantidade) {
            int curado = Math.min(Math.max(0, quantidade), 100 - heroi.getPv());
            heroi.curar(curado);
            return curado;
        }

        public boolean estaminaIncompleta() { return false; }

        public void recuperarEstamina(double fracao) { }
    }
}
