(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  /**
   * 莱恩的剑技全部来自普通人的训练与铁匠铺里练出的节奏，
   * 不涉及血统或觉醒设定。
   */
  SF.Skills = {
    heavy_slash: {
      name: '重斩',
      cost: 5,
      power: 1.5,
      learnLevel: 1,
      description: '沉住气，把全身的重量压在一剑上。消耗 5 点魔力，威力 150%。'
    },
    return_slash: {
      name: '回锋斩',
      cost: 8,
      power: 1.82,
      learnLevel: 2,
      description: '借着第一剑的回势再压上一剑。打铁时练出的节奏，用在剑上一样管用。消耗 8 点魔力，威力 182%。'
    }
  };
})();
