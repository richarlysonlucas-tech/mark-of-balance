package markofbalance.engine.simulacao;

import markofbalance.engine.Combatente;

/** STUB: personagem falso só para testes. Será substituído pelo módulo real de personagens. */
public class CombatenteSimulado implements Combatente {

    private final String nome;
    private int pv;
    private final int velocidade;

    /** Velocidade padrão 1 (empate entre dois combatentes criados assim: o jogador começa). */
    public CombatenteSimulado(String nome, int pv) {
        this(nome, pv, 1);
    }

    public CombatenteSimulado(String nome, int pv, int velocidade) {
        this.nome = nome;
        this.pv = pv;
        this.velocidade = velocidade;
    }

    @Override public int getVelocidade() { return velocidade; }

    @Override public String getNome() { return nome; }

    @Override public boolean estaVivo() { return pv > 0; }

    public int getPv() { return pv; }

    public void receberDano(int dano) { pv = Math.max(0, pv - dano); }

    public void curar(int valor) { pv += valor; }
}
