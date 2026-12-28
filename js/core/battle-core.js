/*
 * 轻量回合制战斗核心。
 * 不碰 DOM，玩家动作与敌人动作分开返回事件列表，
 * 界面层负责播放动画、显示日志和允许下一次输入。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  const RULES = {
    defendReduction: 0.45,
    defendMp: 3,
    variance: 0.06,
    defenseScale: 0.55,
    vulnerableMultiplier: 1.4
  };

  SF.BATTLE_RULES = RULES;

  class BattleCore {
    constructor(state, enemyId, options) {
      const def = SF.Enemies[enemyId];
      if (!def) throw new Error('未知敌人：' + enemyId);
      this.state = state;
      this.enemyDef = def;
      this.rng = options && typeof options.rng === 'function' ? options.rng : Math.random;
      this.playerStats = state.getStats();
      if (state.player.hp <= 0) state.player.hp = 1;
      this.enemy = {
        id: enemyId,
        name: def.name,
        hp: def.maxHp,
        maxHp: def.maxHp,
        atk: def.atk,
        def: def.def,
        atkMult: 1,
        enraged: false,
        charging: false,
        vulnerable: false,
        pendingPattern: null,
        patternIndex: 0,
        pattern: def.pattern.slice()
      };
      this.guarding = false;
      this.finished = false;
      this.result = null;
    }

    variance() {
      const spread = RULES.variance;
      return 1 - spread + this.rng() * spread * 2;
    }

    calcPlayerDamage(power) {
      const base = this.playerStats.atk * power - this.enemy.def * RULES.defenseScale;
      const exposure = this.enemy.vulnerable
        ? (this.enemyDef.vulnerableMultiplier || RULES.vulnerableMultiplier)
        : 1;
      return Math.max(1, Math.round(base * this.variance() * exposure));
    }

    calcEnemyDamage(power) {
      const base = this.enemy.atk * this.enemy.atkMult * power - this.playerStats.def * RULES.defenseScale;
      return Math.max(1, Math.round(base * this.variance()));
    }

    getSnapshot() {
      return {
        player: {
          name: this.state.player.name,
          level: this.state.player.level,
          hp: this.state.player.hp,
          mp: this.state.player.mp,
          maxHp: this.playerStats.maxHp,
          maxMp: this.playerStats.maxMp,
          atk: this.playerStats.atk,
          def: this.playerStats.def,
          skills: this.state.player.skills.slice()
        },
        enemy: {
          id: this.enemy.id,
          name: this.enemy.name,
          hp: this.enemy.hp,
          maxHp: this.enemy.maxHp,
          atk: this.enemy.atk,
          def: this.enemy.def,
          atkMult: this.enemy.atkMult,
          enraged: this.enemy.enraged,
          charging: this.enemy.charging,
          vulnerable: this.enemy.vulnerable,
          art: this.enemyDef.art,
          description: this.enemyDef.description,
          exp: this.enemyDef.exp
        },
        guarding: this.guarding,
        finished: this.finished,
        result: this.result
      };
    }

    maybeEnrage(events) {
      const enrage = this.enemyDef.enrage;
      if (!enrage || this.enemy.enraged || this.enemy.hp <= 0) return;
      const ratio = this.enemy.hp / this.enemy.maxHp;
      if (ratio > enrage.hpPct) return;
      this.enemy.enraged = true;
      if (Array.isArray(enrage.pattern) && enrage.pattern.length > 0) {
        if (this.enemy.charging) {
          // 已经进入蓄力时不要吞掉玩家下一回合的提示；等这记强力攻击结算后再换阶段。
          this.enemy.pendingPattern = enrage.pattern.slice();
        } else {
          this.enemy.pattern = enrage.pattern.slice();
          this.enemy.patternIndex = 0;
        }
      }
      if (enrage.atkBonus) this.enemy.atkMult += enrage.atkBonus;
      events.push({
        type: 'enrage',
        target: 'enemy',
        text: enrage.text || (this.enemy.name + '进入了狂暴状态！')
      });
    }

    afterPlayerDamage(events) {
      if (this.enemy.hp <= 0) {
        this.finished = true;
        this.result = 'victory';
        events.push({
          type: 'victory',
          target: 'enemy',
          text: this.enemy.name + '倒下了。'
        });
        return;
      }
      this.maybeEnrage(events);
    }

    playerAttack() {
      if (this.finished) return { ok: false, events: [], finished: true, result: this.result };
      this.guarding = false;
      const exposed = this.enemy.vulnerable;
      const damage = this.calcPlayerDamage(1);
      this.enemy.hp = Math.max(0, this.enemy.hp - damage);
      const events = [{
        type: 'damage',
        target: 'enemy',
        amount: damage,
        exposed: exposed,
        text: '莱恩挥剑斩向' + this.enemy.name + '，造成 ' + damage + ' 点伤害。' + (exposed ? '（破绽）' : '')
      }];
      this.afterPlayerDamage(events);
      return { ok: true, events: events, finished: this.finished, result: this.result };
    }

    playerSkill(skillId) {
      if (this.finished) return { ok: false, events: [], finished: true, result: this.result };
      const skill = SF.Skills[skillId];
      if (!skill || !this.state.player.skills.includes(skillId)) {
        return { ok: false, events: [{ type: 'log', text: '还没有学会这个技能。' }] };
      }
      if (this.state.player.mp < skill.cost) {
        return { ok: false, events: [{ type: 'log', text: '魔力不足，无法使用「' + skill.name + '」。' }] };
      }
      this.guarding = false;
      this.state.player.mp -= skill.cost;
      const exposed = this.enemy.vulnerable;
      const damage = this.calcPlayerDamage(skill.power);
      this.enemy.hp = Math.max(0, this.enemy.hp - damage);
      const events = [
        {
          type: 'mp',
          target: 'player',
          amount: -skill.cost,
          text: '莱恩用出「' + skill.name + '」，消耗 ' + skill.cost + ' 点魔力。'
        },
        {
          type: 'damage',
          target: 'enemy',
          amount: damage,
          exposed: exposed,
          text: '剑势落下，对' + this.enemy.name + '造成 ' + damage + ' 点伤害。' + (exposed ? '（破绽）' : '')
        }
      ];
      this.afterPlayerDamage(events);
      return { ok: true, events: events, finished: this.finished, result: this.result };
    }

    playerDefend() {
      if (this.finished) return { ok: false, events: [], finished: true, result: this.result };
      this.guarding = true;
      const before = this.state.player.mp;
      const maxMp = this.playerStats.maxMp;
      this.state.player.mp = Math.min(maxMp, this.state.player.mp + RULES.defendMp);
      const gained = this.state.player.mp - before;
      return {
        ok: true,
        events: [{
          type: 'guard',
          target: 'player',
          mp: gained,
          text: gained > 0
            ? '莱恩稳住呼吸，摆出守势，恢复了 ' + gained + ' 点魔力。'
            : '莱恩稳住呼吸，摆出守势。'
        }],
        finished: false,
        result: null
      };
    }

    playerUseItem(itemId) {
      if (this.finished) return { ok: false, events: [], finished: true, result: this.result };
      const beforeHp = this.state.player.hp;
      const beforeMp = this.state.player.mp;
      const used = this.state.useConsumable(itemId);
      if (!used.ok) {
        let message = '现在无法使用这个道具。';
        if (used.reason === 'full') message = '状态已经很好了，现在用不上。';
        if (used.reason === 'not_owned') message = '背包里已经没有这个道具了。';
        return { ok: false, events: [{ type: 'log', text: message }] };
      }
      this.guarding = false;
      const events = [{
        type: 'item',
        target: 'player',
        text: '莱恩使用「' + used.item.name + '」。'
      }];
      if (used.hpRestored > 0 || (beforeHp !== this.state.player.hp)) {
        events.push({
          type: 'heal',
          target: 'player',
          hp: used.hpRestored,
          text: '恢复了 ' + used.hpRestored + ' 点生命。'
        });
      }
      if (used.mpRestored > 0 || (beforeMp !== this.state.player.mp)) {
        events.push({
          type: 'heal',
          target: 'player',
          mp: used.mpRestored,
          text: '恢复了 ' + used.mpRestored + ' 点魔力。'
        });
      }
      return { ok: true, events: events, finished: false, result: null };
    }

    _enemyAttack(move, events) {
      let damage = this.calcEnemyDamage(move.power);
      if (this.guarding) {
        damage = Math.max(1, Math.round(damage * RULES.defendReduction));
      }
      this.state.player.hp = Math.max(0, this.state.player.hp - damage);
      events.push({
        type: 'damage',
        target: 'player',
        amount: damage,
        text: move.text + ' 莱恩受到 ' + damage + ' 点伤害。'
      });
      if (this.state.player.hp <= 0) {
        this.finished = true;
        this.result = 'defeat';
        events.push({
          type: 'defeat',
          target: 'player',
          text: '视线一点点暗了下去……'
        });
      }
    }

    enemyTurn() {
      if (this.finished) return { ok: false, events: [], finished: true, result: this.result };
      const events = [];
      this.maybeEnrage(events);
      const pattern = this.enemy.pattern;
      const moveId = pattern[this.enemy.patternIndex % pattern.length];
      this.enemy.patternIndex += 1;
      const move = this.enemyDef.moves[moveId];
      if (!move) {
        this.guarding = false;
        return { ok: true, events: events, finished: false, result: null };
      }

      // 破绽只保护玩家的下一次行动；蓄力则由本次行动重新声明。
      this.enemy.vulnerable = false;
      this.enemy.charging = false;

      if (move.type === 'attack') {
        this._enemyAttack(move, events);
      } else if (move.type === 'charged') {
        this._enemyAttack(move, events);
        if (!this.finished) {
          this.enemy.vulnerable = true;
          events.push({
            type: 'expose',
            target: 'enemy',
            text: move.exposeText || (this.enemy.name + '泄了力，背上的星纹暗了一瞬——破绽出现了。')
          });
        }
      } else if (move.type === 'charge') {
        this.enemy.charging = true;
        events.push({
          type: 'charge',
          target: 'enemy',
          text: move.text || (this.enemy.name + '正在凝聚魔力……')
        });
      } else if (move.type === 'recover') {
        events.push({
          type: 'recover',
          target: 'enemy',
          text: move.text || (this.enemy.name + '喘着粗气，暂时停下了动作。')
        });
      } else if (move.type === 'buff') {
        const before = this.enemy.atkMult;
        const max = move.max || 2;
        this.enemy.atkMult = Math.min(max, this.enemy.atkMult + (move.amount || 0));
        events.push({
          type: 'buff',
          target: 'enemy',
          text: move.text + (this.enemy.atkMult > before ? ' 它的攻击提升了。' : ' 它的气息已经涨到了顶点。')
        });
      } else {
        events.push({ type: 'log', text: move.text || (this.enemy.name + '在雾里低吼。') });
      }

      // 狂暴恰好在蓄力时到来，就把新阶段放到强力攻击结算后生效。
      if (this.enemy.pendingPattern && move.type !== 'charge') {
        this.enemy.pattern = this.enemy.pendingPattern.slice();
        this.enemy.patternIndex = 0;
        this.enemy.pendingPattern = null;
      }

      this.guarding = false;
      return { ok: true, events: events, finished: this.finished, result: this.result };
    }
  }

  SF.BattleCore = BattleCore;
})();
