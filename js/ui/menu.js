/*
 * 菜单与功能页：状态、背包、装备、存档、设置、章节。
 * 全部用原生 DOM 搭建，便于手机端布局与后续扩展。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});
  const UI = (SF.UI = SF.UI || {});
  const Menu = (SF.Menu = SF.Menu || {});
  const esc = UI.escape;

  let settingsFieldId = 0;

  const TABS = [
    { id: 'status', label: '状态', icon: 'sparkle' },
    { id: 'bag', label: '背包', icon: 'bag' },
    { id: 'equipment', label: '装备', icon: 'sword' },
    { id: 'saves', label: '存档', icon: 'save' },
    { id: 'settings', label: '设置', icon: 'gear' }
  ];

  const RARITY_LABEL = {
    common: '普通',
    uncommon: '精良',
    rare: '稀有'
  };

  function itemIcon(item) {
    return '<span class="item-icon item-icon--' + esc(item.rarity || 'common') + '">' + UI.icon(item.icon || 'star') + '</span>';
  }

  function itemStatChips(item) {
    const stats = item.stats || {};
    const labels = {
      atk: '攻击',
      def: '防御',
      maxHp: '生命上限',
      maxMp: '魔力上限'
    };
    return Object.keys(stats).map(function (key) {
      return '<span class="stat-chip">' + (labels[key] || key) + ' +' + stats[key] + '</span>';
    }).join('');
  }

  function itemEffectLabel(item) {
    const effect = item.effect || {};
    const parts = [];
    if (effect.hp) parts.push('恢复 ' + effect.hp + ' 点生命');
    if (effect.mp) parts.push('恢复 ' + effect.mp + ' 点魔力');
    return parts.join(' · ');
  }

  function itemTypeLabel(item) {
    const labels = {
      weapon: '武器',
      armor: '防具',
      accessory: '饰品',
      consumable: '道具',
      key: '重要物品'
    };
    return labels[item.type] || '物品';
  }

  function currentChapterInfo(state) {
    const chapter = state && state.chapterId ? SF.Chapters.get(state.chapterId) : null;
    const meta = state && state.chapterId ? SF.Chapters.getMeta(state.chapterId) : null;
    let title = '尚未开始';
    let number = 0;
    if (meta && meta.number) {
      number = meta.number;
      title = meta.title || chapter && chapter.title || '未命名章节';
    }
    return { chapter: chapter, meta: meta, number: number, title: title };
  }

  function currentSceneName(state) {
    if (!state || !state.chapterId) return '';
    const chapter = SF.Chapters.get(state.chapterId);
    if (!chapter) return '';
    if (state.status === 'chapter_complete') return '章节尾声';
    const node = state.nodeId ? chapter.nodes[state.nodeId] : null;
    if (!node) return '';
    if (node.kind === 'card') return '章首';
    const scene = node.scene ? chapter.scenes[node.scene] : null;
    return scene ? scene.name : '';
  }

  function meter(label, current, max, type) {
    const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((current / max) * 100))) : 0;
    return (
      '<div class="meter-row">' +
        '<div class="meter-row__head"><span>' + esc(label) + '</span><span>' + Math.round(current) + ' / ' + Math.round(max) + '</span></div>' +
        '<div class="meter meter--' + esc(type) + '" role="progressbar" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + Math.round(max) + '" aria-valuenow="' + Math.round(current) + '">' +
          '<span class="meter__fill" style="width:' + pct + '%"></span>' +
        '</div>' +
      '</div>'
    );
  }

  /* ----------------------------- 状态页 ----------------------------- */

  function renderStatus(panel, state) {
    const stats = state.getStats();
    const expNeed = SF.expToNext(state.player.level);
    const expPct = Math.min(100, Math.round((state.player.exp / expNeed) * 100));
    const info = currentChapterInfo(state);
    const scene = currentSceneName(state);
    const portrait = SF.Assets.character('layne', 'normal');
    const portraitHtml = portrait.path
      ? '<img src="' + esc(portrait.path) + '" alt="莱恩立绘" draggable="false">'
      : '<span class="status-portrait__fallback">莱</span>';
    const skills = state.getSkillList();
    const skillHtml = skills.map(function (skill) {
      return (
        '<article class="skill-card">' +
          '<div class="skill-card__head"><h4>' + esc(skill.name) + '</h4><span class="cost-chip">' + skill.cost + ' 魔力</span></div>' +
          '<p>' + esc(skill.description || '') + '</p>' +
        '</article>'
      );
    }).join('');
    const chapterLine = info.number ? '第' + SF.Util.chineseChapterNumber(info.number) + '章 · ' + info.title : info.title;

    panel.innerHTML =
      '<div class="status-panel">' +
        '<section class="status-hero">' +
          '<div class="status-portrait">' + portraitHtml + '</div>' +
          '<div class="status-main">' +
            '<p class="eyebrow">主角</p>' +
            '<div class="status-name-line"><h3>' + esc(state.player.name) + '</h3><span class="level-pill">Lv. ' + state.player.level + '</span></div>' +
            '<p class="status-role">洛恩镇 · 铁匠学徒</p>' +
            '<div class="status-meters">' +
              meter('生命', state.player.hp, stats.maxHp, 'hp') +
              meter('魔力', state.player.mp, stats.maxMp, 'mp') +
            '</div>' +
            '<div class="status-values">' +
              '<div class="status-value"><span>攻击力</span><strong>' + stats.atk + '</strong></div>' +
              '<div class="status-value"><span>防御力</span><strong>' + stats.def + '</strong></div>' +
              '<div class="status-value"><span>下一等级</span><strong>' + state.player.exp + ' / ' + expNeed + '</strong></div>' +
            '</div>' +
            '<div class="meter meter--exp meter--slim"><span class="meter__fill" style="width:' + expPct + '%"></span></div>' +
          '</div>' +
        '</section>' +
        '<section class="menu-section">' +
          '<div class="menu-section__head"><h3>剑技</h3><span class="menu-section__note">普通人的剑，也一样能护住人。</span></div>' +
          '<div class="skill-grid">' + skillHtml + '</div>' +
        '</section>' +
        '<section class="menu-section">' +
          '<div class="menu-section__head"><h3>当前旅途</h3></div>' +
          '<div class="info-grid">' +
            '<div class="info-cell"><span>章节</span><strong>' + esc(chapterLine) + '</strong></div>' +
            '<div class="info-cell"><span>所在地点</span><strong>' + esc(scene || '未知') + '</strong></div>' +
            '<div class="info-cell"><span>旅途时长</span><strong>' + esc(SF.Util.formatPlaytime(state.stats.playtimeSec)) + '</strong></div>' +
            '<div class="info-cell"><span>同行者</span><strong>' + (state.flags.ch1_met_lutia ? '露缇娅' : '暂无') + '</strong></div>' +
          '</div>' +
        '</section>' +
      '</div>';
  }

  /* ----------------------------- 背包页 ----------------------------- */

  function renderBag(panel, state, ctx) {
    const owned = Object.keys(state.inventory)
      .filter(function (id) { return state.countItem(id) > 0 && SF.Items[id]; })
      .map(function (id) { return { id: id, item: SF.Items[id], qty: state.countItem(id) }; });
    const consumables = owned.filter(function (entry) { return entry.item.type === 'consumable'; });
    const keys = owned.filter(function (entry) { return entry.item.type === 'key'; });

    let consumablesHtml = '';
    if (consumables.length) {
      consumablesHtml = consumables.map(function (entry) {
        const item = entry.item;
        return (
          '<article class="item-row">' +
            itemIcon(item) +
            '<div class="item-row__main">' +
              '<div class="item-row__title"><strong>' + esc(item.name) + '</strong><span class="item-qty">×' + entry.qty + '</span></div>' +
              '<p>' + esc(item.description || '') + '</p>' +
              '<div class="item-row__tags">' +
                (itemEffectLabel(item) ? '<span class="effect-chip">' + esc(itemEffectLabel(item)) + '</span>' : '') +
                '<span class="type-chip">' + esc(itemTypeLabel(item)) + '</span>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn--small btn--secondary item-use" type="button" data-use-item="' + esc(entry.id) + '">使用</button>' +
          '</article>'
        );
      }).join('');
    } else {
      consumablesHtml = '<div class="empty-state">' + UI.icon('bag') + '<p>背包里还没有能用的道具。</p><span>药草铺和热心镇民会给你一些。</span></div>';
    }

    let keysHtml = '';
    if (keys.length) {
      keysHtml = keys.map(function (entry) {
        return (
          '<article class="item-row item-row--key">' +
            itemIcon(entry.item) +
            '<div class="item-row__main">' +
              '<div class="item-row__title"><strong>' + esc(entry.item.name) + '</strong><span class="item-qty">×' + entry.qty + '</span></div>' +
              '<p>' + esc(entry.item.description || '') + '</p>' +
              '<div class="item-row__tags"><span class="type-chip type-chip--key">重要物品</span></div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    } else {
      keysHtml = '<div class="empty-state empty-state--compact">' + UI.icon('star') + '<p>还没有重要物品。</p></div>';
    }

    panel.innerHTML =
      '<div class="bag-panel">' +
        '<div class="panel-intro">' +
          '<p class="eyebrow">随身物品</p>' +
          '<h3>背包</h3>' +
          '<p>消耗品可以在战斗外使用；战斗中请从战斗菜单使用。装备请到「装备」页更换。</p>' +
        '</div>' +
        '<section class="menu-section">' +
          '<div class="menu-section__head"><h3>消耗品</h3><span class="menu-section__note">' + consumables.length + ' 种</span></div>' +
          '<div class="item-list">' + consumablesHtml + '</div>' +
        '</section>' +
        '<section class="menu-section">' +
          '<div class="menu-section__head"><h3>重要物品</h3></div>' +
          '<div class="item-list">' + keysHtml + '</div>' +
        '</section>' +
      '</div>';

    panel.querySelectorAll('[data-use-item]').forEach(function (button) {
      button.addEventListener('click', function () {
        const id = button.getAttribute('data-use-item');
        const result = SF.Game.useItemOutside(id);
        if (result && result.ok) {
          UI.sfx('heal');
        }
        ctx.rerender();
      });
    });
  }

  /* ----------------------------- 装备页 ----------------------------- */

  function renderEquipment(panel, state, ctx) {
    const stats = state.getStats();
    const slots = SF.EQUIPMENT_TYPES.map(function (slot) {
      const id = state.equipment[slot];
      const item = id ? SF.Items[id] : null;
      return (
        '<div class="equip-slot">' +
          '<span class="equip-slot__label">' + esc(SF.EQUIPMENT_SLOT_LABELS[slot]) + '</span>' +
          '<div class="equip-slot__body">' +
            (item
              ? '<span class="equip-slot__icon">' + UI.icon(item.icon || 'star') + '</span><strong>' + esc(item.name) + '</strong>'
              : '<span class="equip-slot__icon">' + UI.icon('circle') + '</span><strong>未装备</strong>') +
          '</div>' +
          (item ? '<div class="equip-slot__stats">' + itemStatChips(item) + '</div>' : '<div class="equip-slot__empty">这一格还空着。</div>') +
        '</div>'
      );
    }).join('');

    const owned = Object.keys(state.inventory)
      .filter(function (id) { return state.countItem(id) > 0 && SF.Items[id]; })
      .map(function (id) { return { id: id, item: SF.Items[id] }; });

    const groups = SF.EQUIPMENT_TYPES.map(function (slot) {
      const items = owned.filter(function (entry) { return entry.item.type === slot; });
      const rows = items.map(function (entry) {
        const item = entry.item;
        const itemId = entry.id;
        const equipped = state.equipment[slot] === itemId;
        return (
          '<article class="equip-row' + (equipped ? ' is-equipped' : '') + '">' +
            itemIcon(item) +
            '<div class="equip-row__main">' +
              '<div class="equip-row__title"><strong>' + esc(item.name) + '</strong><span class="rarity-chip rarity-chip--' + esc(item.rarity || 'common') + '">' + esc(RARITY_LABEL[item.rarity] || '普通') + '</span></div>' +
              '<p>' + esc(item.description || '') + '</p>' +
              '<div class="item-row__tags">' + itemStatChips(item) + '</div>' +
            '</div>' +
            (equipped
              ? '<span class="equip-state">' + UI.icon('check') + '<span>已装备</span></span>'
              : '<button class="btn btn--small btn--secondary equip-action" type="button" data-equip-item="' + esc(itemId) + '">装备</button>') +
          '</article>'
        );
      }).join('');
      return (
        '<section class="menu-section equip-group">' +
          '<div class="menu-section__head"><h3>' + esc(SF.EQUIPMENT_SLOT_LABELS[slot]) + '</h3></div>' +
          (rows || '<p class="empty-line">还没有这一类的装备。</p>') +
        '</section>'
      );
    }).join('');

    panel.innerHTML =
      '<div class="equipment-panel">' +
        '<div class="panel-intro">' +
          '<p class="eyebrow">装备</p>' +
          '<h3>身上带着的东西</h3>' +
          '<p>更换装备会立刻改变属性。</p>' +
        '</div>' +
        '<div class="equip-summary">' +
          '<div class="equip-summary__cell"><span>生命</span><strong>' + Math.round(state.player.hp) + ' / ' + stats.maxHp + '</strong></div>' +
          '<div class="equip-summary__cell"><span>魔力</span><strong>' + Math.round(state.player.mp) + ' / ' + stats.maxMp + '</strong></div>' +
          '<div class="equip-summary__cell"><span>攻击</span><strong>' + stats.atk + '</strong></div>' +
          '<div class="equip-summary__cell"><span>防御</span><strong>' + stats.def + '</strong></div>' +
        '</div>' +
        '<div class="equip-slots">' + slots + '</div>' +
        groups +
      '</div>';

    panel.querySelectorAll('[data-equip-item]').forEach(function (button) {
      button.addEventListener('click', function () {
        SF.Game.equipItem(button.getAttribute('data-equip-item'));
        ctx.rerender();
      });
    });
  }

  /* ----------------------------- 存档页 ----------------------------- */

  function slotTitle(slot) {
    if (!slot.exists) return '空存档';
    if (!slot.readable) return '无法读取';
    return slot.chapterTitle || '旅程记录';
  }

  function saveSlotHtml(slot, options) {
    const content = [];
    content.push(
      '<article class="save-slot' + (slot.exists ? '' : ' is-empty') + (slot.error ? ' has-error' : '') + '" data-slot-card="' + esc(slot.slot) + '">' +
        '<div class="save-slot__head">' +
          '<div>' +
            '<p class="eyebrow">' + esc(slot.label) + '</p>' +
            '<h3>' + esc(slotTitle(slot)) + '</h3>' +
          '</div>' +
          '<span class="save-slot__badge">' +
            (slot.exists
              ? (slot.readable ? (slot.status === 'chapter_complete' ? '章节完成' : 'Lv. ' + slot.level) : '读取失败')
              : '空') +
          '</span>' +
        '</div>'
    );

    if (slot.exists && slot.readable) {
      content.push(
        '<div class="save-meta">' +
          '<span>' + (slot.sceneName ? esc(slot.sceneName) : '旅程中') + '</span>' +
          '<span>' + esc(SF.Util.formatDate(slot.savedAt)) + '</span>' +
          '<span>' + esc(SF.Util.formatPlaytime(slot.playtimeSec)) + '</span>' +
        '</div>'
      );
    } else if (slot.error) {
      content.push(
        '<p class="save-error">' + UI.icon('info') + '<span>' + esc(slot.error.message || '存档读取失败') + '</span></p>'
      );
    } else if (!slot.exists) {
      content.push('<p class="save-empty">还没有写入进度。</p>');
    }

    const actions = [];
    if (options.allowSave && slot.slot !== 'auto' && slot.slot !== undefined) {
      if (!slot.exists) {
        actions.push('<button class="btn btn--small btn--primary" type="button" data-save-action="save" data-slot="' + esc(slot.slot) + '">' + UI.icon('save') + '<span>保存</span></button>');
      } else {
        actions.push('<button class="btn btn--small btn--secondary" type="button" data-save-action="save" data-slot="' + esc(slot.slot) + '">' + UI.icon('save') + '<span>覆盖保存</span></button>');
      }
    }
    if (slot.exists && slot.readable) {
      actions.push('<button class="btn btn--small btn--primary" type="button" data-save-action="load" data-slot="' + esc(slot.slot) + '">' + UI.icon('folder') + '<span>读取</span></button>');
    }
    if (slot.exists) {
      actions.push('<button class="btn btn--small btn--ghost-danger" type="button" data-save-action="delete" data-slot="' + esc(slot.slot) + '">' + UI.icon('trash') + '<span>删除</span></button>');
    }
    if (actions.length) {
      content.push('<div class="save-slot__actions">' + actions.join('') + '</div>');
    }
    content.push('</article>');
    return content.join('');
  }

  function bindSaveActions(panel, options, ctx) {
    panel.querySelectorAll('[data-save-action]').forEach(function (button) {
      button.addEventListener('click', async function () {
        const action = button.getAttribute('data-save-action');
        const slot = button.getAttribute('data-slot');
        if (action === 'save') {
          const list = SF.SaveSystem.listSlots();
          const summary = list.find(function (item) { return item.slot === slot; });
          if (summary && summary.exists) {
            const ok = await UI.confirm({
              title: '覆盖这个存档？',
              message: '「' + SF.SAVE_LABELS[slot] + '」里已有的进度会被覆盖，其他存档不会受影响。',
              confirmLabel: '覆盖保存',
              cancelLabel: '取消'
            });
            if (!ok) return;
          }
          const result = SF.Game.saveToSlot(slot);
          if (result && result.ok) {
            ctx.rerender();
          }
        } else if (action === 'load') {
          if (options.inGame) {
            const ok = await UI.confirm({
              title: '读取这个存档？',
              message: '当前这段尚未保存的进度会丢失。读取后会回到存档记录的场景开头。',
              confirmLabel: '读取存档',
              cancelLabel: '取消'
            });
            if (!ok) return;
          }
          SF.Game.loadSlot(slot);
        } else if (action === 'delete') {
          const ok = await UI.confirm({
            title: '删除这个存档？',
            message: '「' + SF.SAVE_LABELS[slot] + '」会被移除，且无法恢复。这个操作不会影响其他存档位置。',
            confirmLabel: '删除',
            cancelLabel: '取消',
            tone: 'danger'
          });
          if (!ok) return;
          SF.Game.deleteSlot(slot);
          ctx.rerender();
        }
      });
    });
  }

  function renderSaves(panel, options, ctx) {
    const slots = SF.SaveSystem.listSlots();
    panel.innerHTML =
      '<div class="saves-panel">' +
        '<p class="save-note">' + UI.icon('info') + '<span>自动存档会在进入新场景时更新；手动存档可以在菜单中随时读取。进度按当前场景开头恢复。</span></p>' +
        '<div class="save-list">' +
          slots.map(function (slot) { return saveSlotHtml(slot, options); }).join('') +
        '</div>' +
      '</div>';
    bindSaveActions(panel, options, ctx);
  }

  /* ----------------------------- 设置页 ----------------------------- */

  function buildSettingsForm() {
    const settings = (SF.Game && SF.Game.settings) || SF.DEFAULT_SETTINGS;
    const uid = 'sf-setting-' + (settingsFieldId += 1);
    const wrap = document.createElement('div');
    wrap.className = 'settings-panel';

    const textSpeedButtons = Object.keys(SF.TEXT_SPEEDS).map(function (key) {
      const active = settings.textSpeed === key;
      return (
        '<button class="segment-btn' + (active ? ' is-active' : '') + '" type="button" role="radio" aria-checked="' + (active ? 'true' : 'false') + '" data-text-speed="' + esc(key) + '">' +
          esc(SF.TEXT_SPEEDS[key].label) +
        '</button>'
      );
    }).join('');

    wrap.innerHTML =
      '<section class="settings-section">' +
        '<div class="settings-heading"><h3>文字</h3><p>调整对话出现的速度。</p></div>' +
        '<div class="setting-row">' +
          '<div class="setting-copy"><span class="setting-label">文字速度</span><span class="setting-help">动画中点击对话框可立即显示全文。</span></div>' +
          '<div class="segmented" role="radiogroup" aria-label="文字速度">' + textSpeedButtons + '</div>' +
        '</div>' +
      '</section>' +
      '<section class="settings-section">' +
        '<div class="settings-heading"><h3>声音</h3><p>场景切换时会自动换曲；关闭后只保留你打开的反馈音。</p></div>' +
        '<div class="setting-row">' +
          '<div class="setting-copy"><span class="setting-label">' + UI.icon('music') + ' 背景音乐</span><span class="setting-help">场景切换时会自动换曲。</span></div>' +
          '<label class="switch"><input type="checkbox" id="' + uid + '-music" ' + (settings.musicEnabled ? 'checked' : '') + '><span class="switch__track"><span class="switch__thumb"></span></span><span class="sr-only">背景音乐</span></label>' +
        '</div>' +
        '<div class="setting-row setting-row--range">' +
          '<label class="setting-copy" for="' + uid + '-music-volume"><span class="setting-label">音乐音量</span><span class="setting-help">拖动调节</span></label>' +
          '<div class="range-wrap"><input type="range" id="' + uid + '-music-volume" min="0" max="100" step="1" value="' + Math.round(settings.musicVolume * 100) + '" aria-label="音乐音量"><span class="range-value">' + Math.round(settings.musicVolume * 100) + '%</span></div>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div class="setting-copy"><span class="setting-label">' + UI.icon('volume') + ' 音效</span><span class="setting-help">点击、翻页与战斗反馈音。</span></div>' +
          '<label class="switch"><input type="checkbox" id="' + uid + '-sfx" ' + (settings.sfxEnabled ? 'checked' : '') + '><span class="switch__track"><span class="switch__thumb"></span></span><span class="sr-only">音效</span></label>' +
        '</div>' +
        '<div class="setting-row setting-row--range">' +
          '<label class="setting-copy" for="' + uid + '-sfx-volume"><span class="setting-label">音效音量</span><span class="setting-help">拖动调节</span></label>' +
          '<div class="range-wrap"><input type="range" id="' + uid + '-sfx-volume" min="0" max="100" step="1" value="' + Math.round(settings.sfxVolume * 100) + '" aria-label="音效音量"><span class="range-value">' + Math.round(settings.sfxVolume * 100) + '%</span></div>' +
        '</div>' +
      '</section>' +
      '<section class="settings-section">' +
        '<div class="settings-heading"><h3>画面</h3><p>减少动态效果，手机阅读更省电。</p></div>' +
        '<div class="setting-row">' +
          '<div class="setting-copy"><span class="setting-label">减少动效</span><span class="setting-help">关闭场景淡入、浮动与闪烁等动画。</span></div>' +
          '<label class="switch"><input type="checkbox" id="' + uid + '-motion" ' + (settings.reduceMotion ? 'checked' : '') + '><span class="switch__track"><span class="switch__thumb"></span></span><span class="sr-only">减少动效</span></label>' +
        '</div>' +
      '</section>' +
      '<p class="settings-note">' + UI.icon('info') + '<span>设置只保存在这台设备的浏览器中，不会影响其他存档。</span></p>';

    wrap.querySelectorAll('[data-text-speed]').forEach(function (button) {
      button.addEventListener('click', function () {
        const value = button.getAttribute('data-text-speed');
        SF.Game.updateSettings({ textSpeed: value });
        wrap.querySelectorAll('[data-text-speed]').forEach(function (other) {
          const active = other === button;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-checked', active ? 'true' : 'false');
        });
      });
    });

    const musicToggle = wrap.querySelector('#' + uid + '-music');
    const musicRange = wrap.querySelector('#' + uid + '-music-volume');
    const sfxToggle = wrap.querySelector('#' + uid + '-sfx');
    const sfxRange = wrap.querySelector('#' + uid + '-sfx-volume');
    const motionToggle = wrap.querySelector('#' + uid + '-motion');

    function syncDisabledStates() {
      if (musicRange) musicRange.disabled = !musicToggle.checked;
      if (sfxRange) sfxRange.disabled = !sfxToggle.checked;
    }
    syncDisabledStates();

    musicToggle.addEventListener('change', function () {
      SF.Game.updateSettings({ musicEnabled: musicToggle.checked });
      syncDisabledStates();
    });
    sfxToggle.addEventListener('change', function () {
      SF.Game.updateSettings({ sfxEnabled: sfxToggle.checked });
      syncDisabledStates();
      if (sfxToggle.checked) UI.sfx('confirm');
    });
    motionToggle.addEventListener('change', function () {
      SF.Game.updateSettings({ reduceMotion: motionToggle.checked });
    });

    function bindRange(input, getter, setter, valueLabels) {
      if (!input) return;
      input.addEventListener('input', function () {
        const value = Number(input.value) / 100;
        setter(value);
        if (valueLabels) valueLabels.forEach(function (node) {
          if (node) node.textContent = Math.round(value * 100) + '%';
        });
      });
    }
    bindRange(musicRange, function () { return SF.Game.settings.musicVolume; }, function (value) {
      SF.Game.updateSettings({ musicVolume: value });
    }, [wrap.querySelector('#' + uid + '-music-volume') && wrap.querySelector('#' + uid + '-music-volume').closest('.range-wrap').querySelector('.range-value')]);
    bindRange(sfxRange, function () { return SF.Game.settings.sfxVolume; }, function (value) {
      SF.Game.updateSettings({ sfxVolume: value });
    }, [wrap.querySelector('#' + uid + '-sfx-volume') && wrap.querySelector('#' + uid + '-sfx-volume').closest('.range-wrap').querySelector('.range-value')]);

    return wrap;
  }

  Menu.buildSettingsForm = buildSettingsForm;

  /* ----------------------------- 章节与全部菜单 ----------------------------- */

  Menu.openSettings = function () {
    const modal = UI.openModal({
      title: '设置',
      subtitle: '系统与体验',
      content: buildSettingsForm(),
      className: 'settings-modal'
    });
    return modal;
  };

  Menu.openChapters = function () {
    const latestSlot = SF.SaveSystem.latestSlot();
    let latest = null;
    if (latestSlot) {
      latest = SF.SaveSystem.listSlots().find(function (item) { return item.slot === latestSlot; });
    }
    const completed = latest && Array.isArray(latest.completedChapters) ? latest.completedChapters : [];

    const entries = SF.Chapters.list().map(function (chapter) {
      const isOpen = chapter.available;
      const isCompleted = completed.includes(chapter.id);
      const title = isOpen ? (chapter.title || ('第' + SF.Util.chineseChapterNumber(chapter.number) + '章')) : '敬请期待';
      const blurb = isOpen ? (chapter.blurb || '新的故事正在等待启程。') : (chapter.note || '这一章尚未开放。');
      return (
        '<article class="chapter-entry' + (isOpen ? ' is-open' : ' is-locked') + '">' +
          '<div class="chapter-entry__number">' + String(chapter.number).padStart(2, '0') + '</div>' +
          '<div class="chapter-entry__body">' +
            '<p class="eyebrow">第' + SF.Util.chineseChapterNumber(chapter.number) + '章</p>' +
            '<h3>' + esc(title) + '</h3>' +
            '<p class="chapter-entry__blurb">' + esc(blurb) + '</p>' +
            '<div class="chapter-entry__tags">' +
              (isOpen ? '<span class="tag tag--open">' + UI.icon('check') + '<span>已开放</span></span>' : '<span class="tag tag--locked">' + UI.icon('lock') + '<span>尚未开放</span></span>') +
              (isCompleted ? '<span class="tag tag--done">已完成</span>' : '') +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    const content = document.createElement('div');
    content.className = 'chapters-modal-body';
    content.innerHTML =
      '<p class="chapter-intro">每一章都是独立的故事单元，也共享同一段旅途。' +
      '未开放章节不会影响已经完成的进度。</p>' +
      '<div class="chapter-list">' + entries + '</div>' +
      '<p class="chapter-footnote">' + UI.icon('info') + '<span>完成第一章后，存档会保留。第二章开放时，从标题页「继续旅程」即可接着第一章结尾继续。</span></p>';
    return UI.openModal({
      title: '章节',
      subtitle: '星火与远行',
      content: content,
      className: 'chapters-modal'
    });
  };

  Menu.openSaves = function (options) {
    const opts = Object.assign({ mode: 'load' }, options || {});
    const content = document.createElement('div');
    content.className = 'saves-modal-body';
    const modal = UI.openModal({
      title: opts.mode === 'load' ? '读取存档' : '存档',
      subtitle: '本地存档',
      content: content,
      className: 'saves-modal'
    });
    const ctx = {
      rerender: function () {
        renderSaves(content, { allowSave: false, inGame: false }, ctx);
      }
    };
    ctx.rerender();
    return modal;
  };

  Menu.openPauseMenu = function (initialTab) {
    const current = TABS.find(function (tab) { return tab.id === initialTab; }) || TABS[0];
    const info = currentChapterInfo(SF.Game.state);
    const chapterLine = info.number ? '第' + SF.Util.chineseChapterNumber(info.number) + '章 · ' + info.title : '旅途手册';
    const shell = document.createElement('div');
    shell.className = 'pause-shell';
    shell.innerHTML =
      '<nav class="pause-tabs" role="tablist" aria-label="旅途手册分类">' +
        TABS.map(function (tab) {
          return (
            '<button class="pause-tab" type="button" role="tab" data-tab="' + tab.id + '" aria-selected="' + (tab.id === current.id ? 'true' : 'false') + '">' +
              UI.icon(tab.icon) + '<span>' + tab.label + '</span>' +
            '</button>'
          );
        }).join('') +
      '</nav>' +
      '<div class="pause-body" role="tabpanel"></div>';

    let modal = null;
    const body = shell.querySelector('.pause-body');
    let activeTab = current.id;
    const tabButtons = Array.from(shell.querySelectorAll('.pause-tab'));

    const ctx = {
      inGame: true,
      allowSave: true,
      rerender: function () {
        renderPauseTab(activeTab);
      }
    };

    function renderPauseTab(tabId) {
      activeTab = tabId;
      tabButtons.forEach(function (button) {
        const selected = button.getAttribute('data-tab') === tabId;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-selected', selected ? 'true' : 'false');
      });
      body.innerHTML = '';
      body.scrollTop = 0;
      if (tabId === 'status') {
        renderStatus(body, SF.Game.state);
      } else if (tabId === 'bag') {
        renderBag(body, SF.Game.state, ctx);
      } else if (tabId === 'equipment') {
        renderEquipment(body, SF.Game.state, ctx);
      } else if (tabId === 'saves') {
        renderSaves(body, { allowSave: true, inGame: true }, ctx);
      } else if (tabId === 'settings') {
        body.appendChild(buildSettingsForm());
      }
    }

    tabButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const tabId = button.getAttribute('data-tab');
        if (tabId === activeTab) return;
        UI.sfx('click');
        renderPauseTab(tabId);
      });
    });

    modal = UI.openModal({
      title: '旅途手册',
      subtitle: chapterLine,
      content: shell,
      className: 'pause-modal'
    });
    renderPauseTab(current.id);
    return modal;
  };
})();
