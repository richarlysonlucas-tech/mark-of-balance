
class AudioManager {

    constructor() {
        this.sounds = {};
        this.music = null;

        // Configuração de volume
        this.masterVolume = 0.7;
        this.sfxVolume = 0.8;
        this.musicVolume = 0.5;

        // Controle de desempenho
        this.activeSounds = new Set();
        this.maxConcurrentSounds = 8;

        // Inimigos originais
        this.loadSound("zombie", "assets/audio/zombie/zombie.mp3");
        this.loadSound("golem", "assets/audio/golem/golem.mp3");
        this.loadSound("enemy", "assets/audio/enemy/enemy.mp3");

        // Monge Corrompido
        this.loadSound("monkBasic", "assets/audio/enemies/area1/monk/monk_basic.mp3");
        this.loadSound("monkHeavy", "assets/audio/enemies/area1/monk/monk_heavy.mp3");
        this.loadSound("monkSpecial", "assets/audio/enemies/area1/monk/monk_special.mp3");

        // Mini Golem
        this.loadSound("miniGolem", "assets/audio/mini_golem/mini_golem.mp3");

        // Esqueleto
        this.loadSound("skeleton", "assets/audio/skeleton/skeleton.mp3");

        // Lobo de Gelo
        this.loadSound("iceWolfHowl", "assets/audio/ice_wolf/ice_wolf.mp3");
        this.loadSound("iceWolfBasic", "assets/audio/ice_wolf/ice_wolf_basic.mp3");

        // Sentinela de Gelo
        this.loadSound("sentinel", "assets/audio/sentinel/sentinel.mp3");

        // Ferreiro Boss
        this.loadSound("blacksmithBoss", "assets/audio/blacksmith_boss/blacksmith_boss.mp3");

        // Armas do jogador
        this.loadSound("sword", "assets/audio/combat/combat.mp3");
        this.loadSound("bow", "assets/audio/bow/bow.mp3");
        this.loadSound("staff", "assets/audio/staff/staff.mp3");

        // Magia e regeneração
        this.loadSound("magic", "assets/audio/magic/magic.mp3");
        this.loadSound("regeneration", "assets/audio/regeneration/regeneration.mp3");

        // Eventos do jogo
        this.loadSound("killEnemy", "assets/audio/kill enemy/kill enemy.mp3");
        this.loadSound("gameOver", "assets/audio/game over/game over.mp3");

        // Movimentação, recompensas e interface
        this.loadSound("walking", "assets/audio/footsteps/footsteps.mp3");
        this.loadSound("collect", "assets/audio/rewards/rewards.mp3");
        this.loadSound("interface", "assets/audio/ui/ui.mp3");
    }

    // Carregamento dos efeitos sonoros
    loadSound(name, path) {
        const projectRoot = new URL("../../", import.meta.url);
        const audioPath = new URL(path, projectRoot);

        const audio = new Audio(audioPath.href);
        audio.preload = "auto";

        this.sounds[name] = audio;
    }

    // Reprodução dos efeitos sonoros
    playSound(name) {
        const audio = this.sounds[name];

        if (!audio) {
            console.warn("Áudio não encontrado:", name);
            return;
        }

        if (this.activeSounds.size >= this.maxConcurrentSounds) {
            console.warn("Limite de sons simultâneos atingido");
            return;
        }

        const sound = audio.cloneNode();
        sound.volume = this.masterVolume * this.sfxVolume;

        this.activeSounds.add(sound);

        // Limpeza automática dos efeitos
        const cleanup = () => {
            this.activeSounds.delete(sound);
            sound.removeEventListener("ended", cleanup);
            sound.removeEventListener("error", cleanup);
        };

        sound.addEventListener("ended", cleanup);
        sound.addEventListener("error", cleanup);

        sound.play().catch(error => {
            console.warn("Erro no áudio:", error);
            cleanup();
        });
    }

    // Reprodução da música
    playMusic(path) {
        this.stopMusic();

        this.music = new Audio(path);
        this.music.loop = true;
        this.music.volume =
            this.masterVolume * this.musicVolume;

        this.music.play().catch(error => {
            console.warn("Erro na música:", error);
        });
    }

    // Interromper música
    stopMusic() {
        if (this.music) {
            this.music.pause();
            this.music.currentTime = 0;
            this.music = null;
        }
    }

    // Controle do volume geral
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));

        if (this.music) {
            this.music.volume =
                this.masterVolume * this.musicVolume;
        }
    }

    // Controle do volume dos efeitos
    setSfxVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }

    // Controle do volume da música
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));

        if (this.music) {
            this.music.volume =
                this.masterVolume * this.musicVolume;
        }
    }
}

export default AudioManager;
