export class ApiClient {
  constructor() {
    const isLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.protocol === 'file:';

    this.wsUrl = isLocal
      ? 'ws://127.0.0.1:8080'
      : 'wss://mark-of-balance-java.onrender.com';

    this.ws = null;
    this.conectado = false;
    this.pendentes = [];
    this.onEstadoAtualizado = null;
  }

  conectar() {
    if (!this.wsUrl) return Promise.resolve(false);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
    return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      try {
        this.ws = new WebSocket(this.wsUrl);

        this.ws.onopen = () => {
          this.conectado = true;
          resolve(true);
        };

        this.ws.onerror = () => {
          this.conectado = false;
          resolve(false);
        };

        this.ws.onclose = () => {
          resolve(false);
          this.conectado = false;
          this.pendentes.forEach((fn) => fn(null));
          this.pendentes = [];
        };

        this.ws.onmessage = (ev) => {
          try {
            const resp = JSON.parse(ev.data);
            if (this.onEstadoAtualizado) {
              this.onEstadoAtualizado(resp);
            }
            const resolver = this.pendentes.shift();
            if (resolver) resolver(resp);
          } catch (e) {
            console.warn('Resposta inválida do cérebro:', ev.data);
          }
        };
      } catch (e) {
        resolve(false);
      }
    });
  }

  enviar(payload) {
    return new Promise((resolve) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        resolve(null);
        return;
      }
      this.pendentes.push(resolve);
      this.ws.send(JSON.stringify(payload));
    });
  }

  ping() {
    return this.enviar({ tipo: 'PING' });
  }

  estado() {
    return this.enviar({ tipo: 'ESTADO' });
  }

  novoJogo(nome = 'Arthur', classe = 'Guerreiro', vidaMaxima = 100) {
    return this.enviar({ tipo: 'NOVO_JOGO', nome, classe, vidaMaxima });
  }

  voltarAoMenu() {
    return this.enviar({ tipo: 'MENU' });
  }

  // semEncontro = true: só atualiza a posição no back, sem sortear encontro aleatório.
  mover(x, y, areaId = 'FLORESTA_01', semEncontro = false) {
    return this.enviar({ tipo: 'MOVER', x, y, areaId, semEncontro });
  }

  // O jogador encostou num monstro do mapa: o back inicia a batalha contra ESSE monstro.
  encontro(inimigoId, nome, nivel = 1) {
    return this.enviar({ tipo: 'ENCONTRO', inimigoId, nome, nivel });
  }

  agir(acao) {
    return this.enviar({ tipo: 'AGIR', acao });
  }

  comandoBatalha(comando, extra = {}) {
    return this.enviar({ tipo: 'BATALHA', comando, ...extra });
  }

  opcoesAtaque(categoria = 'FISICO') {
    return this.enviar({ tipo: 'OPCOES_ATAQUE', categoria });
  }

  opcoesItens() {
    return this.enviar({ tipo: 'OPCOES_ITENS' });
  }

  entrarNoHub() {
    return this.enviar({ tipo: 'HUB_ENTRAR' });
  }

  sairDoHub() {
    return this.enviar({ tipo: 'HUB_SAIR' });
  }

  purificarFragmentos() {
    return this.enviar({ tipo: 'PURIFICAR' });
  }

  sincronizarXp(xpTotal) {
    return this.enviar({ tipo: 'PROGRESSAO', xpTotal });
  }

  salvar(slot = 1) {
    return this.enviar({ tipo: 'SALVAR', slot });
  }

  // curar = true: depois de carregar, o herói volta com a vida cheia (renascer após morrer).
  carregar(slot = 1, curar = false) {
    return this.enviar({ tipo: 'CARREGAR', slot, curar });
  }
}