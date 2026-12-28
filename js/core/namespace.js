/*
 * 全局命名空间与版本常量。
 * 所有脚本使用经典 <script>，因此直接双击 index.html 也能运行。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  SF.GAME_VERSION = '1.1.0';
  SF.SAVE_SCHEMA_VERSION = 1;

  /** 存档槽位。新增槽位不需要改动存档结构。 */
  SF.SAVE_SLOTS = ['auto', 'slot1', 'slot2', 'slot3'];
  SF.SAVE_LABELS = {
    auto: '自动存档',
    slot1: '存档 一',
    slot2: '存档 二',
    slot3: '存档 三'
  };
  SF.SAVE_PREFIX = 'sparkfar.save.';
  SF.SETTINGS_KEY = 'sparkfar.settings';

  /** 角色基础属性与每级成长。装备加成在运行时叠加。 */
  SF.BASE_STATS = {
    maxHp: 90,
    maxMp: 20,
    atk: 15,
    def: 6
  };

  SF.LEVEL_GROWTH = {
    maxHp: 12,
    maxMp: 4,
    atk: 2,
    def: 1
  };

  /** 升至下一级所需经验。线性公式，便于后续扩展等级上限。 */
  SF.expToNext = function (level) {
    return 45 + (Math.max(1, level) - 1) * 25;
  };

  SF.DEFAULT_SETTINGS = {
    textSpeed: 'normal',
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.34,
    sfxVolume: 0.52,
    reduceMotion: false
  };

  SF.TEXT_SPEEDS = {
    slow: { label: '慢', delay: 46 },
    normal: { label: '标准', delay: 27 },
    fast: { label: '快', delay: 14 },
    instant: { label: '立即', delay: 0 }
  };

  SF.EQUIPMENT_TYPES = ['weapon', 'armor', 'accessory'];

  SF.EQUIPMENT_SLOT_LABELS = {
    weapon: '武器',
    armor: '防具',
    accessory: '饰品'
  };
})();
