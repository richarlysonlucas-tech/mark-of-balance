package com.ousia;

import java.util.ArrayList;
import java.util.List;

public final class Recompensas {
    private Recompensas() {
    }

    public static List<String> concederVitoria(Player player) {
        List<String> messages = new ArrayList<>();
        int reward = 20 + (int) (Math.random() * 21);
        player.addEssence(reward);
        messages.add("+" + reward + " Essências.");
        collect(player, "fragmento", 1 + (int) (Math.random() * 3), messages);
        if (Math.random() < 0.35) {
            collect(player, "pocao", 1, messages);
        }
        if (Math.random() < 0.12) {
            collect(player, "cristal", 1, messages);
        }
        return List.copyOf(messages);
    }

    private static void collect(Player player, String id, int amount,
                                List<String> messages) {
        Item item = Items.get(id);
        if (item != null && player.getInventory().add(id, amount)) {
            messages.add("Coletado: " + item.getName() + " x" + amount);
        } else {
            messages.add("Inventário cheio! Não foi possível coletar o item.");
        }
    }
}
