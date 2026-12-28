/*
 * 标题画面。背景与立绘使用独立图片，菜单、光效与文字全部为 HTML/CSS。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});
  const UI = SF.UI;

  function makeStarField() {
    const field = document.createElement('div');
    field.className = 'title-stars';
    field.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 34; i += 1) {
      const star = document.createElement('i');
      const left = (i * 37 + 11) % 100;
      const top = (i * 53 + 7) % 64;
      const size = 1 + (i % 3) * 0.7;
      const delay = (i * 0.43) % 4.6;
      const duration = 2.8 + (i % 5) * 0.55;
      star.style.left = left + '%';
      star.style.top = top + '%';
      star.style.setProperty('--star-size', size + 'px');
      star.style.setProperty('--twinkle-delay', delay + 's');
      star.style.setProperty('--twinkle-duration', duration + 's');
      field.appendChild(star);
    }
    return field;
  }

  function makeButton(options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'title-menu__btn title-menu__btn--' + (options.variant || 'ghost');
    if (options.disabled) button.disabled = true;
    const iconWrap = document.createElement('span');
    iconWrap.className = 'title-menu__icon';
    iconWrap.innerHTML = UI.icon(options.icon || 'star');
    const textWrap = document.createElement('span');
    textWrap.className = 'title-menu__text';
    const label = document.createElement('span');
    label.className = 'title-menu__label';
    label.textContent = options.label;
    textWrap.appendChild(label);
    if (options.meta) {
      const meta = document.createElement('span');
      meta.className = 'title-menu__meta';
      meta.textContent = options.meta;
      textWrap.appendChild(meta);
    }
    const arrow = document.createElement('span');
    arrow.className = 'title-menu__arrow';
    arrow.innerHTML = UI.icon('chevronRight');
    button.appendChild(iconWrap);
    button.appendChild(textWrap);
    button.appendChild(arrow);
    if (typeof options.onClick === 'function') button.addEventListener('click', options.onClick);
    return button;
  }

  UI.showTitle = function () {
    const container = UI.byId('titleScreen');
    const gameScreen = UI.byId('gameScreen');
    const app = UI.byId('app');
    if (!container) return;

    const slots = SF.SaveSystem.listSlots();
    const readable = slots.filter(function (item) { return item.exists && item.readable; });
    const latestSlot = SF.SaveSystem.latestSlot();
    const latest = latestSlot ? readable.find(function (item) { return item.slot === latestSlot; }) : null;
    const hasAnySave = slots.some(function (item) { return item.exists; });

    const titleBg = SF.Assets.backgroundPath('title');
    container.innerHTML = '';
    container.hidden = false;
    if (gameScreen) gameScreen.hidden = true;
    if (app) app.dataset.screen = 'title';
    document.title = '星火与远行';

    const art = document.createElement('div');
    art.className = 'title-screen__art';
    if (titleBg) {
      art.style.backgroundImage = 'url("' + titleBg.replace(/"/g, '%22') + '")';
    } else {
      art.classList.add('title-screen__art--fallback');
    }

    const shade = document.createElement('div');
    shade.className = 'title-screen__shade';
    const frame = document.createElement('div');
    frame.className = 'title-frame';

    const copy = document.createElement('div');
    copy.className = 'title-copy';
    const kicker = document.createElement('p');
    kicker.className = 'title-copy__kicker';
    kicker.textContent = '原创奇幻视觉小说';
    const logo = document.createElement('div');
    logo.className = 'title-logo';
    const logoStar = document.createElement('div');
    logoStar.className = 'title-logo__star';
    logoStar.innerHTML = UI.icon('star', 'icon icon--filled');
    const heading = document.createElement('h1');
    heading.className = 'title-logo__name';
    heading.setAttribute('aria-label', '星火与远行');
    heading.innerHTML = '<span>星火</span><em>与</em><span>远行</span>';
    const latin = document.createElement('p');
    latin.className = 'title-logo__latin';
    latin.textContent = 'STARFIRE AND THE LONG ROAD';
    logo.appendChild(logoStar);
    logo.appendChild(heading);
    logo.appendChild(latin);
    const tagline = document.createElement('p');
    tagline.className = 'title-copy__tagline';
    tagline.textContent = '第一章《相遇与启程》现已开放';
    const themes = document.createElement('div');
    themes.className = 'title-copy__themes';
    ['剑与魔法', '慢热旅途', '单女主纯爱'].forEach(function (word) {
      const tag = document.createElement('span');
      tag.textContent = word;
      themes.appendChild(tag);
    });
    copy.appendChild(kicker);
    copy.appendChild(logo);
    copy.appendChild(tagline);
    copy.appendChild(themes);

    const menu = document.createElement('nav');
    menu.className = 'title-menu';
    menu.setAttribute('aria-label', '主菜单');

    if (latest) {
      const meta = (latest.chapterTitle || '第一章') + ' · Lv.' + latest.level + ' · ' + SF.Util.formatPlaytime(latest.playtimeSec);
      menu.appendChild(makeButton({
        label: latest.status === 'chapter_complete' ? '查看旅途尾声' : '继续旅程',
        meta: meta,
        icon: 'play',
        variant: 'primary',
        onClick: function () { SF.Game.continueLatest(); }
      }));
      menu.appendChild(makeButton({
        label: '开始新游戏',
        meta: '从第一章的开头出发',
        icon: 'flame',
        variant: 'ghost',
        onClick: function () { SF.Game.requestNewGame(); }
      }));
    } else {
      menu.appendChild(makeButton({
        label: '开始新游戏',
        meta: '第一章 · 相遇与启程',
        icon: 'play',
        variant: 'primary',
        onClick: function () { SF.Game.requestNewGame(); }
      }));
    }

    menu.appendChild(makeButton({
      label: '读取存档',
      meta: hasAnySave ? '回到之前的旅途' : '还没有可以读取的存档',
      icon: 'folder',
      variant: 'ghost',
      disabled: !hasAnySave,
      onClick: function () { SF.Menu.openSaves({ mode: 'load' }); }
    }));
    menu.appendChild(makeButton({
      label: '章节',
      meta: '第一章已开放 · 后续制作中',
      icon: 'book',
      variant: 'ghost',
      onClick: function () { SF.Menu.openChapters(); }
    }));
    menu.appendChild(makeButton({
      label: '设置',
      meta: '文字速度 · 音量 · 动效',
      icon: 'gear',
      variant: 'ghost',
      onClick: function () { SF.Menu.openSettings(); }
    }));

    const footer = document.createElement('footer');
    footer.className = 'title-footer';
    const footerLeft = document.createElement('span');
    footerLeft.textContent = '本地存档 · 无需联网 · v' + SF.GAME_VERSION;
    const footerRight = document.createElement('span');
    footerRight.textContent = '星火落在肩上，路从脚下开始。';
    footer.appendChild(footerLeft);
    footer.appendChild(footerRight);

    frame.appendChild(copy);
    frame.appendChild(menu);
    container.appendChild(art);
    container.appendChild(shade);
    container.appendChild(makeStarField());
    container.appendChild(frame);
    container.appendChild(footer);

    if (SF.Audio) {
      SF.Audio.playBgm('theme');
    }
  };
})();
