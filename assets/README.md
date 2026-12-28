# 美术与音频资源说明

统一入口是 [`manifest.js`](manifest.js)。

目录约定：

```text
assets/
├── manifest.js
├── backgrounds/             场景背景，1600×900 PNG
├── characters/<角色>/       透明人物立绘（当前为项目方正式基础立绘）
├── enemies/                 透明怪物立绘（当前为项目方正式图）
├── audio/                   预留给正式 BGM / SFX
└── favicon.svg
```

当前人物与怪物资源文件示例：

```text
characters/layne/layne_normal.png
characters/lutia/lutia_normal.png
characters/barton/barton_normal.png
characters/joe/joe_normal.png
enemies/fog_wolf.png
enemies/mist_alpha.png
```

人物当前只收到基础立绘；同一角色的多个 `expr` 键暂时共用基础图，正式表情差分按后续素材接入。使用同一套 id 与文件名时，替换文件即可生效；如果要换路径或新增表情，只需改 `manifest.js`。

背景、立绘、表情、敌人图片都不包含 UI。对话框、选项、菜单和战斗面板全部由 HTML/CSS 绘制。

当前 `manifest.js` 中有：

- `artStatus: 'mixed'`：9 名人物的基础立绘与 2 只怪物已为正式素材；背景仍为占位；
- 多个角色表情键共用基础立绘，没有单独的正式表情差分；
- `battle_forest`、`battle_ruins` 两个战斗背景槽位，当前复用森林/遗迹占位图。

替换与新增资源的完整步骤见 [`../docs/ART_PIPELINE.md`](../docs/ART_PIPELINE.md) 与正式美术规范 [`../docs/ART_SPEC_V1.1.md`](../docs/ART_SPEC_V1.1.md)。
本次人物/怪物映射与测试记录见 [`../docs/RELEASE_ART_INTEGRATION.md`](../docs/RELEASE_ART_INTEGRATION.md)。
