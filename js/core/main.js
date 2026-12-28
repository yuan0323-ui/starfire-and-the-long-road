(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  function isInteractive(target) {
    if (!target || !(target instanceof Element)) return false;
    return Boolean(target.closest('button, a, input, select, textarea, summary, [contenteditable="true"]'));
  }

  function gameMode() {
    const screen = document.getElementById('gameScreen');
    return screen ? screen.dataset.mode : '';
  }

  function handleKeydown(event) {
    if (!SF.Game) return;
    const game = SF.Game;
    if (event.key === 'Escape') {
      if (SF.UI.hasOpenModal()) {
        event.preventDefault();
        game.handleEscape();
      } else if (game.currentBattle) {
        game.handleEscape();
      } else {
        game.handleEscape();
      }
      return;
    }
    if (SF.UI.hasOpenModal()) return;
    if (isInteractive(event.target)) return;
    if (game.currentBattle) return;

    const mode = gameMode();
    if (event.key === ' ' || event.key === 'Enter') {
      if (['dialogue', 'card'].includes(mode)) {
        event.preventDefault();
        game.handleAdvanceKey();
      }
      return;
    }
    if (/^[1-9]$/.test(event.key) && mode === 'choice') {
      if (SF.UI.selectChoiceByNumber(Number(event.key))) event.preventDefault();
    }
  }

  function bindAudioUnlock() {
    let unlocked = false;
    function unlock() {
      if (unlocked) return;
      unlocked = true;
      if (SF.Audio) SF.Audio.unlock();
    }
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true });
  }

  function bindVisibility() {
    let wasHidden = false;
    document.addEventListener('visibilitychange', function () {
      if (!SF.Audio) return;
      if (document.hidden) {
        wasHidden = true;
        SF.Audio.suspend();
      } else if (wasHidden) {
        wasHidden = false;
        SF.Audio.resume();
      }
    });
  }

  function showBootError(error) {
    console.error('[SF] boot failed', error);
    const boot = document.getElementById('bootScreen');
    if (!boot) return;
    boot.classList.remove('is-hidden');
    boot.innerHTML =
      '<div class="boot-screen__inner">' +
        '<p class="boot-screen__kicker">启动遇到问题</p>' +
        '<h1>星火与远行</h1>' +
        '<p class="boot-screen__error">游戏没有成功载入。请刷新页面再试；如果仍然失败，请检查游戏文件是否完整。</p>' +
      '</div>';
  }

  async function boot() {
    try {
      if (!window.SF || !SF.AssetManifest) {
        throw new Error('资源清单加载失败');
      }
      SF.Assets.init(SF.AssetManifest);
      const settings = SF.Settings.load();
      const game = new SF.GameController();
      SF.Game = game;
      bindAudioUnlock();
      bindVisibility();
      document.addEventListener('keydown', handleKeydown);
      document.addEventListener('click', function (event) {
        const button = event.target instanceof Element ? event.target.closest('#titleScreen button') : null;
        if (button && !button.disabled && SF.Audio) SF.Audio.sfx('click');
      });
      await game.initialize(settings);
    } catch (error) {
      showBootError(error);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
