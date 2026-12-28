(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  /*
   * 立绘站位助手。
   * 引擎同样接受 { id, pos, expr } 这种纯对象，方便以后用工具生成剧情数据。
   * pos 支持 left / center / right / center-left / center-right / far-left / far-right。
   */
  function L(expr, pos) {
    return { id: 'layne', expr: expr || 'normal', pos: pos || 'left' };
  }
  function U(expr, pos) {
    return { id: 'lutia', expr: expr || 'normal', pos: pos || 'right' };
  }
  function B(expr, pos) {
    return { id: 'barton', expr: expr || 'normal', pos: pos || 'right' };
  }
  function M(expr, pos) {
    return { id: 'mira', expr: expr || 'normal', pos: pos || 'right' };
  }
  function T(expr, pos) {
    return { id: 'tom', expr: expr || 'smile', pos: pos || 'right' };
  }
  function H(expr, pos) {
    return { id: 'hank', expr: expr || 'normal', pos: pos || 'right' };
  }

  const chapter = {
    id: 'ch1',
    number: 1,
    title: '相遇与启程',
    startNode: 'ch1_card',
    endingNode: 'ch1_end',
    contentVersion: 2,

    /*
     * 场景只声明：显示名称、背景资源 id、预留的音频 id，
     * 以及可选的场景切换规则。背景图片由 assets/manifest.js 管理。
     *
     * transition:
     *   type      fade / mist / flash（节点上的 transition 可覆盖类型）
     *   showName  切换到重要地点时展示地点名，约 1 秒
     * 未设置时默认普通淡入淡出；同一场景内不自动触发转场。
     */
    scenes: {
      title: { name: '星夜', bg: 'title', bgm: 'theme' },
      town_dawn: { name: '洛恩镇', bg: 'town_dawn', bgm: 'town_day' },
      smithy: { name: '巴顿铁匠铺', bg: 'smithy', bgm: 'town_day' },
      apothecary: { name: '青叶药草铺', bg: 'apothecary', bgm: 'town_day' },
      town_square: { name: '钟楼广场', bg: 'town_square', bgm: 'town_day' },
      town_gate: { name: '洛恩镇口', bg: 'town_gate', bgm: 'forest_edge' },
      forest_path: {
        name: '雾语森林',
        bg: 'forest_path',
        bgm: 'forest',
        transition: { type: 'mist', showName: true }
      },
      forest_camp: { name: '炭窑小屋', bg: 'forest_camp', bgm: 'camp' },
      forest_ruins: {
        name: '星纹遗迹',
        bg: 'forest_ruins',
        bgm: 'ruins',
        transition: { type: 'mist', showName: true }
      },
      town_dusk: {
        name: '洛恩镇·星火夜',
        bg: 'town_dusk',
        bgm: 'town_night',
        transition: { type: 'fade', showName: true }
      },
      dawn_road: {
        name: '镇外长路',
        bg: 'dawn_road',
        bgm: 'dawn',
        transition: { type: 'fade', showName: true }
      }
    },

    nodes: {
      /* ============================ 开篇 ============================ */
      ch1_card: {
        kind: 'card',
        scene: 'title',
        eyebrow: '第一章',
        title: '相遇与启程',
        subtitle: '星火落在肩上，路从脚下开始。',
        next: 'ch1_001',
        transition: 'fade'
      },

      ch1_001: {
        scene: 'town_dawn',
        cast: [L('smile')],
        lines: [
          { text: '洛恩镇的清晨，来得比别处都早一些。' },
          { text: '太阳还没翻过东边的山，铁匠铺的烟囱已经先醒了。' },
          { who: 'layne', text: '“巴顿大叔——！你再敲下去，全镇的鸡都要提前打鸣了。”' },
          { text: '回答他的，是铁锤落在砧板上的最后一声脆响。' },
          { who: 'layne', expr: 'normal', text: '我叫莱恩，十九岁，在洛恩镇长大。前十九年的人生，基本可以用一句话概括：帮巴顿大叔打铁，帮镇上的大家跑腿。' },
          { who: 'layne', text: '至于更大的世界……大概就是镇口以外，那片常年起雾的森林。' },
          { text: '今天是一年一度的星火祭。镇上的每一盏灯，都要在天黑之前亮起来。' },
          { who: 'layne', expr: 'smile', text: '“得先把最后一盏星灯挂好。今年可不能再让托姆把灯线扯断了。”' }
        ],
        next: 'ch1_002'
      },

      ch1_002: {
        scene: 'smithy',
        cast: [L(), B()],
        lines: [
          { text: '铁匠铺里，炉火把整面墙照成了橘色。巴顿大叔背对着门，正把一块烧红的铁按进水里。' },
          { who: 'barton', text: '“醒了？正好。把门口那筐灯钩搬到车上，等会儿送到广场去。”' },
          { who: 'layne', text: '“我还以为星火祭能歇半天。”' },
          { who: 'barton', text: '“歇半天？你想得倒美。药草铺的米拉订了新灯罩，你先送过去。再去广场看看托姆，那小子爬高上低，别把灯架拆了。”' },
          { who: 'layne', text: '“镇口呢？老乔昨天说雾灯不亮了。”' },
          { who: 'barton', text: '“顺手也去一趟。天黑之前，镇上每一盏灯都得亮。”' },
          { text: '巴顿把锤子往腰间一别，目光落在莱恩背后那把旧剑上，忽然皱起眉。' },
          { who: 'barton', text: '“还有，林子那边这几天不对劲。送完东西就回来，别往深处跑。”' },
          { who: 'layne', text: '“我像会往危险地方钻的人吗？”' },
          { who: 'barton', text: '“像。你小时候为了捡一只风筝，差点从钟楼上翻下去。”' },
          { who: 'layne', text: '“……”' },
          { who: 'barton', text: '“所以我记得清楚。”' },
          { text: '炉膛里的火哔剥一声。窗外，洛恩镇正在醒来。' }
        ],
        next: 'ch1_choice_festival'
      },

      ch1_choice_festival: {
        kind: 'choice',
        scene: 'smithy',
        cast: [L(), B()],
        prompt: '巴顿把锤子往肩上一搭，等着你回话。今天可是星火祭。',
        options: [
          {
            text: '“当然要去看灯。听说今年广场上会挂满星灯。”',
            next: 'ch1_festival_a'
          },
          {
            text: '“要是能顺着灯，一直走到镇外就好了。”',
            next: 'ch1_festival_b'
          },
          {
            text: '“先把活干完。灯又不会跑。”',
            next: 'ch1_festival_c'
          }
        ]
      },

      ch1_festival_a: {
        scene: 'smithy',
        cast: [L('smile'), B()],
        lines: [
          { text: '巴顿看了你一会儿，粗声笑了起来。' },
          { who: 'barton', text: '“这才像十九岁的人。”' },
          { who: 'barton', text: '“行，早点干完活。天黑以后，广场的位置我给你留着。”' },
          { who: 'layne', text: '“你可别又让我站灯架底下扶梯子。”' },
          { who: 'barton', text: '“那得看托姆今年长没长记性。”' }
        ],
        next: 'ch1_gear'
      },

      ch1_festival_b: {
        scene: 'smithy',
        cast: [L(), B()],
        lines: [
          { who: 'barton', text: '“镇外可没有灯。”' },
          { who: 'layne', text: '“我知道。”' },
          { who: 'barton', text: '“走出去，就得自己点。”' },
          { text: '他把烧红的铁翻了个面，火星溅到炉沿上。' },
          { who: 'barton', text: '“先把今天的活干好。路这东西，得一步一步走。”' },
          { who: 'layne', expr: 'smile', text: '“……嗯。”' }
        ],
        next: 'ch1_gear'
      },

      ch1_festival_c: {
        scene: 'smithy',
        cast: [L('serious'), B()],
        lines: [
          { who: 'barton', text: '“灯不会跑，人可说不准。”' },
          { who: 'layne', text: '“我这是靠谱。”' },
          { who: 'barton', text: '“是。靠谱得像块铁。”' },
          { text: '他哼了一声，把锤子重新提起来。' },
          { who: 'barton', text: '“就是有时候太沉了。”' },
          { who: 'layne', expr: 'smile', text: '“沉点好。沉点稳。”' }
        ],
        next: 'ch1_gear'
      },

      ch1_gear: {
        scene: 'smithy',
        cast: [L('normal'), B()],
        lines: [
          { who: 'barton', text: '“行了，别贫了。过来。”' },
          { text: '他从柜台底下拎出两样东西，往砧板上一放。一柄短剑，一件叠得整齐的皮甲。' },
          { who: 'barton', text: '“拿着。”' },
          { who: 'layne', text: '“这是……？”' },
          { who: 'barton', text: '“剑是上个月打好的。你天天拿那把练习剑切钉子，真遇上事可不行。皮甲本来给巡林队做的，多了一套。”' },
          { who: 'layne', expr: 'serious', text: '“给我？”' },
          { who: 'barton', text: '“你今晚要去镇口。穿围裙像什么话。”' },
          { who: 'layne', expr: 'smile', text: '“……谢谢大叔。”' },
          { who: 'barton', text: '“少谢。剑是拿来护人的，不是拿来逞能的。真遇上了，先想怎么回来。”' },
          { text: '莱恩把短剑系在腰间。刃口映着炉火，像一道还没有出发的星光。' }
        ],
        onExit: {
          items: { tempered_sword: 1, traveler_coat: 1 }
        },
        next: 'ch1_town_intro'
      },

      ch1_town_intro: {
        scene: 'town_dawn',
        cast: [L()],
        lines: [
          { text: '洛恩镇不大。从东头的铁匠铺走到西头的镇口，只要一盏茶的时间。' },
          { text: '可今天这条走了十九年的路，看上去比平时热闹许多。屋檐下挂起了薄薄的星灯，卖麦饼的摊子冒着白汽。' },
          { who: 'layne', text: '“星灯、草药、蜂蜜麦饼……今年也一样啊。”' },
          { text: '街角的风里带着一点凉意，像从很远的地方吹来的。' },
          { text: '先把三件事办完吧：青叶药草铺、钟楼广场，还有镇口。' }
        ],
        next: 'ch1_town_hub'
      },

      /* ============================ 探索洛恩镇 ============================ */
      ch1_town_hub: {
        kind: 'explore',
        scene: 'town_dawn',
        cast: [],
        title: '星火祭前的洛恩镇',
        subtitle: '在钟声响起之前，把三件事办完。',
        description: '洛恩镇的街道不算宽，却装得下一整年的热闹。先去哪里，由你决定。',
        hotspots: [
          {
            id: 'apothecary',
            label: '青叶药草铺',
            icon: 'herb',
            description: '把新灯罩送给米拉，顺便看看她有没有需要帮忙的。',
            doneFlag: 'ch1_visited_apothecary',
            next: 'ch1_apo_1'
          },
          {
            id: 'square',
            label: '钟楼广场',
            icon: 'star',
            description: '看看星灯挂得怎么样，托姆多半又在惹麻烦。',
            doneFlag: 'ch1_visited_square',
            next: 'ch1_square_1'
          },
          {
            id: 'gate',
            label: '镇口',
            icon: 'gate',
            description: '检查那盏雾灯，顺便听听林子的动静。',
            doneFlag: 'ch1_visited_gate',
            next: 'ch1_gate_1'
          }
        ],
        completion: {
          all: [
            { flag: 'ch1_visited_apothecary' },
            { flag: 'ch1_visited_square' },
            { flag: 'ch1_visited_gate' }
          ]
        },
        completeText: '三件事都办完了。钟楼那边，传来一阵钟声。',
        next: 'ch1_lutia_1'
      },

      ch1_apo_1: {
        scene: 'apothecary',
        cast: [L(), M()],
        lines: [
          { text: '青叶药草铺里，晒干的草药味混着一点蜂蜜的甜。米拉正踮着脚，把一罐新熬的糖浆放上高柜。' },
          { who: 'layne', text: '“米拉姐，巴顿大叔让我把新灯罩送过来。”' },
          { who: 'mira', text: '“放柜台上就行。你来得正好，帮我把门口那筐宁神草搬进来，风一吹叶子都卷了。”' },
          { text: '莱恩把灯罩放好，挽起袖子搬草筐。米拉接过灯罩，对着光看了看。' },
          { who: 'mira', text: '“手艺不错。巴顿大叔的灯罩，比镇公所发的强多了。”' },
          { who: 'layne', expr: 'smile', text: '“他听见这话，能高兴一整天。”' },
          { who: 'mira', text: '“那就别告诉他是我说的。他能高兴一整天，也能念叨一整天。”' },
          { text: '药铺的墙上挂着一张手绘的草药图。角落里，几枝宁神草已经空了。' },
          { who: 'layne', text: '“最近睡不好的人很多吗？”' },
          { who: 'mira', text: '“从雾变浓那天起，来买宁神草的人就没断过。夜里林子总有动静，谁睡得踏实？”' },
          { who: 'mira', text: '“对了，前几天还有个银白头发的姑娘来买过宁神草。她问去雾语森林的路，还打听一个灰头发的男人。”' },
          { who: 'layne', expr: 'normal', text: '“灰头发？”' },
          { who: 'mira', text: '“嗯。她说那人总把星图拿反。”' },
          { who: 'layne', text: '“……听起来不太靠谱。”' },
          { who: 'mira', text: '“可那姑娘看起来，不像会随便开玩笑的人。”' },
          { text: '米拉从柜台下面取出几包药草和一小瓶清露，又翻出一只系着银铃的香囊。' },
          { who: 'mira', text: '“药草和清露你拿着。这个香囊是驱雾用的，你总往镇口跑，带上能醒神。”' },
          { who: 'layne', text: '“这怎么好意思。”' },
          { who: 'mira', text: '“别不好意思。真在林子里遇见什么，记得先往回跑。”' },
          { text: '莱恩道了谢。淡淡的草木香盖过了街上的尘土味，像有人把一小片清晨放进了口袋。' }
        ],
        onExit: {
          flags: { ch1_visited_apothecary: true },
          items: { herb: 2, clear_water: 1, mist_charm: 1 }
        },
        next: 'ch1_town_hub'
      },

      ch1_square_1: {
        scene: 'town_square',
        cast: [L(), T('smile')],
        lines: [
          { text: '钟楼广场上，几架新扎的灯架已经立了起来。彩色的布旗在风里轻轻翻动，像一群还没睡醒的鸟。' },
          { who: 'layne', text: '“托姆？你把梯子放哪儿了？”' },
          { who: 'tom', text: '“莱恩哥！我在这儿！”' },
          { text: '一个小男孩正挂在灯架半腰，怀里抱着一盏比他脑袋还大的星灯。灯线绕了他三圈。' },
          { who: 'layne', expr: 'serious', text: '“……你先别动，我上来接你。”' },
          { who: 'tom', text: '“我没动！是灯在动！”' },
          { text: '莱恩踩着梯子上去，把灯线和托姆一起解了下来。小男孩落地之后，脸还红着。' },
          { who: 'tom', text: '“我本来能自己下来的。”' },
          { who: 'layne', expr: 'smile', text: '“嗯。就是得等你长大以后。”' },
          { who: 'tom', text: '“……莱恩哥，星火祭的灯，真的能把走丢的人带回家吗？”' },
          { text: '广场上的灯一盏接一盏挂起来。阳光落在薄薄的灯纸上，像一场还没点亮的黄昏。' },
          { who: 'layne', expr: 'normal', text: '“谁跟你说的？”' },
          { who: 'tom', text: '“玛莎婆婆。她说很久以前，天上掉下来一粒星火，照亮了第一批在雾里迷路的人。后来大家每年都点灯，怕有人回来的时候找不到路。”' },
          { who: 'layne', text: '“……那今年就多挂一盏。”' },
          { who: 'tom', text: '“给谁？”' },
          { who: 'layne', text: '“给所有还没回家的人。”' },
          { text: '托姆想了想，从口袋里摸出一块还带着体温的蜂蜜麦饼，掰了一半塞给他。' },
          { who: 'tom', text: '“给你。帮我挂灯，肯定费力气。”' },
          { who: 'layne', text: '“你留着吃吧。”' },
          { who: 'tom', text: '“我还有！这是我自己藏的！”' },
          { text: '麦饼很甜。远处，钟楼上的铜钟被风撞出一声闷响。' }
        ],
        onExit: {
          flags: { ch1_visited_square: true },
          items: { honey_cake: 1 }
        },
        next: 'ch1_town_hub'
      },

      ch1_gate_1: {
        scene: 'town_gate',
        cast: [L(), H()],
        lines: [
          { text: '镇口的风比街上凉。木栅栏外，通往雾语森林的路被灰白的雾遮去了一半。' },
          { who: 'hank', text: '“莱恩。来修雾灯？”' },
          { who: 'layne', text: '“巴顿大叔让我来看看。老乔说灯不亮了。”' },
          { who: 'joe', text: '“不是灯的事。是雾。”' },
          { text: '老乔站在栅栏边，粗糙的手里攥着一顶旧草帽。他望着林子的方向，像在数什么。' },
          { who: 'joe', text: '“我婆娘和小芽今天一早就去林边的炭窑取炭。说好晌午回来，可雾忽然浓了，到现在还没见人。”' },
          { who: 'joe', text: '“隔壁的人说，看见林子里有双眼睛，亮得跟星灯似的。可那是头狼。”' },
          { who: 'layne', expr: 'serious', text: '“狼？这季节狼不该下山。”' },
          { who: 'hank', text: '“不光下山。老乔家丢了三只羊，栅栏上还留着爪子印。”' },
          { text: '莱恩蹲下去看。木栅栏根部，一道深深的抓痕嵌进木头，边缘却泛着一层淡淡的青蓝色。像有什么东西，把雾一起抓进了木头里。' },
          { who: 'layne', text: '“这颜色……不像普通的狼。”' },
          { who: 'joe', text: '“我也没见过那样的东西。它站在雾里，怎么看都看不真切。”' },
          { who: 'hank', text: '“今晚星火祭，镇上人多。我已经让人把北边的小路封了。你回去也跟巴顿说一声，天黑以后别让镇上的年轻人往林子跑。”' },
          { who: 'layne', text: '“老乔的家里人怎么办？”' },
          { who: 'joe', text: '“我正要去接。可汉克说，一个人去太危险。”' },
          { who: 'hank', text: '“我已经让人去叫人了。天黑前就出发，一定把她们带回来。”' },
          { who: 'layne', expr: 'serious', text: '“我也去。”' },
          { who: 'hank', text: '“先把灯修好。天黑前到镇口集合，算你一个。”' },
          { text: '雾气贴着地面漫过来。莱恩下意识地摸了摸腰间的剑。' },
          { who: 'hank', text: '“行了，别站着了。灯修好就回去准备。”' },
          { who: 'layne', expr: 'normal', text: '“好。你们也当心。”' }
        ],
        onExit: {
          flags: { ch1_visited_gate: true }
        },
        next: 'ch1_town_hub'
      },

      /* ============================ 相遇 ============================ */
      ch1_lutia_1: {
        scene: 'town_square',
        cast: [L('normal'), U('normal')],
        onEnter: { flags: { ch1_met_lutia: true } },
        transition: 'fade',
        lines: [
          { text: '回到广场时，太阳已经偏西。最后几盏星灯挂上灯架，余晖把钟楼的影子拉得很长。' },
          { text: '灯架下站着一个陌生的姑娘。银白色的短发在晚风里动了动，像落了一层薄薄的月光。她背着一只旧皮包，手里展开一卷泛黄的图。' },
          { text: '图上缺了一角，边缘画着细密的星轨。她低头看图，又抬头看钟楼。看了三次之后，终于发现有人在看她。' },
          { who: 'lutia', expr: 'normal', text: '“……你盯着我看了半分钟。”' },
          { who: 'layne', text: '“啊，抱歉。我只是觉得，你手里那张图，和钟楼上的星纹有点像。”' },
          { who: 'lutia', expr: 'surprised', text: '“你认识星纹？”' },
          { who: 'layne', text: '“不认识。不过那个图案，我从小看到大。”' },
          { text: '她眼睛亮了一下，把图转过来，指着钟楼底座上一圈风化的刻痕。' },
          { who: 'lutia', expr: 'serious', text: '“这里刻的是一组旧星轨。不是装饰，是记录。洛恩镇建镇以前，这片地方就有观星的人了。”' },
          { who: 'layne', text: '“观星？我们这儿的人，只会在星火祭看灯。”' },
          { who: 'lutia', expr: 'smile', text: '“那你们至少还记得抬头。”' },
          { text: '她收起图，动作干脆利落。银白发尾扫过肩头，露出耳后一枚小小的星形发夹。' },
          { who: 'lutia', expr: 'normal', text: '“我叫露缇娅。塞莱斯的学徒，也做星轨调查。你呢？”' },
          { who: 'layne', text: '“莱恩。镇上的学徒。兼跑腿。”' },
          { who: 'lutia', text: '“兼向导吗？”' },
          { who: 'layne', text: '“那得看你要去哪儿。”' },
          { who: 'lutia', text: '“雾语森林。我要找一个人。”' },
          { text: '她顿了顿，指尖在皮包带上轻轻敲了两下。' },
          { who: 'lutia', expr: 'serious', text: '“塞莱斯。我的老师。灰头发，个子很高，总把星图拿反。他三个月前失踪了。”' },
          { who: 'layne', text: '“……米拉姐说的那个银白头发的姑娘，就是你吧。”' },
          { who: 'lutia', expr: 'surprised', text: '“你去过药草铺？等等——她是不是把我买宁神草的事也说了？”' },
          { who: 'layne', text: '“还说你看起来不像会随便开玩笑的人。”' },
          { who: 'lutia', expr: 'pout', text: '“那她一定是在夸我。”' },
          { text: '她轻咳一声，重新摆出公事公办的表情。' },
          { who: 'lutia', expr: 'normal', text: '“说正事。老师最后一封信里只有一句话：‘星图缺的那一角，在洛恩的雾里。’”' },
          { who: 'layne', text: '“所以你就带着一张缺了角的图来了？”' },
          { who: 'lutia', text: '“是带着一条线索来了。”' },
          { text: '她望了一眼镇口。暮色里，雾正从林子边沿一寸一寸地漫出来。' },
          { who: 'lutia', expr: 'serious', text: '“最近的雾里有不正常的魔力潮汐。不是天气，是有什么东西在漏。”' }
        ],
        next: 'ch1_choice_meet'
      },

      ch1_choice_meet: {
        kind: 'choice',
        scene: 'town_square',
        cast: [L('normal'), U('normal')],
        prompt: '露缇娅把星图收回包里，抬眼看着你。',
        options: [
          {
            text: '“镇口的汉克大叔熟悉林子。我带你去找他。”',
            hint: '可靠的人，做可靠的事。',
            next: 'ch1_meet_guide',
            effects: { affinity: { lutia: 1 }, flags: { ch1_meet_guide: true } }
          },
          {
            text: '“你一个人进林子？那里最近不太平。”',
            hint: '担心可以，但别小看她。',
            next: 'ch1_meet_concern',
            effects: { flags: { ch1_meet_concern: true } }
          },
          {
            text: '“你说的异常魔力，和镇外那阵怪雾有关？”',
            hint: '把看到的异常说清楚。',
            next: 'ch1_meet_curious',
            effects: { affinity: { lutia: 1 }, flags: { ch1_meet_curious: true } }
          }
        ]
      },

      ch1_meet_guide: {
        scene: 'town_square',
        cast: [L('normal'), U('normal')],
        lines: [
          { who: 'lutia', expr: 'smile', text: '“好。有个本地人带路，能省不少时间。”' },
          { who: 'layne', text: '“不过汉克大叔最近心情不太好。你先想好怎么跟他说。”' },
          { who: 'lutia', expr: 'normal', text: '“这你放心。我向来擅长说服别人。”' },
          { text: '她刚迈出一步，又停下来，回头看了莱恩一眼。' },
          { who: 'lutia', text: '“刚才在灯架下，你帮那个小孩解灯线的时候，手法很稳。”' },
          { who: 'layne', text: '“只是熟了。”' },
          { who: 'lutia', expr: 'smile', text: '“熟能生巧。至少说明你不是只会看热闹的人。”' }
        ],
        next: 'ch1_alarm'
      },

      ch1_meet_concern: {
        scene: 'town_square',
        cast: [L('normal'), U('normal')],
        lines: [
          { who: 'lutia', expr: 'serious', text: '“不太平，所以我更要去。”' },
          { who: 'layne', text: '“我不是那个意思。”' },
          { who: 'lutia', text: '“我知道。但老师可能就在那片雾里。换作是你，你会等吗？”' },
          { text: '她抿了抿嘴，语气放缓了些。' },
          { who: 'lutia', expr: 'normal', text: '“……谢谢提醒。不过我带了星图，也带了能保护自己的东西。实在不行，我会撤。”' },
          { who: 'layne', text: '“真的？”' },
          { who: 'lutia', expr: 'smile', text: '“大概。”' }
        ],
        next: 'ch1_alarm'
      },

      ch1_meet_curious: {
        scene: 'town_square',
        cast: [L('normal'), U('normal')],
        lines: [
          { who: 'lutia', expr: 'surprised', text: '“你感觉到了？”' },
          { who: 'layne', text: '“镇口栅栏上有道抓痕，颜色像雾，又像星星烧过之后的灰。”' },
          { text: '露缇娅盯着他看了两秒，忽然笑了。' },
          { who: 'lutia', expr: 'smile', text: '“有意思。你的眼睛比你的自我介绍能干多了。”' },
          { who: 'layne', text: '“……这算夸我吗？”' },
          { who: 'lutia', expr: 'normal', text: '“算。至少我现在确定，你不是来跟我搭话的闲人。”' }
        ],
        next: 'ch1_alarm'
      },

      /* ============================ 异常爆发 ============================ */
      ch1_alarm: {
        scene: 'town_square',
        cast: [L('serious'), U('serious')],
        transition: 'flash',
        lines: [
          { text: '远处忽然传来一阵急促的钟声。不是风撞的，是有人在拼命敲。' },
          { who: 'hank', text: '“莱恩——！林子里有东西下来了！钟是我让人敲的！”' },
          { text: '汉克大叔从街口冲进广场，额头上全是汗。几个镇民跟在他身后，脸色发白。' },
          { who: 'hank', text: '“雾里有狼，不止一头！它们堵在林子边，还没进镇子！”' },
          { who: 'hank', text: '“老乔的婆娘和小芽今天一早去炭窑取炭了，说好晌午回来，到现在还没见人！”' },
          { who: 'layne', text: '“不是说好天黑前出发吗？”' },
          { who: 'hank', text: '“来不及了。林子里起了怪声，那几头东西把路堵住了。”' },
          { who: 'lutia', text: '“果然是魔力潮汐。已经影响到活物了。”' },
          { text: '露缇娅把星图往灯架上一按。图上的残星一根接一根亮起来，像有人在纸上点起了细小的火。' },
          { who: 'layne', text: '“你在干什么？”' },
          { who: 'lutia', text: '“定个方向。魔力是从林子深处过来的。那些狼只是被冲出来的小东西。”' },
          { text: '雾从街口涌进来，广场上的星灯一盏盏摇晃起来。人群里传来孩子的哭声。' },
          { who: 'lutia', expr: 'serious', text: '“广场不能再站人了。先把人往钟楼那边撤。”' },
          { who: 'hank', text: '“我去带人往钟楼撤！”' },
          { who: 'layne', expr: 'serious', text: '“我去接人。”' },
          { text: '话出口的时候，莱恩自己都愣了一下。可他的手已经按在了剑柄上。' },
          { who: 'lutia', expr: 'normal', text: '“你认得路？”' },
          { who: 'layne', text: '“闭着眼都认得。”' },
          { who: 'lutia', expr: 'smile', text: '“那就别闭着眼。”' },
          { text: '她把星图卷好，往背上一收，又指了指通向镇口的方向。' },
          { who: 'lutia', expr: 'normal', text: '“我跟你一起去。那两个人在林子里多待一刻，就多一分危险。”' },
          { who: 'layne', text: '“你不是要找老师吗？”' },
          { who: 'lutia', expr: 'serious', text: '“老师不会希望我拿别人的命去换他的线索。”' },
          { text: '她说得很快，像是不想让人听见那一点点的停顿。' },
          { who: 'layne', text: '“走。镇口有条近路。”' }
        ],
        next: 'ch1_gate_run'
      },

      ch1_gate_run: {
        scene: 'town_gate',
        cast: [L('serious'), U('serious')],
        lines: [
          { text: '镇口已经乱成一片。汉克大叔指挥着几个年轻人抬木栅栏，老乔一瘸一拐地站在旁边。' },
          { who: 'joe', text: '“让我去！我婆娘和孩子还在里头！”' },
          { who: 'hank', text: '“你这条腿现在去，是给狼送菜！”' },
          { who: 'lutia', text: '“两位，让一让。”' },
          { text: '露缇娅走到栅栏前，从袖口里抽出一小段银线。她指尖一绕，银线亮起来，在镇口编成一张半透明的星网。' },
          { who: 'lutia', text: '“这张网能挡一阵子。足够拖到我们把里面的人带回来。”' },
          { who: 'hank', text: '“姑娘，你……”' },
          { who: 'lutia', expr: 'normal', text: '“露缇娅。星轨调查员。回来再跟您解释。”' },
          { text: '她转头看向莱恩。暮色正在她身后合拢，银白的发梢被灯光镶了一道边。' },
          { who: 'lutia', text: '“带路。”' },
          { who: 'layne', text: '“跟紧。”' },
          { text: '两人一前一后冲进了雾里。' }
        ],
        next: 'ch1_forest_path'
      },

      ch1_forest_path: {
        scene: 'forest_path',
        cast: [L('serious'), U('serious')],
        transition: 'mist',
        lines: [
          { text: '雾语森林里，光被雾切成一条一条的。脚下的落叶软得听不见脚步声。' },
          { who: 'lutia', text: '“雾里的魔力比镇上浓三倍。这里离泄漏点很近。”' },
          { text: '露缇娅抬手指向左边的岔路。' },
          { who: 'lutia', expr: 'smile', text: '“走这边。雾的流向变了，炭窑应该就在前面。”' },
          { who: 'layne', text: '“左边是旧炭坑，早就走不通了。”' },
          { text: '她的手指停在半空，又若无其事地收了回来。' },
          { who: 'lutia', expr: 'normal', text: '“……带路。”' },
          { who: 'layne', text: '“炭窑在另一边。转过那棵歪脖子树就是。”' },
          { who: 'lutia', expr: 'smile', text: '“你连树都起名字？”' },
          { who: 'layne', text: '“它本来脖子就歪。”' },
          { text: '一棵巨大的老树斜生在路旁，树皮上留着旧炭熏过的黑痕。树后，一间低矮的炭窑小屋露出半个屋檐。' },
          { text: '屋里传来一声压抑的咳嗽。' },
          { who: 'layne', text: '“桂姨？小芽？”' },
          { who: 'grace', text: '“别进来！外面……外面有东西！”' },
          { text: '话音没落，雾里传来一阵低低的呜咽。一双青蓝色的眼睛在雾中亮起，慢慢逼近小屋。' },
          { who: 'lutia', expr: 'serious', text: '“是迷雾狼。被魔力潮汐冲昏了头的家伙。”' },
          { text: '露缇娅抬起手，指尖的银线再次亮起，一圈圈的星纹在小屋外铺开。' },
          { who: 'lutia', text: '“我得把这个罩子撑住。里面两个人不能沾到雾。”' },
          { who: 'layne', text: '“那你呢？”' },
          { who: 'lutia', text: '“我没事。只是腾不出手。”' },
          { text: '雾狼伏低身子，喉咙里滚出低吼。它的目光越过露缇娅，落在莱恩身上。' },
          { who: 'lutia', text: '“莱恩。给我十息。”' },
          { who: 'layne', text: '“十息？”' },
          { who: 'lutia', expr: 'serious', text: '“十息之后，我能把雾隔开。那头东西——先交给你。”' },
          { who: 'layne', text: '“……好。”' },
          { who: 'lutia', expr: 'normal', text: '“别死。”' },
          { who: 'layne', expr: 'serious', text: '“你也是。”' }
        ],
        next: 'ch1_battle_wolf'
      },

      /* ============================ 初次战斗 ============================ */
      ch1_battle_wolf: {
        kind: 'battle',
        scene: 'forest_path',
        cast: [],
        enemy: 'fog_wolf',
        victory: 'ch1_after_wolf',
        tutorial: true,
        intro: '雾狼压低身子，扑了过来。',
        battleBg: 'battle_forest',
        transition: 'flash'
      },

      ch1_after_wolf: {
        scene: 'forest_path',
        cast: [L('normal'), U('normal')],
        lines: [
          { text: '最后一剑落下，雾狼发出一声短促的呜咽，化作一团散开的青雾。' },
          { text: '与此同时，小屋外的星纹亮到极点。露缇娅手腕一翻，银线像网一样收拢，把整个炭窑拢进一圈暖光里。' },
          { who: 'lutia', expr: 'serious', text: '“成了。雾暂时进不去。”' },
          { who: 'layne', text: '“你没事吧？”' },
          { who: 'lutia', expr: 'normal', text: '“这句话该我问你。”' },
          { text: '她回过头，看见莱恩手臂上的划痕，又看了看地上还在消散的雾气，眉梢挑了一下。' },
          { who: 'lutia', expr: 'smile', text: '“动作不赖。至少不像只会敲铁的。”' },
          { who: 'layne', text: '“你刚才说十息。这都过去不止十息了。”' },
          { who: 'lutia', expr: 'pout', text: '“……那是因为你还不够快。”' },
          { text: '莱恩把剑收回鞘里，才发现握剑的手还在发抖。他把手往身后藏了藏。' },
          { who: 'layne', expr: 'smile', text: '“没事。刚才握得太紧了。”' },
          { who: 'lutia', expr: 'normal', text: '“手都抖成这样了，还说自己没事。先缓一缓。”' },
          { who: 'grace', text: '“两个孩子，你们……”' },
          { text: '炭窑的门从里面打开。桂姨紧紧搂着一个七八岁的小女孩，站在门口，眼眶通红。' },
          { who: 'sprout', text: '“哥哥，你把大狗狗赶走了吗？”' },
          { who: 'layne', expr: 'smile', text: '“赶走了。它不会再来了。”' },
          { text: '雾狼化作的雾气还没散尽，四周的雾却明显薄了一层。露缇娅盯着那一缕青雾，神色慢慢沉下来。' },
          { who: 'lutia', expr: 'serious', text: '“不对。它不是普通的雾狼。”' },
          { who: 'layne', expr: 'normal', text: '“什么意思？”' },
          { who: 'lutia', text: '“它身上缠着的魔力，和我老师以前描述过的那种异常一模一样。”' },
          { text: '林子深处，又传来几声低低的狼嚎。那些声音没有靠近，慢慢往雾里退远。' },
          { text: '她抬起头，望向森林深处。雾的尽头，有一点微弱的光，隔着树影一明一灭。' },
          { who: 'lutia', text: '“光在那边。”' }
        ],
        next: 'ch1_escort'
      },

      ch1_escort: {
        scene: 'forest_path',
        cast: [L('normal'), U('normal')],
        lines: [
          { text: '汉克带着人赶到时，雾已经退到林子深处。老乔接过桂姨和小芽，连声道谢的话都说不利索。' },
          { who: 'hank', text: '“你们两个，真行啊。”' },
          { who: 'lutia', expr: 'normal', text: '“先带她们回去。林子里的魔力还没散干净，这里不安全。”' },
          { who: 'hank', text: '“那你们呢？”' },
          { who: 'layne', text: '“我们把雾的源头看一眼就回来。”' },
          { who: 'hank', text: '“……别走太深。星火祭的灯，还等着你们回去点。”' },
          { text: '人群举着灯，沿着来路慢慢走远。炭窑旁的小屋空了下来，炉膛里还剩一点暗红的炭火。' },
          { who: 'lutia', expr: 'normal', text: '“……刚才，谢了。”' },
          { text: '她没看莱恩，声音比平时轻了一点。' },
          { who: 'lutia', text: '“我需要一点时间。星图上的反应很乱，我想把刚才那些魔力记下来。”' },
          { who: 'layne', text: '“那就歇一会儿。天还没黑透。”' }
        ],
        next: 'ch1_rest'
      },

      /* ============================ 互相了解 ============================ */
      ch1_rest: {
        scene: 'forest_camp',
        cast: [L('normal'), U('normal')],
        onEnter: { heal: 'full' },
        lines: [
          { text: '他们在炭窑小屋前的石墩上坐下来。屋里的余火还没灭，橘红的光从门缝漏出来，把那点湿冷驱散了一些。' },
          { text: '露缇娅铺开星图，指尖沿着残缺的星轨慢慢移动。她看了很久，久到莱恩以为她已经忘了旁边还有人。' },
          { who: 'lutia', expr: 'normal', text: '“刚才，谢谢。”' },
          { who: 'layne', text: '“你已经谢过了。”' },
          { who: 'lutia', text: '“刚才那次是谢你帮忙。这次是……谢谢你在我说‘给我十息’之后，真的撑了十息。”' },
          { text: '她说完，像是觉得这句话太软，又补了一句。' },
          { who: 'lutia', expr: 'normal', text: '“当然，下次最好快一点。”' },
          { who: 'layne', expr: 'smile', text: '“我尽量。”' },
          { text: '莱恩想起怀里那块蜂蜜麦饼，掏出来掰成两半，把大的一半递了过去。' },
          { who: 'lutia', expr: 'normal', text: '“甜的？”' },
          { who: 'layne', expr: 'smile', text: '“托姆给的。干了一天活，吃点甜的。”' },
          { text: '她接过去咬了一口，停了一下，很快又咬了一口。' },
          { who: 'lutia', expr: 'normal', text: '“……还行。回去以后，替我谢谢托姆。”' },
          { text: '火堆里，一根木柴轻轻爆开。远处有夜鸟掠过树梢，翅膀拍了两下，又安静下来。' },
          { who: 'layne', expr: 'normal', text: '“你在找的老师，是个什么样的人？”' },
          { text: '露缇娅的手指停在星图上。' },
          { who: 'lutia', text: '“塞莱斯。星轨院最不会照顾自己的人。出门会忘记带钱，读书会忘记吃饭，画星图能画到天亮，然后顶着两个黑眼圈问我‘早啊’。”' },
          { text: '她笑了一下，那点笑意很快就淡了下去。' },
          { who: 'lutia', text: '“他教我读星图，教我怎么把星光引到纸上。他说星图不会撒谎，只是人有时候看不懂。”' },
          { who: 'lutia', expr: 'serious', text: '“三个月前，他去追查一场‘没有星星的夜’。之后只寄回两封信。最后那封，是从洛恩镇寄出来的。”' },
          { who: 'layne', text: '“信里就那一句话？”' },
          { who: 'lutia', text: '“嗯。‘星图缺的那一角，在洛恩的雾里。’”' },
          { text: '她把星图转过来。图上密密麻麻的线条中，有一块不规则的空缺，像被谁轻轻撕掉了一片天空。' },
          { who: 'lutia', text: '“老师不会随便留下这种话。他一定来过这里。”' },
          { who: 'layne', text: '“所以你打算一直找下去？”' },
          { who: 'lutia', text: '“找到为止。”' },
          { text: '她说得很轻，却没有半点犹豫。' }
        ],
        next: 'ch1_choice_rest'
      },

      ch1_choice_rest: {
        kind: 'choice',
        scene: 'forest_camp',
        cast: [L('normal'), U('normal')],
        prompt: '火光照着她的侧脸。你要说什么？',
        options: [
          {
            text: '“你老师一定很在乎你。”',
            hint: '一句直接的真心话。',
            next: 'ch1_rest_teacher',
            effects: { affinity: { lutia: 1 } }
          },
          {
            text: '“星轨院那边，就这么不管？”',
            hint: '先问清她肩上背着什么。',
            next: 'ch1_rest_institute'
          },
          {
            text: '“先把气喘匀。雾不会因为你着急就散得快。”',
            hint: '让她歇一会儿。',
            next: 'ch1_rest_care',
            effects: { affinity: { lutia: 1 } }
          }
        ]
      },

      ch1_rest_teacher: {
        scene: 'forest_camp',
        cast: [L('normal'), U('normal')],
        lines: [
          { text: '露缇娅愣了愣，低头看着星图。' },
          { who: 'lutia', expr: 'normal', text: '“……他要是听见你这么说，肯定会先吹嘘半天，再假装谦虚。”' },
          { who: 'layne', text: '“听起来确实像会把星图拿反的人。”' },
          { who: 'lutia', expr: 'smile', text: '“画图的时候倒是从没拿反过。”' }
        ],
        next: 'ch1_rest_after'
      },

      ch1_rest_institute: {
        scene: 'forest_camp',
        cast: [L('normal'), U('normal')],
        lines: [
          { who: 'lutia', expr: 'serious', text: '“派了。他们说这只是一次普通的魔力异常，让我等调查队排期。”' },
          { who: 'layne', text: '“排期？”' },
          { who: 'lutia', text: '“等他们排到，林子里的雾可能已经漫到镇上了。”' },
          { text: '她用指尖敲了敲星图边缘。' },
          { who: 'lutia', text: '“况且，他是我老师。别人按流程查，我按他留下的线索查。”' }
        ],
        next: 'ch1_rest_after'
      },

      ch1_rest_care: {
        scene: 'forest_camp',
        cast: [L('normal'), U('normal')],
        lines: [
          { who: 'lutia', expr: 'surprised', text: '“……你这个人，是不是对谁都这样？”' },
          { who: 'layne', text: '“哪样？”' },
          { who: 'lutia', expr: 'pout', text: '“把别人当成需要看着的小孩。”' },
          { who: 'layne', text: '“我没有把你当小孩。我只是觉得，你现在需要先喘口气。”' },
          { text: '她盯着他看了一会儿，忽然别开脸，肩膀却慢慢松了下来。' },
          { who: 'lutia', expr: 'normal', text: '“……就一会儿。”' }
        ],
        next: 'ch1_rest_after'
      },

      ch1_rest_after: {
        scene: 'forest_camp',
        cast: [L('normal'), U('normal')],
        lines: [
          { text: '夜风从树缝里穿过，火光晃了晃。露缇娅把星图往火边挪近了一点。' },
          { who: 'lutia', expr: 'normal', text: '“莱恩。你在这里长大，见过那个星纹。你觉得……镇子下面，会不会藏着什么？”' },
          { who: 'layne', text: '“镇子下面？我只知道巴顿大叔的酒窖下面有个地窖。”' },
          { who: 'lutia', expr: 'smile', text: '“那改天带我去看看。万一老师躲在那儿呢。”' },
          { who: 'layne', text: '“他要是躲在那儿，早就被酒味熏出来了。”' },
          { text: '她笑出了声，随即又收敛起来，把目光落回星图上。' },
          { who: 'lutia', expr: 'normal', text: '“星图刚才亮过一次。就在你对付雾狼的时候。”' },
          { who: 'layne', text: '“是因为我的剑？”' },
          { who: 'lutia', text: '“跟你的剑没关系。雾狼倒下的时候，周围的魔力退了一瞬，它才终于肯指路。”' },
          { text: '她忽然抬起头，看向森林更深处。那一点微弱的光还在，像隔着层层树影的呼吸。' },
          { who: 'lutia', expr: 'serious', text: '“光更亮了。魔力潮汐的源头，应该就在那儿。”' },
          { who: 'layne', text: '“那就去看看。”' },
          { who: 'lutia', expr: 'normal', text: '“你这个人，胆子倒是比看起来大。”' },
          { who: 'layne', text: '“我只是不想明天还得再来一趟。”' },
          {
            who: 'lutia',
            expr: 'smile',
            when: { affinity: { lutia: { gte: 2 } } },
            text: '“……你这人，真是不会说好听的话。”'
          },
          {
            when: { affinity: { lutia: { gte: 2 } } },
            text: '她没再说什么，眉眼却松开了一点。'
          },
          {
            who: 'lutia',
            expr: 'normal',
            when: { affinity: { lutia: { lt: 2 } } },
            text: '“那就别拖后腿。”'
          },
          { who: 'lutia', expr: 'normal', text: '“走吧。”' }
        ],
        next: 'ch1_ruins_approach'
      },

      /* ============================ 星纹遗迹 ============================ */
      ch1_ruins_approach: {
        scene: 'forest_ruins',
        cast: [L('normal'), U('normal')],
        transition: 'mist',
        lines: [
          { text: '越往林子深处走，雾反而越薄。树木渐渐稀疏，露出一片被藤蔓覆盖的空地。' },
          { text: '空地中央，一座半塌的石拱立在暮色里。石面上刻着细密的星轨，和钟楼下那些一模一样，却完整得多。' },
          { who: 'lutia', expr: 'surprised', text: '“星纹遗迹……这里居然真的有。”' },
          { who: 'layne', text: '“我从小只见过钟楼底下那一圈。原来完整的图案是这样的。”' },
          { text: '露缇娅已经快步走到石拱前。星图在她手中发出柔和的光，与石拱上的刻痕一一呼应。' },
          { who: 'lutia', expr: 'serious', text: '“这不是普通的刻纹。它们是一张星图的……锚点。只要找到对应的碎片，就能把缺失的星轨补上。”' },
          { text: '石拱中央的凹槽里，有什么东西正在发光。青蓝色的光丝从石缝中溢出，像水流一样淌进雾里。' },
          { who: 'lutia', text: '“就是它。一直在漏的魔力……是从这块星纹碎片里出来的。”' },
          { text: '她伸手去取，指尖刚碰到石面，整座石拱忽然亮了起来。' },
          { text: '雾中传来一声低沉的咆哮。树影被什么庞然大物撞得剧烈摇晃。' },
          { who: 'lutia', expr: 'serious', text: '“糟了。它一直守在这儿。”' },
          { text: '一双比雾狼更大的眼睛从雾里睁开。紧接着，雾气凝成一个轮廓：一头巨狼，背脊上布满发光的裂纹，像碎裂的星图。' },
          { who: 'lutia', text: '“蚀雾狼王。它吞了太多泄漏的魔力。”' },
          { who: 'layne', text: '“先拿碎片还是先跑？”' },
          { who: 'lutia', text: '“都来不及了。”' },
          { text: '巨狼压低前身，爪子深深陷进泥土。石拱上的光映在它眼中，像两颗失控的星。' },
          { who: 'lutia', text: '“它守着碎片。只有把它击退，我们才能靠近。”' },
          { text: '石拱上的光又亮了一分。露缇娅把星图收进怀里，双手按上石面。指尖的银线一圈圈铺开，缠住了拱脚。' },
          { who: 'lutia', expr: 'serious', text: '“这里的漏口我得压着。一松手，魔力会冲出来。”' },
          { who: 'layne', text: '“那你——”' },
          { who: 'lutia', expr: 'serious', text: '“这一场只能你一个人来。别让它靠近石拱。”' },
          { who: 'lutia', expr: 'serious', text: '“它背上的星纹亮起来的时候，是在蓄力。那一击不能硬接。”' },
          { who: 'layne', text: '“那我该怎么做？”' },
          { who: 'lutia', expr: 'normal', text: '“挡住。等它泄了力，星纹会暗一瞬——那就是还手的时候。”' },
          { who: 'layne', expr: 'serious', text: '“记住了。”' },
          { who: 'lutia', expr: 'normal', text: '“这次没有十息。你自己小心。”' }
        ],
        next: 'ch1_battle_boss'
      },

      ch1_battle_boss: {
        kind: 'battle',
        scene: 'forest_ruins',
        cast: [],
        enemy: 'mist_alpha',
        victory: 'ch1_after_boss',
        tutorial: false,
        intro: '蚀雾狼王挡在了石拱前。',
        battleBg: 'battle_ruins',
        transition: 'flash'
      },

      ch1_after_boss: {
        scene: 'forest_ruins',
        cast: [L('normal'), U('normal')],
        lines: [
          { text: '蚀雾狼王倒下的瞬间，背脊上的裂纹一根根暗了下去。庞大的身躯化作薄雾，被晚风慢慢吹散。' },
          { text: '石拱上的光也平息下来。凹槽里，一块巴掌大的碎片安静地躺着，边缘还残留着一点星火。' },
          { who: 'lutia', expr: 'normal', text: '“……拿到了。”' },
          { text: '露缇娅小心地捧起碎片。就在它靠近星图的瞬间，那张残破的旧纸忽然亮了起来。' },
          { text: '碎片上浮起一线光，像被谁牵引着，准确地落进星图缺掉的那一角。' },
          { who: 'lutia', expr: 'surprised', text: '“补上了……？”' },
          { text: '空缺之处，一条新的星轨缓缓延伸出去，穿过纸面，指向北方。' },
          { who: 'lutia', expr: 'serious', text: '“灰脊山脉……再往北，有一座不在星轨院地图上的塔。老师留下的锚点，指向那里。”' },
          { who: 'layne', text: '“你老师去过那座塔？”' },
          { who: 'lutia', text: '“至少这枚碎片，到过。它上面的星纹和老师笔记里的记号，一模一样。”' },
          { text: '星图的光慢慢收拢。露缇娅把碎片收进贴身的小袋里，转过身，看着来时的方向。' },
          { who: 'lutia', text: '“莱恩。雾的源头不止这一处。这里只是一枚锚点，一个……漏口。”' },
          { who: 'lutia', text: '“不过，这处漏口暂时合上了。剩下的雾还得几天才能散。”' },
          { text: '林子深处，几头迷雾狼的影子在雾里停了停，最终随着退去的雾势，隐进了树影深处。' },
          { who: 'lutia', text: '“别处可能还有类似的异常。这已经不是普通的魔力潮汐了。”' },
          { who: 'lutia', text: '“古代文献里，把这种规模的异常称为‘星之潮’。但我还说不清，这里和它到底有什么关系。”' },
          { who: 'lutia', expr: 'serious', text: '“老师如果还活着，他一定在追同一条线。我要继续往北。”' },
          { text: '她说这话时很平静，像已经想了很久。可莱恩注意到，她握着星图的手比平时紧。' },
          { who: 'lutia', expr: 'normal', text: '“今天谢谢你。等回到镇上，我会把情况跟汉克大叔他们说清楚。明天一早，我就走。”' },
          { text: '晚风穿过石拱，吹动她银白的短发。远处，洛恩镇的灯火已经一盏接一盏亮起来。' },
          { text: '莱恩没有立刻回答。他想起早上的炉火、广场上的灯，还有这条走了十九年的路。' }
        ],
        onExit: {
          items: { star_shard: 1 }
        },
        next: 'ch1_choice_final'
      },

      ch1_choice_final: {
        kind: 'choice',
        scene: 'forest_ruins',
        cast: [L('normal'), U('normal')],
        prompt: '她说明天就走。你心里那个念头越来越清楚。',
        options: [
          {
            text: '“雾还没散干净。我跟你一起去，把源头查清楚。”',
            hint: '放心不下镇子，也放心不下她。',
            next: 'ch1_final_duty',
            effects: { affinity: { lutia: 1 }, flags: { ch1_join_duty: true } }
          },
          {
            text: '“你缺一个认路的人。我正好也想看看镇外。”',
            hint: '把想看世界的话，说得轻松一点。',
            next: 'ch1_final_wander',
            effects: { affinity: { lutia: 1 }, flags: { ch1_join_wander: true } }
          },
          {
            text: '“先送你到下一个镇子。之后的事，路上再说。”',
            hint: '不急着做太远的决定。',
            next: 'ch1_final_tentative',
            effects: { flags: { ch1_join_tentative: true } }
          }
        ]
      },

      ch1_final_duty: {
        scene: 'forest_ruins',
        cast: [L('normal'), U('normal')],
        lines: [
          { who: 'lutia', expr: 'surprised', text: '“你知道这一走，可能不止一个镇子吗？”' },
          { who: 'layne', text: '“知道。但雾的源头没查清，洛恩也不会有真正的安全。”' },
          { text: '他顿了顿，还是说了实话。' },
          { who: 'layne', text: '“再说，你一个人进山，我有点不放心。”' },
          { who: 'lutia', expr: 'pout', text: '“……我看起来那么不靠谱吗？”' },
          { who: 'layne', expr: 'smile', text: '“你看起来像那种会一个人冲在最前面的人。”' },
          { text: '露缇娅张了张嘴，最后没反驳。她别开视线，耳根在暮色里有点发红。' },
          { who: 'lutia', expr: 'normal', text: '“……行吧。缺个扛行李的。”' }
        ],
        next: 'ch1_final_after'
      },

      ch1_final_wander: {
        scene: 'forest_ruins',
        cast: [L('normal'), U('normal')],
        lines: [
          { who: 'lutia', expr: 'pout', text: '“没出过远门，还敢说认路？”' },
          { who: 'layne', text: '“镇子周围的路我闭着眼都认得。更远的地方……不是还有你吗？”' },
          { who: 'lutia', expr: 'surprised', text: '“……你倒是挺会给自己找台阶。”' },
          { text: '她低头把星图卷好，嘴角却翘起来一点。' },
          { who: 'lutia', expr: 'smile', text: '“那就说好了。走丢了我不负责。”' },
          { who: 'layne', text: '“那你可得跟紧我。”' },
          { who: 'lutia', expr: 'pout', text: '“……到底谁带谁啊。”' }
        ],
        next: 'ch1_final_after'
      },

      ch1_final_tentative: {
        scene: 'forest_ruins',
        cast: [L('normal'), U('normal')],
        lines: [
          { who: 'lutia', expr: 'normal', text: '“只是送到下一个镇子？”' },
          { who: 'layne', text: '“先把眼前的路走好。以后的事，以后再说。”' },
          { who: 'lutia', text: '“你想得倒清楚。”' },
          { who: 'layne', text: '“想不清楚的事，硬想也没用。”' },
          { text: '她看了他一会儿，忽然笑了一下。' },
          { who: 'lutia', expr: 'smile', text: '“行啊。那就送到下一个镇子。到时候可别又找借口。”' },
          { who: 'layne', text: '“我像那种人吗？”' },
          { who: 'lutia', expr: 'pout', text: '“像。”' }
        ],
        next: 'ch1_final_after'
      },

      ch1_final_after: {
        scene: 'forest_ruins',
        cast: [L('normal'), U('normal')],
        lines: [
          { text: '星图在包里发出最后一点微光，然后安静下来。' },
          { who: 'lutia', expr: 'normal', text: '“回去吧。天快黑了。”' },
          { who: 'layne', text: '“嗯。”' },
          { text: '两人沿着来时的路往回走。雾在他们身后慢慢合拢，又在石拱前停住，像被什么看不见的东西挡住了。' },
          { who: 'lutia', text: '“对了。”' },
          { who: 'layne', text: '“什么？”' },
          { who: 'lutia', text: '“刚才你答得那么快。就不怕我在半路把你卖了？”' },
          { who: 'layne', text: '“……你会吗？”' },
          { text: '她回过头，银白的短发在夜色里晃了一下。' },
          { who: 'lutia', expr: 'smile', text: '“看心情。”' },
          {
            when: { affinity: { lutia: { gte: 3 } } },
            text: '她往前走了几步，又低声补了一句。'
          },
          {
            who: 'lutia',
            expr: 'normal',
            when: { affinity: { lutia: { gte: 3 } } },
            text: '“……不过，有人一起走，至少路上不会太安静。”'
          },
          {
            who: 'layne',
            when: { affinity: { lutia: { gte: 3 } } },
            text: '“你刚才说什么？”'
          },
          {
            who: 'lutia',
            expr: 'pout',
            when: { affinity: { lutia: { gte: 3 } } },
            text: '“没听见就算了。”'
          }
        ],
        next: 'ch1_return_town'
      },

      /* ============================ 回到洛恩镇 ============================ */
      ch1_return_town: {
        scene: 'town_dusk',
        cast: [L('normal'), U('normal')],
        onEnter: { heal: 'full' },
        transition: 'fade',
        lines: [
          { text: '回到洛恩镇时，天已经黑透了。星火祭的灯却比往年更亮，沿着街道一路铺到镇口。' },
          { text: '汉克带着人守在广场。听完露缇娅的讲述，他沉默了很久，最后只说了一句：“今晚谁都不许再进林子。”' },
          { text: '老乔一家守在药草铺里。桂姨隔着门朝他们挥了挥手。小芽把一个用草叶编的小星星塞进莱恩手里，又躲回大人身后。' },
          { text: '莱恩把草编的小星星放进口袋，抬头看了一眼满街的灯。' },
          { who: 'layne', expr: 'normal', text: '“托姆白天说，星火祭的灯能把走丢的人带回家。”' },
          { who: 'lutia', text: '“你信？”' },
          { who: 'layne', expr: 'smile', text: '“今天信了一点。”' },
          { who: 'barton', text: '“你小子，过来。”' },
          { text: '巴顿大叔站在铁匠铺门口，手里还拿着把没放下的锤子。' },
          { who: 'barton', text: '“说好送个灯罩，你送到狼窝里去了？”' },
          { who: 'layne', text: '“……差不多。”' },
          { who: 'barton', text: '“剑没折吧？”' },
          { who: 'layne', text: '“没折。”' },
          { who: 'barton', text: '“人没折就行。”' },
          { text: '他低头看了看莱恩，又看了看站在不远处的露缇娅。' },
          { who: 'layne', expr: 'normal', text: '“巴顿大叔，我明天想和露缇娅一起走。”' },
          { who: 'barton', text: '“想好了？”' },
          { who: 'layne', text: '“想好了。”' },
          { who: 'barton', text: '“去多久？”' },
          { who: 'layne', text: '“还不知道。”' },
          { text: '巴顿大叔哼了一声，转身进了铺子，过了一会儿，拎出一个小布包。' },
          { who: 'barton', text: '“路上吃的。你那点力气，别饿着肚子逞能。”' },
          { who: 'layne', expr: 'smile', text: '“……大叔。”' },
          { who: 'barton', text: '“别磨叽。明早走的时候，把炉火给我压好。”' },
          { text: '他板着脸，手却在莱恩肩上按了按，力气比平时轻。' }
        ],
        next: 'ch1_lutia_night'
      },

      ch1_lutia_night: {
        scene: 'town_dusk',
        cast: [L('normal'), U('normal')],
        lines: [
          { text: '广场上的钟声已经停了。灯架下只剩几点还没燃尽的星火，偶尔被风吹得摇曳。' },
          { text: '露缇娅站在最大的一盏星灯下，正在检查星图。她听见脚步声，头也没抬。' },
          { who: 'lutia', expr: 'normal', text: '“明天天亮，镇口见。”' },
          { who: 'layne', text: '“这么早？”' },
          { who: 'lutia', text: '“星图碎片的反应在减弱。我得趁它还能指路，尽快确认方向。”' },
          { text: '她顿了顿，把星图卷好，终于抬起头。' },
          { who: 'lutia', text: '“今晚好好睡一觉。明天开始，可没人替你看着剑了。”' },
          { who: 'layne', expr: 'smile', text: '“你也会帮我看着的吧？”' },
          { who: 'lutia', expr: 'pout', text: '“……我负责看路。剑你自己看。”' },
          { text: '她转身往客栈的方向走了两步，忽然又停下。' },
          { who: 'lutia', expr: 'normal', text: '“莱恩。”' },
          { who: 'layne', text: '“嗯？”' },
          { who: 'lutia', text: '“明天……别带太多东西。山路远。”' },
          { who: 'layne', text: '“好。”' },
          { who: 'lutia', expr: 'smile', text: '“还有。星火祭的灯，很好看。”' },
          { text: '她说完就走了，没给莱恩回话的机会。灯影里，银白的发尾一晃，拐进了街角。' }
        ],
        next: 'ch1_departure'
      },

      ch1_departure: {
        scene: 'dawn_road',
        cast: [L('smile'), U('normal')],
        transition: 'fade',
        lines: [
          { text: '第二天，天已经蒙蒙亮。洛恩镇的星灯还挂在街上，灯芯已经熄了，只剩下一点点余温。' },
          { text: '莱恩背着包走到镇口。露缇娅已经等在那里，银白的短发被晨风吹得有些乱。' },
          { who: 'lutia', expr: 'normal', text: '“你迟到了。”' },
          { who: 'layne', text: '“太阳还没出来。”' },
          { who: 'lutia', text: '“约好的‘天亮’，不是‘太阳出来’。”' },
          { who: 'layne', text: '“……这有什么区别？”' },
          { who: 'lutia', expr: 'smile', text: '“现在知道了？”' },
          { who: 'lutia', expr: 'smile', when: { flag: 'ch1_meet_guide' }, text: '“第一次见你，你说要带我去找汉克大叔。结果最后，带路的还是你。”' },
          { who: 'lutia', expr: 'smile', when: { flag: 'ch1_meet_concern' }, text: '“第一次见你，你还担心我一个人进林子。现在倒好，你自己背着包跟出来了。”' },
          { who: 'lutia', expr: 'smile', when: { flag: 'ch1_meet_curious' }, text: '“第一次见你，你就追问雾里的异常魔力。现在要去追源头，你倒没什么犹豫。”' },
          { who: 'layne', expr: 'normal', text: '“那时候哪知道会走这么远。”' },
          { text: '汉克大叔在远处挥了挥手。巴顿大叔没来，只托人带了一句话：炉火压好了没有。' },
          { text: '莱恩回头看了一眼。晨雾里的洛恩镇，安静得像一幅刚展开的画。' },
          { who: 'lutia', expr: 'normal', text: '“舍不得？”' },
          { who: 'layne', text: '“有一点。”' },
          { who: 'lutia', text: '“那要不要再回去待一天？”' },
          { who: 'layne', text: '“不用。”' },
          { who: 'lutia', expr: 'surprised', text: '“这么干脆？”' },
          { who: 'layne', text: '“要是回去了，明天可能又舍不得。”' },
          { text: '露缇娅看着他，眼睛在晨光里弯了一下。' },
          { who: 'lutia', expr: 'smile', text: '“那就走吧。星图指向北方，过了灰脊山脉，再找下一个锚点。”' },
          { who: 'lutia', expr: 'normal', when: { flag: 'ch1_join_duty' }, text: '“你说过，要跟我一起把源头查清楚。”' },
          { who: 'layne', when: { flag: 'ch1_join_duty' }, text: '“嗯。没打算半路改主意。”' },
          { who: 'lutia', expr: 'smile', when: { flag: 'ch1_join_wander' }, text: '“你说想看看镇外。北边可没有近路。”' },
          { who: 'layne', expr: 'smile', when: { flag: 'ch1_join_wander' }, text: '“正好。我还没看够。”' },
          { who: 'lutia', expr: 'normal', when: { flag: 'ch1_join_tentative' }, text: '“你只答应送我到下一个镇子。”' },
          { who: 'layne', expr: 'normal', when: { flag: 'ch1_join_tentative' }, text: '“嗯。先把这一段路走好。之后的事，路上再说。”' },
          { who: 'layne', text: '“路很远？”' },
          { who: 'lutia', text: '“很远。”' },
          { who: 'layne', text: '“那就慢慢走。”' },
          { text: '她愣了一下，随即笑出声来。' },
          { who: 'lutia', text: '“嗯。慢慢走。”' },
          { text: '两个人并肩走上镇外的长路。晨光越过山脊，落在他们肩上。' },
          { text: '身后是醒来的洛恩镇，前面是还未写下的旅程。' }
        ],
        next: 'ch1_end'
      },

      ch1_end: {
        kind: 'ending',
        scene: 'dawn_road',
        title: '第一章 完',
        subtitle: '相遇与启程',
        quote: '星火落在肩上，路从脚下开始。',
        nextHint: '第二章正在制作中。你的存档会被保留，后续章节开放后可从这里继续。'
      }
    }
  };

  SF.Chapters.register(chapter);
})();
