import { InputHandler } from './core/InputHandler.js?inicio=2';
import { Camera } from './core/Camera.js';
import { SaveSystem } from './core/SaveSystem.js';
import { ApiClient } from './core/ApiClient.js';
import { AudioManager } from './audio/AudioManager.js';
import { TileMap } from './world/TileMap.js';
import { Player } from './entities/player.js';
import { xpParaSubirDoNivel } from './systems/ProgressionSystem.js';
import { Enemy } from './entities/Enemy.js';
import { NPC } from './entities/NPC.js';
import { QuestSystem, formatarNiveis } from './systems/QuestSystem.js';
import { BattleSystem, HERO_CLASS_CONFIGS } from './systems/BattleSystem.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas?.getContext ? canvas.getContext('2d') : null;

const GAME_WIDTH = 640;
const GAME_HEIGHT = 360;
const MAP_SCALE = 2;

if (canvas && ctx) {
  canvas.width = GAME_WIDTH;
  canvas.height = GAME_HEIGHT;
  ctx.imageSmoothingEnabled = false;
}

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const scaleX = window.innerWidth / GAME_WIDTH;
  const scaleY = window.innerHeight / GAME_HEIGHT;
  const scale = Math.min(scaleX, scaleY);
  canvas.style.width = `${Math.floor(GAME_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(GAME_HEIGHT * scale)}px`;
  canvas.style.imageRendering = 'pixelated';
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.warn(`Sprite não carregado (usando fallback): ${src}`);
      resolve(null);
    };
    img.src = encodeURI(src);
  });
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.width && py >= r.y && py <= r.y + r.height;
}

const CLASS_ORDER = ['MAGO', 'ESPADACHIM', 'ARQUEIRO'];

function getClassCardRects() {
  const cardW = 176;
  const cardH = 156;
  const gap = 18;
  const totalW = cardW * 3 + gap * 2;
  const startX = Math.floor((GAME_WIDTH - totalW) / 2);
  const startY = 92;

  return CLASS_ORDER.map((classeId, idx) => ({
    classeId,
    x: startX + idx * (cardW + gap),
    y: startY,
    width: cardW,
    height: cardH,
  }));
}


const MAP_REGISTRY = {
  map01: { path: './data/map01.json', zona: 'FLORESTA_01', data: null },
  map02: { path: './data/map02.json', zona: 'FLORESTA_02', data: null },
  map03: { path: './data/map03.json', zona: 'FLORESTA_03', data: null },
  map04: { path: './data/map04.json', zona: 'FLORESTA_04', data: null },
  map05: { path: './data/map05.json', zona: 'FLORESTA_05', data: null },
  map06: { path: './data/map06.json', zona: 'FLORESTA_06', data: null },
  map07: { path: './data/map07.json', zona: 'FLORESTA_07', data: null },
};

async function getMapJson(mapKey) {
  const entry = MAP_REGISTRY[mapKey];
  if (!entry) return null;
  if (!entry.data) {
    const response = await fetch(entry.path);
    entry.data = await response.json();
  }
  return entry.data;
}

async function findDestinationPortal(portalName, originMapKey) {
  for (const mapKey of Object.keys(MAP_REGISTRY)) {
    if (mapKey === originMapKey) continue;

    const json = await getMapJson(mapKey);
    if (!json || !json.layers) continue;

    for (const layer of json.layers) {
      if (layer.type !== 'objectgroup') continue;
      const layerNameLower = (layer.name || '').trim().toLowerCase();
      const layerEhPortal = layerNameLower.startsWith('portal');

      if (!layerEhPortal && layerNameLower !== 'portais') continue;

      for (const obj of layer.objects) {
        if (!obj.width || !obj.height) continue;

        const nome = layerEhPortal
          ? layerNameLower
          : (obj.name || '').trim().toLowerCase();

        if (nome === portalName.toLowerCase()) {
          const propSaida = obj.properties?.find((p) => p.name === 'direcaoSaida');
          return {
            targetMapKey: mapKey,
            targetMapJson: json,
            portal: {
              x: obj.x,
              y: obj.y,
              width: obj.width,
              height: obj.height,
              direcaoSaida: propSaida ? propSaida.value : null,
            },
          };
        }
      }
    }
  }
  return null;
}

function getSafeSpawnPosition(portal, mapJson, player) {
  const mapWidthPx = mapJson.width * mapJson.tilewidth;
  const mapHeightPx = mapJson.height * mapJson.tileheight;
  const offset = 24;

  const hitbox = player.getHitboxAt(player.x, player.y);
  const offsetHitboxX = hitbox.x - player.x;
  const offsetHitboxY = hitbox.y - player.y;

  let targetHitboxX = portal.x + portal.width / 2 - hitbox.width / 2;
  let targetHitboxY = portal.y + portal.height / 2 - hitbox.height / 2;

  if (portal.direcaoSaida === 'baixo') {
    targetHitboxY = portal.y + portal.height + offset;
  } else if (portal.direcaoSaida === 'cima') {
    targetHitboxY = portal.y - hitbox.height - offset;
  } else if (portal.direcaoSaida === 'direita') {
    targetHitboxX = portal.x + portal.width + offset;
  } else if (portal.direcaoSaida === 'esquerda') {
    targetHitboxX = portal.x - hitbox.width - offset;
  } else {
    if (portal.x <= 32) {
      targetHitboxX = portal.x + portal.width + offset;
    } else if (portal.x + portal.width >= mapWidthPx - 32) {
      targetHitboxX = portal.x - hitbox.width - offset;
    } else if (portal.y <= 48) {
      targetHitboxY = portal.y + portal.height + offset;
    } else if (portal.y + portal.height >= mapHeightPx - 48) {
      targetHitboxY = portal.y - hitbox.height - offset;
    }
  }

  targetHitboxX = Math.max(4, Math.min(mapWidthPx - hitbox.width - 4, targetHitboxX));
  targetHitboxY = Math.max(4, Math.min(mapHeightPx - hitbox.height - 4, targetHitboxY));

  return {
    x: targetHitboxX - offsetHitboxX,
    y: targetHitboxY - offsetHitboxY,
  };
}

const MENU_BTN = { x: GAME_WIDTH - 36, y: 10, width: 26, height: 24 };
const AUDIO_BTN = { x: GAME_WIDTH - 102, y: 10, width: 60, height: 24 };
const MENU_DROPDOWN = { x: GAME_WIDTH - 144, y: 38, width: 134, height: 152 };
const MENU_ITEMS = [
  { id: 'INVENTARIO', label: 'Inventário', keyHint: '[I]', yOffset: 6 },
  { id: 'BAU', label: 'Abrir Baú', keyHint: '[E]', yOffset: 30 },
  { id: 'HUB', label: 'Santuário', keyHint: '[H]', yOffset: 54 },
  { id: 'SOM', label: 'Som / Mudo', keyHint: '[N]', yOffset: 78 },
  { id: 'SALVAR', label: 'Salvar', keyHint: '[G]', yOffset: 102 },
  { id: 'PAUSAR', label: 'Pausar', keyHint: '[P]', yOffset: 126 },
];

function drawRpgBar(ctx, x, y, w, h, ratio, bgColor, fillColor, highlightColor, text) {
  ctx.fillStyle = '#0b0c10';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);

  ctx.fillStyle = bgColor;
  ctx.fillRect(x, y, w, h);

  const fillW = Math.max(0, Math.min(w, Math.round(w * ratio)));
  if (fillW > 0) {
    ctx.fillStyle = fillColor;
    ctx.fillRect(x, y, fillW, h);

    ctx.fillStyle = highlightColor;
    ctx.fillRect(x, y, fillW, Math.max(2, Math.floor(h * 0.3)));
  }

  if (text) {
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#090a0f';
    ctx.fillText(text, x + Math.floor(w / 2) + 1, y + h - 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, x + Math.floor(w / 2), y + h - 3);
    ctx.textAlign = 'left';
  }
}

function renderClassSelectionScreen(ctx, selectedClassIndex) {
  ctx.fillStyle = '#0d1018';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('ESCOLHA SUA CLASSE', canvas.width / 2, 46);

  ctx.fillStyle = '#b8c4d0';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('Use [A/D] ou [SETAS] e pressione [ENTER] para confirmar', canvas.width / 2, 70);

  const rects = getClassCardRects();
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    const cfg = HERO_CLASS_CONFIGS[r.classeId];
    const isSelected = i === selectedClassIndex;

    ctx.fillStyle = isSelected ? '#1d253b' : '#131722';
    ctx.fillRect(r.x, r.y, r.width, r.height);

    ctx.strokeStyle = isSelected ? '#ffe66d' : '#3a4560';
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.width - 1, r.height - 1);

    ctx.fillStyle = isSelected ? '#ffe66d' : '#ffffff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(cfg.nome.toUpperCase(), r.x + r.width / 2, r.y + 26);

    ctx.fillStyle = '#4ecdc4';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`Arma: ${cfg.arma}`, r.x + r.width / 2, r.y + 46);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '10px monospace';
    const atkNames = cfg.ataques.map((a) => a.nome);
    atkNames.forEach((nomeAtk, idxAtk) => {
      ctx.fillText(`• ${nomeAtk}`, r.x + r.width / 2, r.y + 72 + idxAtk * 16);
    });

    ctx.fillStyle = isSelected ? '#2ecc71' : '#7c8b9e';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(isSelected ? '[ENTER] Selecionar' : 'Disponível', r.x + r.width / 2, r.y + r.height - 14);
  }

  ctx.textAlign = 'left';
}

// Painel de missões em andamento (canto superior esquerdo, logo abaixo do HUD).
function renderMissoesAtivas(ctx, questSystem) {
  const ativas = questSystem.emAndamento();
  if (ativas.length === 0) return;

  const altura = 18 + ativas.length * 13;
  ctx.fillStyle = 'rgba(14, 16, 24, 0.82)';
  ctx.fillRect(10, 72, 198, altura);
  ctx.strokeStyle = '#3b331e';
  ctx.lineWidth = 1;
  ctx.strokeRect(10.5, 72.5, 197, altura - 1);

  ctx.textAlign = 'left';
  ctx.font = 'bold 8px monospace';
  ctx.fillStyle = '#e0b841';
  ctx.fillText('MISSÕES', 16, 83);

  ctx.font = '8px monospace';
  ativas.forEach((m, i) => {
    const pronta = questSystem.statusDe(m.id) === 'PRONTA';
    const progresso = questSystem.progressoDe(m.id);
    ctx.fillStyle = pronta ? '#6bff8a' : '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(m.titulo.slice(0, 22), 16, 96 + i * 13);
    ctx.textAlign = 'right';
    ctx.fillText(pronta ? 'ENTREGAR' : `${progresso}/${m.quantidade}`, 203, 96 + i * 13);
  });
  ctx.textAlign = 'left';
}

// Janela de conversa do NPC com a lista de missões.
function renderDialogoNpc(ctx, npc, indice, questSystem, player) {
  const x = 50;
  const y = 34;
  const w = 540;
  const h = 292;

  ctx.fillStyle = 'rgba(8, 10, 18, 0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e0b841';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(npc.nome, x + 16, y + 26);
  ctx.fillStyle = '#b9bfd6';
  ctx.font = '10px monospace';
  ctx.fillText('Escolha uma missão. Quem derrota os monstros certos recebe XP de mim.', x + 16, y + 42);

  const nivel = player.progressao?.nivel || 1;
  const missoes = npc.missoes;
  const linhaH = 52;

  if (missoes.length === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '11px monospace';
    ctx.fillText('Não tenho missões para você por enquanto.', x + 16, y + 80);
  }

  missoes.forEach((m, i) => {
    const topo = y + 56 + i * linhaH;
    const status = questSystem.statusDe(m.id);
    const selecionada = i === indice;

    if (selecionada) {
      ctx.fillStyle = 'rgba(224, 184, 65, 0.16)';
      ctx.fillRect(x + 8, topo - 4, w - 16, linhaH - 4);
      ctx.strokeStyle = '#e0b841';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 8.5, topo - 3.5, w - 17, linhaH - 5);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    const titulo = `${selecionada ? '▶ ' : '  '}${m.titulo}`;
    ctx.fillText(titulo, x + 16, topo + 12);
    const vezes = questSystem.vezesConcluida(m.id);
    if (vezes > 0) {
      const larguraTitulo = ctx.measureText(titulo).width;
      ctx.fillStyle = '#7d8399';
      ctx.font = '9px monospace';
      ctx.fillText(`(feita ${vezes}x)`, x + 22 + larguraTitulo, topo + 12);
      ctx.font = 'bold 12px monospace';
    }

    ctx.font = '10px monospace';
    ctx.fillStyle = '#b9bfd6';
    ctx.fillText(`Derrote ${m.quantidade} ${m.alvoNome}`, x + 32, topo + 27);
    ctx.fillStyle = '#f4d35e';
    const xp = questSystem.recompensaXp(m, nivel);
    ctx.fillText(`Recompensa: ${formatarNiveis(m.recompensaNiveis)} de XP (+${xp} XP)`, x + 32, topo + 40);

    ctx.textAlign = 'right';
    ctx.font = 'bold 10px monospace';
    if (status === 'DISPONIVEL') {
      ctx.fillStyle = '#ffd84a';
      ctx.fillText('[ENTER] ACEITAR', x + w - 18, topo + 12);
    } else if (status === 'ATIVA') {
      ctx.fillStyle = '#9ad1ff';
      ctx.fillText(`EM ANDAMENTO ${questSystem.progressoDe(m.id)}/${m.quantidade}`, x + w - 18, topo + 12);
    } else if (status === 'PRONTA') {
      ctx.fillStyle = '#6bff8a';
      ctx.fillText('[ENTER] ENTREGAR', x + w - 18, topo + 12);
    }
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#b9bfd6';
  ctx.font = '10px monospace';
  ctx.fillText('[W/S] Escolher   [ENTER] Aceitar / Entregar   [F] ou [ESC] Sair', x + w / 2, y + h - 12);
  ctx.textAlign = 'left';
}

function renderHUD(ctx, player, apiClient, audioManager, feedbackMsg, feedbackTimer, menuOpen, hoveredMenuId) {
  const maxVida = player.stats.getInt('VIDA_MAXIMA');
  const maxEnergia = player.stats.getInt('ENERGIA_MAXIMA');
  const hpRatio = Math.max(0, Math.min(1, player.vida / maxVida));
  const mpRatio = Math.max(0, Math.min(1, player.energia / maxEnergia));
  const xpRatio = player.progressao.progressoDoNivel();

  ctx.fillStyle = 'rgba(14, 16, 24, 0.88)';
  ctx.fillRect(10, 10, 198, 56);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1;
  ctx.strokeRect(10.5, 10.5, 197, 55);
  ctx.strokeStyle = '#3b331e';
  ctx.strokeRect(12.5, 12.5, 193, 51);

  ctx.fillStyle = '#1d2233';
  ctx.fillRect(16, 16, 36, 44);
  ctx.strokeStyle = '#e0b841';
  ctx.strokeRect(16.5, 16.5, 35, 43);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e0b841';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('NÍVEL', 34, 27);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`${player.progressao.nivel}`, 34, 44);

  ctx.fillStyle = '#241f11';
  ctx.fillRect(19, 50, 30, 5);
  ctx.fillStyle = '#f4d35e';
  ctx.fillRect(19, 50, Math.round(30 * xpRatio), 5);
  ctx.textAlign = 'left';

  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = '#ff6b6b';
  ctx.fillText('HP', 58, 25);
  drawRpgBar(
    ctx,
    74,
    16,
    126,
    11,
    hpRatio,
    '#3b1219',
    '#d62828',
    '#ff758f',
    `${player.vida}/${maxVida}`
  );

  ctx.fillStyle = '#4cc9f0';
  ctx.fillText('MP', 58, 40);
  drawRpgBar(
    ctx,
    74,
    31,
    126,
    11,
    mpRatio,
    '#102542',
    '#219ebc',
    '#8ecae6',
    `${Math.round(player.energia)}/${maxEnergia}`
  );

  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = '#f4d35e';
  ctx.fillText(`XP ${Math.round(xpRatio * 100)}%`, 58, 56);

  ctx.fillStyle = '#c77dff';
  ctx.fillText(`◆${player.fragmentosColetados}`, 114, 56);
  ctx.fillStyle = '#4ecdc4';
  ctx.fillText(`✦${player.fragmentosPurificados}`, 158, 56);

  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = apiClient.conectado ? '#2ecc71' : '#f39c12';
  ctx.fillText(apiClient.conectado ? 'ONLINE' : 'OFFLINE', AUDIO_BTN.x - 6, 25);
  ctx.textAlign = 'left';

  const isMuted = Boolean(audioManager?.muted);
  ctx.fillStyle = isMuted ? 'rgba(66, 20, 28, 0.92)' : 'rgba(14, 16, 24, 0.88)';
  ctx.fillRect(AUDIO_BTN.x, AUDIO_BTN.y, AUDIO_BTN.width, AUDIO_BTN.height);
  ctx.strokeStyle = isMuted ? '#ff6b6b' : '#4ecdc4';
  ctx.strokeRect(AUDIO_BTN.x + 0.5, AUDIO_BTN.y + 0.5, AUDIO_BTN.width - 1, AUDIO_BTN.height - 1);

  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = isMuted ? '#ff6b6b' : '#4ecdc4';
  ctx.fillText(isMuted ? 'MUDO [N]' : 'SOM [N]', AUDIO_BTN.x + Math.floor(AUDIO_BTN.width / 2), AUDIO_BTN.y + 15);
  ctx.textAlign = 'left';

  ctx.fillStyle = menuOpen ? 'rgba(38, 42, 62, 0.95)' : 'rgba(14, 16, 24, 0.88)';
  ctx.fillRect(MENU_BTN.x, MENU_BTN.y, MENU_BTN.width, MENU_BTN.height);
  ctx.strokeStyle = menuOpen ? '#ffe66d' : '#c9a227';
  ctx.strokeRect(MENU_BTN.x + 0.5, MENU_BTN.y + 0.5, MENU_BTN.width - 1, MENU_BTN.height - 1);

  ctx.fillStyle = '#ffffff';
  const barX = MENU_BTN.x + 6;
  const barW = MENU_BTN.width - 12;
  ctx.fillRect(barX, MENU_BTN.y + 6, barW, 2);
  ctx.fillRect(barX, MENU_BTN.y + 11, barW, 2);
  ctx.fillRect(barX, MENU_BTN.y + 16, barW, 2);

  if (menuOpen) {
    ctx.fillStyle = 'rgba(14, 16, 24, 0.95)';
    ctx.fillRect(MENU_DROPDOWN.x, MENU_DROPDOWN.y, MENU_DROPDOWN.width, MENU_DROPDOWN.height);
    ctx.strokeStyle = '#c9a227';
    ctx.strokeRect(
      MENU_DROPDOWN.x + 0.5,
      MENU_DROPDOWN.y + 0.5,
      MENU_DROPDOWN.width - 1,
      MENU_DROPDOWN.height - 1
    );

    for (const item of MENU_ITEMS) {
      const itemRect = {
        x: MENU_DROPDOWN.x + 4,
        y: MENU_DROPDOWN.y + item.yOffset,
        width: MENU_DROPDOWN.width - 8,
        height: 20,
      };

      if (hoveredMenuId === item.id) {
        ctx.fillStyle = 'rgba(201, 162, 39, 0.25)';
        ctx.fillRect(itemRect.x, itemRect.y, itemRect.width, itemRect.height);
      }

      const itemLabel = item.id === 'SOM' ? (isMuted ? 'Ligar Som' : 'Mutar Som') : item.label;
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = hoveredMenuId === item.id ? '#ffe66d' : '#ffffff';
      ctx.fillText(itemLabel, itemRect.x + 6, itemRect.y + 14);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#9aa5b1';
      ctx.fillText(item.keyHint, itemRect.x + itemRect.width - 6, itemRect.y + 14);
      ctx.textAlign = 'left';
    }
  }

  if (feedbackTimer > 0 && feedbackMsg) {
    ctx.fillStyle = 'rgba(14, 16, 24, 0.92)';
    ctx.fillRect(12, canvas.height - 32, canvas.width - 24, 22);
    ctx.strokeStyle = '#4ecdc4';
    ctx.strokeRect(12.5, canvas.height - 31.5, canvas.width - 25, 21);
    ctx.fillStyle = '#4ecdc4';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(feedbackMsg, 20, canvas.height - 17);
  }
}

function renderOverlayScreen(ctx, title, subtitle, extraLine = '') {
  ctx.fillStyle = 'rgba(10, 10, 16, 0.88)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(title, canvas.width / 2, 132);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(subtitle, canvas.width / 2, 182);

  if (extraLine) {
    ctx.fillStyle = '#4ecdc4';
    ctx.fillText(extraLine, canvas.width / 2, 214);
  }
  ctx.textAlign = 'left';
}

function renderInventoryScreen(ctx, player) {
  ctx.fillStyle = 'rgba(10, 10, 16, 0.90)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const boxX = 140;
  const boxY = 55;
  const boxW = 360;
  const boxH = 240;

  ctx.fillStyle = '#141724';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('INVENTÁRIO', canvas.width / 2, boxY + 28);

  ctx.textAlign = 'left';
  const itens = player.inventario || [];

  if (itens.length === 0) {
    ctx.fillStyle = '#9aa5b1';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('Mochila vazia.', boxX + 24, boxY + 70);
  } else {
    itens.forEach((item, index) => {
      const itemY = boxY + 62 + index * 32;
      ctx.fillStyle = '#1f2438';
      ctx.fillRect(boxX + 18, itemY - 14, boxW - 36, 24);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`${item.nome} (x${item.qtd})`, boxX + 26, itemY + 2);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#4ecdc4';
      ctx.font = '11px monospace';
      ctx.fillText(item.desc, boxX + boxW - 26, itemY + 2);
      ctx.textAlign = 'left';
    });
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e0b841';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('[I] ou [ESC] Fechar Inventário', canvas.width / 2, boxY + boxH - 16);
  ctx.textAlign = 'left';
}

function afastarInimigoAposFuga(enemy, player, tileMap) {
  if (!enemy || !player) return;
  enemy.fleeCooldownTimer = 1.8;

  let dx = enemy.x - player.x;
  let dy = enemy.y - player.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 0.001) {
    dx = 1;
    dy = 0;
  } else {
    dx /= dist;
    dy /= dist;
  }

  for (const passo of [28, 20, 14]) {
    const nx = enemy.x + dx * passo;
    const ny = enemy.y + dy * passo;
    if (!tileMap || typeof tileMap.checkCollision !== 'function') {
      enemy.x = nx;
      enemy.y = ny;
      break;
    }
    const hb = enemy.getHitboxAt(nx, ny);
    if (!tileMap.checkCollision(hb)) {
      enemy.x = nx;
      enemy.y = ny;
      break;
    }
  }
}

async function init() {
  if (!canvas || !ctx) {
    console.error('Elemento #game-canvas não encontrado.');
    return;
  }

  try {
    const [
      initialMapData,
      tilesetImage,
      playerSprite,
      battleBgImage,
      b1, b2, b3, b4, b5, b6,
      c1, c2, c3, c4, c5, c6,
      d1, d2, d3,
      e1, e2, e3,
      npcImagem,
    ] = await Promise.all([
      getMapJson('map01'),
      loadImage('./assets/tileset.png'),
      loadImage('./assets/heroi_padrao.png'),
      loadImage('./assets/spr_battle_empty.png'),
      loadImage('./assets/baixo1.png'),
      loadImage('./assets/baixo2.png'),
      loadImage('./assets/baixo3.png'),
      loadImage('./assets/baixo4.png'),
      loadImage('./assets/baixo5.png'),
      loadImage('./assets/baixo6.png'),
      loadImage('./assets/cima1.png'),
      loadImage('./assets/cima2.png'),
      loadImage('./assets/cima3.png'),
      loadImage('./assets/cima4.png'),
      loadImage('./assets/cima5.png'),
      loadImage('./assets/cima6.png'),
      loadImage('./assets/direita1.png'),
      loadImage('./assets/direita2.png'),
      loadImage('./assets/direita3.png'),
      loadImage('./assets/esquerda1.png'),
      loadImage('./assets/esquerda2.png'),
      loadImage('./assets/esquerda3.png'),
      loadImage('./assets/npc.png'),
    ]);
    const downFrames = [b1, b2, b3, b4, b5, b6].filter(Boolean);
    const upFrames = [c1, c2, c3, c4, c5, c6].filter(Boolean);
    // Andar para os lados: o frame 1 é o personagem parado e os frames 2 e 3 são os passos.
    // Ciclo do passo: parado, passo A, parado, passo B (o frame 1 também é o que aparece quando ele para).
    const rightFrames = [d1, d2, d1, d3].filter(Boolean);
    const leftFrames = [e1, e2, e1, e3].filter(Boolean);

    const input = new InputHandler();
    const saveSystem = new SaveSystem();
    const questSystem = new QuestSystem();
    const apiClient = new ApiClient();
    const audioManager = new AudioManager();
    const battleSystem = new BattleSystem(apiClient, audioManager);
    battleSystem.backgroundImage = battleBgImage;

    window.addEventListener('pointerdown', () => audioManager.unlock(), { once: true });
    window.addEventListener('keydown', () => audioManager.unlock(), { once: true });

    let currentMapKey = 'map01';
    let isTransitioningMap = false;
    let tileMap = new TileMap(initialMapData, tilesetImage);
    let camera = new Camera(
      canvas.width / MAP_SCALE,
      canvas.height / MAP_SCALE,
      tileMap.pixelWidth,
      tileMap.pixelHeight
    );

    const SPAWN_X = 300;
    const SPAWN_Y = 200;

    const player = new Player(SPAWN_X, SPAWN_Y, 'Arthur', playerSprite, {
      down: downFrames,
      up: upFrames,
      right: rightFrames,
      left: leftFrames,
    });
    player.classe = 'ESPADACHIM';
    player.fragmentosColetados = 0;
    player.fragmentosPurificados = 0;
    player.inventario = [
      { nome: 'Poção de Vida', qtd: 2, desc: 'Restaura 30 de HP' },
      { nome: 'Poção de Energia', qtd: 1, desc: 'Restaura 20 de MP' },
    ];

    let enemies = [];
    let respawnTimer = 0;

    let gameState = 'TITLE';
    let selectedClassIndex = 0;
    let overwritePending = false;
    const overwriteButton = document.getElementById('overwrite-save');
    const startButton = document.getElementById('start-game');
    function escolherClasse(sobrescrever = false) {
      if (gameState !== 'TITLE') return;
      audioManager.unlock();
      audioManager.playUi();
      overwritePending = sobrescrever;
      selectedClassIndex = 0;
      gameState = 'CLASS_SELECT';
      startButton.hidden = true;
      overwriteButton.hidden = true;
      canvas.focus({ preventScroll: true });
    }
    for (const button of [startButton, overwriteButton]) {
      button.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
      });
    }
    startButton.addEventListener('click', () => escolherClasse());
    overwriteButton.addEventListener('click', () => {
      if (gameState !== 'TITLE') return;
      if (!window.confirm('Quer iniciar uma nova partida no salvamento principal (Slot 1)?')) return;
      if (!window.confirm('Tem certeza? Ao escolher a classe, o progresso do Slot 1 será substituído.')) return;
      escolherClasse(true);
    });

    async function iniciarPartida(classeId, carregar = false, renascer = false) {
      const overwrite = overwritePending;
      overwritePending = false;
      gameState = 'LOADING';
      try {
        await setupWorld(carregar, classeId, renascer);
        if (overwrite) {
          if (apiClient.conectado) {
            const resposta = await apiClient.salvar(1);
            if (!resposta?.ok) throw new Error('O servidor não confirmou o salvamento do Slot 1.');
          }
          saveSystem.save(player);
          questSystem.salvar();
          avisar('Nova partida salva no Slot 1.');
        }
        gameState = 'PLAYING';
      } catch (erro) {
        window.alert(erro.message);
        gameState = 'TITLE';
      }
    }
    let feedbackMsg = '';
    let feedbackTimer = 0;
    let moveSyncTimer = 0;
    let encontroPendente = false;

    // NPCs de missão (camada "npc" do mapa) e conversa
    let npcs = [];
    let npcsDoTileMap = null;
    let npcPerto = null;
    let dialogo = { npc: null, indice: 0 };

    let menuOpen = false;
    let hoveredMenuId = null;

    function avisar(texto, duracao = 2.5) {
      feedbackMsg = texto;
      feedbackTimer = duracao;
    }

    function alternarSom() {
      audioManager.unlock();
      const mudo = audioManager.toggleMute();
      avisar(mudo ? 'Som mutado [N]' : 'Som ligado [N]', 1.6);
    }

    function executarAcaoMenu(acaoId) {
      if (acaoId === 'SOM') {
        menuOpen = false;
        hoveredMenuId = null;
        alternarSom();
        return;
      }

      audioManager.playUi();
      menuOpen = false;
      hoveredMenuId = null;

      if (acaoId === 'INVENTARIO') {
        gameState = 'INVENTORY';
      } else if (acaoId === 'SALVAR') {
        saveSystem.save(player);
        questSystem.salvar();
        if (apiClient.conectado) {
          apiClient.salvar(1).then((r) => avisar(r ? r.mensagem : 'Jogo salvo!'));
        } else {
          avisar('Jogo salvo localmente!');
        }
      } else if (acaoId === 'HUB') {
        if (apiClient.conectado) {
          apiClient.entrarNoHub().then((r) => {
            if (r && r.ok) {
              gameState = 'HUB';
              avisar(r.mensagem);
            }
          });
        } else {
          gameState = 'HUB';
        }
      } else if (acaoId === 'BAU') {
        if (apiClient.conectado) {
          apiClient.agir('ABRIR_BAU').then((r) => {
            if (r && r.estado === 'BATALHA' && r.inimigo) {
              const guardiao = new Enemy(player.x, player.y, r.inimigo.nome, r.inimigo.nivel);
              battleSystem.startBattle(player, guardiao, r);
              gameState = 'BATTLE';
            } else if (r) {
              avisar(r.mensagem);
            }
          });
        } else {
          avisar('Nenhum baú próximo no modo offline.');
        }
      } else if (acaoId === 'PAUSAR') {
        gameState = 'PAUSED';
      }
    }

    function getCanvasMousePos(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * GAME_WIDTH,
        y: ((event.clientY - rect.top) / rect.height) * GAME_HEIGHT,
      };
    }

    canvas.addEventListener('mousemove', (e) => {
      if (gameState !== 'PLAYING' || !menuOpen) {
        hoveredMenuId = null;
        return;
      }
      const pos = getCanvasMousePos(e);
      hoveredMenuId = null;
      for (const item of MENU_ITEMS) {
        const itemRect = {
          x: MENU_DROPDOWN.x + 4,
          y: MENU_DROPDOWN.y + item.yOffset,
          width: MENU_DROPDOWN.width - 8,
          height: 20,
        };
        if (pointInRect(pos.x, pos.y, itemRect)) {
          hoveredMenuId = item.id;
          break;
        }
      }
    });

    canvas.addEventListener('click', (e) => {
      audioManager.unlock();
      const pos = getCanvasMousePos(e);

      if (gameState === 'BATTLE') {
        battleSystem.clicarOpcao(pos.x, pos.y, player);
        return;
      }
      if (gameState === 'CLASS_SELECT') {
        const rects = getClassCardRects();
        for (let i = 0; i < rects.length; i++) {
          if (pointInRect(pos.x, pos.y, rects[i])) {
            audioManager.playUi();
            selectedClassIndex = i;
            const chosenId = CLASS_ORDER[selectedClassIndex];
            iniciarPartida(chosenId);
            return;
          }
        }
        return;
      }

      if (gameState !== 'PLAYING') return;

      if (pointInRect(pos.x, pos.y, AUDIO_BTN)) {
        alternarSom();
        return;
      }

      if (pointInRect(pos.x, pos.y, MENU_BTN)) {
        audioManager.playUi();
        menuOpen = !menuOpen;
        return;
      }

      if (menuOpen) {
        for (const item of MENU_ITEMS) {
          const itemRect = {
            x: MENU_DROPDOWN.x + 4,
            y: MENU_DROPDOWN.y + item.yOffset,
            width: MENU_DROPDOWN.width - 8,
            height: 20,
          };
          if (pointInRect(pos.x, pos.y, itemRect)) {
            executarAcaoMenu(item.id);
            return;
          }
        }
        menuOpen = false;
      }
    });

    const TIPOS_NO_MAPA = [
      { tipoKey: 'morto_vivo', nome: 'Morto-Vivo', qtd: 3, nivel: 1 },
      { tipoKey: 'hospedeiro_cristalino', nome: 'Hospedeiro Cristalino', qtd: 2, nivel: 2 },
      { tipoKey: 'monge_corrompido', nome: 'Monge Corrompido', qtd: 2, nivel: 3 },
      { tipoKey: 'boss_golem_de_pedra', nome: 'Boss Golem de Pedra', qtd: 1, nivel: 5 },
      { tipoKey: 'ferreiro_corrompido_boss', nome: 'Ferreiro Corrompido', qtd: 1, nivel: 6 },
      { tipoKey: 'sentinela_gelo', nome: 'Sentinela de Gelo', qtd: 2, nivel: 2 },
      { tipoKey: 'esqueleto_congelado', nome: 'Esqueleto Congelado', qtd: 2, nivel: 2 },
      { tipoKey: 'lobo_geada', nome: 'Lobo da Geada', qtd: 2, nivel: 3 },
    ];

    // Faixa de nível de cada inimigo em cada mapa: [mínimo, máximo]. Cada monstro que nasce
    // sorteia um nível dentro da faixa. Se o tipo não está aqui, usa o nível padrão de TIPOS_NO_MAPA.
    const NIVEIS_POR_MAPA = {
      map01: { morto_vivo: [5, 10] },
      map02: { morto_vivo: [10, 15] },
      map03: { morto_vivo: [15, 20] },
      map04: { hospedeiro_cristalino: [20, 25] },
      map05: { morto_vivo: [25, 30] },
      map06: {
        esqueleto_congelado: [30, 35],
        lobo_geada: [35, 40],
        sentinela_gelo: [40, 45],
        ferreiro_corrompido_boss: [45, 45],
      },
      map07: {
        monge_corrompido: [45, 49],
        boss_golem_de_pedra: [50, 50],
      },
    };

    // Cria o inimigo já sabendo o nível MÁXIMO da área dele (usado na queda de XP acima da área).
    function criarInimigoNoMapa(x, y, cfg, nivel) {
      const inimigo = new Enemy(x, y, cfg.nome, nivel, cfg.tipoKey);
      const faixa = NIVEIS_POR_MAPA[currentMapKey]?.[cfg.tipoKey];
      if (faixa) inimigo.nivelMaxArea = faixa[1];
      return inimigo;
    }

    // Recria os NPCs sempre que o mapa muda.
    function garantirNpcs() {
      if (npcsDoTileMap === tileMap) return;
      npcsDoTileMap = tileMap;
      npcs = (tileMap.npcs || []).map(
        (rect, indice) => new NPC(rect, questSystem.missoesDoMapa(currentMapKey, indice), npcImagem)
      );
      npcPerto = null;
    }

    function abrirDialogo(npc) {
      audioManager.playUi();
      menuOpen = false;
      dialogo = { npc, indice: 0 };
      gameState = 'DIALOGO';
    }

    function atualizarDialogo() {
      const missoes = dialogo.npc?.missoes || [];

      if (input.consumeKey('escape') || input.consumeKey('f')) {
        audioManager.playUi();
        gameState = 'PLAYING';
        return;
      }
      if (missoes.length === 0) return;

      if (input.consumeKey('w') || input.consumeKey('arrowup')) {
        dialogo.indice = (dialogo.indice - 1 + missoes.length) % missoes.length;
        audioManager.playUi();
      }
      if (input.consumeKey('s') || input.consumeKey('arrowdown')) {
        dialogo.indice = (dialogo.indice + 1) % missoes.length;
        audioManager.playUi();
      }

      if (input.consumeKey('enter')) {
        const missao = missoes[dialogo.indice];
        const status = questSystem.statusDe(missao.id);
        if (status === 'DISPONIVEL') {
          questSystem.aceitar(missao.id);
          audioManager.playUi();
          avisar(`Missão aceita: ${missao.titulo}`, 3);
          gameState = 'PLAYING'; // já sai da conversa, sem precisar apertar ESC
          return;
        } else if (status === 'PRONTA') {
          const nivelAntes = player.progressao.nivel;
          const r = questSystem.entregar(missao.id, player);
          if (r.ok) {
            audioManager.playSfx('rewards', { volume: 0.8 });
            const subiu = player.progressao.nivel > nivelAntes ? ` Você subiu para o nível ${player.progressao.nivel}!` : '';
            avisar(`Missão concluída! +${r.xp} XP.${subiu}`, 4);
          }
        }
      }
    }

    // Nível do monstro que nasce:
    // - jogador DENTRO da faixa: sorteia na faixa, com muito mais chance do nível do próprio jogador
    //   (quanto mais longe do nível dele, menos chance: peso = 1 / (1 + distância)^2);
    // - jogador ABAIXO da faixa (ex.: nível 5 numa área 10–15): nasce o nível mais próximo, o mínimo;
    // - jogador ACIMA da faixa: nasce o máximo da faixa.
    function sortearNivel(tipoKey, nivelPadrao) {
      const faixa = NIVEIS_POR_MAPA[currentMapKey]?.[tipoKey];
      if (!faixa) return nivelPadrao;
      const [minimo, maximo] = faixa;
      const nivelJogador = player.progressao?.nivel ?? minimo;
      if (nivelJogador < minimo) return minimo;
      if (nivelJogador > maximo) return maximo;

      const pesos = [];
      let total = 0;
      for (let nivel = minimo; nivel <= maximo; nivel++) {
        const peso = 1 / Math.pow(1 + Math.abs(nivel - nivelJogador), 2);
        pesos.push(peso);
        total += peso;
      }
      let sorteio = Math.random() * total;
      for (let i = 0; i < pesos.length; i++) {
        sorteio -= pesos[i];
        if (sorteio <= 0) return minimo + i;
      }
      return maximo;
    }

    const SPAWN_PERTO = {
      intervalo: 0.5, // segundos entre tentativas
      maxPorTentativa: 2, // quantos monstros podem nascer de uma vez a cada tentativa
      minPerto: 5, // quantos monstros queremos sempre por perto
      raioPerto: 420,
      distMin: 150,
      distMax: 340,
      maxVivos: 14,
    };
    let spawnPertoTimer = 0;
    let jogadorEstavaNaAreaDeInimigo = false;

    function sortearSpawnPerto(tipoKey, nivel) {
      const tempEnemy = new Enemy(0, 0, 'temp', nivel, tipoKey);
      for (let tentativa = 0; tentativa < 60; tentativa++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = SPAWN_PERTO.distMin + Math.random() * (SPAWN_PERTO.distMax - SPAWN_PERTO.distMin);
        const worldX = player.x + Math.cos(ang) * dist;
        const worldY = player.y + Math.sin(ang) * dist;
        const hitbox = tempEnemy.getHitboxAt(worldX, worldY);
        if (!tileMap.checkCollision(hitbox) && tileMap.isInsideEnemyArea(hitbox, tipoKey)) {
          return { x: worldX, y: worldY };
        }
      }
      return null;
    }

    // Nasce até `maxNovos` monstros perto do jogador (para quando já houver o suficiente por perto).
    function spawnarPertoDoPlayer(maxNovos = SPAWN_PERTO.maxPorTentativa) {
      for (let i = 0; i < maxNovos; i++) {
        if (!spawnarUmPertoDoPlayer()) break;
      }
    }

    function jogadorDentroDeAreaDeInimigo() {
      const hitbox = player.getHitboxAt(player.x, player.y);
      return TIPOS_NO_MAPA.some(
        (cfg) =>
          tileMap.getEnemyAreas(cfg.tipoKey).length > 0 &&
          tileMap.isInsideEnemyArea(hitbox, cfg.tipoKey)
      );
    }

    // Retorna true se nasceu um monstro.
    function spawnarUmPertoDoPlayer() {
      enemies = enemies.filter((e) => e.state !== 'DEAD');

      const distanciaDoPlayer = (e) => Math.hypot(e.x - player.x, e.y - player.y);
      const perto = enemies.filter((e) => distanciaDoPlayer(e) <= SPAWN_PERTO.raioPerto).length;
      if (perto >= SPAWN_PERTO.minPerto) return false;

      if (enemies.length >= SPAWN_PERTO.maxVivos) {
        let maisLonge = null;
        for (const e of enemies) {
          const key = String(e.tipoKey || '');
          if (key.includes('boss') || key.includes('ferreiro')) continue;
          if (!maisLonge || distanciaDoPlayer(e) > distanciaDoPlayer(maisLonge)) maisLonge = e;
        }
        if (!maisLonge || distanciaDoPlayer(maisLonge) <= SPAWN_PERTO.raioPerto) return false;
        enemies = enemies.filter((e) => e !== maisLonge);
      }

      const candidatos = TIPOS_NO_MAPA.filter(
        (cfg) =>
          !cfg.tipoKey.includes('boss') &&
          !cfg.tipoKey.includes('ferreiro') &&
          tileMap.getEnemyAreas(cfg.tipoKey).length > 0
      );
      for (let i = candidatos.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidatos[i], candidatos[j]] = [candidatos[j], candidatos[i]];
      }
      for (const cfg of candidatos) {
        const nivel = sortearNivel(cfg.tipoKey, cfg.nivel);
        const pos = sortearSpawnPerto(cfg.tipoKey, nivel);
        if (pos) {
          enemies.push(criarInimigoNoMapa(pos.x, pos.y, cfg, nivel));
          return true;
        }
      }
      return false;
    }

    function sortearSpawnNaArea(areas, tipoKey, nivel = 1) {
      if (!areas || !areas.length) return null;

      const tempEnemy = new Enemy(0, 0, 'temp', nivel, tipoKey);
      const hbOffsetX = tempEnemy.hitbox.offsetX;
      const hbOffsetY = tempEnemy.hitbox.offsetY;
      const hbW = tempEnemy.hitbox.width;
      const hbH = tempEnemy.hitbox.height;

      for (let tentativa = 0; tentativa < 40; tentativa++) {
        const area = areas[Math.floor(Math.random() * areas.length)];
        let hbX;
        let hbY;

        if (area.tipo === 'rect') {
          hbX = area.x + Math.random() * Math.max(1, area.width - hbW);
          hbY = area.y + Math.random() * Math.max(1, area.height - hbH);
        } else {
          hbX = area.minX + Math.random() * Math.max(1, area.maxX - area.minX - hbW);
          hbY = area.minY + Math.random() * Math.max(1, area.maxY - area.minY - hbH);
        }

        const worldX = hbX - hbOffsetX;
        const worldY = hbY - hbOffsetY;
        const hitboxFinal = tempEnemy.getHitboxAt(worldX, worldY);

        if (
          !tileMap.checkCollision(hitboxFinal) &&
          tileMap.isInsideEnemyArea(hitboxFinal, tipoKey)
        ) {
          return { x: worldX, y: worldY };
        }
      }

      for (const area of areas) {
        const minX = area.tipo === 'rect' ? area.x : area.minX;
        const maxX = area.tipo === 'rect' ? area.x + area.width - hbW : area.maxX - hbW;
        const minY = area.tipo === 'rect' ? area.y : area.minY;
        const maxY = area.tipo === 'rect' ? area.y + area.height - hbH : area.maxY - hbH;

        for (let py = minY; py <= maxY; py += 12) {
          for (let px = minX; px <= maxX; px += 12) {
            const worldX = px - hbOffsetX;
            const worldY = py - hbOffsetY;
            const hitboxFinal = tempEnemy.getHitboxAt(worldX, worldY);
            if (
              !tileMap.checkCollision(hitboxFinal) &&
              tileMap.isInsideEnemyArea(hitboxFinal, tipoKey)
            ) {
              return { x: worldX, y: worldY };
            }
          }
        }
      }

      return null;
    }

    function spawnEnemiesForCurrentMap() {
      const tiposNoMapa = TIPOS_NO_MAPA;
      const spawned = [];

      for (const cfg of tiposNoMapa) {
        const areas = tileMap.getEnemyAreas(cfg.tipoKey);
        if (!areas.length) continue;

        for (let i = 0; i < cfg.qtd; i++) {
          const nivel = sortearNivel(cfg.tipoKey, cfg.nivel);
          const pos = sortearSpawnNaArea(areas, cfg.tipoKey, nivel);
          if (pos) {
            spawned.push(criarInimigoNoMapa(pos.x, pos.y, cfg, nivel));
          }
        }
      }

      if (spawned.length > 0) {
        enemies = spawned;
      } else if (tileMap.enemySpawns && tileMap.enemySpawns.length > 0) {
        enemies = tileMap.enemySpawns.map((s) => {
          const raw = `${s.tipoKey || ''} ${s.name || ''}`.toLowerCase();
          if (raw.includes('ferreiro')) {
            return criarInimigoNoMapa(s.x, s.y, { nome: 'Ferreiro Corrompido', tipoKey: 'ferreiro_corrompido_boss' }, sortearNivel('ferreiro_corrompido_boss', 6));
          }
          return criarInimigoNoMapa(s.x, s.y, { nome: s.name, tipoKey: s.tipoKey || 'corrompido' }, sortearNivel(s.tipoKey, 1));
        });
      } else {
        enemies = [
          new Enemy(player.x + 80, player.y, 'Morto-Vivo', 1, 'morto_vivo'),
          new Enemy(player.x - 80, player.y + 40, 'Sentinela de Gelo', 2, 'sentinela_gelo'),
          new Enemy(player.x + 60, player.y - 60, 'Lobo da Geada', 2, 'lobo_geada'),
        ];
      }
    }

    // Nível mínimo para ENTRAR em cada mapa (a volta é sempre livre).
    const NIVEL_MINIMO_PARA_ENTRAR = { map07: 40 };
    let ultimaPosicaoForaDoPortal = null;

    async function checkAndUsePortals() {
      if (isTransitioningMap || !tileMap.portals || tileMap.portals.length === 0) return;

      const playerRect = player.getHitboxAt(player.x, player.y);

      if (!tileMap.portals.some((p) => rectsOverlap(playerRect, p))) {
        ultimaPosicaoForaDoPortal = { x: player.x, y: player.y };
      }

      for (const portal of tileMap.portals) {
        if (rectsOverlap(playerRect, portal)) {
          isTransitioningMap = true;

          const dest = await findDestinationPortal(portal.nome, currentMapKey);
          const nivelMinimo = dest ? NIVEL_MINIMO_PARA_ENTRAR[dest.targetMapKey] || 0 : 0;
          const nivelAtual = player.progressao?.nivel ?? 1;
          if (dest && nivelAtual < nivelMinimo) {
            // Nível insuficiente: avisa e devolve o jogador para fora do portal.
            avisar(`Você precisa ser nível ${nivelMinimo} para entrar aqui (seu nível: ${nivelAtual}).`, 3);
            if (ultimaPosicaoForaDoPortal) {
              player.x = ultimaPosicaoForaDoPortal.x;
              player.y = ultimaPosicaoForaDoPortal.y;
              camera.follow(player);
            }
            setTimeout(() => {
              isTransitioningMap = false;
            }, 900);
            break;
          }
          if (dest) {
            currentMapKey = dest.targetMapKey;
            ultimaPosicaoForaDoPortal = null;
            jogadorEstavaNaAreaDeInimigo = false;
            tileMap = new TileMap(dest.targetMapJson, tilesetImage);
            camera = new Camera(
              canvas.width / MAP_SCALE,
              canvas.height / MAP_SCALE,
              tileMap.pixelWidth,
              tileMap.pixelHeight
            );

            const spawn = getSafeSpawnPosition(dest.portal, dest.targetMapJson, player);
            player.x = spawn.x;
            player.y = spawn.y;

            spawnEnemiesForCurrentMap();
            camera.follow(player);
            avisar(`Entrou em ${currentMapKey.toUpperCase()} (${portal.nome})`, 1.5);
          } else {
            avisar(`Portal "${portal.nome}" sem destino conectado.`, 1.5);
          }

          setTimeout(() => {
            isTransitioningMap = false;
          }, 400);
          break;
        }
      }
    }

    player.aoGanharXp = total => {
      if (apiClient.conectado) apiClient.sincronizarXp(total).then(r => {
        if (!r?.ok) avisar(r?.mensagem || 'Falha ao sincronizar o XP.');
      });
    };

    apiClient.onEstadoAtualizado = (resp) => {
      if (!resp?.ok || !resp.heroi || resp.tipo === 'ESTADO' || resp.tipo === 'MENU') return;
      const h = resp.heroi;
      player.nome = h.nome || player.nome;
      // Uma resposta de movimento anterior ao ganho de XP pode chegar depois da evolução.
      if (!battleSystem.active && h.nivel >= player.progressao.nivel) player.vida = h.vida;
      player.fragmentosColetados = h.fragmentosColetados ?? player.fragmentosColetados;
      player.fragmentosPurificados = h.fragmentosPurificados ?? player.fragmentosPurificados;
    };

    async function setupWorld(loadFromSave = false, classeId = player.classe || 'ESPADACHIM', renascer = false) {
      currentMapKey = 'map01';
      menuOpen = false;
      const map01Data = await getMapJson('map01');
      tileMap = new TileMap(map01Data, tilesetImage);
      camera = new Camera(
        canvas.width / MAP_SCALE,
        canvas.height / MAP_SCALE,
        tileMap.pixelWidth,
        tileMap.pixelHeight
      );

      player.reset(SPAWN_X, SPAWN_Y);
      player.aplicarClasse(HERO_CLASS_CONFIGS[classeId]);
      player.fragmentosColetados = 0;
      player.fragmentosPurificados = 0;
      player.inventario = [
        { nome: 'Poção de Vida', qtd: 2, desc: 'Restaura 30 de HP' },
        { nome: 'Poção de Energia', qtd: 1, desc: 'Restaura 20 de MP' },
      ];

      if (loadFromSave) questSystem.carregar();
      else questSystem.reset();

      audioManager.playMusic();
      const online = await apiClient.conectar();
      const nomeClasse = HERO_CLASS_CONFIGS[classeId]?.nome || classeId;

      if (online) {
        // A página pode ter sido recarregada enquanto o Java continuou com a partida anterior.
        const situacao = await apiClient.estado();
        if (!situacao?.ok) throw new Error('O servidor não informou o estado da partida.');
        if (situacao.estado !== 'MENU') {
          const menu = await apiClient.voltarAoMenu();
          if (!menu?.ok) throw new Error(menu?.mensagem || 'Não foi possível voltar ao menu.');
        }
        if (loadFromSave) {
          const r = await apiClient.carregar(1, renascer);
          if (r && r.ok && r.heroi) {
            const classeSalva = HERO_CLASS_CONFIGS[r.heroi.classe?.toUpperCase()];
            if (classeSalva) {
              let total = r.heroi.xpTotal;
              if (total == null) {
                const local = saveSystem.load();
                const mesmoSlot = local?.nome === r.heroi.nome && local?.classe === classeSalva.id
                  && Math.hypot(local.x - r.heroi.x, local.y - r.heroi.y) < 32;
                total = mesmoSlot ? local.xpAtual || 0 : 0;
                const nivelSalvo = Math.min(50, Math.max(r.heroi.nivel, mesmoSlot ? local.nivel || 5 : 5));
                for (let n = 5; n < nivelSalvo; n++) total += xpParaSubirDoNivel(n);
                if (mesmoSlot) total = Math.max(total, local.xpTotal || 0);
              }
              player.progressao.addXp(total);
              player.pontosDeHabilidade = Math.max(0, player.progressao.nivel - 5);
              player.aplicarClasse(classeSalva);
              player.vida = Math.min(player.stats.getInt('VIDA_MAXIMA'), r.heroi.vida);
            }
            player.x = r.heroi.x ?? SPAWN_X;
            player.y = r.heroi.y ?? SPAWN_Y;
            avisar(r.mensagem);
          } else {
            const nova = await apiClient.novoJogo(player.nome, nomeClasse, player.stats.getInt('VIDA_MAXIMA'));
            if (!nova?.ok) throw new Error(nova?.mensagem || 'O servidor não iniciou a partida.');
            avisar(nova.mensagem);
          }
        } else {
          const r = await apiClient.novoJogo(player.nome, nomeClasse, player.stats.getInt('VIDA_MAXIMA'));
          if (!r?.ok) throw new Error(r?.mensagem || 'O servidor não iniciou a partida.');
          avisar(r.mensagem);
        }
        const progresso = await apiClient.sincronizarXp(player.progressao.xpTotal);
        if (!progresso?.ok) throw new Error('Reinicie o servidor Java na pasta atualizada para sincronizar o XP.');
      } else if (loadFromSave && saveSystem.hasSave()) {
        const saved = saveSystem.load();
        player.applySaveData(saved);
        avisar(`Save carregado como ${HERO_CLASS_CONFIGS[player.classe]?.nome || player.classe} (Offline).`);
      } else {
        avisar(`Classe ${nomeClasse} selecionada!`);
      }

      if (renascer) {
        player.vida = player.stats.getInt('VIDA_MAXIMA');
        player.energia = player.stats.getInt('ENERGIA_MAXIMA');
        player.state = 'IDLE';
      }

      spawnEnemiesForCurrentMap();
      spawnPertoTimer = SPAWN_PERTO.intervalo;
      jogadorEstavaNaAreaDeInimigo = false;
      camera.follow(player);
    }

    let lastTime = performance.now();

    function gameLoop(timestamp) {
      const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.05);
      lastTime = timestamp;

      if (feedbackTimer > 0) {
        feedbackTimer = Math.max(0, feedbackTimer - deltaTime);
      }

      if (input.consumeKey('n')) {
        alternarSom();
      }

      if (gameState === 'TITLE') {
        if (input.consumeKey('enter')) {
          escolherClasse();
        } else if (input.consumeKey('c')) {
          audioManager.unlock();
          audioManager.playUi();
          iniciarPartida(player.classe || 'ESPADACHIM', true);
        }
      } else if (gameState === 'CLASS_SELECT') {
        if (input.consumeKey('a') || input.consumeKey('arrowleft')) {
          audioManager.playUi();
          selectedClassIndex = (selectedClassIndex - 1 + CLASS_ORDER.length) % CLASS_ORDER.length;
        }
        if (input.consumeKey('d') || input.consumeKey('arrowright')) {
          audioManager.playUi();
          selectedClassIndex = (selectedClassIndex + 1) % CLASS_ORDER.length;
        }
        if (input.consumeKey('escape')) {
          audioManager.playUi();
          overwritePending = false;
          gameState = 'TITLE';
        } else if (input.consumeKey('enter') || input.consumeKey('j')) {
          audioManager.playUi();
          const chosenId = CLASS_ORDER[selectedClassIndex];
          iniciarPartida(chosenId);
        }
      } else if (gameState === 'PLAYING') {
        if (input.consumeKey('m')) {
          audioManager.playUi();
          menuOpen = !menuOpen;
        }

        if (input.consumeKey('escape')) {
          if (menuOpen) {
            audioManager.playUi();
            menuOpen = false;
          } else {
            executarAcaoMenu('PAUSAR');
          }
        }

        if (input.consumeKey('i')) executarAcaoMenu('INVENTARIO');
        if (input.consumeKey('p')) executarAcaoMenu('PAUSAR');
        if (input.consumeKey('g')) executarAcaoMenu('SALVAR');
        if (input.consumeKey('h')) executarAcaoMenu('HUB');
        if (input.consumeKey('e')) executarAcaoMenu('BAU');

        garantirNpcs();
        const hitboxJogador = player.getHitboxAt(player.x, player.y);
        npcPerto = npcs.find((n) => rectsOverlap(hitboxJogador, n.areaDeConversa)) || null;
        if (npcPerto && input.consumeKey('f')) abrirDialogo(npcPerto);

        const prevX = player.x;
        const prevY = player.y;
        player.update(deltaTime, input, tileMap);
        if (Math.hypot(player.x - prevX, player.y - prevY) > 0.25) {
          audioManager.playFootstep();
        }
        checkAndUsePortals();

        const mapaTemAreasDeSpawn = TIPOS_NO_MAPA.some(
          (cfg) => tileMap.getEnemyAreas(cfg.tipoKey).length > 0
        );
        if (mapaTemAreasDeSpawn) {
          // Ao ENTRAR numa área de inimigo, já nasce uma rajada de monstros ao redor.
          const naArea = jogadorDentroDeAreaDeInimigo();
          if (naArea && !jogadorEstavaNaAreaDeInimigo) {
            spawnarPertoDoPlayer(SPAWN_PERTO.minPerto);
            spawnPertoTimer = 0;
          }
          jogadorEstavaNaAreaDeInimigo = naArea;

          spawnPertoTimer += deltaTime;
          if (spawnPertoTimer >= SPAWN_PERTO.intervalo) {
            spawnPertoTimer = 0;
            spawnarPertoDoPlayer();
          }
        } else {
          const vivos = enemies.filter((e) => e.state !== 'DEAD').length;
          if (vivos <= 1) {
            respawnTimer += deltaTime;
            if (respawnTimer >= 4) {
              respawnTimer = 0;
              spawnEnemiesForCurrentMap();
            }
          } else {
            respawnTimer = 0;
          }
        }

        const zonaAtual = MAP_REGISTRY[currentMapKey]?.zona || 'FLORESTA_01';

        moveSyncTimer += deltaTime;
        if (apiClient.conectado && moveSyncTimer >= 0.25) {
          moveSyncTimer = 0;
          apiClient.mover(player.x, player.y, zonaAtual, true);
        }

        const playerRect = player.getHitboxAt(player.x, player.y);
        for (const enemy of enemies) {
          if (enemy.state === 'DEAD') continue;

          if (enemy.fleeCooldownTimer > 0) {
            enemy.fleeCooldownTimer = Math.max(0, enemy.fleeCooldownTimer - deltaTime);
            enemy.update(deltaTime, player, tileMap);
            continue;
          }

          enemy.update(deltaTime, player, tileMap);

          const enemyRect = enemy.getHitboxAt(enemy.x, enemy.y);
          if (rectsOverlap(playerRect, enemyRect)) {
            menuOpen = false;
            if (apiClient.conectado) {
              if (encontroPendente) break;
              encontroPendente = true;
              apiClient.encontro(enemy.tipoKey, enemy.nome, enemy.nivel).then((r) => {
                encontroPendente = false;
                if (gameState !== 'PLAYING') return;
                battleSystem.startBattle(player, enemy, r && r.ok && r.estado === 'BATALHA' ? r : null);
                gameState = 'BATTLE';
              });
            } else {
              battleSystem.startBattle(player, enemy, null);
              gameState = 'BATTLE';
            }
            break;
          }
        }

        camera.follow(player);
      } else if (gameState === 'HUB') {
        if (input.consumeKey('enter') || input.consumeKey('j')) {
          audioManager.playUi();
          if (apiClient.conectado) {
            apiClient.purificarFragmentos().then((r) => {
              if (r) avisar(r.mensagem);
            });
          } else if (player.fragmentosColetados > 0) {
            const qtd = player.fragmentosColetados;
            player.fragmentosPurificados += qtd;
            player.fragmentosColetados = 0;
            audioManager.playSfx('rewards', { volume: 0.7 });
            avisar(`${qtd} fragmento(s) purificado(s)!`);
          } else {
            avisar('Não há fragmentos para purificar.');
          }
        }
        if (input.consumeKey('escape') || input.consumeKey('h')) {
          audioManager.playUi();
          if (apiClient.conectado) {
            apiClient.sairDoHub().then(() => { gameState = 'PLAYING'; });
          } else {
            gameState = 'PLAYING';
          }
        }
      } else if (gameState === 'BATTLE') {
        const resultado = battleSystem.update(deltaTime, player, input);
        if (resultado === 'VITORIA') {
          for (const mudanca of questSystem.registrarMorte(battleSystem.enemy, currentMapKey)) {
            avisar(
              mudanca.pronta
                ? `Missão cumprida: ${mudanca.missao.titulo}! Volte ao NPC para entregar.`
                : `${mudanca.missao.titulo}: ${mudanca.progresso}/${mudanca.missao.quantidade}`,
              3.5
            );
          }
          gameState = 'PLAYING';
        } else if (resultado === 'FUGA') {
          afastarInimigoAposFuga(battleSystem.enemy, player, tileMap);
          moveSyncTimer = 0;
          gameState = 'PLAYING';
        } else if (resultado === 'DERROTA') {
          audioManager.playSfx('gameOver', { volume: 0.75 });
          gameState = 'GAME_OVER';
        }
      } else if (gameState === 'DIALOGO') {
        atualizarDialogo();
      } else if (gameState === 'PAUSED') {
        if (input.consumeKey('escape') || input.consumeKey('p')) {
          audioManager.playUi();
          gameState = 'PLAYING';
        } else if (input.consumeKey('g')) {
          audioManager.playUi();
          saveSystem.save(player);
          if (apiClient.conectado) apiClient.salvar(1);
          avisar('Progresso salvo no Slot 1!');
        }
      } else if (gameState === 'INVENTORY') {
        if (input.consumeKey('escape') || input.consumeKey('i')) {
          audioManager.playUi();
          gameState = 'PLAYING';
        }
      } else if (gameState === 'GAME_OVER') {
        if (input.consumeKey('r')) {
          audioManager.playUi();
          iniciarPartida(player.classe || 'ESPADACHIM', true, true);
        }
      }

      ctx.imageSmoothingEnabled = false;
      if (startButton.hidden && gameState === 'TITLE') {
        startButton.hidden = false;
        startButton.focus({ preventScroll: true });
      } else if (gameState !== 'TITLE') {
        startButton.hidden = true;
      }
      overwriteButton.hidden = gameState !== 'TITLE';
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (gameState === 'TITLE') {
        renderOverlayScreen(
          ctx,
          'MARK OF BALANCE',
          '',
          `Pressione [C] para Carregar Slot 1   |   [N] ${audioManager.muted ? 'Ligar Som' : 'Mutar Som'}`
        );
      } else if (gameState === 'LOADING') {
        renderOverlayScreen(ctx, 'MARK OF BALANCE', 'Preparando partida…');
      } else if (gameState === 'CLASS_SELECT') {
        renderClassSelectionScreen(ctx, selectedClassIndex);
      } else if (gameState === 'BATTLE') {
        battleSystem.render(ctx, canvas, player);
      } else if (gameState === 'HUB') {
        renderOverlayScreen(
          ctx,
          'SANTUÁRIO (HUB)',
          `Coletados: ${player.fragmentosColetados}   |   Purificados: ${player.fragmentosPurificados}`,
          '[ENTER] Purificar Fragmentos   |   [H] ou [ESC] Voltar ao Mapa'
        );
      } else if (gameState === 'INVENTORY') {
        renderInventoryScreen(ctx, player);
      } else {
        ctx.save();
        ctx.scale(MAP_SCALE, MAP_SCALE);
        tileMap.renderAllLayers(ctx, camera);
        for (const enemy of enemies) {
          enemy.render(ctx, camera);
        }
        garantirNpcs();
        for (const npc of npcs) {
          npc.render(ctx, camera, questSystem.marcadorPara(npc.missoes), gameState === 'PLAYING' && npc === npcPerto);
        }
        player.render(ctx, camera);
        ctx.restore();

        renderHUD(ctx, player, apiClient, audioManager, feedbackMsg, feedbackTimer, menuOpen, hoveredMenuId);
        renderMissoesAtivas(ctx, questSystem);
        if (gameState === 'DIALOGO' && dialogo.npc) {
          renderDialogoNpc(ctx, dialogo.npc, dialogo.indice, questSystem, player);
        }

        if (gameState === 'PAUSED') {
          renderOverlayScreen(
            ctx,
            'JOGO PAUSADO',
            '[P] ou [ESC] Continuar   |   [G] Salvar Slot 1',
            feedbackTimer > 0 ? feedbackMsg : `[N] ${audioManager.muted ? 'Ligar Som' : 'Mutar Som'}`
          );
        } else if (gameState === 'GAME_OVER') {
          renderOverlayScreen(
            ctx,
            'VOCÊ CAIU EM COMBATE',
            'Pressione [R] para Carregar Último Save'
          );
        }
      }

      input.endFrame();
      requestAnimationFrame(gameLoop);
    }

    requestAnimationFrame(gameLoop);
  } catch (erro) {
    console.error('Erro ao iniciar o jogo:', erro);
  }
}

init();