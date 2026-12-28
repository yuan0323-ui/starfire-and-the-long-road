(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  /**
   * 角色资料。只放人物设定与显示信息，不放立绘路径；
   * 立绘资源由 assets/manifest.js 统一管理。
   *
   * profile 为 V1.1 统一设定，供后续章节、剧情审阅和美术沟通使用：
   * 姓名、身份、外貌、性格、关系与战斗定位确定后，后续章节不要随意改写。
   * 界面只读取 name / color / portrait 等显示字段，profile 不影响运行。
   */
  SF.Characters = {
    narrator: { name: '', color: '#d8dfec', narration: true },
    layne: {
      name: '莱恩',
      color: '#f4c77d',
      portrait: 'layne',
      role: '主角',
      profile: {
        age: 19,
        height: '未指定',
        identity: '洛恩镇巴顿铁匠铺的学徒，普通居民出身',
        appearance: '棕色短发；朴素、耐用的初期旅行衣装；旧练习剑。形象自然可靠，不做成过度华丽的英雄。',
        personality: ['善良', '可靠', '偶尔开玩笑', '有时逞强', '不擅长表达担忧'],
        growth: '从没有实战经验的镇上青年，逐渐成为能够承担责任的冒险者。',
        combatRole: '近战、稳定输出、剑技与防御，逐步承担团队战斗责任。',
        relations: {
          lutia: '同行者，也是唯一核心恋爱线的对象。第一章结束时尚未确认关系。',
          barton: '铁匠师傅，像家人一样的长辈。'
        },
        chapterRole: '第一章主角。从清晨送灯、接下危险差事，到第一次真正拔剑，最后决定与露缇娅同行。',
        future: '第二章起继续作为第一视角主角。不得加入天选血统、隐藏身世或特殊能力。'
      }
    },
    lutia: {
      name: '露缇娅',
      color: '#bfe0ff',
      portrait: 'lutia',
      role: '塞莱斯的学徒 / 星轨调查员',
      profile: {
        age: 19,
        height: '约 150cm',
        identity: '星象研究者塞莱斯的学徒，同时调查星轨与古代魔法。',
        goal: '寻找失踪的导师塞莱斯，追查古代遗迹中的异常魔力。',
        appearance: '成年女性，娇小可爱但不过度幼态化；银白色短发，发梢带淡蓝色；蓝紫色眼睛；适合旅行和冒险的奇幻服装；以星纹饰品或魔法罗盘作为个人标志。当前占位美术带有星形发饰与胸针，正式标志由项目方确认。',
        personality: ['活泼', '温柔', '好胜心强', '略带傲娇', '喜欢甜食', '害怕成为他人的负担', '不擅长接受帮助'],
        quirks: ['方向感较差', '不擅长料理，但有时很自信'],
        combatRole: '辅助、控制、魔法干扰；不是全能法师。第一章以星纱屏障协助平民，暂不进入玩家战斗队伍。',
        relations: {
          layne: '互相照顾、逐渐信任的同行者；唯一核心恋爱线，慢热发展。',
          celes: '失踪的导师，星象研究者塞莱斯。'
        },
        chapterRole: '第一章女主角。为追查导师留下的星图来到洛恩镇，在星火祭当夜与莱恩一起进入雾语森林。',
        future: '第二章起长期同行。必须保留自己的目标、过去、行动和选择，不做被动的奖励角色。'
      }
    },
    celes: {
      name: '塞莱斯',
      color: '#ccd0db',
      role: '星象研究者',
      profile: {
        identity: '星象研究者，露缇娅的导师，星轨院成员',
        appearance: '灰发，衣着随意，常把星图拿反；已失踪三个月。',
        personality: ['专注', '健忘', '不善照顾自己', '会认真对待学生'],
        relations: { lutia: '师徒。露缇娅正在寻找他。' },
        chapterRole: '本章不直接出场；他留下的两封信和“洛恩的雾”把露缇娅带到此地，也指向北方的塔。',
        future: '后续主线的关键人物。是否仍在世、他发现了什么，应由第二章之后的剧情统一展开，本轮不作结论。'
      }
    },
    barton: {
      name: '巴顿',
      color: '#e5a15e',
      portrait: 'barton',
      role: '铁匠',
      profile: {
        identity: '洛恩镇铁匠，莱恩的师傅',
        appearance: '中年男性，灰发与短须，皮围裙，手上有铁屑和炭灰。',
        personality: ['粗声粗气', '嘴上严厉', '实际细心护短'],
        relations: { layne: '师徒，近似家人。' },
        chapterRole: '给莱恩安排送灯工作，提醒林子异常；离别时给莱恩准备路上吃的。',
        future: '建议作为洛恩镇的固定回归角色；后续可承接归乡、装备维修或家书线，但不要强行跟随队伍。'
      }
    },
    mira: {
      name: '米拉',
      color: '#a8d7ab',
      portrait: 'mira',
      role: '药草师',
      profile: {
        identity: '青叶药草铺的药草师',
        appearance: '深色盘发，浅色围裙或外衣，动作利落。',
        personality: ['嘴利心细', '关心邻里', '做事可靠'],
        relations: { layne: '熟悉的邻家姐姐般的长辈。' },
        chapterRole: '让莱恩帮忙搬宁神草，送药草、清露和驱雾香囊，并提到银发姑娘来打听去雾语森林的路和一位灰发男人。',
        future: '可选回归；适合作为物资、草药知识和洛恩镇消息的支援角色。'
      }
    },
    tom: {
      name: '托姆',
      color: '#f3b89a',
      portrait: 'tom',
      role: '镇上的孩子',
      profile: {
        identity: '洛恩镇的孩子，星火祭帮忙挂灯',
        appearance: '棕色乱发，个子小，常带笑。',
        personality: ['顽皮', '热心', '容易闯祸但不坏心眼'],
        relations: { layne: '把莱恩当作可靠的哥哥。' },
        chapterRole: '在广场挂星灯，是莱恩日常守护的镇上一员。',
        future: '可选回归。若时间跨度不大，应仍是孩子；不要突然变成主要战斗角色。'
      }
    },
    hank: {
      name: '汉克',
      color: '#b8a9d8',
      portrait: 'hank',
      role: '镇口巡守',
      profile: {
        identity: '洛恩镇镇口巡守',
        appearance: '深蓝色巡守外衣，胸前星徽，神情严肃。',
        personality: ['认真', '负责', '在紧急时能稳住人群'],
        relations: { layne: '同镇长辈与熟人。' },
        chapterRole: '在星火祭当夜组织疏散、守住镇口，并拦住想冲进林子的老乔。',
        future: '可选回归；适合承担洛恩镇防线、消息和归乡节点。'
      }
    },
    joe: {
      name: '老乔',
      color: '#cdb28c',
      portrait: 'joe',
      role: '烧炭人',
      profile: {
        identity: '雾语森林边缘的烧炭人',
        appearance: '年迈，腿脚有旧伤，衣着朴素，手上有炭灰。',
        personality: ['顾家', '憨直', '遇险时容易着急'],
        relations: {
          grace: '妻子。',
          sprout: '孙女。'
        },
        chapterRole: '与家人在炭窑遇险，是莱恩和露缇娅进森林救援的直接理由。',
        future: '可选回归；可成为洛恩镇感恩线或炭窑线索，不建议临时改身份。'
      }
    },
    grace: {
      name: '桂姨',
      color: '#e5b8a4',
      portrait: 'grace',
      role: '老乔的妻子',
      profile: {
        identity: '老乔的妻子，小芽的祖母',
        appearance: '生活磨砺过的中年女性，围着旧围裙，手上有炭灰。',
        personality: ['护家', '警惕', '遇险时仍能提醒别人'],
        relations: {
          joe: '丈夫。',
          sprout: '孙女。'
        },
        chapterRole: '在炭窑中提醒莱恩不要进来，与露缇娅的屏障一起撑过狼群来袭。',
        future: '可选回归；通常作为家庭线的一环出现。'
      }
    },
    sprout: {
      name: '小芽',
      color: '#ffc7d8',
      portrait: 'sprout',
      role: '老乔的孙女',
      profile: {
        identity: '老乔与桂姨的孙女',
        appearance: '岁数很小，个头顶多到莱恩腰边，手里会拿着草叶编的小东西。',
        personality: ['怕生', '手脚快', '会把喜欢藏在小礼物里'],
        relations: {
          joe: '祖父。',
          grace: '祖母。'
        },
        chapterRole: '获救后把草叶编的小星星塞给莱恩，是第一章结尾的温柔落点之一。',
        future: '可选回归；若时间跳跃较大，可写成长大后的她，但需在后续章节统一说明。'
      }
    }
  };
})();
