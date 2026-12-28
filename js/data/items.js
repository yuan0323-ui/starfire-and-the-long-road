(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  /**
   * 物品与装备。
   * type: weapon | armor | accessory | consumable | key
   * stats: 装备加成；effect: 消耗品效果（hp / mp）。
   * 新章节只需追加条目，不需要改动物品系统。
   */
  SF.Items = {
    practice_sword: {
      name: '旧练习剑',
      type: 'weapon',
      icon: 'sword',
      rarity: 'common',
      stats: { atk: 2 },
      description: '巴顿早年给莱恩打的练习剑。剑刃上有不少磕碰，握起来却最顺手。'
    },
    work_apron: {
      name: '旧皮围裙',
      type: 'armor',
      icon: 'armor',
      rarity: 'common',
      stats: { def: 1, maxHp: 5 },
      description: '铁匠铺里的旧围裙，挡得住火星，挡不住铁锤。'
    },
    tempered_sword: {
      name: '淬火星铁剑',
      type: 'weapon',
      icon: 'sword',
      rarity: 'uncommon',
      stats: { atk: 5 },
      description: '巴顿用星火祭前最后一块好铁打的短剑。轻，刃口却出了名的稳。'
    },
    traveler_coat: {
      name: '旅人皮甲',
      type: 'armor',
      icon: 'armor',
      rarity: 'uncommon',
      stats: { def: 2, maxHp: 10 },
      description: '原本是给巡林队做的皮甲，皮革鞣得柔软，肩部和胸口缝了薄薄一层旧铁片。'
    },
    mist_charm: {
      name: '驱雾香囊',
      type: 'accessory',
      icon: 'charm',
      rarity: 'uncommon',
      stats: { def: 1, maxHp: 8, maxMp: 4 },
      description: '米拉配的香囊，里面装着宁神草和一小块安神的青石。闻到草木香，头脑会清醒一些。'
    },
    herb: {
      name: '治疗药草',
      type: 'consumable',
      icon: 'herb',
      rarity: 'common',
      effect: { hp: 35 },
      description: '捣碎后敷在伤口上，能止血，也能让人缓过劲来。恢复 35 点生命。'
    },
    clear_water: {
      name: '清心露',
      type: 'consumable',
      icon: 'water',
      rarity: 'common',
      effect: { mp: 12 },
      description: '宁神草与山泉一起熬出的清露。喝下去有些苦，回神却很快。恢复 12 点魔力。',
      flavor: '苦尽，甘来。'
    },
    honey_cake: {
      name: '蜂蜜麦饼',
      type: 'consumable',
      icon: 'cake',
      rarity: 'common',
      effect: { hp: 20 },
      description: '托姆偷偷藏起来的点心。甜得直白，像小镇的早晨。恢复 20 点生命。'
    },
    star_shard: {
      name: '星纹碎片',
      type: 'key',
      icon: 'star',
      rarity: 'rare',
      description: '从雾语森林遗迹中取出的星纹石片。靠近露缇娅的残缺星图时，会亮起青蓝色的星轨。'
    }
  };
})();
