package integracao;

import java.util.Scanner;

import controle.ControladorEncontro;
import markofbalance.engine.Batalha;
import markofbalance.engine.ResultadoFuga;
import markofbalance.engine.simulacao.AtaquesSimulados;
import markofbalance.engine.simulacao.CombatenteSimulado;
import markofbalance.engine.simulacao.FugaSimulada;
import markofbalance.engine.simulacao.IASimulada;
import markofbalance.engine.teste.SistemaBatalha;
import modelo.EntidadeMundo;
import modelo.Inimigo;
import servico.ServicoEncontro;

import com.ousia.Inventory;
import com.ousia.ItensDoJogo;
import com.ousia.EfeitosDoHeroi;

/**
 * Primeira "jogada completa" no terminal, com os módulos de encontros, itens e motor ligados
 * (personagens, ataques, fuga e IA ainda são simulações). Execute e jogue pelo teclado:
 * o jogador anda até perto de um lobo, a batalha começa, e o resultado volta ao mundo.
 */
public class DemoEncontroBatalha {
    public static void main(String[] args) {
        Scanner teclado = new Scanner(System.in);
        Inventory inventario = new Inventory(30);
        inventario.add("pocao", 2);
        CombatenteSimulado heroi = new CombatenteSimulado("Herói", 60, 5);

        IniciadorDeBatalhaMotor iniciador = new IniciadorDeBatalhaMotor(
            encontro -> new Batalha(heroi, new CombatenteSimulado(encontro.getInimigo().getNome(), 30, 1),
                new AtaquesSimulados(10), new ItensDoJogo(inventario, new HeroiDaDemo(heroi)),
                new FugaSimulada(ResultadoFuga.SUCESSO), new IASimulada()),
            (batalha, aoTerminar) -> {
                SistemaBatalha.executar(batalha, teclado, System.out);
                aoTerminar.run();
            });
        ServicoEncontro servico = new ServicoEncontro(iniciador);
        iniciador.aoFinalizar(servico::finalizarBatalha);

        ControladorEncontro controlador = new ControladorEncontro(servico);
        controlador.cadastrarEntidade(new EntidadeMundo("LOBO", "FLORESTA", 5, 5, 3, new Inimigo("LOBO", "Lobo", 1)));

        System.out.println("O jogador se aproxima de um lobo...");
        System.out.println(controlador.verificarPresenca("J1", 5, 6, "FLORESTA"));
        System.out.println("\nDe volta ao mapa, o jogador continua no mesmo lugar...");
        System.out.println(controlador.verificarPresenca("J1", 5, 6, "FLORESTA"));
    }

    /** Liga o herói simulado ao módulo de itens (o jogo real faz isso sobre o Personagem). */
    private static class HeroiDaDemo implements EfeitosDoHeroi {
        private final CombatenteSimulado heroi;

        HeroiDaDemo(CombatenteSimulado heroi) { this.heroi = heroi; }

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
