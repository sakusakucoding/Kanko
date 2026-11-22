(async () => {
  "use strict";

  // Supabase からの読み込みを待つ（失敗時は data.js のデータを使う）
  await window.ZUKAN_READY;
  const ds = document.getElementById("dataSource");
  if (ds) ds.textContent = window.ZUKAN_SOURCE === "supabase" ? " · Data: Supabase" : " · Data: local";

  const SPECIES = window.SPECIES;
  const FACILITIES = window.FACILITIES;
  const KIND = window.FACILITY_KIND;
  const BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
  const FAC_BY_ID = Object.fromEntries(FACILITIES.map((f) => [f.id, f]));
  const FAC_OF = Object.fromEntries(SPECIES.map((s) => [s.id, FACILITIES.filter((f) => f.species.includes(s.id))]));
  const TYPE_LABEL = { reptile: "爬虫類", amphibian: "両生類" };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const gmap = (f) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${f.name.replace(/（.*?）/g, "")} ${f.pref}`)}`;

  const state = {
    tab: "all",          // all | reptile | amphibian
    mode: "wild",        // wild | facility
    focus: null,         // 自然モードで選択中の種
    facFocus: null,      // 施設モードで選択中の施設
    facSpecies: null,    // 施設モードで「この種に会える施設」に絞り込み中
  };

  /* =======================================================
     写真：Wikipedia REST API から取得（en → ja の順で探す）
     ======================================================= */
  const photoCache = new Map();
  const STD_WIDTHS = [330, 500, 960, 1280, 1920];

  async function fetchSummary(lang, title) {
    const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    const j = await res.json();
    if (!j.thumbnail || !j.originalimage) throw new Error("no image");
    return {
      thumb: j.thumbnail.source,
      original: j.originalimage.source,
      ow: j.originalimage.width,
      page: (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || "",
    };
  }

  function getPhoto(sp) {
    if (!photoCache.has(sp.id)) {
      const p = fetchSummary("en", sp.wiki)
        .catch(() => fetchSummary("ja", sp.jaWiki))
        .catch(() => null);
      photoCache.set(sp.id, p);
    }
    return photoCache.get(sp.id);
  }

  function sizedUrl(info, want) {
    const w = STD_WIDTHS.find((x) => x >= want) || STD_WIDTHS[STD_WIDTHS.length - 1];
    if (w >= info.ow || !/\/thumb\//.test(info.thumb)) return info.original;
    return info.thumb.replace(/\/\d+px-/, `/${w}px-`);
  }

  /** .photo 要素を作り、画像を読み込む */
  function photoEl(sp, want = 960, extraClass = "") {
    const box = document.createElement("div");
    box.className = `photo ${extraClass}`.trim();
    const img = document.createElement("img");
    img.alt = sp.name;
    img.decoding = "async";
    img.loading = "lazy";
    box.appendChild(img);
    getPhoto(sp).then((info) => {
      if (!info) { box.classList.add("failed", "loaded"); return; }
      img.onload = () => box.classList.add("loaded");
      img.onerror = () => {
        if (img.src !== info.original) { img.src = info.original; return; }
        box.classList.add("failed", "loaded");
      };
      img.src = sizedUrl(info, want * Math.min(window.devicePixelRatio || 1, 2));
    });
    return box;
  }
  function fillPhoto(host, sp, want) {
    host.innerHTML = "";
    const ph = photoEl(sp, want);
    ph.style.position = "absolute";
    ph.style.inset = "0";
    host.appendChild(ph);
  }

  /* =======================================================
     Header / Hero
     ======================================================= */
  const header = $(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function countUp(el, to) {
    if (!el) return;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min((t - start) / 1400, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const nRep = SPECIES.filter((s) => s.type === "reptile").length;
  const nAmp = SPECIES.length - nRep;
  const nSpots = SPECIES.reduce((a, s) => a + s.spots.length, 0);
  countUp($("#statAll"), SPECIES.length);
  countUp($("#statRep"), nRep);
  countUp($("#statAmp"), nAmp);
  countUp($("#statFac"), FACILITIES.length);
  $("#wildCount").textContent = nSpots;
  $("#facCount").textContent = FACILITIES.length;
  $$("[data-count]").forEach((el) => {
    const k = el.dataset.count;
    el.textContent = k === "all" ? SPECIES.length : k === "reptile" ? nRep : nAmp;
  });

  const HERO_IDS = ["osansho", "ishikawa", "kinobori", "moriao", "akahara", "aoumigame"];
  const heroSlides = $("#heroSlides");
  const heroCaption = $("#heroCaption");
  const slides = HERO_IDS.map((id) => {
    const sp = BY_ID[id];
    const el = document.createElement("div");
    el.className = "hero-slide";
    const ph = photoEl(sp, 1920);
    ph.style.position = "absolute";
    ph.style.inset = "0";
    ph.querySelector("img").loading = "eager";
    el.appendChild(ph);
    heroSlides.appendChild(el);
    return { el, sp };
  });
  let heroIdx = 0;
  function showHero(i) {
    slides.forEach((s, k) => s.el.classList.toggle("active", k === i));
    const sp = slides[i].sp;
    heroCaption.style.opacity = 0;
    setTimeout(() => {
      heroCaption.innerHTML = `<b>${esc(sp.name)}</b><i>${esc(sp.sci)}</i>`;
      heroCaption.style.opacity = 1;
    }, 400);
  }
  showHero(0);
  setInterval(() => { heroIdx = (heroIdx + 1) % slides.length; showHero(heroIdx); }, 7000);

  /* 静的に置いた写真枠 */
  $$("[data-species]").forEach((host) => fillPhoto(host, BY_ID[host.dataset.species], host.classList.contains("guide-visual") ? 1920 : 960));

  /* 「爬虫類／両生類」カード → 図鑑タブへ */
  $$("[data-jump]").forEach((b) => b.addEventListener("click", () => {
    setTab(b.dataset.jump);
    $("#zukan").scrollIntoView({ behavior: "smooth" });
  }));

  /* =======================================================
     Tabs（図鑑とマップで同期）
     ======================================================= */
  function moveIndicator(bar) {
    const sel = $('button[aria-selected="true"]', bar);
    const ind = $(".tab-indicator", bar);
    if (!sel || !ind) return;
    ind.style.width = `${sel.offsetWidth}px`;
    ind.style.transform = `translateX(${sel.offsetLeft}px)`;
  }
  function setTab(tab) {
    state.tab = tab;
    $$("[data-tabbar]").forEach((bar) => {
      bar.dataset.active = tab;
      $$("button[data-tab]", bar).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
      moveIndicator(bar);
    });
    renderGallery();
    renderMapList();
    applyMapFilter();
  }
  $$("[data-tabbar]").forEach((bar) => {
    $$("button[data-tab]", bar).forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
  });
  const relayout = () => $$("[data-tabbar]").forEach(moveIndicator);
  window.addEventListener("resize", relayout);
  if (document.fonts) document.fonts.ready.then(relayout);

  const typeOk = (spId) => state.tab === "all" || BY_ID[spId].type === state.tab;
  const visible = () => SPECIES.filter((s) => typeOk(s.id));
  const facVisible = (f) => f.species.some(typeOk) && (!state.facSpecies || f.species.includes(state.facSpecies));
  const visibleFacilities = () => FACILITIES.filter(facVisible);

  /* =======================================================
     Gallery
     ======================================================= */
  const gallery = $("#gallery");
  const PATTERN = ["big", "", "", "tall", "", "wide", "", "", "", "wide", "big", "", "tall", "", ""];

  function tagsHtml(sp, withFac = false) {
    let h = `<span class="tag ${sp.type}">${TYPE_LABEL[sp.type]}</span>`;
    if (sp.danger) h += `<span class="tag danger">毒あり</span>`;
    if (sp.status) h += `<span class="tag status">${esc(sp.status)}</span>`;
    if (withFac && FAC_OF[sp.id].length) h += `<span class="tag fac">施設で会える</span>`;
    return h;
  }

  function renderGallery() {
    gallery.innerHTML = "";
    visible().forEach((sp, i) => {
      const size = PATTERN[i % PATTERN.length];
      const card = document.createElement("button");
      card.className = `card ${size}`;
      card.style.animationDelay = `${Math.min(i, 12) * 45}ms`;
      card.setAttribute("aria-label", `${sp.name}の詳細を見る`);
      card.appendChild(photoEl(sp, size === "big" ? 1280 : size ? 960 : 500));
      card.insertAdjacentHTML("beforeend", `
        <span class="card-more" aria-hidden="true">＋</span>
        <div class="card-body">
          <div class="card-tags">${tagsHtml(sp, true)}</div>
          <h3>${esc(sp.name)}</h3>
          <span class="sci">${esc(sp.sci)}</span>
          <p class="range">📍 ${esc(sp.range)}</p>
        </div>`);
      card.addEventListener("click", () => openModal(sp.id));
      gallery.appendChild(card);
    });
  }

  /* =======================================================
     Map
     ======================================================= */
  // OpenStreetMap 標準タイル（CSS フィルタでダークトーンに調整）
  const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  const JAPAN = window.REGIONS[0].bounds;
  const BUILDING_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10 12 4l9 6"/><path d="M5 10v9M9.7 10v9M14.3 10v9M19 10v9M3 20h18"/></svg>';

  const map = L.map("leafletMap", { zoomSnap: 0.25, scrollWheelZoom: false, minZoom: 4, maxZoom: 13 });
  L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(map);
  map.fitBounds(JAPAN, { padding: [10, 10] });
  map.on("click", () => clearFocus());
  // ホイールズームは地図をクリックしてから有効化（ページスクロールを妨げない）
  map.on("focus", () => map.scrollWheelZoom.enable());
  map.on("blur", () => map.scrollWheelZoom.disable());

  const pinIcon = (type) => L.divIcon({ className: "", html: `<div class="pin ${type}"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
  const facIcon = () => L.divIcon({ className: "", html: `<div class="fpin">${BUILDING_SVG}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] });
  const layer = L.layerGroup().addTo(map);

  /* 自然で会える地点 */
  const wildMarkers = [];
  SPECIES.forEach((sp) => {
    sp.spots.forEach(([lat, lng, place]) => {
      const m = L.marker([lat, lng], { icon: pinIcon(sp.type), title: `${sp.name}（${place}）`, riseOnHover: true });
      m.bindPopup(() => {
        const wrap = document.createElement("div");
        wrap.className = "popup";
        wrap.appendChild(photoEl(sp, 500));
        wrap.insertAdjacentHTML("beforeend", `<div class="popup-body"><small>${esc(place)}</small><strong>${esc(sp.name)}</strong><button type="button">詳しく見る →</button></div>`);
        $("button", wrap).addEventListener("click", () => openModal(sp.id));
        return wrap;
      }, { minWidth: 220, maxWidth: 220 });
      m.on("click", () => focusSpecies(sp.id, false));
      wildMarkers.push({ sp, marker: m });
    });
  });

  /* 施設 */
  const facMarkers = FACILITIES.map((f) => {
    const m = L.marker([f.lat, f.lng], { icon: facIcon(), title: f.name, riseOnHover: true });
    m.on("click", (e) => { L.DomEvent.stopPropagation(e); focusFacility(f.id, false); });
    return { f, marker: m };
  });

  function applyMapFilter() {
    layer.clearLayers();
    if (state.mode === "wild") {
      wildMarkers.forEach(({ sp, marker }) => { if (typeOk(sp.id)) layer.addLayer(marker); });
      if (state.focus && !typeOk(state.focus)) clearFocus();
    } else {
      facMarkers.forEach(({ f, marker }) => { if (facVisible(f)) layer.addLayer(marker); });
      if (state.facFocus && !facVisible(FAC_BY_ID[state.facFocus])) clearFocus();
    }
    paintPins();
  }

  function paintPins() {
    wildMarkers.forEach(({ sp, marker }) => {
      const el = marker.getElement();
      if (!el) return;
      const pin = el.firstElementChild;
      pin.classList.toggle("hot", state.focus === sp.id);
      pin.classList.toggle("dim", !!state.focus && state.focus !== sp.id);
      marker.setZIndexOffset(state.focus === sp.id ? 1000 : 0);
    });
    facMarkers.forEach(({ f, marker }) => {
      const el = marker.getElement();
      if (!el) return;
      const pin = el.firstElementChild;
      pin.classList.toggle("hot", state.facFocus === f.id);
      pin.classList.toggle("dim", !!state.facFocus && state.facFocus !== f.id);
      marker.setZIndexOffset(state.facFocus === f.id ? 1000 : 0);
    });
  }

  /* 地方チップ */
  const chips = $("#regionChips");
  function resetChips() { $$(".chip", chips).forEach((c, i) => c.classList.toggle("active", i === 0)); }
  window.REGIONS.forEach((r, i) => {
    const b = document.createElement("button");
    b.className = `chip${i === 0 ? " active" : ""}`;
    b.textContent = r.label;
    b.addEventListener("click", () => {
      $$(".chip", chips).forEach((c) => c.classList.toggle("active", c === b));
      clearFocus();
      map.flyToBounds(r.bounds, { padding: [20, 20], duration: 1.1 });
    });
    chips.appendChild(b);
  });

  /* リスト（自然：種／施設：施設） */
  const mapList = $("#mapList");
  function renderMapList() {
    mapList.innerHTML = "";
    if (state.mode === "wild") {
      visible().forEach((sp) => {
        const b = document.createElement("button");
        b.className = `map-item${state.focus === sp.id ? " active" : ""}`;
        b.dataset.type = sp.type;
        b.dataset.id = sp.id;
        b.appendChild(photoEl(sp, 330));
        b.insertAdjacentHTML("beforeend", `<div><strong>${esc(sp.name)}</strong><small><i class="dot ${sp.type}"></i>${esc(sp.range)}</small></div>`);
        b.addEventListener("click", () => focusSpecies(sp.id, true));
        mapList.appendChild(b);
      });
      return;
    }
    const list = visibleFacilities();
    if (!list.length) {
      mapList.innerHTML = `<p class="map-empty">この条件で会える施設の情報は、まだ掲載していません。</p>`;
      return;
    }
    list.forEach((f) => {
      const b = document.createElement("button");
      b.className = `fac-item${state.facFocus === f.id ? " active" : ""}`;
      b.dataset.id = f.id;
      b.innerHTML = `<span class="fac-kind">${KIND[f.kind]}</span><small style="display:inline">${esc(f.pref)}</small><strong>${esc(f.name)}</strong>`;
      const av = document.createElement("div");
      av.className = "fac-avatars";
      const sps = f.species.filter(typeOk);
      sps.slice(0, 5).forEach((id) => av.appendChild(photoEl(BY_ID[id], 330)));
      if (sps.length > 5) av.insertAdjacentHTML("beforeend", `<span class="more">+${sps.length - 5}</span>`);
      b.appendChild(av);
      b.addEventListener("click", () => focusFacility(f.id, true));
      mapList.appendChild(b);
    });
  }

  const focusBox = $("#mapFocus");
  function markActive(id) {
    $$("[data-id]", mapList).forEach((el) => {
      const on = el.dataset.id === id;
      el.classList.toggle("active", on);
      if (on) el.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    });
    $$(".chip", chips).forEach((c) => c.classList.remove("active"));
  }

  function focusSpecies(id, fly) {
    const sp = BY_ID[id];
    state.focus = id;
    markActive(id);
    paintPins();

    focusBox.hidden = false;
    focusBox.className = "map-focus";
    focusBox.innerHTML = "";
    focusBox.appendChild(photoEl(sp, 500));
    const nFac = FAC_OF[id].length;
    focusBox.insertAdjacentHTML("beforeend", `
      <button class="map-focus-close" aria-label="閉じる">×</button>
      <div class="map-focus-body">
        <div class="card-tags">${tagsHtml(sp)}</div>
        <h4>${esc(sp.name)}</h4>
        <div class="sci">${esc(sp.sci)}</div>
        <ul>${sp.spots.map((s) => `<li>${esc(s[2])}</li>`).join("")}</ul>
        <div class="map-focus-actions">
          <button class="btn-ghost solid" data-detail>詳細を見る</button>
          ${nFac ? `<button class="btn-ghost" data-fac-of>施設で会う（${nFac}）</button>` : ""}
        </div>
      </div>`);
    $(".map-focus-close", focusBox).addEventListener("click", () => clearFocus());
    $("[data-detail]", focusBox).addEventListener("click", () => openModal(id));
    const facBtn = $("[data-fac-of]", focusBox);
    if (facBtn) facBtn.addEventListener("click", () => showFacilitiesFor(id));

    if (fly) {
      const b = L.latLngBounds(sp.spots.map((s) => [s[0], s[1]]));
      map.flyToBounds(b.pad(0.4), { maxZoom: sp.spots.length === 1 ? 9 : 7, duration: 1.2, padding: [40, 40] });
    }
  }

  function focusFacility(id, fly) {
    const f = FAC_BY_ID[id];
    state.facFocus = id;
    markActive(id);
    paintPins();

    focusBox.hidden = false;
    focusBox.className = "map-focus fac";
    focusBox.innerHTML = `
      <button class="map-focus-close" aria-label="閉じる">×</button>
      <div class="map-focus-body">
        <span class="fac-kind">${KIND[f.kind]}</span><small style="color:var(--ink-3);font-size:.74rem">${esc(f.pref)}</small>
        <h4 style="margin-top:6px">${esc(f.name)}</h4>
        <div class="fac-species"></div>
        <p class="fac-note">${esc(f.note)}</p>
        <div class="map-focus-actions">
          <a class="btn-ghost solid" href="${gmap(f)}" target="_blank" rel="noopener">Googleマップ ↗</a>
        </div>
      </div>`;
    const wrap = $(".fac-species", focusBox);
    f.species.forEach((sid) => {
      const sp = BY_ID[sid];
      const c = document.createElement("button");
      c.className = `sp-chip ${sp.type}`;
      c.appendChild(photoEl(sp, 330));
      c.insertAdjacentHTML("beforeend", `<span>${esc(sp.name)}</span>`);
      c.addEventListener("click", () => openModal(sid));
      wrap.appendChild(c);
    });
    $(".map-focus-close", focusBox).addEventListener("click", () => clearFocus());

    if (fly) map.flyTo([f.lat, f.lng], 9, { duration: 1.2 });
  }

  function clearFocus() {
    state.focus = null;
    state.facFocus = null;
    focusBox.hidden = true;
    $$("[data-id]", mapList).forEach((el) => el.classList.remove("active"));
    map.closePopup();
    paintPins();
  }

  map.on("zoomend moveend layeradd", paintPins);
  window.addEventListener("resize", () => map.invalidateSize());

  /* ---------- モード切り替え（自然／施設） ---------- */
  const TEXT = {
    wild: {
      lead: "野山や水辺など、代表的な観察エリアを地図に示しました。種名を選ぶと、その生きものに会える場所へ移動します。",
      note: "※ 地点は分布域の中の代表的な観察エリアの目安です。正確な生息地点ではありません。希少種の生息地は公開・採集をしないでください。",
      legend: '<span><i class="dot reptile"></i>爬虫類</span><span><i class="dot amphibian"></i>両生類</span>',
    },
    facility: {
      lead: "図鑑の生きものに会える動物園・水族館・専門施設です。施設を選ぶと、そこで会える種がわかります。",
      note: "※ 2026年11月時点の公開情報（各施設・自治体の発表、報道など）をもとにした目安です。展示は季節や個体の状態、企画展の会期で変わります。お出かけ前に各施設の公式情報をご確認ください。",
      legend: `<span><i class="fpin" style="width:16px;height:16px;border-radius:5px;display:inline-grid;vertical-align:middle;margin-right:6px">${BUILDING_SVG}</i>会える施設</span>`,
    },
  };

  function renderSpeciesFilter() {
    const box = $("#speciesFilter");
    if (state.mode !== "facility" || !state.facSpecies) { box.hidden = true; box.innerHTML = ""; return; }
    const sp = BY_ID[state.facSpecies];
    box.hidden = false;
    box.innerHTML = "";
    const pill = document.createElement("span");
    pill.className = "filter-pill";
    pill.appendChild(photoEl(sp, 330));
    pill.insertAdjacentHTML("beforeend", `<span><b>${esc(sp.name)}</b> に会える施設</span><button aria-label="絞り込みを解除">×</button>`);
    $("button", pill).addEventListener("click", () => {
      state.facSpecies = null;
      renderSpeciesFilter();
      renderMapList();
      applyMapFilter();
      map.flyToBounds(JAPAN, { padding: [10, 10], duration: 1 });
    });
    box.appendChild(pill);
  }

  function setMode(mode, { keepView = false } = {}) {
    state.mode = mode;
    if (mode === "wild") state.facSpecies = null;
    $$(".mode-card").forEach((c) => c.setAttribute("aria-selected", String(c.dataset.mode === mode)));
    $("#meetLead").textContent = TEXT[mode].lead;
    $("#mapNote").textContent = TEXT[mode].note;
    $("#mapLegend").innerHTML = TEXT[mode].legend;
    clearFocus();
    renderSpeciesFilter();
    renderMapList();
    applyMapFilter();
    resetChips();
    if (!keepView) map.flyToBounds(JAPAN, { padding: [10, 10], duration: 0.8 });
  }
  $$(".mode-card").forEach((c) => c.addEventListener("click", () => setMode(c.dataset.mode)));
  $$("[data-mode-link]").forEach((a) => a.addEventListener("click", () => setMode(a.dataset.modeLink)));

  /** 「この種に会える施設」を地図で表示 */
  function showFacilitiesFor(spId) {
    if (!modal.hidden) closeModal();
    if (!typeOk(spId)) setTab("all");
    setMode("facility", { keepView: true });
    state.facSpecies = spId;
    renderSpeciesFilter();
    renderMapList();
    applyMapFilter();
    $("#map").scrollIntoView({ behavior: "smooth" });
    const fs = FAC_OF[spId];
    setTimeout(() => {
      if (fs.length === 1) focusFacility(fs[0].id, true);
      else map.flyToBounds(L.latLngBounds(fs.map((f) => [f.lat, f.lng])).pad(0.3), { maxZoom: 8, duration: 1.2, padding: [40, 40] });
    }, 450);
  }

  function showFacility(facId) {
    if (!modal.hidden) closeModal();
    setMode("facility", { keepView: true });
    $("#map").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => focusFacility(facId, true), 450);
  }

  /* =======================================================
     Modal
     ======================================================= */
  const modal = $("#modal");
  let miniMap = null;
  let lastFocus = null;

  function facRowsHtml(sp) {
    const fs = FAC_OF[sp.id];
    if (!fs.length) {
      return `<div class="meet-none">この種を展示している施設の情報は、まだ掲載していません。各地の動物園・水族館の企画展で出会えることもあります。</div>`;
    }
    return `<div class="meet-fac">${fs.map((f) => `
      <div class="meet-fac-row">
        <strong>${esc(f.name)}</strong>
        <div class="row-actions">
          <button data-show-fac="${f.id}">地図で見る</button>
          <a href="${gmap(f)}" target="_blank" rel="noopener">Googleマップ ↗</a>
        </div>
        <small>${esc(f.pref)}・${KIND[f.kind]} ─ ${esc(f.note)}</small>
      </div>`).join("")}</div>`;
  }

  function openModal(id) {
    const sp = BY_ID[id];
    const list = visible().some((s) => s.id === id) ? visible() : SPECIES;
    const idx = list.findIndex((s) => s.id === id);
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];

    lastFocus = lastFocus || document.activeElement;
    const photoHost = $("#modalPhoto");
    photoHost.innerHTML = "";
    photoHost.appendChild(photoEl(sp, 1280));
    $("img", photoHost).loading = "eager";
    getPhoto(sp).then((info) => {
      if (info && info.page) photoHost.insertAdjacentHTML("beforeend", `<a class="photo-credit" href="${esc(info.page)}" target="_blank" rel="noopener">Photo: Wikipedia ↗</a>`);
    });

    const nFac = FAC_OF[id].length;
    $("#modalBody").innerHTML = `
      <div class="card-tags">${tagsHtml(sp)}</div>
      <h2 id="modalTitle">${esc(sp.name)}</h2>
      <div class="sci">${esc(sp.sci)}</div>
      <p class="desc">${esc(sp.desc)}</p>
      <dl class="spec">
        <div><dt>大きさ</dt><dd>${esc(sp.size)}</dd></div>
        <div><dt>見られる時期</dt><dd>${esc(sp.season)}</dd></div>
        <div class="full"><dt>分布</dt><dd>${esc(sp.range)}</dd></div>
        <div class="full"><dt>生息環境</dt><dd>${esc(sp.habitat)}</dd></div>
      </dl>
      <div class="tip ${sp.type}"><b>観察のヒント</b><span>${esc(sp.tip)}</span></div>

      <section class="meet-block">
        <h3>自然で会う <small>In the wild</small></h3>
        <p class="mini-map-title">代表的な観察エリア（目安）</p>
        <div class="mini-map" id="miniMap"></div>
        <div class="modal-actions">
          <button class="btn-ghost solid" data-goto-map>大きな地図で見る</button>
        </div>
      </section>

      <section class="meet-block">
        <h3>施設で会う <small>Zoos &amp; Aquariums</small></h3>
        ${facRowsHtml(sp)}
        ${nFac > 1 ? `<div class="modal-actions"><button class="btn-ghost" data-goto-fac>${nFac}施設を地図で見る</button></div>` : ""}
      </section>

      <div class="modal-nav">
        <button data-nav="${prev.id}">← ${esc(prev.name)}</button>
        <button data-nav="${next.id}">${esc(next.name)} →</button>
      </div>`;

    modal.hidden = false;
    document.body.classList.add("lock");
    $(".modal-body", modal).scrollTop = 0;
    $(".modal-panel", modal).scrollTop = 0;

    if (miniMap) { miniMap.remove(); miniMap = null; }
    miniMap = L.map("miniMap", { zoomControl: false, attributionControl: false, scrollWheelZoom: false, dragging: !L.Browser.mobile });
    L.tileLayer(TILE_URL, { maxZoom: 19 }).addTo(miniMap);
    const pts = sp.spots.map((s) => {
      L.marker([s[0], s[1]], { icon: pinIcon(sp.type) }).bindTooltip(s[2], { direction: "top", offset: [0, -8] }).addTo(miniMap);
      return [s[0], s[1]];
    });
    requestAnimationFrame(() => {
      miniMap.invalidateSize();
      miniMap.fitBounds(L.latLngBounds(pts).pad(0.6), { maxZoom: pts.length === 1 ? 8 : 6 });
    });

    $("[data-goto-map]", modal).addEventListener("click", () => {
      closeModal();
      if (!typeOk(sp.id)) setTab("all");
      setMode("wild", { keepView: true });
      $("#map").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => focusSpecies(sp.id, true), 500);
    });
    const gf = $("[data-goto-fac]", modal);
    if (gf) gf.addEventListener("click", () => showFacilitiesFor(sp.id));
    $$("[data-show-fac]", modal).forEach((b) => b.addEventListener("click", () => showFacility(b.dataset.showFac)));
    $$("[data-nav]", modal).forEach((b) => b.addEventListener("click", () => openModal(b.dataset.nav)));
    $(".modal-close", modal).focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("lock");
    if (miniMap) { miniMap.remove(); miniMap = null; }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }
  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight") $$("[data-nav]", modal)[1]?.click();
    if (e.key === "ArrowLeft") $$("[data-nav]", modal)[0]?.click();
  });

  /* =======================================================
     Reveal on scroll
     ======================================================= */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* 初期描画 */
  setMode("wild", { keepView: true });
  setTab("all");

  /* ?sp=<id> で開いたときは、その種の詳細を表示（釣りゲームからのリンク用） */
  const deepId = new URLSearchParams(location.search).get("sp");
  if (deepId && BY_ID[deepId]) {
    $("#zukan").scrollIntoView();
    openModal(deepId);
  }
})();
