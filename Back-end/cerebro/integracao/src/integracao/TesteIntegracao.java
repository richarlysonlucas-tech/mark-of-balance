package integracao;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Random;

import jogo.OrquestradorDoJogo;
import jogo.RespostaDoJogo;
import portas.ComandoBatalha;

public final class TesteIntegracao {
    public static void main(String[] args) throws Exception {
        Path pasta = Files.createTempDirectory("mob-integracao-");
        try {
            OrquestradorDoJogo jogo = ServidorIntegrado.criarJogo(pasta, new Random(1));
            verificar(jogo.novoJogo("Arthur", "Espadachim", 150).isOk(), "Novo jogo recusado.");
            verificar(jogo.sincronizarXp(1118).isOk(), "Falha ao sincronizar o XP.");
            verificar(jogo.getDados().getVidaMaxima() == 170, "Vida não aumentou após subir de nível.");

            // Aciona o módulo de encontros pelo gatilho de ação cadastrado no servidor.
            verificar(jogo.agir("ABRIR_BAU").isOk() && jogo.haBatalhaEmCurso(), "Baú não iniciou a batalha.");
            verificar(jogo.opcoesDeAtaque("FISICO").stream().anyMatch(o -> o.getId().equals("atk_especial_katana")),
                "Golpe da classe ausente da batalha.");

            RespostaDoJogo resposta = null;
            for (int rodada = 0; rodada < 8 && jogo.haBatalhaEmCurso(); rodada++) {
                verificar(jogo.comandoDeBatalha(ComandoBatalha.abrirAtaques()).isOk(), "Menu de ataques recusado.");
                resposta = jogo.comandoDeBatalha(ComandoBatalha.atacar("FISICO", "atk_especial_katana"));
                verificar(resposta.isOk(), "Ataque recusado.");
                if (jogo.haBatalhaEmCurso()) jogo.comandoDeBatalha(ComandoBatalha.turnoInimigo());
            }
            verificar(resposta != null && "VITORIA".equals(resposta.getExtra("resultadoBatalha")), "Combate sem vitória.");
            verificar(jogo.getDados().getVidaAtual() == 170, "Herói não recuperou a vida.");
            verificar(jogo.salvar(1).isOk() && jogo.carregar(1).isOk(), "Falha ao salvar ou carregar a partida.");
            jogo.agir("ABRIR_BAU");
            verificar(!jogo.haBatalhaEmCurso(), "Baú derrotado iniciou outra batalha.");
            System.out.println("Integração OK: encontro, ataques, evolução e salvamento.");
        } finally {
            Files.deleteIfExists(pasta.resolve("slot1.json"));
            Files.deleteIfExists(pasta);
        }
    }

    private static void verificar(boolean condicao, String mensagem) {
        if (!condicao) throw new AssertionError(mensagem);
    }
}
