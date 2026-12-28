/*
 * 《星火与远行》资源清单
 * ------------------------------------------------------------
 * 运行时唯一资源入口。人物基础立绘与两只怪物已切换为项目方提供的正式素材；
 * 背景仍为 V1.0.0 的临时占位图。
 * 正式表情差分尚未提供前，同一角色的多个 expr 键共用基础立绘。
 * 正式素材到位后，替换同名 PNG，或在这里修改路径即可。
 *
 * 约定：
 *  - 背景：assets/backgrounds/，独立图片，不烘焙任何 UI。
 *  - 立绘：assets/characters/<角色>/，透明背景 PNG。
 *  - 敌人：assets/enemies/，透明背景 PNG。
 *  - 音频：assets/audio/；后续可加入 bgm / sfx，界面无需改动。
 *  - 剧本只引用「资源 id」，不直接写图片路径。
 */
(function () {
  window.SF = window.SF || {};

  window.SF.AssetManifest = {
    version: 1,
    note: '人物基础立绘与两只怪物已接入正式素材；多个表情键暂共用基础立绘，背景仍为占位。后续替换同名 PNG 或修改本文件路径即可，剧情不需要改。',
    artStatus: 'mixed',
    artSpec: 'docs/ART_SPEC_V1.1.md',

    backgrounds: {
      title: {
        path: 'assets/backgrounds/title.png',
        label: '星夜远路',
        width: 1600,
        height: 900,
        placeholder: true
      },
      town_dawn: {
        path: 'assets/backgrounds/town_dawn.png',
        label: '洛恩镇·清晨',
        width: 1600,
        height: 900,
        placeholder: true
      },
      smithy: {
        path: 'assets/backgrounds/smithy.png',
        label: '巴顿铁匠铺',
        width: 1600,
        height: 900,
        placeholder: true
      },
      apothecary: {
        path: 'assets/backgrounds/apothecary.png',
        label: '青叶药草铺',
        width: 1600,
        height: 900,
        placeholder: true
      },
      town_square: {
        path: 'assets/backgrounds/town_square.png',
        label: '钟楼广场',
        width: 1600,
        height: 900,
        placeholder: true
      },
      town_gate: {
        path: 'assets/backgrounds/town_gate.png',
        label: '洛恩镇口',
        width: 1600,
        height: 900,
        placeholder: true
      },
      town_dusk: {
        path: 'assets/backgrounds/town_dusk.png',
        label: '洛恩镇·星火夜',
        width: 1600,
        height: 900,
        placeholder: true
      },
      forest_path: {
        path: 'assets/backgrounds/forest_path.png',
        label: '雾语森林',
        width: 1600,
        height: 900,
        placeholder: true
      },
      forest_camp: {
        path: 'assets/backgrounds/forest_camp.png',
        label: '炭窑小屋',
        width: 1600,
        height: 900,
        placeholder: true
      },
      forest_ruins: {
        path: 'assets/backgrounds/forest_ruins.png',
        label: '星纹遗迹',
        width: 1600,
        height: 900,
        placeholder: true
      },
      battle_forest: {
        path: 'assets/backgrounds/forest_path.png',
        label: '战斗场景·雾语森林（当前复用森林占位图）',
        width: 1600,
        height: 900,
        placeholder: true
      },
      battle_ruins: {
        path: 'assets/backgrounds/forest_ruins.png',
        label: '战斗场景·星纹遗迹（当前复用遗迹占位图）',
        width: 1600,
        height: 900,
        placeholder: true
      },
      dawn_road: {
        path: 'assets/backgrounds/dawn_road.png',
        label: '镇外长路',
        width: 1600,
        height: 900,
        placeholder: true
      }
    },

    characters: {
      layne: {
        label: '莱恩',
        defaultExpression: 'normal',
        placeholder: false,
        width: 1024,
        height: 1536,
        sharedExpressionArt: true,
        expressions: {
          normal: { path: 'assets/characters/layne/layne_normal.png', label: '基础立绘' },
          smile: { path: 'assets/characters/layne/layne_normal.png', label: '微笑（共用基础立绘）' },
          serious: { path: 'assets/characters/layne/layne_normal.png', label: '认真（共用基础立绘）' }
        }
      },
      lutia: {
        label: '露缇娅',
        defaultExpression: 'normal',
        placeholder: false,
        width: 1024,
        height: 1536,
        sharedExpressionArt: true,
        expressions: {
          normal: { path: 'assets/characters/lutia/lutia_normal.png', label: '基础立绘' },
          smile: { path: 'assets/characters/lutia/lutia_normal.png', label: '微笑（共用基础立绘）' },
          serious: { path: 'assets/characters/lutia/lutia_normal.png', label: '认真（共用基础立绘）' },
          surprised: { path: 'assets/characters/lutia/lutia_normal.png', label: '惊讶（共用基础立绘）' },
          pout: { path: 'assets/characters/lutia/lutia_normal.png', label: '不满 / 傲娇（共用基础立绘）' }
        }
      },
      barton: {
        label: '巴顿',
        defaultExpression: 'normal',
        placeholder: false,
        width: 832,
        height: 1248,
        expressions: {
          normal: { path: 'assets/characters/barton/barton_normal.png', label: '基础立绘' }
        }
      },
      mira: {
        label: '米拉',
        defaultExpression: 'normal',
        placeholder: false,
        width: 832,
        height: 1248,
        expressions: {
          normal: { path: 'assets/characters/mira/mira_normal.png', label: '基础立绘' }
        }
      },
      tom: {
        label: '托姆',
        defaultExpression: 'normal',
        placeholder: false,
        width: 832,
        height: 1248,
        sharedExpressionArt: true,
        expressions: {
          normal: { path: 'assets/characters/tom/tom_smile.png', label: '基础立绘' },
          smile: { path: 'assets/characters/tom/tom_smile.png', label: '笑（共用基础立绘）' }
        }
      },
      hank: {
        label: '汉克',
        defaultExpression: 'normal',
        placeholder: false,
        width: 832,
        height: 1248,
        expressions: {
          normal: { path: 'assets/characters/hank/hank_normal.png', label: '基础立绘' }
        }
      },
      joe: {
        label: '老乔',
        defaultExpression: 'normal',
        placeholder: false,
        width: 832,
        height: 1248,
        expressions: {
          normal: { path: 'assets/characters/joe/joe_normal.png', label: '基础立绘' }
        }
      },
      grace: {
        label: '桂姨',
        defaultExpression: 'normal',
        placeholder: false,
        width: 832,
        height: 1248,
        expressions: {
          normal: { path: 'assets/characters/grace/grace_normal.png', label: '基础立绘' }
        }
      },
      sprout: {
        label: '小芽',
        defaultExpression: 'normal',
        placeholder: false,
        width: 832,
        height: 1248,
        expressions: {
          normal: { path: 'assets/characters/sprout/sprout_normal.png', label: '基础立绘' }
        }
      }
    },

    enemies: {
      fog_wolf: {
        path: 'assets/enemies/fog_wolf.png',
        label: '迷雾狼',
        width: 832,
        height: 1248,
        placeholder: false
      },
      mist_alpha: {
        path: 'assets/enemies/mist_alpha.png',
        label: '蚀雾狼王',
        width: 1248,
        height: 832,
        placeholder: false
      }
    },

    /*
     * 音频接口先留好：
     * audio.bgm.town_day = { path: 'assets/audio/town_day.ogg', loop: true }
     * audio.sfx.click = { path: 'assets/audio/click.ogg', volume: 0.7 }
     * 当前没有接入正式音频文件；SF.Audio 会在缺失时静默处理，
     * 并使用极轻量的 WebAudio 合成音作为临时音效。
     */
    audio: {
      bgm: {},
      sfx: {}
    }
  };
})();
