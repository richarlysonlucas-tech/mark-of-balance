export class SaveSystem {
  constructor(storageKey = 'mark_of_balance_save_v1') {
    this.storageKey = storageKey;
  }

  hasSave() {
    return localStorage.getItem(this.storageKey) !== null;
  }

  save(player) {
    const data = {
      ...player.toDTO(),
      savedAt: new Date().toISOString(),
    };

    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  load() {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) return null;

    try {
      const data = JSON.parse(raw);
      if (data && !data.baseStats && data.stats?.base) {
        data.baseStats = data.stats.base;
        data.modifiers = data.stats.modifiers || [];
      }
      return data;
    } catch {
      return null;
    }
  }

  clear() {
    localStorage.removeItem(this.storageKey);
  }
}