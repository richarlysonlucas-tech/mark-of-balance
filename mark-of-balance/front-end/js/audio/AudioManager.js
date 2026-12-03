const SOUND_ALIASES = {
  combat: 'sword',
  footsteps: 'walking',
  rewards: 'collect',
  ui: 'interface',
};

// Tempo máximo (ms) que o som de um monstro toca antes de sumir com fade-out. Evita que um áudio
// muito longo (ex.: o ataque básico do lobo tem 36 s) continue tocando durante a batalha inteira.
const ENEMY_SOUND_MAX_MS = 6000;
const ENEMY_SOUND_MAX_MS_POR_SOM = { loboBasico: 3500 };
// Se o mesmo som de monstro for pedido duas vezes dentro deste tempo (início da animação + dano),
// toca uma vez só.
const ENEMY_SOUND_DEDUPE_MS = 2000;

function normalizarTexto(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function resolveAssetUrl(relPath) {
  try {
    return new URL(relPath, window.location.href).href;
  } catch {
    return new URL(`../../${relPath}`, import.meta.url).href;
  }
}

export class AudioManager {
  constructor() {
    this.sounds = {};
    this.music = null;
    this.musicUrl = resolveAssetUrl('assets/audio/music/music.mp3');
    this.masterVolume = 0.85;
    this.sfxVolume = 0.95;
    this.musicVolume = 0.3;
    this.muted = false;
    this.activeSounds = new Set();
    this.maxConcurrentSounds = 8;
    this.unlocked = false;
    this._lastFootstepAt = 0;
    this._lastEnemySound = { name: null, at: 0 };

    this.loadSound('zombie', 'assets/audio/zombie/zombie.mp3');
    this.loadSound('enemy', 'assets/audio/enemy/enemy.mp3');
    this.loadSound('golem', 'assets/audio/golem/golem.mp3');
    this.loadSound('esqueleto', 'assets/audio/esqueleto congelado/esqueleto congelado.mp3');
    this.loadSound('ferreiro', 'assets/audio/ferreiro corrompido boss/ferreiro corrompido boss.mp3');
    this.loadSound('hospedeiro', 'assets/audio/hospedeiro cristalino/hospedeiro cristalino.mp3');
    this.loadSound('loboBasico', 'assets/audio/lobo da geada/lobo da geada atk basico.mp3');
    this.loadSound('loboPesado', 'assets/audio/lobo da geada/lobo da geada atk pesado.mp3');
    // (o arquivo do ataque básico do monge está salvo como "atk badsico", com esse erro de digitação)
    this.loadSound('mongeBasico', 'assets/audio/monge corrompido/monge corrompido atk badsico.mp3');
    this.loadSound('mongeEspecial', 'assets/audio/monge corrompido/monge corrompido atk especial.mp3');
    this.loadSound('mongePesado', 'assets/audio/monge corrompido/monge corrompido atk pesado.mp3');
    this.loadSound('sentinela', 'assets/audio/sentinela de gelo/sentinela de gelo.mp3');
    this.loadSound('magic', 'assets/audio/magic/magic.mp3');
    this.loadSound('regeneration', 'assets/audio/regeneration/regeneration.mp3');
    this.loadSound('killEnemy', 'assets/audio/kill enemy/kill enemy.mp3');
    this.loadSound('gameOver', 'assets/audio/game over/game over.mp3');
    this.loadSound('sword', 'assets/audio/combat/combat.mp3');
    this.loadSound('walking', 'assets/audio/footsteps/footsteps.mp3');
    this.loadSound('collect', 'assets/audio/rewards/rewards.mp3');
    this.loadSound('interface', 'assets/audio/ui/ui.mp3');
  }

  loadSound(name, path) {
    const primaryUrl = resolveAssetUrl(path);
    const fallbackUrl = new URL(`../../${path}`, import.meta.url).href;

    const audio = new Audio(primaryUrl);
    audio.preload = 'auto';
    audio._fallbackUsed = false;

    audio.addEventListener('error', () => {
      if (!audio._fallbackUsed && fallbackUrl !== audio.src) {
        audio._fallbackUsed = true;
        audio.src = fallbackUrl;
        audio.load();
      } else {
        console.warn(`[AudioManager] Falha ao carregar "${name}":`, audio.src);
      }
    });

    this.sounds[name] = audio;
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (!this.muted) {
      this.playMusic();
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);

    if (this.muted) {
      if (this.music) {
        this.music.pause();
      }
      for (const s of this.activeSounds) {
        s.pause();
        s.currentTime = 0;
      }
      this.activeSounds.clear();
    } else if (this.unlocked) {
      if (this.music) {
        this.music.volume = Math.max(0, Math.min(1, this.masterVolume * this.musicVolume));
        this.music.play().catch(() => {});
      } else {
        this.playMusic();
      }
    }

    return this.muted;
  }

  toggleMute() {
    const novoEstado = this.setMuted(!this.muted);
    if (!novoEstado) {
      this.playUi();
    }
    return novoEstado;
  }

  playSound(name, volumeOverride = null, maxMs = null) {
    if (this.muted) return;

    const resolvedName = this.sounds[name] ? name : SOUND_ALIASES[name] || name;
    const audio = this.sounds[resolvedName];

    if (!audio) {
      console.warn('Áudio não encontrado:', name);
      return;
    }

    if (this.activeSounds.size >= this.maxConcurrentSounds) {
      const oldest = this.activeSounds.values().next().value;
      if (oldest) {
        oldest.pause();
        this.activeSounds.delete(oldest);
      }
    }

    const sound = new Audio(audio.currentSrc || audio.src);
    const baseVol = volumeOverride != null ? volumeOverride : this.sfxVolume;
    sound.volume = Math.max(0, Math.min(1, this.masterVolume * baseVol));

    this.activeSounds.add(sound);

    const cleanup = () => {
      this.activeSounds.delete(sound);
      sound.removeEventListener('ended', cleanup);
      sound.removeEventListener('error', cleanup);
    };

    sound.addEventListener('ended', cleanup);
    sound.addEventListener('error', cleanup);

    sound.play().catch(() => {
      cleanup();
    });

    if (maxMs && maxMs > 0) {
      // Corta o som depois de maxMs, com um fade-out curto para não estalar.
      const fadeMs = 250;
      const volumeInicial = sound.volume;
      setTimeout(() => {
        if (!this.activeSounds.has(sound)) return;
        const passos = 5;
        let passo = 0;
        const intervalo = setInterval(() => {
          passo++;
          sound.volume = Math.max(0, volumeInicial * (1 - passo / passos));
          if (passo >= passos) {
            clearInterval(intervalo);
            sound.pause();
            cleanup();
          }
        }, fadeMs / passos);
      }, Math.max(0, maxMs - fadeMs));
    }
  }

  playSfx(name, { volume = null, minIntervalMs = 0 } = {}) {
    if (this.muted) return;

    if (minIntervalMs > 0) {
      const now = performance.now();
      if (now - this._lastFootstepAt < minIntervalMs) return;
      this._lastFootstepAt = now;
    }
    this.playSound(name, volume);
  }

  playFootstep() {
    this.playSfx('walking', { volume: 0.45, minIntervalMs: 280 });
  }

  playUi() {
    this.playSfx('interface', { volume: 0.6, minIntervalMs: 60 });
  }

  playHeroAttack(categoria = 'FISICO', classeId = 'ESPADACHIM') {
    if (categoria === 'MAGICO' || categoria === 'BUFF' || classeId === 'MAGO') {
      this.playSound('magic', 0.95);
    } else {
      this.playSound('sword', 0.95);
    }
  }

  // Escolhe o som do monstro pelo tipo dele e, quando existe, pelo tipo de ataque
  // (ATAQUE_BASICO / ATAQUE_PESADO / ATAQUE_ESPECIAL).
  resolveEnemySound(enemy, attackKey = null) {
    const raw = normalizarTexto(`${enemy?.tipoKey || ''} ${enemy?.nome || ''}`);
    const ataque = String(attackKey || enemy?.currentAttackKey || 'ATAQUE_BASICO');

    // O ferreiro vem antes do golem: o tipo dele também contém "boss".
    if (raw.includes('ferreiro')) return { name: 'ferreiro', volume: 0.95 };
    if (raw.includes('golem')) return { name: 'golem', volume: 0.95 };

    if (raw.includes('monge')) {
      if (ataque === 'ATAQUE_ESPECIAL') return { name: 'mongeEspecial', volume: 0.9 };
      if (ataque === 'ATAQUE_PESADO') return { name: 'mongePesado', volume: 0.9 };
      return { name: 'mongeBasico', volume: 0.9 };
    }
    if (raw.includes('lobo')) {
      if (ataque === 'ATAQUE_PESADO') return { name: 'loboPesado', volume: 0.9 };
      return { name: 'loboBasico', volume: 0.9 };
    }
    if (raw.includes('sentinela')) return { name: 'sentinela', volume: 0.9 };
    if (raw.includes('hospedeiro')) return { name: 'hospedeiro', volume: 0.9 };
    if (raw.includes('esqueleto')) return { name: 'esqueleto', volume: 0.9 };
    if (raw.includes('morto') || raw.includes('zombie') || raw.includes('zumbi')) {
      return { name: 'zombie', volume: 0.9 };
    }
    return { name: 'enemy', volume: 0.9 };
  }

  playEnemyHitOrRoar(enemy, attackKey = null) {
    const { name, volume } = this.resolveEnemySound(enemy, attackKey);

    const agora = performance.now();
    if (this._lastEnemySound.name === name && agora - this._lastEnemySound.at < ENEMY_SOUND_DEDUPE_MS) {
      return;
    }
    this._lastEnemySound = { name, at: agora };

    this.playSound(name, volume, ENEMY_SOUND_MAX_MS_POR_SOM[name] ?? ENEMY_SOUND_MAX_MS);
  }

  playMusic(path = null) {
    const targetSrc = path ? resolveAssetUrl(path) : this.musicUrl;

    if (this.muted) {
      if (!this.music || this.music.src !== targetSrc) {
        this.music = new Audio(targetSrc);
        this.music.loop = true;
      }
      return;
    }

    if (this.music && !this.music.paused && this.music.src === targetSrc) {
      return;
    }

    this.stopMusic();

    this.music = new Audio(targetSrc);
    this.music.loop = true;
    this.music.volume = Math.max(0, Math.min(1, this.masterVolume * this.musicVolume));

    this.music.play().catch(() => {});
  }

  stopMusic() {
    if (this.music) {
      this.music.pause();
      this.music.currentTime = 0;
      this.music = null;
    }
  }

  setMasterVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.music) {
      this.music.volume = this.masterVolume * this.musicVolume;
    }
  }

  setSfxVolume(volume) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  setMusicVolume(volume) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.music) {
      this.music.volume = this.masterVolume * this.musicVolume;
    }
  }
}

export default AudioManager;