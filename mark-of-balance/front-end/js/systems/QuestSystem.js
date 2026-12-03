import { xpParaSubirDoNivel } from './ProgressionSystem.js';

// ---------------------------------------------------------------------------------------------
// Missões dos NPCs.
//  - alvos: tipos de inimigo que contam para a missão (o jogo usa tipoKey e o nome do inimigo)
//  - quantidade: quantos inimigos precisam ser derrotados
//  - recompensaNiveis: fração de um NÍVEL de XP. 1 = o XP que falta para subir 1 nível inteiro
//    no nível atual do jogador (0.5 = meio nível, 0.75 = 75% de um nível, 1.5 = um nível e meio...)
// ---------------------------------------------------------------------------------------------
export const MISSOES = [
  {
    id: 'mapa01_zumbis', mapa: 'map01', titulo: 'Zumbis do Campo',
    alvos: ['morto_vivo', 'morto_vivo_corrompido'], alvoNome: 'Zumbis', quantidade: 3, recompensaNiveis: 0.5,
  },
  {
    id: 'mapa02_zumbis', mapa: 'map02', titulo: 'Zumbis da Estrada',
    alvos: ['morto_vivo', 'morto_vivo_corrompido'], alvoNome: 'Zumbis', quantidade: 4, recompensaNiveis: 0.5,
  },
  {
    id: 'mapa03_zumbis', mapa: 'map03', titulo: 'Zumbis da Floresta',
    alvos: ['morto_vivo', 'morto_vivo_corrompido'], alvoNome: 'Zumbis', quantidade: 4, recompensaNiveis: 0.5,
  },
  {
    id: 'mapa04_hospedeiros', mapa: 'map04', titulo: 'Hospedeiros de Cristal',
    alvos: ['hospedeiro_cristalino'], alvoNome: 'Hospedeiros Cristalinos', quantidade: 4, recompensaNiveis: 0.5,
  },
  {
    id: 'mapa05_zumbis', mapa: 'map05', titulo: 'Zumbis Renascidos',
    alvos: ['morto_vivo', 'morto_vivo_corrompido'], alvoNome: 'Zumbis', quantidade: 4, recompensaNiveis: 0.5,
  },
  {
    id: 'mapa06_esqueletos', mapa: 'map06', titulo: 'Esqueletos Congelados',
    alvos: ['esqueleto_congelado'], alvoNome: 'Esqueletos Congelados', quantidade: 3, recompensaNiveis: 0.5,
  },
  {
    id: 'mapa06_lobos', mapa: 'map06', titulo: 'Lobos da Geada',
    alvos: ['lobo_geada'], alvoNome: 'Lobos da Geada', quantidade: 4, recompensaNiveis: 0.75,
  },
  {
    id: 'mapa06_sentinelas', mapa: 'map06', titulo: 'Sentinelas de Gelo',
    alvos: ['sentinela_gelo'], alvoNome: 'Sentinelas de Gelo', quantidade: 4, recompensaNiveis: 1,
  },
  {
    id: 'mapa06_ferreiro', mapa: 'map06', titulo: 'O Ferreiro Corrompido',
    alvos: ['ferreiro_corrompido_boss'], alvoNome: 'Ferreiro Corrompido', quantidade: 1, recompensaNiveis: 1.5,
  },
  {
    id: 'mapa07_monges', mapa: 'map07', titulo: 'Monges Corrompidos',
    alvos: ['monge_corrompido'], alvoNome: 'Monges Corrompidos', quantidade: 3, recompensaNiveis: 1.5,
  },
  {
    id: 'mapa07_golem', mapa: 'map07', titulo: 'O Golem de Pedra',
    alvos: ['boss_golem_de_pedra'], alvoNome: 'Golem de Pedra', quantidade: 1, recompensaNiveis: 2,
  },
];

// Quais missões cada NPC oferece. Padrão: o NPC oferece TODAS as missões do mapa dele.
// Mapas com mais de um NPC na camada "npc" dividem as missões pela ordem dos objetos na camada.
export const MISSOES_POR_NPC = {
  map07: [['mapa07_monges'], ['mapa07_golem']],
};

const CHAVE_SAVE = 'mark_of_balance_missoes_v1';

function normalizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_');
}

export function formatarNiveis(fracao) {
  const texto = String(fracao).replace('.', ',');
  return `${texto} ${fracao <= 1 ? 'nível' : 'níveis'}`;
}

export class QuestSystem {
  constructor(storageKey = CHAVE_SAVE) {
    this.storageKey = storageKey;
    // { [id]: { estado: 'ATIVA' | 'LIVRE', progresso: number, vezes: number } }
    // As missões são repetíveis: ao entregar, voltam a ficar disponíveis e contam mais 1 em `vezes`.
    this.estado = {};
  }

  reset() {
    this.estado = {};
  }

  getMissao(id) {
    return MISSOES.find((m) => m.id === id) || null;
  }

  missoesDoMapa(mapKey, indiceDoNpc = 0) {
    const grupos = MISSOES_POR_NPC[mapKey];
    if (grupos && grupos[indiceDoNpc]) {
      return grupos[indiceDoNpc].map((id) => this.getMissao(id)).filter(Boolean);
    }
    return MISSOES.filter((m) => m.mapa === mapKey);
  }

  progressoDe(id) {
    return this.estado[id]?.progresso ?? 0;
  }

  // 'DISPONIVEL' | 'ATIVA' | 'PRONTA' (cumprida, falta entregar)
  statusDe(id) {
    const e = this.estado[id];
    const m = this.getMissao(id);
    if (!e || !m) return 'DISPONIVEL';
    if (e.estado !== 'ATIVA') return 'DISPONIVEL'; // 'LIVRE' (e saves antigos com 'ENTREGUE') podem ser refeitas
    return e.progresso >= m.quantidade ? 'PRONTA' : 'ATIVA';
  }

  // Quantas vezes a missão já foi concluída e entregue.
  vezesConcluida(id) {
    return this.estado[id]?.vezes ?? 0;
  }

  aceitar(id) {
    if (this.statusDe(id) !== 'DISPONIVEL') return false;
    this.estado[id] = { estado: 'ATIVA', progresso: 0, vezes: this.vezesConcluida(id) };
    return true;
  }

  // Chamado quando o jogador vence um inimigo. Devolve as missões que mudaram.
  // A morte só conta para missões do MAPA onde ela aconteceu (evita contar a mesma kill em várias missões).
  registrarMorte(enemy, mapaAtual) {
    const mudancas = [];
    if (!enemy) return mudancas;
    const nome = normalizar(enemy.nome);
    for (const m of MISSOES) {
      if (this.statusDe(m.id) !== 'ATIVA') continue;
      if (mapaAtual && m.mapa !== mapaAtual) continue;
      const casa = m.alvos.includes(enemy.tipoKey) || m.alvos.some((a) => nome.includes(a)) || nome === normalizar(m.alvoNome);
      if (!casa) continue;
      const e = this.estado[m.id];
      e.progresso = Math.min(m.quantidade, e.progresso + 1);
      mudancas.push({ missao: m, progresso: e.progresso, pronta: e.progresso >= m.quantidade });
    }
    return mudancas;
  }

  // XP da recompensa: fração do XP necessário para subir do nível ATUAL do jogador.
  recompensaXp(missao, nivelDoJogador) {
    return Math.round(xpParaSubirDoNivel(nivelDoJogador) * missao.recompensaNiveis);
  }

  entregar(id, player) {
    if (this.statusDe(id) !== 'PRONTA') return { ok: false, xp: 0 };
    const m = this.getMissao(id);
    const xp = this.recompensaXp(m, player.progressao?.nivel || 1);
    this.estado[id] = { estado: 'LIVRE', progresso: 0, vezes: this.vezesConcluida(id) + 1 };
    if (typeof player.ganharXp === 'function') player.ganharXp(xp);
    return { ok: true, xp, missao: m };
  }

  // Missões em andamento (para o painel na tela).
  emAndamento() {
    return MISSOES.filter((m) => ['ATIVA', 'PRONTA'].includes(this.statusDe(m.id)));
  }

  // Ícone sobre a cabeça do NPC: '?' tem missão para entregar, '!' tem missão nova, null nada a fazer.
  marcadorPara(missoes) {
    if (missoes.some((m) => this.statusDe(m.id) === 'PRONTA')) return '?';
    if (missoes.some((m) => this.statusDe(m.id) === 'DISPONIVEL')) return '!';
    return null;
  }

  salvar() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.estado));
    } catch {
      /* sem localStorage: ignora */
    }
  }

  carregar() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      this.estado = raw ? JSON.parse(raw) : {};
    } catch {
      this.estado = {};
    }
  }
}
