(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  /**
   * 章节注册表。
   * 第二章及以后目前只有占位条目：未来新增 chapter2.js 并调用
   * SF.Chapters.register(...) 后，状态会自动变为 available，
   * 不需要改主菜单、存档或引擎。
   */
  SF.ChapterMeta = [
    {
      id: 'ch1',
      number: 1,
      title: '相遇与启程',
      status: 'locked',
      blurb: '星火祭前的洛恩镇，来了一位寻找老师的星轨调查员。',
      note: ''
    },
    {
      id: 'ch2',
      number: 2,
      title: '',
      status: 'locked',
      blurb: '',
      note: '第二章正在制作中，敬请期待。'
    },
    {
      id: 'ch3',
      number: 3,
      title: '',
      status: 'locked',
      blurb: '',
      note: '第三章尚未开放。'
    },
    {
      id: 'ch4',
      number: 4,
      title: '',
      status: 'locked',
      blurb: '',
      note: '第四章尚未开放。'
    },
    {
      id: 'ch5',
      number: 5,
      title: '',
      status: 'locked',
      blurb: '',
      note: '第五章尚未开放。'
    }
  ];

  SF.Chapters = {
    data: {},

    register: function (chapter) {
      if (!chapter || !chapter.id) throw new Error('章节必须提供 id');
      if (!chapter.nodes || !chapter.startNode) throw new Error('章节缺少节点数据');
      // 节点对象本身不要求写 id；注册时补上，便于效果记录、报错定位与后续工具处理。
      Object.keys(chapter.nodes).forEach(function (nodeId) {
        if (chapter.nodes[nodeId] && !chapter.nodes[nodeId].id) {
          chapter.nodes[nodeId].id = nodeId;
        }
      });
      this.data[chapter.id] = chapter;
      const meta = SF.ChapterMeta.find(function (item) {
        return item.id === chapter.id;
      });
      if (meta) {
        meta.title = chapter.title || meta.title;
        meta.blurb = chapter.blurb || meta.blurb || '';
        meta.status = 'available';
        meta.note = '';
      }
      return chapter;
    },

    get: function (id) {
      return this.data[id] || null;
    },

    getMeta: function (id) {
      return SF.ChapterMeta.find(function (item) {
        return item.id === id;
      }) || null;
    },

    list: function () {
      return SF.ChapterMeta.map(function (meta) {
        return Object.assign({}, meta, {
          available: meta.status === 'available' && Boolean(SF.Chapters.data[meta.id]),
          chapter: SF.Chapters.data[meta.id] || null
        });
      });
    },

    firstAvailable: function () {
      return this.data.ch1 || null;
    },

    nextOf: function (chapterId) {
      const currentMeta = this.getMeta(chapterId);
      if (!currentMeta) return null;
      const nextMeta = SF.ChapterMeta.find(function (meta) {
        return meta.number === currentMeta.number + 1;
      });
      if (!nextMeta) return null;
      const next = this.data[nextMeta.id];
      return next || null;
    },

    node: function (chapterId, nodeId) {
      const chapter = this.get(chapterId);
      return chapter && chapter.nodes[nodeId] ? chapter.nodes[nodeId] : null;
    }
  };
})();
