(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  function clone(value) {
    if (value === undefined) return undefined;
    if (typeof structuredClone === 'function') {
      try {
        return structuredClone(value);
      } catch (error) {
        /* 某些旧 WebView 不支持部分类型，退回 JSON。 */
      }
    }
    return JSON.parse(JSON.stringify(value));
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  function formatPlaytime(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours > 0) return hours + ' 小时 ' + minutes + ' 分';
    if (minutes > 0) return minutes + ' 分钟';
    return '不到 1 分钟';
  }

  function formatDate(iso) {
    if (!iso) return '未知时间';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '未知时间';
    const pad = function (n) {
      return String(n).padStart(2, '0');
    };
    return (
      date.getFullYear() +
      '-' +
      pad(date.getMonth() + 1) +
      '-' +
      pad(date.getDate()) +
      ' ' +
      pad(date.getHours()) +
      ':' +
      pad(date.getMinutes())
    );
  }

  function chineseChapterNumber(value) {
    const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    const number = Math.max(1, Math.floor(Number(value) || 1));
    if (number <= 10) return digits[number] || '十';
    if (number < 20) return '十' + (digits[number - 10] || '');
    if (number < 100) {
      const tens = Math.floor(number / 10);
      const ones = number % 10;
      return digits[tens] + '十' + (ones ? digits[ones] : '');
    }
    return String(number);
  }

  function compareRule(value, rule) {
    if (rule && typeof rule === 'object' && !Array.isArray(rule)) {
      if (Object.prototype.hasOwnProperty.call(rule, 'gte') && !(value >= rule.gte)) return false;
      if (Object.prototype.hasOwnProperty.call(rule, 'gt') && !(value > rule.gt)) return false;
      if (Object.prototype.hasOwnProperty.call(rule, 'lte') && !(value <= rule.lte)) return false;
      if (Object.prototype.hasOwnProperty.call(rule, 'lt') && !(value < rule.lt)) return false;
      if (Object.prototype.hasOwnProperty.call(rule, 'eq') && !(value === rule.eq)) return false;
      if (Object.prototype.hasOwnProperty.call(rule, 'ne') && !(value !== rule.ne)) return false;
      return true;
    }
    return value === rule;
  }

  /**
   * 结构化条件判断。支持：
   * { flag: 'x' } / { noFlag: 'x' } / { all: [...] } / { any: [...] } / { not: ... }
   * { affinity: { lutia: { gte: 2 } } }
   * { hasItem: 'herb' }（数量 >= 1）
   * { level: { gte: 2 } } / { chapterCompleted: 'ch1' } / { status: 'in_progress' }
   */
  function testCondition(condition, state) {
    if (condition === undefined || condition === null) return true;
    if (typeof condition === 'boolean') return condition;
    if (Array.isArray(condition)) {
      return condition.every(function (item) {
        return testCondition(item, state);
      });
    }
    if (typeof condition !== 'object') return Boolean(condition);

    if (condition.all && !condition.all.every(function (item) { return testCondition(item, state); })) {
      return false;
    }
    if (condition.any && !condition.any.some(function (item) { return testCondition(item, state); })) {
      return false;
    }
    if (condition.not && testCondition(condition.not, state)) return false;
    if (condition.flag && !state.flags[condition.flag]) return false;
    if (condition.noFlag && state.flags[condition.noFlag]) return false;
    if (condition.status && state.status !== condition.status) return false;
    if (condition.chapterCompleted) {
      if (!state.completedChapters.includes(condition.chapterCompleted)) return false;
    }
    if (condition.level !== undefined && !compareRule(state.player.level, condition.level)) {
      return false;
    }
    if (condition.hasItem) {
      const id = typeof condition.hasItem === 'string' ? condition.hasItem : condition.hasItem.id;
      const min = typeof condition.hasItem === 'object' && condition.hasItem.min != null
        ? condition.hasItem.min
        : 1;
      if (!state.countItem(id) || state.countItem(id) < min) return false;
    }
    if (condition.affinity) {
      const keys = Object.keys(condition.affinity);
      for (let i = 0; i < keys.length; i += 1) {
        const id = keys[i];
        const value = Number(state.affinity[id]) || 0;
        if (!compareRule(value, condition.affinity[id])) return false;
      }
    }
    return true;
  }

  function createBus() {
    const listeners = {};
    return {
      on: function (event, handler) {
        (listeners[event] = listeners[event] || []).push(handler);
        return function () {
          listeners[event] = (listeners[event] || []).filter(function (fn) {
            return fn !== handler;
          });
        };
      },
      off: function (event, handler) {
        if (!listeners[event]) return;
        listeners[event] = listeners[event].filter(function (fn) {
          return fn !== handler;
        });
      },
      emit: function (event, payload) {
        (listeners[event] || []).slice().forEach(function (fn) {
          try {
            fn(payload);
          } catch (error) {
            console.error('[SF.Bus] ' + event, error);
          }
        });
      }
    };
  }

  SF.Util = {
    clone: clone,
    clamp: clamp,
    wait: wait,
    formatPlaytime: formatPlaytime,
    formatDate: formatDate,
    chineseChapterNumber: chineseChapterNumber,
    testCondition: testCondition,
    compareRule: compareRule
  };

  SF.Bus = createBus();
})();
