/*
 * 战斗界面。对话式布局 + 回合制行动条。
 * 纯 HTML/CSS 控件，敌人和莱恩使用透明 PNG 立绘。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});
  const UI = (SF.UI = SF.UI || {});

  class BattleUI {
    constructor(game, node, chapter) {
      this.game = game;
      this.state = game.state;
      this.node = node;
      this.chapter = chapter;
      this.enemyDef = SF.Enemies[node.enemy];
      if (!this.enemyDef) throw new Error('未知敌人：' + node.enemy);
      this.core = new SF.BattleCore(this.state, node.enemy);
      this.root = UI.byId('battleLayer');
      this.destroyed = false;
      this.locked = true;
      this.runId = 0;
      this.submenuOpen = false;
      this.startSnapshot = {
        hp: this.state.player.hp,
        mp: this.state.player.mp,
        inventory: SF.Util.clone(this.state.inventory)
      };
    }

    bgmTrack() {
      const scene = this.chapter.scenes[this.node.scene];
      return scene && scene.bgm ? scene.bgm : 'forest';
    }

    start() {
      if (!this.root) return;
      SF.UI.stopTyping();
      SF.UI.clearChoice();
      SF.UI.hideDialogue();
      SF.UI.hideExplore();
      SF.UI.hideCard();
      SF.UI.hideEnding();
      SF.UI.clearCast();
      SF.UI.setMode('battle');
      if (SF.Audio) {
        SF.Audio.sfx('confirm');
        SF.Audio.playBgm(this.bgmTrack());
      }
      this.root.hidden = false;
      this.renderShell();
      this.bindActions();
      this.addLog(this.node.intro || (this.enemyDef.name + '挡住了去路。'));
      this.addLog('战斗开始。');
      this.updateUI();

      const mustShowTutorial = Boolean(this.node.tutorial && !this.state.flags.__seenBattleTutorial);
      if (mustShowTutorial) {
        this.state.flags.__seenBattleTutorial = true;
        if (typeof this.game.saveAutoQuiet === 'function') this.game.saveAutoQuiet();
        this.showTutorial();
      } else {
        this.setLocked(false);
      }
    }

    destroy() {
      this.destroyed = true;
      this.runId += 1;
      this.closeSubmenu();
      if (this.root) {
        this.root.hidden = true;
        this.root.innerHTML = '';
      }
      this.locked = true;
    }

    renderShell() {
      const enemy = this.enemyDef;
      const enemyArt = SF.Assets.enemy(enemy.art || this.node.enemy);
      const playerArt = SF.Assets.character('layne', 'serious');
      const scene = this.chapter.scenes[this.node.scene];
      const sceneName = scene ? scene.name : '';

      this.root.innerHTML =
        '<div class="battle-shell">' +
          '<header class="battle-header">' +
            '<div class="battle-header__left">' +
              '<span class="battle-header__tag">' + UI.icon('sword') + '<span>战斗</span></span>' +
              '<span class="battle-header__place">' + UI.escape(sceneName) + '</span>' +
            '</div>' +
            '<span class="battle-turn" id="battleTurn">你的回合</span>' +
          '</header>' +
          '<div class="battle-arena">' +
            '<section class="battle-enemy-panel" aria-label="敌人状态">' +
              '<p class="eyebrow">魔力侵蚀</p>' +
              '<h2 id="battleEnemyName">' + UI.escape(enemy.name) + '</h2>' +
              '<p class="battle-enemy-desc">' + UI.escape(enemy.description || '') + '</p>' +
              '<div class="battle-bar battle-bar--enemy">' +
                '<div class="battle-bar__head"><span>生命</span><span id="battleEnemyHpText">0 / 0</span></div>' +
                '<div class="battle-bar__track" role="progressbar" aria-label="敌人生命" aria-valuemin="0" aria-valuemax="' + enemy.maxHp + '" aria-valuenow="' + enemy.maxHp + '" id="battleEnemyHpBar">' +
                  '<span class="battle-bar__fill" id="battleEnemyHpFill"></span>' +
                '</div>' +
              '</div>' +
              '<div class="battle-enemy-tags" id="battleEnemyTags"></div>' +
            '</section>' +
            '<div class="battle-enemy-sprite" id="battleEnemySprite">' +
              (enemyArt.path
                ? '<img src="' + UI.escape(enemyArt.path) + '" alt="' + UI.escape(enemy.name) + '" draggable="false">'
                : '<div class="battle-enemy-sprite__fallback">' + UI.icon('moon') + '</div>') +
              '<div class="battle-float-root" id="battleEnemyFloat" aria-hidden="true"></div>' +
            '</div>' +
            '<section class="battle-player-card" id="battlePlayerCard" aria-label="莱恩状态">' +
              '<div class="battle-player-portrait">' +
                (playerArt.path
                  ? '<img src="' + UI.escape(playerArt.path) + '" alt="莱恩战斗立绘" draggable="false">'
                  : '<span>' + UI.icon('sword') + '</span>') +
              '</div>' +
              '<div class="battle-player-main">' +
                '<div class="battle-player-name"><h3>' + UI.escape(this.state.player.name) + '</h3><span id="battlePlayerLevel">Lv. ' + this.state.player.level + '</span></div>' +
                '<div class="battle-player-bars">' +
                  '<div class="battle-bar battle-bar--hp">' +
                    '<div class="battle-bar__head"><span>生命</span><span id="battlePlayerHpText">0 / 0</span></div>' +
                    '<div class="battle-bar__track" role="progressbar" aria-label="莱恩生命" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" id="battlePlayerHpBar">' +
                      '<span class="battle-bar__fill" id="battlePlayerHpFill"></span>' +
                    '</div>' +
                  '</div>' +
                  '<div class="battle-bar battle-bar--mp">' +
                    '<div class="battle-bar__head"><span>魔力</span><span id="battlePlayerMpText">0 / 0</span></div>' +
                    '<div class="battle-bar__track" role="progressbar" aria-label="莱恩魔力" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" id="battlePlayerMpBar">' +
                      '<span class="battle-bar__fill" id="battlePlayerMpFill"></span>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="battle-player-stats">' +
                  '<span>攻击 <strong id="battlePlayerAtk">0</strong></span>' +
                  '<span>防御 <strong id="battlePlayerDef">0</strong></span>' +
                '</div>' +
              '</div>' +
              '<div class="battle-float-root" id="battlePlayerFloat" aria-hidden="true"></div>' +
            '</section>' +
            '<section class="battle-log-wrap" aria-label="战斗记录">' +
              '<div class="battle-log-head"><span>战斗记录</span><span class="battle-log-head__mark">' + UI.icon('sparkle') + '</span></div>' +
              '<div class="battle-log" id="battleLog" role="log" aria-live="polite"></div>' +
            '</section>' +
          '</div>' +
          '<div class="battle-actions" role="group" aria-label="战斗指令">' +
            '<button class="battle-action" type="button" data-battle-action="attack">' +
              '<span class="battle-action__icon">' + UI.icon('sword') + '</span>' +
              '<span class="battle-action__text"><strong>攻击</strong><small>普通攻击</small></span>' +
            '</button>' +
            '<button class="battle-action" type="button" data-battle-action="skill">' +
              '<span class="battle-action__icon">' + UI.icon('sparkle') + '</span>' +
              '<span class="battle-action__text"><strong>技能</strong><small>消耗魔力</small></span>' +
            '</button>' +
            '<button class="battle-action" type="button" data-battle-action="defend">' +
              '<span class="battle-action__icon">' + UI.icon('shield') + '</span>' +
              '<span class="battle-action__text"><strong>防御</strong><small>减伤 · 回魔</small></span>' +
            '</button>' +
            '<button class="battle-action" type="button" data-battle-action="item">' +
              '<span class="battle-action__icon">' + UI.icon('bag') + '</span>' +
              '<span class="battle-action__text"><strong>道具</strong><small>使用背包</small></span>' +
            '</button>' +
          '</div>' +
          '<div class="battle-submenu" id="battleSubmenu" hidden></div>' +
          '<div class="battle-result" id="battleResult" hidden></div>' +
        '</div>';

      this.el = {
        turn: this.root.querySelector('#battleTurn'),
        enemyName: this.root.querySelector('#battleEnemyName'),
        enemySprite: this.root.querySelector('#battleEnemySprite'),
        enemyFloat: this.root.querySelector('#battleEnemyFloat'),
        enemyHpFill: this.root.querySelector('#battleEnemyHpFill'),
        enemyHpText: this.root.querySelector('#battleEnemyHpText'),
        enemyHpBar: this.root.querySelector('#battleEnemyHpBar'),
        enemyTags: this.root.querySelector('#battleEnemyTags'),
        playerCard: this.root.querySelector('#battlePlayerCard'),
        playerFloat: this.root.querySelector('#battlePlayerFloat'),
        playerLevel: this.root.querySelector('#battlePlayerLevel'),
        playerHpFill: this.root.querySelector('#battlePlayerHpFill'),
        playerHpText: this.root.querySelector('#battlePlayerHpText'),
        playerHpBar: this.root.querySelector('#battlePlayerHpBar'),
        playerMpFill: this.root.querySelector('#battlePlayerMpFill'),
        playerMpText: this.root.querySelector('#battlePlayerMpText'),
        playerMpBar: this.root.querySelector('#battlePlayerMpBar'),
        playerAtk: this.root.querySelector('#battlePlayerAtk'),
        playerDef: this.root.querySelector('#battlePlayerDef'),
        log: this.root.querySelector('#battleLog'),
        actions: Array.from(this.root.querySelectorAll('[data-battle-action]')),
        submenu: this.root.querySelector('#battleSubmenu'),
        result: this.root.querySelector('#battleResult')
      };

      const image = this.el.enemySprite.querySelector('img');
      if (image) {
        image.addEventListener('error', function () {
          image.style.display = 'none';
          this.el.enemySprite.classList.add('is-missing');
        }.bind(this));
      }
    }

    bindActions() {
      const self = this;
      this.el.actions.forEach(function (button) {
        button.addEventListener('click', function () {
          if (self.locked || self.core.finished) return;
          const action = button.getAttribute('data-battle-action');
          if (action === 'attack') self.doAction('attack');
          else if (action === 'defend') self.doAction('defend');
          else if (action === 'skill') self.openSkills();
          else if (action === 'item') self.openItems();
        });
      });
    }

    setLocked(locked) {
      this.locked = Boolean(locked);
      if (this.el && this.el.actions) {
        this.el.actions.forEach(function (button) {
          button.disabled = Boolean(locked);
        });
      }
    }

    setTurn(text) {
      if (!this.el || !this.el.turn) return;
      let display = text;
      let warning = false;
      let opening = false;
      if (text === '你的回合' && this.core && !this.core.finished) {
        const snapshot = this.core.getSnapshot();
        if (snapshot.enemy.charging) {
          display = '对方蓄力中';
          warning = true;
        } else if (snapshot.enemy.vulnerable) {
          display = '破绽 · 你的回合';
          opening = true;
        }
      }
      this.el.turn.textContent = display;
      this.el.turn.classList.toggle('is-warning', warning);
      this.el.turn.classList.toggle('is-opening', opening);
    }

    addLog(text) {
      if (!text || !this.el || !this.el.log) return;
      const line = document.createElement('p');
      line.className = 'battle-log__line';
      line.textContent = text;
      this.el.log.appendChild(line);
      while (this.el.log.children.length > 22) {
        this.el.log.removeChild(this.el.log.firstElementChild);
      }
      this.el.log.scrollTop = this.el.log.scrollHeight;
    }

    updateUI() {
      if (this.destroyed || !this.el) return;
      const snapshot = this.core.getSnapshot();
      const player = snapshot.player;
      const enemy = snapshot.enemy;
      const hpPct = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
      const mpPct = Math.max(0, Math.min(100, Math.round((player.mp / player.maxMp) * 100)));
      const enemyPct = Math.max(0, Math.min(100, Math.round((enemy.hp / enemy.maxHp) * 100)));
      this.el.playerHpFill.style.width = hpPct + '%';
      this.el.playerMpFill.style.width = mpPct + '%';
      this.el.enemyHpFill.style.width = enemyPct + '%';
      this.el.playerHpText.textContent = Math.max(0, Math.round(player.hp)) + ' / ' + player.maxHp;
      this.el.playerMpText.textContent = Math.max(0, Math.round(player.mp)) + ' / ' + player.maxMp;
      this.el.enemyHpText.textContent = Math.max(0, Math.round(enemy.hp)) + ' / ' + enemy.maxHp;
      this.el.playerHpBar.setAttribute('aria-valuemax', String(player.maxHp));
      this.el.playerHpBar.setAttribute('aria-valuenow', String(Math.max(0, Math.round(player.hp))));
      this.el.playerMpBar.setAttribute('aria-valuemax', String(player.maxMp));
      this.el.playerMpBar.setAttribute('aria-valuenow', String(Math.max(0, Math.round(player.mp))));
      this.el.enemyHpBar.setAttribute('aria-valuemax', String(enemy.maxHp));
      this.el.enemyHpBar.setAttribute('aria-valuenow', String(Math.max(0, Math.round(enemy.hp))));
      this.el.playerAtk.textContent = String(player.atk);
      this.el.playerDef.textContent = String(player.def);
      this.el.playerLevel.textContent = 'Lv. ' + player.level;
      this.el.playerCard.classList.toggle('is-guarding', Boolean(snapshot.guarding));
      this.el.playerCard.classList.toggle('is-low', player.hp / player.maxHp <= 0.3);
      this.el.enemySprite.classList.toggle('is-enraged', Boolean(enemy.enraged));
      this.el.enemySprite.classList.toggle('is-buffed', enemy.atkMult > 1.001);
      this.el.enemySprite.classList.toggle('is-charging', Boolean(enemy.charging));
      this.el.enemySprite.classList.toggle('is-vulnerable', Boolean(enemy.vulnerable));

      const tags = [];
      if (enemy.charging) tags.push('<span class="battle-tag battle-tag--charging">' + UI.icon('sparkle') + ' 蓄力中</span>');
      if (enemy.vulnerable) tags.push('<span class="battle-tag battle-tag--opening">' + UI.icon('star') + ' 破绽</span>');
      if (enemy.enraged) tags.push('<span class="battle-tag battle-tag--rage">' + UI.icon('flame') + ' 狂暴</span>');
      if (enemy.atkMult > 1.001) tags.push('<span class="battle-tag">攻击 ×' + enemy.atkMult.toFixed(2) + '</span>');
      tags.push('<span class="battle-tag battle-tag--soft">被魔力侵蚀</span>');
      this.el.enemyTags.innerHTML = tags.join('');
    }

    floatText(root, text, tone) {
      if (!root) return;
      const float = document.createElement('span');
      float.className = 'battle-float battle-float--' + (tone || 'damage');
      float.textContent = text;
      root.appendChild(float);
      window.setTimeout(function () {
        if (float.parentNode) float.parentNode.removeChild(float);
      }, 1000);
    }

    flashClass(node, className, duration) {
      if (!node) return;
      node.classList.remove(className);
      void node.offsetWidth;
      node.classList.add(className);
      window.setTimeout(function () {
        if (node) node.classList.remove(className);
      }, duration || 380);
    }

    animateEvent(event) {
      if (!event) return;
      if (event.type === 'damage') {
        if (SF.Audio) SF.Audio.sfx('hit');
        if (event.target === 'enemy') {
          this.flashClass(this.el.enemySprite, 'is-hit', 420);
          this.floatText(this.el.enemyFloat, '−' + event.amount, event.exposed ? 'expose' : 'damage');
        } else {
          this.flashClass(this.el.playerCard, 'is-hit', 420);
          this.floatText(this.el.playerFloat, '−' + event.amount, 'damage');
        }
      } else if (event.type === 'heal') {
        const amount = event.hp != null ? '+' + event.hp : '+' + event.mp + ' MP';
        if (SF.Audio) SF.Audio.sfx('heal');
        this.flashClass(this.el.playerCard, 'is-healed', 520);
        this.floatText(this.el.playerFloat, amount, 'heal');
      } else if (event.type === 'mp') {
        if (event.amount < 0) this.floatText(this.el.playerFloat, event.amount + ' MP', 'mp');
      } else if (event.type === 'buff') {
        if (SF.Audio) SF.Audio.sfx('star');
        this.flashClass(this.el.enemySprite, 'is-buffed-pulse', 500);
        this.floatText(this.el.enemyFloat, '攻击提升', 'buff');
      } else if (event.type === 'enrage') {
        if (SF.Audio) SF.Audio.sfx('star');
        this.flashClass(this.el.enemySprite, 'is-enrage-pulse', 700);
      } else if (event.type === 'charge') {
        if (SF.Audio) SF.Audio.sfx('star');
        this.flashClass(this.el.enemySprite, 'is-charge-pulse', 650);
        this.floatText(this.el.enemyFloat, '蓄力', 'charge');
      } else if (event.type === 'expose') {
        if (SF.Audio) SF.Audio.sfx('select');
        this.flashClass(this.el.enemySprite, 'is-expose-pulse', 600);
        this.floatText(this.el.enemyFloat, '破绽', 'expose');
      } else if (event.type === 'recover') {
        this.flashClass(this.el.enemySprite, 'is-recover-pulse', 600);
      } else if (event.type === 'guard') {
        if (SF.Audio) SF.Audio.sfx('select');
        this.floatText(this.el.playerFloat, '守势', 'guard');
      } else if (event.type === 'item') {
        if (SF.Audio) SF.Audio.sfx('item');
      } else if (event.type === 'victory' || event.type === 'defeat') {
        if (SF.Audio) SF.Audio.sfx(event.type === 'victory' ? 'victory' : 'defeat');
      }
    }

    async playEvents(events) {
      const list = events || [];
      for (let i = 0; i < list.length; i += 1) {
        if (this.destroyed) return;
        const event = list[i];
        this.addLog(event.text);
        this.updateUI();
        this.animateEvent(event);
        await SF.Util.wait(this.game.settings.reduceMotion ? 180 : 360);
      }
    }

    async doAction(type, payload) {
      if (this.locked || this.core.finished || this.destroyed) return;
      this.closeSubmenu();
      this.setLocked(true);
      const run = this.runId;
      this.setTurn('行动中');

      let result;
      if (type === 'attack') result = this.core.playerAttack();
      else if (type === 'defend') result = this.core.playerDefend();
      else if (type === 'skill') result = this.core.playerSkill(payload);
      else if (type === 'item') result = this.core.playerUseItem(payload);
      else result = null;
      if (!result) {
        this.setLocked(false);
        return;
      }

      await this.playEvents(result.events);
      if (this.destroyed || run !== this.runId) return;

      if (!result.ok) {
        if (!this.core.finished) {
          this.setTurn('你的回合');
          this.setLocked(false);
        }
        return;
      }

      if (this.core.finished) {
        await this.handleFinished();
        return;
      }

      this.setTurn('敌方行动');
      await SF.Util.wait(this.game.settings.reduceMotion ? 120 : 260);
      if (this.destroyed || run !== this.runId) return;
      const enemyResult = this.core.enemyTurn();
      await this.playEvents(enemyResult.events);
      if (this.destroyed || run !== this.runId) return;

      if (this.core.finished) {
        await this.handleFinished();
        return;
      }
      this.updateUI();
      this.setTurn('你的回合');
      this.setLocked(false);
    }

    async handleFinished() {
      if (this.core.result === 'victory') {
        this.setTurn('战斗结束');
        this.updateUI();
        const reward = this.game.onBattleVictory(this.node, this.chapter);
        this.showVictory(reward);
      } else if (this.core.result === 'defeat') {
        this.setTurn('战斗结束');
        this.updateUI();
        this.showDefeat();
      }
    }

    showTutorial() {
      const content = document.createElement('div');
      content.className = 'tutorial-panel';
      content.innerHTML =
        '<div class="tutorial-panel__lead">' +
          '<span class="tutorial-panel__icon">' + UI.icon('sword') + '</span>' +
          '<p>你不需要急着赢。先看清自己有什么，再看清对手要做什么。</p>' +
        '</div>' +
        '<ul class="tutorial-list">' +
          '<li><strong>攻击</strong><span>普通攻击，不消耗魔力，稳妥可靠。</span></li>' +
          '<li><strong>技能</strong><span>消耗魔力造成更高伤害，魔力不足时无法使用。</span></li>' +
          '<li><strong>防御</strong><span>大幅减少本回合受到的伤害，并恢复 3 点魔力。</span></li>' +
          '<li><strong>道具</strong><span>使用背包里的消耗品，使用后本回合会轮到敌人行动。</span></li>' +
        '</ul>' +
        '<p class="tutorial-panel__tip">' + UI.icon('info') + '<span>敌人的招式有固定节奏；当它蓄力时，下一击会格外沉重。先防御，等它露出破绽再用技能反击。</span></p>' +
        '<button class="btn btn--primary tutorial-panel__button" type="button">明白了，迎战</button>';
      const self = this;
      const modal = UI.openModal({
        title: '初次战斗',
        subtitle: '小提示',
        content: content,
        className: 'tutorial-modal',
        onClose: function () {
          if (!self.destroyed && !self.core.finished) self.setLocked(false);
        }
      });
      const startButton = content.querySelector('button');
      if (startButton) {
        startButton.addEventListener('click', function () {
          modal.close();
        });
      }
    }

    openSkills() {
      if (!this.el || this.submenuOpen) return;
      const skills = this.state.getSkillList();
      const panel = document.createElement('div');
      panel.className = 'battle-submenu-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', '选择技能');
      panel.innerHTML =
        '<header class="battle-submenu-head"><div><p class="eyebrow">剑技</p><h3>选择技能</h3></div><button class="icon-btn battle-submenu-close" type="button" aria-label="关闭">' + UI.icon('close') + '</button></header>' +
        '<div class="battle-submenu-list">' +
          skills.map(function (skill) {
            const disabled = this.state.player.mp < skill.cost;
            return (
              '<button class="battle-option" type="button" data-use-skill="' + UI.escape(skill.id) + '"' + (disabled ? ' disabled' : '') + '>' +
                '<span class="battle-option__icon">' + UI.icon('sparkle') + '</span>' +
                '<span class="battle-option__main"><strong>' + UI.escape(skill.name) + '</strong><small>' + UI.escape(skill.description || '') + '</small></span>' +
                '<span class="battle-option__cost">' + skill.cost + ' MP</span>' +
              '</button>'
            );
          }.bind(this)).join('') +
        '</div>' +
        '<p class="battle-submenu-note">当前魔力：' + this.state.player.mp + ' / ' + this.core.playerStats.maxMp + '</p>';
      this.openSubmenu(panel);
      panel.querySelector('.battle-submenu-close').addEventListener('click', this.closeSubmenu.bind(this));
      panel.querySelectorAll('[data-use-skill]').forEach(function (button) {
        button.addEventListener('click', function () {
          if (button.disabled) return;
          this.doAction('skill', button.getAttribute('data-use-skill'));
        }.bind(this));
      }.bind(this));
    }

    openItems() {
      if (!this.el || this.submenuOpen) return;
      const owned = Object.keys(this.state.inventory)
        .filter(function (id) {
          return this.state.countItem(id) > 0 && SF.Items[id] && SF.Items[id].type === 'consumable';
        }.bind(this))
        .map(function (id) { return { id: id, item: SF.Items[id], qty: this.state.countItem(id) }; }.bind(this));
      const panel = document.createElement('div');
      panel.className = 'battle-submenu-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', '选择道具');
      panel.innerHTML =
        '<header class="battle-submenu-head"><div><p class="eyebrow">背包</p><h3>使用道具</h3></div><button class="icon-btn battle-submenu-close" type="button" aria-label="关闭">' + UI.icon('close') + '</button></header>' +
        '<div class="battle-submenu-list">' +
          (owned.length
            ? owned.map(function (entry) {
              return (
                '<button class="battle-option" type="button" data-use-item="' + UI.escape(entry.id) + '">' +
                  '<span class="battle-option__icon">' + UI.icon(entry.item.icon || 'herb') + '</span>' +
                  '<span class="battle-option__main"><strong>' + UI.escape(entry.item.name) + ' <em>×' + entry.qty + '</em></strong><small>' + UI.escape(entry.item.description || '') + '</small></span>' +
                  '<span class="battle-option__cost battle-option__cost--use">使用</span>' +
                '</button>'
              );
            }).join('')
            : '<div class="empty-state empty-state--compact">' + UI.icon('bag') + '<p>没有可用的道具了。</p></div>') +
        '</div>' +
        '<p class="battle-submenu-note">使用道具会消耗一个回合。</p>';
      this.openSubmenu(panel);
      panel.querySelector('.battle-submenu-close').addEventListener('click', this.closeSubmenu.bind(this));
      panel.querySelectorAll('[data-use-item]').forEach(function (button) {
        button.addEventListener('click', function () {
          this.doAction('item', button.getAttribute('data-use-item'));
        }.bind(this));
      }.bind(this));
    }

    openSubmenu(panel) {
      if (!this.el || !this.el.submenu) return;
      this.submenuOpen = true;
      this.el.submenu.innerHTML = '';
      const scrim = document.createElement('div');
      scrim.className = 'battle-submenu__scrim';
      scrim.addEventListener('click', this.closeSubmenu.bind(this));
      this.el.submenu.appendChild(scrim);
      this.el.submenu.appendChild(panel);
      this.el.submenu.hidden = false;
      window.requestAnimationFrame(function () {
        if (this.el && this.el.submenu) this.el.submenu.classList.add('is-open');
      }.bind(this));
    }

    closeSubmenu() {
      if (!this.el || !this.el.submenu) return;
      this.submenuOpen = false;
      this.el.submenu.hidden = true;
      this.el.submenu.classList.remove('is-open');
      this.el.submenu.innerHTML = '';
    }

    showVictory(reward) {
      if (!this.el || !this.el.result) return;
      this.setLocked(true);
      this.el.result.hidden = false;
      const learned = (reward && reward.learnedSkills ? reward.learnedSkills : []).map(function (id) {
        return SF.Skills[id] ? SF.Skills[id].name : id;
      });
      const levelText = reward.levelsGained && reward.levelsGained.length
        ? 'Lv. ' + reward.levelsGained[reward.levelsGained.length - 1]
        : null;
      this.el.result.innerHTML =
        '<div class="battle-result__scrim"></div>' +
        '<div class="battle-result__card" role="dialog" aria-modal="true" aria-label="战斗胜利">' +
          '<div class="battle-result__burst">' + UI.icon('star', 'icon icon--filled') + '</div>' +
          '<p class="eyebrow">战斗胜利</p>' +
          '<h2>' + UI.escape(this.enemyDef.name) + '倒下了</h2>' +
          '<p class="battle-result__quote">雾气散去，林子重新安静下来。</p>' +
          '<div class="battle-rewards">' +
            '<div class="battle-reward"><span>经验</span><strong>+' + reward.expGained + '</strong></div>' +
            (levelText ? '<div class="battle-reward"><span>等级提升</span><strong>' + levelText + '</strong></div>' : '') +
            (learned.length ? '<div class="battle-reward battle-reward--wide"><span>习得剑技</span><strong>' + learned.map(UI.escape).join('、') + '</strong></div>' : '') +
            '<div class="battle-reward battle-reward--wide"><span>状态</span><strong>' + (levelText ? '生命与魔力已恢复' : '继续前进') + '</strong></div>' +
          '</div>' +
          (reward.saveOk === false ? '<p class="battle-result__warn">' + UI.icon('info') + '自动存档没有写入成功，请稍后在菜单里手动存档。</p>' : '') +
          '<button class="btn btn--primary battle-result__button" type="button" id="battleVictoryContinue">继续旅程' + UI.icon('arrowRight') + '</button>' +
        '</div>';
      const button = this.el.result.querySelector('#battleVictoryContinue');
      if (button) {
        button.addEventListener('click', function () {
          if (this.destroyed) return;
          this.game.finishBattleAndContinue();
        }.bind(this));
        window.requestAnimationFrame(function () {
          button.focus({ preventScroll: true });
        });
      }
    }

    showDefeat() {
      if (!this.el || !this.el.result) return;
      this.setLocked(true);
      this.el.result.hidden = false;
      this.el.result.innerHTML =
        '<div class="battle-result__scrim"></div>' +
        '<div class="battle-result__card battle-result__card--defeat" role="dialog" aria-modal="true" aria-label="战斗失败">' +
          '<div class="battle-result__burst battle-result__burst--defeat">' + UI.icon('moon') + '</div>' +
          '<p class="eyebrow">暂时落败</p>' +
          '<h2>视线一点点暗了下去</h2>' +
          '<p class="battle-result__quote">但故事不会在这里结束。调整呼吸，重新握住剑。</p>' +
          '<div class="battle-result__actions">' +
            '<button class="btn btn--primary" type="button" id="battleRetry">重新挑战</button>' +
            '<button class="btn btn--ghost" type="button" id="battleBackTitle">返回标题</button>' +
          '</div>' +
        '</div>';
      const retry = this.el.result.querySelector('#battleRetry');
      const back = this.el.result.querySelector('#battleBackTitle');
      if (retry) retry.addEventListener('click', this.retryBattle.bind(this));
      if (back) {
        back.addEventListener('click', function () {
          this.game.returnToTitle();
        }.bind(this));
      }
      if (retry) {
        window.requestAnimationFrame(function () {
          retry.focus({ preventScroll: true });
        });
      }
    }

    retryBattle() {
      this.setLocked(true);
      this.el.result.hidden = true;
      this.el.result.innerHTML = '';
      this.runId += 1;
      this.state.player.hp = this.startSnapshot.hp;
      this.state.player.mp = this.startSnapshot.mp;
      this.state.inventory = SF.Util.clone(this.startSnapshot.inventory);
      this.core = new SF.BattleCore(this.state, this.node.enemy);
      this.addLog('——重新挑战——');
      this.addLog('莱恩重新握紧了剑。');
      this.updateUI();
      this.setTurn('你的回合');
      this.setLocked(false);
    }
  }

  SF.BattleUI = BattleUI;
})();
