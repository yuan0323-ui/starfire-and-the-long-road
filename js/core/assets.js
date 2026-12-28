/*
 * 资源管理器。
 * 所有资源按 id 读取，加载失败不会抛出未捕获异常；
 * 剧情和界面不会直接拼接素材路径。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  const cache = new Map();
  const pending = new Map();

  function preloadImage(path) {
    if (!path) return Promise.resolve(false);
    if (cache.has(path)) return Promise.resolve(cache.get(path));
    if (pending.has(path)) return pending.get(path);
    const promise = new Promise(function (resolve) {
      const image = new Image();
      image.onload = function () {
        cache.set(path, true);
        resolve(true);
      };
      image.onerror = function () {
        cache.set(path, false);
        resolve(false);
      };
      image.src = path;
    }).finally(function () {
      pending.delete(path);
    });
    pending.set(path, promise);
    return promise;
  }

  function findExpressionRecord(characterId, expression) {
    const character = SF.Assets.Manifest.characters[characterId];
    if (!character) return null;
    const wanted = expression || character.defaultExpression || 'normal';
    const expressions = character.expressions || {};
    if (expressions[wanted]) return { id: characterId, expression: wanted, record: expressions[wanted] };
    if (expressions[character.defaultExpression]) {
      return {
        id: characterId,
        expression: character.defaultExpression,
        record: expressions[character.defaultExpression]
      };
    }
    const firstKey = Object.keys(expressions)[0];
    if (!firstKey) return null;
    return { id: characterId, expression: firstKey, record: expressions[firstKey] };
  }

  const Assets = {
    Manifest: null,

    init: function (manifest) {
      this.Manifest = manifest || SF.AssetManifest || {
        backgrounds: {},
        characters: {},
        enemies: {},
        audio: { bgm: {}, sfx: {} }
      };
      cache.clear();
      pending.clear();
      return this;
    },

    background: function (id) {
      const record = this.Manifest.backgrounds[id];
      if (!record) {
        return { id: id, path: '', label: id, missing: true, placeholder: true };
      }
      return Object.assign({ id: id, missing: false }, record);
    },

    backgroundPath: function (id) {
      return this.background(id).path || '';
    },

    character: function (characterId, expression) {
      const found = findExpressionRecord(characterId, expression);
      if (!found || !found.record) {
        return {
          id: characterId,
          expression: expression || 'normal',
          path: '',
          label: characterId,
          missing: true
        };
      }
      return {
        id: found.id,
        expression: found.expression,
        path: found.record.path || '',
        label: found.record.label || found.expression,
        missing: !found.record.path
      };
    },

    characterExpressions: function (characterId) {
      const character = this.Manifest.characters[characterId];
      if (!character) return [];
      return Object.keys(character.expressions || {}).map(function (key) {
        return Object.assign({ id: key }, character.expressions[key]);
      });
    },

    enemy: function (id) {
      const record = this.Manifest.enemies[id];
      if (!record) return { id: id, path: '', missing: true };
      return Object.assign({ id: id, missing: false }, record);
    },

    audio: function (kind, id) {
      const pool = this.Manifest.audio && this.Manifest.audio[kind];
      return pool && pool[id] ? pool[id] : null;
    },

    preloadImage: preloadImage,

    preloadBackground: function (id) {
      return preloadImage(this.backgroundPath(id));
    },

    preloadCharacter: function (characterId, expression) {
      return preloadImage(this.character(characterId, expression).path);
    },

    preloadChapter: function (chapter) {
      if (!chapter) return Promise.resolve([]);
      const paths = new Set();
      const self = this;
      Object.keys(chapter.scenes || {}).forEach(function (sceneId) {
        const scene = chapter.scenes[sceneId];
        const path = self.backgroundPath(scene.bg);
        if (path) paths.add(path);
      });
      Object.keys(chapter.nodes || {}).forEach(function (nodeId) {
        const node = chapter.nodes[nodeId];
        (node.cast || []).forEach(function (member) {
          const cast = typeof member === 'string' ? { id: member } : member;
          const path = self.character(cast.id, cast.expr).path;
          if (path) paths.add(path);
        });
        if (node.enemy) {
          const enemy = self.enemy(node.enemy);
          if (enemy.path) paths.add(enemy.path);
        }
      });
      return Promise.all(Array.from(paths).map(preloadImage));
    },

    clearCache: function () {
      cache.clear();
      pending.clear();
    }
  };

  SF.Assets = Assets;
})();
