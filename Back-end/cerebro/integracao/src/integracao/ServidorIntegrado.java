package integracao;

import java.net.BindException;
import java.net.InetAddress;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.Random;

import controle.ControladorEncontro;
import estado.GameStateController;
import jogo.OrquestradorDoJogo;
import modelo.AreaEncontro;
import modelo.GatilhoAcao;
import modelo.Inimigo;
import save.SaveEmJson;
import servidor.ProtocoloDoJogo;
import servidor.ServidorWebSocket;
import servidor.simulacao.BatalhaSimulada;

/** Combina o módulo de encontros com a batalha usada pelo servidor WebSocket. */
public class ServidorIntegrado {
    public static void main(String[] args) throws Exception {
        int porta = 8080;
        if (args.length > 0) {
            try {
                porta = Integer.parseInt(args[0]);
            } catch (NumberFormatException e) {
                System.out.println("Porta inválida: " + args[0]);
                return;
            }
        }
        Path saves = Paths.get(args.length > 1 ? args[1] : "saves");

        OrquestradorDoJogo jogo = criarJogo(saves, new Random());

        InetAddress endereco = InetAddress.getByName(
            System.getenv().getOrDefault("BIND_HOST", "127.0.0.1")
        );
        ServidorWebSocket servidor = new ServidorWebSocket(endereco, porta,
            new ProtocoloDoJogo(jogo)::processar);
        servidor.permitirOrigem(System.getenv("GAME_ORIGIN"));

        try {
            int usada = servidor.iniciar();
            System.out.println("Servidor integrado no ar: ws://127.0.0.1:" + usada);
            System.out.println("Saves em: " + saves.toAbsolutePath() + ". Ctrl+C para parar.");
        } catch (BindException e) {
            System.out.println("A porta " + porta + " já está em uso. Use outra porta como primeiro argumento.");
            return;
        }
        servidor.aguardar();
    }

    static OrquestradorDoJogo criarJogo(Path saves, Random sorteador) {
        ControladorEncontro encontros = EncontrosDoRicharlyson.criarControlador(sorteador);
        encontros.cadastrarArea(new AreaEncontro("FLORESTA_01", -100000, -100000, 200000, 200000, 35, Arrays.asList(
            new Inimigo("SLIME_01", "Slime Verde", 1),
            new Inimigo("MORCEGO_01", "Morcego Sombrio", 2))));
        encontros.cadastrarGatilho(GatilhoAcao.global("BAU", "ABRIR_BAU", 100000,
            new Inimigo("GUARDIAO_BAU", "Guardião do Baú", 3)));

        OrquestradorDoJogo jogo = new OrquestradorDoJogo(
            new GameStateController(new SaveEmJson(saves)),
            EncontrosDoRicharlyson.de(encontros),
            (heroi, encontro) -> BatalhaSimulada.criar(heroi, encontro, sorteador),
            "jogador-1");
        jogo.definirOrigemUnica("GATILHO_BAU");
        return jogo;
    }
}
