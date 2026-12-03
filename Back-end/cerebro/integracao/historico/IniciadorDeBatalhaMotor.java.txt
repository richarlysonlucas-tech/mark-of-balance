package integracao;

import java.util.Objects;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

import controle.IniciadorDeBatalha;
import markofbalance.engine.Batalha;
import modelo.Encontro;
import modelo.ResultadoEncontro;

/**
 * Implementação real de {@link IniciadorDeBatalha}: liga o sistema de encontros ao motor de batalha.
 * Substitui o IniciadorDeBatalhaConsole sem mudar nada na regra de encontros.
 *
 * <p>Fluxo: o sistema de encontros chama {@link #iniciar(Encontro)}; esta classe pede a uma
 * {@link FabricaDeBatalha} que monte a {@code Batalha} (herói, inimigo e módulos) e entrega a batalha a uma
 * {@link TelaDeBatalha} (terminal ou interface 2D), que conduz o combate. Quando a tela termina, avisa
 * por {@code aoTerminar}; então o resultado do motor é traduzido e informado ao sistema de encontros
 * (que libera novos encontros e remove do mundo o inimigo vencido).</p>
 *
 * <p>Montagem:</p>
 * <pre>
 * IniciadorDeBatalhaMotor iniciador = new IniciadorDeBatalhaMotor(fabrica, tela);
 * ServicoEncontro servico = new ServicoEncontro(iniciador);
 * iniciador.aoFinalizar(servico::finalizarBatalha);
 * </pre>
 */
public class IniciadorDeBatalhaMotor implements IniciadorDeBatalha {

    /** Monta a Batalha de um encontro: escolhe o herói, cria o inimigo a partir do encontro e liga os módulos. */
    public interface FabricaDeBatalha {
        Batalha criar(Encontro encontro);
    }

    /**
     * Conduz a batalha (chama {@code iniciar()}, mostra os menus e eventos, chama o turno do inimigo...).
     * Quando a batalha acabar, deve chamar {@code aoTerminar.run()} uma vez. Pode ser síncrona (terminal)
     * ou assíncrona (interface 2D, que chama {@code aoTerminar} mais tarde).
     */
    public interface TelaDeBatalha {
        void abrir(Batalha batalha, Runnable aoTerminar);
    }

    private final FabricaDeBatalha fabrica;
    private final TelaDeBatalha tela;
    private Consumer<ResultadoEncontro> aoFinalizar;

    public IniciadorDeBatalhaMotor(FabricaDeBatalha fabrica, TelaDeBatalha tela) {
        this.fabrica = Objects.requireNonNull(fabrica, "A fábrica de batalhas é obrigatória.");
        this.tela = Objects.requireNonNull(tela, "A tela de batalha é obrigatória.");
    }

    /** Define quem recebe o resultado (normalmente {@code servicoEncontro::finalizarBatalha}). */
    public void aoFinalizar(Consumer<ResultadoEncontro> destino) {
        this.aoFinalizar = Objects.requireNonNull(destino, "O destino do resultado é obrigatório.");
    }

    @Override
    public void iniciar(Encontro encontro) {
        if (aoFinalizar == null) {
            throw new IllegalStateException("Chame aoFinalizar(...) antes de iniciar batalhas.");
        }
        final Batalha batalha = fabrica.criar(encontro);
        if (batalha == null) {
            throw new IllegalStateException("A fábrica de batalhas devolveu null.");
        }
        final AtomicBoolean jaAvisou = new AtomicBoolean(false);
        tela.abrir(batalha, () -> {
            if (jaAvisou.compareAndSet(false, true)) { // o resultado é informado uma única vez
                aoFinalizar.accept(converter(batalha));
            }
        });
    }

    /** Traduz o estado final do motor para o resultado do sistema de encontros. */
    public static ResultadoEncontro converter(Batalha batalha) {
        if (!batalha.terminou()) {
            return ResultadoEncontro.CANCELADA; // a batalha nem chegou a acontecer
        }
        switch (batalha.getEstado()) {
            case VITORIA:
                return ResultadoEncontro.VITORIA;
            case DERROTA:
                return ResultadoEncontro.DERROTA;
            case FUGA:
                return ResultadoEncontro.FUGA;
            default:
                return ResultadoEncontro.CANCELADA;
        }
    }
}
