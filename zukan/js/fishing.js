/* =========================================================
   水辺の釣り
   影をタップ → 仕掛けを投げる → アタリ → ゲージのタイミングでタップ → 釣果
   ========================================================= */
(async () => {
  "use strict";

  await window.ZUKAN_READY;
  const SPECIES = window.SPECIES;
  const BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TYPE_LABEL = { reptile: "爬虫類", amphibian: "両生類" };

  /* ---------- レア度・難易度 ---------- */
  function rarity(sp) {
    if (sp.status === "特別天然記念物" || sp.status === "絶滅危惧IB類") return 3;
    if (sp.status) return 2;
    return 1;
  }
  const RARITY = {
    1: { label: "★", weight: 10, zone: 0.24, period: 1.45 },
    2: { label: "★★ レア", weight: 4, zone: 0.16, period: 1.05 },
    3: { label: "★★★ 超レア", weight: 1.4, zone: 0.10, period: 0.78 },
  };
  function sizeRange(sp) {
    const nums = (sp.size.match(/[\d.]+/g) || ["10"]).map(Number);
    return [Math.min(...nums), Math.max(...nums)];
  }
  function pickSpecies() {
    const total = SPECIES.reduce((a, s) => a + RARITY[rarity(s)].weight, 0);
    let r = Math.random() * total;
    for (const s of SPECIES) { r -= RARITY[rarity(s)].weight; if (r <= 0) return s; }
    return SPECIES[0];
  }

  /* ---------- 写真（Wikipedia） ---------- */
  const photoCache = new Map();
  const STD_WIDTHS = [330, 500, 960, 1280];
  async function fetchSummary(lang, title) {
    const res = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`);
    if (!res.ok) throw new Error(res.status);
    const j = await res.json();
    if (!j.thumbnail || !j.originalimage) throw new Error("no image");
    return { thumb: j.thumbnail.source, original: j.originalimage.source, ow: j.originalimage.width };
  }
  function getPhoto(sp) {
    if (!photoCache.has(sp.id)) {
      photoCache.set(sp.id, fetchSummary("en", sp.wiki).catch(() => fetchSummary("ja", sp.jaWiki)).catch(() => null));
    }
    return photoCache.get(sp.id);
  }
  function photoEl(sp, want) {
    const box = document.createElement("div");
    box.className = "photo";
    const img = document.createElement("img");
    img.alt = sp.name;
    box.appendChild(img);
    getPhoto(sp).then((info) => {
      if (!info) { box.classList.add("loaded"); return; }
      const w = STD_WIDTHS.find((x) => x >= want * Math.min(devicePixelRatio || 1, 2)) || 1280;
      img.onload = () => box.classList.add("loaded");
      img.onerror = () => { if (img.src !== info.original) img.src = info.original; };
      img.src = w >= info.ow || !/\/thumb\//.test(info.thumb) ? info.original : info.thumb.replace(/\/\d+px-/, `/${w}px-`);
    });
    return box;
  }

  /* ---------- 記録（この端末のみ） ---------- */
  const STORE_KEY = "herpeto-fishing-v1";
  function loadRecord() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || { caught: {} }; } catch { return { caught: {} }; }
  }
  function saveRecord() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(record)); } catch { /* 保存できない環境では記録しない */ }
  }
  let record = loadRecord();
  record.caught = record.caught || {};

  function updateCount() {
    $("#bookCount").textContent = Object.keys(record.caught).filter((id) => BY_ID[id]).length;
    $("#bookTotal").textContent = SPECIES.length;
  }
  updateCount();

  /* =======================================================
     Canvas
     ======================================================= */
  const canvas = $("#pond");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  let pads = [];
  let reeds = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // 蓮の葉
    const n = clamp(Math.round((W * H) / 120000), 3, 9);
    pads = Array.from({ length: n }, () => ({
      x: rand(0, W), y: rand(H * 0.18, H * 0.92),
      r: rand(22, 54) * (W < 600 ? 0.8 : 1),
      rot: rand(0, Math.PI * 2), notch: rand(0.35, 0.55),
      phase: rand(0, 10), flower: Math.random() < 0.25,
    }));
    // 岸辺の草
    reeds = Array.from({ length: Math.round(W / 14) }, (_, i) => ({
      x: i * 14 + rand(-4, 4), h: rand(18, 54), lean: rand(-0.25, 0.25), phase: rand(0, 6),
    }));
  }
  window.addEventListener("resize", resize);
  resize();

  /* ---------- 影 ---------- */
  const shadows = [];
  const maxShadows = () => (W < 600 ? 3 : 4);
  let spawnTimer = 0.3;

  function spawnShadow() {
    const sp = pickSpecies();
    const [, max] = sizeRange(sp);
    const r = clamp(16 + Math.log(max) * 7, 22, 50) * (W < 600 ? 0.8 : 1);
    shadows.push({
      sp, r,
      x: rand(W * 0.12, W * 0.88), y: rand(H * 0.2, H * 0.78),
      angle: rand(0, Math.PI * 2), turn: 0,
      speed: rand(18, 34), alpha: 0,
      life: rand(9, 16), t: rand(0, 10),
      mode: "swim", // swim | approach | hooked | reel | flee
    });
  }

  function updateShadow(s, dt) {
    s.t += dt;
    const cx = W / 2, cy = H * 0.52;
    if (s.mode === "swim") {
      s.turn += rand(-1.2, 1.2) * dt;
      s.turn *= 0.96;
      s.angle += s.turn * dt * 2;
      // 端に近づいたら中央へ向きを変える
      const mx = W * 0.1, my = H * 0.16;
      if (s.x < mx || s.x > W - mx || s.y < my || s.y > H - my * 0.8) {
        const want = Math.atan2(cy - s.y, cx - s.x);
        s.angle += angleDiff(s.angle, want) * dt * 2.2;
      }
      s.x += Math.cos(s.angle) * s.speed * dt;
      s.y += Math.sin(s.angle) * s.speed * dt;
      s.life -= dt;
      s.alpha = s.life < 1.2 ? Math.max(0, s.life / 1.2) : Math.min(1, s.alpha + dt);
    } else if (s.mode === "approach" || s.mode === "hooked") {
      const dx = lure.x - s.x, dy = lure.y - s.y;
      const d = Math.hypot(dx, dy);
      const want = Math.atan2(dy, dx);
      s.angle += angleDiff(s.angle, want) * dt * 4;
      const sp = s.mode === "hooked" ? 0 : clamp(d * 1.2, 0, 46);
      if (d > s.r * 0.9) { s.x += Math.cos(s.angle) * sp * dt; s.y += Math.sin(s.angle) * sp * dt; }
      s.alpha = Math.min(1, s.alpha + dt * 2);
    } else if (s.mode === "reel") {
      const tx = W / 2, ty = H + 40;
      s.angle += angleDiff(s.angle, Math.atan2(ty - s.y, tx - s.x)) * dt * 6;
      s.x += (tx - s.x) * dt * 1.6;
      s.y += (ty - s.y) * dt * 1.6;
      s.alpha = Math.max(0, s.alpha - dt * 0.9);
    } else if (s.mode === "flee") {
      s.x += Math.cos(s.angle) * 220 * dt;
      s.y += Math.sin(s.angle) * 220 * dt;
      s.alpha = Math.max(0, s.alpha - dt * 1.6);
      s.life = Math.min(s.life, s.alpha);
    }
  }
  const angleDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  function drawShadow(s) {
    if (s.alpha <= 0) return;
    const wig = Math.sin(s.t * (s.mode === "hooked" ? 18 : 7)) * (s.mode === "hooked" ? 0.35 : 0.22);
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    ctx.globalAlpha = s.alpha * 0.82;
    // 輪郭をぼかして水中の影らしく（filter 非対応のブラウザでは shadowBlur が効く）
    ctx.filter = `blur(${Math.max(2, s.r * 0.14)}px)`;
    ctx.shadowColor = "rgba(1,8,7,.9)";
    ctx.shadowBlur = s.r * 0.6;
    ctx.fillStyle = "#020807";
    const L = s.r, w = s.r * 0.55;
    if (s.sp.type === "amphibian" && /ガエル|カエル/.test(s.sp.name)) {
      // カエル型：丸い胴と後ろ脚
      ctx.beginPath(); ctx.ellipse(0, 0, L * 0.8, w * 1.05, 0, 0, Math.PI * 2); ctx.fill();
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.rotate(side * (0.5 + wig));
        ctx.beginPath(); ctx.ellipse(-L * 0.9, side * w * 0.9, L * 0.6, w * 0.32, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.ellipse(L * 0.35, side * w * 1.05, L * 0.28, w * 0.22, side * 0.6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (/ガメ|カメ/.test(s.sp.name)) {
      // カメ型：甲羅とヒレ
      ctx.beginPath(); ctx.ellipse(0, 0, L * 0.95, w * 1.35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(L * 1.05, 0, L * 0.28, w * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(L * 0.35, side * w * 1.35, L * 0.5, w * 0.3, side * (0.5 + wig), 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-L * 0.6, side * w * 1.1, L * 0.3, w * 0.25, -side * (0.4 + wig), 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // ヘビ・トカゲ・サンショウウオ型：細長い胴と揺れる尾
      const snake = /ヘビ|マムシ|ハブ|カガシ|ダイショウ/.test(s.sp.name);
      const seg = snake ? 9 : 6;
      const len = L * (snake ? 3.2 : 2.4);
      ctx.beginPath();
      for (let i = 0; i <= seg; i++) {
        const k = i / seg;
        const px = L * 0.6 - k * len;
        const py = Math.sin(s.t * 6 - k * 5) * w * (snake ? 0.9 : 0.5) * k;
        const rad = w * (snake ? 0.7 : 0.8) * (1 - k * 0.75);
        ctx.moveTo(px + rad, py);
        ctx.ellipse(px, py, rad * 1.3, rad, 0, 0, Math.PI * 2);
      }
      ctx.fill();
      if (!snake) {
        for (const side of [-1, 1]) for (const fx of [0.25, -0.55]) {
          ctx.beginPath(); ctx.ellipse(L * fx, side * w * 0.9, L * 0.22, w * 0.18, side * (0.8 + wig), 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  /* ---------- 波紋・しぶき ---------- */
  const ripples = [];
  const drops = [];
  const addRipple = (x, y, max = 60, life = 1.4, alpha = 0.5) => ripples.push({ x, y, t: 0, max, life, alpha });
  function splash(x, y, n = 26) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, 0), v = rand(80, 260);
      drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.5, 0.9), r: rand(1.5, 3.5) });
    }
    addRipple(x, y, 110, 1.6, 0.8);
    addRipple(x, y, 70, 1.1, 0.6);
  }

  /* =======================================================
     ゲームの進行
     ======================================================= */
  const ui = {
    hint: $("#hint"), toast: $("#toast"),
    gaugeWrap: $("#gaugeWrap"), gauge: $("#gauge"), zone: $("#gaugeZone"), needle: $("#gaugeNeedle"), label: $("#gaugeLabel"),
    result: $("#result"), book: $("#book"),
  };
  let state = "idle"; // idle | cast | wait | gauge | done
  let target = null;
  const lure = { x: 0, y: 0, cast: 0, sink: 0 };
  let waitTimer = 0;
  const gauge = { t: 0, z0: 0, zw: 0.2, period: 1.2, p: 0, limit: 5 };

  function setHint(html) {
    ui.hint.innerHTML = html;
    ui.hint.classList.toggle("hide", !html);
  }
  let toastTimer = null;
  function toast(text, cls = "", ms = 900) {
    ui.toast.textContent = text;
    ui.toast.className = `toast show ${cls}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove("show"), ms);
  }

  function hitShadow(x, y) {
    let best = null, bd = Infinity;
    for (const s of shadows) {
      if (s.mode !== "swim" || s.alpha < 0.3) continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < s.r * 2 + 18 && d < bd) { best = s; bd = d; }
    }
    return best;
  }

  function startCast(s) {
    target = s;
    s.mode = "approach";
    // 影の少し先に仕掛けを落とす
    lure.x = clamp(s.x + Math.cos(s.angle) * s.r * 2.4, 30, W - 30);
    lure.y = clamp(s.y + Math.sin(s.angle) * s.r * 2.4, H * 0.16, H - 90);
    lure.cast = 0; lure.sink = 0;
    state = "cast";
    setHint("アタリを待とう…");
    if (navigator.vibrate) navigator.vibrate(10);
  }

  function startGauge() {
    const cfg = RARITY[rarity(target.sp)];
    gauge.t = 0;
    gauge.zw = cfg.zone;
    gauge.period = cfg.period;
    gauge.z0 = rand(0.12, 0.88 - cfg.zone);
    gauge.limit = cfg.period * 5;
    ui.zone.style.left = `${gauge.z0 * 100}%`;
    ui.zone.style.width = `${gauge.zw * 100}%`;
    ui.gauge.className = "gauge";
    ui.gaugeWrap.hidden = false;
    state = "gauge";
    target.mode = "hooked";
    setHint("");
    toast("ヒット！", "bite", 700);
    splash(lure.x, lure.y, 10);
    if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
  }

  function judge() {
    if (state !== "gauge") return;
    state = "done";
    const ok = gauge.p >= gauge.z0 && gauge.p <= gauge.z0 + gauge.zw;
    if (ok) {
      ui.gauge.classList.add("hit");
      target.mode = "reel";
      splash(lure.x, lure.y, 34);
      if (navigator.vibrate) navigator.vibrate(60);
      toast("釣れた！", "bite", 900);
      setTimeout(() => { ui.gaugeWrap.hidden = true; showResult(target.sp); }, 950);
    } else {
      escape();
    }
  }

  function escape() {
    state = "done";
    ui.gauge.classList.add("miss");
    if (target) {
      target.mode = "flee";
      target.angle = Math.atan2(target.y - H, target.x - W / 2);
      addRipple(target.x, target.y, 90, 1.2, 0.6);
    }
    toast("逃げられた…", "miss", 1100);
    setTimeout(() => { ui.gaugeWrap.hidden = true; resetRound(); }, 1000);
  }

  function resetRound() {
    target = null;
    lure.cast = 0;
    state = "idle";
    setHint("水面をよぎる<b>影</b>をタップ");
  }

  /* ---------- 入力 ---------- */
  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    if (state === "gauge") { judge(); return; }
    if (state !== "idle") return;
    const s = hitShadow(x, y);
    if (s) startCast(s);
    else { addRipple(x, y, 40, 0.9, 0.35); }
  });
  ui.gaugeWrap.addEventListener("pointerdown", (e) => { e.preventDefault(); judge(); });
  document.addEventListener("keydown", (e) => {
    if ((e.code === "Space" || e.code === "Enter") && state === "gauge") { e.preventDefault(); judge(); }
    if (e.key === "Escape") { closeResult(); closeBook(); }
  });

  /* =======================================================
     釣果カード
     ======================================================= */
  function showResult(sp) {
    const [mn, mx] = sizeRange(sp);
    const size = Math.round(rand(mn, mx) * 10) / 10;
    const prev = record.caught[sp.id];
    const isNew = !prev;
    record.caught[sp.id] = { n: (prev ? prev.n : 0) + 1, best: Math.max(prev ? prev.best : 0, size) };
    saveRecord();
    updateCount();

    const host = $("#resultPhoto");
    host.innerHTML = "";
    host.appendChild(photoEl(sp, 960));
    const r = rarity(sp);
    $("#resultKicker").textContent = "釣れた！";
    $("#resultKicker").classList.toggle("new", isNew);
    $("#resultTags").innerHTML =
      `<span class="tag ${sp.type}">${TYPE_LABEL[sp.type]}</span>` +
      `<span class="tag rarity">${RARITY[r].label}</span>` +
      (sp.danger ? `<span class="tag danger">毒あり</span>` : "") +
      (sp.status ? `<span class="tag">${esc(sp.status)}</span>` : "");
    $("#resultName").textContent = sp.name;
    $("#resultSci").textContent = sp.sci;
    const unit = /甲長/.test(sp.size) ? "甲長" : /体長/.test(sp.size) ? "体長" : "全長";
    const best = record.caught[sp.id].best;
    $("#resultSize").innerHTML = `${unit}<b>${size}</b>cm` +
      (prev && size >= best && size > prev.best ? "　<span style='color:var(--zone)'>自己ベスト更新！</span>" : `　<span style="color:var(--ink-3)">（自己ベスト ${best}cm・${record.caught[sp.id].n}匹目）</span>`);
    $("#resultDesc").textContent = sp.desc;
    const note = $("#resultNote");
    if (sp.danger) {
      note.hidden = false;
      note.textContent = "⚠ 毒をもつ生きものです。野外で見つけても、絶対に手を出さないでください。";
    } else if (sp.status) {
      note.hidden = false;
      note.textContent = `この生きものは「${sp.status}」。野外での採集は法律や条例で禁止・制限されていることがあります。実際に出会ったら、観察だけにしましょう。`;
    } else {
      note.hidden = true;
    }
    $("#toZukan").href = `index.html?sp=${encodeURIComponent(sp.id)}#zukan`;
    ui.result.hidden = false;
    $("#again").focus();
  }
  function closeResult() {
    if (ui.result.hidden) return;
    ui.result.hidden = true;
    resetRound();
  }
  $("#again").addEventListener("click", closeResult);
  ui.result.addEventListener("click", (e) => { if (e.target === ui.result) closeResult(); });

  /* =======================================================
     釣り図鑑
     ======================================================= */
  function openBook() {
    const caughtIds = Object.keys(record.caught).filter((id) => BY_ID[id]);
    const total = caughtIds.reduce((a, id) => a + record.caught[id].n, 0);
    const rare = caughtIds.filter((id) => rarity(BY_ID[id]) >= 2).length;
    $("#bookStats").innerHTML =
      `<span><b>${caughtIds.length}</b>/ ${SPECIES.length} 種</span>` +
      `<span><b>${total}</b>匹 釣りあげた</span>` +
      `<span><b>${rare}</b>種 レア以上</span>`;
    const grid = $("#bookGrid");
    grid.innerHTML = "";
    SPECIES.forEach((sp) => {
      const rec = record.caught[sp.id];
      const item = document.createElement("a");
      item.className = `book-item${rec ? "" : " locked"}`;
      if (rec) {
        item.href = `index.html?sp=${encodeURIComponent(sp.id)}#zukan`;
        item.appendChild(photoEl(sp, 330));
        item.insertAdjacentHTML("beforeend", `<small>×${rec.n}</small><span>${esc(sp.name)}</span>`);
      } else {
        item.setAttribute("aria-label", "まだ釣れていない生きもの");
        item.insertAdjacentHTML("beforeend", `<span style="font-size:1.6rem;bottom:auto;top:50%;transform:translateY(-50%);text-align:center;font-family:var(--latin)">?</span><small>${RARITY[rarity(sp)].label.split(" ")[0]}</small>`);
      }
      grid.appendChild(item);
    });
    ui.book.hidden = false;
  }
  function closeBook() { ui.book.hidden = true; }
  $("#openBook").addEventListener("click", openBook);
  $("#closeBook").addEventListener("click", closeBook);
  ui.book.addEventListener("click", (e) => { if (e.target === ui.book) closeBook(); });
  $("#resetBook").addEventListener("click", () => {
    if (!confirm("釣り図鑑の記録をすべて消去しますか？")) return;
    record = { caught: {} };
    saveRecord();
    updateCount();
    openBook();
  });

  /* =======================================================
     描画ループ
     ======================================================= */
  let last = performance.now();
  let clock = 0;

  function drawWater() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#215e57");
    g.addColorStop(0.55, "#174a45");
    g.addColorStop(1, "#0d302c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // ゆらめく光
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineWidth = 1.2;
    const rows = Math.round(H / 46);
    for (let i = 0; i < rows; i++) {
      const y0 = (i + 0.5) * (H / rows);
      ctx.strokeStyle = `rgba(140, 220, 200, ${0.035 + 0.025 * Math.sin(clock * 0.7 + i)})`;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 18) {
        const y = y0 + Math.sin(x * 0.018 + clock * 0.9 + i * 1.7) * 6 + Math.sin(x * 0.041 - clock * 1.3 + i) * 3;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 周辺を暗く
    const v = ctx.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,.45)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  function drawPads() {
    for (const p of pads) {
      const bob = Math.sin(clock * 0.8 + p.phase) * 1.5;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.rotate(p.rot + Math.sin(clock * 0.3 + p.phase) * 0.05);
      // 影
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath(); ctx.ellipse(4, 6, p.r, p.r * 0.92, 0, 0, Math.PI * 2); ctx.fill();
      // 葉
      const lg = ctx.createRadialGradient(-p.r * 0.3, -p.r * 0.3, 2, 0, 0, p.r);
      lg.addColorStop(0, "#4f8a4a");
      lg.addColorStop(1, "#2a5a33");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, p.r, p.notch, Math.PI * 2 - 0.05);
      ctx.closePath();
      ctx.fill();
      // 葉脈
      ctx.strokeStyle = "rgba(160,210,140,.22)";
      ctx.lineWidth = 1;
      for (let k = 0; k < 7; k++) {
        const a = p.notch + (Math.PI * 2 - p.notch) * (k + 0.5) / 7;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * p.r * 0.9, Math.sin(a) * p.r * 0.9); ctx.stroke();
      }
      if (p.flower) {
        for (let k = 0; k < 8; k++) {
          ctx.save();
          ctx.rotate(k * Math.PI / 4 + clock * 0.05);
          ctx.fillStyle = k % 2 ? "#f3c6d3" : "#fbe3ea";
          ctx.beginPath(); ctx.ellipse(p.r * 0.2, 0, p.r * 0.22, p.r * 0.09, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = "#f4d35e";
        ctx.beginPath(); ctx.arc(0, 0, p.r * 0.08, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawReeds() {
    ctx.save();
    ctx.lineCap = "round";
    for (const r of reeds) {
      const sway = Math.sin(clock * 1.2 + r.phase) * 4;
      ctx.strokeStyle = "rgba(30,60,40,.95)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r.x, H + 4);
      ctx.quadraticCurveTo(r.x + r.lean * r.h, H - r.h * 0.6, r.x + r.lean * r.h * 1.6 + sway, H - r.h);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLine() {
    if (state === "idle" || !target || target.mode === "flee") return;
    const tipX = W / 2, tipY = H + 10;
    const k = easeOut(lure.cast);
    const lx = tipX + (lure.x - tipX) * k;
    const ly = tipY + (lure.y - tipY) * k - Math.sin(k * Math.PI) * 120;
    const pull = target.mode === "hooked" ? Math.sin(clock * 30) * 2 : 0;
    // 糸
    ctx.strokeStyle = "rgba(236,240,232,.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + lx) / 2, Math.max(ly, tipY) - (target.mode === "hooked" ? 30 : -20), lx + pull, ly);
    ctx.stroke();
    if (target.mode === "reel") return;
    // ウキ
    const bob = lure.cast >= 1 ? Math.sin(clock * 3) * 1.5 + lure.sink : 0;
    ctx.save();
    ctx.translate(lx + pull, ly + bob);
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath(); ctx.ellipse(2, 4, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2f2ee";
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#e2513f";
    ctx.beginPath(); ctx.arc(0, 0, 7, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2f2ee";
    ctx.fillRect(-1, -14, 2, 8);
    ctx.restore();
  }
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;

    // 影の出現
    spawnTimer -= dt;
    const swimming = shadows.filter((s) => s.mode === "swim").length;
    if (spawnTimer <= 0 && swimming < maxShadows()) { spawnShadow(); spawnTimer = rand(1.2, 3); }

    shadows.forEach((s) => updateShadow(s, dt));
    for (let i = shadows.length - 1; i >= 0; i--) {
      const s = shadows[i];
      if (s !== target && s.life <= 0 && s.alpha <= 0) shadows.splice(i, 1);
      else if (s.mode === "flee" && s.alpha <= 0) shadows.splice(i, 1);
      else if (s.mode === "reel" && s.alpha <= 0 && state !== "gauge") shadows.splice(i, 1);
    }

    // 進行
    if (state === "cast") {
      lure.cast = Math.min(1, lure.cast + dt * 1.8);
      if (lure.cast >= 1) {
        addRipple(lure.x, lure.y, 50, 1.2, 0.6);
        state = "wait";
        waitTimer = rand(1.0, 2.6);
      }
    } else if (state === "wait") {
      waitTimer -= dt;
      if (Math.random() < dt * 2.2) { addRipple(lure.x + rand(-6, 6), lure.y + rand(-4, 4), 22, 0.7, 0.4); lure.sink = 3; }
      lure.sink *= 0.9;
      if (waitTimer <= 0 && Math.hypot(target.x - lure.x, target.y - lure.y) < target.r * 2.2) startGauge();
      if (waitTimer < -4) startGauge(); // 念のため
    } else if (state === "gauge") {
      gauge.t += dt;
      const ph = (gauge.t / gauge.period) % 2;
      gauge.p = ph < 1 ? ph : 2 - ph;
      ui.needle.style.left = `${gauge.p * 100}%`;
      lure.sink = 6 + Math.sin(clock * 20) * 2;
      if (gauge.t > gauge.limit) escape();
    }

    // 描画
    drawWater();
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.t += dt;
      if (r.t > r.life) { ripples.splice(i, 1); continue; }
      const k = r.t / r.life;
      ctx.strokeStyle = `rgba(200,240,230,${r.alpha * (1 - k)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.max * k, r.max * k * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    }
    shadows.forEach(drawShadow);
    ctx.filter = "none";
    ctx.globalAlpha = 1;
    drawPads();
    drawLine();
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.t += dt;
      if (d.t > d.life) { drops.splice(i, 1); continue; }
      d.vy += 520 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt;
      ctx.fillStyle = `rgba(220,250,245,${0.85 * (1 - d.t / d.life)})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    drawReeds();

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 動作確認用（?debug を付けたときだけ公開）
  if (new URLSearchParams(location.search).has("debug")) {
    window.__fishing = { shadows, gauge, get state() { return state; }, startCast, judge };
  }
})();
