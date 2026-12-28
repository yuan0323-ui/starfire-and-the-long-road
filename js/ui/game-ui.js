/*
 * 游戏主界面层：场景、立绘、对话、选项、探索、章节卡、章末画面。
 * 它只负责显示与输入反馈；剧情推进与数值变化由 SF.Game 控制。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});
  const UI = (SF.UI = SF.UI || {});

  const PORTRAIT_POSITIONS = [
    'left', 'right', 'center', 'center-left', 'center-right', 'far-left', 'far-right'
  ];

  const view = {
    mode: 'boot',
    typing: false,
    typeTimer: null,
    typeChars: [],
    typeIndex: 0,
    typeTextElement: null,
    fullText: '',
    speaker: null,
    currentBg: null,
    currentBgLayer: 'a',
    backgroundToken: 0,
    castSignature: '',
    cast: [],
    portraitExpressions: {},
    portraitChar: null,
    portraitPath: '',
    portraitToken: 0,
    portraitErrors: [],
    choiceLocked: false,
    hotspotLocked: false,
    autosaveTimer: null,
    initialized: false
  };

  function refs() {
    return {
      app: UI.byId('app'),
      title: UI.byId('titleScreen'),
      game: UI.byId('gameScreen'),
      topbar: UI.byId('topbar'),
      chapterLabel: UI.byId('topbarChapter'),
      sceneLabel: UI.byId('topbarScene'),
      autosave: UI.byId('autosaveChip'),
      vnMain: UI.byId('vnMain'),
      stage: UI.byId('vnStage'),
      cast: UI.byId('cast'),
      dialogueDock: UI.byId('dialogueDock'),
      choiceLayer: UI.byId('choiceLayer'),
      exploreLayer: UI.byId('exploreLayer'),
      cardLayer: UI.byId('cardLayer'),
      battleLayer: UI.byId('battleLayer'),
      endingLayer: UI.byId('endingLayer'),
      bgA: UI.byId('bgA'),
      bgB: UI.byId('bgB')
    };
  }

  function currentTextDelay() {
    const speedId = SF.Game && SF.Game.settings ? SF.Game.settings.textSpeed : 'normal';
    const speed = SF.TEXT_SPEEDS[speedId] || SF.TEXT_SPEEDS.normal;
    return speed.delay;
  }

  function nameOf(who) {
    if (!who) return '';
    if (who === 'narrator') return '';
    const character = SF.Characters[who];
    return character ? character.name : who;
  }

  function isNarration(line) {
    return !line.who || line.who === 'narrator' || (SF.Characters[line.who] && SF.Characters[line.who].narration);
  }

  function characterColor(who) {
    return (who && SF.Characters[who] && SF.Characters[who].color) || '#d8dfec';
  }

  function normalizeCast(cast) {
    if (!Array.isArray(cast)) return [];
    return cast.map(function (entry) {
      if (typeof entry === 'string') return { id: entry, pos: 'left', expr: 'normal' };
      return {
        id: entry.id,
        pos: PORTRAIT_POSITIONS.includes(entry.pos) ? entry.pos : 'left',
        expr: entry.expr || 'normal'
      };
    }).filter(function (entry) {
      return Boolean(SF.Characters[entry.id]) && SF.Characters[entry.id].portrait;
    });
  }

  function setMode(mode) {
    view.mode = mode;
    const { game } = refs();
    if (game) game.dataset.mode = mode;
  }

  UI.initGameUI = function () {
    if (view.initialized) return;
    view.initialized = true;
    const { vnMain, cardLayer } = refs();
    vnMain.addEventListener('click', function (event) {
      if (view.mode !== 'dialogue') return;
      if (event.target.closest('button, a, input, .choice-layer, .explore-layer, .card-layer, .ending-layer, .battle-layer')) {
        return;
      }
      event.preventDefault();
      UI.advanceDialogue();
    });
    cardLayer.addEventListener('click', function (event) {
      if (view.mode !== 'card') return;
      if (event.target.closest('button')) return;
      SF.Game.advanceCard();
    });
  };

  UI.showGameScreen = function () {
    const { title, game, app } = refs();
    if (title) title.hidden = true;
    if (game) game.hidden = false;
    if (app) app.dataset.screen = 'game';
    UI.initGameUI();
  };

  UI.setMode = setMode;

  UI.clearGameView = function () {
    const { game, cast, dialogueDock, choiceLayer, exploreLayer, cardLayer, endingLayer, battleLayer } = refs();
    UI.stopTyping();
    view.choiceLocked = false;
    view.hotspotLocked = false;
    if (game) {
      game.dataset.mode = 'boot';
      game.classList.remove('is-card', 'is-ending');
    }
    view.mode = 'boot';
    UI.clearCast();
    if (dialogueDock) {
      dialogueDock.hidden = true;
      dialogueDock.innerHTML = '';
    }
    if (choiceLayer) {
      choiceLayer.hidden = true;
      choiceLayer.innerHTML = '';
    }
    if (exploreLayer) {
      exploreLayer.hidden = true;
      exploreLayer.innerHTML = '';
    }
    if (cardLayer) {
      cardLayer.hidden = true;
      cardLayer.innerHTML = '';
    }
    if (endingLayer) {
      endingLayer.hidden = true;
      endingLayer.innerHTML = '';
    }
    if (battleLayer) {
      battleLayer.hidden = true;
      battleLayer.innerHTML = '';
    }
    UI.setAutosaveStatus('none');
  };

  UI.setChapterHeading = function (chapter) {
    const { chapterLabel } = refs();
    if (!chapterLabel || !chapter) return;
    chapterLabel.textContent = '第' + SF.Util.chineseChapterNumber(chapter.number) + '章 · ' + chapter.title;
  };

  UI.setSceneHeading = function (name) {
    const { sceneLabel } = refs();
    if (sceneLabel) sceneLabel.textContent = name || '';
  };

  UI.setBackground = function (bgId, options) {
    const { bgA, bgB, game } = refs();
    if (!bgA || !bgB) return Promise.resolve(false);
    const background = SF.Assets.background(bgId);
    const path = background.path || '';
    if (view.currentBg === bgId && view.currentBgLayer) return Promise.resolve(true);
    view.currentBg = bgId;
    const token = (view.backgroundToken += 1);

    const incoming = view.currentBgLayer === 'a' ? bgB : bgA;
    const outgoing = view.currentBgLayer === 'a' ? bgA : bgB;
    incoming.style.backgroundImage = path ? 'url("' + path.replace(/"/g, '%22') + '")' : '';
    incoming.classList.toggle('is-missing', !path);
    incoming.classList.remove('is-active');
    // 强制一次布局，让后续 opacity 过渡生效。
    void incoming.offsetWidth;
    incoming.classList.add('is-active');
    outgoing.classList.remove('is-active');
    view.currentBgLayer = view.currentBgLayer === 'a' ? 'b' : 'a';
    if (game) game.dataset.bg = bgId || '';

    if (!path) return Promise.resolve(false);
    return SF.Assets.preloadImage(path).then(function (ok) {
      if (token !== view.backgroundToken) return ok;
      if (!ok) incoming.classList.add('is-missing');
      return ok;
    });
  };

  /* ----------------------------- 立绘 ----------------------------- */

  function isNarrationSpeaker(who) {
    return !who || who === 'narrator' || (SF.Characters[who] && SF.Characters[who].narration);
  }

  function defaultExpressionOf(characterId) {
    const manifest = SF.Assets && SF.Assets.Manifest;
    const character = manifest && manifest.characters ? manifest.characters[characterId] : null;
    return (character && character.defaultExpression) || 'normal';
  }

  function currentExpressionOf(characterId) {
    return view.portraitExpressions[characterId] || defaultExpressionOf(characterId);
  }

  function ensureSinglePortrait() {
    const { cast } = refs();
    if (!cast) return null;
    let node = cast.querySelector('.portrait--single');
    if (!node) {
      cast.innerHTML = '';
      node = document.createElement('div');
      node.className = 'portrait portrait--single';
      node.hidden = true;
      const image = document.createElement('img');
      image.className = 'portrait__image';
      image.alt = '';
      image.draggable = false;
      image.decoding = 'async';
      node.appendChild(image);
      cast.appendChild(node);
    }
    return node;
  }

  function hidePortrait() {
    view.portraitToken += 1;
    view.portraitChar = null;
    view.portraitPath = '';
    const { cast } = refs();
    if (!cast) return;
    const node = cast.querySelector('.portrait--single');
    if (!node) return;
    node.classList.remove('is-visible', 'is-speaking');
    node.hidden = true;
  }

  function recordPortraitError(characterId, asset) {
    const error = {
      characterId: characterId,
      expression: asset && asset.expression ? asset.expression : '',
      path: asset && asset.path ? asset.path : ''
    };
    const duplicate = view.portraitErrors.some(function (item) {
      return item.characterId === error.characterId &&
        item.expression === error.expression &&
        item.path === error.path;
    });
    if (duplicate) return;
    view.portraitErrors.push(error);
    console.warn('[SF] 人物立绘无法加载：' + characterId + (error.path ? ' (' + error.path + ')' : ''));
  }

  function showPortrait(characterId, character, asset) {
    const node = ensureSinglePortrait();
    if (!node) return;
    const image = node.querySelector('.portrait__image');
    if (!image) return;
    if (view.portraitChar === characterId && view.portraitPath === asset.path) {
      if (node.dataset.expression !== asset.expression) {
        node.dataset.expression = asset.expression;
      }
      return;
    }

    const token = (view.portraitToken += 1);
    node.classList.remove('is-visible', 'is-speaking');
    node.hidden = true;
    view.portraitChar = characterId;
    view.portraitPath = asset.path;
    node.dataset.char = characterId;
    node.dataset.expression = asset.expression;
    node.style.setProperty('--char-color', character.color || '#d8dfec');
    image.alt = character.name + '立绘';

    const sameSource = image.getAttribute('src') === asset.path;
    if (!sameSource) image.src = asset.path;

    const reveal = function () {
      if (token !== view.portraitToken) return;
      if (!image.naturalWidth) {
        recordPortraitError(characterId, asset);
        hidePortrait();
        return;
      }
      node.hidden = false;
      // 强制一次布局，让淡入过渡生效。
      void node.offsetWidth;
      node.classList.add('is-visible', 'is-speaking');
    };

    if (sameSource && image.complete) {
      window.requestAnimationFrame(reveal);
      return;
    }
    if (typeof image.decode === 'function') {
      image.decode().then(reveal).catch(function () {
        if (token !== view.portraitToken) return;
        recordPortraitError(characterId, asset);
        hidePortrait();
      });
    } else {
      image.onload = reveal;
      image.onerror = function () {
        if (token !== view.portraitToken) return;
        recordPortraitError(characterId, asset);
        hidePortrait();
      };
    }
  }

  UI.setCast = function (cast) {
    const normalized = normalizeCast(cast);
    const manifestCharacters = (SF.Assets.Manifest && SF.Assets.Manifest.characters) || {};
    const expressions = {};
    Object.keys(manifestCharacters).forEach(function (characterId) {
      expressions[characterId] = manifestCharacters[characterId].defaultExpression || 'normal';
    });
    normalized.forEach(function (member) {
      expressions[member.id] = member.expr;
    });
    view.portraitExpressions = expressions;
    view.cast = normalized;
    view.castSignature = JSON.stringify(normalized);
  };

  UI.clearCast = function () {
    const { cast } = refs();
    view.portraitToken += 1;
    if (cast) cast.innerHTML = '';
    view.cast = [];
    view.castSignature = '';
    view.portraitExpressions = {};
    view.portraitChar = null;
    view.portraitPath = '';
    view.speaker = null;
  };

  UI.setExpression = function (characterId, expression) {
    if (!characterId || !expression) return;
    view.portraitExpressions[characterId] = expression;
    if (view.speaker === characterId) UI.setSpeaker(characterId);
  };

  UI.setSpeaker = function (who) {
    if (isNarrationSpeaker(who)) {
      hidePortrait();
      view.speaker = null;
      return;
    }
    const character = SF.Characters[who];
    if (!character) {
      hidePortrait();
      view.speaker = null;
      return;
    }
    if (!character.portrait) {
      hidePortrait();
      view.speaker = null;
      return;
    }
    const asset = SF.Assets.character(who, currentExpressionOf(who));
    if (!asset || !asset.path) {
      hidePortrait();
      view.speaker = who;
      recordPortraitError(who, asset);
      return;
    }
    view.speaker = who;
    showPortrait(who, character, asset);
  };

  UI.getPortraitErrors = function () {
    return view.portraitErrors.slice();
  };

  /* ----------------------------- 对话 ----------------------------- */

  UI.stopTyping = function () {
    if (view.typeTimer) {
      window.clearInterval(view.typeTimer);
      view.typeTimer = null;
    }
    view.typing = false;
  };

  function updateDialogueHint() {
    const { dialogueDock } = refs();
    if (!dialogueDock) return;
    const box = dialogueDock.querySelector('.dialogue-box');
    if (!box) return;
    const hint = box.querySelector('.dialogue-foot__hint');
    const indicator = box.querySelector('.dialogue-continue');
    if (hint) hint.textContent = view.typing ? '点击显示全文' : '点击继续';
    if (indicator) indicator.classList.toggle('is-visible', !view.typing);
    box.classList.toggle('is-typing', view.typing);
  }

  function completeTyping() {
    if (!view.typing) return;
    UI.stopTyping();
    if (view.typeTextElement) view.typeTextElement.textContent = view.fullText;
    updateDialogueHint();
  }

  UI.showLine = function (line) {
    const { dialogueDock } = refs();
    if (!dialogueDock) return;
    UI.initGameUI();
    setMode('dialogue');
    UI.stopTyping();
    UI.clearChoice();
    UI.hideExplore();
    UI.hideCard();
    UI.hideEnding();

    const narration = isNarration(line);
    const speakerName = narration ? '' : nameOf(line.who);
    const color = characterColor(line.who);
    if (line.who && line.expr) UI.setExpression(line.who, line.expr);
    UI.setSpeaker(line.who);

    dialogueDock.hidden = false;
    dialogueDock.innerHTML = '';

    const box = document.createElement('div');
    box.className = 'dialogue-box' + (narration ? ' is-narration' : '');
    box.setAttribute('role', 'group');
    box.setAttribute('tabindex', '0');
    box.setAttribute('aria-label', (narration ? '旁白' : speakerName) + '：' + line.text);

    const nameplate = document.createElement('div');
    nameplate.className = 'nameplate';
    nameplate.style.setProperty('--speaker-color', color);
    if (narration) nameplate.hidden = true;
    const gem = document.createElement('span');
    gem.className = 'nameplate__gem';
    const name = document.createElement('span');
    name.className = 'nameplate__name';
    name.textContent = speakerName;
    nameplate.appendChild(gem);
    nameplate.appendChild(name);

    const textArea = document.createElement('div');
    textArea.className = 'dialogue-text-area';
    const ghost = document.createElement('p');
    ghost.className = 'dialogue-text dialogue-text--ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = line.text;
    const live = document.createElement('p');
    live.className = 'dialogue-text dialogue-text--live';
    live.textContent = '';
    textArea.appendChild(ghost);
    textArea.appendChild(live);

    const foot = document.createElement('div');
    foot.className = 'dialogue-foot';
    const hint = document.createElement('span');
    hint.className = 'dialogue-foot__hint';
    hint.textContent = '点击显示全文';
    const indicator = document.createElement('span');
    indicator.className = 'dialogue-continue';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.innerHTML = UI.icon('chevronDown');
    foot.appendChild(hint);
    foot.appendChild(indicator);

    box.appendChild(nameplate);
    box.appendChild(textArea);
    box.appendChild(foot);
    dialogueDock.appendChild(box);

    view.typeChars = Array.from(String(line.text || ''));
    view.typeIndex = 0;
    view.fullText = String(line.text || '');
    view.typeTextElement = live;
    view.typing = true;
    updateDialogueHint();

    const delay = currentTextDelay();
    if (delay <= 0 || view.typeChars.length === 0) {
      completeTyping();
      return;
    }
    view.typeTimer = window.setInterval(function () {
      view.typeIndex += 1;
      live.textContent = view.typeChars.slice(0, view.typeIndex).join('');
      if (view.typeIndex >= view.typeChars.length) {
        completeTyping();
      }
    }, delay);
  };

  UI.advanceDialogue = function () {
    if (view.mode !== 'dialogue') return;
    if (SF.Game && SF.Game.busy) return;
    if (view.typing) {
      completeTyping();
      return;
    }
    if (SF.Game && typeof SF.Game.nextLine === 'function') SF.Game.nextLine();
  };

  UI.hideDialogue = function () {
    const { dialogueDock } = refs();
    UI.stopTyping();
    if (dialogueDock) {
      dialogueDock.hidden = true;
      dialogueDock.innerHTML = '';
    }
  };

  /* ----------------------------- 选项 ----------------------------- */

  UI.showChoice = function (node, state) {
    const { choiceLayer, dialogueDock } = refs();
    if (!choiceLayer) return;
    UI.initGameUI();
    setMode('choice');
    UI.stopTyping();
    UI.hideExplore();
    UI.hideCard();
    UI.hideEnding();
    if (dialogueDock) {
      dialogueDock.hidden = true;
      dialogueDock.innerHTML = '';
    }
    view.choiceLocked = false;
    UI.setSpeaker(null);

    const available = (node.options || []).map(function (option, index) {
      return { option: option, index: index };
    }).filter(function (entry) {
      return SF.Util.testCondition(entry.option.when, state);
    });

    choiceLayer.innerHTML = '';
    choiceLayer.hidden = false;
    const panel = document.createElement('div');
    panel.className = 'choice-panel';
    const kicker = document.createElement('p');
    kicker.className = 'eyebrow choice-kicker';
    kicker.textContent = '你的选择';
    const prompt = document.createElement('h2');
    prompt.className = 'choice-prompt';
    prompt.textContent = node.prompt || '';
    const list = document.createElement('div');
    list.className = 'choice-list';

    available.forEach(function (entry, order) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice-btn';
      button.dataset.optionIndex = String(entry.index);
      const number = document.createElement('span');
      number.className = 'choice-btn__number';
      number.textContent = String(order + 1).padStart(2, '0');
      const textWrap = document.createElement('span');
      textWrap.className = 'choice-btn__text';
      const label = document.createElement('span');
      label.className = 'choice-btn__label';
      label.textContent = entry.option.text || '';
      textWrap.appendChild(label);
      if (entry.option.hint) {
        const hint = document.createElement('span');
        hint.className = 'choice-btn__hint';
        hint.textContent = entry.option.hint;
        textWrap.appendChild(hint);
      }
      const arrow = document.createElement('span');
      arrow.className = 'choice-btn__arrow';
      arrow.innerHTML = UI.icon('chevronRight');
      button.appendChild(number);
      button.appendChild(textWrap);
      button.appendChild(arrow);
      button.addEventListener('click', function () {
        if (view.choiceLocked) return;
        view.choiceLocked = true;
        UI.sfx('confirm');
        SF.Game.chooseOption(entry.index);
      });
      list.appendChild(button);
    });

    panel.appendChild(kicker);
    panel.appendChild(prompt);
    panel.appendChild(list);
    const hint = document.createElement('p');
    hint.className = 'choice-footnote';
    hint.textContent = '选择会记在心里，但不会改变你能够抵达的终点。';
    panel.appendChild(hint);
    choiceLayer.appendChild(panel);
  };

  UI.clearChoice = function () {
    const { choiceLayer } = refs();
    if (!choiceLayer) return;
    choiceLayer.hidden = true;
    choiceLayer.innerHTML = '';
    view.choiceLocked = false;
  };

  UI.hideChoice = function () {
    if (view.mode === 'choice') return;
    UI.clearChoice();
  };

  UI.selectChoiceByNumber = function (number) {
    const { choiceLayer } = refs();
    if (!choiceLayer || choiceLayer.hidden || view.mode !== 'choice') return false;
    const buttons = choiceLayer.querySelectorAll('.choice-btn');
    const button = buttons[number - 1];
    if (!button) return false;
    button.click();
    return true;
  };

  /* ----------------------------- 探索 ----------------------------- */

  UI.showExplore = function (node, state) {
    const { exploreLayer, dialogueDock } = refs();
    if (!exploreLayer) return;
    UI.initGameUI();
    setMode('explore');
    UI.stopTyping();
    UI.clearChoice();
    UI.hideCard();
    UI.hideEnding();
    if (dialogueDock) {
      dialogueDock.hidden = true;
      dialogueDock.innerHTML = '';
    }
    view.hotspotLocked = false;
    UI.setSpeaker(null);
    exploreLayer.innerHTML = '';
    exploreLayer.hidden = false;

    const available = (node.hotspots || []).filter(function (hotspot) {
      return SF.Util.testCondition(hotspot.when, state);
    });
    const doneCount = available.filter(function (hotspot) {
      return hotspot.doneFlag && Boolean(state.flags[hotspot.doneFlag]);
    }).length;

    const panel = document.createElement('div');
    panel.className = 'explore-panel';
    const head = document.createElement('header');
    head.className = 'explore-head';
    const kicker = document.createElement('p');
    kicker.className = 'eyebrow';
    kicker.textContent = '探索 · 洛恩镇';
    const title = document.createElement('h2');
    title.textContent = node.title || '探索';
    const subtitle = document.createElement('p');
    subtitle.className = 'explore-subtitle';
    subtitle.textContent = node.subtitle || '';
    const description = document.createElement('p');
    description.className = 'explore-description';
    description.textContent = node.description || '';
    head.appendChild(kicker);
    head.appendChild(title);
    head.appendChild(subtitle);
    head.appendChild(description);

    const progress = document.createElement('div');
    progress.className = 'explore-progress';
    const progressLabel = document.createElement('span');
    progressLabel.textContent = '已完成 ' + doneCount + ' / ' + available.length;
    const track = document.createElement('span');
    track.className = 'explore-progress__track';
    const fill = document.createElement('span');
    fill.className = 'explore-progress__fill';
    fill.style.width = (available.length ? Math.round((doneCount / available.length) * 100) : 0) + '%';
    track.appendChild(fill);
    progress.appendChild(progressLabel);
    progress.appendChild(track);

    const grid = document.createElement('div');
    grid.className = 'explore-grid';
    available.forEach(function (hotspot) {
      const done = Boolean(hotspot.doneFlag && state.flags[hotspot.doneFlag]);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hotspot-card' + (done ? ' is-done' : '');
      button.disabled = done;
      button.dataset.hotspot = hotspot.id;
      const iconWrap = document.createElement('span');
      iconWrap.className = 'hotspot-card__icon';
      iconWrap.innerHTML = UI.icon(hotspot.icon || 'star');
      const label = document.createElement('span');
      label.className = 'hotspot-card__label';
      label.textContent = hotspot.label;
      const desc = document.createElement('span');
      desc.className = 'hotspot-card__desc';
      desc.textContent = hotspot.description || '';
      const status = document.createElement('span');
      status.className = 'hotspot-card__status';
      status.innerHTML = done ? UI.icon('check') + '<span>已完成</span>' : UI.icon('chevronRight') + '<span>前往</span>';
      button.appendChild(iconWrap);
      button.appendChild(label);
      button.appendChild(desc);
      button.appendChild(status);
      button.addEventListener('click', function () {
        if (view.hotspotLocked || done) return;
        view.hotspotLocked = true;
        UI.sfx('select');
        SF.Game.chooseHotspot(hotspot.id);
      });
      grid.appendChild(button);
    });

    panel.appendChild(head);
    panel.appendChild(progress);
    panel.appendChild(grid);
    if (available.length > 0 && doneCount === available.length) {
      const complete = document.createElement('div');
      complete.className = 'explore-complete';
      const completeText = document.createElement('p');
      completeText.className = 'explore-complete__text';
      completeText.textContent = node.completeText || '该办的事都办完了。';
      const continueButton = document.createElement('button');
      continueButton.type = 'button';
      continueButton.className = 'btn btn--primary explore-complete__button';
      continueButton.innerHTML = '<span>继续故事</span>' + UI.icon('arrowRight');
      continueButton.addEventListener('click', function () {
        if (view.hotspotLocked) return;
        view.hotspotLocked = true;
        UI.sfx('confirm');
        SF.Game.continueExplore();
      });
      complete.appendChild(completeText);
      complete.appendChild(continueButton);
      panel.appendChild(complete);
    } else {
      const hint = document.createElement('p');
      hint.className = 'explore-hint';
      hint.innerHTML = UI.icon('info') + '<span>点击地点前往。三件事都办完后，就能继续故事。</span>';
      panel.appendChild(hint);
    }
    exploreLayer.appendChild(panel);
  };

  UI.hideExplore = function () {
    const { exploreLayer } = refs();
    if (!exploreLayer) return;
    exploreLayer.hidden = true;
    exploreLayer.innerHTML = '';
    view.hotspotLocked = false;
  };

  /* ----------------------------- 章节卡与章末 ----------------------------- */

  UI.showCard = function (node) {
    const { cardLayer, dialogueDock } = refs();
    if (!cardLayer) return;
    UI.initGameUI();
    setMode('card');
    UI.clearCast();
    UI.stopTyping();
    if (dialogueDock) {
      dialogueDock.hidden = true;
      dialogueDock.innerHTML = '';
    }
    UI.clearChoice();
    UI.hideExplore();
    UI.hideEnding();
    cardLayer.innerHTML = '';
    cardLayer.hidden = false;

    const wrap = document.createElement('div');
    wrap.className = 'chapter-card';
    const stars = document.createElement('div');
    stars.className = 'chapter-card__stars';
    stars.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 14; i += 1) {
      const dot = document.createElement('i');
      dot.style.left = ((i * 37 + 5) % 94) + '%';
      dot.style.top = ((i * 61 + 9) % 80) + '%';
      dot.style.setProperty('--delay', ((i * 0.37) % 3) + 's');
      stars.appendChild(dot);
    }
    const eyebrow = document.createElement('p');
    eyebrow.className = 'chapter-card__eyebrow';
    eyebrow.textContent = node.eyebrow || '章节';
    const title = document.createElement('h2');
    title.className = 'chapter-card__title';
    title.textContent = node.title || '';
    const subtitle = document.createElement('p');
    subtitle.className = 'chapter-card__subtitle';
    subtitle.textContent = node.subtitle || '';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn--primary chapter-card__button';
    button.innerHTML = '<span>启程</span>' + UI.icon('arrowRight');
    button.addEventListener('click', function () {
      SF.Game.advanceCard();
    });
    wrap.appendChild(stars);
    wrap.appendChild(eyebrow);
    wrap.appendChild(title);
    wrap.appendChild(subtitle);
    wrap.appendChild(button);
    cardLayer.appendChild(wrap);
  };

  UI.hideCard = function () {
    const { cardLayer } = refs();
    if (!cardLayer) return;
    cardLayer.hidden = true;
    cardLayer.innerHTML = '';
  };

  UI.showEnding = function (node, state, chapter, options) {
    const { endingLayer, dialogueDock } = refs();
    if (!endingLayer) return;
    UI.initGameUI();
    setMode('ending');
    UI.clearCast();
    UI.stopTyping();
    if (dialogueDock) {
      dialogueDock.hidden = true;
      dialogueDock.innerHTML = '';
    }
    UI.clearChoice();
    UI.hideExplore();
    UI.hideCard();
    endingLayer.innerHTML = '';
    endingLayer.hidden = false;

    const nextChapter = SF.Chapters.nextOf(chapter.id);
    const wrap = document.createElement('div');
    wrap.className = 'ending-card';
    const mark = document.createElement('div');
    mark.className = 'ending-card__mark';
    mark.innerHTML = UI.icon('star', 'icon icon--filled');
    const eyebrow = document.createElement('p');
    eyebrow.className = 'ending-card__eyebrow';
    eyebrow.textContent = '旅途暂歇';
    const title = document.createElement('h2');
    title.className = 'ending-card__title';
    title.textContent = node.title || '本章完';
    const subtitle = document.createElement('p');
    subtitle.className = 'ending-card__subtitle';
    subtitle.textContent = node.subtitle || chapter.title || '';
    const quote = document.createElement('p');
    quote.className = 'ending-card__quote';
    quote.textContent = '“' + (node.quote || '') + '”';

    const stats = document.createElement('div');
    stats.className = 'ending-stats';
    const statItems = [
      { label: '旅途时长', value: SF.Util.formatPlaytime(state.stats.playtimeSec) },
      { label: '莱恩的等级', value: 'Lv. ' + state.player.level },
      { label: '战斗胜利', value: state.stats.battlesWon + ' 场' },
      { label: '掌握剑技', value: state.player.skills.length + ' 项' }
    ];
    statItems.forEach(function (stat) {
      const item = document.createElement('div');
      item.className = 'ending-stat';
      const value = document.createElement('strong');
      value.textContent = stat.value;
      const label = document.createElement('span');
      label.textContent = stat.label;
      item.appendChild(value);
      item.appendChild(label);
      stats.appendChild(item);
    });

    const divider = document.createElement('div');
    divider.className = 'ending-card__divider';

    const saveInfo = document.createElement('p');
    saveInfo.className = 'ending-card__save';
    if (options && options.saveFailed) {
      saveInfo.classList.add('is-error');
      saveInfo.innerHTML = UI.icon('info') + '<span>自动存档没有写入成功，请检查浏览器存储设置后再手动存档。</span>';
    } else {
      saveInfo.innerHTML = UI.icon('check') + '<span>第一章已存入本地存档，读档后可以回到这里。</span>';
    }

    const nextBox = document.createElement('div');
    nextBox.className = 'ending-next';
    if (nextChapter) {
      const nextTitle = nextChapter.title || ('第' + SF.Util.chineseChapterNumber(nextChapter.number) + '章');
      const text = document.createElement('p');
      text.className = 'ending-next__text';
      text.textContent = '下一章  ' + nextTitle;
      const nextButton = document.createElement('button');
      nextButton.type = 'button';
      nextButton.className = 'btn btn--primary ending-next__button';
      nextButton.innerHTML = '<span>继续下一章</span>' + UI.icon('arrowRight');
      nextButton.addEventListener('click', function () {
        SF.Game.startNextChapter();
      });
      nextBox.appendChild(text);
      nextBox.appendChild(nextButton);
    } else {
      const locked = document.createElement('div');
      locked.className = 'ending-locked';
      locked.innerHTML = UI.icon('lock') + '<span>第二章 · 敬请期待</span>';
      const note = document.createElement('p');
      note.className = 'ending-locked__note';
      note.textContent = node.nextHint || '后续章节开放后，可从这份存档的结尾继续。';
      nextBox.appendChild(locked);
      nextBox.appendChild(note);
    }

    const actions = document.createElement('div');
    actions.className = 'ending-actions';
    const titleButton = document.createElement('button');
    titleButton.type = 'button';
    titleButton.className = 'btn btn--secondary';
    titleButton.innerHTML = UI.icon('home') + '<span>返回标题</span>';
    titleButton.addEventListener('click', function () {
      SF.Game.returnToTitle();
    });
    actions.appendChild(titleButton);

    wrap.appendChild(mark);
    wrap.appendChild(eyebrow);
    wrap.appendChild(title);
    wrap.appendChild(subtitle);
    wrap.appendChild(quote);
    wrap.appendChild(stats);
    wrap.appendChild(divider);
    wrap.appendChild(saveInfo);
    wrap.appendChild(nextBox);
    wrap.appendChild(actions);
    endingLayer.appendChild(wrap);
    if (endingLayer.scrollTo) {
      endingLayer.scrollTop = 0;
    }
  };

  UI.hideEnding = function () {
    const { endingLayer } = refs();
    if (!endingLayer) return;
    endingLayer.hidden = true;
    endingLayer.innerHTML = '';
  };

  /* ----------------------------- 顶栏与自动保存 ----------------------------- */

  UI.setAutosaveStatus = function (status, message) {
    const { autosave } = refs();
    if (!autosave) return;
    if (view.autosaveTimer) {
      window.clearTimeout(view.autosaveTimer);
      view.autosaveTimer = null;
    }
    if (status === 'none') {
      autosave.classList.remove('is-visible', 'is-error');
      autosave.hidden = true;
      return;
    }
    autosave.hidden = false;
    autosave.classList.toggle('is-error', status === 'error');
    const text = autosave.querySelector('.autosave-chip__text');
    if (text) text.textContent = message || (status === 'error' ? '自动保存失败' : '已自动保存');
    window.requestAnimationFrame(function () {
      autosave.classList.add('is-visible');
    });
    if (status !== 'error') {
      view.autosaveTimer = window.setTimeout(function () {
        autosave.classList.remove('is-visible');
        view.autosaveTimer = window.setTimeout(function () {
          autosave.hidden = true;
        }, 320);
      }, 2300);
    }
  };
})();
