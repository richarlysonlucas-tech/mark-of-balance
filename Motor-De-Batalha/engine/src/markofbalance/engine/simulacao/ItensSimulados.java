package markofbalance.engine.simulacao;

import markofbalance.engine.Combatente;
import markofbalance.engine.EventoBatalha;
import markofbalance.engine.OpcaoAcao;
import markofbalance.engine.ResultadoAcao;
import markofbalance.engine.SistemaItens;
import markofbalance.engine.TipoEvento;

import java.util.ArrayList;
import java.util.List;

/**
 * STUB do módulo de itens, com o mesmo catálogo de batalha do módulo real: "pocao" (Poção Vital, cura 40)
 * e "pocao_estamina" (Poção de Estamina). Só a poção de vida tem efeito nos combatentes simulados;
 * a de estamina apenas gera a mensagem (os combatentes simulados não têm estamina).
 */
public class ItensSimulados implements SistemaItens {

    private static final String[][] CATALOGO = {
        {"pocao", "Poção Vital"},
        {"pocao_estamina", "Poção de Estamina"}
    };

    private int usos = 0;
    private String ultimoId;

    @Override
    public List<OpcaoAcao> listarItens(Combatente usuario) {
        List<OpcaoAcao> itens = new ArrayList<OpcaoAcao>();
        for (String[] item : CATALOGO) {
            itens.add(new OpcaoAcao(item[0], item[1]));
        }
        return itens;
    }

    @Override
    public ResultadoAcao usar(Combatente usuario, Combatente oponente, String idItem) {
        String nome = null;
        for (String[] item : CATALOGO) {
            if (item[0].equals(idItem)) {
                nome = item[1];
            }
        }
        if (nome == null) {
            return ResultadoAcao.invalida("Item inexistente: " + idItem);
        }
        usos++;
        ultimoId = idItem;
        if ("pocao".equals(idItem)) {
            if (usuario instanceof CombatenteSimulado) {
                ((CombatenteSimulado) usuario).curar(40);
            }
            return ResultadoAcao.executada(new EventoBatalha(TipoEvento.MENSAGEM,
                    usuario.getNome() + " usou " + nome + " e recuperou 40 de vida."));
        }
        return ResultadoAcao.executada(new EventoBatalha(TipoEvento.MENSAGEM,
                usuario.getNome() + " usou " + nome + "."));
    }

    public int getUsos() { return usos; }

    public String getUltimoId() { return ultimoId; }
}
