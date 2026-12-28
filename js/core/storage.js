/*
 * 对 LocalStorage 的薄封装。
 * 读取和写入失败时抛出带 code 的错误，由存档系统转成玩家看得懂的提示；
 * 这里不会在失败时悄悄清空任何数据。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  function makeError(code, message, cause) {
    const error = new Error(message);
    error.code = code;
    if (cause) error.cause = cause;
    return error;
  }

  const Storage = {
    isAvailable: function () {
      try {
        const probe = '__sparkfar_probe__';
        window.localStorage.setItem(probe, '1');
        window.localStorage.removeItem(probe);
        return true;
      } catch (error) {
        return false;
      }
    },

    get: function (key) {
      let raw;
      try {
        raw = window.localStorage.getItem(key);
      } catch (error) {
        throw makeError('STORAGE_UNAVAILABLE', '无法读取本地存储', error);
      }
      return raw;
    },

    set: function (key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (error) {
        throw makeError('STORAGE_WRITE_FAILED', '无法写入本地存储', error);
      }
    },

    remove: function (key) {
      try {
        window.localStorage.removeItem(key);
      } catch (error) {
        throw makeError('STORAGE_REMOVE_FAILED', '无法删除本地存储', error);
      }
    },

    getJSON: function (key, fallback) {
      const raw = this.get(key);
      if (raw == null || raw === '') return fallback;
      try {
        return JSON.parse(raw);
      } catch (error) {
        throw makeError('STORAGE_CORRUPT', '本地存档内容损坏', error);
      }
    },

    setJSON: function (key, value) {
      this.set(key, JSON.stringify(value));
    }
  };

  SF.Storage = Storage;
})();
