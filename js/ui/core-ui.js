/*
 * 通用界面层：弹窗、确认框、提示条、场景转场。
 * 所有控件都是 HTML/CSS，不使用 UI 贴图。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});
  const UI = (SF.UI = SF.UI || {});

  let modalSequence = 0;
  const modalStack = [];
  let transitionQueue = Promise.resolve();

  function byId(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function icon(name, className) {
    return SF.Icons ? SF.Icons.render(name, className) : '';
  }

  function sfx(name) {
    if (SF.Audio && typeof SF.Audio.sfx === 'function') SF.Audio.sfx(name);
  }

  UI.icon = icon;
  UI.escape = escapeHtml;
  UI.sfx = sfx;
  UI.byId = byId;
  UI.wait = SF.Util.wait;

  /* ----------------------------- 提示条 ----------------------------- */

  UI.toast = function (message, options) {
    const opts = Object.assign({ type: 'info', duration: 2800 }, options || {});
    const root = byId('toastRoot');
    if (!root) return null;
    while (root.children.length >= 4) root.removeChild(root.firstElementChild);

    const toast = document.createElement('div');
    toast.className = 'toast toast--' + opts.type;
    toast.setAttribute('role', 'status');
    const iconName = {
      info: 'info',
      success: 'check',
      warn: 'info',
      error: 'close',
      reward: 'sparkle',
      save: 'save'
    }[opts.type] || 'info';
    const iconWrap = document.createElement('span');
    iconWrap.className = 'toast__icon';
    iconWrap.innerHTML = icon(iconName);
    const text = document.createElement('span');
    text.className = 'toast__text';
    text.textContent = message;
    toast.appendChild(iconWrap);
    toast.appendChild(text);
    root.appendChild(toast);
    window.requestAnimationFrame(function () {
      toast.classList.add('is-visible');
    });
    const timer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
      toast.classList.add('is-leaving');
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 260);
    }, Math.max(900, Number(opts.duration) || 2800));
    toast.addEventListener('click', function () {
      window.clearTimeout(timer);
      toast.remove();
    });
    return toast;
  };

  UI.effectFeedback = function (result) {
    if (!result) return;
    (result.items || []).forEach(function (entry) {
      const isEquipped = (result.equipped || []).some(function (item) {
        return item.id === entry.id;
      });
      const name = entry.item ? entry.item.name : entry.id;
      UI.toast(
        (isEquipped ? '获得并装备：' : '获得：') + name + (entry.qty > 1 ? ' ×' + entry.qty : ''),
        { type: 'reward', duration: 3200 }
      );
    });
    if (result.healed) {
      UI.toast('体力与魔力已恢复。', { type: 'success', duration: 2400 });
    }
  };

  /* ----------------------------- 弹窗 ----------------------------- */

  function modalRoot() {
    return byId('modalRoot');
  }

  function focusableIn(container) {
    return Array.from(container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (node) {
      return node.offsetParent !== null;
    });
  }

  function installFocusTrap(layer, panel) {
    layer.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab') return;
      const focusable = focusableIn(panel);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  UI.openModal = function (options) {
    const opts = Object.assign({
      title: '',
      subtitle: '',
      content: null,
      className: '',
      dismissible: true,
      closeOnBackdrop: true,
      onClose: null,
      footer: null
    }, options || {});

    const root = modalRoot();
    if (!root) return null;
    const previousFocus = document.activeElement;
    const id = 'sf-modal-title-' + (modalSequence += 1);

    const layer = document.createElement('div');
    layer.className = 'modal-layer';
    layer.dataset.modalLayer = 'true';

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.addEventListener('click', function () {
      if (opts.dismissible && opts.closeOnBackdrop) close();
    });

    const panel = document.createElement('section');
    panel.className = 'modal-panel ' + opts.className;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    if (opts.title) panel.setAttribute('aria-labelledby', id);

    const head = document.createElement('header');
    head.className = 'modal-head';
    const titleBlock = document.createElement('div');
    titleBlock.className = 'modal-head__text';
    if (opts.subtitle) {
      const sub = document.createElement('p');
      sub.className = 'eyebrow';
      sub.textContent = opts.subtitle;
      titleBlock.appendChild(sub);
    }
    if (opts.title) {
      const title = document.createElement('h2');
      title.id = id;
      title.textContent = opts.title;
      titleBlock.appendChild(title);
    }
    head.appendChild(titleBlock);
    if (opts.dismissible) {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'icon-btn modal-close';
      closeBtn.setAttribute('aria-label', '关闭');
      closeBtn.innerHTML = icon('close');
      closeBtn.addEventListener('click', close);
      head.appendChild(closeBtn);
    }
    panel.appendChild(head);

    const body = document.createElement('div');
    body.className = 'modal-body';
    if (opts.content instanceof Node) body.appendChild(opts.content);
    else if (typeof opts.content === 'string') body.innerHTML = opts.content;
    panel.appendChild(body);

    if (opts.footer instanceof Node) {
      const footer = document.createElement('footer');
      footer.className = 'modal-footer';
      footer.appendChild(opts.footer);
      panel.appendChild(footer);
    }

    layer.appendChild(backdrop);
    layer.appendChild(panel);
    root.appendChild(layer);
    installFocusTrap(layer, panel);

    const record = {
      kind: 'modal',
      layer: layer,
      panel: panel,
      close: close
    };

    function close() {
      if (!record.open) return;
      record.open = false;
      const index = modalStack.indexOf(record);
      if (index >= 0) modalStack.splice(index, 1);
      layer.classList.add('is-closing');
      window.setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 190);
      if (opts.onClose) opts.onClose();
      if (previousFocus && typeof previousFocus.focus === 'function' && document.contains(previousFocus)) {
        window.setTimeout(function () {
          previousFocus.focus({ preventScroll: true });
        }, 20);
      }
    }

    record.open = true;
    modalStack.push(record);
    window.requestAnimationFrame(function () {
      layer.classList.add('is-open');
      const focusable = focusableIn(panel);
      if (focusable.length) focusable[0].focus({ preventScroll: true });
    });
    return record;
  };

  UI.confirm = function (options) {
    const opts = Object.assign({
      title: '确认',
      message: '',
      confirmLabel: '确认',
      cancelLabel: '取消',
      tone: 'normal'
    }, options || {});
    return new Promise(function (resolve) {
      const root = modalRoot();
      if (!root) {
        resolve(false);
        return;
      }
      const previousFocus = document.activeElement;
      const layer = document.createElement('div');
      layer.className = 'modal-layer confirm-layer';
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      const panel = document.createElement('section');
      panel.className = 'confirm-card' + (opts.tone === 'danger' ? ' confirm-card--danger' : '');
      panel.setAttribute('role', 'alertdialog');
      panel.setAttribute('aria-modal', 'true');
      const titleId = 'sf-confirm-title-' + (modalSequence += 1);
      panel.setAttribute('aria-labelledby', titleId);

      const iconWrap = document.createElement('div');
      iconWrap.className = 'confirm-card__icon';
      iconWrap.innerHTML = icon(opts.tone === 'danger' ? 'info' : 'sparkle');
      const title = document.createElement('h2');
      title.id = titleId;
      title.textContent = opts.title;
      const message = document.createElement('p');
      message.className = 'confirm-card__message';
      message.textContent = opts.message || '';
      const actions = document.createElement('div');
      actions.className = 'confirm-card__actions';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn btn--ghost';
      cancel.textContent = opts.cancelLabel;
      const confirm = document.createElement('button');
      confirm.type = 'button';
      confirm.className = 'btn ' + (opts.tone === 'danger' ? 'btn--danger' : 'btn--primary');
      confirm.textContent = opts.confirmLabel;

      actions.appendChild(cancel);
      actions.appendChild(confirm);
      panel.appendChild(iconWrap);
      panel.appendChild(title);
      panel.appendChild(message);
      panel.appendChild(actions);
      layer.appendChild(backdrop);
      layer.appendChild(panel);
      root.appendChild(layer);
      installFocusTrap(layer, panel);

      let settled = false;
      const record = {
        kind: 'confirm',
        layer: layer,
        panel: panel,
        close: function () { finish(false); }
      };

      function finish(value) {
        if (settled) return;
        settled = true;
        const index = modalStack.indexOf(record);
        if (index >= 0) modalStack.splice(index, 1);
        layer.classList.remove('is-open');
        layer.classList.add('is-closing');
        window.setTimeout(function () {
          if (layer.parentNode) layer.parentNode.removeChild(layer);
        }, 190);
        if (previousFocus && typeof previousFocus.focus === 'function' && document.contains(previousFocus)) {
          window.setTimeout(function () {
            previousFocus.focus({ preventScroll: true });
          }, 20);
        }
        resolve(Boolean(value));
      }

      cancel.addEventListener('click', function () { finish(false); });
      confirm.addEventListener('click', function () { finish(true); });
      backdrop.addEventListener('click', function () { finish(false); });
      modalStack.push(record);
      window.requestAnimationFrame(function () {
        layer.classList.add('is-open');
        confirm.focus({ preventScroll: true });
      });
    });
  };

  UI.closeTopModal = function () {
    const record = modalStack[modalStack.length - 1];
    if (!record) return false;
    record.close();
    return true;
  };

  UI.closeAllModals = function () {
    modalStack.slice().reverse().forEach(function (record) {
      record.close();
    });
  };

  UI.hasOpenModal = function () {
    return modalStack.length > 0;
  };

  /* ----------------------------- 转场 ----------------------------- */

  function prefersReducedMotion() {
    if (document.documentElement.classList.contains('reduce-motion')) return true;
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (error) {
      return false;
    }
  }

  UI.transition = function (type, action, options) {
    const opts = options || {};
    const next = transitionQueue.then(function () {
      return runTransition(type, action, opts);
    });
    transitionQueue = next.catch(function () {});
    return next;
  };

  /* 普通地点切换：淡出 200ms / 过渡 150ms / 淡入 300ms。
   * 重要地点会在地点覆盖层上停留约 1 秒。
   * 具体时长集中在这里，手机性能需要调整时只改这一处。 */
  const TRANSITION_TIMINGS = {
    fade: { in: 200, hold: 150, out: 300 },
    mist: { in: 450, hold: 250, out: 450 },
    flash: { in: 120, hold: 80, out: 260 }
  };
  const LOCATION_HOLD = 1000;

  function locationCardMarkup(name) {
    return (
      '<div class="transition-location">' +
        '<span class="transition-location__mark" aria-hidden="true">' + UI.icon('star', 'icon icon--filled') + '</span>' +
        '<p class="transition-location__name">' + UI.escape(name) + '</p>' +
        '<span class="transition-location__rule" aria-hidden="true"></span>' +
      '</div>'
    );
  }

  function runTransition(type, action, options) {
    const layer = byId('transitionLayer');
    const safeType = ['fade', 'mist', 'flash'].includes(type) ? type : 'fade';
    const skip = !layer || type === 'none' || prefersReducedMotion();
    if (skip) return Promise.resolve().then(action);
    const timings = TRANSITION_TIMINGS[safeType];
    const location = options && options.location && options.location.name ? options.location : null;
    const inTime = timings.in;
    const hold = location ? Math.max(timings.hold, LOCATION_HOLD) : timings.hold;
    const outTime = timings.out;

    return new Promise(function (resolve, reject) {
      layer.className = 'transition-layer tf-' + safeType;
      layer.innerHTML = location ? locationCardMarkup(location.name) : '';
      layer.style.transitionDuration = (inTime / 1000) + 's';
      layer.classList.remove('active');
      // 强制浏览器读取布局，保证两次 opacity 过渡能生效。
      void layer.offsetWidth;
      window.requestAnimationFrame(function () {
        layer.classList.add('active');
      });
      window.setTimeout(function () {
        Promise.resolve()
          .then(action)
          .then(function () {
            return SF.Util.wait(hold);
          })
          .then(function () {
            layer.style.transitionDuration = (outTime / 1000) + 's';
            layer.classList.remove('active');
            return SF.Util.wait(outTime);
          })
          .then(function () {
            layer.className = 'transition-layer';
            layer.style.transitionDuration = '';
            layer.innerHTML = '';
            resolve();
          })
          .catch(function (error) {
            layer.className = 'transition-layer';
            layer.style.transitionDuration = '';
            layer.innerHTML = '';
            reject(error);
          });
      }, inTime);
    });
  }

  UI.prefersReducedMotion = prefersReducedMotion;
})();
