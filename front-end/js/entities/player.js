import { StatSheet, Progression } from '../systems/ProgressionSystem.js';

const NIVEL_INICIAL_PADRAO = 5;
const NIVEL_MAXIMO = 50;
const NIVEIS_ACIMA_DO_1 = NIVEL_INICIAL_PADRAO - 1;

const GANHO_POR_NIVEL = {
  VIDA_MAXIMA: 20,
  ENERGIA_MAXIMA: 10,
  FORCA: 4,
  DEFESA: 2,
  VELOCIDADE: 1,
};

const STATS_BASE_NIVEL_1 = {
  ENERGIA_MAXIMA: 50,
  FORCA: 10,
  DEFESA: 5,
  VELOCIDADE: 10,
};

function criarStatsBaseNivelCinco() {
  return {
    VIDA_MAXIMA: 150,
    ENERGIA_MAXIMA: STATS_BASE_NIVEL_1.ENERGIA_MAXIMA + NIVEIS_ACIMA_DO_1 * GANHO_POR_NIVEL.ENERGIA_MAXIMA,
    FORCA: STATS_BASE_NIVEL_1.FORCA + NIVEIS_ACIMA_DO_1 * GANHO_POR_NIVEL.FORCA,
    DEFESA: STATS_BASE_NIVEL_1.DEFESA + NIVEIS_ACIMA_DO_1 * GANHO_POR_NIVEL.DEFESA,
    VELOCIDADE: STATS_BASE_NIVEL_1.VELOCIDADE + NIVEIS_ACIMA_DO_1 * GANHO_POR_NIVEL.VELOCIDADE,
  };
}

export class Player {
  constructor(x, y, nome = 'Heroi de Ousia', spriteImage = null, spritesByDir = {}) {
    this.x = x;
    this.y = y;
    this.width = 16;
    this.height = 16;
    this.nome = nome;
    this.classe = 'ESPADACHIM';

    // Sprite fallback/estático + sequência animada por direção (ex: { down: [img1, ..., img6] })
    this.sprite = spriteImage;
    this.spritesByDir = spritesByDir;

    this.animFrameIndex = 0;
    this.animTimer = 0;
    this.animSpeed = 0.11;
    this.walkBobTimer = 0;

    this.hitbox = { offsetX: 3, offsetY: 8, width: 10, height: 8 };

    this.progressao = new Progression(NIVEL_INICIAL_PADRAO, NIVEL_MAXIMO);
    this.pontosDeHabilidade = 0;

    this.stats = new StatSheet(criarStatsBaseNivelCinco());

    this.vida = this.stats.getInt('VIDA_MAXIMA');
    this.energia = this.stats.getInt('ENERGIA_MAXIMA');
    this.mpRegen = 4;

    this.state = 'IDLE';
    this.direction = 'down';
    this.invulnTimer = 0;
    this.levelUpBannerTimer = 0;
  }

  aplicarClasse(classConfig) {
    if (!classConfig) return;

    this.classe = classConfig.id || this.classe;
    const baseNivelAtual = criarStatsBaseNivelCinco();
    const niveisGanhosExtra = Math.max(0, (this.progressao?.nivel ?? NIVEL_INICIAL_PADRAO) - NIVEL_INICIAL_PADRAO);

    const vidaBase = baseNivelAtual.VIDA_MAXIMA + niveisGanhosExtra * GANHO_POR_NIVEL.VIDA_MAXIMA;
    const energiaBase = baseNivelAtual.ENERGIA_MAXIMA + niveisGanhosExtra * GANHO_POR_NIVEL.ENERGIA_MAXIMA + (classConfig.bonusEnergia ?? 0);
    const forcaBase = baseNivelAtual.FORCA + niveisGanhosExtra * GANHO_POR_NIVEL.FORCA + (classConfig.bonusForca ?? 0);
    const defesaBase = baseNivelAtual.DEFESA + niveisGanhosExtra * GANHO_POR_NIVEL.DEFESA + (classConfig.bonusDefesa ?? 0);
    const velocidadeBase = baseNivelAtual.VELOCIDADE + niveisGanhosExtra * GANHO_POR_NIVEL.VELOCIDADE + (classConfig.bonusVelocidade ?? 0);

    this.stats.setBase('VIDA_MAXIMA', Math.max(1, vidaBase));
    this.stats.setBase('ENERGIA_MAXIMA', Math.max(1, energiaBase));
    this.stats.setBase('FORCA', Math.max(1, forcaBase));
    this.stats.setBase('DEFESA', Math.max(0, defesaBase));
    this.stats.setBase('VELOCIDADE', Math.max(1, velocidadeBase));

    this.vida = this.stats.getInt('VIDA_MAXIMA');
    this.energia = this.stats.getInt('ENERGIA_MAXIMA');
  }

  getActiveFrameImage() {
    const dirFrames = this.spritesByDir?.[this.direction];
    if (Array.isArray(dirFrames) && dirFrames.length > 0) {
      if (this.state === 'WALK') {
        return dirFrames[this.animFrameIndex % dirFrames.length];
      }
      return dirFrames[0];
    }
    return this.sprite;
  }

  getHitboxAt(x, y) {
    return {
      x: x + this.hitbox.offsetX,
      y: y + this.hitbox.offsetY,
      width: this.hitbox.width,
      height: this.hitbox.height,
    };
  }

  takeDamage(danoBruto) {
    if (this.invulnTimer > 0 || this.state === 'DEAD') return 0;

    const danoReal = Math.max(1, Math.round(danoBruto - this.stats.getInt('DEFESA')));
    this.vida = Math.max(0, this.vida - danoReal);
    this.invulnTimer = 0.8;

    if (this.vida === 0) {
      this.state = 'DEAD';
    }
    return danoReal;
  }

  ganharXp(xp) {
    const novosNiveis = this.progressao.addXp(xp);
    for (let i = 0; i < novosNiveis.length; i++) {
      this.stats.addBase('VIDA_MAXIMA', GANHO_POR_NIVEL.VIDA_MAXIMA);
      this.stats.addBase('ENERGIA_MAXIMA', GANHO_POR_NIVEL.ENERGIA_MAXIMA);
      this.stats.addBase('FORCA', GANHO_POR_NIVEL.FORCA);
      this.stats.addBase('DEFESA', GANHO_POR_NIVEL.DEFESA);
      this.stats.addBase('VELOCIDADE', GANHO_POR_NIVEL.VELOCIDADE);
      this.pontosDeHabilidade++;
    }

    if (novosNiveis.length > 0) {
      this.vida = this.stats.getInt('VIDA_MAXIMA');
      this.energia = this.stats.getInt('ENERGIA_MAXIMA');
      this.levelUpBannerTimer = 2.5;
    }
    if (xp > 0 && this.aoGanharXp) this.aoGanharXp(this.progressao.xpTotal);
    return novosNiveis.length;
  }

  update(deltaTime, input, tileMap) {
    if (this.state === 'DEAD') return;

    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - deltaTime);
    if (this.levelUpBannerTimer > 0) this.levelUpBannerTimer = Math.max(0, this.levelUpBannerTimer - deltaTime);

    const maxEnergia = this.stats.getInt('ENERGIA_MAXIMA');
    if (this.energia < maxEnergia) {
      this.energia = Math.min(maxEnergia, this.energia + this.mpRegen * deltaTime);
    }

    const ritmo = input.isDown('shift') ? 1.35 : 1;
    const moveSpeed = (54 + this.stats.get('VELOCIDADE')) * ritmo;
    const axis = input.getMovementAxis();

    if (axis.x !== 0 || axis.y !== 0) {
      this.state = 'WALK';
      this.updateDirection(axis.x, axis.y);

      const nextX = this.x + axis.x * moveSpeed * deltaTime;
      if (!tileMap.checkCollision(this.getHitboxAt(nextX, this.y))) this.x = nextX;

      const nextY = this.y + axis.y * moveSpeed * deltaTime;
      if (!tileMap.checkCollision(this.getHitboxAt(this.x, nextY))) this.y = nextY;

      const dirFrames = this.spritesByDir?.[this.direction];
      if (Array.isArray(dirFrames) && dirFrames.length > 1) {
        this.animTimer += deltaTime * ritmo;
        if (this.animTimer >= this.animSpeed) {
          this.animTimer = 0;
          this.animFrameIndex = (this.animFrameIndex + 1) % dirFrames.length;
        }
      } else {
        this.walkBobTimer += deltaTime * 14 * ritmo;
      }
    } else {
      this.state = 'IDLE';
      this.animFrameIndex = 0;
      this.animTimer = 0;
      this.walkBobTimer = 0;
    }
  }

  updateDirection(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) {
      this.direction = dx > 0 ? 'right' : 'left';
    } else {
      this.direction = dy > 0 ? 'down' : 'up';
    }
  }

  render(ctx, camera) {
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 20) % 2 === 0) return;

    const drawX = Math.round(this.x - camera.x);
    const drawY = Math.round(this.y - camera.y);
    const activeImg = this.getActiveFrameImage();

    if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
      const drawW = 16;
      const ratio = activeImg.naturalHeight / activeImg.naturalWidth;
      const drawH = Math.round(drawW * ratio);

      const hasWalkFrames =
        Array.isArray(this.spritesByDir?.[this.direction]) &&
        this.spritesByDir[this.direction].length > 1;

      const bobOffset =
        !hasWalkFrames && this.state === 'WALK'
          ? Math.round(Math.abs(Math.sin(this.walkBobTimer)) * -2)
          : 0;

      const finalY = drawY + (this.height - drawH) + bobOffset;
      const flipHorizontal =
        this.direction === 'left' && !this.spritesByDir?.left?.length;

      ctx.save();
      if (flipHorizontal) {
        ctx.translate(drawX + drawW, finalY);
        ctx.scale(-1, 1);
        ctx.drawImage(activeImg, 0, 0, drawW, drawH);
      } else {
        ctx.drawImage(activeImg, drawX, finalY, drawW, drawH);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = this.state === 'DEAD' ? '#555555' : '#4ecdc4';
      ctx.fillRect(drawX, drawY, this.width, this.height);
    }
  }

  toDTO() {
    return {
      nome: this.nome,
      classe: this.classe,
      nivel: this.progressao.nivel,
      xpAtual: this.progressao.xpAtual,
      xpTotal: this.progressao.xpTotal,
      pontosDeHabilidade: this.pontosDeHabilidade,
      vida: this.vida,
      energia: Math.round(this.energia),
      x: this.x,
      y: this.y,
      direction: this.direction,
      baseStats: { ...this.stats.base },
      modifiers: [...this.stats.modifiers],
    };
  }

  applySaveData(data) {
    if (!data) return;
    this.nome = data.nome || this.nome;
    this.x = data.x ?? this.x;
    this.y = data.y ?? this.y;
    this.classe = data.classe || this.classe;
    this.direction = data.direction || 'down';
    this.progressao.nivel = Math.min(NIVEL_MAXIMO, data.nivel ?? NIVEL_INICIAL_PADRAO);
    this.progressao.xpAtual = data.xpAtual ?? 0;
    this.progressao.xpTotal = data.xpTotal ?? 0;
    this.pontosDeHabilidade = data.pontosDeHabilidade ?? 0;
    if (data.baseStats) this.stats.base = { ...data.baseStats };
    if (data.modifiers) this.stats.modifiers = [...data.modifiers];
    // Alguns saves antigos gravaram o nível correto com a vida máxima do nível inicial.
    const minimoVida = 150 + Math.max(0, this.progressao.nivel - NIVEL_INICIAL_PADRAO) * GANHO_POR_NIVEL.VIDA_MAXIMA;
    const vidaAntiga = this.stats.getInt('VIDA_MAXIMA');
    if (this.stats.base.VIDA_MAXIMA < minimoVida) this.stats.setBase('VIDA_MAXIMA', minimoVida);
    const vidaMaxima = this.stats.getInt('VIDA_MAXIMA');
    this.vida = data.vida == null ? vidaMaxima : Math.min(vidaMaxima, data.vida + (data.vida > 0 ? vidaMaxima - vidaAntiga : 0));
    this.energia = data.energia ?? this.stats.getInt('ENERGIA_MAXIMA');
    this.state = this.vida > 0 ? 'IDLE' : 'DEAD';
  }

  reset(spawnX, spawnY) {
    this.x = spawnX;
    this.y = spawnY;
    this.direction = 'down';
    this.progressao = new Progression(NIVEL_INICIAL_PADRAO, NIVEL_MAXIMO);
    this.pontosDeHabilidade = 0;
    this.stats = new StatSheet(criarStatsBaseNivelCinco());
    this.vida = this.stats.getInt('VIDA_MAXIMA');
    this.energia = this.stats.getInt('ENERGIA_MAXIMA');
    this.state = 'IDLE';
    this.animFrameIndex = 0;
    this.animTimer = 0;
    this.walkBobTimer = 0;
    this.invulnTimer = 0;
  }
}