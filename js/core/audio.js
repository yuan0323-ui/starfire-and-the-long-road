/*
 * 音频接口。
 *
 * 正式资源接入方式：
 *   assets/manifest.js 里配置 audio.bgm / audio.sfx；
 *   SF.Audio.playBgm(id) 会自动优先使用真实音频文件。
 *
 * 没有 BGM 文件时，会用极轻量的 WebAudio 合成环境音作占位，
 * 方便设置面板与场景切换逻辑现在就完整可用。
 * 首次交互前浏览器禁止发声，所以 unlock() 之前只会记录待播曲目。
 */
(function () {
  'use strict';

  const SF = (window.SF = window.SF || {});

  const SYNTH_TRACKS = {
    theme: {
      wave: 'sine',
      chords: [[45, 52, 57, 64], [41, 48, 53, 60], [48, 55, 60, 67], [43, 50, 55, 62]],
      scale: [69, 72, 76, 79, 83],
      chordMs: 6200,
      noteMs: 2600
    },
    town_day: {
      wave: 'sine',
      chords: [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]],
      scale: [62, 66, 69, 73, 76, 78],
      chordMs: 5600,
      noteMs: 3100
    },
    town_night: {
      wave: 'sine',
      chords: [[45, 52, 57, 64], [41, 48, 53, 60], [43, 50, 55, 62], [38, 45, 50, 57]],
      scale: [69, 72, 76, 79],
      chordMs: 6800,
      noteMs: 3600
    },
    forest_edge: {
      wave: 'sine',
      chords: [[45, 52, 59, 64], [41, 48, 55, 60], [38, 45, 52, 57], [43, 50, 57, 62]],
      scale: [64, 67, 71, 74, 76],
      chordMs: 6400,
      noteMs: 3400
    },
    forest: {
      wave: 'sine',
      chords: [[40, 47, 52, 57], [36, 43, 48, 55], [38, 45, 50, 57], [35, 42, 47, 52]],
      scale: [64, 67, 69, 72, 74],
      chordMs: 7000,
      noteMs: 3900
    },
    camp: {
      wave: 'sine',
      chords: [[48, 55, 60, 64], [45, 52, 57, 64], [41, 48, 53, 60], [43, 50, 55, 62]],
      scale: [67, 72, 76, 79],
      chordMs: 5900,
      noteMs: 3200
    },
    ruins: {
      wave: 'sine',
      chords: [[45, 52, 57, 63], [41, 48, 53, 60], [37, 44, 49, 56], [40, 47, 52, 59]],
      scale: [69, 72, 76, 80, 84],
      chordMs: 7200,
      noteMs: 4100
    },
    dawn: {
      wave: 'sine',
      chords: [[50, 57, 62, 69], [45, 52, 57, 64], [47, 54, 59, 66], [43, 50, 55, 62]],
      scale: [69, 74, 76, 81, 86],
      chordMs: 6400,
      noteMs: 3000
    }
  };

  function midiToHz(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  const AudioManager = {
    ctx: null,
    unlocked: false,
    settings: Object.assign({}, SF.DEFAULT_SETTINGS),
    manifestAudio: { bgm: {}, sfx: {} },
    pendingTrack: null,
    currentTrack: null,
    currentFile: null,
    synthTimers: [],
    bgmGain: null,
    sfxGain: null,

    init: function (settings) {
      if (settings) this.settings = Object.assign({}, settings);
      this.manifestAudio = (SF.Assets && SF.Assets.Manifest && SF.Assets.Manifest.audio) || { bgm: {}, sfx: {} };
      if (!this.bgmGain && this.ensureContext()) this.setupGains();
      return this;
    },

    applySettings: function (settings) {
      this.settings = Object.assign({}, settings);
      if (!this.settings.musicEnabled) {
        this.stopBgm();
      } else if (this.unlocked && this.pendingTrack && !this.currentTrack) {
        this.playBgm(this.pendingTrack);
      }
      if (this.bgmGain) this.bgmGain.gain.value = this.settings.musicEnabled ? this.settings.musicVolume * 0.75 : 0;
      if (this.sfxGain) this.sfxGain.gain.value = this.settings.sfxEnabled ? this.settings.sfxVolume * 0.8 : 0;
    },

    ensureContext: function () {
      if (this.ctx) return this.ctx;
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return null;
        this.ctx = new Context();
        return this.ctx;
      } catch (error) {
        return null;
      }
    },

    setupGains: function () {
      if (!this.ctx) return;
      if (!this.bgmGain) {
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.connect(this.ctx.destination);
      }
      if (!this.sfxGain) {
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.connect(this.ctx.destination);
      }
      this.bgmGain.gain.value = this.settings.musicEnabled ? this.settings.musicVolume * 0.75 : 0;
      this.sfxGain.gain.value = this.settings.sfxEnabled ? this.settings.sfxVolume * 0.8 : 0;
    },

    unlock: function () {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(function () {});
        }
        return;
      }
      const ctx = this.ensureContext();
      if (!ctx) {
        this.unlocked = false;
        return;
      }
      this.unlocked = true;
      this.setupGains();
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      if (this.settings.musicEnabled && this.pendingTrack) {
        this.startTrack(this.pendingTrack);
      }
    },

    playBgm: function (id) {
      this.pendingTrack = id || null;
      if (!id) {
        this.stopBgm();
        return;
      }
      if (!this.settings.musicEnabled) return;
      if (!this.unlocked) return;
      this.startTrack(id);
    },

    startTrack: function (id) {
      if (this.currentTrack === id) return;
      this.stopBgm(true);
      this.currentTrack = id;
      this.pendingTrack = id;
      const file = this.manifestAudio.bgm && this.manifestAudio.bgm[id];
      if (file && file.path) {
        this.startFileBgm(id, file);
        return;
      }
      if (SYNTH_TRACKS[id] || SYNTH_TRACKS.forest) {
        this.startSynthBgm(id);
      }
    },

    startFileBgm: function (id, file) {
      try {
        if (this.currentFile) {
          this.currentFile.pause();
          this.currentFile = null;
        }
        const audio = new Audio(file.path);
        audio.loop = file.loop !== false;
        audio.volume = SF.Util.clamp(Number(file.volume == null ? 1 : file.volume) * this.settings.musicVolume, 0, 1);
        const playPromise = audio.play();
        if (playPromise && playPromise.catch) playPromise.catch(function () {});
        this.currentFile = audio;
      } catch (error) {
        this.startSynthBgm(id);
      }
    },

    startSynthBgm: function (id) {
      if (!this.ctx) return;
      const track = SYNTH_TRACKS[id] || SYNTH_TRACKS.forest;
      this.setupGains();
      if (!this.bgmGain) return;

      let chordIndex = 0;
      const scheduleChord = () => {
        if (this.currentTrack !== id || !this.ctx) return;
        const chord = track.chords[chordIndex % track.chords.length];
        chordIndex += 1;
        const now = this.ctx.currentTime;
        chord.forEach((note, i) => {
          const oscillator = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          oscillator.type = track.wave;
          oscillator.frequency.value = midiToHz(note);
          oscillator.detune.value = (i - 1.5) * 2.2;
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.035, now + 1.8);
          gain.gain.setValueAtTime(0.035, now + Math.max(2.2, track.chordMs / 1000 - 2));
          gain.gain.linearRampToValueAtTime(0.0001, now + track.chordMs / 1000 + 0.4);
          oscillator.connect(gain);
          gain.connect(this.bgmGain);
          oscillator.start(now);
          oscillator.stop(now + track.chordMs / 1000 + 0.6);
        });
      };

      let lastNote = -1;
      const scheduleNote = () => {
        if (this.currentTrack !== id || !this.ctx) return;
        let index = Math.floor(Math.random() * track.scale.length);
        if (index === lastNote) index = (index + 1) % track.scale.length;
        lastNote = index;
        const now = this.ctx.currentTime;
        const oscillator = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.value = midiToHz(track.scale[index]);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.02, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
        oscillator.connect(gain);
        gain.connect(this.bgmGain);
        oscillator.start(now);
        oscillator.stop(now + 1.9);
      };

      scheduleChord();
      scheduleNote();
      this.synthTimers.push(setInterval(scheduleChord, track.chordMs));
      this.synthTimers.push(setInterval(scheduleNote, track.noteMs));
    },

    stopBgm: function (keepPending) {
      this.synthTimers.forEach(function (timer) {
        clearInterval(timer);
      });
      this.synthTimers = [];
      if (this.currentFile) {
        try {
          this.currentFile.pause();
          this.currentFile.currentTime = 0;
        } catch (error) {
          /* noop */
        }
        this.currentFile = null;
      }
      this.currentTrack = null;
      if (!keepPending && !this.pendingTrack) this.pendingTrack = null;
    },

    sfx: function (id) {
      if (!this.settings.sfxEnabled) return;
      if (!this.unlocked) return;
      const file = this.manifestAudio.sfx && this.manifestAudio.sfx[id];
      if (file && file.path) {
        try {
          const audio = new Audio(file.path);
          audio.volume = SF.Util.clamp(Number(file.volume == null ? 1 : file.volume) * this.settings.sfxVolume, 0, 1);
          const playPromise = audio.play();
          if (playPromise && playPromise.catch) playPromise.catch(function () {});
        } catch (error) {
          /* noop */
        }
        return;
      }
      if (!this.ctx) return;
      const ctx = this.ctx;
      const destination = this.sfxGain || ctx.destination;
      const now = ctx.currentTime;
      const tone = function (frequency, start, duration, type, peak) {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = type || 'sine';
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peak || 0.08, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(destination);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.03);
      };
      const patterns = {
        click: [[620, 0, 0.07, 'triangle', 0.05]],
        select: [[520, 0, 0.06, 'triangle', 0.05], [700, 0.04, 0.1, 'triangle', 0.04]],
        confirm: [[523, 0, 0.12, 'sine', 0.07], [784, 0.09, 0.2, 'sine', 0.06]],
        back: [[520, 0, 0.08, 'sine', 0.05], [390, 0.06, 0.13, 'sine', 0.04]],
        hit: [[140, 0, 0.16, 'sawtooth', 0.09]],
        item: [[660, 0, 0.12, 'sine', 0.06], [990, 0.08, 0.18, 'sine', 0.05]],
        heal: [[523, 0, 0.16, 'sine', 0.05], [659, 0.1, 0.18, 'sine', 0.05], [784, 0.2, 0.24, 'sine', 0.05]],
        victory: [[523, 0, 0.18, 'triangle', 0.08], [659, 0.14, 0.2, 'triangle', 0.07], [784, 0.28, 0.24, 'triangle', 0.07], [1047, 0.44, 0.4, 'sine', 0.06]],
        defeat: [[392, 0, 0.24, 'sine', 0.06], [330, 0.2, 0.26, 'sine', 0.05], [262, 0.42, 0.45, 'sine', 0.04]],
        star: [[880, 0, 0.15, 'sine', 0.045], [1175, 0.07, 0.2, 'sine', 0.04], [1568, 0.16, 0.25, 'sine', 0.03]]
      };
      const pattern = patterns[id] || patterns.click;
      pattern.forEach(function (part) {
        tone(part[0], now + part[1], part[2], part[3], part[4]);
      });
    },

    suspend: function () {
      if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(function () {});
    },

    resume: function () {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(function () {});
    }
  };

  SF.Audio = AudioManager;
})();
