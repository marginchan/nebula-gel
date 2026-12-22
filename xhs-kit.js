(() => {
  var __defProp = Object.defineProperty, __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty, __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: !0, configurable: !0, writable: !0, value }) : obj[key] = value, __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      __hasOwnProp.call(b, prop) && __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b))
        __propIsEnum.call(b, prop) && __defNormalProp(a, prop, b[prop]);
    return a;
  }, __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

  // <define:PROFILE>
  var define_PROFILE_default = { id: "nebula-gel", title: "星云捏捏", description: "30秒拖拉星云凝胶，丝滑解压", author: "手感实验室", authorId: "26695931011", bio: "🫧 专做 30 秒就能上头的解压小游戏\n🎮 不用下载，点开笔记下方直接上手\n💡 下一个想捏什么？评论区你点菜我来做", avatar: "./avatar.webp", cover: "./cover.webp", appId: "", navigationEnabled: !1, games: [], components: ["games", "gate", "pass", "notes", "comments"], followScope: "保持关注，星云捏捏全部手感模式不限次数畅玩。", accessCollection: "nebulaGelAccessV1", bindingsCollection: "nebulaGelBindingsV1", pass: { name: "星云捏捏通行证", appId: "", price: 1, scopeTitle: "永久免关注畅玩", scope: ["30 秒星云拉扯不限次数（免关注）", "图鉴收藏、每日限定与隐藏彩蛋全解锁"], note: "验证通过后永久生效，同账号可跨设备恢复。", benefit: "《星云捏捏》永久免关注畅玩", returnEnabled: !0 }, tags: "#星云捏捏 #解压小游戏 #手感实验室 #捏捏乐 #小游戏推荐", questions: [{ title: "下一款解压手感，最想先玩哪一个？", options: ["拉丝芝士（无限拉长）", "冰裂切果冻（清脆切开）", "涂抹液态极光"] }, { title: "下一颗限定星云材质，你投给谁？", options: ["抹茶流心琉璃", "液态水银金属", "樱花冻晶球"] }, { title: "30秒里最让你上头的一瞬间是？", options: ["拉到90%极限绽裂", "进入狂热2×音效狂飙", "赌赢贪心双倍红利"] }, { title: "希望《星云捏捏》下个版本加什么？", options: ["无尽解压摸鱼模式", "双指同时拉爆玩法", "好友分数排行榜"] }] };

  // 00-公共基础/platform.js
  function createPlatform(config, createFiles) {
    let sdk = () => window.xhs && window.xhs.miniTool, embedded = !!window.xhs || !1, launch = window.xhs && window.xhs.launchOptions, version = 0, files = null, initializing = null, has = (key, min = 0) => version >= min && !!sdk() && typeof sdk()[key] == "function", error = (message, code) => Object.assign(new Error(message), { code, publicMessage: !0 });
    function mediaError(stage, code, detail) {
      let suffix = Number.isSafeInteger(code) ? "（" + code + "）" : "", fail = (message) => error(message + suffix + "，请重试或改发图文。", code);
      return /payload too large|request too large|超出大小限制/i.test(detail) ? Object.assign(error(stage + "超出大小限制" + suffix + "，请改发图文。", code), { tooLarge: !0 }) : /quota exceeded|total_over_limit|空间不足/i.test(detail) ? fail(stage + "空间不足") : /file not found|ENOENT|文件不存在/i.test(detail) || code === 50202 || code === 50203 ? fail("小红书找不到视频素材") : /mediaInfo|invalid parameter/i.test(detail) ? fail(stage + "参数无效") : /busy|发布中/i.test(detail) ? error("小红书正在处理上一条笔记" + suffix + "，请稍后再试。", code) : fail(stage + "失败");
    }
    let rewardUnconfirmed = "暂时没收到赞赏面板的回应。如有支付，请先查看小红书交易记录。";
    async function call(name, params, timeout = 4e3, stage = "") {
      let timer;
      try {
        if (!has(name)) throw error("请在小红书里打开游戏，或更新小红书后重试。");
        let api = sdk(), result = await Promise.race([
          params === void 0 ? api[name]() : api[name](params),
          new Promise((_, reject) => {
            timer = setTimeout(() => {
              let msg = stage ? stage + "超时，请稍后查看。" : "暂时没收到小红书的回应，请稍后重试。";
              reject(error(name === "rewardAuthor" ? rewardUnconfirmed : msg));
            }, timeout);
          })
        ]);
        if (result && (result.errCode && result.errCode !== "0" || /:fail|:cancel/i.test(result.errMsg || ""))) throw result;
        return result;
      } catch (e) {
        if (e && e.publicMessage) throw e;
        let raw = e && e.errCode, code = typeof raw == "string" && /^-?\d+$/.test(raw) ? Number(raw) : raw, detail = typeof e == "string" ? e : e && (e.errMsg || e.message);
        throw /cancel|取消/i.test(detail) ? error("已取消。", code) : code === 1006 && /CloudStorage$/.test(name) ? error("账号云存储暂未授权，请稍后再试。", code) : code === 1006 || code === 1005 ? error("这项功能暂未授权，请稍后再试。", code) : code === 30101 ? error("目标游戏暂时打不开。如果它还在运行，请先关闭当前小工具。", code) : code === 10002 || code === 10005 ? error("当前版本不支持，请更新小红书后再试。", code) : stage ? mediaError(stage, code, detail) : error("小红书暂时无法完成这个操作，请稍后重试。", code);
      } finally {
        clearTimeout(timer);
      }
    }
    function client(options) {
      let build = options && options.miniToolEnv && options.miniToolEnv.buildVersion;
      return /^[1-9]\d{6,}$/.test(String(build)) && Number.isSafeInteger(+build) ? Math.floor(build / 1e3) : 0;
    }
    async function initialize() {
      var _a, _b;
      launch = ((_a = window.xhs) == null ? void 0 : _a.launchOptions) || launch, version = client(launch);
      let needsRoot = createFiles && has("statFile", 9490) && !launch.miniToolEnv.userDataPath;
      if ((!version || needsRoot) && has("getLaunchOptions"))
        try {
          let options = await call("getLaunchOptions", void 0, 1600);
          options && options.miniToolEnv && (launch = __spreadProps(__spreadValues(__spreadValues({}, launch), options), { miniToolEnv: __spreadValues(__spreadValues({}, launch == null ? void 0 : launch.miniToolEnv), options.miniToolEnv) }), version = client(launch));
        } catch (e) {
        }
      return createFiles && !files && (files = createFiles((_b = launch == null ? void 0 : launch.miniToolEnv) == null ? void 0 : _b.userDataPath, has, call)), launch && launch.miniToolEnv && launch.miniToolEnv.windowInfo;
    }
    function init() {
      if (!initializing) {
        let done = () => {
          initializing = null;
        };
        initializing = initialize(), initializing.then(done, done);
      }
      return initializing;
    }
    async function ensureVersion() {
      return embedded && !version && await init(), version;
    }
    async function follow() {
      if (has("getFollowStatus", 9510))
        try {
          let result = await call("getFollowStatus", void 0, 2600);
          if ([0, 1, 2].includes(result.follow_status)) return result.follow_status;
        } catch (e) {
        }
      return -1;
    }
    let canReward = () => config.rewardEnabled === !0 && has("rewardAuthor", 9533);
    async function reward() {
      if (!canReward()) throw error("赞赏暂未开放。");
      let result = await call("rewardAuthor", void 0, 6e4);
      if ((result == null ? void 0 : result.errMsg) !== "rewardAuthor:ok") throw error(rewardUnconfirmed);
    }
    let retention = !1;
    function setRewardRetention(enabled) {
      enabled === retention || !has("setCloseRetentionEnabled", 9533) || enabled && !canReward() || (retention = enabled, call("setCloseRetentionEnabled", { enabled }).catch(() => {
        retention === enabled && (retention = !enabled);
      }));
    }
    let canNavigate = (item) => !!(item && (item === config.pass || config.navigationEnabled) && item.appId && item.appId !== config.appId && has("navigateToMiniTool")), source = () => {
      let opts = window.$xhs && window.$xhs.launchOptions || launch, ref = opts && opts.miniToolBizQuery && opts.miniToolBizQuery.referrerInfo;
      return ref && config.games.find((item) => item.appId && item.appId === ref.appId);
    };
    async function navigate(item) {
      if (!config.games.includes(item) || !canNavigate(item)) throw error("请从作者主页打开这款游戏。");
      await call("navigateToMiniTool", { appId: item.appId, extraData: { from: config.id, page: "lobby" } }, 8e3);
    }
    async function passKey() {
      function from(opts) {
        let ref = opts && opts.miniToolBizQuery && opts.miniToolBizQuery.referrerInfo;
        return !config.appId || !ref || ref.appId !== config.appId || !ref.extraData || (ref.extraData.product || "base") !== "base" ? "" : ref.extraData.key;
      }
      return from(window.$xhs && window.$xhs.launchOptions) || from(launch) || has("getLaunchOptions") && from(await call("getLaunchOptions", void 0, 2e3)) || "";
    }
    async function openPass(key) {
      return canNavigate(config.pass) ? (await call("navigateToMiniTool", { appId: config.pass.appId, extraData: { key } }, 8e3), !0) : !1;
    }
    let cleanMedia = (exiting) => files && files.clean(exiting), canWriteMedia = () => !!(files != null && files.writable) || has("writeTempFile");
    async function withMedia(items, active, send) {
      if (files != null && files.writable && !has("writeTempFile")) return files.use(items, active, send);
      let handles = {};
      for (let key of Object.keys(items)) {
        if (!active()) return;
        let stage = key === "video" ? "视频写入" : key === "cover" ? "封面写入" : "", r;
        try {
          r = await call("writeTempFile", { data: items[key] }, key === "video" ? 3e4 : 15e3, stage);
        } catch (e) {
          if (key === "video" && e.tooLarge && (files != null && files.writable) && active()) return files.use(items, active, send);
          throw e;
        }
        if (!r || typeof r.filePath != "string" || !r.filePath.trim()) throw error((stage || "素材准备") + "失败，请重试。");
        handles[key] = r.filePath;
      }
      active() && await send(handles);
    }
    async function comment(content, image, active = () => !0, beforeOpen) {
      if (!has("interactionOpenApi", 9490)) throw error("请在小红书里打开游戏，或到原笔记评论区留言。");
      async function send({ comment: comment2 }) {
        if (!active()) return;
        let payload = { action: "post_comment", content };
        if (comment2 && (payload.media_bean = [{ media_type: "image", cover_image_url: comment2 }]), beforeOpen && await beforeOpen(), !active()) throw error("已取消。");
        let r = await call("interactionOpenApi", { payload, saveToAlbum: !1 }, 12e3);
        if (r && r.routed === !1) throw error("没能打开评论区，请重试或返回原笔记留言。");
      }
      if (image == null) return send({});
      if (!canWriteMedia()) throw error("当前版本无法带入评论配图，请更新小红书后重试。");
      if (!image.startsWith("data:image/jpeg;base64,")) throw error("评论配图生成失败，请重试。");
      return withMedia({ comment: image }, active, send);
    }
    async function post({ title, content, image, images, video }, active, onOpen) {
      if (!active()) return;
      if (!has("postNote", 9430)) throw error("请在小红书里打开游戏，或更新小红书后重试。");
      let pageType = video ? "video_publish" : "photo_publish", send = (mediaInfo) => (onOpen && onOpen(), call("postNote", { title, content, pageType, mediaInfo }, 6e4, video ? "打开视频发布页" : ""));
      if (!video) return send({ image_resources: images.map((url) => ({ url })) });
      if (!canWriteMedia()) throw error("当前版本无法上传视频，请改发图文或更新小红书。");
      return withMedia({ cover: image, video }, active, (handles) => send({
        video_resources: { video_url: handles.video, cover_url: handles.cover }
      }));
    }
    let readable = /* @__PURE__ */ new Set(), pending = /* @__PURE__ */ new Map();
    async function read(key, asText = !1) {
      if (!embedded) return localStorage.getItem(key);
      if (!has("getStorage", 9460)) throw error("无法读取存档");
      let data = (await call("getStorage", { key }, 1800)).data, value = data === null || data === "" ? null : JSON.parse(data);
      if (value !== null && (asText ? typeof value != "string" : !Number.isFinite(value))) throw error("存档格式错误");
      return readable.add(key), value;
    }
    function write(key, value) {
      let task = (pending.get(key) || Promise.resolve()).catch(() => {
      }).then(async () => {
        if (!embedded) {
          localStorage.setItem(key, String(value));
          return;
        }
        if (!readable.has(key) || !has("setStorage", 9460)) throw error("无法保存进度");
        let result = await call("setStorage", { key, data: JSON.stringify(value) });
        if (!result || result.errMsg !== "setStorage:ok" || await read(key, typeof value == "string") !== value) throw error("未能确认存档");
      });
      return pending.set(key, task), task;
    }
    return {
      init,
      ensureVersion,
      has,
      embedded,
      call,
      follow,
      canReward,
      canNavigate,
      source,
      navigate,
      passKey,
      openPass,
      comment,
      post,
      canWriteMedia,
      cleanMedia,
      read,
      write,
      flush: () => Promise.all(Array.from(pending.values()).map((p) => p.catch(() => {
      }))),
      windowInfo: () => has("getWindowInfo", 9490) ? call("getWindowInfo") : Promise.resolve(null),
      reward,
      setRewardRetention
    };
  }

  // 00-公共基础/share-files.js
  function createShareFiles(root, has, call) {
    if (typeof root != "string" || !root || !has("statFile", 9490) || !has("unlink", 9490)) return null;
    let prefix = root + (root.endsWith("/") ? "" : "/") + "xhs-kit-share-v1-", paths = { cover: prefix + "cover.jpg", video: prefix + "clip.mp4", comment: prefix + "comment.jpg" }, writable = ["getFileStorageInfo", "writeFile", "appendFile"].every((name) => has(name, 9490)), tail = Promise.resolve(), routing = !1;
    function serial(task) {
      let next = tail.then(task);
      return tail = next.catch(() => {
      }), next;
    }
    async function remove(key) {
      let filePath = paths[key], info;
      try {
        info = await call("statFile", { filePath }, 900);
      } catch (e) {
        return;
      }
      if (!(!info || info.isDir !== !1))
        try {
          await call("unlink", { filePath }, 900);
        } catch (e) {
          console.warn("分享素材未能清理，将在下次开局重试。");
        }
    }
    function clean(exiting = !1) {
      if (exiting && routing) return;
      let sweep = serial(async () => {
        routing = !1, await Promise.all(Object.keys(paths).map(remove));
      });
      if (!exiting)
        return new Promise((resolve) => {
          let timer = setTimeout(resolve, 2e3);
          sweep.then(() => {
            clearTimeout(timer), resolve();
          });
        });
    }
    async function write(key, url, limit, active) {
      let filePath = paths[key], header = key === "video" ? "data:video/mp4;base64," : "data:image/jpeg;base64,";
      if (!filePath || !url || !url.startsWith(header)) throw Error("分享素材格式有误，请重试。");
      let encoded = url.slice(header.length), size = Math.floor(limit / 3) * 4;
      if (!Number.isSafeInteger(size) || size < 4 || !encoded.length) throw Error("暂时无法准备分享文件。");
      let total = 0;
      for (let i = 0; i < encoded.length; i += size) {
        if (!active()) return;
        let data = encoded.slice(i, i + size), bytes = data.length / 4 * 3 - (data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0), result = await call(i ? "appendFile" : "writeFile", { filePath, data, encoding: "base64" }, 5e3, key === "video" ? i ? "视频分片追加" : "视频分片写入" : key === "cover" ? "封面分片写入" : "");
        if (!result || result.writtenBytes !== bytes) throw Error("分享素材写入不完整，请重试。");
        total += bytes;
      }
      if (!active()) return;
      let info = await call("statFile", { filePath }, 4e3, key === "comment" ? "" : "校验分享文件");
      if (!info || info.isDir !== !1 || info.size !== total) throw Error("分享文件校验失败，请重试。");
    }
    function use(items, active, send) {
      return serial(async () => {
        if (!active()) return;
        let keys = Object.keys(items), info = await call("getFileStorageInfo", void 0, 4e3, items.video ? "读取分享空间" : "");
        if (!info || !info.writeChunkMaxBytes) throw Error("暂时无法读取分享空间，请稍后重试。");
        let keepComment = !1;
        try {
          let handles = {};
          for (let key of keys) {
            if (!active()) return;
            await write(key, items[key], info.writeChunkMaxBytes, active), handles[key] = paths[key];
          }
          if (!active()) return;
          routing = !0, await send(handles), keepComment = !!handles.comment;
        } finally {
          routing = keepComment, keepComment || await Promise.all(keys.map(remove));
        }
      });
    }
    return { writable, clean, use };
  }

  // 00-公共基础/ink.js
  function comic(c) {
    let k = "#251d29", paper = "#fff8df", gold = "#ffdd32", red = "#ff6547";
    function paint(fill, sw, line = k) {
      fill && (c.fillStyle = fill, c.fill()), sw && (c.strokeStyle = line, c.lineWidth = sw, c.stroke());
    }
    function box(x, y, w, h, r, fill, sw = 0, line) {
      if (c.beginPath(), c.roundRect) c.roundRect(x, y, w, h, r);
      else {
        let a = Math.min(r, w / 2, h / 2);
        c.moveTo(x + a, y), c.arcTo(x + w, y, x + w, y + h, a), c.arcTo(x + w, y + h, x, y + h, a), c.arcTo(x, y + h, x, y, a), c.arcTo(x, y, x + w, y, a), c.closePath();
      }
      paint(fill, sw, line);
    }
    function oval(x, y, w, h, fill, sw = 0, rot = 0, line) {
      c.beginPath(), c.ellipse(x, y, w, h, rot, 0, Math.PI * 2), paint(fill, sw, line);
    }
    function path(d, fill, sw = 0, line = k) {
      let p = new Path2D(d);
      return fill && (c.fillStyle = fill, c.fill(p)), sw && (c.strokeStyle = line, c.lineWidth = sw, c.stroke(p)), p;
    }
    function at(x, y, r, f, sx = 1, sy = sx) {
      c.save(), c.translate(x, y), c.rotate(r), c.scale(sx, sy), f(), c.restore();
    }
    function label(str, x, y, size, fill = k, edge = 0, outline = k, weight = 900) {
      c.font = weight + " " + size + 'px "Arial Black",Arial,"Microsoft YaHei","PingFang SC",sans-serif', c.textAlign = "center", c.textBaseline = "middle", edge && (c.lineWidth = edge, c.strokeStyle = outline, c.strokeText(str, x, y + 1)), c.fillStyle = fill, c.fillText(str, x, y + 1), c.lineWidth = size * 0.037, c.strokeStyle = fill, c.strokeText(str, x, y + 1);
    }
    function star(x, y, r, fill = gold, angle = 0, n = 5, inner = 0.5, sw = 2.7) {
      c.beginPath();
      for (let i = 0; i < 2 * n; i++) {
        let a = angle + i * Math.PI / n - Math.PI / 2, d = r * (i % 2 ? inner : 1);
        c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      c.closePath(), paint(fill, sw);
    }
    function dots(w, h, step = 8, r = 1.5, col = "#251d2914") {
      c.beginPath();
      for (let y = 0; y < h; y += step) for (let x = y % (step * 2) ? step / 2 : 0; x < w; x += step)
        c.moveTo(x + r, y), c.arc(x, y, r, 0, Math.PI * 2);
      paint(col, 0);
    }
    return { k, paper, gold, red, box, oval, path, at, label, star, dots };
  }

  // 00-公共基础/panel.js
  function createPanel(config, hooks) {
    let host = document.createElement("div");
    host.setAttribute("data-xhs-kit", "");
    let root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<div id="shade" hidden><main><section id="panel" role="dialog" aria-modal="true" aria-labelledby="title" tabindex="-1"><header><button type="button" id="back" class="chip" aria-label="返回">‹</button><i class="icon vote" aria-hidden="true"></i><h1 id="title"></h1></header><div id="contents"></div><div id="message" role="status" hidden></div><div id="voteActions"></div></section></main></div>';
    let $ = (selector) => root.querySelector(selector), shade = $("#shade"), panel = $("#panel"), main = $("main"), back = $("#back"), content = $("#contents"), message = $("#message"), actions = $("#voteActions");
    function style(css) {
      let el = document.createElement("style");
      el.textContent = css, root.appendChild(el);
    }
    style('*{box-sizing:border-box}\n:root{--ink:#251d29;--paper:#fff8df;--gold:#ffdd32;--tint:#c6afff;--mint:#48e6b0;--pink:#ff5996}\n[hidden]{display:none!important}\ncanvas{display:block;width:100%;height:100%}\nbutton{color:inherit;touch-action:manipulation;cursor:pointer;background:none;border:none;padding:0;font-weight:900;font-family:inherit;font-size:1em;line-height:1.2;-webkit-tap-highlight-color:transparent}\nbutton:focus,a:focus{outline:3px solid #1450d3;outline-offset:2px}\nbutton:focus:not(:focus-visible),a:focus:not(:focus-visible){outline:none}\nbutton:disabled{cursor:default;opacity:.65}\n.chip,.primary,.secondary,.choice,.work{background:var(--paper);border:solid .17em var(--ink);border-radius:1em;box-shadow:0 .23em var(--ink);font-weight:900}\n.chip{border-radius:3em;padding:.45em .95em}\n.follow{background:var(--pink);white-space:nowrap;box-shadow:inset 0 -.23em #d52c70,0 .2em var(--ink);color:#251528}\n.follow.on{background:var(--mint);box-shadow:0 .2em var(--ink)}\n.primary,.secondary{position:relative;display:block;width:100%;padding:.77em .5em;font-size:1.21em;line-height:1.15;border-radius:1em}\n.primary{background:var(--gold);box-shadow:inset 0 -.28em #ffa62e,0 .22em var(--ink)}\n.primary:before,.chip.follow:before{content:"";position:absolute;top:10%;left:10%;width:26%;height:.11em;background:#fff9cd;border-radius:2em;pointer-events:none}\nbutton.follow{position:relative}\n.play-vote{display:flex;justify-content:space-between}\n.play-vote button{display:flex;justify-content:center;align-items:center;white-space:nowrap;width:42%;height:100%;font-size:1.4em;border-radius:1.25em;padding:0 0 .12em;border-width:.15em;-webkit-text-stroke:.03em}\n.play-vote .primary{width:54%}\n.play-vote .primary:after{content:"";order:-1;border:solid transparent;border-width:.38em 0 .38em .6em;border-left-color:var(--ink);margin-right:.32em}\n.play-vote .secondary{box-shadow:inset 0 -.25em #25bb91,0 .22em var(--ink)}\n.play-vote .secondary:disabled{background:#e6dff0;color:#716978;border-color:var(--ink);opacity:1;box-shadow:inset 0 -.25em #c6bcd0,0 .22em var(--ink)}\n.work:active,.choice:active,.secondary:active,.primary:active,.chip:active{transform:translateY(.15em)}\n.icon{width:4.1em;height:4.1em;display:block;margin:0 auto;background:url(./xhs-icons.webp) no-repeat;background-size:200% 200%}\n.icon.vote{background-position:100% 0}\n.icon.feedback{background-position:0 100%}\n.icon.reward{background-position:100% 100%}\n#panel{display:flex;flex-direction:column;overflow:hidden;background:var(--paper);touch-action:pan-y}\n#panel header{position:relative;flex:none;height:11%;display:flex;align-items:center;justify-content:center;border-bottom:.2em solid;background-color:var(--tint);background-image:radial-gradient(#251d291d .075em,transparent .09em);background-size:.57em .57em}\n#panel header .icon{display:none}\n#back{position:absolute;left:4%;width:1.44em;height:1.44em;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;font-size:1.96em;line-height:1;padding:0 0 .13em;border-width:.1em;box-shadow:0 .12em var(--ink)}\nh1,h2,h3,p{margin:0;overflow-wrap:break-word;word-break:break-word}\nh1,h2,h3{font-weight:900;-webkit-text-stroke:.025em}\nh1{font-size:1.9em;letter-spacing:.04em;transform:rotate(-2deg) skewX(-5deg);text-shadow:2px 2px white}\nh2{font-size:1.5em;line-height:1.35}\nh3{font-size:1.23em}\n#contents{flex:auto;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;padding:1.25em 1.15em 1.75em;min-height:0;min-width:0;text-align:center}\n#contents>*+*{margin-top:1.04em}\n#contents>.icon{width:7em;height:7em}\n#contents p{font-size:1em;font-weight:700;line-height:1.6}\n#contents .hint{font-size:.91em;color:#63536b;line-height:1.5}\n.card{border:.19em solid var(--ink);border-radius:1.25em;padding:1.1em;background:#fffef9;box-shadow:0 .28em var(--ink)}\n.card>*+*{margin-top:.7em}\n.card.pink{background:#ffe0eb}\n.avatar{display:block;width:4.8em;height:4.8em;object-fit:cover;border:.18em solid var(--ink);border-radius:50%;margin-left:auto;margin-right:auto;background:#efd9ff}\n.choice{width:100%;padding:.9em;text-align:left;background:white;font-size:1.06em}\n.choices>*+*{margin-top:.85em}\n.card>.icon{width:9em;height:9em}\n.choice[aria-pressed=true]{background:var(--mint)}\n.choice[aria-pressed=true]:after{float:right;content:\'✓\'}\ntextarea{display:block;width:100%;min-height:7em;resize:vertical;font:inherit;background:white;border:.15em solid;border-radius:.75em;padding:.7em;touch-action:pan-y;user-select:text;-webkit-user-select:text}\n#message,#toast{background:var(--ink);color:#fff;font-weight:700;text-align:center;font-size:.98em;padding:.78em 1em;line-height:1.45}\n#toast{position:absolute;z-index:3;bottom:32%;left:6%;right:6%;border-radius:.8em;pointer-events:none}\n.secondary{background:var(--mint)}\n#contents a{display:block;text-decoration:none;color:var(--ink);font-weight:900}\n#contents video{display:block;height:20em;max-width:100%;margin:0 auto;background:var(--ink);border-radius:.8em}\n#contents input{max-width:100%;font-size:1em}\r\n\n/* Warm white and mint. All sizing follows the shared panel\'s safe area and font scale. */\n#panel.games {\n  --ink:#25272b;\n  --muted:#64686e;\n  --line:#e6e6e4;\n  --sheet:#fffefa;\n  --mint:#d7f8eb;\n  --action:#0d463f;\n  --pad:1em;\n  width:calc(100% - 2em);\n  height:auto;\n  max-height:calc(100% - 2em);\n  top:50%;\n  left:1em;\n  transform:translateY(-50%);\n  background:var(--sheet);\n  border-radius:1.8em;\n  box-shadow:0 12px 42px #10171f38,0 3px 8px #10171f21;\n  color:var(--ink);\n  font-family:"PingFang SC","Microsoft YaHei",Arial,sans-serif;\n  font-style:normal;\n  font-weight:400;\n  white-space:normal;\n  text-transform:none;\n  color-scheme:light;\n}\n#panel.games header {\n  height:4.4em;\n  min-height:54px;\n  margin:0 var(--pad);\n  background:none;\n  border-bottom:1px solid var(--line);\n}\n#panel.games #title {\n  display:flex;\n  align-items:center;\n  font-size:1.75em;\n  letter-spacing:.02em;\n  transform:none;\n  text-shadow:none;\n  -webkit-text-stroke:0;\n}\n#panel.games #title::before {\n  content:"";\n  width:1.58em;\n  height:1.58em;\n  margin-right:.25em;\n  background:url(./xhs-icons.webp) no-repeat 0 0 / 200% 200%;\n  transform:rotate(-12deg);\n  filter:saturate(.76);\n}\n#panel.games #back {\n  left:-.48em;\n  width:44px;\n  height:44px;\n  padding:0;\n  font-size:1em;\n  color:transparent;\n  background:none;\n  border:none;\n  box-shadow:none;\n}\n#panel.games #back::before,#panel.games #back::after {\n  content:"";\n  position:absolute;\n  left:12px;\n  border:solid var(--ink);\n  border-width:3px 0 0;\n  border-radius:1px;\n  width:21px;\n}\n#panel.games #back::after {\n  width:12px;\n  height:12px;\n  border-left-width:3px;\n  transform:rotate(-45deg);\n}\n#panel.games #contents {\n  flex:0 1 auto;\n  text-align:left;\n  padding:0 var(--pad) .72em;\n}\n#panel.games #contents>*+* {margin-top:0}\n#panel.games .hint,#panel.games .work small {\n  font-size:.9em;\n  font-weight:500;\n  color:var(--muted);\n  line-height:1.45;\n}\n#panel.games .games-author,#panel.games .works,#panel.games .work {\n  display:flex;\n  align-items:center;\n  width:100%;\n  text-align:left;\n}\n#panel.games .games-author {padding:.88em 0 .6em}\n#panel.games .avatar {\n  width:3.9em;\n  height:3.9em;\n  flex:none;\n  margin:0 .7em 0 0;\n  border:0;\n  background:var(--mint);\n  text-align:center;\n  font-weight:800;\n  line-height:3.9em;\n}\n#panel.games .games-info,#panel.games .work span {\n  min-width:0;\n  flex:1;\n  word-break:break-word;\n  overflow-wrap:anywhere;\n}\n#panel.games h2,#panel.games h3 {font-size:1.24em;-webkit-text-stroke:0}\n#panel.games #contents .games-handle {margin-top:.2em;font-size:.82em}\n#panel.games #contents .games-bio {\n  padding:.1em 0 .9em;\n  border-bottom:1px solid var(--line);\n  color:#50545a;\n  line-height:1.6;\n  white-space:pre-line;\n}\n#panel.games .follow {\n  flex:none;\n  min-height:44px;\n  min-width:5.3em;\n  margin-left:.55em;\n  padding:0 .8em;\n  background:#e21b3c padding-box;\n  border:solid transparent;\n  border-width:5px 0;\n  box-shadow:none;\n  font-size:.96em;\n  font-weight:700;\n  color:#fff;\n}\n#panel.games .follow:not(.on)::before {content:none}\n#panel.games .follow.on {background:none;border:none;color:var(--action)}\n#panel.games .follow.on::before {\n  top:5px;bottom:5px;left:0;right:0;\n  width:auto;\n  height:auto;\n  background:none;\n  border:1.5px solid #9ed6bf;\n}\n#panel.games .works {\n  justify-content:space-between;\n  padding:.75em 0 .12em;\n}\n#panel.games .works .hint {font-size:1em}\n#panel.games .work {\n  padding:.72em 0;\n  border:0;\n  border-radius:0;\n  background:none;\n  box-shadow:none;\n  line-height:1.35;\n}\n#panel.games .work+.work {border-top:1px solid var(--line)}\n#panel.games .work img,#panel.games .work .icon {\n  width:4.1em;\n  height:4.1em;\n  flex:none;\n  object-fit:cover;\n  border-radius:.84em;\n  margin:0 .75em 0 0;\n}\n#panel.games .work strong {display:block;font-size:1.14em}\n#panel.games .work small {display:block;margin-top:.2em;white-space:pre-line}\n#panel.games .work b {\n  flex:none;\n  min-width:5.8em;\n  margin-left:.55em;\n  padding:.56em .45em;\n  text-align:center;\n  white-space:nowrap;\n  font-size:.94em;\n  font-weight:800;\n  color:var(--action);\n  background:var(--mint);\n  border-radius:1em;\n  box-shadow:inset 0 -2px #afe8d3;\n}\n#panel.games .current b {\n  color:#103a2b;\n  background:linear-gradient(#86f6ac,#50e790);\n  box-shadow:inset 0 -3px #33c77b,0 2px 4px #20814d20;\n}\n#panel.games #contents>.hint:not(.games-bio) {padding:.6em 0;overflow-wrap:anywhere}\n/* The sheet sizes to its contents, so a percentage height cannot cap long titles. */\n#panel.games #message {\n  max-height:24vh;\n  background:var(--ink);\n  overflow-wrap:anywhere;\n  word-break:break-word;\n  overscroll-behavior:contain;\n}\n#panel.games button:focus {outline-color:#13765f;outline-offset:-3px}\n#panel.games button:active {transform:translateY(1px)}\n#panel.games .work:active {transform:none;background:#edf9f3}\n#panel.games .work:active b {transform:translateY(2px);box-shadow:none}\n@media(hover:hover) {\n  #panel.games button:enabled:hover {filter:brightness(.96)}\n}\nmain.compact #panel.games header {height:54px}\nmain.compact #panel.games .games-author {padding:.65em 0 .42em}\nmain.compact #panel.games #contents .games-bio {padding-bottom:.58em;line-height:1.46}\nmain.compact #panel.games .works {padding:.58em 0 .06em}\nmain.compact #panel.games .work {padding:.48em 0}\nmain.compact #panel.games .hint,main.compact #panel.games .work small {font-size:13px}\nmain.compact #panel.games #contents .games-handle {font-size:12px}\n@media(max-width:359px) {\n  #panel.games {--pad:.85em;left:.7em;width:calc(100% - 1.4em)}\n  #panel.games .work img,#panel.games .work .icon {width:3.6em;height:3.6em;margin-right:.55em}\n  #panel.games .avatar {width:3.4em;height:3.4em;line-height:3.4em;margin-right:.55em}\n  #panel.games .hint,#panel.games .work small {font-size:13px}\n  #panel.games #contents .games-handle {font-size:12px}\n}\n\n.pass-card{background:#eee5ff}\n.pass-card .digits{background:var(--paper);border:2px dashed #67497d;letter-spacing:.18em}\n.digits,#contents input.digits{display:block;border:solid .105em var(--ink);border-radius:.45em;text-align:center;letter-spacing:.14em;padding:.4em .2em;width:100%;font:900 1.87em/1.15 Arial,"Microsoft YaHei",sans-serif;color:var(--ink);user-select:text;-webkit-user-select:text;-webkit-touch-callout:default;touch-action:auto}\n.digits::placeholder{font-size:.64em;letter-spacing:.06em}\n#contents .pass-actions{margin-top:.85em}\n#contents .pass-actions>*+*,#issued>*+*,#history>*+*{margin-top:.85em}\n#contents .pass-detail{font-weight:700;font-size:.94em;line-height:1.5}\n#issuer #scope,.pass-card #cardScope{white-space:pre-line}\n#contents .demo-link{display:block;text-decoration:underline;font-size:.96em;padding:.65em 0}\n#contents .account{background:#d5ffe8}\r\n\n#contents .unlock-card{background:#eee5ff;margin-top:5em;padding:1.8em 1.1em}\n#contents .unlock-card .avatar{width:6.4em;height:6.4em}\n#contents .trial-card{margin-top:1.2em;margin-bottom:1.85em;padding:1.35em 1em}\n#contents .trial-card p{margin-top:.28em;color:#594368}\n#contents .trial-follow{background:var(--pink);box-shadow:inset 0 -.28em #d52c70,0 .22em var(--ink)}\n#contents .trial-follow+.hint,#contents #choosePass+.hint{margin-top:.85em}\n#contents .trial-home{min-width:8em;min-height:42px;color:#594368;text-decoration:underline;text-underline-offset:.22em}\n@media(orientation:portrait){#back,#chooseFollow,#choosePass,#confirmFollow{min-width:40px;min-height:40px}}\r\n\n#contents .gallery{width:64%;border-radius:.85em;border:.15em solid}\n.thumbs{display:flex;justify-content:center}\n.thumbs button{width:16%;border:.16em solid transparent;margin:0 .24em;border-radius:.5em;overflow:hidden}\n.thumbs button[aria-pressed=true]{border-color:#7828b3;box-shadow:0 0 0 .15em var(--tint)}\n.thumbs img{display:block;width:100%}\n.poster{display:block;width:58%;margin:0 auto;border:.17em solid;border-radius:1em;box-shadow:0 .25em var(--ink)}\n#contents .pair{display:flex;justify-content:space-between}\n.pair button,.pair a{width:48%;font-size:1.1em}\r\n\n#panel.poll{top:auto;bottom:2.5%;left:3.5%;width:93%;height:auto;min-height:77.5%;max-height:95%;border:.22em solid;border-radius:1.6em;box-shadow:0 .36em var(--ink);outline:none}\n#panel.poll header{height:4.55em;min-height:44px}\n#panel.poll header .icon{display:block;width:4.1em;height:4.1em;margin:0 .4em 0 -.8em}\n#panel.poll #back{left:auto;right:3.6%;font-size:1.78em;padding:0 0 .08em}\n#panel.poll #contents{display:flex;flex-direction:column;padding:1.1em 1em .6em}\n#panel.poll h2{flex:none;font-size:1.38em}\n#panel.poll .choices{display:flex;flex-direction:column;flex:1 0 auto;justify-content:center;margin-top:1.15em}\n#panel.poll .choice{display:flex;align-items:center;flex:1 0 auto;min-height:2.55em;max-height:3.25em;padding:.2em .78em;font-size:1.12em}\n#panel.poll .choice+.choice{margin-top:.7em}\n#panel.poll .dense .choice{min-height:2.38em;margin-top:0}\n#panel.poll .dense .choice+.choice{margin-top:.5em}\n#panel.poll .choice b{flex:none;display:flex;align-items:center;justify-content:center;background:var(--tint);border:.13em solid;border-radius:.55em;width:1.75em;height:1.75em;margin-right:.7em}\n#panel.poll .choice span{flex:auto;overflow-wrap:anywhere}\n#panel.poll .choice:after{content:"";flex:none;width:1.1em;height:1.1em;line-height:1.1;border:.14em solid;border-radius:50%;text-align:center;margin-left:.5em;background:var(--paper)}\n#panel.poll .choice[aria-pressed=true] b{background:var(--gold)}\n#panel.poll .choice[aria-pressed=true]:after{content:"✓";background:var(--ink);border-color:var(--ink);color:white}\n#panel.poll #message{flex:none;color:#673191;background:none;padding:.36em .75em .65em;font-size:.96em}\n#voteActions:empty{display:none}\n#voteActions{flex:none;padding:0 1em 1.25em;text-align:center}\n#voteActions .hint{border-top:.13em dashed #c5b49e;padding:.7em 0 1em;color:#63536b;font-size:.91em;font-weight:700;line-height:1.45}\n#voteActions .hint span{display:block}\n#voteActions .play-vote{height:3.85em}\n.compact #panel.poll #contents{padding:.6em .95em}\n.compact #panel.poll .choices{margin-top:.65em}\n.compact #panel.poll .choice+.choice{margin-top:.52em}\n.compact #panel.poll #message{padding:.1em .6em .45em;font-size:1.04em}\n.compact #voteActions{padding-bottom:1em}\n.compact #voteActions .hint{padding:.38em 0 .65em}\n@media(orientation:portrait){#panel.poll .choices .choice,#voteActions .play-vote{min-height:40px}}\r\n\n:host{color:var(--ink);font-family:Arial,"Microsoft YaHei","PingFang SC",sans-serif;line-height:1.35;text-align:left;letter-spacing:normal}\n#shade{position:fixed;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;z-index:2147483000;background:rgba(37,29,41,.55);padding-top:var(--safe-area-inset-top,0px);padding-bottom:var(--safe-area-inset-bottom,0px)}\n@supports (padding-top:env(safe-area-inset-top,0px)){\n #shade{padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px));padding-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))}\n}\nmain{position:relative;width:100%;height:100%;max-width:450px;max-height:855px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}\n#panel{position:absolute;top:0;left:0;width:100%;height:100%;box-shadow:0 0 0 3px var(--ink)}\n#panel header{min-height:58px}\n#title{max-width:68%;font-size:1.7em;text-align:center;line-height:1.1}\n#message{flex:none;max-height:28%;overflow-y:auto}\nbutton,#back{min-height:40px;min-width:40px}\n#contents img.gallery{display:block;width:64%;max-height:40vh;object-fit:contain;margin-left:auto;margin-right:auto;border:.15em solid;border-radius:.85em}\n#contents .digits,textarea{user-select:text;-webkit-user-select:text}\n#contents .hint{white-space:pre-line}\n#contents video{height:38vh}\n#contents a{padding:.6em .2em}\n@media(max-height:440px){#panel header{min-height:52px}#contents .unlock-card{margin-top:.5em}}\r\n\n#issuer .choice{text-align:center}\n#issuer #notice{font-weight:900;line-height:1.5;color:#872e50}\n#issuer #notice:empty{display:none}\n#issuer #ticket{height:auto}\n#issuer .ticket-area{position:relative}\n#issuer #cardCode{position:absolute;left:25%;width:50%;top:56%;height:17%;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default;touch-action:auto;color:transparent;font:900 2.3em/1.2 Arial,sans-serif}\n#issuer #guide{margin:1.75em .65em 0;border-top:2px dashed #90788d;padding-top:1em;text-align:left}\n#issuer ol{padding:0;list-style:none;margin:.65em 0}\n#issuer li{margin-top:.55em;font-weight:700;font-size:.94em}\n#issuer li b{border:2px solid var(--ink);border-radius:50%;display:inline-block;text-align:center;width:1.85em;line-height:1.6;background:var(--tint);margin-right:.7em}\n#issuer li:nth-child(2) b{background:var(--gold)}\n#issuer li:last-child b{background:var(--mint)}\n#issuer #confirmKey{background:var(--gold)}\n#issuer #history{margin-top:1.6em}\n#issuer #perks{background:#eee5ff;padding:.7em .2em;border-radius:.8em}\n#issuer #perks strong{font-size:1.1em}\n#issuer #perks p{font-size:.87em;margin:.25em 0}\n#issuer #perks small{font-weight:700;color:#665270}\n#issuer.inline>*+*{margin-top:1.04em}\n#issuer.inline #tagline{color:#67497d;font-size:.93em;text-align:center}\n#issuer #returnGame{background:var(--mint)}\n#issuer #sampleKey{font-size:1em}\n#issuer #keyPath{white-space:normal}\n'.replace(":root{", ":host{")), document.body.appendChild(host);
    let job = null, origin, info;
    function resize(rect) {
      rect && (info = rect);
      let buttons = info && info.menuButtons || {}, safe = info && info.safeArea, ratio = info && info.windowWidth ? innerWidth / info.windowWidth : 1, top = Math.max(safe && safe.top || 0, ...Object.keys(buttons).map((k) => buttons[k] && buttons[k].bottom || 0)) * ratio, bottom = safe && info.windowHeight ? Math.max(0, info.windowHeight - safe.bottom) * ratio : 0;
      shade.style.paddingTop = top ? top + 5 + "px" : "", shade.style.paddingBottom = bottom ? bottom + "px" : "";
      let h = innerHeight - top - bottom;
      main.style.fontSize = Math.max(13, Math.min(18, innerWidth / 25, h / 43)) + "px", main.classList.toggle("compact", h < 650);
    }
    function put(tag, text, cls = "", parent = content) {
      let el = document.createElement(tag);
      return cls && (el.className = cls), text && (el.textContent = text), parent.appendChild(el), el;
    }
    function button(label, action, cls = "primary", parent) {
      let b = put("button", label, cls, parent);
      return b.type = "button", b.onclick = action, b;
    }
    function photo(url, alt, cls = "poster", parent) {
      let img = put("img", "", cls, parent);
      return img.alt = alt, img.src = url, img;
    }
    function avatar(parent) {
      if (config.avatar) return photo(config.avatar, config.author, "avatar", parent);
      let canvas = put("canvas", "", "avatar", parent);
      canvas.width = canvas.height = 140;
      let c = canvas.getContext("2d");
      c.fillStyle = "#dabaff", c.fillRect(0, 0, 140, 140);
      let globe = c.createRadialGradient(45, 35, 7, 70, 75, 65);
      globe.addColorStop(0, "#ad59ff"), globe.addColorStop(1, "#730fc6");
      let { oval } = comic(c);
      oval(70, 76, 58, 58, globe, 3);
      for (let x of [66, 100])
        oval(x, 82, 7, 10, "#251d29"), oval(x + 2, 79, 2.8, 3.8, "white");
    }
    function release() {
      let prev = job;
      job = null, prev && prev.cancel && prev.cancel(), prev && prev.dispose && prev.dispose(), content.textContent = actions.textContent = message.textContent = "", message.hidden = !0;
    }
    function close() {
      job && (release(), shade.hidden = !0, origin && origin.isConnected && origin.focus({ preventScroll: !0 }), hooks.onPanel && hooks.onPanel(!1));
    }
    function open(title, goBack = close, poll = !1) {
      let first = !job;
      first && (origin = document.activeElement), release();
      let visit = job = { busy: !1 }, active = () => job === visit;
      function say(text) {
        active() && (message.textContent = text || "", message.hidden = !text);
      }
      async function run(action) {
        if (!active() || visit.busy) return;
        visit.busy = !0;
        let controls = Array.from(panel.querySelectorAll("button:not(#back):not([disabled]),input:not([disabled]),textarea:not([disabled])"));
        controls.forEach((b) => b.disabled = !0), say("准备中…");
        try {
          say(await action(visit));
        } catch (e) {
          say(e.message || "操作未完成，请重试。");
        } finally {
          visit.busy = !1, controls.forEach((b) => b.disabled = !1);
        }
      }
      return shade.hidden = !1, panel.classList.toggle("poll", poll), back.textContent = poll ? "×" : "‹", back.onclick = goBack || close, $("#title").textContent = title, content.scrollTop = 0, resize(), back.focus({ preventScroll: !0 }), first && hooks.onPanel && hooks.onPanel(!0), Object.assign(visit, {
        active,
        say,
        run,
        content,
        actions,
        put,
        button,
        photo,
        avatar,
        hint: (text) => put("p", text, "hint"),
        icon: (name, parent) => put("i", "", "icon " + name, parent)
      });
    }
    root.addEventListener("keydown", (event) => {
      if (event.stopPropagation(), event.key === "Escape" && (event.preventDefault(), back.click()), event.key !== "Tab") return;
      let items = panel.querySelectorAll("button:not([hidden]):not(:disabled),input:not([hidden]):not(:disabled),textarea:not(:disabled),a[href],video[controls]"), first = items[0], last = items[items.length - 1];
      event.shiftKey && root.activeElement === first ? (event.preventDefault(), last.focus()) : !event.shiftKey && root.activeElement === last && (event.preventDefault(), first.focus());
    });
    let onresize = () => resize();
    return window.addEventListener("resize", onresize), { open, close, resize, current: () => job, destroy() {
      close(), window.removeEventListener("resize", onresize), host.remove();
    } };
  }

  // 00-公共基础/core.js
  function setup(hooks = {}, installers) {
    let config = define_PROFILE_default, platform = createPlatform(config, createShareFiles), ui = createPanel(config, hooks), cleanup = [], kit = { platform, close: ui.close, isOpen: () => !!ui.current(), preview: !0 }, ready = platform.init().then((info) => {
      ui.resize(info), platform.windowInfo().then((rect) => ui.resize(rect)).catch(() => {
      });
    });
    async function flush() {
      hooks.save && await hooks.save(), await platform.flush();
    }
    async function jump(active, launch) {
      if (await flush(), !!active()) {
        hooks.silence && hooks.silence();
        try {
          return await launch();
        } finally {
          hooks.resume && hooks.resume();
        }
      }
    }
    function listen(target, event, handler) {
      target.addEventListener(event, handler), cleanup.push(() => target.removeEventListener(event, handler));
    }
    function start() {
      let play = hooks.start || function() {
      };
      if (kit.gate) return kit.gate.enter(play);
      play();
    }
    let ctx = { config, hooks, platform, ui, ready, kit, flush, jump, listen, start, cleanup };
    for (let install7 of installers) install7(ctx);
    return kit.ready = ready, kit.start = start, kit.destroy = () => {
      for (let dispose of cleanup.splice(0)) dispose();
      ui.destroy();
    }, kit;
  }

  // 01-更多游戏/index.js
  function install({ kit, config, platform, ui, ready, jump, start }) {
    function guide() {
      let { put, avatar, hint, button } = ui.open("关注作者", open), card = put("div", "", "card");
      avatar(card), put("h2", "关注 " + config.author, "", card), put("p", "在小红书里点右上角「···」，再点作者名字旁的「关注」。", "", card), hint("已关注却没生效？先退出并重新打开小工具。"), button("知道了", open);
    }
    function open() {
      let v = ui.open("更多游戏"), { put, avatar, button, photo, icon, hint, say, run } = v, panel = v.content.parentElement;
      panel.classList.add("games"), v.dispose = () => panel.classList.remove("games");
      let head = put("div", "", "games-author"), portrait = avatar(head);
      portrait && (portrait.onerror = () => {
        let initial = Array.from(config.author || "玩")[0];
        head.replaceChild(put("span", initial, "avatar", head), portrait);
      });
      let profile2 = put("div", "", "games-info", head);
      put("h2", config.author, "", profile2), config.authorId && put("p", "小红书号：" + config.authorId, "hint games-handle", profile2);
      let follow = button("＋ 关注", () => kit.gate ? kit.gate.guide(open) : guide(), "chip follow", head);
      config.bio && put("p", config.bio, "hint games-bio"), ready.then(async () => {
        let status = kit.pass ? (await kit.pass.refresh({ check: "profile" })).status : await platform.follow();
        v.active() && (follow.textContent = status === 2 ? "作者本人" : status === 1 ? "已关注" : "＋ 关注", follow.classList.toggle("on", status > 0));
      }).catch((e) => say(e.message));
      let works = put("div", "", "works");
      put("h3", "全部作品", "", works), put("span", config.games.length + 1 + " 款", "hint", works);
      let source = platform.source(), list = [{ name: config.title, description: config.description, cover: config.cover }, ...config.games];
      for (let item of list) {
        let current = item === list[0], row = button("", () => {
          if (current) {
            ui.close(), start();
            return;
          }
          if (!platform.canNavigate(item)) {
            say("请在小红书作者主页找到《" + item.name + "》的笔记，点笔记里的小工具进入。");
            return;
          }
          run(async () => (await jump(v.active, () => platform.navigate(item)), "已请求打开《" + item.name + "》。"));
        }, current ? "work current" : "work");
        if (item.cover) {
          let cover = photo(item.cover, "", "", row);
          cover.onerror = () => row.replaceChild(icon("games", row), cover);
        } else icon("games", row);
        let label = put("span", "", "", row);
        put("strong", item.name, "", label), put("small", (item.paid ? "付费 · " : "") + (item.description || "作者作品"), "", label), put("b", current ? "进入游戏" : source === item ? "来源游戏" : platform.canNavigate(item) ? "去玩 ›" : "查看玩法", "", row);
      }
      source && hint("想回到《" + source.name + "》？请先关闭当前小工具，或从作者主页重新打开。");
    }
    kit.games = { open };
  }

  // 03-付费通行证/pass-core.js
  function passCodec(seed, preview, product = "base") {
    let slot = ["base", "stunt", "sandbox", "map"].indexOf(product);
    if (slot < 0) throw Error("未知的通卡类型。");
    let rows = [
      "0317598642",
      "7092154863",
      "4206871359",
      "1750983426",
      "6123045978",
      "3674209581",
      "5869720134",
      "8945362017",
      "9438617205",
      "2581436790"
    ];
    function check(digits2) {
      let n = 0;
      for (let d of digits2) n = Number(rows[n][d]);
      return String(n);
    }
    let valid = (k) => typeof k == "string" && /^[1-9][0-9]{5}$/.test(k) && check(k) === "0";
    function newKey() {
      let word = new Uint32Array(1);
      do
        crypto.getRandomValues(word);
      while (word[0] >= Math.floor(4294967296 / 9e4) * 9e4);
      let d = String(1e4 + word[0] % 9e4);
      return d + check(d);
    }
    function digits(value) {
      let matches = (String(value || "").replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248)).match(/[0-9](?:[\s\-－–—]*[0-9])*/g) || []).map((x) => x.replace(/\D/g, "")).filter((x) => x.length === 6);
      return matches.length === 1 ? matches[0] : "";
    }
    function mix(text) {
      let h = 2166136261;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
      return h = Math.imul(h ^ h >>> 16, 2246822507), (h ^ h >>> 13) >>> 0;
    }
    function codeOf(key) {
      if (!valid(key)) throw Error("密钥校验失败，请核对游戏里的六位数字。");
      let n = (Number(key.slice(0, 5)) + slot * (preview ? 23e3 : 1e5)) % (preview ? 1e5 : 9e5), a = Math.floor(n / 1e3), b = n % 1e3;
      for (let i = 0; i < 4; i++)
        a = (a + mix(seed + "#" + i + "L" + b)) % (preview ? 100 : 900), b = (b + mix(seed + "#" + i + "R" + a)) % 1e3;
      return String((preview ? 9e5 : 0) + a * 1e3 + b).padStart(6, "0");
    }
    return { valid, newKey, digits, codeOf, fits: (key, code) => valid(key) && typeof code == "string" && code === codeOf(key) };
  }
  function passStore(platform, collection) {
    let local = "xhs-kit:preview:" + define_PROFILE_default.id + ":" + collection, unavailable = "暂时无法读取账号记录，请检查网络和小红书版本后重试。", pending = "记录尚未确认，请刷新后再试。";
    function nonce() {
      return Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) => x.toString(16).padStart(8, "0")).join("");
    }
    function sorted(list) {
      if (!Array.isArray(list) || list.some((row) => !row || !row.content || !row.id)) throw Error(unavailable);
      return list.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0).map((row) => row.content);
    }
    async function read() {
      if (!platform.embedded) {
        let raw = localStorage.getItem(local);
        return sorted(raw === null ? [] : JSON.parse(raw));
      }
      let version = await platform.ensureVersion();
      if (version && version < 9510) throw Error("账号记录需要小红书 9.51 或以上版本，请更新后重试。");
      if (!platform.has("queryCloudStorage", 9510)) throw Error(unavailable);
      let list = [], seen = /* @__PURE__ */ new Set(), cursor;
      do {
        let query = { collection };
        cursor && (query.cursor = cursor);
        let page = await platform.call("queryCloudStorage", query);
        if (!page || !Array.isArray(page.items) || page.hasMore && !page.nextCursor || (list.push(...page.items), cursor = page.nextCursor, cursor && seen.has(cursor))) throw Error(unavailable);
        seen.add(cursor);
      } while (cursor);
      return sorted(list);
    }
    async function add(entry, token = nonce()) {
      let content = __spreadProps(__spreadValues({}, entry), { token }), queryOnly = !1;
      if (platform.embedded) {
        if (!platform.has("addCloudStorage", 9510)) throw Object.assign(Error(unavailable), { notWritten: !0 });
        let result;
        try {
          result = await platform.call("addCloudStorage", { collection, items: [{ content }] });
        } catch (e) {
          if ([10001, 10002, 10003, 10005, 1002, 1003, 1006, 2009].includes(e.code)) throw Object.assign(e, { notWritten: !0 });
          queryOnly = e.code === 2004;
        }
        let item = result && result.data && result.data[0];
        if (item && item.status === "FAILED") throw Object.assign(Error("云端未能保存，请稍后重试。"), { notWritten: !0 });
        item && (queryOnly = !0);
      } else {
        let raw = localStorage.getItem(local), rows = raw === null ? [] : JSON.parse(raw);
        sorted(rows), rows.push({ id: String(rows.length + 1).padStart(8, "0"), content }), localStorage.setItem(local, JSON.stringify(rows));
      }
      try {
        let entries = await read();
        if (!entries.some((row) => row.token === token)) throw Error(pending);
        return { entries, token };
      } catch (e) {
        throw queryOnly && (e.queryOnly = !0), e;
      }
    }
    let last = Promise.resolve();
    function serial(task) {
      let next = last.then(task);
      return last = next.catch(() => {
      }), next;
    }
    return { read, add, serial, nonce };
  }

  // 02-关注或付费/access.js
  function gameAccess(platform, codec, extras = {}) {
    let products = Object.keys(extras), store = passStore(platform, define_PROFILE_default.accessCollection), freeRounds = 0, current = null, status = -1, unfollowed = !1, receipt = define_PROFILE_default.id + ":v1:pending-trial", pending = "", restored = !1, queryOnly = !1;
    function remember(token) {
      return pending = token, token || (queryOnly = !1), platform.write(receipt, token).catch(() => {
      });
    }
    function account(entries) {
      let trials = /* @__PURE__ */ new Set(), key = "", followUnlock = !1;
      for (let row of entries)
        if (row.kind === "trial" && row.token) trials.add(row.token);
        else if (row.kind === "follow") followUnlock = !0;
        else if (row.kind === "key" && codec.valid(row.key))
          key || (key = row.key);
        else if (row.kind !== "pass") throw Error("账号记录异常，请重新打开游戏后再试。");
      let receipts = entries.filter((row) => row.kind === "pass" && row.key === key), owned = receipts.some((row) => row.product === void 0 && codec.fits(key, row.code)), licenses = {};
      for (let product of products)
        licenses[product] = owned || receipts.some((row) => row.product === product && extras[product].fits(key, row.code));
      return { trials: Array.from(trials), key, owned, licenses, followUnlock };
    }
    function state(data) {
      let revoked = !data.owned && data.followUnlock && unfollowed, unlocked = data.owned || data.followUnlock && !revoked, reserved = !!pending && data.trials.slice(0, freeRounds).includes(pending), blocked = revoked || !unlocked && !reserved && data.trials.length >= freeRounds;
      return current = __spreadProps(__spreadValues({}, data), { status, revoked, unlocked, blocked, reserved }), current;
    }
    async function append(row) {
      return state(account((await store.add(row)).entries));
    }
    async function read(check = !1, simulate = !1) {
      let data = account(await store.read());
      if (freeRounds && !restored) {
        let saved = await platform.read(receipt, !0).catch(() => null);
        saved && /^[a-f0-9]{32}$/.test(saved) && data.trials.includes(saved) && (pending = saved), restored = !0;
      }
      return !check || data.owned && check !== "profile" ? state(data) : (status = platform.embedded ? await platform.follow() : simulate || data.followUnlock ? 1 : 0, status >= 0 && (unfollowed = status === 0), status > 0 && !data.followUnlock && !data.owned ? append({ kind: "follow" }) : state(data));
    }
    function refresh({ check = !1, simulate = !1, issueKey = !1 } = {}) {
      return store.serial(async () => {
        let data = await read(check, simulate);
        return !data.key && (issueKey === !0 && data.blocked || issueKey === "base" || products.includes(issueKey)) && (data = await append({ kind: "key", key: codec.newKey() })), data;
      });
    }
    function consume(active) {
      return store.serial(async () => {
        if (!active()) return !1;
        let data = await read(!0);
        if (!active() || data.blocked) return !1;
        if (data.unlocked || data.reserved) return !0;
        if (pending) {
          if (data = state(account(await store.read())), !active() || data.blocked) return !1;
          if (data.reserved || data.unlocked) return !0;
          if (queryOnly) throw Error("上次开局仍在同步，请稍后重试或重新打开小工具。");
        }
        let token = pending || store.nonce();
        if (!pending && (await remember(token), !active()))
          return remember(""), !1;
        try {
          let { entries } = await store.add({ kind: "trial" }, token);
          return data = state(account(entries)), !data.blocked && (data.unlocked || data.reserved);
        } catch (e) {
          throw e.notWritten || !platform.embedded ? remember("") : queryOnly = !!e.queryOnly, e;
        }
      });
    }
    function started() {
      !pending || !(current != null && current.reserved) || (remember(""), state(current));
    }
    function owns(data, product) {
      return product === "base" ? data.owned : data.licenses[product] === !0;
    }
    function redeem(key, input, product = "base") {
      return store.serial(async () => {
        if (product !== "base" && !products.includes(product)) throw Error("未知的通卡类型。");
        let data = await read();
        if (data.owned) return data;
        if (!data.key || key !== data.key) throw Error("当前账号的密钥已变化，请刷新后再试。");
        let code = codec.digits(input), receipt2 = { kind: "pass", key, code };
        if (!codec.fits(key, code)) {
          if (product === "base" || !extras[product].fits(key, code)) throw Error("通行码不匹配，请核对密钥和六位通行码。");
          if (owns(data, product)) return data;
          receipt2.product = product;
        }
        let saved = await append(receipt2);
        if (!owns(saved, receipt2.product || "base")) throw Error("暂时无法确认解锁，请重新读取通行证。");
        return saved;
      });
    }
    return { get: () => current, freeRounds, refresh, consume, started, redeem, owns };
  }

  // 03-付费通行证/return.js
  async function returnToGame(platform, config, key, code) {
    return !config.pass.returnEnabled || !config.appId || !platform.has("navigateToMiniTool") ? !1 : (await platform.call("navigateToMiniTool", {
      appId: config.appId,
      extraData: { key, code, product: "base" }
    }, 8e3), !0);
  }
  async function returnedPass(platform, config, codec) {
    if (!config.pass.returnEnabled || !config.pass.appId) return null;
    function from(opts) {
      let ref = opts && opts.miniToolBizQuery && opts.miniToolBizQuery.referrerInfo;
      if (!ref || ref.appId !== config.pass.appId) return null;
      let value = ref.extraData;
      return value && value.product === "base" && codec.fits(value.key, value.code) ? value : null;
    }
    let local = from(window.$xhs && window.$xhs.launchOptions) || from(window.xhs && window.xhs.launchOptions);
    return local || (platform.has("getLaunchOptions") ? from(await platform.call("getLaunchOptions", void 0, 2e3)) : null);
  }

  // 03-付费通行证/index.js
  function install2({ config, kit, ui, platform, ready, jump, listen, cleanup, hooks }) {
    let codec = passCodec("xhs-kit-preview-v1", !0), extras = {};
    for (let product of Object.keys(config.extras || {})) extras[product] = passCodec("xhs-kit-preview-v1", !0, product);
    let access = gameAccess(platform, codec, extras), refresh = async (options) => (await ready, access.refresh(options)), item = config.pass;
    function open(options = {}) {
      let { back, onUnlock, product = "base" } = options;
      if (product !== "base" && !extras[product]) throw Error("未知的通卡类型。");
      let v = ui.open(item.name, back), { put, button, run, say } = v, waiting = put("p", "正在读取账号记录…");
      v.passOptions = options;
      let retry = button("重新读取", () => open(options), "secondary");
      retry.hidden = !0, refresh({ issueKey: product }).then((data) => {
        if (!v.active()) return;
        let owned = access.owns(data, product);
        waiting.remove(), retry.remove();
        let card = put("div", "", "card pass-card");
        put("h2", owned ? "已永久解锁" : item.price + " 元永久解锁", "", card), put("p", item.scope.join("\n"), "pass-detail", card).id = "cardScope", item.note && put("p", item.note, "hint", card), put("p", "我的密钥", "hint", card), put("strong", data.key, "digits", card).id = "myKey", put("p", owned ? "换设备后，用同一账号打开游戏即可恢复。" : "请记下密钥，在通行证里核对或填写。", "hint", card);
        function finish(result) {
          ui.close(), onUnlock && onUnlock(result), hooks.onUnlock && hooks.onUnlock(result);
        }
        if (owned) {
          button(onUnlock ? "继续挑战" : "知道了", () => finish(data));
          return;
        }
        let actions = put("div", "", "pass-actions"), how = "搜索《" + item.name + "》，填入密钥，领到通行码后回游戏输入。", help = put("p", how, "pass-detail", actions);
        if (platform.embedded)
          platform.canNavigate(item) && (help.hidden = !0, button("去领通行证", () => run(async () => {
            try {
              if (await jump(v.active, () => platform.openPass(data.key)))
                return "领到通行码后，点「我已经有卡了」输入六位通行码。";
            } catch (e) {
            }
            return help.hidden = !1, "暂时打不开通行证，请按上方说明手动领卡。";
          }), "primary", actions));
        else {
          help.textContent = "密钥会自动带入，领到测试码后可直接返回兑换。";
          let demo = button("打开本地通行证演示（不收款）", () => kit.pass.openIssuer({
            key: data.key,
            back: () => open(options),
            gameOptions: options
          }), "primary", actions);
          demo.id = "openIssuer";
        }
        let enter = button("我已经有卡了", () => {
          input.hidden = redeem.hidden = !1, enter.hidden = help.hidden = !0, say(""), input.focus(), redeem.scrollIntoView({ block: "nearest" });
        }, "secondary", actions), input = put("input", "", "digits", actions);
        input.id = "passCode", input.placeholder = "六位通行码", input.inputMode = "numeric", input.maxLength = 96, input.autocomplete = "off", input.setAttribute("aria-label", "六位通行码"), input.oninput = () => say("");
        let redeem = button("确认解锁", () => run(async () => {
          let result = await access.redeem(data.key, input.value, product);
          access.owns(result, product) && v.active() && finish(result);
        }), "primary", actions);
        product !== "base" && put("p", "旧版单项码仅解锁「" + config.extras[product].title + "」。", "hint", actions);
        for (let control of actions.querySelectorAll("button,input")) control.setAttribute("aria-describedby", "cardScope");
        input.hidden = redeem.hidden = !0, input.onkeydown = (e) => {
          e.key !== "Enter" || e.isComposing || (e.preventDefault(), e.stopPropagation(), e.repeat || redeem.click());
        }, options.prefill && options.prefill.key === data.key && codec.fits(data.key, options.prefill.code) && (enter.click(), input.value = options.prefill.code, say("已带回通行码，请核对后确认解锁。"));
      }).catch((e) => {
        v.active() && (waiting.textContent = e.message || "无法读取账号记录，请稍后重试。", retry.hidden = !1);
      });
    }
    let last = "", disposed = !1;
    cleanup.push(() => {
      disposed = !0;
    });
    async function receive() {
      let view = ui.current();
      if (!platform.embedded || view && (!view.passOptions || view.busy)) return !1;
      await ready;
      let value = await returnedPass(platform, config, codec);
      if (!value || last === value.key + value.code) return !1;
      let data = await refresh();
      return disposed || ui.current() !== view || view && view.busy || data.owned || value.key !== data.key ? !1 : (last = value.key + value.code, open(__spreadProps(__spreadValues({}, view && view.passOptions || {}), { prefill: value })), !0);
    }
    if (item.returnEnabled) {
      let check = () => receive().catch(() => !1);
      listen(document, "visibilitychange", () => {
        document.hidden || check();
      }), ready.then(check);
    }
    kit.pass = { open, access, refresh, receive, owned: async () => (await refresh()).owned };
  }

  // 07-定时开放/trial.js
  var [, packedAt, trialEndsAt] = "".split(":").map(Number);
  function activeTrialEnd() {
    let now = Date.now();
    return Number.isSafeInteger(packedAt) && Number.isSafeInteger(trialEndsAt) && packedAt > 0 && packedAt <= now && now < trialEndsAt ? trialEndsAt : 0;
  }

  // 02-关注或付费/index.js
  function install3({ kit, config, ui, platform, ready, listen, cleanup }) {
    let { refresh, access } = kit.pass, help = "先退出并重新打开小工具。\n如果还是不行，试试把小红书更新到最新版。", instructions = "在小红书里点右上角「···」，再点作者名字旁的「关注」。";
    function issue(data) {
      return platform.embedded ? platform.has("getFollowStatus", 9510) ? data.status < 0 ? "暂时查不到关注状态。" + help : "" : "当前版本无法核实关注状态，请更新小红书后重试。" : "";
    }
    function guide(back, proceed) {
      let v = ui.open(proceed ? "继续挑战" : "关注作者", back), { put, hint, button, avatar } = v, card = put("div", "", proceed ? "card unlock-card" : "card");
      avatar(card);
      let title = put("h2", "关注 " + config.author, "", card), detail = put("p", instructions, "", card), info = hint("已关注却没生效？" + help);
      proceed && hint(config.followScope.replace(/。$/, "") + "。取关后需重新关注或使用通行证。");
      let check = button("我已关注", () => v.run(async () => {
        let data = await refresh({ check: "profile", simulate: !platform.embedded });
        if (v.active()) {
          if (update(data), data.unlocked) {
            ui.close(), proceed && proceed(data);
            return;
          }
          return issue(data) || "还未确认关注，请按上方提示重试。";
        }
      }));
      check.id = "confirmFollow", proceed || button("知道了", back || ui.close, "secondary");
      function update(data) {
        if (!v.active() || !data) return;
        let good = data.unlocked;
        title.textContent = data.status === 2 ? "这是你的作品" : data.owned ? "已永久解锁" : good ? "谢谢关注！" : data.revoked ? "重新关注作者" : "关注 " + config.author, detail.textContent = good ? data.owned ? config.pass.benefit : config.followScope : instructions, info.textContent = good ? "" : issue(data) || "已关注却没生效？" + help, info.hidden = good, check.textContent = good ? "继续挑战" : platform.embedded ? issue(data) ? "重新查询" : "我已关注" : "本地演示 · 模拟关注", check.hidden = !!(!proceed && good);
      }
      v.onAccount = update, update(access.get()), proceed || refresh({ check: "profile" }).then(update).catch((e) => v.say(e.message));
    }
    function choice(data, proceed) {
      let v = ui.open(data.revoked ? "继续挑战" : "解锁游戏"), { put, hint, button, avatar } = v, card = put("div", "", "card unlock-card trial-card");
      avatar(card), put("h2", data.revoked ? "当前未关注作者" : "一起玩《" + config.title + "》吧！", "", card), put("p", issue(data) ? "关注状态尚未确认，稍后可以重试。" : "关注作者或使用通行证即可开玩。", "", card);
      let back = () => choice(access.get(), proceed), label = issue(data) ? "重新查询关注状态" : data.revoked ? "重新关注，继续挑战" : "关注作者，免费玩基础模式";
      button(label, () => guide(back, proceed), "primary trial-follow").id = "chooseFollow", hint(issue(data) || config.followScope), button(config.pass.price + " 元永久畅玩", () => kit.pass.open({ back, onUnlock: proceed })).id = "choosePass", hint(config.pass.benefit), button("返回大厅", ui.close, "trial-home"), v.onAccount = (fresh) => {
        v.active() && fresh.unlocked && (ui.close(), proceed(fresh));
      };
    }
    let pending = !1, disposed = !1;
    cleanup.push(() => {
      disposed = !0;
    });
    async function enter(proceed = () => {
    }) {
      if (pending || disposed || ui.current()) return;
      pending = !0;
      let data;
      try {
        await ready;
        let trialEndsAt2 = activeTrialEnd();
        if (trialEndsAt2) {
          let account = access.get() || {
            status: -1,
            owned: !1,
            unlocked: !1,
            revoked: !1,
            licenses: {},
            key: "",
            trials: [],
            reserved: !1,
            followUnlock: !1
          };
          data = __spreadProps(__spreadValues({}, account), { trial: !0, trialEndsAt: trialEndsAt2, blocked: !1 });
        } else data = await refresh({ check: !0 });
      } catch (e) {
        if (!disposed && !ui.current()) {
          let v = ui.open("账号同步");
          v.put("h2", "暂时无法同步账号"), v.put("p", e.message), v.button("重试进入", () => {
            ui.close(), enter(proceed);
          });
        }
        return;
      } finally {
        pending = !1;
      }
      disposed || ui.current() || (data.blocked ? choice(data, proceed) : proceed(data));
    }
    listen(document, "visibilitychange", () => {
      if (document.hidden) return;
      let v = ui.current();
      v && v.onAccount && !v.busy && refresh({ check: !0 }).then(v.onAccount).catch((e) => v.say(e.message));
    }), kit.gate = { enter, guide, query: async () => (await ready, platform.follow()), refresh: () => refresh({ check: !0 }) };
  }

  // 04-视频和图文笔记/capture.js
  function createNotes(config, hooks) {
    let world = hooks.canvas, recordAudio = hooks.recordAudio || ((stream) => {
      let node = hooks.audioNode;
      if (!node) return null;
      let target = node.context.createMediaStreamDestination();
      node.connect(target), stream.addTrack(target.stream.getAudioTracks()[0]);
      let tick = () => {
      };
      return tick.stop = () => node.disconnect(target), tick;
    }), noteTags = config.tags || "", clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n)), opening = null, highlight = null, album = null, live = null, attempted = !1;
    function clearStills() {
      opening && (opening.width = 0), highlight && (highlight.width = 0), opening = highlight = null;
    }
    function reset() {
      live && live.cancel(), album && (album.images.length = 0, album.image = album.video = album.rebuild = null), attempted = !1, clearStills(), album = null;
    }
    function drawScene(c, shot) {
      let [x, y, w, h] = shot || [0, 0, 400, 428], scale = Math.min(400 / world.width, 428 / world.height), width = world.width * scale, height = world.height * scale;
      c.save(), c.beginPath(), c.rect(0, 0, 400, 428), c.clip(), c.scale(400 / w, 428 / h), c.drawImage(world, (400 - width) / 2 - x, (428 - height) / 2 - y, width, height), c.restore();
    }
    function still() {
      let frame = document.createElement("canvas");
      frame.width = 800, frame.height = 856;
      let c = frame.getContext("2d");
      return c.fillStyle = "#fff8df", c.fillRect(0, 0, 800, 856), c.scale(2, 2), drawScene(c), frame;
    }
    function composite(out, layer, shot) {
      let c = out.getContext("2d");
      c.fillStyle = "#fff8df", c.fillRect(0, 0, out.width, out.height), c.save(), c.scale(out.width / 400, out.width / 400), c.translate(0, 116), drawScene(c, shot), c.restore(), c.drawImage(layer, 0, 0, out.width, out.height);
    }
    function closeUp(s) {
      if (!s.over || s.win || !(s.after > 0.84) || !s.focus) return null;
      let [x, y] = s.focus, progress = clamp((s.after - 0.84) / 0.64, 0, 1), scale = 1 + 0.65 * progress * progress * (3 - 2 * progress), w = 400 / scale, h = 428 / scale;
      return [clamp(x - w / 2, 0, 400 - w), clamp(y - h * 0.52, 0, 428 - h), w, h];
    }
    function surface(w) {
      let el = document.createElement("canvas");
      return el.width = w, el.height = w * 1.9, el;
    }
    function paint(layer, s) {
      let c = layer.getContext("2d"), { box, at, dots, label, star, paper, k, gold } = comic(c);
      c.clearRect(0, 0, layer.width, layer.height), c.save();
      try {
        if (c.scale(layer.width / 400, layer.width / 400), hooks.overlay) return hooks.overlay(c, s);
        box(0, 0, 400, 113, 0, "#c6afff"), dots(400, 112), at(200, 54, -0.04, () => label(config.title, 0, 0, Math.min(38, 296 / config.title.length), paper, 7, k));
        for (let d of [-1, 1]) star(200 + d * 172, 51 + 7 * d, 12);
        box(0, 112, 400, 4, 0, k), box(0, 542, 400, 4, 0, k), box(16, 568, 368, 162, 16, "#ffabc8", 3), box(16, 562, 368, 162, 16, paper, 3), box(106, 579, 188, 36, 16, gold, 3), label(s.over ? "本局战报" : "挑战进行中", 200, 596, 18);
        let line = String(s.headline || config.title), chat = s.chat && s.chat.lines[s.chat.shown - 1], detail = String(chat && (chat.text || chat) || s.detail || config.description || "");
        label(line, 200, 651, Math.min(28, 336 / line.length)), label(detail, 200, 691, Math.min(17, 336 / detail.length), "#624b71");
      } finally {
        c.restore();
      }
    }
    function poster(s) {
      let out = surface(800), layer = surface(800), chat = s.chat && __spreadProps(__spreadValues({}, s.chat), { shown: s.chat.lines.length, time: 4 });
      try {
        paint(layer, __spreadProps(__spreadValues({}, s), { chat })), composite(out, layer);
      } finally {
        layer.width = 0;
      }
      return out;
    }
    function page(scene, tag, headline, detail, accent, chat) {
      let out = document.createElement("canvas");
      out.width = 900, out.height = 1200;
      let c = out.getContext("2d"), { k, box, dots, star, at, label, paper, gold } = comic(c);
      c.scale(2, 2), c.lineJoin = "round", box(0, 0, 450, 600, 0, accent), dots(450, 600, 9, 1.3, "#251d2922"), at(225, 40, -0.038, () => {
        label(config.title, 0, 3, Math.min(38, 300 / config.title.length), k, 9, k), label(config.title, 0, -1, Math.min(38, 300 / config.title.length), paper, 7, k);
      });
      for (let d of [-1, 1]) star(225 + 174 * d, 41 + 7 * d, 13, gold, 0.1 * d, 4, 0.42, 3);
      box(20, 85, 410, 407, 17, k), c.save(), box(20, 79, 410, 407, 16, paper), c.clip(), chat ? c.drawImage(chat, 0, 232, 800, 856, 20, 79, 410, 407) : c.drawImage(scene, 0, 32, 800, 794, 20, 79, 410, 407), c.restore(), box(20, 79, 410, 407, 16, null, 4), box(22, 510, 406, 75, 17, k), box(22, 505, 406, 75, 17, paper, 3.5), at(225, 497, -0.028, () => {
        box(-91, -16, 182, 32, 15, gold, 3), label(tag, 0, -1, 16);
      }), label(headline, 225, 534, Math.min(27, 350 / headline.length)), label(detail, 225, 561, Math.min(16, 366 / detail.length), "#624b71");
      let url;
      try {
        url = out.toDataURL("image/jpeg", 0.93);
      } finally {
        out.width = 0;
      }
      if (!url.startsWith("data:image/jpeg;base64,")) throw Error("图片生成失败。");
      return url;
    }
    function finish(state = {}) {
      if (album) return album;
      let s = __spreadProps(__spreadValues({}, state), { over: !0 }), headline = String(s.headline || (s.win ? "挑战成功！" : "这局我尽力了！")), detail = String(s.detail || config.description || "本局回顾"), quotes = s.quotes && s.quotes.length ? s.quotes : [
        { title: headline, text: "我在《" + config.title + "》的这一局，" + detail + "。" },
        { title: config.title + "挑战", text: headline + " 换你来试试？" }
      ];
      album = { headline, quotes, detail, images: [] };
      let cover;
      try {
        cover = poster(__spreadProps(__spreadValues({}, s), { headline, detail }));
      } catch (e) {
        throw reset(), e;
      }
      if (live)
        try {
          album.image = cover.toDataURL("image/jpeg", 0.93), album.video = live.end(s, cover);
        } catch (e) {
          live && live.cancel();
        }
      album.rebuild = () => {
        album.images = [
          page(highlight, "高光时刻", headline, detail, "#c6afff", highlight ? null : cover),
          page(opening, "事情的起因", s.openingTitle || config.title, s.goal || config.description || "准备开始！", "#64e8c1", opening ? null : cover),
          page(world, "结局揭晓", s.endingTitle || headline, s.ending || detail, "#ffabc8", cover)
        ];
      };
      try {
        album.rebuild();
      } catch (e) {
        return album;
      }
      return album.rebuild = null, clearStills(), album;
    }
    function retryPhotos() {
      if (!(album != null && album.rebuild)) return !1;
      try {
        return album.rebuild(), !0;
      } catch (e) {
        return album.photosFailed = !0, !1;
      } finally {
        album.rebuild = null, clearStills();
      }
    }
    function draft(index, kind) {
      let { title, text } = album.quotes[index], item = { title, caption: text, content: text + "\n《" + config.title + "》" + album.detail + "\n" + noteTags };
      if (kind === "video") return __spreadProps(__spreadValues({}, item), { image: album.image, clip: album.video });
      if (!album.images.length) throw Object.assign(Error("本局图集未能生成。"), { gallery: !0 });
      return __spreadProps(__spreadValues({}, item), { images: album.images });
    }
    function type() {
      return !window.MediaRecorder || !MediaRecorder.isTypeSupported || !world.captureStream ? "" : ["video/mp4;codecs=avc1.42E01F", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
    }
    function toURL(file, owner) {
      return new Promise((resolve, reject) => {
        let reader = new FileReader();
        owner.cancel = () => reader.abort(), reader.onloadend = () => {
          owner.cancel = null, reader.result ? resolve(reader.result) : reject(new Error("视频读取失败，请重试或改发图文。"));
        }, reader.readAsDataURL(file);
      });
    }
    function pauseClip(paused) {
      if (live) try {
        live.pause(paused);
      } catch (e) {
        live.cancel(), attempted = !1;
      }
    }
    function capture(s = {}, now = performance.now()) {
      if (!(album || document.hidden)) {
        if (!world || !world.width || !world.height) throw Error("请在创建套件时传入已绘制的游戏 canvas。");
        try {
          !opening && !s.over && (opening = still()), !highlight && (s.highlight || s.over && (!s.challenge || s.challenge.ended) && s.after >= (s.win ? 0.64 : 0.37)) && (highlight = still());
        } catch (e) {
        }
        try {
          if (live && !s.over && live.elapsed(now) > (s.stage === 2 ? 21e3 : 14e3) && (live.cancel(), attempted = !1), !attempted) {
            attempted = !0;
            let mime = type();
            mime && (live = startClip(mime, now));
          }
          live && live.draw(s, now);
        } catch (e) {
          live && live.cancel();
        }
      }
    }
    function startClip(mimeType, begin) {
      let out = surface(640), layer = surface(800), shot = null, overlay = (s) => paint(layer, s), stream = out.captureStream(24), chunks = [], sound, recorder, raf, timer, settle, closed = !1, next = -1 / 0, pausedAt = null, ending = !1, result = new Promise((resolve) => {
        settle = resolve;
      });
      function stop(file) {
        if (!closed) {
          if (closed = !0, clearTimeout(timer), cancelAnimationFrame(raf), recorder && (recorder.ondataavailable = recorder.onerror = recorder.onstop = null, recorder.state !== "inactive"))
            try {
              recorder.stop();
            } catch (e) {
            }
          if (sound) try {
            sound.stop();
          } catch (e) {
          }
          stream.getTracks().forEach((track) => track.stop()), chunks.length = 0, out.width = layer.width = 0, live === session && (live = null), settle(file);
        }
      }
      let session = {
        cancel: () => stop(null),
        elapsed: (now) => now - begin,
        pause(paused) {
          paused && recorder.state === "recording" ? (recorder.pause(), pausedAt = performance.now()) : !paused && recorder.state === "paused" && (recorder.resume(), begin += performance.now() - pausedAt, pausedAt = null);
        },
        draw(s, now) {
          pausedAt !== null || now < next - 1 || (next = (now - next > 1e3 / 24 ? now : next) + 1e3 / 24, shot = closeUp(s), overlay(s, "note"), composite(out, layer, shot), sound && sound(s));
        },
        end(s, cover) {
          let frames = [], lines = s.chat ? s.chat.lines : [];
          shot = null;
          for (let shown = 1; shown < lines.length; shown++) {
            let board = surface(640);
            overlay(__spreadProps(__spreadValues({}, s), { chat: { lines, shown, time: 4 } }), "note"), composite(board, layer), frames.push(board);
          }
          frames.push(cover);
          let ctx = out.getContext("2d"), state = __spreadValues({}, s), previous = -1, elapsed = 0, stamp;
          function endingFrame(now) {
            if (!closed)
              try {
                stamp !== void 0 && pausedAt === null && (elapsed += Math.min(100, now - stamp)), stamp = now;
                let i = Math.min(frames.length - 1, Math.floor(elapsed / 480));
                previous !== i && sound && lines.length && sound(__spreadProps(__spreadValues({}, state), { chat: { lines, shown: i + 1 } })), previous = i, ctx.drawImage(frames[i], 0, 0, out.width, out.height), elapsed < (lines.length ? 2080 : 650) ? raf = requestAnimationFrame(endingFrame) : (ending = !0, timer = setTimeout(() => stop(null), 4e3), recorder.stop());
              } catch (e) {
                stop(null);
              }
          }
          return raf = requestAnimationFrame(endingFrame), result;
        }
      };
      try {
        let av = "video/mp4;codecs=avc1.42E01F,mp4a.40.2";
        if (MediaRecorder.isTypeSupported(av))
          try {
            sound = recordAudio(stream), sound && (mimeType = av);
          } catch (e) {
          }
        return recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 28e5 }), recorder.ondataavailable = (e) => {
          e.data.size && chunks.push(e.data);
        }, recorder.onerror = () => stop(null), recorder.onstop = () => stop(ending && chunks.length ? new Blob(chunks, { type: "video/mp4" }) : null), recorder.start(), session;
      } catch (e) {
        return stop(null), null;
      }
    }
    return { reset, finish, draft, capture, pauseClip, toURL, retryPhotos };
  }

  // 04-视频和图文笔记/index.js
  function install4({ kit, config, hooks, ui, platform, ready, listen, cleanup, flush }) {
    let notes = createNotes(config, hooks), index = 0, album = null, paused = !1, view = null, draft = (kind = "photos") => {
      if (!album) throw Error("请先完成一局，再查看战报。");
      return notes.draft(index, kind);
    };
    function next() {
      return album ? (index = (index + 1) % album.quotes.length, album.quotes[index].text) : "";
    }
    function reset() {
      return view && view.active() && ui.close(), view = album = null, paused = !1, index = 0, notes.reset(), platform.cleanMedia();
    }
    function finish(state) {
      if (!hooks.canvas) throw Error("请传入游戏 canvas。");
      return album = notes.finish(state), album;
    }
    async function send(kind, v, file) {
      let item = draft(kind);
      if (kind === "video") {
        if (!file) throw Error("本局无法自动生成视频，请改发图文。");
        if (item.video = await notes.toURL(file, v), !v.active()) return;
        await flush();
      }
      if (v.active())
        return await platform.post(item, v.active, () => v.say("正在打开小红书…")), "请在小红书查看笔记发布状态。";
    }
    function open(kind = "photos") {
      let video = kind === "video", v = view = ui.open(video ? "视频笔记" : "本局图集"), { put, hint, button, photo, say, run } = v, item;
      try {
        item = draft(kind);
      } catch (e) {
        say(e.message), e.gallery && album.rebuild && button("重新生成", () => {
          notes.retryPhotos() ? open(kind) : say("本局图集未能生成，请试试视频笔记。");
        }), album && album.video && button("视频笔记", () => open("video"), "secondary");
        return;
      }
      function controls(file) {
        let text = put("p", item.content);
        text.style.whiteSpace = "pre-line";
        let pair = put("div", "", "pair");
        if (button("↻ 换一句", () => {
          next(), text.textContent = draft(kind).content;
        }, "secondary", pair), platform.embedded)
          button(video ? "发视频笔记" : "发图文笔记", () => run(() => send(kind, v, file)), "primary", pair);
        else {
          let a = put("a", video ? "保存视频" : "保存此图", "primary", pair);
          a.download = video ? "round.mp4" : "round.jpg", a.href = video ? v.url : hero.src, save = a, hint("本地演示仅供预览。接入小红书后可打开发笔记页面。");
        }
        button(video ? "改发图文笔记" : "视频笔记", () => open(video ? "photos" : "video"), "secondary"), kit.comments && album.images.length && button("晒到评论区 ›", () => kit.comments.open(draft("comment")), "trial-home");
      }
      let hero, save;
      if (!video) {
        let choose = function(i) {
          hero.src = item.images[i], hero.alt = "本局图集 · 第 " + (i + 1) + " 张", Array.from(thumbs.children).forEach((el, j) => el.setAttribute("aria-pressed", String(i === j))), save && (save.href = hero.src);
        };
        hero = photo(item.images[0], "本局图集", "gallery");
        let thumbs = put("div", "", "thumbs");
        item.images.forEach((url, i) => photo(url, "查看第 " + (i + 1) + " 张", "", button("", () => choose(i), "", thumbs))), choose(0), controls();
        return;
      }
      let desc = hint("本局短片收尾中…");
      run(async () => {
        await ready;
        let file = await item.clip;
        if (!v.active()) return;
        let blocked = platform.embedded && (!platform.has("postNote", 9430) || !platform.canWriteMedia());
        if (blocked || !file) {
          desc.textContent = blocked ? "当前小红书版本无法带入视频，请更新或改发图文。" : "本局无法自动生成视频，可以分享三张现场漫画。", button("改发图文笔记", () => open("photos"));
          return;
        }
        if (platform.embedded)
          photo(item.image, "本局视频封面", "poster"), desc.textContent = "视频已生成。点「发视频笔记」到小红书发布页预览和编辑。";
        else {
          let player = put("video");
          player.controls = player.playsInline = !0, player.poster = item.image, v.url = URL.createObjectURL(file), player.src = v.url, v.dispose = () => {
            player.pause(), player.removeAttribute("src"), player.load(), URL.revokeObjectURL(v.url);
          }, desc.textContent = "✓ 本局视频已剪好";
        }
        controls(file);
      });
    }
    function pause(value) {
      paused = !!value, notes.pauseClip(paused || document.hidden);
    }
    listen(document, "visibilitychange", () => pause(paused)), listen(window, "pagehide", () => platform.cleanMedia(!0)), cleanup.push(reset), kit.notes = { capture: notes.capture, finish, reset, pause, open, draft, next, retryPhotos: notes.retryPhotos };
  }

  // 05-评论/poll.js
  var today = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10);
  function createPollHistory(platform, questions) {
    let visitKey = define_PROFILE_default.id + ":v2:poll-visit", votedKey = define_PROFILE_default.id + ":v2:poll-voted", dayKey = define_PROFILE_default.id + ":v1:poll-day", visit, shownDay, votedDay, canSaveVisit = !1, busy = !1, readVote = () => platform.read(votedKey, !0).catch(() => console.warn("无法读取本机投票记录，已暂停自动提醒。"));
    async function load() {
      let [raw, shown2, voted] = await Promise.all([
        platform.read(visitKey, !0).catch(() => console.warn("无法读取投票进度，本次只在游戏内轮换。")),
        platform.read(dayKey, !0).catch(() => console.warn("无法读取本机投票提醒日期。")),
        readVote()
      ]);
      if (shownDay = shown2, votedDay = voted, canSaveVisit = raw !== void 0, raw)
        try {
          let saved = JSON.parse(raw);
          /^\d{4}-\d{2}-\d{2}$/.test(saved.day) && Number.isSafeInteger(saved.index) && saved.index >= 0 && saved.index < questions.length && (visit = saved);
        } catch (e) {
        }
      current();
    }
    function current() {
      let day = today();
      return (!visit || day > visit.day) && (visit = { day, index: visit ? (visit.index + 1) % questions.length : 0 }, canSaveVisit && platform.write(visitKey, JSON.stringify(visit)).catch(() => console.warn("本机投票进度未能保存。"))), { day: visit.day, number: visit.index + 1, total: questions.length, poll: questions[visit.index] };
    }
    let available = () => !busy && (!votedDay || votedDay < today());
    function shouldPrompt() {
      return votedDay !== void 0 && shownDay !== void 0 && shownDay !== today() && available() && (!platform.embedded || platform.has("interactionOpenApi", 9490));
    }
    function shown(day) {
      shownDay !== day && (shownDay = day, platform.write(dayKey, day).catch(() => console.warn("本机投票提醒日期未能保存。")));
    }
    async function vote(day, content, image, active) {
      let checkDay = () => {
        if (day !== today()) throw Error("今天的题目已更新，请重新选择。");
      };
      if (checkDay(), !available()) throw Error("今天已经投过票了。");
      busy = !0;
      let marked = !1, previous;
      try {
        if (await platform.flush(), !active()) return;
        await platform.comment(content, image, active, async () => {
          if (votedDay = await readVote(), !!active()) {
            if (checkDay(), votedDay === void 0) throw Error("无法读取本机投票记录，请稍后重试。");
            if (votedDay >= day) throw Error("今天已经投过票了。");
            previous = votedDay, votedDay = day, marked = !0;
            try {
              await platform.write(votedKey, day);
            } catch (e) {
              throw Error("无法保存本机投票记录，请稍后重试。");
            }
            checkDay();
          }
        });
      } catch (e) {
        throw marked && (votedDay = previous, await readVote() === day && await platform.write(votedKey, previous || "").catch(() => console.warn("未能恢复本机投票记录。"))), e;
      } finally {
        busy = !1;
      }
    }
    return { load, current, available, shouldPrompt, shown, vote };
  }

  // 05-评论/index.js
  function install5({ kit, ui, platform, config, hooks, ready, flush, start }) {
    let feedbackText = "";
    function open(item = {}) {
      let image = item.image || item.images && item.images[0], v = ui.open("晒到评论区");
      image && v.photo(image, "评论配图", "gallery");
      let input = v.put("textarea");
      if (input.value = item.caption || "", input.placeholder = "写下你的想法", input.setAttribute("aria-label", "评论内容"), v.hint("将关闭游戏，打开原笔记的公开评论区。你可以修改配文或取消发送。"), !platform.embedded && image) {
        let link = v.put("a", "保存战报图片", "secondary");
        link.download = "comment.jpg", link.href = image;
      }
      v.button("打开评论区", () => submit(v, input, "", image));
    }
    function submit(v, input, prefix, image) {
      let text = input.value.trim();
      if (!text && !image) {
        v.say("请先写下内容。"), input.focus();
        return;
      }
      v.run(async () => {
        if (await ready, await flush(), !!v.active())
          return await platform.comment(prefix + text, image, v.active), "请在评论区确认发送。";
      });
    }
    function feedback() {
      let v = ui.open("问题反馈");
      v.icon("feedback"), v.put("h2", "哪里出了问题？");
      let input = v.put("textarea");
      input.placeholder = "例如「点了开始，没有反应」", input.setAttribute("aria-label", "问题描述"), input.maxLength = 180, input.value = feedbackText, input.oninput = () => {
        feedbackText = input.value, v.say("");
      }, v.button("去评论区反馈", () => submit(v, input, "《" + config.title + "》问题反馈：")), v.hint("将关闭游戏并打开原笔记的公开评论区，请勿填写联系方式等隐私信息。发送前可以修改或取消。");
    }
    function voteImage(lines) {
      if (hooks.voteImage) return hooks.voteImage(lines);
      let card = document.createElement("canvas");
      card.width = 900, card.height = 1200;
      let c = card.getContext("2d"), { box, label, dots, paper, k, gold } = comic(c);
      if (c.scale(2, 2), box(0, 0, 450, 600, 0, "#c6afff"), dots(450, 600), box(18, 77, 414, 474, 22, paper, 4), label(config.title, 225, 40, Math.min(28, 385 / config.title.length)), hooks.canvas) {
        let src = hooks.canvas, scale = Math.min(390 / src.width, 259 / src.height), w = src.width * scale, h = src.height * scale;
        c.drawImage(src, 225 - w / 2, 225 - h / 2, w, h);
      }
      return box(47, 365, 356, 45, 20, gold, 3), label(lines[0], 225, 388, 22), label(lines[1], 225, 451, Math.min(32, 360 / lines[1].length), k), label(lines[2], 225, 506, Math.min(19, 362 / lines[2].length), "#624b71"), card.toDataURL("image/jpeg", 0.93);
    }
    let questions = config.questions || [], history = questions.length ? createPollHistory(platform, questions) : null, loaded = history && ready.then(() => history.load());
    async function vote() {
      let v = ui.open("每日投票", ui.close, !0);
      if (!history) {
        v.say("请先配置投票题目。");
        return;
      }
      try {
        await loaded;
      } catch (e) {
        v.say(e.message);
        return;
      }
      if (!v.active()) return;
      if (!history.available()) {
        v.say("今天已经投过票了。");
        return;
      }
      let { day, number, total, poll } = history.current(), { put, button, say } = v;
      put("h2", poll.title);
      let choices = put("div", "", poll.options.length > 3 ? "choices dense" : "choices"), pick = -1, draft = "", buttons = poll.options.concat(["我有别的想法"]).map((label, i) => {
        let b = button("", () => {
          pick = i, buttons.forEach((el, j) => el.setAttribute("aria-pressed", String(i === j))), send.disabled = !1, draft = i < poll.options.length ? "第" + number + "题，我投" + (i + 1) + "号「" + label + "」！" : "", say(draft || "在评论区写下你的想法吧。");
        }, "choice", choices);
        return put("b", i < poll.options.length ? String(i + 1) : "…", "", b), put("span", label, "", b), b.setAttribute("aria-pressed", "false"), b;
      });
      say("第 " + number + " / " + total + " 题 · 可直接进入游戏");
      let hint = put("p", "投票会关闭游戏，打开原笔记的公开评论区。", "hint", v.actions);
      put("span", "本机每天限投一次，取消发送也算一次。", "", hint);
      let row = put("div", "", "play-vote", v.actions);
      button("进入游戏", () => {
        ui.close(), start();
      }, "primary", row);
      let send = button("投票", () => v.run(async () => {
        let other = pick === poll.options.length, image = other ? null : voteImage(["第 " + number + " 题 · 我投 " + (pick + 1) + " 号！", poll.options[pick], poll.title]);
        if (!other && !image) throw Error("投票配图生成失败，请重试。");
        await flush(), v.active() && await history.vote(day, draft, image, v.active), v.active() && ui.close();
      }), "secondary", row);
      send.id = "castVote", send.disabled = !0, history.shown(day);
    }
    kit.comments = { open, feedback, vote, history };
  }

  // 06-通行证小工具/bindings.js
  function cardBindings(platform, codec) {
    let store = passStore(platform, define_PROFILE_default.bindingsCollection);
    function merge(entries) {
      let keys = /* @__PURE__ */ new Set();
      for (let row of entries) {
        if (row.kind !== "binding" || !codec.valid(row.key)) throw Error("绑定记录异常，请刷新后重试。");
        keys.add(row.key);
      }
      return Array.from(keys).slice(0, 3);
    }
    function read(initial = !1) {
      return store.serial(async () => {
        let delays = initial ? [300, 900] : [];
        for (let attempt = 0; ; attempt++)
          try {
            return merge(await store.read());
          } catch (e) {
            if (e.code !== 10002 && e.code !== 10005) throw e;
            if (attempt >= delays.length) throw Error("暂时无法读取绑定记录，请稍后重试。");
            await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
          }
      });
    }
    function bind(key) {
      return store.serial(async () => {
        if (!codec.valid(key)) throw Error("密钥有误，请检查六位数字。");
        let keys = merge(await store.read());
        if (keys.includes(key)) return keys;
        if (keys.length === 3) throw Error("已绑定 3 个密钥。可在下方重新查看已有通行证。");
        let saved = merge((await store.add({ kind: "binding", key })).entries);
        if (!saved.includes(key)) throw Error("其他设备已用完名额，请刷新记录。");
        return saved;
      });
    }
    return { bind, read };
  }

  // 06-通行证小工具/issuer.js
  var profile = define_PROFILE_default;
  async function mountIssuer(root, options = {}) {
    let inline = !!options.onReturn, $ = (id) => root.querySelector("#" + id), contents = inline ? root : $("contents"), platform = createPlatform(profile), codec = passCodec("xhs-kit-preview-v1", !0), bindings = cardBindings(platform, codec), keyInput = $("key"), card = profile.pass, title = card.name, tint = "#c6afff";
    inline || document.body.style.setProperty("--tint", tint);
    let benefit = card.benefit;
    $("scopeTitle").textContent = card.scopeTitle || "通行证权益", $("scope").textContent = card.scope.join("\n"), $("scopeNote").textContent = card.note, $("keyPath").textContent = card.keyPath || "在《" + profile.title + "》中打开通行证，查看「我的密钥」。", $("returnPath").textContent = "长按通行码可选中。回到游戏的「" + title + "」页，点「我已经有卡了」输入通行码。", $("tagline").textContent = platform.embedded ? benefit : "本地演示 · 不收款 · 测试码仅限浏览器版", platform.embedded || (inline ? $("keyPath").textContent = "已带入游戏密钥，请核对后确认绑定。" : ($("sampleKey").hidden = !1, $("sampleKey").onclick = () => {
      keyInput.value = codec.newKey(), $("notice").textContent = "示例密钥仅用于查看出码流程。要兑换，请使用游戏内的密钥。";
    }));
    let keys = [], candidate = "", busy = !1, needsPrefill = !0;
    function show(view) {
      for (let mode of ["form", "confirm", "issued", "retry"]) $(mode).hidden = mode !== view;
      $("history").hidden = view !== "form" || !keys.length, $("guide").hidden = view !== "form" || !!keys.length, $("notice").textContent = "", inline ? root.parentNode.scrollTop = 0 : contents.scrollTop = 0;
    }
    function form() {
      show("form"), keyInput.value = "", $("prior").textContent = "";
      for (let key of keys) {
        let b = document.createElement("button");
        b.className = "choice", b.textContent = key + "　查看通行证 ›", b.onclick = () => issue(key), $("prior").appendChild(b);
      }
    }
    async function run(task, progress = "请稍候…") {
      if (busy) return;
      busy = !0;
      let controls = root.querySelectorAll("button,input");
      controls.forEach((el) => el.disabled = !0), $("notice").textContent = progress;
      try {
        await task();
      } catch (e) {
        $("notice").textContent = e.message || "操作未完成，请重试。";
      } finally {
        busy = !1, controls.forEach((el) => el.disabled = !1);
      }
    }
    function refresh(initial = !1) {
      return run(async () => {
        try {
          keys = await bindings.read(initial);
        } catch (e) {
          throw show("retry"), e;
        }
        if (form(), needsPrefill) {
          needsPrefill = !1;
          try {
            let key = inline ? options.key : await platform.passKey();
            codec.valid(key) && (keyInput.value = key);
          } catch (e) {
            $("notice").textContent = "没能自动填入密钥，请手动输入。";
          }
        }
      }, "正在读取绑定记录…");
    }
    function issue(key) {
      if (!keys.includes(key)) return;
      let code = codec.codeOf(key);
      show("issued");
      let back = $("returnGame");
      back.hidden = inline ? key !== options.key : !card.returnEnabled || !platform.embedded || !platform.has("navigateToMiniTool"), inline && back.hidden ? $("returnPath").textContent = "此卡与当前游戏密钥不匹配。请在管理页选择当前密钥的通行证。" : inline && ($("returnPath").textContent = "点「带通行码回游戏」自动填入，再点「确认解锁」。也可以记下通行码手动兑换。"), back.onclick = () => run(async () => {
        if (inline) {
          key === options.key && options.onReturn({ key, code });
          return;
        }
        let manual = "请关闭通行证，回到《" + profile.title + "》，点「我已经有卡了」手动输入六位通行码。";
        try {
          if (await returnToGame(platform, profile, key, code)) {
            $("notice").textContent = "已请求打开游戏。若未跳转，" + manual;
            return;
          }
        } catch (e) {
        }
        $("notice").textContent = "暂时无法自动返回。" + manual;
      });
      let canvas = $("ticket"), c = canvas.getContext("2d"), { label, star, dots, box, k, paper, gold } = comic(c);
      c.save(), c.scale(2, 2), c.lineJoin = "round", c.fillStyle = paper, c.fillRect(0, 0, 400, 298), box(7, 10, 386, 280, 24, k), box(7, 5, 386, 280, 24, tint, 3), dots(400, 81, 8, 1.25, "#251d291f");
      for (let d of [-1, 1]) star(200 + 151 * d, 40, 12, gold, 0.1, 4, 0.43, 2.4);
      label(title, 200, 40, Math.min(28, 264 / title.length), k, 5, "#fff"), box(24, 76, 352, 149, 15, paper, 3), label("游戏密钥   " + key, 200, 102, 21);
      for (let i = 0; i < 30; i++) box(39 + i * 11, 126, 6, 2, 0, "#887f87");
      label("六位通行码", 200, 153, 17, "#67536f"), label(code, 200, 191, 44, k), label(platform.embedded ? benefit : "演示通行证 · 仅限本地测试", 200, 245, Math.min(17, 350 / benefit.length)), label(card.scope.join("、"), 200, 268, Math.min(14, 360 / card.scope.join("、").length)), c.restore(), canvas.setAttribute("aria-label", title + "，游戏密钥 " + key + "，通行码 " + code), $("cardCode").textContent = code, $("saveCard").textContent = platform.embedded ? "保存卡片到相册" : "下载演示卡片";
    }
    $("check").onclick = () => {
      let key = codec.digits(keyInput.value);
      if (!codec.valid(key)) return $("notice").textContent = "密钥校验失败，请核对游戏里的六位数字。";
      if (keys.includes(key)) return issue(key);
      if (keys.length >= 3) return $("notice").textContent = "已绑定 3 个密钥，请在下方查看已有通行证。";
      candidate = key, show("confirm"), $("confirmKey").textContent = key;
    }, $("edit").onclick = () => show("form"), $("bind").onclick = () => run(async () => {
      try {
        keys = await bindings.bind(candidate), issue(candidate);
      } catch (e) {
        throw show("retry"), e;
      }
    }), $("saveCard").onclick = () => run(async () => {
      let filePath = $("ticket").toDataURL("image/png");
      if (platform.embedded)
        platform.has("saveImageToPhotosAlbum", 9420) ? (await platform.call("saveImageToPhotosAlbum", { filePath }, 2e4), $("notice").textContent = "卡片已保存到相册。") : $("notice").textContent = "当前版本无法保存，请截图保管。";
      else {
        let link = document.createElement("a");
        link.href = filePath, link.download = "pass-demo.png", link.click(), $("notice").textContent = "已请求下载演示卡片。";
      }
    }), $("retry").onclick = async () => {
      await refresh(), platform.windowInfo().then(fit).catch(() => {
      });
    }, $("again").onclick = () => refresh(), keyInput.onkeydown = (e) => {
      e.key !== "Enter" || e.isComposing || (e.preventDefault(), e.repeat || $("check").click());
    };
    let info = await platform.init();
    function fit(rect) {
      if (inline) return;
      let buttons = rect && rect.menuButtons || {}, bottom = Object.keys(buttons).map((k) => buttons[k] && buttons[k].bottom || 0), safe = rect && rect.safeArea, top = Math.max(safe && safe.top || 0, ...bottom);
      top && (document.body.style.paddingTop = top + 5 + "px"), safe && rect.windowHeight && (document.body.style.paddingBottom = Math.max(0, rect.windowHeight - safe.bottom) + "px");
    }
    fit(info), platform.windowInfo().then(fit).catch(() => {
    }), await refresh(!0);
  }

  // 06-通行证小工具/view.tmpl
  var view_default = '    <div id="form" class="card" hidden>\n      <section id="perks" aria-label="通行证权益">\n        <strong id="scopeTitle"></strong>\n        <p id="scope"></p>\n        <small id="scopeNote"></small>\n      </section>\n      <h2>输入游戏密钥</h2>\n      <p class="hint" id="keyPath"></p>\n      <input id="key" inputmode="numeric" class="digits" placeholder="六位密钥" aria-label="游戏密钥" autocomplete="off" maxlength="96">\n      <button type="button" class="secondary" id="sampleKey" hidden>使用示例密钥</button>\n      <button class="primary" id="check">核对密钥</button>\n      <p class="hint">请核对游戏密钥，绑定后不能更换。</p>\n    </div>\n    <div id="confirm" class="card" hidden>\n      <h2>确认绑定这串密钥？</h2>\n      <strong class="digits" id="confirmKey"></strong>\n      <p>每个账号最多绑定 3 个密钥。请确认与游戏中的密钥一致，绑定后不能更换。</p>\n      <button class="primary" id="bind">确认绑定并出码</button>\n      <button class="secondary" id="edit">返回修改</button>\n    </div>\n    <div id="issued" hidden>\n      <div class="ticket-area">\n        <canvas id="ticket" width="800" height="596" aria-label="通行证"></canvas>\n        <span id="cardCode" aria-hidden="true"></span>\n      </div>\n      <p class="hint" id="returnPath"></p>\n      <button class="primary" id="saveCard">保存卡片到相册</button>\n      <button class="secondary" id="returnGame" hidden>带通行码回游戏</button>\n      <button class="secondary" id="again">管理我的通行证</button>\n    </div>\n    <div id="notice" role="status"></div>\n    <button class="secondary" id="retry" hidden>重新读取</button>\n    <div id="guide" hidden>\n      <h3>怎么解锁？</h3>\n      <ol>\n        <li><b>1</b>核对密钥，确认绑定</li>\n        <li><b>2</b>保存通行证，记下六位通行码</li>\n        <li><b>3</b>回到游戏，输入通行码永久解锁</li>\n      </ol>\n    </div>\n    <div id="history" hidden>\n      <h3>已绑定密钥</h3>\n      <div class="choices" id="prior"></div>\n      <p class="hint">每个账号最多绑定 3 个密钥。重看和保存已有卡片不占新名额。</p>\n    </div>\n';

  // 06-通行证小工具/inline.js
  function install6({ ui, config, kit, platform }) {
    if (platform.embedded) return;
    let item = config.pass, { refresh, open } = kit.pass;
    async function openIssuer(options = {}) {
      let v = ui.open(item.name, options.back), container = v.put("div", "", "inline");
      container.id = "issuer", container.innerHTML = '<p id="tagline" role="status">正在读取通行证…</p>' + view_default;
      try {
        let key = options.key || (await refresh({ issueKey: "base" })).key;
        if (!v.active()) return;
        await mountIssuer(container, { key, onReturn: (prefill) => {
          v.active() && open(__spreadProps(__spreadValues({}, options.gameOptions), { prefill }));
        } });
      } catch (e) {
        if (!v.active()) return;
        container.textContent = "", v.say(e.message || "暂时打不开通行证。"), v.button("重新打开", () => openIssuer(options));
      }
    }
    kit.pass.openIssuer = openIssuer;
  }

  // <stdin>
  window.XHSKit = { create: (hooks) => setup(hooks, [install, install2, install3, install4, install5, install6]) };
})();
