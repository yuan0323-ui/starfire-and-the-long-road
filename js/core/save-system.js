/*
 * 存档系统与版本迁移。
 *
 * 版本策略：
 *  - 存档键名不包含 schema 版本，避免升级后直接换 key 导致旧档“消失”。
 *  - 每次升级在 MIGRATIONS 中追加一步 x -> x+1，旧档会被逐级升级。
 *  - 结构缺字段时由 SF.State.fromSave 做兼容补齐。
 *  - 遇到比当前游戏更新的存档，只提示、不读取、不覆盖。
 *  - 损坏的存档不会自动删除，由玩家自己决定是否覆盖。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  const MIGRATIONS = {
    // 无版本号的早期原型存档：补上版本号，其余由 State.fromSave 补齐。
    0: function migrate0to1(save) {
      return Object.assign({}, save, { schemaVersion: 1 });
    }
    /*
     * 示例（未来新增）：
     * 1: function migrate1to2(save) {
     *   return Object.assign({}, save, {
     *     schemaVersion: 2,
     *     relationships: Object.assign({}, save.relationships || {})
     *   });
     * }
     */
  };

  function saveError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  function slotKey(slot) {
    return SF.SAVE_PREFIX + slot;
  }

  function migrate(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw saveError('CORRUPT_SAVE', '存档内容格式不正确');
    }
    let save = SF.Util.clone(raw);
    let version = Number.isInteger(save.schemaVersion) ? save.schemaVersion : 0;
    if (version > SF.SAVE_SCHEMA_VERSION) {
      throw saveError('NEWER_SAVE', '这个存档由更新版本的游戏创建，请更新游戏后再读取');
    }
    while (version < SF.SAVE_SCHEMA_VERSION) {
      const step = MIGRATIONS[version];
      if (!step) throw saveError('UNSUPPORTED_SAVE', '无法识别这个存档的版本');
      save = step(save);
      if (!save || typeof save !== 'object') {
        throw saveError('MIGRATION_FAILED', '存档升级失败');
      }
      version = Number.isInteger(save.schemaVersion) ? save.schemaVersion : version + 1;
      save.schemaVersion = version;
    }
    return save;
  }

  function readSlot(slot) {
    if (!SF.SAVE_SLOTS.includes(slot)) {
      return { ok: false, empty: true, error: { code: 'UNKNOWN_SLOT', message: '未知的存档位置' } };
    }
    let raw;
    try {
      raw = SF.Storage.getJSON(slotKey(slot), null);
    } catch (error) {
      return {
        ok: false,
        empty: false,
        error: {
          code: error.code || 'READ_FAILED',
          message: error.code === 'STORAGE_CORRUPT' ? '存档内容损坏，无法读取' : (error.message || '读取存档失败')
        }
      };
    }
    if (raw == null) return { ok: false, empty: true, error: null };

    let save;
    try {
      save = migrate(raw);
    } catch (error) {
      return {
        ok: false,
        empty: false,
        error: { code: error.code || 'MIGRATION_FAILED', message: error.message || '存档版本不兼容' }
      };
    }

    try {
      const state = SF.State.fromSave(save);
      return { ok: true, empty: false, state: state, save: save, error: null };
    } catch (error) {
      return {
        ok: false,
        empty: false,
        error: { code: 'INVALID_SAVE', message: '存档数据不完整，无法读取' }
      };
    }
  }

  function writeSlot(slot, state) {
    if (!SF.SAVE_SLOTS.includes(slot)) {
      return { ok: false, error: { code: 'UNKNOWN_SLOT', message: '未知的存档位置' } };
    }
    const save = state.toSave();
    save.schemaVersion = SF.SAVE_SCHEMA_VERSION;
    save.gameVersion = SF.GAME_VERSION;
    save.savedAt = new Date().toISOString();
    try {
      SF.Storage.setJSON(slotKey(slot), save);
      return { ok: true, save: save, error: null };
    } catch (error) {
      return {
        ok: false,
        error: {
          code: error.code || 'SAVE_FAILED',
          message: error.code === 'STORAGE_WRITE_FAILED' ? '写入本地存档失败，请检查浏览器存储空间' : '保存失败'
        }
      };
    }
  }

  function removeSlot(slot) {
    try {
      SF.Storage.remove(slotKey(slot));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: '删除存档失败' };
    }
  }

  function describeState(state) {
    const chapterMeta = state.chapterId ? SF.Chapters.getMeta(state.chapterId) : null;
    const chapterData = state.chapterId ? SF.Chapters.get(state.chapterId) : null;
    const chapterTitle = (chapterMeta && chapterMeta.title) ||
      (chapterData && chapterData.title) ||
      (chapterMeta ? '第' + SF.Util.chineseChapterNumber(chapterMeta.number) + '章' : '未知章节');
    let sceneName = '';
    if (state.status === 'chapter_complete' && state.endingChapterId) {
      sceneName = '章节尾声';
    } else if (state.chapterId && state.nodeId && chapterData) {
      const node = chapterData.nodes[state.nodeId];
      const scene = node && node.scene && chapterData.scenes[node.scene];
      sceneName = scene ? scene.name : (node && node.title) || '';
    }
    return {
      chapterId: state.chapterId,
      chapterTitle: chapterTitle,
      chapterNumber: chapterMeta ? chapterMeta.number : 0,
      sceneName: sceneName,
      level: state.player.level,
      playtimeSec: state.stats.playtimeSec,
      status: state.status,
      completedChapters: state.completedChapters.slice(),
      endingChapterId: state.endingChapterId
    };
  }

  function listSlots() {
    return SF.SAVE_SLOTS.map(function (slot) {
      const read = readSlot(slot);
      const base = {
        slot: slot,
        label: SF.SAVE_LABELS[slot] || slot,
        exists: !read.empty,
        readable: read.ok,
        error: read.error || null
      };
      if (read.ok) {
        return Object.assign(base, describeState(read.state), {
          savedAt: read.save.savedAt || null,
          gameVersion: read.save.gameVersion || null,
          schemaVersion: read.save.schemaVersion
        });
      }
      if (read.empty) return Object.assign(base, { savedAt: null });
      return base;
    });
  }

  function latestSlot() {
    const readable = listSlots().filter(function (item) {
      return item.exists && item.readable;
    });
    if (!readable.length) return null;
    readable.sort(function (a, b) {
      const ta = new Date(a.savedAt || 0).getTime() || 0;
      const tb = new Date(b.savedAt || 0).getTime() || 0;
      return tb - ta;
    });
    return readable[0].slot;
  }

  function hasReadableSave() {
    return Boolean(latestSlot());
  }

  const SaveSystem = {
    migrate: migrate,
    readSlot: readSlot,
    writeSlot: writeSlot,
    removeSlot: removeSlot,
    listSlots: listSlots,
    latestSlot: latestSlot,
    hasReadableSave: hasReadableSave,
    describeState: describeState,
    slotKey: slotKey
  };

  function loadSettingsFromStorage() {
    let saved = {};
    try {
      saved = SF.Storage.getJSON(SF.SETTINGS_KEY, {}) || {};
    } catch (error) {
      saved = {};
    }
    const settings = Object.assign({}, SF.DEFAULT_SETTINGS, saved);
    if (!SF.TEXT_SPEEDS[settings.textSpeed]) settings.textSpeed = 'normal';
    settings.musicEnabled = Boolean(settings.musicEnabled);
    settings.sfxEnabled = Boolean(settings.sfxEnabled);
    settings.reduceMotion = Boolean(settings.reduceMotion);
    settings.musicVolume = SF.Util.clamp(Number(settings.musicVolume) || 0, 0, 1);
    settings.sfxVolume = SF.Util.clamp(Number(settings.sfxVolume) || 0, 0, 1);
    return settings;
  }

  SF.Settings = {
    load: loadSettingsFromStorage,
    save: function (settings) {
      try {
        SF.Storage.setJSON(SF.SETTINGS_KEY, settings);
        return { ok: true };
      } catch (error) {
        return { ok: false, message: '设置保存失败，可能无法使用本地存储' };
      }
    }
  };

  SF.SaveSystem = SaveSystem;
})();
