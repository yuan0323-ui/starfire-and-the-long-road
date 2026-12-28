/*
 * 轻量内联图标。界面完全由 HTML/CSS 绘制，
 * 图标不依赖图片文件，也随文字颜色变化。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  const ICONS = {
    star: '<path d="M12 2.9l2.8 5.7 6.3.9-4.6 4.5 1.1 6.3L12 17.3l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.9z"/>',
    circle: '<circle cx="12" cy="12" r="8.2"/>',
    sparkle: '<path d="M12 3.5c.7 4.1 2.4 5.8 6.5 6.5-4.1.7-5.8 2.4-6.5 6.5-.7-4.1-2.4-5.8-6.5-6.5 4.1-.7 5.8-2.4 6.5-6.5z"/><path d="M19 15.5c.3 1.5.9 2.1 2.4 2.4-1.5.3-2.1.9-2.4 2.4-.3-1.5-.9-2.1-2.4-2.4 1.5-.3 2.1-.9 2.4-2.4z"/>',
    play: '<path d="M7.5 5.2v13.6L19 12 7.5 5.2z"/>',
    arrowRight: '<path d="M4.5 12h15"/><path d="M13.5 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19.5 12h-15"/><path d="M10.5 6l-6 6 6 6"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    chevronRight: '<path d="M9 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    save: '<path d="M5 4h12l3 3v12a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/>',
    folder: '<path d="M3.5 7.5a2 2 0 012-2h4l2 2h7a2 2 0 012 2v7.5a2 2 0 01-2 2h-13a2 2 0 01-2-2V7.5z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 004 21.5v-16z"/><path d="M4 18.5A2.5 2.5 0 016.5 16H20"/><path d="M8 7.5h8"/><path d="M8 11h5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.8a4 4 0 018 0v2.7"/><path d="M12 14.5v2.3"/>',
    close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
    check: '<path d="M4.5 12.5l5 5 10-11"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4"/><path d="M12 18.8v2.4"/><path d="M2.8 12h2.4"/><path d="M18.8 12h2.4"/><path d="M5.5 5.5l1.7 1.7"/><path d="M16.8 16.8l1.7 1.7"/><path d="M18.5 5.5l-1.7 1.7"/><path d="M7.2 16.8l-1.7 1.7"/>',
    bag: '<path d="M5 8.5h14l1.2 11H3.8l1.2-11z"/><path d="M8.5 9V7a3.5 3.5 0 017 0v2"/>',
    sword: '<path d="M14.2 4.2l5.6-1.2-1.2 5.6L8.1 19.1l-3.2-3.2L14.2 4.2z"/><path d="M4.5 19.5l1.8-1.8"/><path d="M8.2 13.8l2 2"/>',
    shield: '<path d="M12 3.2l7 2.7v5.6c0 4.2-2.7 7.4-7 9.3-4.3-1.9-7-5.1-7-9.3V5.9l7-2.7z"/><path d="M12 7.2v9.2"/>',
    armor: '<path d="M8.2 4.2L12 6l3.8-1.8 3 2.2-1.3 3.4-2 .6v8.1l-1.7.9-2.8-1.8-2.8 1.8-1.7-.9v-8.1l-2-.6-1.3-3.4 3-2.2z"/>',
    charm: '<circle cx="12" cy="14.8" r="4.4"/><path d="M12 10.4V7"/><path d="M8.4 3.8l3.6 3.2 3.6-3.2"/><path d="M10 14.8l1.4 1.4 2.6-3"/>',
    herb: '<path d="M12 21V8"/><path d="M12 13.5c-3.5 0-5.8-2.2-6-5.5 3.5 0 5.8 2.2 6 5.5z"/><path d="M12 17c3.5 0 5.8-2.2 6-5.5-3.5 0-5.8 2.2-6 5.5z"/><path d="M12 8.5c0-3 1.4-4.8 3.2-5.5 0 3-1.2 4.8-3.2 5.5z"/>',
    water: '<path d="M12 3.2c3.2 4.2 5.8 7 5.8 10.2A5.8 5.8 0 016.2 13.4C6.2 10.2 8.8 7.4 12 3.2z"/><path d="M9.2 14.4a2.9 2.9 0 002.8 2.8"/>',
    cake: '<path d="M4 10.2l8-5 8 5v2.2H4v-2.2z"/><path d="M4 12.4h16v6.2a1.4 1.4 0 01-1.4 1.4H5.4A1.4 1.4 0 014 18.6v-6.2z"/><path d="M8 16.5v1.2"/><path d="M12 16.5v1.2"/><path d="M16 16.5v1.2"/>',
    gate: '<path d="M4 21V8l8-5 8 5v13"/><path d="M8 21v-9a4 4 0 018 0v9"/><path d="M2.5 21h19"/><path d="M12 8.5v2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4V12l3.2 2"/>',
    heart: '<path d="M12 20.2C7 16.8 3.7 13.9 3.7 9.9A4.4 4.4 0 0112 7.5a4.4 4.4 0 018.3 2.4c0 4-3.3 6.9-8.3 10.3z"/>',
    music: '<path d="M9 18.2V5.2l9-1.5v13"/><circle cx="6.4" cy="18.4" r="2.6"/><circle cx="15.4" cy="16.9" r="2.6"/>',
    volume: '<path d="M4 9.5h3.2L11 6.2v11.6l-3.8-3.3H4V9.5z"/><path d="M14.5 9a4.2 4.2 0 010 6"/><path d="M17.2 6.6a7.8 7.8 0 010 10.8"/>',
    mute: '<path d="M4 9.5h3.2L11 6.2v11.6l-3.8-3.3H4V9.5z"/><path d="M15 9.4l5 5.2"/><path d="M20 9.4l-5 5.2"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l.9 12.2a1.4 1.4 0 001.4 1.3h6.4a1.4 1.4 0 001.4-1.3L17.5 7"/><path d="M10 11v5.5"/><path d="M14 11v5.5"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 10.7v5"/><path d="M12 7.7h.01"/>',
    eye: '<path d="M2.8 12S6.2 5.9 12 5.9 21.2 12 21.2 12 17.8 18.1 12 18.1 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
    home: '<path d="M3.8 11.2L12 4l8.2 7.2"/><path d="M5.8 9.7V20h12.4V9.7"/><path d="M10 20v-5.2h4V20"/>',
    scroll: '<path d="M6 4h11a2 2 0 012 2v11.5a2.5 2.5 0 01-2.5 2.5H6"/><path d="M6 4a2 2 0 00-2 2v12a2 2 0 002 2"/><path d="M8 8.5h7"/><path d="M8 12h7"/><path d="M8 15.5h4"/>',
    moon: '<path d="M19.5 14.2A8.2 8.2 0 019.8 4.5a8.3 8.3 0 109.7 9.7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.3"/><path d="M12 19.2v2.3"/><path d="M2.5 12h2.3"/><path d="M19.2 12h2.3"/><path d="M5.3 5.3l1.6 1.6"/><path d="M17.1 17.1l1.6 1.6"/><path d="M18.7 5.3l-1.6 1.6"/><path d="M6.9 17.1l-1.6 1.6"/>',
    compass: '<circle cx="12" cy="12" r="8.6"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/>',
    flame: '<path d="M12.2 21c3.6 0 6.2-2.4 6.2-5.8 0-4.4-4.1-6.5-4.7-11.2-2.5 1.7-4.1 4-4.1 6.4-1-.6-1.7-1.7-2-2.8C5.8 9.8 5 11.7 5 14.1 5 18.1 8 21 12.2 21z"/>'
  };

  SF.Icons = {
    render: function (name, className) {
      const body = ICONS[name] || ICONS.star;
      return (
        '<svg class="' +
        (className || 'icon') +
        '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        body +
        '</svg>'
      );
    },
    has: function (name) {
      return Boolean(ICONS[name]);
    }
  };
})();
