package markofbalance.engine.simulacao;

import markofbalance.engine.AcaoInimiga;
import markofbalance.engine.Combatente;
import markofbalance.engine.IAInimigo;
import markofbalance.engine.TipoAtaque;

/** STUB da IA: o inimigo sempre usa o ataque simples "golpe". */
public class IASimulada implements IAInimigo {

    private int chamadas = 0;

    @Override
    public AcaoInimiga escolherAcao(Combatente inimigo, Combatente jogador) {
        chamadas++;
        return new AcaoInimiga(TipoAtaque.SIMPLES, "golpe");
    }

    public int getChamadas() { return chamadas; }
}
