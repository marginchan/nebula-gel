(function () {
  'use strict';

  /* ============================================================
     0. CHROME 61 FLEX-GAP BEHAVIOR DETECTION & APP HEIGHT SYNC
     ============================================================ */
  function detectFlexGap() {
    try {
      var flex = document.createElement('div');
      flex.style.position = 'absolute';
      flex.style.visibility = 'hidden';
      flex.style.display = 'flex';
      flex.style.flexDirection = 'column';
      flex.style.rowGap = '1px';
      flex.appendChild(document.createElement('div'));
      flex.appendChild(document.createElement('div'));
      document.body.appendChild(flex);
      var supported = flex.scrollHeight === 1;
      flex.parentNode.removeChild(flex);
      if (supported) document.documentElement.classList.add('supports-flex-gap');
    } catch (e) {}
  }
  detectFlexGap();

  function syncAppHeight() {
    document.documentElement.style.setProperty('--app-height', window.innerHeight + 'px');
  }
  syncAppHeight();

  /* ============================================================
     1. HARDCODED GAME CONFIGURATION
     ============================================================ */
  var CONFIG = {
    ROUND_SECONDS: 30.0,
    URGENT_SECONDS: 5.0,
    REVIVE_ADD_SECONDS: 3.0,
    REVIVE_COUNTDOWN: 3.0,

    // Combo & Fever
    COMBO_TIMEOUT_SEC: 1.0,
    MISS_RELEASE_RATIO: 0.32,
    NEAR_MISS_RATIO: 0.72,
    FEVER_COMBO: 6,
    FEVER_MULT: 2.0,
    COMBO_STEP_MULT: 0.12,
    COMBO_MULT_CAP: 3.4,

    // Tier Probabilities (sum = 1.000)
    PROB_COMMON: 0.780,
    PROB_RARE: 0.170,
    PROB_LEGENDARY: 0.042,
    PROB_SECRET: 0.008,
    PROB_COMMON_CRIT: 0.120,

    // Soft & Hard Pity
    SOFT_PITY_START: 3,
    SOFT_PITY_RARE_INC: 0.06,
    SOFT_PITY_LEG_INC: 0.015,
    HARD_PITY_RARE: 8,
    HARD_PITY_LEGENDARY: 18,
    FIRST_GAME_GUARANTEE_SNAP: 4,

    // Base Points
    PTS_COMMON: 100,
    PTS_RARE: 260,
    PTS_LEGENDARY: 680,
    PTS_SECRET: 1280,
    PTS_CHAIN_BUBBLE: 120,

    // Chain Reaction
    CHAIN_PROB: 0.14,
    CHAIN_COOLDOWN_SEC: 6.5,
    CHAIN_COUNT: 3,

    // Greedy Gamble
    GAMBLE_MIN_ELAPSED: 13.0,
    GAMBLE_MAX_ELAPSED: 16.0,
    GAMBLE_DURATION: 6.0,
    GAMBLE_TARGET_SNAPS: 3,
    GAMBLE_MULT: 2.0,

    // Difficulty Ramp & DDA
    PHASE1_END: 10.0,
    PHASE2_END: 20.0,
    DDA_MIN: -0.18,
    DDA_MAX: 0.18,

    // Performance caps
    MAX_PARTICLES: 85,
    SOFTBODY_NODES: 36,
    INTERNAL_SPECKS: 26,
    BG_BOKEH: 18
  };

  /* ============================================================
     2. CURATED APPLE-GRADE OPTICAL GEL MATERIALS & DAILY LIMITED
     ============================================================ */
  var CORE_MATERIALS = [
    {
      id: 'moon_salt', name: '月光海盐', tier: 'common',
      stops: ['#EAF6FF', '#9DCBE6', '#466A8E', '#1E304B'],
      caustic: 'rgba(154, 224, 255, 0.42)',
      rim: 'rgba(226, 246, 255, 0.88)',
      glow: 'rgba(130, 212, 255, 0.34)',
      bgTint: 'rgba(92, 160, 218, 0.12)',
      swatch: 'radial-gradient(circle at 32% 28%, #F4FAFF, #8EC5E5 50%, #2C486A)'
    },
    {
      id: 'white_peach', name: '白桃晶冻', tier: 'common',
      stops: ['#FFF4F3', '#F2C0C4', '#B56E7C', '#4D2835'],
      caustic: 'rgba(255, 188, 198, 0.40)',
      rim: 'rgba(255, 238, 242, 0.88)',
      glow: 'rgba(246, 172, 188, 0.32)',
      bgTint: 'rgba(218, 126, 146, 0.11)',
      swatch: 'radial-gradient(circle at 32% 28%, #FFF7F8, #F0B6BE 50%, #6A3746)'
    },
    {
      id: 'celadon_glass', name: '青瓷琉璃', tier: 'common',
      stops: ['#EEFBF6', '#9CD9C5', '#498477', '#1C3A36'],
      caustic: 'rgba(148, 236, 208, 0.38)',
      rim: 'rgba(228, 252, 244, 0.86)',
      glow: 'rgba(124, 224, 194, 0.30)',
      bgTint: 'rgba(84, 178, 154, 0.11)',
      swatch: 'radial-gradient(circle at 32% 28%, #F2FCF8, #94D4C0 50%, #2A534B)'
    },
    {
      id: 'dusk_amethyst', name: '暮紫雾珀', tier: 'common',
      stops: ['#F4EEFF', '#C2A8EA', '#6D549E', '#2A1E46'],
      caustic: 'rgba(202, 172, 255, 0.40)',
      rim: 'rgba(240, 230, 255, 0.86)',
      glow: 'rgba(176, 144, 244, 0.33)',
      bgTint: 'rgba(140, 108, 214, 0.12)',
      swatch: 'radial-gradient(circle at 32% 28%, #F6F1FF, #B89BE6 50%, #3E2B68)'
    },
    {
      id: 'glacier_amber', name: '冰川琥珀', tier: 'rare',
      stops: ['#FFF7E4', '#E8BD7C', '#9E6B33', '#3F2710'],
      caustic: 'rgba(255, 208, 134, 0.45)',
      rim: 'rgba(255, 244, 218, 0.90)',
      glow: 'rgba(242, 186, 102, 0.36)',
      bgTint: 'rgba(212, 152, 72, 0.12)',
      swatch: 'radial-gradient(circle at 32% 28%, #FFF8EA, #E5B46C 50%, #5B3B18)'
    },
    {
      id: 'liquid_aurora', name: '液态极光', tier: 'rare',
      stops: ['#EAFFFD', '#7CE2DE', '#6C69C4', '#21224C'],
      caustic: 'rgba(128, 244, 236, 0.46)',
      rim: 'rgba(222, 255, 252, 0.92)',
      glow: 'rgba(124, 224, 240, 0.38)',
      bgTint: 'rgba(92, 186, 214, 0.13)',
      swatch: 'radial-gradient(circle at 32% 28%, #EDFFFE, #76DCE0 46%, #4F4DA6)'
    },
    {
      id: 'obsidian_ruby', name: '曜石绯璃', tier: 'rare',
      stops: ['#FFEBF0', '#DF7A96', '#832944', '#2C0D18'],
      caustic: 'rgba(255, 132, 168, 0.44)',
      rim: 'rgba(255, 226, 236, 0.90)',
      glow: 'rgba(228, 102, 138, 0.35)',
      bgTint: 'rgba(186, 72, 108, 0.12)',
      swatch: 'radial-gradient(circle at 32% 28%, #FFF0F4, #D66D8A 48%, #4A1526)'
    },
    {
      id: 'titanium_gold', name: '鎏金星砂', tier: 'legendary',
      stops: ['#FFFDF2', '#E8C57B', '#986B26', '#2B1D08'],
      caustic: 'rgba(255, 224, 148, 0.62)',
      rim: 'rgba(255, 250, 232, 0.98)',
      glow: 'rgba(238, 194, 104, 0.46)',
      bgTint: 'rgba(218, 172, 82, 0.14)',
      swatch: 'radial-gradient(circle at 30% 26%, #FFFDF3, #E6C174 44%, #6D4B16)'
    }
  ];

  var DAILY_POOL = [
    { name: '霜雪流光', stops: ['#F4FAFF', '#C4DCF4', '#7294BE', '#24344C'], caustic: 'rgba(196, 226, 255, 0.48)', rim: 'rgba(246, 252, 255, 0.94)', glow: 'rgba(176, 214, 255, 0.42)', bgTint: 'rgba(136, 178, 226, 0.14)', swatch: 'radial-gradient(circle at 30% 26%, #FAFDFF, #B8D6F4 48%, #3A557A)' },
    { name: '星汐玫瑰', stops: ['#FFF2F6', '#EBB5C8', '#985A79', '#341C2B'], caustic: 'rgba(248, 186, 212, 0.46)', rim: 'rgba(255, 238, 246, 0.92)', glow: 'rgba(236, 168, 196, 0.40)', bgTint: 'rgba(202, 128, 162, 0.13)', swatch: 'radial-gradient(circle at 30% 26%, #FFF6F9, #E4ACC2 48%, #542F44)' },
    { name: '晨雾冷翠', stops: ['#F0FFF9', '#A8E4D0', '#4A8E80', '#193834'], caustic: 'rgba(162, 244, 218, 0.46)', rim: 'rgba(232, 255, 248, 0.92)', glow: 'rgba(136, 232, 204, 0.40)', bgTint: 'rgba(92, 186, 164, 0.13)', swatch: 'radial-gradient(circle at 30% 26%, #F4FFFB, #9CDCC8 48%, #28564E)' },
    { name: '冬至霜星', stops: ['#F6F9FF', '#B6D2F6', '#6978BA', '#202648'], caustic: 'rgba(182, 214, 255, 0.50)', rim: 'rgba(244, 248, 255, 0.95)', glow: 'rgba(164, 198, 255, 0.44)', bgTint: 'rgba(126, 152, 224, 0.15)', swatch: 'radial-gradient(circle at 30% 26%, #F9FBFF, #AECBF2 46%, #39437C)' },
    { name: '琥珀晚潮', stops: ['#FFF5E6', '#F0BE8A', '#A86248', '#3B1E1A'], caustic: 'rgba(255, 196, 146, 0.48)', rim: 'rgba(255, 242, 228, 0.94)', glow: 'rgba(244, 178, 124, 0.42)', bgTint: 'rgba(212, 134, 96, 0.13)', swatch: 'radial-gradient(circle at 30% 26%, #FFF8EE, #EAB680 48%, #633428)' },
    { name: '银杏流云', stops: ['#FFFAE8', '#ECD48A', '#9E853E', '#372E14'], caustic: 'rgba(252, 230, 152, 0.48)', rim: 'rgba(255, 250, 228, 0.94)', glow: 'rgba(238, 212, 128, 0.42)', bgTint: 'rgba(198, 176, 94, 0.13)', swatch: 'radial-gradient(circle at 30% 26%, #FFFDF0, #E6CC80 48%, #5C4D20)' }
  ];

  var SECRET_MATERIAL = {
    id: 'zero_prism', name: '零点棱镜', tier: 'secret', isSecret: true,
    stops: ['#FFFFFF', '#D8F6FF', '#C7B8FF', '#1A1E34'],
    caustic: 'rgba(232, 246, 255, 0.65)',
    rim: 'rgba(255, 255, 255, 0.98)',
    glow: 'rgba(218, 238, 255, 0.58)',
    bgTint: 'rgba(176, 196, 255, 0.18)',
    swatch: 'radial-gradient(circle at 30% 25%, #FFFFFF, #9EEBFF 42%, #C9A8FF 75%, #2D3258)'
  };

  function getTodayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getDailyMaterial() {
    var key = getTodayKey();
    var hash = 0;
    for (var i = 0; i < key.length; i++) hash = ((hash << 5) - hash) + key.charCodeAt(i);
    var idx = Math.abs(hash) % DAILY_POOL.length;
    var base = DAILY_POOL[idx];
    return Object.assign({}, base, {
      id: 'daily_' + key,
      tier: 'rare',
      isDaily: true,
      dateKey: key
    });
  }

  var DAILY_MATERIAL = getDailyMaterial();
  var VISIBLE_CODEX = CORE_MATERIALS.concat([DAILY_MATERIAL]);

  var ACHIEVEMENTS = [
    { id: 'first_snap', name: '初次绽裂', desc: '完成首次星云拉爆' },
    { id: 'combo_8', name: '顺滑心流', desc: '单局达成 8 连击' },
    { id: 'fever_enter', name: '星云狂热', desc: '触发狂热双倍状态' },
    { id: 'legendary_hit', name: '捕获鎏金', desc: '拉出传说级星云' },
    { id: 'chain_boom', name: '引力连锁', desc: '引爆一次星核连锁反应' },
    { id: 'gamble_win', name: '胆识过人', desc: '贪心狂冲成功兑现红利' },
    { id: 'new_record', name: '自我超越', desc: '刷新历史最高纪录' },
    { id: 'collector_5', name: '材质鉴赏家', desc: '收集满 5 款星云材质' }
  ];

  var RANKS = [
    { min: 0, title: '温柔抚摸师' },
    { min: 1400, title: '佛系捏捏党' },
    { min: 3200, title: '手感觉醒者' },
    { min: 5600, title: '引力织梦师' },
    { min: 8800, title: '星云掌控者' },
    { min: 13000, title: '流体美学宗师' }
  ];

  function getRankTitle(score) {
    var chosen = RANKS[0].title;
    for (var i = 0; i < RANKS.length; i++) {
      if (score >= RANKS[i].min) chosen = RANKS[i].title;
    }
    return chosen;
  }

  function fmtNum(n) {
    try {
      return Number(n || 0).toLocaleString();
    } catch (e) {
      return String(Math.round(n || 0));
    }
  }

  /* ============================================================
     3. XHS CONTAINER CAPABILITIES & COMPLIANT STORAGE
     ============================================================ */
  var STORAGE_KEY = 'nebula_gel_save_v2';
  var KIT = null;

  function xhsMini() {
    return (window.xhs && window.xhs.miniTool) ? window.xhs.miniTool : null;
  }

  function isEmbeddedXhs() {
    return Boolean((KIT && KIT.platform && KIT.platform.embedded) || window.xhs);
  }

  function hasXhsApi(name, minVer) {
    if (KIT && KIT.platform && typeof KIT.platform.has === 'function') {
      return KIT.platform.has(name, minVer || 0);
    }
    var m = xhsMini();
    return Boolean(m && typeof m[name] === 'function');
  }

  var SAVE = {
    bestScore: 0,
    gamesPlayed: 0,
    unlocked: [],
    achievements: [],
    muted: false
  };

  function applySaveObject(parsed) {
    if (!parsed || typeof parsed !== 'object') return;
    SAVE.bestScore = Number(parsed.bestScore) || 0;
    SAVE.gamesPlayed = Number(parsed.gamesPlayed) || 0;
    SAVE.unlocked = Array.isArray(parsed.unlocked) ? parsed.unlocked : [];
    SAVE.achievements = Array.isArray(parsed.achievements) ? parsed.achievements : [];
    SAVE.muted = Boolean(parsed.muted);
  }

  async function loadSaveAsync() {
    if (typeof NG_MINI_PACKAGE !== 'undefined' && NG_MINI_PACKAGE) {
      if (hasXhsApi('getStorage', 9460)) {
        try {
          var resM = await xhsMini().getStorage({ key: STORAGE_KEY });
          if (resM && resM.data) applySaveObject(JSON.parse(resM.data));
        } catch (e) {}
      }
      return;
    }
    if (isEmbeddedXhs()) {
      if (hasXhsApi('getStorage', 9460)) {
        try {
          var res = await xhsMini().getStorage({ key: STORAGE_KEY });
          if (res && res.data) applySaveObject(JSON.parse(res.data));
        } catch (e) {}
      }
      return;
    }
    try {
      var raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
      if (raw) applySaveObject(JSON.parse(raw));
    } catch (e) {}
  }

  async function persistSaveAsync() {
    var json;
    try {
      json = JSON.stringify(SAVE);
    } catch (e) {
      return;
    }
    if (typeof NG_MINI_PACKAGE !== 'undefined' && NG_MINI_PACKAGE) {
      if (hasXhsApi('setStorage', 9460)) {
        try {
          await xhsMini().setStorage({ key: STORAGE_KEY, data: json });
        } catch (e) {}
      }
      return;
    }
    if (isEmbeddedXhs()) {
      if (hasXhsApi('setStorage', 9460)) {
        try {
          await xhsMini().setStorage({ key: STORAGE_KEY, data: json });
        } catch (e) {}
      }
      return;
    }
    try {
      if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, json);
    } catch (e) {}
  }

  function parseFriendBeat() {
    try {
      if (typeof URLSearchParams === 'function') {
        var p = new URLSearchParams(window.location.search);
        return Math.max(0, parseInt(p.get('beat') || '0', 10) || 0);
      }
    } catch (e) {}
    return 0;
  }
  var FRIEND_BEAT = parseFriendBeat();

  var keepScreenState = false;
  function setKeepAwake(enabled) {
    var flag = Boolean(enabled);
    if (flag === keepScreenState) return;
    keepScreenState = flag;
    if (hasXhsApi('setKeepScreenOn', 9550)) {
      try {
        xhsMini().setKeepScreenOn({ keepScreenOn: flag }).catch(function () {});
      } catch (e) {}
    }
  }

  /* ============================================================
     4. GRADED HAPTICS (XHS Native Taptic 9.50+ -> Browser Fallback)
     ============================================================ */
  function haptic(level) {
    if (hasXhsApi('vibrateShort', 9500)) {
      try {
        var api = xhsMini();
        if (level === 'legendary' && hasXhsApi('vibrateLong', 9500)) {
          api.vibrateLong().catch(function () {});
          return;
        }
        var type = 'light';
        if (level === 'snap' || level === 'combo') type = 'medium';
        else if (level === 'rare' || level === 'legendary') type = 'heavy';
        api.vibrateShort({ type: type }).catch(function () {});
        return;
      } catch (e) {}
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        if (level === 'light') navigator.vibrate(8);
        else if (level === 'snap') navigator.vibrate(14);
        else if (level === 'combo') navigator.vibrate([10, 22, 14]);
        else if (level === 'rare') navigator.vibrate([16, 26, 22]);
        else if (level === 'legendary') navigator.vibrate([24, 34, 46, 28, 60]);
      } catch (e) {}
    }
  }

  /* ============================================================
     5. PROCEDURAL WEBAUDIO SYNTHESIZER
     ============================================================ */
  var PENTATONIC = [
    523.25, 587.33, 659.25, 783.99, 880.00,
    1046.50, 1174.66, 1318.51, 1567.98, 1760.00,
    2093.00, 2349.32
  ];

  function SoundEngine() {
    this.ctx = null;
    this.master = null;
    this.dry = null;
    this.wet = null;
    this.reverb = null;
    this.noiseBuf = null;
    this.stretchOsc = null;
    this.stretchGain = null;
    this.stretchFilter = null;
    this.muted = false;
    this.silenced = false;
    this.unlocked = false;
    this.lastPitchIndex = 0;
  }

  SoundEngine.prototype.unlock = function () {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        try { this.ctx.resume().catch(function () {}); } catch (e) {}
      }
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = (this.muted || this.silenced) ? 0 : 0.78;
      this.master.connect(this.ctx.destination);

      this.dry = this.ctx.createGain();
      this.dry.gain.value = 0.84;
      this.dry.connect(this.master);

      this.wet = this.ctx.createGain();
      this.wet.gain.value = 0.26;

      var sr = this.ctx.sampleRate;
      var len = Math.floor(sr * 0.42);
      var ir = this.ctx.createBuffer(2, len, sr);
      for (var ch = 0; ch < 2; ch++) {
        var data = ir.getChannelData(ch);
        for (var i = 0; i < len; i++) {
          var decay = Math.pow(1 - i / len, 2.8);
          data[i] = (Math.random() * 2 - 1) * decay * 0.45;
        }
      }
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = ir;
      this.reverb.connect(this.wet);
      this.wet.connect(this.master);

      var nLen = Math.floor(sr * 0.25);
      this.noiseBuf = this.ctx.createBuffer(1, nLen, sr);
      var nd = this.noiseBuf.getChannelData(0);
      var b0 = 0, b1 = 0;
      for (var j = 0; j < nLen; j++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.94 * b0 + white * 0.06;
        b1 = 0.72 * b1 + white * 0.28;
        nd[j] = (b0 + b1) * 0.85;
      }

      this.stretchOsc = this.ctx.createOscillator();
      this.stretchOsc.type = 'sine';
      this.stretchOsc.frequency.value = 180;
      this.stretchFilter = this.ctx.createBiquadFilter();
      this.stretchFilter.type = 'lowpass';
      this.stretchFilter.frequency.value = 600;
      this.stretchGain = this.ctx.createGain();
      this.stretchGain.gain.value = 0.0001;
      this.stretchOsc.connect(this.stretchFilter);
      this.stretchFilter.connect(this.stretchGain);
      this.stretchGain.connect(this.dry);
      this.stretchOsc.start();

      if (this.ctx.state === 'suspended') {
        try { this.ctx.resume().catch(function () {}); } catch (e2) {}
      }
      this.unlocked = true;
    } catch (e) {}
  };

  SoundEngine.prototype.applyGain = function () {
    if (this.master && this.ctx) {
      var now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime((this.muted || this.silenced) ? 0 : 0.78, now, 0.02);
    }
  };

  SoundEngine.prototype.setMuted = function (flag) {
    this.muted = Boolean(flag);
    SAVE.muted = this.muted;
    persistSaveAsync();
    this.applyGain();
  };

  SoundEngine.prototype.setSilenced = function (flag) {
    this.silenced = Boolean(flag);
    if (this.silenced) this.updateStretch(0, false);
    this.applyGain();
  };

  SoundEngine.prototype.route = function (node, useReverb) {
    node.connect(this.dry);
    if (useReverb !== false && this.reverb) node.connect(this.reverb);
  };

  SoundEngine.prototype.playGrab = function () {
    if (!this.ctx || this.muted || this.silenced) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(248, now + 0.055);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    osc.connect(g);
    this.route(g, true);
    osc.start(now);
    osc.stop(now + 0.08);
  };

  SoundEngine.prototype.updateStretch = function (progress, active) {
    if (!this.ctx || !this.stretchGain) return;
    var now = this.ctx.currentTime;
    if (!active || this.muted || this.silenced || progress < 0.04) {
      this.stretchGain.gain.setTargetAtTime(0.0001, now, 0.04);
      return;
    }
    var p = Math.min(1, Math.max(0, progress));
    var baseF = 160 + p * 340 + this.lastPitchIndex * 16;
    this.stretchOsc.frequency.setTargetAtTime(baseF, now, 0.025);
    this.stretchFilter.frequency.setTargetAtTime(420 + p * 1100, now, 0.03);
    this.stretchGain.gain.setTargetAtTime(0.02 + p * 0.045, now, 0.03);
  };

  SoundEngine.prototype.playSnap = function (tier, combo, isCrit, isFever) {
    if (!this.ctx || this.muted || this.silenced) return;
    var self = this;
    var now = this.ctx.currentTime;
    var step = Math.min(PENTATONIC.length - 1, Math.max(0, combo - 1));
    this.lastPitchIndex = step;
    var freq = PENTATONIC[step];

    var pop = this.ctx.createOscillator();
    var popG = this.ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(220 + step * 18, now);
    pop.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.068);
    popG.gain.setValueAtTime(0.001, now);
    popG.gain.linearRampToValueAtTime(0.22, now + 0.008);
    popG.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);
    pop.connect(popG);
    this.route(popG, true);
    pop.start(now);
    pop.stop(now + 0.11);

    if (this.noiseBuf) {
      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400 + step * 140, now);
      bp.Q.value = 3.2;
      var ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.14, now + 0.005);
      ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.048);
      src.connect(bp);
      bp.connect(ng);
      this.route(ng, true);
      src.start(now);
      src.stop(now + 0.055);
    }

    function playTone(f, delay, dur, vol, type) {
      var o = self.ctx.createOscillator();
      var g = self.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, now + delay);
      g.gain.setValueAtTime(0.0008, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0006, now + delay + dur);
      o.connect(g);
      self.route(g, true);
      o.start(now + delay);
      o.stop(now + delay + dur + 0.02);
    }

    playTone(freq, 0.004, 0.24, 0.16, 'sine');
    if (isFever) playTone(freq * 1.5, 0.028, 0.18, 0.085, 'triangle');
    if (isCrit) {
      playTone(freq * 2.0, 0.015, 0.26, 0.13, 'sine');
      playTone(freq * 2.5, 0.05, 0.22, 0.09, 'sine');
    }
    if (tier === 'rare') {
      playTone(freq * 1.25, 0.032, 0.32, 0.13, 'sine');
      playTone(freq * 1.5, 0.068, 0.36, 0.12, 'sine');
    } else if (tier === 'legendary') {
      playTone(98, 0, 0.34, 0.20, 'sine');
      [1, 1.25, 1.5, 1.875, 2.25].forEach(function (ratio, idx) {
        playTone(freq * ratio, idx * 0.042, 0.48, 0.125 - idx * 0.014, 'sine');
      });
    } else if (tier === 'secret') {
      playTone(82.4, 0, 0.42, 0.22, 'sine');
      [1, 1.125, 1.25, 1.414, 1.5, 2.0, 2.5].forEach(function (ratio, idx) {
        playTone(587.33 * ratio, idx * 0.038, 0.56, 0.12, 'sine');
      });
    }
  };

  SoundEngine.prototype.playRecoil = function (resetCombo) {
    if (resetCombo) this.lastPitchIndex = 0;
    if (!this.ctx || this.muted || this.silenced) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(255, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.14);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    osc.connect(g);
    this.route(g, false);
    osc.start(now);
    osc.stop(now + 0.17);
  };

  SoundEngine.prototype.playChainPop = function (index) {
    if (!this.ctx || this.muted || this.silenced) return;
    var now = this.ctx.currentTime;
    var f = PENTATONIC[Math.min(PENTATONIC.length - 1, this.lastPitchIndex + index + 1)];
    var osc = this.ctx.createOscillator();
    var g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f * 0.72, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.05, now + 0.055);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
    osc.connect(g);
    this.route(g, true);
    osc.start(now);
    osc.stop(now + 0.24);
  };

  SoundEngine.prototype.playHeartbeat = function () {
    if (!this.ctx || this.muted || this.silenced) return;
    var self = this;
    var now = this.ctx.currentTime;
    function beat(delay, startF, endF, vol) {
      var osc = self.ctx.createOscillator();
      var g = self.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startF, now + delay);
      osc.frequency.exponentialRampToValueAtTime(endF, now + delay + 0.09);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + 0.13);
      osc.connect(g);
      g.connect(self.dry);
      osc.start(now + delay);
      osc.stop(now + delay + 0.15);
    }
    beat(0, 68, 42, 0.24);
    beat(0.145, 58, 36, 0.16);
  };

  SoundEngine.prototype.playUiTap = function () {
    if (!this.ctx || this.muted || this.silenced) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.022);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(g);
    g.connect(this.dry);
    osc.start(now);
    osc.stop(now + 0.032);
  };

  SoundEngine.prototype.playMilestone = function () {
    if (!this.ctx || this.muted || this.silenced) return;
    var self = this;
    var now = this.ctx.currentTime;
    [880, 1174.66, 1567.98].forEach(function (f, i) {
      var o = self.ctx.createOscillator();
      var g = self.ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.001, now + i * 0.045);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.045 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.045 + 0.34);
      o.connect(g);
      self.route(g, true);
      o.start(now + i * 0.045);
      o.stop(now + i * 0.045 + 0.36);
    });
  };

  var AUDIO = new SoundEngine();

  /* ============================================================
     6. CANVAS & OPTICAL LAYER SETUP
     ============================================================ */
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  if (!ctx) {
    var fb = document.getElementById('boot-fallback-msg');
    if (fb) fb.textContent = '当前设备暂不支持 Canvas 2D 画面，请更新小红书后重试。';
    return;
  }

  // Dedicated 400x428 capture mirror centered on the optical orb so XHS note photos & MP4 fill edge-to-edge with zero letterboxing
  var captureCanvas = document.createElement('canvas');
  captureCanvas.width = 400;
  captureCanvas.height = 428;
  var captureCtx = captureCanvas.getContext('2d', { alpha: false });

  function syncCaptureCanvas() {
    var sw = canvas.width;
    var sh = canvas.height;
    if (!sw || !sh || !captureCtx) return;
    var cropW = Math.min(sw, Math.round(sh * (400 / 428)));
    var cropH = Math.min(sh, Math.round(cropW * (428 / 400)));
    var cxPx = ORB_CX * DPR;
    var cyPx = ORB_CY * DPR;
    var sx = Math.max(0, Math.min(sw - cropW, Math.round(cxPx - cropW * 0.5)));
    var sy = Math.max(0, Math.min(sh - cropH, Math.round(cyPx - cropH * 0.5)));
    captureCtx.drawImage(canvas, sx, sy, cropW, cropH, 0, 0, 400, 428);
  }

  var grainCanvas = document.createElement('canvas');
  grainCanvas.width = 128;
  grainCanvas.height = 128;
  var gctx = grainCanvas.getContext('2d');
  var gImg = gctx.createImageData(128, 128);
  for (var gi = 0; gi < gImg.data.length; gi += 4) {
    var gv = 128 + (Math.random() - 0.5) * 44;
    gImg.data[gi] = gv;
    gImg.data[gi + 1] = gv;
    gImg.data[gi + 2] = gv;
    gImg.data[gi + 3] = 11;
  }
  gctx.putImageData(gImg, 0, 0);
  var grainPattern = null;

  var W = 390, H = 844, DPR = 1;
  var ORB_CX = 195, ORB_CY = 435, ORB_R = 112;
  var LAYOUT_SAFE_TOP = 0;
  var LAYOUT_SAFE_BOTTOM = 0;
  var LAYOUT_CAPSULE_BOTTOM = 0;

  function applyWindowMetrics(winInfo) {
    if (!winInfo || typeof winInfo !== 'object') return;
    var rootStyle = document.documentElement.style;
    var safeArea = winInfo.safeArea || {};
    var winH = Number(winInfo.windowHeight) || window.innerHeight || H;
    var winW = Number(winInfo.windowWidth) || window.innerWidth || W;
    var statusH = Number(winInfo.statusBarHeight) || 0;
    var safeTop = Math.max(statusH, Number(safeArea.top) || 0);
    var safeBot = safeArea.bottom ? Math.max(0, winH - Number(safeArea.bottom)) : 0;

    LAYOUT_SAFE_TOP = safeTop;
    LAYOUT_SAFE_BOTTOM = safeBot;
    if (safeTop > 0) rootStyle.setProperty('--safe-top', Math.round(safeTop) + 'px');
    if (safeBot > 0) rootStyle.setProperty('--safe-bottom', Math.round(safeBot) + 'px');

    var mb = winInfo.menuButtons || {};
    var cap = mb.capsule || mb.share || mb.me || null;
    if (cap && Number(cap.width) > 0 && Number(cap.height) > 0) {
      var capTop = Number(cap.top) || safeTop + 6;
      var capBot = Number(cap.bottom) || (capTop + Number(cap.height));
      var capLeft = Number(cap.left) || (winW - Number(cap.width) - 12);
      var rightReserve = Math.max(14, Math.ceil(winW - capLeft + 10));
      LAYOUT_CAPSULE_BOTTOM = capBot;

      var spacer = document.getElementById('capsule-spacer');
      if (winW >= 340 && capLeft >= winW * 0.65) {
        // Align SCORE & Timer horizontally with the Xiaohongshu capsule and keep top-right strictly empty
        var hudY = Math.max(safeTop + 6, Math.round(capTop - 4));
        rootStyle.setProperty('--hud-top-y', hudY + 'px');
        rootStyle.setProperty('--hud-right-pad', '14px');
        rootStyle.setProperty('--hud-sub-y', Math.round(Math.max(capBot, hudY + 46) + 8) + 'px');
        if (spacer) spacer.style.minWidth = rightReserve + 'px';
      } else {
        // Ultra-narrow screen: drop HUD cleanly below the capsule bar
        var dropY = Math.round(capBot + 8);
        rootStyle.setProperty('--hud-top-y', dropY + 'px');
        rootStyle.setProperty('--hud-right-pad', '14px');
        rootStyle.setProperty('--hud-sub-y', (dropY + 54) + 'px');
        if (spacer) spacer.style.minWidth = '16px';
      }
    } else if (safeTop > 0) {
      rootStyle.setProperty('--hud-top-y', Math.round(safeTop + 8) + 'px');
      rootStyle.setProperty('--hud-sub-y', Math.round(safeTop + 64) + 'px');
    }
    resize();
  }

  function resize() {
    syncAppHeight();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    grainPattern = ctx.createPattern(grainCanvas, 'repeat');

    var topClear = Math.max(LAYOUT_CAPSULE_BOTTOM + 68, LAYOUT_SAFE_TOP + 126, H < 600 ? 84 : 132);
    var botClear = LAYOUT_SAFE_BOTTOM + (H < 600 ? 64 : 96);
    var availH = Math.max(140, H - topClear - botClear);
    ORB_CX = W * 0.5;
    ORB_CY = topClear + availH * 0.5;
    // Always keep orb + outer 1.26x tension ring cleanly inside both width and safe vertical space
    ORB_R = Math.max(54, Math.min(W * 0.295, availH * 0.365, 146));
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Hide static boot placeholder once canvas is live
  var bootPlaceholder = document.getElementById('boot-placeholder');
  var bootFallbackMsg = document.getElementById('boot-fallback-msg');
  if (bootPlaceholder) bootPlaceholder.classList.add('ready');
  if (bootFallbackMsg) bootFallbackMsg.classList.add('ready');

  /* ============================================================
     7. GAME STATE & SOFTBODY PHYSICS
     ============================================================ */
  var N = CONFIG.SOFTBODY_NODES;
  var softR = new Float32Array(N);
  var softV = new Float32Array(N);

  var internalSpecks = [];
  for (var si = 0; si < CONFIG.INTERNAL_SPECKS; si++) {
    internalSpecks.push({
      angle: (si / CONFIG.INTERNAL_SPECKS) * Math.PI * 2 + Math.random() * 0.4,
      dist: 0.16 + Math.random() * 0.68,
      size: 1.2 + Math.random() * 3.0,
      speed: (Math.random() - 0.5) * 0.45,
      alpha: 0.25 + Math.random() * 0.55,
      isBubble: si % 4 === 0
    });
  }

  var bgBokeh = [];
  for (var bi = 0; bi < CONFIG.BG_BOKEH; bi++) {
    bgBokeh.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 18 + Math.random() * 48,
      vx: (Math.random() - 0.5) * 9,
      vy: -4 - Math.random() * 8,
      alpha: 0.03 + Math.random() * 0.055
    });
  }

  var particles = [];
  var rings = [];
  var floatTexts = [];

  var STATE = {
    phase: 'ready',
    gateCleared: false,
    gateChecking: false,
    sessionVotedOrNudged: false,
    timeLeft: CONFIG.ROUND_SECONDS,
    elapsed: 0,
    score: 0,
    displayScore: 0,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    fever: false,
    snaps: 0,
    legendaryHits: 0,
    rareHits: 0,
    critHits: 0,
    chainHits: 0,
    secretHit: false,
    dailyHit: false,

    dryRare: 0,
    dryLeg: 0,
    firstGameGuaranteedUsed: false,

    chainCooldown: 0,
    satellites: [],

    ddaOffset: 0,
    consecutiveMisses: 0,
    consecutiveHits: 0,

    gambleTriggered: false,
    gambleActive: false,
    gambleTimer: 0,
    gambleSnapsNeeded: 0,
    gambleStake: 0,
    gambleWon: false,
    gambleModalTimer: null,

    reviveUsed: false,
    reviveCountdown: CONFIG.REVIVE_COUNTDOWN,

    currentMat: CORE_MATERIALS[0],
    currentIsChain: false,
    nextMat: CORE_MATERIALS[1],
    nextTierHint: 'common',
    nextIsChain: false,

    roundNewMaterials: {},
    roundCollectedMaterials: {},
    roundNewAchievements: [],
    recordBroken: false,
    ghostTarget: 0,
    ghostPassed: false,

    // Notes highlight & quote state
    justHighlight: false,
    lastHeadline: '星云捏捏 · 30秒解压',
    lastDetail: '按住任意位置向外拖拉',
    roundQuotes: [],
    quoteIndex: 0,
    notesReady: false,

    dragging: false,
    pointerId: null,
    snappedInThisStroke: false,
    postSnapCool: 0,
    anchorX: 0,
    anchorY: 0,
    pointerX: 0,
    pointerY: 0,
    pullAngle: 0,
    pullDist: 0,
    pullProgress: 0,
    smoothPullX: 0,
    smoothPullY: 0,
    lightOffsetX: 0,
    lightOffsetY: 0,

    shakeMag: 0,
    flashAlpha: 0,
    flashColor: '#FFFFFF',
    prismSweep: 0,
    orbScale: 1,
    orbScaleVel: 0,
    lastUrgentSec: 6,
    nowSec: 0,
    hasInteracted: false,
    rafId: 0
  };

  /* ============================================================
     8. DOM REFERENCES
     ============================================================ */
  var dom = {
    scorePill: document.getElementById('score-pill'),
    scoreVal: document.getElementById('hud-score'),
    multVal: document.getElementById('hud-mult'),
    timerPill: document.getElementById('timer-pill'),
    timerVal: document.getElementById('hud-timer'),
    gamesBtn: document.getElementById('games-btn'),
    soundBtn: document.getElementById('sound-btn'),
    iconSoundOn: document.getElementById('icon-sound-on'),
    iconSoundOff: document.getElementById('icon-sound-off'),
    voteBtn: document.getElementById('vote-btn'),
    passBtn: document.getElementById('pass-btn'),
    comboCluster: document.getElementById('combo-cluster'),
    comboNum: document.getElementById('combo-num'),
    comboTag: document.getElementById('combo-tag'),
    comboBarFill: document.getElementById('combo-bar-fill'),
    comboNearHint: document.getElementById('combo-near-hint'),
    gambleBanner: document.getElementById('gamble-banner'),
    islandToast: document.getElementById('island-toast'),
    islandDot: document.getElementById('island-dot'),
    islandText: document.getElementById('island-text'),
    ghostRail: document.getElementById('ghost-rail'),
    ghostFill: document.getElementById('ghost-fill'),
    ghostLabel: document.getElementById('ghost-label'),
    whisperCue: document.getElementById('whisper-cue'),
    nextHookPill: document.getElementById('next-hook-pill'),
    nextHookOrb: document.getElementById('next-hook-orb'),
    nextHookText: document.getElementById('next-hook-text'),
    feverAura: document.getElementById('fever-aura'),
    urgencyVignette: document.getElementById('urgency-vignette'),

    gambleModal: document.getElementById('gamble-modal'),
    gambleSafeVal: document.getElementById('gamble-safe-val'),
    gambleRiskVal: document.getElementById('gamble-risk-val'),
    btnGambleSafe: document.getElementById('btn-gamble-safe'),
    btnGambleRisk: document.getElementById('btn-gamble-risk'),

    reviveModal: document.getElementById('revive-modal'),
    reviveArc: document.getElementById('revive-arc'),
    reviveCount: document.getElementById('revive-count'),
    reviveTitle: document.getElementById('revive-title'),
    reviveDesc: document.getElementById('revive-desc'),
    btnReviveGo: document.getElementById('btn-revive-go'),
    btnReviveSkip: document.getElementById('btn-revive-skip'),

    posterModal: document.getElementById('poster-modal'),
    posterCard: document.getElementById('poster-card'),
    posterBadges: document.getElementById('poster-badges'),
    posterScore: document.getElementById('poster-score'),
    posterRank: document.getElementById('poster-rank'),
    posterRecordDelta: document.getElementById('poster-record-delta'),
    posterMaxCombo: document.getElementById('poster-max-combo'),
    posterRelease: document.getElementById('poster-release'),
    posterSnaps: document.getElementById('poster-snaps'),
    codexProgress: document.getElementById('codex-progress'),
    codexNearMiss: document.getElementById('codex-near-miss'),
    codexGrid: document.getElementById('codex-grid'),
    posterAchRow: document.getElementById('poster-ach-row'),
    posterQuote: document.getElementById('poster-quote'),
    posterQuoteBox: document.getElementById('poster-quote-box'),
    posterVoteNudge: document.getElementById('poster-vote-nudge'),
    posterDailyNote: document.getElementById('poster-daily-note'),
    posterDate: document.getElementById('poster-date'),
    posterActions: document.getElementById('poster-actions'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnXhsVideo: document.getElementById('btn-xhs-video'),
    videoBtnSub: document.getElementById('video-btn-sub'),
    btnXhsPhotos: document.getElementById('btn-xhs-photos'),
    btnXhsComment: document.getElementById('btn-xhs-comment'),
    btnNextQuote: document.getElementById('btn-next-quote'),
    btnCleanShot: document.getElementById('btn-clean-shot'),
    btnFeedback: document.getElementById('btn-feedback'),
    screenshotToast: document.getElementById('screenshot-toast')
  };

  var toastTimer = null;
  function showIslandToast(text, color, duration) {
    var col = color || '#7CE2FF';
    dom.islandText.textContent = text;
    dom.islandDot.style.background = col;
    dom.islandDot.style.boxShadow = '0 0 10px ' + col;
    dom.islandToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      dom.islandToast.classList.remove('show');
    }, duration || 2200);
  }

  function syncMuteUI() {
    dom.soundBtn.classList.toggle('muted', AUDIO.muted);
    dom.iconSoundOn.style.display = AUDIO.muted ? 'none' : 'block';
    dom.iconSoundOff.style.display = AUDIO.muted ? 'block' : 'none';
  }

  /* ============================================================
     9. XHS-KIT INTEGRATION (Games, Gate, Pass, Notes, Comments)
     ============================================================ */
  function drawNoteOverlay(c, s) {
    // Custom Apple-grade obsidian-glass overlay on 400x760 note video frame
    c.fillStyle = '#0D111B';
    c.fillRect(0, 0, 400, 116);
    c.fillRect(0, 544, 400, 216);

    // Subtle top accent bar & brand
    var topG = c.createLinearGradient(0, 0, 400, 116);
    topG.addColorStop(0, '#182135');
    topG.addColorStop(1, '#0C101A');
    c.fillStyle = topG;
    c.fillRect(0, 0, 400, 116);

    c.fillStyle = 'rgba(124, 226, 255, 0.78)';
    c.font = '700 12px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.textAlign = 'center';
    c.fillText('NEBULA GEL · 手感实验室', 200, 34);

    c.fillStyle = '#FFFFFF';
    c.font = '800 32px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText('星云捏捏', 200, 76);

    c.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, 115.5);
    c.lineTo(400, 115.5);
    c.moveTo(0, 544.5);
    c.lineTo(400, 544.5);
    c.stroke();

    // Bottom frosted summary card
    c.fillStyle = 'rgba(255, 255, 255, 0.07)';
    c.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(34, 566);
    c.lineTo(366, 566);
    c.quadraticCurveTo(382, 566, 382, 582);
    c.lineTo(382, 722);
    c.quadraticCurveTo(382, 738, 366, 738);
    c.lineTo(34, 738);
    c.quadraticCurveTo(18, 738, 18, 722);
    c.lineTo(18, 582);
    c.quadraticCurveTo(18, 566, 34, 566);
    c.closePath();
    c.fill();
    c.stroke();

    // Pill tag
    c.fillStyle = s.over ? '#F3D28B' : '#7CE2FF';
    c.font = '700 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(s.over ? '✦ 30秒解压战报' : '✦ 30秒极限拖拉中', 200, 598);

    var line = String(s.headline || '星云捏捏 · 解压上头');
    var det = String(s.detail || '按住拖拉星云凝胶');
    c.fillStyle = '#FFFFFF';
    c.font = '800 ' + Math.min(26, Math.floor(330 / Math.max(6, line.length))) + 'px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(line, 200, 648);

    c.fillStyle = 'rgba(220, 232, 252, 0.78)';
    c.font = '600 ' + Math.min(16, Math.floor(340 / Math.max(8, det.length))) + 'px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(det, 200, 692);
  }

  function initXhsKit() {
    if (!window.XHSKit || typeof window.XHSKit.create !== 'function') return;
    KIT = window.XHSKit.create({
      canvas: captureCanvas,
      recordAudio: function (stream) {
        if (!AUDIO.master || !AUDIO.ctx || typeof AUDIO.ctx.createMediaStreamDestination !== 'function') {
          return null;
        }
        try {
          var target = AUDIO.ctx.createMediaStreamDestination();
          AUDIO.master.connect(target);
          var tracks = target.stream.getAudioTracks();
          if (tracks && tracks[0]) stream.addTrack(tracks[0]);
          var tick = function () {};
          tick.stop = function () {
            try { AUDIO.master.disconnect(target); } catch (e) {}
          };
          return tick;
        } catch (e) {
          return null;
        }
      },
      start: function () {
        STATE.gateCleared = true;
        if (STATE.phase === 'ended') {
          resetRound();
          STATE.gateCleared = true;
        }
      },
      save: persistSaveAsync,
      silence: function () { AUDIO.setSilenced(true); },
      resume: function () { AUDIO.setSilenced(false); },
      onUnlock: function () {
        STATE.gateCleared = true;
        showIslandToast('✦ 通行证已永久生效', '#FFE296', 2400);
      },
      overlay: drawNoteOverlay
    });
    if (dom.passBtn) dom.passBtn.style.display = (KIT && KIT.pass) ? '' : 'none';
    if (dom.voteBtn) dom.voteBtn.style.display = (KIT && KIT.comments) ? '' : 'none';
    if (dom.gamesBtn) dom.gamesBtn.style.display = (KIT && KIT.games) ? '' : 'none';
  }

  function runWithGate(callback) {
    if (KIT && KIT.gate && typeof KIT.gate.enter === 'function') {
      if (STATE.gateChecking) return;
      STATE.gateChecking = true;
      Promise.resolve(KIT.gate.enter(function (info) {
        STATE.gateChecking = false;
        STATE.gateCleared = true;
        callback(info);
      })).then(function () {
        STATE.gateChecking = false;
      }, function () {
        STATE.gateChecking = false;
      });
    } else {
      STATE.gateCleared = true;
      callback({});
    }
  }

  function setNoteButtonsEnabled(ready) {
    STATE.notesReady = Boolean(ready);
    var disabled = !STATE.notesReady || !(KIT && KIT.notes);
    dom.btnXhsVideo.disabled = disabled;
    dom.btnXhsPhotos.disabled = disabled;
    dom.btnXhsComment.disabled = disabled || !(KIT && KIT.comments);
  }

  // Top & bottom XHS-Kit entry controls
  dom.gamesBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  dom.gamesBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.unlock();
    AUDIO.playUiTap();
    if (KIT && KIT.games) KIT.games.open();
  });

  dom.soundBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  dom.soundBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.unlock();
    AUDIO.setMuted(!AUDIO.muted);
    syncMuteUI();
    if (!AUDIO.muted) AUDIO.playUiTap();
  });

  dom.voteBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  dom.voteBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.unlock();
    AUDIO.playUiTap();
    STATE.sessionVotedOrNudged = true;
    if (KIT && KIT.comments) KIT.comments.vote();
  });

  dom.passBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  dom.passBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.unlock();
    AUDIO.playUiTap();
    if (KIT && KIT.pass) KIT.pass.open();
  });

  /* ============================================================
     10. TIER ROLLER, PITY, NEXT HOOK & ACHIEVEMENTS
     ============================================================ */
  function rollNextSpec(upcomingSnapIndex) {
    var tier = 'common';
    var isFirstGuarantee = !STATE.firstGameGuaranteedUsed &&
      STATE.nextTierHint !== 'legendary' &&
      upcomingSnapIndex === CONFIG.FIRST_GAME_GUARANTEE_SNAP;

    if (isFirstGuarantee || STATE.dryLeg + 1 >= CONFIG.HARD_PITY_LEGENDARY) {
      tier = 'legendary';
    } else if (STATE.dryRare + 1 >= CONFIG.HARD_PITY_RARE) {
      tier = Math.random() < 0.22 ? 'legendary' : 'rare';
    } else {
      var extraDry = Math.max(0, STATE.dryRare - CONFIG.SOFT_PITY_START + 1);
      var ddaLuck = STATE.ddaOffset > 0.05 ? 0.025 : 0;
      var pSecret = CONFIG.PROB_SECRET;
      var pLeg = Math.min(0.32, CONFIG.PROB_LEGENDARY + extraDry * CONFIG.SOFT_PITY_LEG_INC + ddaLuck * 0.4);
      var pRare = Math.min(0.65, CONFIG.PROB_RARE + extraDry * CONFIG.SOFT_PITY_RARE_INC + ddaLuck);
      var r = Math.random();
      if (r < pSecret) tier = 'secret';
      else if (r < pSecret + pLeg) tier = 'legendary';
      else if (r < pSecret + pLeg + pRare) tier = 'rare';
      else tier = 'common';
    }

    var mat;
    if (tier === 'secret') {
      mat = SECRET_MATERIAL;
    } else if (tier === 'legendary') {
      mat = CORE_MATERIALS[7];
    } else if (tier === 'rare') {
      var rares = CORE_MATERIALS.filter(function (m) { return m.tier === 'rare'; }).concat([DAILY_MATERIAL]);
      mat = Math.random() < 0.34 ? DAILY_MATERIAL : rares[Math.floor(Math.random() * rares.length)];
    } else {
      var commons = CORE_MATERIALS.filter(function (m) { return m.tier === 'common'; });
      var filtered = commons.filter(function (m) { return m.id !== STATE.currentMat.id; });
      mat = filtered[Math.floor(Math.random() * filtered.length)] || commons[0];
    }

    var canChain = STATE.chainCooldown <= 0 && upcomingSnapIndex >= 2 && tier !== 'secret';
    var isChain = canChain && Math.random() < CONFIG.CHAIN_PROB;
    return { mat: mat, tier: tier, isChain: isChain };
  }

  function updateNextHookUI() {
    var m = STATE.nextMat;
    dom.nextHookPill.className = 'ng-glass';
    dom.nextHookOrb.style.background = m.swatch;
    if (STATE.nextIsChain) {
      dom.nextHookPill.classList.add('chain');
      dom.nextHookText.innerHTML = '下一颗 · <strong>星核连锁 · ' + m.name + '</strong>';
    } else if (STATE.nextTierHint === 'secret') {
      dom.nextHookPill.classList.add('rare');
      dom.nextHookOrb.style.background = 'radial-gradient(circle at 30% 25%, #FFFFFF, #9CEAFF 55%, #5C549E)';
      dom.nextHookText.innerHTML = '下一颗 · <strong>未知棱光波动…</strong>';
    } else if (STATE.nextTierHint === 'legendary') {
      dom.nextHookPill.classList.add('legendary');
      dom.nextHookText.innerHTML = '下一颗 · <strong>✦ 传说 · ' + m.name + '</strong>';
    } else if (STATE.nextTierHint === 'rare') {
      dom.nextHookPill.classList.add('rare');
      dom.nextHookText.innerHTML = '下一颗 · <strong>' + (m.isDaily ? '限定 · ' : '') + m.name + '</strong>';
    } else {
      dom.nextHookText.innerHTML = '下一颗 · <strong>' + m.name + '</strong>';
    }
  }

  function spawnSatellites(active) {
    STATE.satellites = [];
    if (!active) return;
    for (var i = 0; i < CONFIG.CHAIN_COUNT; i++) {
      STATE.satellites.push({
        angle: (i / CONFIG.CHAIN_COUNT) * Math.PI * 2 + 0.4,
        orbitR: ORB_R * 1.38 + (i % 2) * 10,
        r: 14 + (i % 2) * 3,
        speed: 0.9 + i * 0.16,
        alive: true
      });
    }
  }

  function unlockMaterial(mat) {
    STATE.roundCollectedMaterials[mat.id] = true;
    if (!SAVE.unlocked.includes(mat.id)) {
      SAVE.unlocked.push(mat.id);
      STATE.roundNewMaterials[mat.id] = true;
      persistSaveAsync();
      var label = mat.isSecret
        ? ('✧ 隐藏彩蛋发现 · ' + mat.name)
        : (mat.isDaily ? ('✦ 解锁今日限定 · ' + mat.name) : ('✦ 图鉴新收录 · ' + mat.name));
      showIslandToast(label, mat.stops[1], 2400);
    }
    if (SAVE.unlocked.length >= 5) grantAchievement('collector_5');
  }

  function grantAchievement(id) {
    if (SAVE.achievements.includes(id)) return;
    var def = null;
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
      if (ACHIEVEMENTS[i].id === id) { def = ACHIEVEMENTS[i]; break; }
    }
    if (!def) return;
    SAVE.achievements.push(id);
    STATE.roundNewAchievements.push(def);
    persistSaveAsync();
    showIslandToast('★ 成就解锁 · ' + def.name, '#F5D488', 2400);
    AUDIO.playMilestone();
  }

  /* ============================================================
     11. DIFFICULTY CURVE & THRESHOLD
     ============================================================ */
  function getStretchThreshold() {
    var base = Math.max(80, Math.min(110, W * 0.245));
    var phaseMult = 1.0;
    if (STATE.elapsed < CONFIG.PHASE1_END) phaseMult = 0.90;
    else if (STATE.elapsed < CONFIG.PHASE2_END) phaseMult = 1.08;
    else phaseMult = 0.98;
    return base * phaseMult * (1 + STATE.ddaOffset);
  }

  function getComboTimeout() {
    return CONFIG.COMBO_TIMEOUT_SEC + (STATE.ddaOffset < 0 ? Math.abs(STATE.ddaOffset) * 0.8 : 0);
  }

  function getCurrentMultiplier() {
    var comboMult = Math.min(CONFIG.COMBO_MULT_CAP, 1 + Math.max(0, STATE.combo - 1) * CONFIG.COMBO_STEP_MULT);
    var feverMult = STATE.fever ? CONFIG.FEVER_MULT : 1;
    var gambleMult = STATE.gambleActive ? CONFIG.GAMBLE_MULT : 1;
    return comboMult * feverMult * gambleMult;
  }

  /* ============================================================
     12. PARTICLES, SHOCKWAVES & FLOATING TYPOGRAPHY
     ============================================================ */
  function spawnBurst(x, y, mat, tier, isCrit) {
    var count = tier === 'secret' ? 38 : (tier === 'legendary' ? 32 : (tier === 'rare' ? 24 : (isCrit ? 22 : 16)));
    var secretCols = ['#FFFFFF', '#98EEFF', '#DFB6FF', '#FFE6A8'];
    for (var i = 0; i < count; i++) {
      if (particles.length >= CONFIG.MAX_PARTICLES) particles.shift();
      var ang = Math.random() * Math.PI * 2;
      var depth = i % 5 === 0 ? 'fg' : (i % 3 === 0 ? 'bg' : 'mid');
      var spd = depth === 'fg'
        ? (220 + Math.random() * 260)
        : (depth === 'mid' ? (120 + Math.random() * 220) : (60 + Math.random() * 110));
      var color = tier === 'secret' ? secretCols[i % 4] : mat.stops[i % 3];
      particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd + Math.cos(STATE.pullAngle) * 55,
        vy: Math.sin(ang) * spd + Math.sin(STATE.pullAngle) * 55 - 24,
        r: depth === 'fg' ? (9 + Math.random() * 7) : (depth === 'mid' ? (3.5 + Math.random() * 4.5) : (1.5 + Math.random() * 2.2)),
        color: color,
        depth: depth,
        life: 1,
        decay: depth === 'fg' ? (1.45 + Math.random() * 0.5) : (1.1 + Math.random() * 0.65)
      });
    }

    rings.push({
      x: x, y: y,
      r: ORB_R * 0.55,
      maxR: tier === 'legendary' || tier === 'secret' ? Math.max(W, H) * 0.62 : ORB_R * 2.35,
      alpha: tier === 'legendary' || tier === 'secret' ? 0.85 : 0.55,
      lineW: tier === 'legendary' || tier === 'secret' ? 3.5 : 2.0,
      color: tier === 'secret' ? '#FFFFFF' : mat.stops[1]
    });
    if (tier === 'legendary' || tier === 'secret') {
      rings.push({
        x: x, y: y,
        r: ORB_R * 0.25,
        maxR: Math.max(W, H) * 0.48,
        alpha: 0.65,
        lineW: 1.8,
        color: '#FFF6D8'
      });
    }
  }

  function addFloatText(x, y, text, sub, color, big) {
    floatTexts.push({
      x: Math.max(66, Math.min(W - 66, x)),
      y: Math.max(130, Math.min(H - 130, y)),
      vy: big ? -76 : -62,
      text: text,
      sub: sub || '',
      color: color || '#FFFFFF',
      big: Boolean(big),
      age: 0,
      life: big ? 1.15 : 0.88
    });
  }

  /* ============================================================
     13. CORE SNAP, CHAIN REACTION, COMBO & GREEDY GAMBLE
     ============================================================ */
  function updateComboHUD(pop) {
    if (STATE.combo > 0) {
      dom.comboCluster.classList.add('active');
      dom.comboCluster.classList.toggle('fever', STATE.fever);
      dom.comboNum.textContent = '×' + STATE.combo;
      dom.comboTag.textContent = STATE.fever ? 'FEVER 2×' : 'COMBO';
      dom.comboNearHint.classList.toggle('show', !STATE.fever && STATE.combo === CONFIG.FEVER_COMBO - 1);
      if (pop) {
        dom.comboCluster.classList.remove('pop');
        void dom.comboCluster.offsetWidth;
        dom.comboCluster.classList.add('pop');
        setTimeout(function () { dom.comboCluster.classList.remove('pop'); }, 150);
      }
    } else {
      dom.comboCluster.classList.remove('active', 'fever', 'pop');
      dom.comboNearHint.classList.remove('show');
    }

    var mult = getCurrentMultiplier();
    dom.multVal.textContent = mult.toFixed(1) + '×';
    dom.multVal.classList.toggle('show', mult > 1.05);
    dom.multVal.classList.toggle('fever', STATE.fever && !STATE.gambleActive);
    dom.multVal.classList.toggle('gamble', STATE.gambleActive);
    dom.feverAura.classList.toggle('active', STATE.fever);
  }

  function updateGhostRail() {
    if (STATE.ghostTarget <= 0) {
      dom.ghostRail.classList.remove('show');
      return;
    }
    dom.ghostRail.classList.add('show');
    var ratio = STATE.score / STATE.ghostTarget;
    var fillPct = Math.min(100, ratio * 84);
    dom.ghostFill.style.height = fillPct + '%';

    var diff = STATE.ghostTarget - STATE.score;
    var prefix = FRIEND_BEAT > 0 && STATE.ghostTarget === FRIEND_BEAT ? '好友' : '纪录';
    if (diff > 0) {
      var isNear = diff <= STATE.ghostTarget * 0.16;
      dom.ghostRail.classList.toggle('near', isNear);
      dom.ghostRail.classList.remove('passed');
      dom.ghostLabel.textContent = isNear ? ('差 ' + diff + ' 破' + prefix + '!') : ('差 ' + diff);
    } else {
      dom.ghostRail.classList.remove('near');
      dom.ghostRail.classList.add('passed');
      dom.ghostLabel.textContent = '超越 +' + Math.abs(diff);
      if (!STATE.ghostPassed) {
        STATE.ghostPassed = true;
        STATE.recordBroken = STATE.score > SAVE.bestScore && SAVE.bestScore > 0;
        showIslandToast(FRIEND_BEAT > 0 ? '✦ 已超越好友挑战分！' : '✦ 刷新历史最高纪录！', '#FFE092', 2200);
        AUDIO.playMilestone();
        haptic('rare');
        if (STATE.recordBroken) grantAchievement('new_record');
      }
    }
  }

  function breakCombo(reasonText) {
    var hadCombo = STATE.combo > 0;
    STATE.combo = 0;
    STATE.comboTimer = 0;
    STATE.fever = false;
    STATE.consecutiveHits = 0;
    STATE.consecutiveMisses += 1;

    if (STATE.consecutiveMisses >= 2) {
      STATE.ddaOffset = Math.max(CONFIG.DDA_MIN, STATE.ddaOffset - 0.10);
      STATE.consecutiveMisses = 0;
    }

    if (STATE.gambleActive) {
      STATE.gambleActive = false;
      dom.gambleBanner.classList.remove('show');
      var loss = Math.round(STATE.gambleStake * 0.5);
      STATE.score = Math.max(0, STATE.score - loss);
      addFloatText(ORB_CX, ORB_CY - ORB_R * 0.8, '狂冲中断 -' + loss, '押注回撤', '#FF8F9A', true);
    } else if (reasonText) {
      addFloatText(ORB_CX, ORB_CY - ORB_R * 0.65, reasonText, '', 'rgba(255,224,162,0.92)', false);
    }

    if (hadCombo) AUDIO.playRecoil(true);
    updateComboHUD(false);
    updateGhostRail();
  }

  function triggerChainCascade(mat) {
    STATE.chainCooldown = CONFIG.CHAIN_COOLDOWN_SEC;
    STATE.chainHits += 1;
    STATE.justHighlight = true;
    grantAchievement('chain_boom');

    var sats = STATE.satellites.slice();
    STATE.satellites = [];
    sats.forEach(function (sat, idx) {
      setTimeout(function () {
        if (STATE.phase !== 'playing') return;
        var sx = ORB_CX + Math.cos(sat.angle) * sat.orbitR;
        var sy = ORB_CY + Math.sin(sat.angle) * sat.orbitR;
        STATE.combo += 1;
        STATE.maxCombo = Math.max(STATE.maxCombo, STATE.combo);
        STATE.comboTimer = getComboTimeout();
        if (!STATE.fever && STATE.combo >= CONFIG.FEVER_COMBO) {
          STATE.fever = true;
          grantAchievement('fever_enter');
        }
        var pts = Math.round(CONFIG.PTS_CHAIN_BUBBLE * getCurrentMultiplier());
        STATE.score += pts;
        spawnBurst(sx, sy, mat, 'rare', false);
        addFloatText(sx, sy - 16, '+' + pts, '连锁晶爆', '#A8F2FF', false);
        AUDIO.playChainPop(idx);
        haptic('light');
        STATE.shakeMag = Math.max(STATE.shakeMag, 4.5);
        STATE.lastHeadline = '星核连锁引爆！';
        STATE.lastDetail = '得分 ' + fmtNum(STATE.score) + ' · ' + STATE.combo + ' 连击';
        updateComboHUD(true);
        updateGhostRail();
      }, (idx + 1) * 90);
    });
  }

  function executeSnap() {
    var mat = STATE.currentMat;
    var tier = mat.isSecret ? 'secret' : (mat.tier || 'common');
    var wasChain = STATE.currentIsChain;

    STATE.snaps += 1;
    STATE.combo += 1;
    STATE.maxCombo = Math.max(STATE.maxCombo, STATE.combo);
    STATE.comboTimer = getComboTimeout();
    STATE.consecutiveMisses = 0;
    STATE.consecutiveHits += 1;

    if (STATE.consecutiveHits >= 5) {
      STATE.ddaOffset = Math.min(CONFIG.DDA_MAX, STATE.ddaOffset + 0.07);
      STATE.consecutiveHits = 0;
    }

    if (!STATE.fever && STATE.combo >= CONFIG.FEVER_COMBO) {
      STATE.fever = true;
      STATE.justHighlight = true;
      grantAchievement('fever_enter');
      showIslandToast('✦ 进入狂热状态 · 得分 2×', '#8CEBFF', 1800);
    }

    if (tier === 'legendary' || tier === 'secret') {
      STATE.dryLeg = 0;
      STATE.dryRare = 0;
      STATE.firstGameGuaranteedUsed = true;
      STATE.justHighlight = true;
    } else if (tier === 'rare') {
      STATE.dryRare = 0;
      STATE.dryLeg += 1;
      STATE.justHighlight = true;
    } else {
      STATE.dryRare += 1;
      STATE.dryLeg += 1;
    }

    var isCrit = tier === 'common' && Math.random() < CONFIG.PROB_COMMON_CRIT;
    if (isCrit) {
      STATE.critHits += 1;
      STATE.justHighlight = true;
    }
    if (tier === 'rare') STATE.rareHits += 1;
    if (tier === 'legendary') STATE.legendaryHits += 1;
    if (tier === 'secret') STATE.secretHit = true;
    if (mat.isDaily) STATE.dailyHit = true;

    var basePts = CONFIG.PTS_COMMON;
    if (tier === 'rare') basePts = CONFIG.PTS_RARE;
    else if (tier === 'legendary') basePts = CONFIG.PTS_LEGENDARY;
    else if (tier === 'secret') basePts = CONFIG.PTS_SECRET;
    if (isCrit) basePts *= 2;

    var earned = Math.round(basePts * getCurrentMultiplier());
    STATE.score += earned;

    if (STATE.gambleActive) {
      STATE.gambleSnapsNeeded -= 1;
      if (STATE.gambleSnapsNeeded <= 0) {
        var jackpot = STATE.gambleStake * 2;
        STATE.score += jackpot;
        STATE.gambleActive = false;
        STATE.gambleWon = true;
        STATE.justHighlight = true;
        dom.gambleBanner.classList.remove('show');
        grantAchievement('gamble_win');
        addFloatText(ORB_CX, ORB_CY - ORB_R * 0.95, '狂冲大胜 +' + jackpot, '2× 红利兑现!', '#FFE299', true);
        AUDIO.playMilestone();
        haptic('legendary');
      }
    }

    unlockMaterial(mat);
    if (STATE.snaps === 1) grantAchievement('first_snap');
    if (STATE.combo >= 8) grantAchievement('combo_8');
    if (tier === 'legendary') grantAchievement('legendary_hit');

    var burstX = ORB_CX + Math.cos(STATE.pullAngle) * (ORB_R * 0.85);
    var burstY = ORB_CY + Math.sin(STATE.pullAngle) * (ORB_R * 0.85);
    spawnBurst(burstX, burstY, mat, tier, isCrit);

    var subLabel = '';
    var txtColor = '#FFFFFF';
    var isBig = false;
    if (tier === 'secret') {
      subLabel = '✧ 隐藏彩蛋 · ' + mat.name;
      isBig = true;
      STATE.prismSweep = 1.0;
      STATE.lastHeadline = '0.8% 隐藏彩蛋《零点棱镜》！';
    } else if (tier === 'legendary') {
      subLabel = '✦ 传说大奖 · ' + mat.name;
      txtColor = '#FFE4A0';
      isBig = true;
      STATE.lastHeadline = '拉出传说《鎏金星砂》！';
    } else if (tier === 'rare') {
      subLabel = (mat.isDaily ? '今日限定 · ' : '稀有 · ') + mat.name;
      txtColor = mat.stops[1];
      isBig = true;
      STATE.lastHeadline = (mat.isDaily ? '抓到今日限定《' : '绽裂稀有《') + mat.name + '》';
    } else if (isCrit) {
      subLabel = '暴击 ×2!';
      txtColor = '#B6F2FF';
      isBig = true;
      STATE.lastHeadline = '触发双倍暴击！';
    } else {
      STATE.lastHeadline = STATE.fever ? ('狂热 ' + STATE.combo + ' 连击飙分！') : ('拉爆《' + mat.name + '》');
    }
    STATE.lastDetail = '得分 ' + fmtNum(STATE.score) + ' · ' + STATE.combo + ' 连击';
    addFloatText(burstX, burstY - 12, '+' + earned, subLabel, txtColor, isBig);

    for (var i = 0; i < N; i++) {
      var a = (i / N) * Math.PI * 2;
      var diff = Math.atan2(Math.sin(a - STATE.pullAngle), Math.cos(a - STATE.pullAngle));
      var lobe = Math.exp(-(diff * diff) / 0.45);
      softV[i] -= lobe * 520;
      softV[i] += (1 - lobe) * 160;
    }
    STATE.orbScale = 0.84;
    STATE.orbScaleVel = 5.4;

    if (tier === 'secret' || tier === 'legendary') {
      STATE.shakeMag = 11;
      STATE.flashAlpha = 0.42;
      STATE.flashColor = tier === 'secret' ? '#E4F6FF' : '#FFE4A2';
      haptic('legendary');
    } else if (tier === 'rare' || isCrit) {
      STATE.shakeMag = 6.2;
      STATE.flashAlpha = 0.2;
      STATE.flashColor = mat.stops[1];
      haptic('rare');
    } else {
      STATE.shakeMag = 3.2;
      haptic(STATE.combo % 5 === 0 ? 'combo' : 'snap');
    }

    AUDIO.playSnap(tier, STATE.combo, isCrit, STATE.fever);

    dom.scorePill.classList.remove('bump');
    void dom.scorePill.offsetWidth;
    dom.scorePill.classList.add('bump');
    setTimeout(function () { dom.scorePill.classList.remove('bump'); }, 150);

    if (wasChain) triggerChainCascade(mat);

    STATE.currentMat = STATE.nextMat;
    STATE.currentIsChain = STATE.nextIsChain;
    spawnSatellites(STATE.currentIsChain);

    var upcoming = rollNextSpec(STATE.snaps + 2);
    STATE.nextMat = upcoming.mat;
    STATE.nextTierHint = upcoming.tier;
    STATE.nextIsChain = upcoming.isChain;
    updateNextHookUI();

    STATE.snappedInThisStroke = true;
    STATE.postSnapCool = 0.11;
    STATE.anchorX = STATE.pointerX;
    STATE.anchorY = STATE.pointerY;
    STATE.pullDist = 0;
    STATE.pullProgress = 0;

    updateComboHUD(true);
    updateGhostRail();
  }

  /* ============================================================
     14. GREEDY GAMBLE & REVIVE MODALS
     ============================================================ */
  function openGreedyGamble() {
    STATE.gambleTriggered = true;
    STATE.phase = 'gamble';
    STATE.dragging = false;
    STATE.pullDist = 0;
    STATE.pullProgress = 0;
    AUDIO.updateStretch(0, false);

    var stake = Math.max(450, Math.round((STATE.score * 0.28) / 10) * 10);
    STATE.gambleStake = stake;
    dom.gambleSafeVal.textContent = '稳拿 +' + stake;
    dom.gambleRiskVal.textContent = '6秒3连奖 +' + (stake * 2);
    dom.gambleModal.classList.add('open');
    AUDIO.playMilestone();
    haptic('rare');

    clearTimeout(STATE.gambleModalTimer);
    STATE.gambleModalTimer = setTimeout(function () {
      if (STATE.phase === 'gamble') resolveGreedyGamble(false);
    }, 5500);
  }

  function resolveGreedyGamble(takeRisk) {
    if (STATE.phase !== 'gamble') return;
    clearTimeout(STATE.gambleModalTimer);
    dom.gambleModal.classList.remove('open');
    STATE.phase = 'playing';
    if (STATE.combo > 0) STATE.comboTimer = getComboTimeout();

    if (!takeRisk) {
      STATE.score += STATE.gambleStake;
      addFloatText(ORB_CX, ORB_CY - ORB_R * 0.6, '稳拿 +' + STATE.gambleStake, '落袋为安', '#C8F4FF', true);
      AUDIO.playUiTap();
      haptic('snap');
      updateGhostRail();
    } else {
      STATE.gambleActive = true;
      STATE.gambleTimer = CONFIG.GAMBLE_DURATION;
      STATE.gambleSnapsNeeded = CONFIG.GAMBLE_TARGET_SNAPS;
      dom.gambleBanner.classList.add('show');
      addFloatText(ORB_CX, ORB_CY - ORB_R * 0.6, '2× 狂冲开启!', '稳住 3 连拿双倍', '#FFE49E', true);
      AUDIO.playMilestone();
      haptic('rare');
    }
    updateComboHUD(false);
  }

  dom.btnGambleSafe.addEventListener('click', function (e) { e.stopPropagation(); resolveGreedyGamble(false); });
  dom.btnGambleRisk.addEventListener('click', function (e) { e.stopPropagation(); resolveGreedyGamble(true); });

  function openReviveModal() {
    STATE.phase = 'revive';
    STATE.reviveUsed = true;
    STATE.reviveCountdown = CONFIG.REVIVE_COUNTDOWN;
    STATE.dragging = false;
    STATE.pullDist = 0;
    STATE.pullProgress = 0;
    AUDIO.updateStretch(0, false);
    dom.urgencyVignette.classList.remove('active');

    var gapToBest = STATE.ghostTarget > 0 ? Math.max(0, STATE.ghostTarget - STATE.score) : 0;
    if (gapToBest > 0 && gapToBest <= 1200) {
      dom.reviveTitle.textContent = '就差 ' + gapToBest + ' 分破纪录！';
      dom.reviveDesc.textContent = '保留当前连击，立刻加时 3.0 秒把纪录拿下。';
    } else {
      dom.reviveTitle.textContent = '手感正热，再续 3 秒冲一波！';
      dom.reviveDesc.textContent = '保留当前连击与狂热手感，立刻加时 3.0 秒。';
    }
    dom.reviveModal.classList.add('open');
    haptic('rare');
  }

  function triggerRevive() {
    if (STATE.phase !== 'revive') return;
    dom.reviveModal.classList.remove('open');
    STATE.phase = 'playing';
    STATE.timeLeft = CONFIG.REVIVE_ADD_SECONDS;
    STATE.lastUrgentSec = 4;
    if (STATE.combo > 0) STATE.comboTimer = getComboTimeout();
    addFloatText(ORB_CX, ORB_CY - ORB_R * 0.5, '+3.0 秒极限冲刺!', '连击已保留', '#98EEFF', true);
    AUDIO.playMilestone();
    haptic('rare');
  }

  dom.btnReviveGo.addEventListener('click', function (e) { e.stopPropagation(); triggerRevive(); });
  dom.btnReviveSkip.addEventListener('click', function (e) { e.stopPropagation(); finishRound(); });

  /* ============================================================
     15. SETTLEMENT POSTER, QUOTES & XHS NOTES / COMMENTS HANDOFF
     ============================================================ */
  var cleanShotTimer = null;

  function buildRoundQuotes(score, rank, releasePct, gapToBest, missingCount, missingName, beatRecord) {
    var quotes = [];
    if (STATE.secretHit) {
      quotes.push({
        title: '0.8% 隐藏彩蛋让我捏出来了！',
        text: '在《星云捏捏》30秒捏出 0.8% 隐藏款《零点棱镜》，总分 ' + fmtNum(score) + '（' + STATE.maxCombo + '连击），评论区晒晒你们的战绩！'
      });
    }
    if (beatRecord) {
      quotes.push({
        title: '30秒刷新纪录 ' + fmtNum(score) + ' 分！',
        text: '我在《星云捏捏》30秒刷新纪录拿到 ' + fmtNum(score) + ' 分，封号「' + rank + '」，压力释放 ' + releasePct + '%，敢来评论区破我纪录吗？'
      });
    } else if (gapToBest > 0 && gapToBest <= 900) {
      quotes.push({
        title: '就差 ' + gapToBest + ' 分破纪录气死我了',
        text: '《星云捏捏》30秒拉了 ' + fmtNum(score) + ' 分，就差 ' + gapToBest + ' 分破纪录！你们手有我稳吗？'
      });
    }
    if (missingCount === 1 && missingName) {
      quotes.push({
        title: '图鉴就差最后一款《' + missingName + '》！',
        text: '30秒捏爆 ' + STATE.snaps + ' 颗星云拿下 ' + fmtNum(score) + ' 分，图鉴就差最后一款《' + missingName + '》集齐，谁抽到了借我吸口欧气！'
      });
    }
    if (STATE.gambleWon) {
      quotes.push({
        title: '贪心双倍狂冲赌赢了！',
        text: '残局直接点「搏 2× 狂冲」居然 3 连稳赢，最终 ' + fmtNum(score) + ' 分（压力释放 ' + releasePct + '%），这手感太解压了！'
      });
    }
    quotes.push({
      title: '30秒解压上头：' + fmtNum(score) + ' 分',
      text: '我在《星云捏捏》30秒狂拉 ' + STATE.snaps + ' 颗星云，打出 ' + STATE.maxCombo + ' 连击、' + fmtNum(score) + ' 分（压力释放 ' + releasePct + '%），不服来比手速！'
    });
    quotes.push({
      title: '半夜捏这颗星云根本停不下来',
      text: '点开 30 秒就能释放 ' + releasePct + '% 压力，拿下「' + rank + '」和 ' + fmtNum(score) + ' 分，拉丝回弹的手感绝了！'
    });
    return quotes;
  }

  function finishRound() {
    if (STATE.phase === 'ended') return;
    STATE.phase = 'ended';
    STATE.dragging = false;
    AUDIO.updateStretch(0, false);
    setKeepAwake(false);

    dom.reviveModal.classList.remove('open');
    dom.gambleModal.classList.remove('open');
    dom.gambleBanner.classList.remove('show');
    dom.urgencyVignette.classList.remove('active');
    dom.feverAura.classList.remove('active');

    var prevBest = SAVE.bestScore;
    var finalScore = STATE.score;
    var isNewBest = finalScore > prevBest && finalScore > 0;
    if (isNewBest) {
      SAVE.bestScore = finalScore;
      if (prevBest > 0) grantAchievement('new_record');
    }
    SAVE.gamesPlayed += 1;
    persistSaveAsync();

    var rank = getRankTitle(finalScore);
    var releasePct = Math.min(100, Math.max(18, Math.round(28 + STATE.snaps * 2.6 + STATE.maxCombo * 1.8)));
    var gapToBest = prevBest > finalScore ? (prevBest - finalScore) : 0;

    dom.posterCard.style.setProperty('--poster-glow', STATE.currentMat.glow);

    dom.posterBadges.innerHTML = '';
    if (isNewBest && prevBest > 0) {
      dom.posterBadges.innerHTML += '<span class="pill-badge pill-record">✦ 新纪录 +' + fmtNum(finalScore - prevBest) + '</span>';
    }
    if (STATE.dailyHit || SAVE.unlocked.includes(DAILY_MATERIAL.id)) {
      dom.posterBadges.innerHTML += '<span class="pill-badge pill-daily">今日限定 · ' + DAILY_MATERIAL.name + '</span>';
    }
    if (STATE.secretHit) {
      dom.posterBadges.innerHTML += '<span class="pill-badge pill-secret">✧ 隐藏彩蛋 · ' + SECRET_MATERIAL.name + '</span>';
    }

    dom.posterRank.textContent = rank;
    if (isNewBest && prevBest > 0) {
      dom.posterRecordDelta.textContent = '打破原纪录 ' + fmtNum(prevBest) + ' (+' + fmtNum(finalScore - prevBest) + ')';
    } else if (prevBest > finalScore) {
      dom.posterRecordDelta.textContent = '距最高纪录差 ' + fmtNum(gapToBest) + ' 分';
    } else {
      dom.posterRecordDelta.textContent = '首局定标 · 最高纪录 ' + fmtNum(finalScore);
    }

    dom.posterMaxCombo.textContent = '×' + STATE.maxCombo;
    dom.posterRelease.textContent = releasePct + '%';
    dom.posterSnaps.textContent = String(STATE.snaps);

    var displayList = SAVE.unlocked.includes(SECRET_MATERIAL.id)
      ? VISIBLE_CODEX.concat([SECRET_MATERIAL])
      : VISIBLE_CODEX;
    var unlockedVisible = 0;
    var firstMissing = null;
    dom.codexGrid.innerHTML = '';
    displayList.forEach(function (item) {
      var owned = SAVE.unlocked.includes(item.id);
      if (owned && !item.isSecret) unlockedVisible += 1;
      if (!owned && !firstMissing && !item.isSecret) firstMissing = item;

      var cell = document.createElement('div');
      var isNew = Boolean(STATE.roundNewMaterials[item.id]);
      cell.className = 'codex-cell' + (owned ? '' : ' locked') + (isNew ? ' new-unlock' : '');
      cell.innerHTML =
        (isNew ? '<span class="codex-new-dot"></span>' : '') +
        '<span class="codex-orb" style="background:' + item.swatch + '"></span>' +
        '<span class="codex-name">' + (owned ? item.name : '未解锁') + '</span>';
      dom.codexGrid.appendChild(cell);
    });

    var missingCount = VISIBLE_CODEX.length - unlockedVisible;
    dom.codexProgress.textContent = unlockedVisible + '/' + VISIBLE_CODEX.length;
    if (missingCount === 0) {
      dom.codexNearMiss.textContent = '✦ 本日图鉴已全收集！';
    } else if (missingCount === 1 && firstMissing) {
      dom.codexNearMiss.textContent = '就差《' + firstMissing.name + '》集齐图鉴';
    } else if (firstMissing) {
      dom.codexNearMiss.textContent = '差 ' + missingCount + ' 款（含《' + firstMissing.name + '》）';
    }

    dom.posterAchRow.innerHTML = '';
    STATE.roundNewAchievements.slice(0, 3).forEach(function (a) {
      var chip = document.createElement('span');
      chip.className = 'ach-chip';
      chip.textContent = '★ 新成就 · ' + a.name;
      dom.posterAchRow.appendChild(chip);
    });

    STATE.roundQuotes = buildRoundQuotes(
      finalScore, rank, releasePct, gapToBest,
      missingCount, firstMissing ? firstMissing.name : '',
      isNewBest && prevBest > 0
    );
    STATE.quoteIndex = 0;
    dom.posterQuote.textContent = '“' + STATE.roundQuotes[0].text + '”';
    dom.posterDailyNote.textContent = '今日限定《' + DAILY_MATERIAL.name + '》· 错过不再有';
    dom.posterDate.textContent = DAILY_MATERIAL.dateKey.replace(/-/g, '.');
    dom.posterActions.classList.remove('clean-hidden');

    // Gentle first-round vote prompt (colleague retention best practice)
    dom.posterVoteNudge.classList.toggle('show', !STATE.sessionVotedOrNudged && Boolean(KIT && KIT.comments));

    // Render one clean final canvas frame before finalizing XHS notes capture
    render(0.016);
    syncCaptureCanvas();
    if (KIT && KIT.notes) {
      try {
        var album = KIT.notes.finish({
          win: isNewBest || finalScore >= 3200,
          headline: isNewBest ? ('新纪录 ' + fmtNum(finalScore) + ' 分！') : (rank + ' · ' + fmtNum(finalScore) + ' 分'),
          detail: '最高连击 ×' + STATE.maxCombo + ' · 压力释放 ' + releasePct + '%',
          openingTitle: '30秒拖拉星云凝胶',
          goal: '按住拖拉，拉断绽裂拿高分',
          endingTitle: isNewBest ? '刷新最高纪录！' : '30秒解压完成',
          ending: '捏爆 ' + STATE.snaps + ' 颗 · 压力释放 ' + releasePct + '%',
          quotes: STATE.roundQuotes
        });
        setNoteButtonsEnabled(true);
        dom.videoBtnSub.textContent = '短片收尾中…';
        if (album && album.video) {
          Promise.resolve(album.video).then(function (file) {
            dom.videoBtnSub.textContent = file ? '实录已剪好' : '改发三张图集';
          }, function () {
            dom.videoBtnSub.textContent = '改发三张图集';
          });
        } else {
          dom.videoBtnSub.textContent = '本局自动实录';
        }
      } catch (e) {
        setNoteButtonsEnabled(false);
      }
    } else {
      setNoteButtonsEnabled(false);
    }

    dom.posterModal.classList.add('open');
    animatePosterScore(finalScore);
    if (isNewBest && prevBest > 0) {
      AUDIO.playMilestone();
      haptic('legendary');
      spawnBurst(ORB_CX, ORB_CY * 0.65, CORE_MATERIALS[7], 'legendary', false);
    } else {
      AUDIO.playUiTap();
    }
  }

  function animatePosterScore(target) {
    var start = performance.now();
    var dur = 620;
    function step(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      dom.posterScore.textContent = fmtNum(Math.round(target * eased));
      if (t < 1 && STATE.phase === 'ended') requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function resetRound() {
    clearTimeout(STATE.gambleModalTimer);
    clearTimeout(cleanShotTimer);
    dom.posterModal.classList.remove('open');
    dom.gambleModal.classList.remove('open');
    dom.reviveModal.classList.remove('open');
    dom.gambleBanner.classList.remove('show');
    dom.urgencyVignette.classList.remove('active');
    dom.feverAura.classList.remove('active');

    if (KIT && KIT.notes) {
      try { KIT.notes.reset(); } catch (e) {}
    }
    setNoteButtonsEnabled(false);

    STATE.phase = 'ready';
    STATE.timeLeft = CONFIG.ROUND_SECONDS;
    STATE.elapsed = 0;
    STATE.score = 0;
    STATE.displayScore = 0;
    STATE.combo = 0;
    STATE.maxCombo = 0;
    STATE.comboTimer = 0;
    STATE.fever = false;
    STATE.snaps = 0;
    STATE.legendaryHits = 0;
    STATE.rareHits = 0;
    STATE.critHits = 0;
    STATE.chainHits = 0;
    STATE.secretHit = false;
    STATE.dailyHit = false;
    STATE.dryRare = 0;
    STATE.dryLeg = 0;
    STATE.firstGameGuaranteedUsed = SAVE.gamesPlayed > 0;
    STATE.chainCooldown = 0;
    STATE.ddaOffset = 0;
    STATE.consecutiveMisses = 0;
    STATE.consecutiveHits = 0;
    STATE.gambleTriggered = false;
    STATE.gambleActive = false;
    STATE.gambleTimer = 0;
    STATE.gambleWon = false;
    STATE.reviveUsed = false;
    STATE.roundNewMaterials = {};
    STATE.roundCollectedMaterials = {};
    STATE.roundNewAchievements = [];
    STATE.recordBroken = false;
    STATE.ghostTarget = Math.max(SAVE.bestScore, FRIEND_BEAT);
    STATE.ghostPassed = false;
    STATE.justHighlight = false;
    STATE.lastHeadline = '星云捏捏 · 30秒解压';
    STATE.lastDetail = '按住任意位置向外拖拉';
    STATE.dragging = false;
    STATE.pointerId = null;
    STATE.snappedInThisStroke = false;
    STATE.postSnapCool = 0;
    STATE.pullDist = 0;
    STATE.pullProgress = 0;
    STATE.smoothPullX = 0;
    STATE.smoothPullY = 0;
    STATE.lastUrgentSec = 6;

    softR.fill(0);
    softV.fill(0);
    STATE.orbScale = 0.86;
    STATE.orbScaleVel = 4.2;
    particles.length = 0;
    rings.length = 0;
    floatTexts.length = 0;

    var commons = CORE_MATERIALS.filter(function (m) { return m.tier === 'common'; });
    STATE.currentMat = commons[Math.floor(Math.random() * commons.length)];
    STATE.currentIsChain = false;
    spawnSatellites(false);

    var nextSpec = rollNextSpec(2);
    STATE.nextMat = nextSpec.mat;
    STATE.nextTierHint = nextSpec.tier;
    STATE.nextIsChain = nextSpec.isChain;

    dom.scoreVal.textContent = '0';
    dom.timerVal.textContent = CONFIG.ROUND_SECONDS.toFixed(1);
    dom.timerPill.classList.remove('urgent', 'heartbeat');
    updateComboHUD(false);
    updateNextHookUI();
    updateGhostRail();
    AUDIO.lastPitchIndex = 0;
  }

  // Settlement button bindings (strictly compliant with XHSKit & container rules)
  dom.btnPlayAgain.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.unlock();
    AUDIO.playUiTap();
    haptic('light');
    runWithGate(function () {
      resetRound();
      STATE.gateCleared = true;
    });
  });

  dom.btnXhsVideo.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.playUiTap();
    if (KIT && KIT.notes) KIT.notes.open('video');
  });

  dom.btnXhsPhotos.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.playUiTap();
    if (KIT && KIT.notes) KIT.notes.open('photos');
  });

  dom.btnXhsComment.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.playUiTap();
    if (KIT && KIT.comments && KIT.notes) {
      try {
        KIT.comments.open(KIT.notes.draft('comment'));
      } catch (err) {
        KIT.comments.open({ caption: STATE.roundQuotes[STATE.quoteIndex] ? STATE.roundQuotes[STATE.quoteIndex].text : '' });
      }
    }
  });

  dom.btnNextQuote.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.playUiTap();
    if (KIT && KIT.notes && typeof KIT.notes.next === 'function') {
      var txt = KIT.notes.next();
      if (txt) {
        dom.posterQuote.textContent = '“' + txt + '”';
        return;
      }
    }
    if (STATE.roundQuotes.length > 0) {
      STATE.quoteIndex = (STATE.quoteIndex + 1) % STATE.roundQuotes.length;
      dom.posterQuote.textContent = '“' + STATE.roundQuotes[STATE.quoteIndex].text + '”';
    }
  });

  dom.btnFeedback.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.playUiTap();
    if (KIT && KIT.comments) KIT.comments.feedback();
  });

  dom.posterVoteNudge.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.playUiTap();
    STATE.sessionVotedOrNudged = true;
    dom.posterVoteNudge.classList.remove('show');
    if (KIT && KIT.comments) KIT.comments.vote();
  });

  dom.btnCleanShot.addEventListener('click', function (e) {
    e.stopPropagation();
    AUDIO.playUiTap();
    dom.posterActions.classList.add('clean-hidden');
    dom.screenshotToast.classList.add('show');
    clearTimeout(cleanShotTimer);
    cleanShotTimer = setTimeout(function () {
      dom.posterActions.classList.remove('clean-hidden');
      dom.screenshotToast.classList.remove('show');
    }, 4200);
  });

  dom.posterCard.addEventListener('click', function () {
    if (dom.posterActions.classList.contains('clean-hidden')) {
      clearTimeout(cleanShotTimer);
      dom.posterActions.classList.remove('clean-hidden');
      dom.screenshotToast.classList.remove('show');
    }
  });

  /* ============================================================
     16. TOUCH / POINTER CONTINUOUS DRAG ENGINE
     ============================================================ */
  function isInteractiveTarget(target) {
    return target && target.closest && target.closest('.interactive-ui');
  }

  function isKitPanelOpen() {
    return Boolean(KIT && typeof KIT.isOpen === 'function' && KIT.isOpen());
  }

  function activatePlayingFromReady() {
    if (STATE.phase !== 'ready') return;
    STATE.phase = 'playing';
    setKeepAwake(true);
    if (!STATE.hasInteracted) {
      STATE.hasInteracted = true;
      dom.whisperCue.classList.add('hidden');
    }
    if (KIT && KIT.notes) {
      try { KIT.notes.reset(); } catch (e) {}
    }
  }

  function onPointerDown(e) {
    if (isKitPanelOpen() || isInteractiveTarget(e.target)) return;
    if (STATE.phase !== 'ready' && STATE.phase !== 'playing') return;

    e.preventDefault();
    AUDIO.unlock();

    // Instant tactile visual & audio contact regardless of gate latency
    var dirAng = Math.atan2(e.clientY - ORB_CY, e.clientX - ORB_CX);
    STATE.pullAngle = dirAng;
    for (var i = 0; i < N; i++) {
      var a = (i / N) * Math.PI * 2;
      var d = Math.atan2(Math.sin(a - dirAng), Math.cos(a - dirAng));
      softV[i] += Math.exp(-(d * d) / 0.65) * 190 - 55;
    }
    STATE.orbScale = 0.955;
    STATE.orbScaleVel = 1.6;
    AUDIO.playGrab();
    haptic('light');

    if (STATE.phase === 'ready') {
      if (STATE.gateCleared) {
        activatePlayingFromReady();
      } else {
        // Gate check (instant pass during 3h trial or unlocked account; shows Follow/Pass panel if blocked)
        STATE.anchorX = e.clientX;
        STATE.anchorY = e.clientY;
        STATE.pointerX = e.clientX;
        STATE.pointerY = e.clientY;
        STATE.pointerId = e.pointerId;
        STATE.dragging = true;
        STATE.snappedInThisStroke = false;
        runWithGate(function () {
          activatePlayingFromReady();
        });
        return;
      }
    }

    STATE.dragging = true;
    STATE.pointerId = e.pointerId;
    STATE.snappedInThisStroke = false;
    STATE.postSnapCool = 0;
    STATE.anchorX = e.clientX;
    STATE.anchorY = e.clientY;
    STATE.pointerX = e.clientX;
    STATE.pointerY = e.clientY;
    STATE.pullDist = 0;
    STATE.pullProgress = 0;
  }

  function onPointerMove(e) {
    STATE.lightOffsetX = ((e.clientX / W) - 0.5) * 0.24;
    STATE.lightOffsetY = ((e.clientY / H) - 0.5) * 0.24;

    if (isKitPanelOpen()) return;
    if (!STATE.dragging || e.pointerId !== STATE.pointerId) return;
    if (STATE.phase !== 'playing') return;

    e.preventDefault();
    STATE.pointerX = e.clientX;
    STATE.pointerY = e.clientY;

    if (STATE.postSnapCool > 0) {
      STATE.anchorX = STATE.pointerX;
      STATE.anchorY = STATE.pointerY;
      STATE.pullDist = 0;
      STATE.pullProgress = 0;
      return;
    }

    var dx = STATE.pointerX - STATE.anchorX;
    var dy = STATE.pointerY - STATE.anchorY;
    var dist = Math.hypot(dx, dy);
    if (dist > 3) STATE.pullAngle = Math.atan2(dy, dx);
    STATE.pullDist = dist;
    var threshold = getStretchThreshold();
    STATE.pullProgress = Math.min(1, dist / threshold);

    AUDIO.updateStretch(STATE.pullProgress, true);

    if (STATE.pullProgress >= 1.0) {
      executeSnap();
    }
  }

  function onPointerUp(e) {
    if (!STATE.dragging || (e.pointerId != null && e.pointerId !== STATE.pointerId)) return;
    STATE.dragging = false;
    STATE.pointerId = null;
    AUDIO.updateStretch(0, false);

    var prog = STATE.pullProgress;
    var alreadySnapped = STATE.snappedInThisStroke;
    STATE.snappedInThisStroke = false;
    STATE.postSnapCool = 0;
    if (STATE.phase === 'playing' && prog > 0.08) {
      for (var i = 0; i < N; i++) {
        var a = (i / N) * Math.PI * 2;
        var d = Math.atan2(Math.sin(a - STATE.pullAngle), Math.cos(a - STATE.pullAngle));
        softV[i] -= Math.exp(-(d * d) / 0.5) * (240 * prog);
      }
      if (prog >= CONFIG.NEAR_MISS_RATIO) {
        var remainPct = Math.max(1, Math.round((1 - prog) * 100));
        breakCombo('就差 ' + remainPct + '% 绽裂!');
      } else if (!alreadySnapped && prog >= CONFIG.MISS_RELEASE_RATIO) {
        breakCombo(STATE.combo > 0 ? '断连回弹' : '');
      } else {
        AUDIO.playRecoil(false);
      }
    }
    STATE.pullDist = 0;
    STATE.pullProgress = 0;
  }

  var stage = document.getElementById('stage-wrap');
  if (typeof window.PointerEvent === 'function') {
    stage.addEventListener('pointerdown', onPointerDown, { passive: false });
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp, { passive: false });
    window.addEventListener('pointercancel', onPointerUp, { passive: false });
  } else {
    // Legacy WebView fallback without PointerEvent
    stage.addEventListener('touchstart', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      var t0 = e.changedTouches[0];
      onPointerDown({ target: e.target, pointerId: t0.identifier, clientX: t0.clientX, clientY: t0.clientY, preventDefault: function () { e.preventDefault(); } });
    }, { passive: false });
    window.addEventListener('touchmove', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      var t0 = e.changedTouches[0];
      onPointerMove({ pointerId: t0.identifier, clientX: t0.clientX, clientY: t0.clientY, preventDefault: function () { e.preventDefault(); } });
    }, { passive: false });
    window.addEventListener('touchend', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      onPointerUp({ pointerId: e.changedTouches[0].identifier });
    }, { passive: false });
    window.addEventListener('touchcancel', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      onPointerUp({ pointerId: e.changedTouches[0].identifier });
    }, { passive: false });
  }

  document.addEventListener('touchmove', function (e) {
    if (STATE.phase !== 'ended' && !isKitPanelOpen()) e.preventDefault();
  }, { passive: false });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', function (e) {
    if (STATE.phase !== 'ended') e.preventDefault();
  });

  /* ============================================================
     17. RENDERER (7-Layer Optical Softbody + 3-Tier Depth Field)
     ============================================================ */
  function buildSoftbodyPath(cx, cy, baseR, time) {
    var pts = new Array(N);
    var stretchPx = (STATE.dragging && STATE.phase === 'playing')
      ? Math.min(ORB_R * 0.42, STATE.pullProgress * ORB_R * 0.38)
      : 0;

    for (var i = 0; i < N; i++) {
      var ang = (i / N) * Math.PI * 2;
      var breath = Math.sin(time * 1.6 + ang * 2) * 2.1 + Math.cos(time * 1.15 - ang * 3) * 1.3;
      var deform = 0;
      if (stretchPx > 0.5) {
        var diff = Math.atan2(Math.sin(ang - STATE.pullAngle), Math.cos(ang - STATE.pullAngle));
        var forward = Math.exp(-(diff * diff) / 0.34);
        var waist = Math.exp(-Math.pow(Math.abs(diff) - Math.PI * 0.52, 2) / 0.24);
        var tail = Math.exp(-Math.pow(Math.abs(diff) - Math.PI, 2) / 0.55);
        deform = forward * stretchPx - waist * stretchPx * 0.26 - tail * stretchPx * 0.14;
      }
      var rad = Math.max(baseR * 0.52, (baseR + breath + softR[i] + deform) * STATE.orbScale);
      pts[i] = { x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad };
    }
    return pts;
  }

  function traceClosedSpline(pts) {
    ctx.beginPath();
    var len = pts.length;
    var firstMidX = (pts[len - 1].x + pts[0].x) * 0.5;
    var firstMidY = (pts[len - 1].y + pts[0].y) * 0.5;
    ctx.moveTo(firstMidX, firstMidY);
    for (var i = 0; i < len; i++) {
      var curr = pts[i];
      var next = pts[(i + 1) % len];
      ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
    }
    ctx.closePath();
  }

  function render(dt) {
    var t = STATE.nowSec;
    var mat = STATE.currentMat;

    var sx = 0, sy = 0;
    if (STATE.shakeMag > 0.15) {
      sx = (Math.random() - 0.5) * STATE.shakeMag * 2;
      sy = (Math.random() - 0.5) * STATE.shakeMag * 2;
      STATE.shakeMag *= Math.pow(0.001, dt);
    } else {
      STATE.shakeMag = 0;
    }

    ctx.save();
    ctx.translate(sx, sy);

    // Layer 1: Studio Backdrop
    var bgGrad = ctx.createRadialGradient(
      W * (0.28 + STATE.lightOffsetX * 0.3),
      H * (0.16 + STATE.lightOffsetY * 0.2),
      20, W * 0.5, H * 0.52, Math.max(W, H) * 0.88
    );
    bgGrad.addColorStop(0, '#1B2132');
    bgGrad.addColorStop(0.45, '#111521');
    bgGrad.addColorStop(1, '#080A11');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-16, -16, W + 32, H + 32);

    var tintGrad = ctx.createRadialGradient(ORB_CX, ORB_CY, ORB_R * 0.2, ORB_CX, ORB_CY, Math.max(W, H) * 0.62);
    tintGrad.addColorStop(0, mat.bgTint);
    tintGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = tintGrad;
    ctx.fillRect(0, 0, W, H);

    for (var bi = 0; bi < bgBokeh.length; bi++) {
      var b = bgBokeh[bi];
      var speedMul = STATE.fever ? 2.4 : 1.0;
      b.x += b.vx * dt * speedMul;
      b.y += b.vy * dt * speedMul;
      if (b.y < -b.r) { b.y = H + b.r; b.x = Math.random() * W; }
      if (b.x < -b.r) b.x = W + b.r;
      if (b.x > W + b.r) b.x = -b.r;
      var bgB = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      bgB.addColorStop(0, 'rgba(210, 228, 255, ' + (b.alpha * (STATE.fever ? 1.5 : 1)) + ')');
      bgB.addColorStop(1, 'rgba(210, 228, 255, 0)');
      ctx.fillStyle = bgB;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (grainPattern) {
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, W, H);
    }

    // Layer 2: Contact Shadow, Caustic Pool & Optical Gel
    var floatY = Math.sin(t * 1.45) * 5.5;
    var activePull = STATE.dragging && STATE.phase === 'playing';
    var targetPullX = activePull ? Math.cos(STATE.pullAngle) * STATE.pullProgress * 22 : 0;
    var targetPullY = activePull ? Math.sin(STATE.pullAngle) * STATE.pullProgress * 22 : 0;
    STATE.smoothPullX += (targetPullX - STATE.smoothPullX) * Math.min(1, dt * 16);
    STATE.smoothPullY += (targetPullY - STATE.smoothPullY) * Math.min(1, dt * 16);

    var cx = ORB_CX + STATE.smoothPullX;
    var cy = ORB_CY + floatY + STATE.smoothPullY;

    var shadowY = ORB_CY + ORB_R * 1.18;
    var shadowScale = 1 - floatY * 0.012 + STATE.pullProgress * 0.1;
    ctx.save();
    ctx.translate(cx + 8, shadowY);
    ctx.scale(1.38 * shadowScale, 0.34 * shadowScale);
    var shGrad = ctx.createRadialGradient(0, 0, ORB_R * 0.1, 0, 0, ORB_R);
    shGrad.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
    shGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
    shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R, 0, Math.PI * 2);
    ctx.fill();

    var caGrad = ctx.createRadialGradient(-10, -4, 4, 0, 0, ORB_R * 0.72);
    caGrad.addColorStop(0, mat.caustic);
    caGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = caGrad;
    ctx.beginPath();
    ctx.arc(0, 0, ORB_R * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    var haloR = ORB_R * (1.42 + (STATE.fever ? 0.14 : 0) + STATE.pullProgress * 0.18);
    var haloGrad = ctx.createRadialGradient(cx, cy, ORB_R * 0.45, cx, cy, haloR);
    haloGrad.addColorStop(0, mat.glow);
    haloGrad.addColorStop(0.6, STATE.fever ? 'rgba(156, 212, 255, 0.14)' : 'rgba(120, 170, 220, 0.05)');
    haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Tension Ring + Near-Miss Luminous Arc
    var ringR = ORB_R * 1.24;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ORB_CX, ORB_CY + floatY * 0.4, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = STATE.fever ? 'rgba(176, 232, 255, 0.20)' : 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (activePull && STATE.pullProgress > 0.02) {
      var startA = STATE.pullAngle - STATE.pullProgress * Math.PI;
      var endA = STATE.pullAngle + STATE.pullProgress * Math.PI;
      var isNear = STATE.pullProgress >= CONFIG.NEAR_MISS_RATIO;
      ctx.beginPath();
      ctx.arc(ORB_CX, ORB_CY + floatY * 0.4, ringR, startA, endA);
      ctx.strokeStyle = isNear ? '#FFF0B8' : mat.rim;
      ctx.lineWidth = isNear ? 3.4 : 2.4;
      ctx.lineCap = 'round';
      ctx.shadowColor = isNear ? 'rgba(255, 234, 162, 0.9)' : mat.glow;
      ctx.shadowBlur = isNear ? 16 : 8;
      ctx.stroke();
      if (isNear) {
        var rem = Math.max(1, Math.round((1 - STATE.pullProgress) * 100));
        ctx.shadowBlur = 0;
        ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
        ctx.fillStyle = 'rgba(255, 240, 192, 0.95)';
        ctx.textAlign = 'center';
        ctx.fillText('差 ' + rem + '% 绽裂', ORB_CX, ORB_CY - ringR - 12);
      }
    }
    ctx.restore();

    // Seamless Pinched Viscous Droplet Filament
    if (activePull && STATE.pullProgress > 0.22) {
      var p = STATE.pullProgress;
      var apexDist = ORB_R * (1.0 + p * 0.38);
      var maxTip = Math.min(W * 0.48 - 14, apexDist + 14 + p * 26);
      var tx = cx + Math.cos(STATE.pullAngle) * maxTip;
      var ty = cy + Math.sin(STATE.pullAngle) * maxTip;
      var neckX = cx + Math.cos(STATE.pullAngle) * (apexDist - 10);
      var neckY = cy + Math.sin(STATE.pullAngle) * (apexDist - 10);
      var perpX = -Math.sin(STATE.pullAngle);
      var perpY = Math.cos(STATE.pullAngle);

      var baseHalfW = ORB_R * (0.24 - p * 0.08);
      var midHalfW = Math.max(2.6, 8.5 - p * 5.2);
      var tipR = 7 + p * 7.5;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(neckX + perpX * baseHalfW, neckY + perpY * baseHalfW);
      ctx.quadraticCurveTo(
        (neckX + tx) * 0.5 + perpX * midHalfW,
        (neckY + ty) * 0.5 + perpY * midHalfW,
        tx + perpX * (tipR * 0.55),
        ty + perpY * (tipR * 0.55)
      );
      ctx.arc(tx, ty, tipR, STATE.pullAngle + Math.PI * 0.44, STATE.pullAngle - Math.PI * 0.44, true);
      ctx.quadraticCurveTo(
        (neckX + tx) * 0.5 - perpX * midHalfW,
        (neckY + ty) * 0.5 - perpY * midHalfW,
        neckX - perpX * baseHalfW,
        neckY - perpY * baseHalfW
      );
      ctx.closePath();

      var tGrad = ctx.createLinearGradient(neckX, neckY, tx, ty);
      tGrad.addColorStop(0, mat.stops[3]);
      tGrad.addColorStop(0.58, mat.stops[2]);
      tGrad.addColorStop(1, mat.stops[1]);
      ctx.fillStyle = tGrad;
      ctx.globalAlpha = 0.94;
      ctx.fill();

      ctx.strokeStyle = p >= CONFIG.NEAR_MISS_RATIO ? 'rgba(255, 244, 198, 0.72)' : mat.caustic;
      ctx.lineWidth = p >= CONFIG.NEAR_MISS_RATIO ? 1.4 : 0.95;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.beginPath();
      ctx.arc(tx - tipR * 0.28, ty - tipR * 0.3, tipR * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7-Layer Optical Softbody Gel
    var pts = buildSoftbodyPath(cx, cy, ORB_R, t);
    ctx.save();
    traceClosedSpline(pts);
    ctx.clip();

    var lx = cx - ORB_R * (0.38 - STATE.lightOffsetX * 0.7);
    var ly = cy - ORB_R * (0.42 - STATE.lightOffsetY * 0.7);
    var bodyGrad = ctx.createRadialGradient(lx, ly, ORB_R * 0.06, cx, cy, ORB_R * 1.45);
    bodyGrad.addColorStop(0, mat.stops[0]);
    bodyGrad.addColorStop(0.28, mat.stops[1]);
    bodyGrad.addColorStop(0.68, mat.stops[2]);
    bodyGrad.addColorStop(1, mat.stops[3]);
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(cx - ORB_R * 2.2, cy - ORB_R * 2.2, ORB_R * 4.4, ORB_R * 4.4);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var swirl1X = cx + Math.cos(t * 0.65) * ORB_R * 0.28 + Math.cos(STATE.pullAngle) * STATE.pullProgress * 28;
    var swirl1Y = cy + Math.sin(t * 0.55) * ORB_R * 0.24 + Math.sin(STATE.pullAngle) * STATE.pullProgress * 28;
    var sw1 = ctx.createRadialGradient(swirl1X, swirl1Y, 4, swirl1X, swirl1Y, ORB_R * 0.82);
    sw1.addColorStop(0, mat.caustic);
    sw1.addColorStop(0.55, STATE.fever ? 'rgba(200, 152, 255, 0.24)' : 'rgba(255, 255, 255, 0.08)');
    sw1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sw1;
    ctx.beginPath();
    ctx.arc(swirl1X, swirl1Y, ORB_R * 0.82, 0, Math.PI * 2);
    ctx.fill();

    var corePulse = 0.24 + Math.sin(t * 2.6) * 0.03 + STATE.pullProgress * 0.08;
    var nextCore = ctx.createRadialGradient(cx, cy + ORB_R * 0.08, 2, cx, cy + ORB_R * 0.08, ORB_R * corePulse * 1.7);
    nextCore.addColorStop(0, STATE.nextMat.stops[1]);
    nextCore.addColorStop(0.55, STATE.nextMat.caustic);
    nextCore.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.45 + STATE.pullProgress * 0.35;
    ctx.fillStyle = nextCore;
    ctx.beginPath();
    ctx.arc(cx, cy + ORB_R * 0.08, ORB_R * corePulse * 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    for (var si2 = 0; si2 < internalSpecks.length; si2++) {
      var sp = internalSpecks[si2];
      sp.angle += sp.speed * dt * (STATE.fever ? 2.2 : 1.0);
      var stretchBias = activePull ? STATE.pullProgress * 26 : 0;
      var spx = cx + Math.cos(sp.angle) * ORB_R * sp.dist + Math.cos(STATE.pullAngle) * stretchBias * sp.dist;
      var spy = cy + Math.sin(sp.angle) * ORB_R * sp.dist + Math.sin(STATE.pullAngle) * stretchBias * sp.dist;
      if (sp.isBubble) {
        ctx.strokeStyle = 'rgba(255, 255, 255, ' + (sp.alpha * 0.72) + ')';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(spx, spy, sp.size * 1.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (sp.alpha * 0.85) + ')';
        ctx.beginPath();
        ctx.arc(spx - sp.size * 0.35, spy - sp.size * 0.35, sp.size * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, ' + sp.alpha + ')';
        ctx.beginPath();
        ctx.arc(spx, spy, sp.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    var bounceGrad = ctx.createRadialGradient(
      cx + ORB_R * 0.44, cy + ORB_R * 0.48, 4,
      cx + ORB_R * 0.36, cy + ORB_R * 0.42, ORB_R * 0.78
    );
    bounceGrad.addColorStop(0, mat.caustic);
    bounceGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = bounceGrad;
    ctx.fillRect(cx - ORB_R * 1.4, cy - ORB_R * 1.4, ORB_R * 2.8, ORB_R * 2.8);

    ctx.strokeStyle = mat.rim;
    ctx.shadowColor = mat.rim;
    ctx.shadowBlur = 16;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, ORB_R * 0.89, 0.28, 1.34);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    var occGrad = ctx.createRadialGradient(cx, cy, ORB_R * 0.56, cx, cy, ORB_R * 1.06);
    occGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    occGrad.addColorStop(0.75, 'rgba(6, 10, 18, 0.14)');
    occGrad.addColorStop(1, 'rgba(4, 8, 16, 0.42)');
    ctx.fillStyle = occGrad;
    ctx.fillRect(cx - ORB_R * 1.6, cy - ORB_R * 1.6, ORB_R * 3.2, ORB_R * 3.2);

    ctx.save();
    ctx.translate(cx - ORB_R * (0.31 - STATE.lightOffsetX * 0.45), cy - ORB_R * (0.36 - STATE.lightOffsetY * 0.45));
    ctx.rotate(-0.62);
    var specGrad = ctx.createLinearGradient(0, -ORB_R * 0.22, 0, ORB_R * 0.24);
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.86)');
    specGrad.addColorStop(0.42, 'rgba(255, 255, 255, 0.28)');
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, ORB_R * 0.37, ORB_R * 0.155, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.beginPath();
    ctx.ellipse(-ORB_R * 0.04, -ORB_R * 0.045, ORB_R * 0.21, ORB_R * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(ORB_R * 0.48, ORB_R * 0.04, ORB_R * 0.055, ORB_R * 0.028, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (mat.isSecret) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      var pGrad = ctx.createLinearGradient(cx - ORB_R, cy - ORB_R, cx + ORB_R, cy + ORB_R);
      pGrad.addColorStop(0, 'rgba(130, 238, 255, 0.36)');
      pGrad.addColorStop(0.5, 'rgba(218, 166, 255, 0.34)');
      pGrad.addColorStop(1, 'rgba(255, 232, 168, 0.34)');
      ctx.fillStyle = pGrad;
      ctx.fillRect(cx - ORB_R * 2, cy - ORB_R * 2, ORB_R * 4, ORB_R * 4);
      ctx.restore();
    }

    ctx.restore(); // end softbody clip

    ctx.save();
    traceClosedSpline(pts);
    var rimGrad = ctx.createLinearGradient(cx - ORB_R, cy - ORB_R, cx + ORB_R, cy + ORB_R);
    rimGrad.addColorStop(0, mat.rim);
    rimGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)');
    rimGrad.addColorStop(1, mat.caustic);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = STATE.fever ? 2.3 : 1.65;
    ctx.stroke();
    ctx.restore();

    if (STATE.satellites.length > 0) {
      for (var k = 0; k < STATE.satellites.length; k++) {
        var sat = STATE.satellites[k];
        sat.angle += sat.speed * dt;
        var ox = ORB_CX + Math.cos(sat.angle) * sat.orbitR;
        var oy = ORB_CY + floatY * 0.5 + Math.sin(sat.angle) * sat.orbitR;
        var sg = ctx.createRadialGradient(ox - sat.r * 0.3, oy - sat.r * 0.3, 1, ox, oy, sat.r);
        sg.addColorStop(0, '#FFFFFF');
        sg.addColorStop(0.45, mat.stops[1]);
        sg.addColorStop(1, mat.stops[2]);
        ctx.save();
        ctx.fillStyle = sg;
        ctx.shadowColor = mat.glow;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(ox, oy, sat.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Layer 3: Shockwaves, Depth-of-Field Particles & Floating Text
    for (var ri = rings.length - 1; ri >= 0; ri--) {
      var rg = rings[ri];
      rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 8.5);
      rg.alpha -= dt * 1.85;
      if (rg.alpha <= 0.01) { rings.splice(ri, 1); continue; }
      ctx.save();
      ctx.globalAlpha = rg.alpha;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = rg.lineW;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (var pi = particles.length - 1; pi >= 0; pi--) {
      var pt = particles[pi];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.24, dt);
      pt.vy = pt.vy * Math.pow(0.28, dt) + 120 * dt;
      pt.life -= pt.decay * dt;
      if (pt.life <= 0) { particles.splice(pi, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, pt.life * 1.15);
      if (pt.depth === 'fg') {
        var fgG = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r);
        fgG.addColorStop(0, pt.color);
        fgG.addColorStop(0.55, pt.color);
        fgG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = fgG;
        ctx.globalAlpha = pt.life * 0.55;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (0.45 + pt.life * 0.55), 0, Math.PI * 2);
        ctx.fill();
        if (pt.depth === 'mid' && pt.r > 4) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath();
          ctx.arc(pt.x - pt.r * 0.25, pt.y - pt.r * 0.25, pt.r * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    for (var fi = floatTexts.length - 1; fi >= 0; fi--) {
      var ft = floatTexts[fi];
      ft.age += dt;
      ft.y += ft.vy * dt;
      ft.vy *= Math.pow(0.18, dt);
      if (ft.age >= ft.life) { floatTexts.splice(fi, 1); continue; }
      var prog = ft.age / ft.life;
      var popScale = prog < 0.14 ? (0.68 + (prog / 0.14) * 0.44) : (prog < 0.28 ? (1.12 - ((prog - 0.14) / 0.14) * 0.12) : 1.0);
      var alpha = prog > 0.65 ? Math.max(0, 1 - (prog - 0.65) / 0.35) : 1;
      ctx.save();
      ctx.translate(ft.x, ft.y);
      ctx.scale(popScale, popScale);
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.font = (ft.big ? '800 28px ' : '700 22px ') + '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      if (ft.sub) {
        ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fillText(ft.sub, 0, 18);
      }
      ctx.restore();
    }

    if (STATE.flashAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = STATE.flashAlpha;
      ctx.fillStyle = STATE.flashColor;
      ctx.fillRect(-16, -16, W + 32, H + 32);
      ctx.restore();
      STATE.flashAlpha *= Math.pow(0.015, dt);
    }

    if (STATE.prismSweep > 0.01) {
      ctx.save();
      var ySweep = (1 - STATE.prismSweep) * (H + 220) - 110;
      var pg = ctx.createLinearGradient(0, ySweep - 90, W, ySweep + 90);
      pg.addColorStop(0, 'rgba(130, 238, 255, 0)');
      pg.addColorStop(0.28, 'rgba(130, 238, 255, 0.42)');
      pg.addColorStop(0.5, 'rgba(255, 255, 255, 0.56)');
      pg.addColorStop(0.72, 'rgba(218, 162, 255, 0.42)');
      pg.addColorStop(1, 'rgba(255, 230, 160, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = pg;
      ctx.fillRect(0, ySweep - 110, W, 220);
      ctx.restore();
      STATE.prismSweep = Math.max(0, STATE.prismSweep - dt * 1.1);
    }

    ctx.restore();
  }

  /* ============================================================
     18. MAIN 60FPS LOOP & VISIBILITY LIFECYCLE
     ============================================================ */
  var lastTs = performance.now();
  var pagePaused = false;

  function tick(now) {
    if (pagePaused) {
      STATE.rafId = 0;
      return;
    }
    var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    STATE.nowSec += dt;

    var stiffness = 135;
    var damping = 9.2;
    var coupling = 48;
    for (var i = 0; i < N; i++) {
      var prev = softR[(i - 1 + N) % N];
      var next = softR[(i + 1) % N];
      var force = -stiffness * softR[i] + coupling * (prev + next - 2 * softR[i]) - damping * softV[i];
      softV[i] += force * dt;
    }
    for (var j = 0; j < N; j++) softR[j] += softV[j] * dt;

    var scaleForce = (1 - STATE.orbScale) * 180 - STATE.orbScaleVel * 11.5;
    STATE.orbScaleVel += scaleForce * dt;
    STATE.orbScale += STATE.orbScaleVel * dt;

    if (STATE.displayScore !== STATE.score) {
      var diff = STATE.score - STATE.displayScore;
      STATE.displayScore += Math.abs(diff) < 2 ? diff : diff * Math.min(1, dt * 18);
      dom.scoreVal.textContent = fmtNum(Math.round(STATE.displayScore));
    }

    if (STATE.phase === 'playing' && !isKitPanelOpen()) {
      STATE.elapsed += dt;
      STATE.timeLeft = Math.max(0, STATE.timeLeft - dt);
      if (STATE.chainCooldown > 0) STATE.chainCooldown = Math.max(0, STATE.chainCooldown - dt);
      if (STATE.postSnapCool > 0) STATE.postSnapCool = Math.max(0, STATE.postSnapCool - dt);

      dom.timerVal.textContent = STATE.timeLeft.toFixed(1);
      var isUrgent = STATE.timeLeft <= CONFIG.URGENT_SECONDS && STATE.timeLeft > 0;
      dom.timerPill.classList.toggle('urgent', isUrgent);
      dom.urgencyVignette.classList.toggle('active', isUrgent);
      if (isUrgent) {
        var ceilSec = Math.ceil(STATE.timeLeft);
        if (ceilSec < STATE.lastUrgentSec && ceilSec >= 1) {
          STATE.lastUrgentSec = ceilSec;
          AUDIO.playHeartbeat();
          haptic('light');
          dom.timerPill.classList.remove('heartbeat');
          void dom.timerPill.offsetWidth;
          dom.timerPill.classList.add('heartbeat');
          setTimeout(function () { dom.timerPill.classList.remove('heartbeat'); }, 240);
        }
      }

      if (STATE.combo > 0) {
        var decayRate = (STATE.dragging && STATE.pullProgress > 0.14) ? 0.22 : 1.0;
        STATE.comboTimer -= dt * decayRate;
        var pct = Math.max(0, Math.min(1, STATE.comboTimer / getComboTimeout()));
        dom.comboBarFill.style.transform = 'scaleX(' + pct + ')';
        if (STATE.comboTimer <= 0) breakCombo();
      }

      if (STATE.gambleActive) {
        STATE.gambleTimer -= dt;
        dom.gambleBanner.textContent = '⚡ 狂冲 2× · 还需 ' + STATE.gambleSnapsNeeded + ' 连 · ' + Math.max(0, STATE.gambleTimer).toFixed(1) + 's';
        if (STATE.gambleTimer <= 0) {
          STATE.gambleActive = false;
          dom.gambleBanner.classList.remove('show');
          addFloatText(ORB_CX, ORB_CY - ORB_R * 0.75, '狂冲超时', '本轮未凑齐3连', 'rgba(255,220,175,0.9)', false);
          updateComboHUD(false);
        }
      }

      if (
        !STATE.gambleTriggered &&
        STATE.timeLeft > 8.5 &&
        ((STATE.elapsed >= CONFIG.GAMBLE_MIN_ELAPSED && STATE.snaps >= 2) || STATE.elapsed >= CONFIG.GAMBLE_MAX_ELAPSED)
      ) {
        openGreedyGamble();
      }

      if (STATE.timeLeft <= 0) {
        dom.timerVal.textContent = '0.0';
        if (!STATE.reviveUsed) openReviveModal();
        else finishRound();
      }
    } else if (STATE.phase === 'revive' && !isKitPanelOpen()) {
      STATE.reviveCountdown = Math.max(0, STATE.reviveCountdown - dt);
      var frac = STATE.reviveCountdown / CONFIG.REVIVE_COUNTDOWN;
      dom.reviveArc.style.strokeDashoffset = String(226.19 * (1 - frac));
      dom.reviveCount.textContent = String(Math.max(1, Math.ceil(STATE.reviveCountdown)));
      if (STATE.reviveCountdown <= 0) finishRound();
    }

    render(dt);

    // Feed live cropped canvas frame into XHS-Kit auto-recorder & photo capture
    if (STATE.phase === 'playing' && KIT && KIT.notes && !isKitPanelOpen()) {
      try {
        syncCaptureCanvas();
        KIT.notes.capture({
          headline: STATE.lastHeadline,
          detail: STATE.lastDetail,
          highlight: STATE.justHighlight,
          over: false,
          win: false,
          after: 0
        }, now);
        STATE.justHighlight = false;
      } catch (e) {}
    }

    STATE.rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      pagePaused = true;
      AUDIO.setSilenced(true);
      setKeepAwake(false);
      if (KIT && KIT.notes && typeof KIT.notes.pause === 'function') {
        try { KIT.notes.pause(true); } catch (e) {}
      }
    } else {
      pagePaused = false;
      AUDIO.setSilenced(false);
      if (STATE.phase === 'playing') setKeepAwake(true);
      if (KIT && KIT.notes && typeof KIT.notes.pause === 'function') {
        try { KIT.notes.pause(false); } catch (e) {}
      }
      lastTs = performance.now();
      if (!STATE.rafId) STATE.rafId = requestAnimationFrame(tick);
    }
  });

  /* ============================================================
     19. READ-ONLY QA HOOK & BOOTSTRAP
     ============================================================ */
  window.__NEBULA_STATE__ = function () {
    return {
      phase: STATE.phase,
      gateCleared: STATE.gateCleared,
      kitReady: Boolean(KIT),
      kitPreview: Boolean(KIT && KIT.preview),
      kitOpen: isKitPanelOpen(),
      notesReady: STATE.notesReady,
      timeLeft: Number(STATE.timeLeft.toFixed(2)),
      elapsed: Number(STATE.elapsed.toFixed(2)),
      score: STATE.score,
      combo: STATE.combo,
      maxCombo: STATE.maxCombo,
      fever: STATE.fever,
      snaps: STATE.snaps,
      rareHits: STATE.rareHits,
      legendaryHits: STATE.legendaryHits,
      critHits: STATE.critHits,
      chainHits: STATE.chainHits,
      secretHit: STATE.secretHit,
      gambleTriggered: STATE.gambleTriggered,
      gambleActive: STATE.gambleActive,
      gambleWon: STATE.gambleWon,
      reviveUsed: STATE.reviveUsed,
      currentMat: STATE.currentMat.name,
      nextMat: STATE.nextMat.name,
      stretchThreshold: Number(getStretchThreshold().toFixed(1)),
      ddaOffset: Number(STATE.ddaOffset.toFixed(2)),
      audioUnlocked: AUDIO.unlocked,
      audioMuted: AUDIO.muted,
      audioPitchIndex: AUDIO.lastPitchIndex,
      bestScore: SAVE.bestScore,
      unlockedCount: SAVE.unlocked.length,
      ghostTarget: STATE.ghostTarget,
      friendBeat: FRIEND_BEAT,
      orbCenter: { x: ORB_CX, y: ORB_CY, r: ORB_R }
    };
  };

  initXhsKit();
  resetRound();
  render(0.016);
  syncCaptureCanvas();
  STATE.rafId = requestAnimationFrame(tick);

  // Sync XHS container windowInfo (safeArea + menuButtons.capsule avoidance) & load save
  function syncXhsWindowInfo() {
    try {
      var opts = window.xhs && window.xhs.launchOptions;
      if (opts && opts.miniToolEnv && opts.miniToolEnv.windowInfo) {
        applyWindowMetrics(opts.miniToolEnv.windowInfo);
      }
    } catch (e) {}
    if (KIT && KIT.platform && typeof KIT.platform.windowInfo === 'function') {
      KIT.platform.windowInfo().then(function (info) {
        if (info) applyWindowMetrics(info);
      }, function () {});
    } else if (hasXhsApi('getWindowInfo', 9490)) {
      try {
        xhsMini().getWindowInfo().then(function (info) {
          if (info) applyWindowMetrics(info);
        }, function () {});
      } catch (e) {}
    }
  }

  (KIT && KIT.ready ? KIT.ready : Promise.resolve()).then(function () {
    syncXhsWindowInfo();
    return loadSaveAsync();
  }).then(function () {
    AUDIO.muted = SAVE.muted;
    syncMuteUI();
    STATE.firstGameGuaranteedUsed = SAVE.gamesPlayed > 0;
    STATE.ghostTarget = Math.max(SAVE.bestScore, FRIEND_BEAT);
    updateGhostRail();
  });
  window.addEventListener('resize', syncXhsWindowInfo, { passive: true });
})();
