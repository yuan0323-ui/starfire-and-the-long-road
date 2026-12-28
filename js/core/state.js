(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  const STARTER_INVENTORY = {
    practice_sword: 1,
    work_apron: 1,
    herb: 2,
    clear_water: 1
  };

  const STARTER_EQUIPMENT = {
    weapon: 'practice_sword',
    armor: 'work_apron',
    accessory: null
  };

  function isObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  function numeric(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  class GameState {
    constructor() {
      this.resetEmpty();
    }

    resetEmpty() {
      this.chapterId = null;
      this.nodeId = null;
      this.status = 'idle';
      this.endingChapterId = null;
      this.endingNodeId = null;
      this.completedChapters = [];
      this.player = {
        name: '莱恩',
        level: 1,
        exp: 0,
        hp: 0,
        mp: 0,
        skills: []
      };
      this.inventory = {};
      this.equipment = { weapon: null, armor: null, accessory: null };
      this.flags = {};
      this.affinity = { lutia: 0 };
      this.appliedEffects = {};
      this.stats = {
        battlesWon: 0,
        choices: 0,
        playtimeSec: 0,
        startedAt: null
      };
    }

    newGame() {
      this.resetEmpty();
      this.player.skills = this.skillsForLevel(1);
      this.inventory = Object.assign({}, STARTER_INVENTORY);
      this.equipment = Object.assign({}, STARTER_EQUIPMENT);
      this.stats = {
        battlesWon: 0,
        choices: 0,
        playtimeSec: 0,
        startedAt: new Date().toISOString()
      };
      this.restoreFull();
      return this;
    }

    static fromSave(save) {
      if (!isObject(save)) throw new Error('存档数据不是有效对象');
      const state = new GameState();
      state.chapterId = typeof save.chapterId === 'string' ? save.chapterId : null;
      state.nodeId = typeof save.nodeId === 'string' ? save.nodeId : null;
      state.status = ['idle', 'in_progress', 'chapter_complete'].includes(save.status)
        ? save.status
        : (state.chapterId ? 'in_progress' : 'idle');
      state.endingChapterId = typeof save.endingChapterId === 'string' ? save.endingChapterId : null;
      state.endingNodeId = typeof save.endingNodeId === 'string' ? save.endingNodeId : null;
      state.completedChapters = Array.isArray(save.completedChapters)
        ? save.completedChapters.filter(function (id) { return typeof id === 'string'; })
        : [];

      const savedPlayer = isObject(save.player) ? save.player : {};
      state.player = {
        name: typeof savedPlayer.name === 'string' ? savedPlayer.name : '莱恩',
        level: Math.max(1, Math.floor(numeric(savedPlayer.level, 1))),
        exp: Math.max(0, Math.floor(numeric(savedPlayer.exp, 0))),
        hp: numeric(savedPlayer.hp, Number.NaN),
        mp: numeric(savedPlayer.mp, Number.NaN),
        skills: Array.isArray(savedPlayer.skills)
          ? savedPlayer.skills.filter(function (id) { return typeof id === 'string'; })
          : []
      };

      state.inventory = isObject(save.inventory)
        ? Object.assign({}, save.inventory)
        : Object.assign({}, STARTER_INVENTORY);
      Object.keys(state.inventory).forEach(function (id) {
        state.inventory[id] = Math.max(0, Math.floor(numeric(state.inventory[id], 0)));
        if (state.inventory[id] <= 0) delete state.inventory[id];
      });

      state.equipment = Object.assign({ weapon: null, armor: null, accessory: null }, isObject(save.equipment) ? save.equipment : STARTER_EQUIPMENT);
      SF.EQUIPMENT_TYPES.forEach(function (slot) {
        if (typeof state.equipment[slot] !== 'string') state.equipment[slot] = null;
      });

      state.flags = isObject(save.flags) ? Object.assign({}, save.flags) : {};
      state.affinity = { lutia: 0 };
      if (isObject(save.affinity)) {
        Object.keys(save.affinity).forEach(function (id) {
          state.affinity[id] = numeric(save.affinity[id], 0);
        });
      }
      state.appliedEffects = isObject(save.appliedEffects) ? Object.assign({}, save.appliedEffects) : {};

      const savedStats = isObject(save.stats) ? save.stats : {};
      state.stats = {
        battlesWon: Math.max(0, Math.floor(numeric(savedStats.battlesWon, 0))),
        choices: Math.max(0, Math.floor(numeric(savedStats.choices, 0))),
        playtimeSec: Math.max(0, Math.floor(numeric(savedStats.playtimeSec, 0))),
        startedAt: typeof savedStats.startedAt === 'string' ? savedStats.startedAt : new Date().toISOString()
      };

      state.syncSkills(state.player.level);
      state.normalizeVitals();
      return state;
    }

    normalizeVitals() {
      const stats = this.getStats();
      this.player.hp = Number.isFinite(this.player.hp)
        ? SF.Util.clamp(Math.round(this.player.hp), 0, stats.maxHp)
        : stats.maxHp;
      this.player.mp = Number.isFinite(this.player.mp)
        ? SF.Util.clamp(Math.round(this.player.mp), 0, stats.maxMp)
        : stats.maxMp;
    }

    restoreFull() {
      const stats = this.getStats();
      this.player.hp = stats.maxHp;
      this.player.mp = stats.maxMp;
    }

    getStats() {
      const level = Math.max(1, this.player.level);
      const stats = {
        maxHp: SF.BASE_STATS.maxHp + SF.LEVEL_GROWTH.maxHp * (level - 1),
        maxMp: SF.BASE_STATS.maxMp + SF.LEVEL_GROWTH.maxMp * (level - 1),
        atk: SF.BASE_STATS.atk + SF.LEVEL_GROWTH.atk * (level - 1),
        def: SF.BASE_STATS.def + SF.LEVEL_GROWTH.def * (level - 1)
      };
      SF.EQUIPMENT_TYPES.forEach((slot) => {
        const itemId = this.equipment[slot];
        const item = itemId ? SF.Items[itemId] : null;
        if (!item || !item.stats) return;
        Object.keys(item.stats).forEach(function (key) {
          stats[key] = (stats[key] || 0) + item.stats[key];
        });
      });
      return stats;
    }

    skillsForLevel(level) {
      return Object.keys(SF.Skills).filter(function (id) {
        return SF.Skills[id].learnLevel <= level;
      });
    }

    syncSkills(level) {
      // 保留存档里已有的技能（便于未来加入剧情习得的技能），
      // 同时补齐当前等级应当学会但旧存档缺失的技能。
      const learned = [];
      Object.keys(SF.Skills).forEach((id) => {
        if (SF.Skills[id].learnLevel <= level && !this.player.skills.includes(id)) {
          this.player.skills.push(id);
          learned.push(id);
        }
      });
      return learned;
    }

    getSkillList() {
      return this.player.skills
        .filter(function (id) { return Boolean(SF.Skills[id]); })
        .map(function (id) {
          return Object.assign({ id: id }, SF.Skills[id]);
        });
    }

    countItem(id) {
      return Math.max(0, Math.floor(Number(this.inventory[id]) || 0));
    }

    equipmentScore(item) {
      if (!item || !item.stats) return 0;
      const stats = item.stats;
      return (
        (stats.atk || 0) * 3 +
        (stats.def || 0) * 3 +
        (stats.maxHp || 0) * 0.25 +
        (stats.maxMp || 0) * 0.5
      );
    }

    addItem(id, quantity, options) {
      const item = SF.Items[id];
      if (!item) return null;
      const qty = Math.max(0, Math.floor(Number(quantity) || 0));
      if (qty <= 0) return null;
      this.inventory[id] = this.countItem(id) + qty;

      let equipped = false;
      if (SF.EQUIPMENT_TYPES.includes(item.type) && (!options || options.autoEquip !== false)) {
        const currentId = this.equipment[item.type];
        const currentItem = currentId ? SF.Items[currentId] : null;
        if (!currentItem || (!options || options.forceEquip) || this.equipmentScore(item) > this.equipmentScore(currentItem)) {
          equipped = this.equipItem(id, { silent: true }).ok;
        }
      }
      return { item: item, qty: qty, equipped: equipped };
    }

    equipItem(id, options) {
      const item = SF.Items[id];
      if (!item) return { ok: false, reason: 'unknown' };
      if (!SF.EQUIPMENT_TYPES.includes(item.type)) return { ok: false, reason: 'not_equipment' };
      if (this.countItem(id) <= 0) return { ok: false, reason: 'not_owned' };
      const before = this.getStats();
      const wasFullHp = this.player.hp >= before.maxHp;
      const wasFullMp = this.player.mp >= before.maxMp;
      const previous = this.equipment[item.type];
      this.equipment[item.type] = id;
      this.applyVitalChange(before, wasFullHp, wasFullMp);
      return {
        ok: true,
        item: item,
        slot: item.type,
        previous: previous,
        silent: Boolean(options && options.silent)
      };
    }

    unequip(slot) {
      if (!SF.EQUIPMENT_TYPES.includes(slot)) return { ok: false, reason: 'not_equipment' };
      const previous = this.equipment[slot];
      if (!previous) return { ok: false, reason: 'empty' };
      const before = this.getStats();
      const wasFullHp = this.player.hp >= before.maxHp;
      const wasFullMp = this.player.mp >= before.maxMp;
      this.equipment[slot] = null;
      this.applyVitalChange(before, wasFullHp, wasFullMp);
      return { ok: true, slot: slot, previous: previous };
    }

    applyVitalChange(before, wasFullHp, wasFullMp) {
      const after = this.getStats();
      if (wasFullHp) this.player.hp = after.maxHp;
      else this.player.hp = SF.Util.clamp(this.player.hp, 0, after.maxHp);
      if (wasFullMp) this.player.mp = after.maxMp;
      else this.player.mp = SF.Util.clamp(this.player.mp, 0, after.maxMp);
    }

    useConsumable(id) {
      const item = SF.Items[id];
      if (!item) return { ok: false, reason: 'unknown' };
      if (item.type !== 'consumable') return { ok: false, reason: 'not_consumable' };
      if (this.countItem(id) <= 0) return { ok: false, reason: 'not_owned' };
      const effect = item.effect || {};
      const stats = this.getStats();
      const canHp = Boolean(effect.hp) && this.player.hp < stats.maxHp;
      const canMp = Boolean(effect.mp) && this.player.mp < stats.maxMp;
      if (!canHp && !canMp) return { ok: false, reason: 'full' };

      this.inventory[id] -= 1;
      if (this.inventory[id] <= 0) delete this.inventory[id];

      const hpBefore = this.player.hp;
      const mpBefore = this.player.mp;
      if (effect.hp) this.player.hp = Math.min(stats.maxHp, this.player.hp + effect.hp);
      if (effect.mp) this.player.mp = Math.min(stats.maxMp, this.player.mp + effect.mp);
      return {
        ok: true,
        item: item,
        hpRestored: this.player.hp - hpBefore,
        mpRestored: this.player.mp - mpBefore
      };
    }

    /**
     * 应用剧情效果。返回可反馈给玩家的变化（物品、自动装备、恢复）。
     * 好感度是隐藏值，不放进提示中。
     */
    applyEffects(effects) {
      const result = {
        items: [],
        equipped: [],
        healed: false,
        flagsChanged: [],
        affinityChanged: false
      };
      if (!isObject(effects)) return result;

      if (effects.flags) {
        Object.keys(effects.flags).forEach((flag) => {
          this.flags[flag] = effects.flags[flag];
          result.flagsChanged.push(flag);
        });
      }
      if (effects.items) {
        Object.keys(effects.items).forEach((id) => {
          const added = this.addItem(id, effects.items[id], { autoEquip: true });
          if (!added) return;
          result.items.push({ id: id, qty: added.qty, item: added.item });
          if (added.equipped) result.equipped.push({ id: id, item: added.item });
        });
      }
      if (effects.affinity) {
        Object.keys(effects.affinity).forEach((id) => {
          this.affinity[id] = (Number(this.affinity[id]) || 0) + Number(effects.affinity[id] || 0);
          result.affinityChanged = true;
        });
      }
      if (effects.heal === 'full') {
        this.restoreFull();
        result.healed = true;
      }
      if (Array.isArray(effects.skills)) {
        effects.skills.forEach((id) => {
          if (SF.Skills[id] && !this.player.skills.includes(id)) this.player.skills.push(id);
        });
      }
      return result;
    }

    gainExp(amount) {
      const gained = Math.max(0, Math.floor(Number(amount) || 0));
      const levels = [];
      this.player.exp += gained;
      while (this.player.exp >= SF.expToNext(this.player.level)) {
        this.player.exp -= SF.expToNext(this.player.level);
        this.player.level += 1;
        levels.push(this.player.level);
      }
      let learned = [];
      if (levels.length > 0) {
        learned = this.syncSkills(this.player.level);
        this.restoreFull();
      }
      return {
        expGained: gained,
        levelsGained: levels,
        learnedSkills: learned,
        restored: levels.length > 0
      };
    }

    recordBattleWin() {
      this.stats.battlesWon += 1;
    }

    recordChoice() {
      this.stats.choices += 1;
    }

    tick(seconds) {
      this.stats.playtimeSec += Math.max(0, Number(seconds) || 0);
    }

    startChapter(chapterId, nodeId) {
      this.chapterId = chapterId;
      this.nodeId = nodeId;
      this.status = 'in_progress';
      this.endingChapterId = null;
      this.endingNodeId = null;
    }

    completeChapter(chapterId, nodeId) {
      if (!this.completedChapters.includes(chapterId)) this.completedChapters.push(chapterId);
      this.status = 'chapter_complete';
      this.endingChapterId = chapterId;
      this.endingNodeId = nodeId || this.endingNodeId || null;
      this.nodeId = null;
    }

    toSave() {
      return {
        schemaVersion: SF.SAVE_SCHEMA_VERSION,
        gameVersion: SF.GAME_VERSION,
        chapterId: this.chapterId,
        nodeId: this.nodeId,
        status: this.status,
        endingChapterId: this.endingChapterId,
        endingNodeId: this.endingNodeId,
        completedChapters: this.completedChapters.slice(),
        player: SF.Util.clone(this.player),
        inventory: SF.Util.clone(this.inventory),
        equipment: SF.Util.clone(this.equipment),
        flags: SF.Util.clone(this.flags),
        affinity: SF.Util.clone(this.affinity),
        appliedEffects: SF.Util.clone(this.appliedEffects),
        stats: SF.Util.clone(this.stats),
        savedAt: new Date().toISOString()
      };
    }
  }

  SF.State = GameState;
})();
