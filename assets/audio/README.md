# 音频接口

当前没有接入正式 BGM / SFX 文件。`SF.Audio` 已支持从 `assets/manifest.js` 的 `audio.bgm` / `audio.sfx` 读取真实文件，并在没有文件时用极轻量的 WebAudio 合成环境音作为临时反馈。

接入正式音频时，把文件放到本目录，并在清单中登记：

```js
audio: {
  bgm: {
    theme: { path: 'assets/audio/theme.ogg', loop: true, volume: 0.8 }
  },
  sfx: {
    click: { path: 'assets/audio/click.ogg', volume: 0.7 }
  }
}
```

场景的 `bgm` 字段已经在第一章数据中预留（如 `town_day`、`forest`、`ruins`、`dawn`）。有真实文件时会自动优先使用文件，不需要改剧情或界面代码。
