// NPC de missões. A posição vem da camada "npc" do mapa (um retângulo desenhado no Tiled).
// Enquanto não existir um sprite, desenha um personagem simples. Para usar uma imagem sua,
// passe-a no parâmetro `imagem` (ex.: um PNG de 32x48, igual aos sprites do herói).
export class NPC {
  constructor(rect, missoes, imagem = null, nome = 'Guia da Região') {
    this.x = rect.x;
    this.y = rect.y;
    this.width = rect.width;
    this.height = rect.height;
    this.missoes = missoes;
    this.imagem = imagem;
    this.nome = nome;
  }

  get rect() {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }

  // Área em volta do NPC onde o jogador consegue conversar.
  get areaDeConversa() {
    const margem = 14;
    return {
      x: this.x - margem,
      y: this.y - margem,
      width: this.width + margem * 2,
      height: this.height + margem * 2,
    };
  }

  render(ctx, camera, marcador = null, perto = false) {
    const baseX = Math.round(this.x + this.width / 2 - camera.x);
    const baseY = Math.round(this.y + this.height - camera.y); // pés do NPC
    let topoY = baseY - 22;

    if (this.imagem && this.imagem.complete && this.imagem.naturalWidth > 0) {
      // Mesma escala do herói (o sprite dele tem 32x48 e é desenhado com 16x24): metade do tamanho original.
      const w = Math.round(this.imagem.naturalWidth * 0.5);
      const h = Math.round(this.imagem.naturalHeight * 0.5);
      ctx.drawImage(this.imagem, Math.round(baseX - w / 2), baseY - h, w, h);
      topoY = baseY - h;
    } else {
      // Sombra
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(baseX - 6, baseY - 2, 12, 3);
      // Capa
      ctx.fillStyle = '#5b3f99';
      ctx.fillRect(baseX - 6, baseY - 14, 12, 12);
      ctx.fillStyle = '#7a5bc4';
      ctx.fillRect(baseX - 5, baseY - 14, 10, 4);
      // Cabeça
      ctx.fillStyle = '#e8c39e';
      ctx.fillRect(baseX - 4, baseY - 21, 8, 7);
      // Capuz
      ctx.fillStyle = '#5b3f99';
      ctx.fillRect(baseX - 5, baseY - 22, 10, 3);
      ctx.fillRect(baseX - 5, baseY - 20, 2, 5);
      ctx.fillRect(baseX + 3, baseY - 20, 2, 5);
      // Olhos
      ctx.fillStyle = '#222';
      ctx.fillRect(baseX - 2, baseY - 18, 1, 1);
      ctx.fillRect(baseX + 1, baseY - 18, 1, 1);
    }

    if (marcador) {
      const balanco = Math.round(Math.sin(performance.now() / 250) * 1.5);
      ctx.textAlign = 'center';
      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#000';
      ctx.fillText(marcador, baseX + 1, topoY - 3 + balanco + 1);
      ctx.fillStyle = marcador === '?' ? '#6bff8a' : '#ffd84a';
      ctx.fillText(marcador, baseX, topoY - 3 + balanco);
    }

    if (perto) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 6px monospace';
      const texto = '[F] Falar';
      const largura = Math.ceil(ctx.measureText(texto).width) + 6;
      ctx.fillStyle = 'rgba(14, 16, 24, 0.9)';
      ctx.fillRect(Math.round(baseX - largura / 2), topoY - 22, largura, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(texto, baseX, topoY - 15);
    }
    ctx.textAlign = 'left';
  }
}
