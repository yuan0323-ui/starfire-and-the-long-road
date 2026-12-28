(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  /**
   * 敌人数据。行动模式是固定的招式循环，简单、可读、可预期；
   * 生命低于阈值时切换第二阶段。
   */
  SF.Enemies = {
    fog_wolf: {
      id: 'fog_wolf',
      name: '迷雾狼',
      art: 'fog_wolf',
      role: 'normal',
      description: '被雾气裹住的林狼，眼睛亮得不像活物。',
      maxHp: 70,
      atk: 17,
      def: 4,
      exp: 45,
      moves: {
        bite: {
          name: '撕咬',
          type: 'attack',
          power: 1,
          text: '迷雾狼扑上来，咬向你的手臂。'
        },
        pounce: {
          name: '飞扑',
          type: 'attack',
          power: 1.3,
          text: '迷雾狼伏低身子，猛地飞扑过来！'
        },
        howl: {
          name: '雾嚎',
          type: 'buff',
          amount: 0.15,
          max: 1.3,
          text: '迷雾狼仰头长嚎，雾气在它獠牙间聚拢。'
        }
      },
      pattern: ['bite', 'pounce', 'bite', 'howl']
    },

    mist_alpha: {
      id: 'mist_alpha',
      name: '蚀雾狼王',
      art: 'mist_alpha',
      role: 'boss',
      description: '吞下了太多泄漏的魔力，背脊上的裂纹像一张碎裂的星图。',
      maxHp: 150,
      atk: 22,
      def: 6,
      exp: 80,
      vulnerableMultiplier: 1.4,
      mechanics: {
        theme: '星纹蓄力与短暂破绽',
        signature: ['charge', 'star_breath', 'recover'],
        weakness: '蓄力后的强力攻击可以用防御大幅减伤；吐息结束后会出现破绽，下一次攻击伤害提高。'
      },
      moves: {
        bite: {
          name: '噬咬',
          type: 'attack',
          power: 1,
          text: '蚀雾狼王低头冲来，獠牙擦着你的肩侧划过。'
        },
        claw: {
          name: '裂雾爪',
          type: 'attack',
          power: 1.5,
          text: '蚀雾狼王抬起巨爪，爪风带着青蓝色的光劈了下来！'
        },
        howl: {
          name: '裂星长嚎',
          type: 'buff',
          amount: 0.15,
          max: 1.45,
          text: '蚀雾狼王发出一声长嚎，背上的星纹亮得刺眼。'
        },
        star_breath: {
          name: '蚀星吐息',
          type: 'charged',
          power: 2.7,
          text: '碎裂的星光从狼王口中喷涌而出，像一场倒着下的流星雨！',
          exposeText: '蚀雾狼王泄了力，背上的星纹暗了一瞬——破绽出现了。'
        },
        charge: {
          name: '凝聚魔力',
          type: 'charge',
          text: '蚀雾狼王压低身体，背上的星纹一圈圈亮起——它正在凝聚魔力。'
        },
        recover: {
          name: '短暂虚弱',
          type: 'recover',
          text: '蚀雾狼王垂下头颅，喘息声压过了雾。'
        }
      },
      pattern: ['bite', 'charge', 'star_breath', 'recover'],
      enrage: {
        hpPct: 0.4,
        pattern: ['claw', 'charge', 'star_breath', 'recover', 'howl', 'bite', 'charge', 'star_breath'],
        atkBonus: 0.08,
        text: '蚀雾狼王背上的裂纹骤然亮起——它被激怒了！'
      }
    }
  };
})();
