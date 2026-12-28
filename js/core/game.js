/*
 * 剧情与流程控制器。
 * 负责：节点进入/离开、效果结算、选择、探索、战斗衔接、存读档、章节续接。
 * 界面层只做表现；具体规则都在这里和 State / BattleCore 中。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  function normalizeSettings(input) {
    const settings = Object.assign({}, SF.DEFAULT_SETTINGS, input || {});
    if (!SF.TEXT_SPEEDS[settings.textSpeed]) settings.textSpeed = 'normal';
    settings.musicEnabled = Boolean(settings.musicEnabled);
    settings.sfxEnabled = Boolean(settings.sfxEnabled);
    settings.reduceMotion = Boolean(settings.reduceMotion);
    settings.musicVolume = SF.Util.clamp(Number(settings.musicVolume) || 0, 0, 1);
    settings.sfxVolume = SF.Util.clamp(Number(settings.sfxVolume) || 0, 0, 1);
    return settings;
  }

  class GameController {
    constructor() {
      this.settings = Object.assign({}, SF.DEFAULT_SETTINGS);
      this.state = new SF.State();
      this.chapter = null;
      this.currentNode = null;
      this.currentLines = [];
      this.lineIndex = 0;
      this.busy = false;
      this.inGame = false;
      this.currentBattle = null;
      this.activeBattleNode = null;
      this._battleRewardGranted = false;
      this._lastBattleReward = null;
      this.lastSaveOk = true;
      this._clock = null;
      this._settingsWarned = false;
      this._menuBound = false;
      this.transitionLog = [];
    }

    async initialize(settings) {
      this.settings = normalizeSettings(settings);
      this._applyRuntimeSettings();
      if (SF.Audio) {
        SF.Audio.init(this.settings);
        SF.Audio.applySettings(this.settings);
      }
      SF.UI.initGameUI();
      this._bindMenu();
      this._startClock();

      // 先加载标题背景与两名主角的所有表情，进入游戏时不再闪白。
      const preloads = [SF.Assets.preloadBackground('title')];
      const characters = SF.Assets.Manifest.characters || {};
      Object.keys(characters).forEach(function (characterId) {
        const expressions = characters[characterId].expressions || {};
        Object.keys(expressions).forEach(function (key) {
          if (expressions[key] && expressions[key].path) {
            preloads.push(SF.Assets.preloadImage(expressions[key].path));
          }
        });
      });
      await Promise.all(preloads);

      SF.UI.showTitle();
      this._hideBoot();

      if (!SF.Storage.isAvailable()) {
        window.setTimeout(function () {
          SF.UI.toast('浏览器禁用了本地存储，本次旅程可能无法保存进度。', {
            type: 'warn',
            duration: 6500
          });
        }, 500);
      }
    }

    _applyRuntimeSettings() {
      document.documentElement.classList.toggle('reduce-motion', Boolean(this.settings.reduceMotion));
    }

    _hideBoot() {
      const boot = SF.UI.byId('bootScreen');
      if (!boot) return;
      boot.classList.add('is-hidden');
      window.setTimeout(function () {
        boot.hidden = true;
      }, 520);
    }

    _bindMenu() {
      if (this._menuBound) return;
      this._menuBound = true;
      const button = SF.UI.byId('menuBtn');
      if (!button) return;
      button.addEventListener('click', () => {
        if (!this.inGame) return;
        if (this.currentBattle) {
          SF.UI.toast('战斗结束后才能打开菜单。', { type: 'info', duration: 1800 });
          return;
        }
        if (this.busy) return;
        SF.Menu.openPauseMenu();
      });
    }

    _startClock() {
      if (this._clock) return;
      this._clock = window.setInterval(() => {
        if (!this.inGame || document.hidden) return;
        const gameScreen = SF.UI.byId('gameScreen');
        const mode = gameScreen ? gameScreen.dataset.mode : '';
        if (['dialogue', 'choice', 'explore', 'card', 'battle'].includes(mode)) {
          this.state.tick(1);
        }
      }, 1000);
    }

    updateSettings(patch) {
      this.settings = normalizeSettings(Object.assign({}, this.settings, patch || {}));
      this._applyRuntimeSettings();
      if (SF.Audio) SF.Audio.applySettings(this.settings);
      const saved = SF.Settings.save(this.settings);
      if (!saved.ok && !this._settingsWarned) {
        this._settingsWarned = true;
        SF.UI.toast('设置暂时无法写入本地存储，本次游戏内仍然生效。', { type: 'warn', duration: 3200 });
      }
      return this.settings;
    }

    /* ----------------------------- 标题与开始 ----------------------------- */

    requestNewGame() {
      const anySave = SF.SaveSystem.listSlots().some(function (slot) {
        return slot.exists;
      });
      if (anySave) {
        SF.UI.confirm({
          title: '开启新的旅程？',
          message: '新游戏会覆盖自动存档，手动存档会保留。要现在开始吗？',
          confirmLabel: '开启新旅程',
          cancelLabel: '再想想'
        }).then((ok) => {
          if (ok) this.newGame();
        });
        return;
      }
      this.newGame();
    }

    async newGame() {
      if (this.busy) return;
      SF.UI.closeAllModals();
      const chapter = SF.Chapters.firstAvailable();
      if (!chapter) {
        SF.UI.toast('目前没有可游玩的章节。', { type: 'error' });
        return;
      }
      this.state = new SF.State();
      this.state.newGame();
      this.state.startChapter(chapter.id, chapter.startNode);
      this.chapter = chapter;
      this.currentNode = null;
      this.currentBattle = null;
      this.activeBattleNode = null;
      this.inGame = true;
      SF.UI.clearGameView();
      SF.UI.setChapterHeading(chapter);
      SF.Assets.preloadChapter(chapter).catch(function () {});

      await SF.UI.transition('fade', async () => {
        SF.UI.showGameScreen();
        await this.enterNode(chapter.startNode, { skipTransition: true });
      });
    }

    continueLatest() {
      const slot = SF.SaveSystem.latestSlot();
      if (!slot) {
        SF.UI.toast('还没有可以继续的存档。', { type: 'info' });
        return;
      }
      this.loadSlot(slot);
    }

    async loadSlot(slot) {
      const read = SF.SaveSystem.readSlot(slot);
      if (!read.ok) {
        SF.UI.toast((read.error && read.error.message) || '读取存档失败。', {
          type: 'error',
          duration: 4200
        });
        return false;
      }
      const state = read.state;
      let chapter = state.chapterId ? SF.Chapters.get(state.chapterId) : null;
      if (!chapter) {
        SF.UI.toast('这个存档所属的章节不存在，可能来自尚未开放的章节。', {
          type: 'error',
          duration: 4600
        });
        return false;
      }

      SF.UI.closeAllModals();
      if (this.currentBattle) {
        this.currentBattle.destroy();
        this.currentBattle = null;
      }
      this.busy = false;
      this.currentNode = null;
      this.activeBattleNode = null;
      this.chapter = chapter;
      this.state = state;
      this.inGame = true;
      SF.Assets.preloadChapter(chapter).catch(function () {});

      if (state.status === 'chapter_complete') {
        const next = SF.Chapters.nextOf(state.endingChapterId || state.completedChapters[state.completedChapters.length - 1]);
        if (next) {
          await this._startChapterWithState(next, state, { skipPreload: false });
          return true;
        }
        await this._showCompletedState(state, chapter, { fromTitle: true });
        return true;
      }

      if (!state.nodeId || !chapter.nodes[state.nodeId]) {
        const fallback = chapter.startNode;
        SF.UI.toast('找不到上次停留的场景，已回到本章开头。', { type: 'warn', duration: 3600 });
        state.nodeId = fallback;
        state.status = 'in_progress';
      }
      SF.UI.clearGameView();
      SF.UI.setChapterHeading(chapter);
      await SF.UI.transition('fade', async () => {
        SF.UI.showGameScreen();
        await this.enterNode(state.nodeId, { skipTransition: true });
      });
      return true;
    }

    async _startChapterWithState(nextChapter, state, options) {
      this.state = state;
      this.chapter = nextChapter;
      this.currentNode = null;
      this.currentBattle = null;
      this.activeBattleNode = null;
      this.inGame = true;
      this.state.startChapter(nextChapter.id, nextChapter.startNode);
      SF.UI.clearGameView();
      SF.UI.showGameScreen();
      SF.UI.setChapterHeading(nextChapter);
      SF.Assets.preloadChapter(nextChapter).catch(function () {});
      await SF.UI.transition('fade', async () => {
        await this.enterNode(nextChapter.startNode, { skipTransition: true });
      });
    }

    async _showCompletedState(state, chapter, options) {
      this.state = state;
      this.chapter = chapter;
      this.inGame = true;
      this.currentNode = null;
      SF.UI.clearGameView();
      SF.UI.showGameScreen();
      SF.UI.setChapterHeading(chapter);
      const node = this._endingNode(chapter, state);
      if (!node) {
        SF.UI.toast('章节结尾数据缺失。', { type: 'error' });
        return;
      }
      const scene = chapter.scenes[node.scene];
      SF.UI.setMode('ending');
      SF.UI.setSceneHeading(scene ? scene.name : '');
      SF.UI.setBackground(scene ? scene.bg : 'dawn_road');
      if (scene && SF.Audio) SF.Audio.playBgm(scene.bgm || 'dawn');
      await SF.UI.transition('fade', async () => {
        SF.UI.showEnding(node, state, chapter, { saveFailed: false, fromLoad: Boolean(options && options.fromTitle) });
      });
    }

    _endingNode(chapter, state) {
      if (!chapter) return null;
      if (state && state.endingNodeId && chapter.nodes[state.endingNodeId]) {
        return chapter.nodes[state.endingNodeId];
      }
      if (chapter.endingNode && chapter.nodes[chapter.endingNode]) {
        return chapter.nodes[chapter.endingNode];
      }
      const ids = Object.keys(chapter.nodes);
      for (let i = 0; i < ids.length; i += 1) {
        if (chapter.nodes[ids[i]].kind === 'ending') return chapter.nodes[ids[i]];
      }
      return null;
    }

    async startNextChapter() {
      const ended = this.state.endingChapterId || this.state.completedChapters[this.state.completedChapters.length - 1];
      const next = SF.Chapters.nextOf(ended);
      if (!next) {
        SF.UI.toast('第二章尚未开放，敬请期待。', { type: 'info', duration: 2400 });
        return;
      }
      await this._startChapterWithState(next, this.state, {});
    }

    returnToTitle() {
      SF.UI.closeAllModals();
      if (this.currentBattle) {
        this.currentBattle.destroy();
        this.currentBattle = null;
      }
      this.activeBattleNode = null;
      this.busy = false;
      this.inGame = false;
      this.chapter = null;
      this.currentNode = null;
      this.state = new SF.State();
      SF.UI.clearGameView();
      const gameScreen = SF.UI.byId('gameScreen');
      if (gameScreen) gameScreen.hidden = true;
      SF.UI.showTitle();
    }

    /* ----------------------------- 节点与对话 ----------------------------- */

    _chapterById() {
      return this.chapter;
    }

    _nodeEffectsKey(kind, nodeId) {
      // fx2 前缀：避免早期测试存档里缺少节点 id 的旧标记干扰。
      return 'fx2:' + kind + ':' + (this.chapter ? this.chapter.id : '') + ':' + nodeId;
    }

    _applyEffectsOnce(kind, node, effects) {
      if (!effects) return null;
      const key = this._nodeEffectsKey(kind, node.id || '');
      if (this.state.appliedEffects[key]) return null;
      const result = this.state.applyEffects(effects);
      this.state.appliedEffects[key] = true;
      SF.UI.effectFeedback(result);
      return result;
    }

    renderNode(node) {
      const chapter = this.chapter;
      const scene = chapter.scenes[node.scene];
      if (!scene) throw new Error('节点缺少可用场景：' + node.id);

      SF.UI.setChapterHeading(chapter);
      SF.UI.setSceneHeading(scene.name || '');
      SF.UI.setBackground(node.kind === 'battle' && node.battleBg ? node.battleBg : scene.bg);
      if (SF.Audio) SF.Audio.playBgm(scene.bgm || 'theme');

      if (node.kind === 'battle') {
        this.currentLines = [];
        this.startBattle(node);
        return;
      }

      if (node.kind === 'card') {
        SF.UI.setMode('card');
        SF.UI.setCast([]);
        SF.UI.showCard(node);
        return;
      }

      if (node.kind === 'ending') {
        SF.UI.setMode('ending');
        SF.UI.setCast([]);
        SF.UI.showEnding(node, this.state, chapter, { saveFailed: !this.lastSaveOk });
        return;
      }

      if (node.kind === 'explore') {
        SF.UI.setMode('explore');
        SF.UI.setCast(node.cast || []);
        SF.UI.showExplore(node, this.state);
        return;
      }

      if (node.kind === 'choice') {
        SF.UI.setMode('choice');
        SF.UI.setCast(node.cast || []);
        SF.UI.showChoice(node, this.state);
        return;
      }

      // 默认：对话节点
      SF.UI.setMode('dialogue');
      SF.UI.setCast(node.cast || []);
      this.currentLines = (node.lines || []).filter((line) => {
        return SF.Util.testCondition(line.when, this.state);
      });
      this.lineIndex = 0;
      if (!this.currentLines.length) {
        window.setTimeout(() => {
          if (this.currentNode === node && !this.busy) this.finishNode();
        }, 0);
        return;
      }
      this._showLine(0);
    }

    _resolveTransition(previousScene, node, chapter) {
      const sceneChanged = Boolean(previousScene) && previousScene !== node.scene;
      const scene = chapter.scenes[node.scene] || {};
      const sceneTransition = scene.transition || {};
      let type = null;
      let showName = false;
      if (sceneChanged) {
        type = sceneTransition.type || 'fade';
        showName = Boolean(sceneTransition.showName);
      }
      if (node.transition) {
        type = node.transition;
        if (!sceneChanged) showName = false;
      }
      if (!type) return null;
      return {
        type: type,
        showName: showName && Boolean(scene.name),
        location: showName && scene.name ? { name: scene.name } : null,
        fromScene: previousScene || null,
        toScene: node.scene || null,
        isSceneChange: sceneChanged,
        source: node.transition ? 'node' : 'scene'
      };
    }

    _recordTransition(nodeId, transition) {
      this.transitionLog.push({
        nodeId: nodeId,
        type: transition.type,
        fromScene: transition.fromScene,
        toScene: transition.toScene,
        showName: transition.showName,
        locationName: transition.location ? transition.location.name : null,
        isSceneChange: transition.isSceneChange,
        source: transition.source,
        at: Date.now()
      });
      while (this.transitionLog.length > 60) this.transitionLog.shift();
    }

    async enterNode(nodeId, options) {
      const opts = options || {};
      const chapter = this._chapterById();
      if (!chapter) {
        SF.UI.toast('章节数据尚未载入。', { type: 'error' });
        return;
      }
      const node = chapter.nodes[nodeId];
      if (!node) {
        SF.UI.toast('找不到剧情节点：' + nodeId, { type: 'error', duration: 4000 });
        console.error('[SF] missing node', chapter.id, nodeId);
        return;
      }

      const previousScene = this.currentNode ? this.currentNode.scene : null;
      this.busy = true;
      try {
        this.currentNode = node;
        this.state.chapterId = chapter.id;
        this.state.status = 'in_progress';
        this.state.nodeId = nodeId;
        this.state.endingChapterId = null;
        this.state.endingNodeId = null;

        if (node.kind === 'ending') {
          this.state.completeChapter(chapter.id, nodeId);
        }

        this._applyEffectsOnce('enter', node, node.onEnter);
        const saveResult = this._writeAutoSave({ showChip: node.kind !== 'card' && node.kind !== 'ending' });

        if (node.kind === 'battle') {
          this._battleRewardGranted = false;
          this._lastBattleReward = null;
        }

        const transition = this._resolveTransition(previousScene, node, chapter);
        const shouldAnimate = transition && !opts.skipTransition && !SF.UI.prefersReducedMotion();
        if (shouldAnimate) {
          this._recordTransition(nodeId, transition);
          await SF.UI.transition(transition.type, () => this.renderNode(node), {
            location: transition.location
          });
        } else {
          await this.renderNode(node);
        }

        if (node.kind === 'ending') {
          // ending 的自动存档已经在上方写入；此处只刷新显示状态，避免把节点写回。
          if (saveResult && !saveResult.ok) {
            SF.UI.toast('章节完成，但自动存档写入失败，请检查浏览器存储。', {
              type: 'error',
              duration: 5000
            });
          }
        }
      } catch (error) {
        console.error('[SF] enterNode failed', error);
        SF.UI.toast('剧情载入出现问题：' + (error && error.message ? error.message : '未知错误'), {
          type: 'error',
          duration: 5000
        });
      } finally {
        this.busy = false;
      }
    }

    _showLine(index) {
      const line = this.currentLines[index];
      if (!line) return;
      SF.UI.showLine(line);
    }

    nextLine() {
      if (this.busy || !this.currentNode) return;
      if (this.currentNode.kind && this.currentNode.kind !== 'dialogue') return;
      if (!this.currentLines.length) return;
      this.lineIndex += 1;
      if (this.lineIndex < this.currentLines.length) {
        this._showLine(this.lineIndex);
        return;
      }
      this.finishNode();
    }

    finishNode() {
      if (this.busy || !this.currentNode) return;
      const node = this.currentNode;
      try {
        this._applyEffectsOnce('exit', node, node.onExit);
      } catch (error) {
        console.error('[SF] node exit effects failed', error);
      }
      if (!node.next) {
        SF.UI.toast('这段旅程暂时到这里。', { type: 'info' });
        return;
      }
      this.enterNode(node.next);
    }

    chooseOption(index) {
      if (this.busy || !this.currentNode || this.currentNode.kind !== 'choice') return;
      const option = this.currentNode.options && this.currentNode.options[index];
      if (!option) return;
      if (!SF.Util.testCondition(option.when, this.state)) return;
      this.busy = true;
      try {
        const result = this.state.applyEffects(option.effects || {});
        this.state.recordChoice();
        SF.UI.effectFeedback(result);
        this._applyEffectsOnce('exit', this.currentNode, this.currentNode.onExit);
        this.lineIndex = 0;
        const next = option.next;
        if (!next) {
          this.busy = false;
          return;
        }
        this.busy = false;
        this.enterNode(next);
      } catch (error) {
        this.busy = false;
        console.error('[SF] chooseOption failed', error);
        SF.UI.toast('选项处理失败。', { type: 'error' });
      }
    }

    chooseHotspot(hotspotId) {
      if (this.busy || !this.currentNode || this.currentNode.kind !== 'explore') return;
      const hotspot = (this.currentNode.hotspots || []).find(function (entry) {
        return entry.id === hotspotId;
      });
      if (!hotspot) return;
      if (hotspot.doneFlag && this.state.flags[hotspot.doneFlag]) {
        SF.UI.toast('这里已经去过了。', { type: 'info', duration: 1600 });
        return;
      }
      if (!SF.Util.testCondition(hotspot.when, this.state)) return;
      this.enterNode(hotspot.next);
    }

    continueExplore() {
      if (this.busy || !this.currentNode || this.currentNode.kind !== 'explore') return;
      if (!SF.Util.testCondition(this.currentNode.completion, this.state)) return;
      const next = this.currentNode.next;
      if (!next) return;
      this.enterNode(next);
    }

    advanceCard() {
      if (this.busy || !this.currentNode || this.currentNode.kind !== 'card') return;
      const next = this.currentNode.next;
      if (!next) return;
      this.enterNode(next);
    }

    /* ----------------------------- 战斗衔接 ----------------------------- */

    startBattle(node) {
      this.currentBattle = new SF.BattleUI(this, node, this.chapter);
      this.activeBattleNode = node;
      this.currentBattle.start();
    }

    onBattleVictory(node, chapter) {
      if (this._battleRewardGranted) return this._lastBattleReward;
      const enemy = SF.Enemies[node.enemy];
      this.state.recordBattleWin();
      const expResult = this.state.gainExp(enemy.exp);

      const drops = [];
      (enemy.drops || []).forEach((drop) => {
        if (drop.chance != null && Math.random() > drop.chance) return;
        const added = this.state.addItem(drop.itemId, drop.qty || 1, { autoEquip: true });
        if (added) {
          drops.push({ id: drop.itemId, qty: drop.qty || 1, item: added.item, equipped: added.equipped });
          SF.UI.effectFeedback({ items: [{ id: drop.itemId, qty: drop.qty || 1, item: drop.item }], equipped: added.equipped ? [{ id: drop.itemId, item: added.item }] : [] });
        }
      });

      this.state.nodeId = node.victory;
      this.state.status = 'in_progress';
      this.state.endingChapterId = null;
      this.state.endingNodeId = null;
      const save = this._writeAutoSave({ showChip: false });
      this._battleRewardGranted = true;
      this._lastBattleReward = {
        enemyName: enemy.name,
        expGained: expResult.expGained,
        levelsGained: expResult.levelsGained,
        learnedSkills: expResult.learnedSkills,
        level: this.state.player.level,
        hp: this.state.player.hp,
        mp: this.state.player.mp,
        drops: drops,
        saveOk: save.ok
      };
      return this._lastBattleReward;
    }

    finishBattleAndContinue() {
      const battle = this.currentBattle;
      if (!battle) return;
      const nextNodeId = battle.node.victory;
      battle.destroy();
      this.currentBattle = null;
      this.activeBattleNode = null;
      if (!nextNodeId) {
        SF.UI.toast('战斗结束，但没有可以继续的剧情。', { type: 'error' });
        return;
      }
      this.enterNode(nextNodeId);
    }

    saveAutoQuiet() {
      if (!this.inGame || !this.state || !this.state.chapterId) return { ok: false };
      return this._writeAutoSave({ showChip: false, quiet: true });
    }

    _writeAutoSave(options) {
      const opts = Object.assign({ showChip: true, quiet: false }, options || {});
      if (!this.inGame || !this.state || !this.state.chapterId) return { ok: false };
      const result = SF.SaveSystem.writeSlot('auto', this.state);
      this.lastSaveOk = result.ok;
      if (!result.ok) {
        SF.UI.setAutosaveStatus('error', '自动保存失败');
        if (!opts.quiet) {
          SF.UI.toast((result.error && result.error.message) || '自动保存失败。', {
            type: 'error',
            duration: 3800
          });
        }
      } else if (opts.showChip) {
        SF.UI.setAutosaveStatus('success');
      }
      return result;
    }

    /* ----------------------------- 菜单操作 ----------------------------- */

    saveToSlot(slot) {
      if (!this.inGame || !this.state || !this.state.chapterId) {
        SF.UI.toast('当前没有可保存的旅程。', { type: 'info' });
        return { ok: false };
      }
      const result = SF.SaveSystem.writeSlot(slot, this.state);
      if (result.ok) {
        this.lastSaveOk = true;
        SF.UI.toast('已保存到「' + (SF.SAVE_LABELS[slot] || slot) + '」。', { type: 'save', duration: 2200 });
        SF.UI.sfx('confirm');
      } else {
        SF.UI.toast((result.error && result.error.message) || '保存失败。', {
          type: 'error',
          duration: 3800
        });
      }
      return result;
    }

    deleteSlot(slot) {
      const result = SF.SaveSystem.removeSlot(slot);
      if (result.ok) {
        SF.UI.toast('已删除「' + (SF.SAVE_LABELS[slot] || slot) + '」。', { type: 'info', duration: 2000 });
      } else {
        SF.UI.toast(result.message || '删除存档失败。', { type: 'error' });
      }
      return result;
    }

    useItemOutside(id) {
      if (!this.state || !this.inGame) return { ok: false };
      const item = SF.Items[id];
      if (!item) return { ok: false };
      const result = this.state.useConsumable(id);
      if (!result.ok) {
        let message = '现在无法使用这个道具。';
        if (result.reason === 'full') message = '状态已经很好了，现在用不上。';
        if (result.reason === 'not_owned') message = '背包里没有这个道具了。';
        SF.UI.toast(message, { type: 'info', duration: 1800 });
        return result;
      }
      const parts = [];
      if (result.hpRestored > 0) parts.push('生命 +' + result.hpRestored);
      if (result.mpRestored > 0) parts.push('魔力 +' + result.mpRestored);
      SF.UI.toast('使用了「' + item.name + '」' + (parts.length ? '，' + parts.join('，') : '') + '。', {
        type: 'success',
        duration: 2200
      });
      this.saveAutoQuiet();
      return result;
    }

    equipItem(id) {
      if (!this.state || !this.inGame) return { ok: false };
      const result = this.state.equipItem(id);
      if (!result.ok) {
        SF.UI.toast('现在无法装备这件物品。', { type: 'info', duration: 1800 });
        return result;
      }
      SF.UI.toast('已装备「' + result.item.name + '」。', { type: 'success', duration: 2000 });
      SF.UI.sfx('item');
      this.saveAutoQuiet();
      return result;
    }

    /* ----------------------------- 键盘与转场控制 ----------------------------- */

    handleAdvanceKey() {
      if (this.busy) return;
      const gameScreen = SF.UI.byId('gameScreen');
      const mode = gameScreen ? gameScreen.dataset.mode : '';
      if (mode === 'dialogue') {
        SF.UI.advanceDialogue();
      } else if (mode === 'card') {
        this.advanceCard();
      }
    }

    handleEscape() {
      if (SF.UI.hasOpenModal()) {
        SF.UI.closeTopModal();
        return;
      }
      if (this.busy) return;
      if (this.currentBattle) {
        if (this.currentBattle.submenuOpen) this.currentBattle.closeSubmenu();
        return;
      }
      if (!this.inGame) return;
      const gameScreen = SF.UI.byId('gameScreen');
      const mode = gameScreen ? gameScreen.dataset.mode : '';
      if (['dialogue', 'choice', 'explore'].includes(mode)) {
        SF.Menu.openPauseMenu();
      }
    }
  }

  SF.GameController = GameController;
})();
