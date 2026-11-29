package markofbalance.engine;

/** Contrato da inteligência artificial dos inimigos. O motor apenas pergunta qual ação executar. */
public interface IAInimigo {

    /**
     * @return a ação escolhida. NÃO devolva {@code null} nem id vazio: o motor trata isso como erro de
     *         integração (evento ERRO_INTEGRACAO) e o inimigo perde o turno. O id precisa existir entre as
     *         opções que {@code SistemaAtaques.listarAtaques(inimigo, tipo)} devolve para o inimigo.
     *         <p>Sem estamina em nenhum ataque? Devolva a ação "Recuperar Fôlego": para o motor ela é um
     *         ataque como qualquer outro (e portanto também precisa constar em {@code listarAtaques}).</p>
     */
    AcaoInimiga escolherAcao(Combatente inimigo, Combatente jogador);
}
