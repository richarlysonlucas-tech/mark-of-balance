const BATTLE_ENEMY_ASSETS = {
  morto_vivo: {
    baseSrc: './assets/morto vivo corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/morto vivo corrompido', count: 5 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  morto_vivo_corrompido: {
    baseSrc: './assets/morto vivo corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/morto vivo corrompido', count: 5 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  hospedeiro_cristalino: {
    baseSrc: './assets/hospedeiro cristalino.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/hospedeiro cristalino atk basico', count: 5 },
      ATAQUE_PESADO: { prefix: './assets/hopedeiro cristalino atk pesado', count: 6 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  monge_corrompido: {
    baseSrc: './assets/monge corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/monge corrompido atk basico', count: 6 },
      ATAQUE_PESADO: { prefix: './assets/monge corrompido atk pesado', count: 6 },
      ATAQUE_ESPECIAL: { prefix: './assets/monge corrompido atk especial', count: 5 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  boss_golem_de_pedra: {
    baseSrc: './assets/boss golem de pedra.png',
    attacks: {
      ATAQUE_PESADO: { prefix: './assets/boss golem de pedra artk pesado', count: 5 },
      ATAQUE_ESPECIAL: { prefix: './assets/boss golem de pedra artk especial', count: 5 },
    },
    filter: 'saturate(1.42) contrast(1.2) brightness(1.1)',
  },
  ferreiro_corrompido_boss: {
    baseSrc: './assets/o ferreiro corrompido boss/o ferreiro corrompido boss.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/o ferreiro corrompido boss/atk basico ferreiro/o ferreiro corrompido atk basico', count: 6 },
      ATAQUE_PESADO: { prefix: './assets/o ferreiro corrompido boss/atk pesado ferreiro/o ferreiro corrompido atk pesado', count: 5 },
      ATAQUE_ESPECIAL: { prefix: './assets/o ferreiro corrompido boss/atk especial ferreiro/o ferreiro corrompido atk especial', count: 6 },
    },
    filter: 'saturate(1.42) contrast(1.2) brightness(1.1)',
  },
  sentinela_gelo: {
    baseSrc: './assets/sentinela de gelo corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/sentinela de gelo corrompido atk basico', count: 5 },
      ATAQUE_PESADO: { prefix: './assets/sentinela de gelo corrompido atk pesado', count: 5 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  sentinela_de_gelo_corrompido: {
    baseSrc: './assets/sentinela de gelo corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/sentinela de gelo corrompido atk basico', count: 5 },
      ATAQUE_PESADO: { prefix: './assets/sentinela de gelo corrompido atk pesado', count: 5 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  lobo_geada: {
    baseSrc: './assets/lobo da geada corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/lobo da geada corrompido atk basico', count: 5 },
      ATAQUE_PESADO: { prefix: './assets/lobo da geada corrompido atk pesado', count: 6 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  lobo_da_geada_corrompido: {
    baseSrc: './assets/lobo da geada corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/lobo da geada corrompido atk basico', count: 5 },
      ATAQUE_PESADO: { prefix: './assets/lobo da geada corrompido atk pesado', count: 6 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  esqueleto_congelado: {
    baseSrc: './assets/esqueleto congelado corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/esqueleto congelado corrompido atk basico', count: 5 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
  corrompido: {
    baseSrc: './assets/morto vivo corrompido.png',
    attacks: {
      ATAQUE_BASICO: { prefix: './assets/morto vivo corrompido', count: 5 },
    },
    filter: 'saturate(1.38) contrast(1.18) brightness(1.1)',
  },
};

export const HERO_CLASS_CONFIGS = {
  MAGO: {
    id: 'MAGO',
    nome: 'Mago',
    arma: 'Cajado Arcano',
    resumo: 'Magia elemental e feitiços de alto impacto.',
    bonusEnergia: 25,
    bonusForca: 5,
    bonusDefesa: -1,
    ataques: [
      {
        id: 'atk_basico_cajado',
        slot: 'BASICO',
        categoria: 'MAGICO',
        nome: 'Raio Arcano',
        estaminaAtual: 10,
        estaminaMaxima: 10,
        multiplicador: 1.15,
        custoMp: 3,
      },
      {
        id: 'atk_pesado_cajado',
        slot: 'PESADO',
        categoria: 'MAGICO',
        nome: 'Explosão de Cajado',
        estaminaAtual: 6,
        estaminaMaxima: 6,
        multiplicador: 1.5,
        custoMp: 8,
      },
      {
        id: 'atk_especial_cajado',
        slot: 'ESPECIAL',
        categoria: 'MAGICO',
        nome: 'Cataclisma Mágico',
        estaminaAtual: 3,
        estaminaMaxima: 3,
        multiplicador: 1.95,
        custoMp: 15,
      },
    ],
    sprites: {
      BASICO: [
        './assets/ataques/cajado/atk basico cajado/heroi cajado atk basico1.png',
        './assets/ataques/cajado/atk basico cajado/heroi cajado atk basico2.png',
        './assets/ataques/cajado/atk basico cajado/heroi cajado atk basico3.png',
        './assets/ataques/cajado/atk basico cajado/heroi cajado atk basico4.png',
        './assets/ataques/cajado/atk basico cajado/heroi cajado atk basico5.png',
      ],
      PESADO: [
        './assets/ataques/cajado/atk pesado cajado/heroi cajado atk pesado1.png',
        './assets/ataques/cajado/atk pesado cajado/heroi cajado atk pesado2.png',
        './assets/ataques/cajado/atk pesado cajado/heroi cajado atk pesado3.png',
        './assets/ataques/cajado/atk pesado cajado/heroi cajado atk pesado4.png',
        './assets/ataques/cajado/atk pesado cajado/heroi cajado atk pesado5.png',
        './assets/ataques/cajado/atk pesado cajado/heroi cajado atk pesado6.png',
      ],
      ESPECIAL: [
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial1.png',
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial2.png',
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial3.png',
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial4.png',
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial5.png',
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial6.png',
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial7.png',
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial8.png',
        './assets/ataques/cajado/atk especial cajado/heroi cajado atk especial9.png',
      ],
    },
  },
  ESPADACHIM: {
    id: 'ESPADACHIM',
    nome: 'Espadachim',
    arma: 'Katana',
    resumo: 'Combos rápidos de lâmina e cortes pesados.',
    bonusEnergia: 5,
    bonusForca: 3,
    bonusDefesa: 2,
    ataques: [
      {
        id: 'atk_basico_katana',
        slot: 'BASICO',
        categoria: 'FISICO',
        nome: 'Corte de Katana',
        estaminaAtual: 12,
        estaminaMaxima: 12,
        multiplicador: 1.15,
        custoMp: 0,
      },
      {
        id: 'atk_pesado_katana',
        slot: 'PESADO',
        categoria: 'FISICO',
        nome: 'Golpe Dilacerante',
        estaminaAtual: 6,
        estaminaMaxima: 6,
        multiplicador: 1.5,
        custoMp: 5,
      },
      {
        id: 'atk_especial_katana',
        slot: 'ESPECIAL',
        categoria: 'FISICO',
        nome: 'Tempestade de Lâminas',
        estaminaAtual: 3,
        estaminaMaxima: 3,
        multiplicador: 1.9,
        custoMp: 12,
      },
    ],
    sprites: {
      BASICO: [
        './assets/ataques/katana/atk basico katana/heroi katana atk basico1.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico2.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico3.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico4.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico5.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico6.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico7.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico8.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico9.png',
        './assets/ataques/katana/atk basico katana/heroi katana atk basico10.png',
      ],
      PESADO: [
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado1.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado2.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado3.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado4.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado5.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado6.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado7.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado8.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado9.png',
        './assets/ataques/katana/atk pesado katana/heroi katana atk pesado10.png',
      ],
      ESPECIAL: [
        './assets/ataques/katana/atk especial katana/heroi katana atk especial1.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial2.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial3.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial4.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial5.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial6.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial7.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial8.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial9.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial10.png',
        './assets/ataques/katana/atk especial katana/heroi katana atk especial11.png',
      ],
    },
  },
  ARQUEIRO: {
    id: 'ARQUEIRO',
    nome: 'Arqueiro',
    arma: 'Arco',
    resumo: 'Disparos precisos e rajadas à distância.',
    bonusEnergia: 15,
    bonusForca: 4,
    bonusDefesa: 0,
    ataques: [
      {
        id: 'atk_basico_arco',
        slot: 'BASICO',
        categoria: 'FISICO',
        nome: 'Disparo de Arco',
        estaminaAtual: 12,
        estaminaMaxima: 12,
        multiplicador: 1.15,
        custoMp: 2,
      },
      {
        id: 'atk_pesado_arco',
        slot: 'PESADO',
        categoria: 'FISICO',
        nome: 'Flecha Perfurante',
        estaminaAtual: 6,
        estaminaMaxima: 6,
        multiplicador: 1.5,
        custoMp: 6,
      },
      {
        id: 'atk_especial_arco',
        slot: 'ESPECIAL',
        categoria: 'FISICO',
        nome: 'Chuva de Flechas',
        estaminaAtual: 3,
        estaminaMaxima: 3,
        multiplicador: 1.9,
        custoMp: 12,
      },
    ],
    sprites: {
      BASICO: [
        './assets/ataques/arco/atk basico arco/heroi arco atk basico1.png',
        './assets/ataques/arco/atk basico arco/heroi arco atk basico2.png',
        './assets/ataques/arco/atk basico arco/heroi arco atk basico3.png',
        './assets/ataques/arco/atk basico arco/heroi arco atk basico4.png',
        './assets/ataques/arco/atk basico arco/heroi arco atk basico5.png',
        './assets/ataques/arco/atk basico arco/heroi arco atk basico6.png',
        './assets/ataques/arco/atk basico arco/heroi arco atk basico7.png',
        './assets/ataques/arco/atk basico arco/heroi arco atk basico8.png',
        './assets/ataques/arco/atk basico arco/heroi arco atk basico9.png',
      ],
      PESADO: [
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado1.png',
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado2.png',
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado3.png',
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado4.png',
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado5.png',
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado6.png',
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado7.png',
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado8.png',
        './assets/ataques/arco/atk pesado arco/heroi arco atk pesado9.png',
      ],
      ESPECIAL: [
        './assets/ataques/arco/atk especial arco/heroi arco atk especia1.png',
        './assets/ataques/arco/atk especial arco/heroi arco atk especial2.png',
        './assets/ataques/arco/atk especial arco/heroi arco atk especial3.png',
        './assets/ataques/arco/atk especial arco/heroi arco atk especial4.png',
        './assets/ataques/arco/atk especial arco/heroi arco atk especial5.png',
        './assets/ataques/arco/atk especial arco/heroi arco atk especial6.png',
        './assets/ataques/arco/atk especial arco/heroi arco atk especial7.png',
        './assets/ataques/arco/atk especial arco/heroi arco atk especial8.png',
        './assets/ataques/arco/atk especial arco/heroi arco atk especial9.png',
      ],
    },
  },
};

const battleSpriteCache = new Map();
const heroAttackSpriteCache = new Map();

function loadBattleImg(src) {
  const img = new Image();
  img.loadedOk = false;
  img.failed = false;
  img.onload = () => {
    img.loadedOk = img.naturalWidth > 0 && img.naturalHeight > 0;
    img.failed = !img.loadedOk;
  };
  img.onerror = () => {
    img.loadedOk = false;
    img.failed = true;
  };
  img.src = encodeURI(src);
  return img;
}

function getHeroAttackFrames(classeId, slot) {
  const key = `${classeId || 'ESPADACHIM'}_${slot || 'BASICO'}`;
  if (!heroAttackSpriteCache.has(key)) {
    const classCfg = HERO_CLASS_CONFIGS[classeId] || HERO_CLASS_CONFIGS.ESPADACHIM;
    const paths = classCfg.sprites?.[slot] || classCfg.sprites?.BASICO || [];
    heroAttackSpriteCache.set(key, paths.map((p) => loadBattleImg(p)));
  }
  return heroAttackSpriteCache.get(key);
}

function resolveEnemyKey(enemy) {
  const rawName = String(enemy?.nome || '').toLowerCase();
  const rawTipo = String(enemy?.tipoKey || '').toLowerCase();
  if (rawName.includes('ferreiro') || rawTipo.includes('ferreiro')) {
    return 'ferreiro_corrompido_boss';
  }
  let key = enemy?.tipoKey || 'morto_vivo_corrompido';
  if (!BATTLE_ENEMY_ASSETS[key]) {
    if (rawName.includes('golem') || rawName.includes('boss') || rawTipo.includes('golem')) key = 'boss_golem_de_pedra';
    else if (rawName.includes('monge') || rawTipo.includes('monge')) key = 'monge_corrompido';
    else if (rawName.includes('hospedeiro') || rawTipo.includes('hospedeiro')) key = 'hospedeiro_cristalino';
    else if (rawName.includes('sentinela') || rawTipo.includes('sentinela')) key = 'sentinela_gelo';
    else if (rawName.includes('lobo') || rawTipo.includes('lobo')) key = 'lobo_geada';
    else if (rawName.includes('esqueleto') || rawTipo.includes('esqueleto')) key = 'esqueleto_congelado';
    else if (rawName.includes('morto')) key = 'morto_vivo_corrompido';
  }
  return BATTLE_ENEMY_ASSETS[key] ? key : 'morto_vivo_corrompido';
}

function getBattleEnemySprites(enemy) {
  const key = resolveEnemyKey(enemy);
  const cfg = BATTLE_ENEMY_ASSETS[key];

  if (!battleSpriteCache.has(key)) {
    const baseImg = loadBattleImg(cfg.baseSrc);
    const attackFramesByKey = {};

    if (cfg.attacks) {
      for (const [atkKey, atkCfg] of Object.entries(cfg.attacks)) {
        const frames = [];
        if (atkCfg.prefix && atkCfg.count > 0) {
          for (let i = 1; i <= atkCfg.count; i++) {
            frames.push(loadBattleImg(`${atkCfg.prefix}${i}.png`));
          }
        }
        attackFramesByKey[atkKey] = frames;
      }
    }

    const attackFrames =
      attackFramesByKey.ATAQUE_BASICO ||
      attackFramesByKey.ATAQUE_PESADO ||
      attackFramesByKey.ATAQUE_ESPECIAL ||
      [];
    battleSpriteCache.set(key, { baseImg, attackFrames, attackFramesByKey, cfg });
  }
  return battleSpriteCache.get(key);
}

const PLAYER_HOME = { x: 180, y: 185 };
const PLAYER_STRIKE = { x: 325, y: 112 };
const ENEMY_HOME = { x: 392, y: 66 };
const ENEMY_STRIKE = { x: 235, y: 148 };

export class BattleSystem {
  constructor(apiClient = null, audioManager = null) {
    this.apiClient = apiClient;
    this.audio = audioManager;
    this.backgroundImage = null;
    this.active = false;
    this.onlineMode = false;
    this.enemy = null;
    this.playerRef = null;

    this.menu = 'PRINCIPAL';
    this.turno = 'JOGADOR';
    this.selectedIndex = 0;
    this.logs = [];
    this.turnTimer = 0;
    this.aguardandoServidor = false;
    this.animClock = 0;
    this.buffForcaBonus = 0;

    this.heroAnim = {
      active: false,
      slot: 'BASICO',
      frameIndex: 0,
      frameTimer: 0,
      frameInterval: 0.075,
    };

    this.lunge = {
      phase: 'IDLE',
      actor: null,
      progress: 0,
      duration: 0.24,
      strikeTimer: 0,
      attackKey: null,
      onComplete: null,
    };
    this.playerOffset = { x: 0, y: 0 };
    this.enemyOffset = { x: 0, y: 0 };

    this.menuPrincipalOpcoes = [
      { id: 'ABRIR_ATAQUES', nome: 'Atacar' },
      { id: 'ABRIR_MOCHILA', nome: 'Mochila' },
      { id: 'FUGIR', nome: 'Fugir' },
    ];

    this.ataquesDisponiveis = HERO_CLASS_CONFIGS.ESPADACHIM.ataques.map((a) => ({ ...a }));

    this.itensDisponiveis = [
      { id: 'pocao_vida', nome: 'Poção de Vida', quantidade: 2 },
    ];
  }

  aplicarClasseDoJogador(player) {
    const classeId = player?.classe || 'ESPADACHIM';
    const classCfg = HERO_CLASS_CONFIGS[classeId] || HERO_CLASS_CONFIGS.ESPADACHIM;
    this.ataquesDisponiveis = classCfg.ataques.map((a) => ({
      ...a,
      estaminaAtual: a.estaminaMaxima,
    }));
  }

  startHeroAttackAnimation(slot = 'BASICO') {
    const classeId = this.playerRef?.classe || 'ESPADACHIM';
    const frames = getHeroAttackFrames(classeId, slot);
    const total = frames.length;

    this.heroAnim.active = total > 0;
    this.heroAnim.slot = slot;
    this.heroAnim.frameIndex = 0;
    this.heroAnim.frameTimer = 0;
    this.heroAnim.frameInterval = total > 8 ? 0.055 : 0.075;
  }

  updateHeroAttackAnimation(deltaTime) {
    if (!this.heroAnim.active) return;
    const classeId = this.playerRef?.classe || 'ESPADACHIM';
    const frames = getHeroAttackFrames(classeId, this.heroAnim.slot);
    if (!frames.length) {
      this.heroAnim.active = false;
      return;
    }

    this.heroAnim.frameTimer += deltaTime;
    while (this.heroAnim.frameTimer >= this.heroAnim.frameInterval) {
      this.heroAnim.frameTimer -= this.heroAnim.frameInterval;
      if (this.heroAnim.frameIndex + 1 < frames.length) {
        this.heroAnim.frameIndex++;
      } else {
        this.heroAnim.frameIndex = frames.length - 1;
      }
    }
  }

  concederXpSeguro(player, xpGanho) {
    if (!player || xpGanho <= 0) return;

    if (typeof player.ganharXp === 'function') {
      player.ganharXp(xpGanho);
      return;
    }

    const prog = player.progressao;
    if (!prog) return;

    if (typeof prog.addXp === 'function') {
      prog.addXp(xpGanho);
    } else if (typeof prog.xpAtual === 'number') {
      prog.xpAtual += xpGanho;
    }
  }

  triggerEnemyTurnAnimation(attackKey = null) {
    if (!this.enemy) return;
    this.audio?.playEnemyHitOrRoar?.(this.enemy, attackKey);
    if (typeof this.enemy.triggerAttack === 'function') {
      this.enemy.triggerAttack(attackKey);
    } else if (typeof this.enemy.triggerBasicAttack === 'function') {
      this.enemy.triggerBasicAttack();
    }
  }

  startLungeSequence(actor, onComplete = null, attackKey = null, onImpact = null) {
    this.lunge.onImpact = onImpact;
    this.lunge.phase = 'ADVANCING';
    this.lunge.actor = actor;
    this.lunge.progress = 0;
    this.lunge.duration = 0.24;
    this.lunge.strikeTimer = actor === 'ENEMY' ? 0.55 : 0.65;
    this.lunge.attackKey = attackKey;
    this.lunge.onComplete = onComplete;
  }

  resetLungeVisuals() {
    this.lunge.phase = 'IDLE';
    this.lunge.actor = null;
    this.lunge.progress = 0;
    this.lunge.attackKey = null;
    this.lunge.onComplete = null;
    this.heroAnim.active = false;
    this.heroAnim.frameIndex = 0;
    this.heroAnim.frameTimer = 0;
    this.playerOffset.x = 0;
    this.playerOffset.y = 0;
    this.enemyOffset.x = 0;
    this.enemyOffset.y = 0;
  }

  updateLungeSequence(deltaTime) {
    if (this.lunge.phase === 'IDLE') return;

    const isPlayer = this.lunge.actor === 'PLAYER';
    const home = isPlayer ? PLAYER_HOME : ENEMY_HOME;
    const strike = isPlayer ? PLAYER_STRIKE : ENEMY_STRIKE;
    const targetOffset = isPlayer ? this.playerOffset : this.enemyOffset;

    if (this.lunge.phase === 'ADVANCING') {
      this.lunge.progress = Math.min(1, this.lunge.progress + deltaTime / this.lunge.duration);
      const t = this.lunge.progress;
      targetOffset.x = (strike.x - home.x) * t;
      targetOffset.y = (strike.y - home.y) * t;

      if (this.lunge.progress >= 1) {
        this.lunge.phase = 'STRIKING';
        this.lunge.progress = 0;
        if (isPlayer) {
          this.startHeroAttackAnimation(this.lunge.attackKey || 'BASICO');
          this.audio?.playHeroAttack?.(this.lunge.attackCategory || 'FISICO', this.playerRef?.classe);
        } else {
          this.triggerEnemyTurnAnimation(this.lunge.attackKey);
        }
        this.lunge.onImpact?.();
      }
    } else if (this.lunge.phase === 'STRIKING') {
      this.lunge.strikeTimer -= deltaTime;
      if (this.lunge.strikeTimer <= 0) {
        this.heroAnim.active = false;
        this.lunge.phase = 'RETURNING';
        this.lunge.progress = 0;
      }
    } else if (this.lunge.phase === 'RETURNING') {
      this.lunge.progress = Math.min(1, this.lunge.progress + deltaTime / this.lunge.duration);
      const t = 1 - this.lunge.progress;
      targetOffset.x = (strike.x - home.x) * t;
      targetOffset.y = (strike.y - home.y) * t;

      if (this.lunge.progress >= 1) {
        targetOffset.x = 0;
        targetOffset.y = 0;
        const cb = this.lunge.onComplete;
        this.lunge.phase = 'IDLE';
        this.lunge.actor = null;
        this.lunge.attackKey = null;
        this.lunge.attackCategory = null;
        this.lunge.onComplete = null;
        if (typeof cb === 'function') cb();
      }
    }
  }

  async startBattle(player, enemy, respostaServidor = null) {
    this.active = true;
    this.enemy = enemy;
    this.playerRef = player;
    this.buffForcaBonus = 0;
    this.resetLungeVisuals();
    this.aplicarClasseDoJogador(player);
    this.logs = [];
    this.danosVisiveis = [];
    this.audio?.unlock?.();
    this.audio?.playSfx?.('combat', { volume: 0.7 });

    if (this.enemy) {
      this.enemy.isAttacking = false;
      this.enemy.attackIndex = 0;
      this.enemy.attackTimer = 0;
      this.enemy.currentAttackKey = this.enemy.attacks?.[0] || 'ATAQUE_BASICO';
      this.enemy.turnCounter = 0;
      if (typeof this.enemy.vida !== 'number' || this.enemy.vida <= 0) {
        this.enemy.vida = this.enemy.stats?.getInt('VIDA_MAXIMA') || 40;
      }
    }

    this.menu = 'PRINCIPAL';
    this.turno = 'JOGADOR';
    this.selectedIndex = 0;
    this.aguardandoServidor = false;
    this.animClock = 0;
    this.onlineMode = Boolean(this.apiClient && this.apiClient.conectado && respostaServidor);

    if (this.onlineMode && respostaServidor) {
      this.aplicarRespostaServidor(player, respostaServidor);
      this.danosVisiveis = [];
      this.aguardandoServidor = true;
      await this.carregarOpcoesDoServidor();
      this.aguardandoServidor = false;
    } else {
      this.logs = [`Um ${enemy.nome} (Nv.${enemy.nivel}) apareceu!`];
    }
  }

  async carregarOpcoesDoServidor() {
    if (!this.onlineMode) return;

    const [fisicos, magicos, buffs, itens] = await Promise.all([
      this.apiClient.opcoesAtaque('FISICO'),
      this.apiClient.opcoesAtaque('MAGICO'),
      this.apiClient.opcoesAtaque('BUFF'),
      this.apiClient.opcoesItens(),
    ]);

    const listaAtaques = [];
    if (fisicos?.ok && Array.isArray(fisicos.opcoes)) {
      fisicos.opcoes.forEach((o) => listaAtaques.push({ id: o.id, categoria: 'FISICO', nome: o.nome }));
    }
    if (magicos?.ok && Array.isArray(magicos.opcoes)) {
      magicos.opcoes.forEach((o) => listaAtaques.push({ id: o.id, categoria: 'MAGICO', nome: o.nome }));
    }
    if (buffs?.ok && Array.isArray(buffs.opcoes)) {
      buffs.opcoes.forEach((o) => listaAtaques.push({ id: o.id, categoria: 'BUFF', nome: o.nome }));
    }
    if (listaAtaques.length > 0) {
      const atuais = this.ataquesDisponiveis;
      this.ataquesDisponiveis = listaAtaques.map(op => ({
        ...atuais.find(a => a.id === op.id), ...op,
      }));
    }

    if (itens?.ok && Array.isArray(itens.opcoes)) {
      this.itensDisponiveis = itens.opcoes.map((o) => ({ id: o.id, nome: o.nome, quantidade: 1 }));
    }
  }

  atualizarVida(alvo, novaVida) {
    const anterior = alvo.vida;
    alvo.vida = Math.max(0, novaVida);
    if (anterior > alvo.vida) {
      this.danosVisiveis.push({ inimigo: alvo === this.enemy, valor: anterior - alvo.vida, inicio: this.animClock });
    }
  }

  iniciarGolpeInimigo(player, ataque) {
    this.turno = 'ANIMANDO';
    this.startLungeSequence('ENEMY', null, ataque, () => this.executarTurnoInimigo(player));
  }

  addLog(msg) {
    if (!msg) return;
    this.logs.push(msg);
    if (this.logs.length > 4) this.logs.shift();
  }

  aplicarRespostaServidor(player, resp) {
    if (!resp) return;

    if (Array.isArray(resp.eventos) && resp.eventos.length > 0) {
      resp.eventos.forEach((ev) => this.addLog(ev.texto));
    } else if (resp.mensagem) {
      this.addLog(resp.mensagem);
    }

    if (resp.inimigo && this.enemy) {
      this.enemy.nome = resp.inimigo.nome || this.enemy.nome;
      this.enemy.nivel = resp.inimigo.nivel || this.enemy.nivel;
      if (resp.inimigo.vidaMaxima > 0) this.enemy.stats?.setBase('VIDA_MAXIMA', resp.inimigo.vidaMaxima);
      if (typeof resp.inimigo.vida === 'number') {
        this.atualizarVida(this.enemy, resp.inimigo.vida);
      }
    }

    if (resp.heroi && player && typeof resp.heroi.vida === 'number') {
      this.atualizarVida(player, resp.heroi.vida);
    }

    if (resp.menu) this.menu = resp.menu;
    if (resp.turno) this.turno = resp.turno;

    if (resp.resultadoBatalha === 'VITORIA' || (this.enemy && this.enemy.vida <= 0)) {
      if (this.enemy) {
        this.atualizarVida(this.enemy, 0);
        this.enemy.state = 'DEAD';
      }
      this.turno = 'VITORIA';
      this.audio?.playSfx?.('killEnemy', { volume: 0.85 });
      this.audio?.playSfx?.('rewards', { volume: 0.8 });

      if (player?.progressao && typeof this.enemy?.xpPara === 'function') {
        const xpGanho = this.enemy.xpPara(player.progressao.nivel || 1);
        this.concederXpSeguro(player, xpGanho);
        this.addLog(`Vitória! +${xpGanho} XP [ENTER]`);
      } else {
        this.addLog('Vitória! Pressione [ENTER]');
      }
    } else if (resp.resultadoBatalha === 'DERROTA' || (player && player.vida <= 0)) {
      if (player) {
        player.vida = 0;
        player.state = 'DEAD';
      }
      this.turno = 'DERROTA';
      this.audio?.playSfx?.('gameOver', { volume: 0.85 });
      this.addLog('Você foi derrotado... [ENTER]');
    } else if (resp.resultadoBatalha === 'FUGA') {
      this.turno = 'FUGA';
      this.addLog('Você fugiu! [ENTER]');
    } else if (this.turno === 'INIMIGO') {
      const ataqueServidor = resp.ataqueInimigo || resp.golpeInimigo || null;
      this.iniciarGolpeInimigo(player, ataqueServidor);
    }
  }

  getOpcoesAtuais() {
    if (this.menu === 'ATAQUES') {
      return [...this.ataquesDisponiveis, { id: 'VOLTAR', nome: 'Voltar', menuLabel: 'Voltar' }];
    }
    if (this.menu === 'MOCHILA') {
      return [...this.itensDisponiveis, { id: 'VOLTAR', nome: 'Voltar', menuLabel: 'Voltar' }];
    }
    return this.menuPrincipalOpcoes;
  }

  async confirmarSelecao(player) {
    if (this.aguardandoServidor || this.turno !== 'JOGADOR' || this.lunge.phase !== 'IDLE') return;

    this.audio?.unlock?.();
    this.audio?.playUi?.();
    const opcoes = this.getOpcoesAtuais();
    const escolha = opcoes[this.selectedIndex];
    if (!escolha) return;

    if (this.onlineMode) {
      if (escolha.estaminaAtual <= 0 || escolha.custoMp > player.energia) {
        this.addLog(escolha.estaminaAtual <= 0 ? 'Sem estamina para esse ataque.' : 'MP insuficiente.');
        return;
      }
      this.aguardandoServidor = true;
      let resp = null;

      if (this.menu === 'PRINCIPAL') {
        resp = await this.apiClient.comandoBatalha(escolha.id);
      } else if (this.menu === 'ATAQUES') {
        if (escolha.id === 'VOLTAR') {
          resp = await this.apiClient.comandoBatalha('VOLTAR');
        } else {
          resp = await this.apiClient.comandoBatalha('ATACAR', {
            categoria: escolha.categoria,
            id: escolha.id,
          });
        }
      } else if (this.menu === 'MOCHILA') {
        if (escolha.id === 'VOLTAR') {
          resp = await this.apiClient.comandoBatalha('VOLTAR');
        } else {
          this.audio?.playSfx?.('regeneration', { volume: 0.8 });
          resp = await this.apiClient.comandoBatalha('USAR_ITEM', { id: escolha.id });
          await this.carregarOpcoesDoServidor();
        }
      }

      this.selectedIndex = 0;
      const foiAtaque = this.menu === 'ATAQUES' && escolha.id !== 'VOLTAR';
      this.aguardandoServidor = false;

      if (!resp) {
        this.addLog('Conexão perdida. Recarregue o último salvamento.');
        return;
      }
      const aceito = resp.ok && !resp.eventos?.some(ev => ev.tipo === 'ACAO_INVALIDA');
      if (foiAtaque && aceito) {
        if (escolha.estaminaAtual != null) escolha.estaminaAtual--;
        player.energia -= escolha.custoMp || 0;
        this.turno = 'ANIMANDO';
        this.lunge.attackCategory = escolha.categoria || 'FISICO';
        this.startLungeSequence('PLAYER', () => {
          this.aplicarRespostaServidor(player, resp);
        }, escolha.slot || 'BASICO', () => {
          const vida = resp.resultadoBatalha === 'VITORIA' ? 0 : resp.inimigo?.vida;
          if (typeof vida === 'number') this.atualizarVida(this.enemy, vida);
        });
      } else {
        this.aplicarRespostaServidor(player, resp);
      }
      return;
    }

    if (this.menu === 'PRINCIPAL') {
      if (escolha.id === 'ABRIR_ATAQUES') {
        this.menu = 'ATAQUES';
        this.selectedIndex = 0;
      } else if (escolha.id === 'ABRIR_MOCHILA') {
        this.menu = 'MOCHILA';
        this.selectedIndex = 0;
      } else if (escolha.id === 'FUGIR') {
        this.turno = 'FUGA';
        this.addLog('Você fugiu! [ENTER]');
      }
      return;
    }

    if (this.menu === 'ATAQUES') {
      if (escolha.id === 'VOLTAR') {
        this.menu = 'PRINCIPAL';
        this.selectedIndex = 0;
        return;
      }
      this.executarAtaqueLocal(player, escolha);
      return;
    }

    if (this.menu === 'MOCHILA') {
      if (escolha.id === 'VOLTAR') {
        this.menu = 'PRINCIPAL';
        this.selectedIndex = 0;
        return;
      }
      if (escolha.quantidade > 0) {
        escolha.quantidade--;
        const maxHp = player.stats ? player.stats.getInt('VIDA_MAXIMA') : 100;
        const cura = 30;
        player.vida = Math.min(maxHp, player.vida + cura);
        this.audio?.playSfx?.('regeneration', { volume: 0.8 });
        this.addLog(`${escolha.nome} (+${cura} HP)!`);
        this.menu = 'PRINCIPAL';
        this.selectedIndex = 0;
        const proximoAtaque = this.enemy?.escolherAtaque?.() || 'ATAQUE_BASICO';
        this.turno = 'ANIMANDO';
        this.iniciarGolpeInimigo(player, proximoAtaque);
      }
    }
  }

  executarAtaqueLocal(player, ataque) {
    if (ataque.estaminaAtual <= 0) {
      this.addLog(`${ataque.nome} sem estamina!`);
      return;
    }

    const custoMp = ataque.custoMp || 0;
    if (custoMp > 0 && typeof player.energia === 'number') {
      if (player.energia < custoMp) {
        this.addLog(`${ataque.nome} sem MP suficiente!`);
        return;
      }
      player.energia = Math.max(0, player.energia - custoMp);
    }

    ataque.estaminaAtual--;
    this.menu = 'PRINCIPAL';
    this.selectedIndex = 0;
    this.turno = 'ANIMANDO';
    this.lunge.attackCategory = ataque.categoria || 'FISICO';

    if (ataque.categoria === 'BUFF') {
      this.buffForcaBonus += 5;
      this.audio?.playHeroAttack?.('BUFF', player?.classe);
      this.addLog(`${ataque.nome}! Ataque +5.`);
      const proximoAtaque = this.enemy?.escolherAtaque?.() || 'ATAQUE_BASICO';
      this.iniciarGolpeInimigo(player, proximoAtaque);
      return;
    }

    const forca = (player.stats ? player.stats.getInt('FORCA') : 12) + this.buffForcaBonus;
    const defesaInimigo = this.enemy.stats ? this.enemy.stats.getInt('DEFESA') : 2;
    const multiplicador = ataque.multiplicador || (ataque.categoria === 'MAGICO' ? 1.45 : 1.15);
    // Mesmo um inimigo muito blindado recebe mais dano quando a força do herói aumenta.
    const danoMinimo = Math.max(4, Math.floor(forca / 4));
    const dano = Math.max(danoMinimo, Math.round(forca * multiplicador - defesaInimigo * 0.6));

    this.startLungeSequence('PLAYER', () => {
      if (this.enemy.vida <= 0) {
        this.enemy.state = 'DEAD';
        this.audio?.playSfx?.('killEnemy', { volume: 0.85 });
        this.audio?.playSfx?.('rewards', { volume: 0.8 });
        if (player.progressao && typeof this.enemy.xpPara === 'function') {
          const xpGanho = this.enemy.xpPara(player.progressao.nivel || 1);
          this.concederXpSeguro(player, xpGanho);
          this.addLog(`Vitória! +${xpGanho} XP [ENTER]`);
        } else {
          this.addLog('Vitória! Pressione [ENTER]');
        }
        this.turno = 'VITORIA';
        return;
      }

      const proximoAtaque = this.enemy?.escolherAtaque?.() || 'ATAQUE_BASICO';
      this.turno = 'ANIMANDO';
      this.iniciarGolpeInimigo(player, proximoAtaque);
    }, ataque.slot || 'BASICO', () => {
      const perda = Math.min(this.enemy.vida, dano);
      this.atualizarVida(this.enemy, this.enemy.vida - perda);
      this.addLog(ataque.nome + ' causou ' + perda + ' de dano!');
    });
  }

  async executarTurnoInimigo(player) {
    if (this.onlineMode) {
      if (this.aguardandoServidor) return;
      this.aguardandoServidor = true;
      const resp = await this.apiClient.comandoBatalha('TURNO_INIMIGO');
      this.aguardandoServidor = false;
      this.aplicarRespostaServidor(player, resp);
      return;
    }

    const ataqueAtual = this.enemy?.currentAttackKey || 'ATAQUE_BASICO';
    const forcaInimigo = this.enemy?.stats ? this.enemy.stats.getInt('FORCA') : 8;
    const defesaPlayer = player?.stats ? player.stats.getInt('DEFESA') : 3;

    let mult = 1.0;
    let nomeGolpe = 'atacou';
    if (ataqueAtual === 'ATAQUE_ESPECIAL') {
      mult = 1.5;
      nomeGolpe = 'usou Ataque Especial';
    } else if (ataqueAtual === 'ATAQUE_PESADO') {
      mult = 1.25;
      nomeGolpe = 'usou Ataque Pesado';
    }

    const danoRecebido = Math.max(3, Math.round(forcaInimigo * mult - defesaPlayer * 0.5));
    this.atualizarVida(player, player.vida - danoRecebido);
    this.audio?.playEnemyHitOrRoar?.(this.enemy, ataqueAtual);
    this.addLog(`${this.enemy.nome} ${nomeGolpe} (-${danoRecebido} HP)!`);

    if (player.vida <= 0) {
      player.state = 'DEAD';
      this.turno = 'DERROTA';
      this.audio?.playSfx?.('gameOver', { volume: 0.85 });
      this.addLog('Você foi derrotado... [ENTER]');
      return;
    }

    this.turno = 'JOGADOR';
  }

  moverSelecaoNaGrade(dx, dy, totalOpcoes) {
    if (totalOpcoes <= 0) return;

    if (dx !== 0) {
      const col = this.selectedIndex % 2;
      const proximaCol = col + dx;
      if (proximaCol >= 0 && proximaCol <= 1) {
        const candidato = this.selectedIndex + dx;
        if (candidato >= 0 && candidato < totalOpcoes) {
          this.selectedIndex = candidato;
        }
      }
      return;
    }

    if (dy !== 0) {
      const totalRows = Math.ceil(totalOpcoes / 2);
      const col = this.selectedIndex % 2;
      let row = Math.floor(this.selectedIndex / 2) + dy;
      if (row < 0) row = totalRows - 1;
      if (row >= totalRows) row = 0;

      let candidato = row * 2 + col;
      if (candidato >= totalOpcoes) {
        candidato = totalOpcoes - 1;
      }
      this.selectedIndex = candidato;
    }
  }

  update(deltaTime, player, input) {
    if (!this.active) return null;

    this.animClock += deltaTime;
    this.danosVisiveis = this.danosVisiveis.filter(d => this.animClock - d.inicio < 1.4);
    this.updateLungeSequence(deltaTime);
    this.updateHeroAttackAnimation(deltaTime);

    if (this.enemy && typeof this.enemy.updateAttackAnimation === 'function') {
      this.enemy.updateAttackAnimation(deltaTime);
    }

    if (this.lunge.phase !== 'IDLE') {
      return null;
    }

    if (this.turno === 'JOGADOR') {
      const opcoes = this.getOpcoesAtuais();
      if (input.consumeKey('w') || input.consumeKey('arrowup')) {
        this.moverSelecaoNaGrade(0, -1, opcoes.length);
        this.audio?.playUi?.();
      }
      if (input.consumeKey('s') || input.consumeKey('arrowdown')) {
        this.moverSelecaoNaGrade(0, 1, opcoes.length);
        this.audio?.playUi?.();
      }
      if (input.consumeKey('a') || input.consumeKey('arrowleft')) {
        this.moverSelecaoNaGrade(-1, 0, opcoes.length);
        this.audio?.playUi?.();
      }
      if (input.consumeKey('d') || input.consumeKey('arrowright')) {
        this.moverSelecaoNaGrade(1, 0, opcoes.length);
        this.audio?.playUi?.();
      }
      if ((input.consumeKey('escape') || input.consumeKey('x')) && this.menu !== 'PRINCIPAL') {
        this.audio?.playUi?.();
        if (this.onlineMode) {
          if (this.aguardandoServidor) return null;
          this.selectedIndex = opcoes.length - 1;
          this.confirmarSelecao(player);
        } else {
          this.menu = 'PRINCIPAL';
        }
        this.selectedIndex = 0;
      }
      if (input.consumeKey('enter') || input.consumeKey('j')) {
        this.confirmarSelecao(player);
      }
    } else if (this.turno === 'INIMIGO') {
      this.turnTimer -= deltaTime;
      if (this.turnTimer <= 0) {
        this.turnTimer = 999;
        this.executarTurnoInimigo(player);
      }
    } else if (this.turno === 'VITORIA' || this.turno === 'FUGA') {
      if (input.consumeKey('enter') || input.consumeKey('j')) {
        this.audio?.playUi?.();
        const resultadoFinal = this.turno;
        player.vida = player.stats.getInt('VIDA_MAXIMA');
        this.active = false;
        this.resetLungeVisuals();
        return resultadoFinal;
      }
    } else if (this.turno === 'DERROTA') {
      if (input.consumeKey('enter') || input.consumeKey('j')) {
        this.audio?.playUi?.();
        this.active = false;
        this.resetLungeVisuals();
        return 'DERROTA';
      }
    }

    return null;
  }

  drawBar(ctx, x, y, w, h, ratio, fillColor, bgColor = null) {
    const safeRatio = Math.max(0, Math.min(1, ratio));
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(x, y, w, h);
    }

    const fillW = Math.round(w * safeRatio);
    if (fillW > 0) {
      ctx.fillStyle = fillColor;
      ctx.fillRect(x, y, fillW, h);
    }
  }

  renderEnemyInBattle(ctx, drawX, drawY, drawW, drawH) {
    const { baseImg, attackFrames, attackFramesByKey, cfg } = getBattleEnemySprites(this.enemy);
    const filterCss = cfg?.filter || 'saturate(1.38) contrast(1.18) brightness(1.1)';
    const breatheOffset = Math.sin(this.animClock * 5) * 2;
    const finalY = Math.round(drawY + breatheOffset);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.filter = filterCss;

    if (
      this.enemy &&
      this.enemy.isAttacking &&
      typeof this.enemy.renderAttackFrame === 'function'
    ) {
      const framesAtuais = this.enemy.getFramesForAttack?.(this.enemy.currentAttackKey) || [];
      const temValido = framesAtuais.some((f) => f.loadedOk && !f.failed);
      if (temValido && this.enemy.renderAttackFrame(ctx, drawX, finalY, drawW, drawH)) {
        ctx.restore();
        return;
      }
    }

    if (this.enemy && this.enemy.isAttacking) {
      const atkKey = this.enemy.currentAttackKey || 'ATAQUE_BASICO';
      const lista = attackFramesByKey?.[atkKey]?.length ? attackFramesByKey[atkKey] : attackFrames;
      const validos = lista.filter((f) => f.loadedOk && !f.failed);
      if (validos.length > 0) {
        const frame = validos[(this.enemy.attackIndex || 0) % validos.length];
        const fw = frame.naturalWidth || frame.width;
        const fh = frame.naturalHeight || frame.height;
        ctx.drawImage(frame, 0, 0, fw, fh, drawX, finalY, drawW, drawH);
        ctx.restore();
        return;
      }
    }

    const bw = baseImg?.naturalWidth || baseImg?.width || 0;
    const bh = baseImg?.naturalHeight || baseImg?.height || 0;
    if (baseImg && baseImg.loadedOk && !baseImg.failed && bw > 0 && bh > 0) {
      ctx.drawImage(baseImg, 0, 0, bw, bh, drawX, finalY, drawW, drawH);
      ctx.restore();
      return;
    }

    ctx.restore();
    ctx.fillStyle = '#2ec4b6';
    ctx.fillRect(drawX + 4, finalY + 16, drawW - 8, drawH - 20);
    ctx.fillStyle = '#14141f';
    ctx.fillRect(drawX + 12, finalY + 23, 4, 4);
    ctx.fillRect(drawX + 26, finalY + 23, 4, 4);
  }

  renderPlayerInBattle(ctx, player, playerDrawX, playerDrawY) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (this.heroAnim.active) {
      const classeId = player?.classe || 'ESPADACHIM';
      const frames = getHeroAttackFrames(classeId, this.heroAnim.slot);
      if (frames.length > 0) {
        let frame = frames[this.heroAnim.frameIndex % frames.length];
        if (!frame || !frame.complete || frame.naturalWidth === 0) {
          frame = frames.find((f) => f && f.complete && f.naturalWidth > 0) || null;
        }
        if (frame) {
          ctx.drawImage(frame, 0, 0, frame.naturalWidth, frame.naturalHeight, playerDrawX - 18, playerDrawY - 24, 78, 78);
          ctx.restore();
          return;
        }
      }
    }

    const activePlayerImg =
      typeof player.getActiveFrameImage === 'function' ? player.getActiveFrameImage() : player.sprite;
    if (activePlayerImg && activePlayerImg.complete && activePlayerImg.naturalWidth > 0) {
      ctx.drawImage(activePlayerImg, playerDrawX, playerDrawY, 36, 54);
    } else {
      ctx.fillStyle = '#4ecdc4';
      ctx.fillRect(playerDrawX, playerDrawY + 10, 36, 44);
    }
    ctx.restore();
  }

  rectOpcao(i) {
    return { x: 376 + (i % 2) * 128, y: 284 + Math.floor(i / 2) * 32, w: 128, h: 32 };
  }

  clicarOpcao(x, y, player) {
    if (!this.active || this.turno !== 'JOGADOR' || this.aguardandoServidor) return;
    const i = this.getOpcoesAtuais().findIndex((_, index) => {
      const r = this.rectOpcao(index);
      return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    });
    if (i >= 0) {
      this.selectedIndex = i;
      this.confirmarSelecao(player);
    }
  }

  render(ctx, canvas, player) {
    if (!this.active || !this.enemy) return;

    if (this.backgroundImage && this.backgroundImage.complete && this.backgroundImage.naturalWidth > 0) {
      ctx.drawImage(this.backgroundImage, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = '#14141f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const enemyMaxHp = this.enemy.stats ? this.enemy.stats.getInt('VIDA_MAXIMA') : 40;
    const enemyHpRatio = enemyMaxHp > 0 ? this.enemy.vida / enemyMaxHp : 0;
    const enemyHpAtual = Math.max(0, Math.round(Number(this.enemy.vida) || 0));
    const enemyHpMax = Math.max(1, Math.round(Number(enemyMaxHp) || 1));

    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = '#5c4b4b';
    ctx.fillText(this.enemy.nome.toUpperCase(), 30, 30);

    const enemyNameW = ctx.measureText(this.enemy.nome.toUpperCase()).width;
    ctx.fillStyle = '#d64545';
    ctx.fillText(`L${this.enemy.nivel}`, 30 + enemyNameW + 10, 30);

    this.drawBar(ctx, 76, 39, 175, 5, enemyHpRatio, '#70c936', '#5e3c3c');

    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#5c4b4b';
    ctx.textAlign = 'right';
    ctx.fillText(`${enemyHpAtual}/${enemyHpMax}`, 251, 57);
    ctx.textAlign = 'left';

    const enemyDrawX = Math.round(ENEMY_HOME.x + this.enemyOffset.x);
    const enemyDrawY = Math.round(ENEMY_HOME.y + this.enemyOffset.y);
    this.renderEnemyInBattle(ctx, enemyDrawX, enemyDrawY, 108, 108);

    const playerMaxHp = player.stats ? player.stats.getInt('VIDA_MAXIMA') : 100;
    const playerMaxMp = player.stats ? player.stats.getInt('ENERGIA_MAXIMA') : 50;
    const playerHpRatio = playerMaxHp > 0 ? player.vida / playerMaxHp : 0;
    const playerMpRatio = playerMaxMp > 0 ? player.energia / playerMaxMp : 0;
    const nivelPlayer = player.progressao ? player.progressao.nivel : 1;

    const playerDrawX = Math.round(PLAYER_HOME.x + this.playerOffset.x);
    const playerDrawY = Math.round(PLAYER_HOME.y + this.playerOffset.y);
    this.renderPlayerInBattle(ctx, player, playerDrawX, playerDrawY);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px monospace';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#261822';
    ctx.fillStyle = '#ffe4a1';
    for (const d of this.danosVisiveis) {
      const x = d.inimigo ? ENEMY_HOME.x + 54 : PLAYER_HOME.x + 18;
      const y = (d.inimigo ? ENEMY_HOME.y : PLAYER_HOME.y) - 12 * (this.animClock - d.inicio);
      const texto = '−' + d.valor;
      ctx.strokeText(texto, x, y);
      ctx.fillText(texto, x, y);
    }
    ctx.restore();

    const nomeHeroi = (player.nome || 'Arthur').toUpperCase();
    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = '#5c4b4b';
    ctx.fillText(nomeHeroi, 400, 214);

    const heroNameW = ctx.measureText(nomeHeroi).width;
    ctx.fillStyle = '#d64545';
    ctx.fillText(`L${nivelPlayer}`, 400 + heroNameW + 10, 214);

    this.drawBar(ctx, 446, 221, 175, 3, playerMpRatio, '#4ea8de', '#23384d');
    this.drawBar(ctx, 446, 229, 175, 5, playerHpRatio, '#70c936', '#5e3c3c');

    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#5c4b4b';
    ctx.textAlign = 'right';
    ctx.fillText(`${player.vida}/${playerMaxHp}`, 622, 247);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#5c4b4b';
    ctx.font = 'bold 13px monospace';
    this.logs.slice(-3).forEach((line, i) => {
      ctx.fillText(line, 24, 302 + i * 18, 340);
    });

    const opcoes = this.getOpcoesAtuais();
    ctx.font = 'bold 12px monospace';
    opcoes.forEach((op, i) => {
      const rect = this.rectOpcao(i);
      const ax = rect.x + 12;
      const ay = rect.y + 16;
      const selected = i === this.selectedIndex && this.turno === 'JOGADOR';

      if (selected) {
        ctx.fillStyle = '#6b2d2d';
        ctx.beginPath();
        ctx.moveTo(ax - 12, ay - 8);
        ctx.lineTo(ax - 4, ay - 4);
        ctx.lineTo(ax - 12, ay);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = selected ? '#3b1d6e' : '#5c4b4b';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(op.nome, ax, ay, rect.w - 16);
      if (op.estaminaMaxima != null) {
        ctx.font = '9px monospace';
        ctx.fillText(op.estaminaAtual + '/' + op.estaminaMaxima + ' usos', ax, ay + 11);
      }
    });
  }
}