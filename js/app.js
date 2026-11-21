(() => {
  "use strict";

  const SPECIES = window.SPECIES;
  const BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
  const TYPE_LABEL = { reptile: "爬虫類", amphibian: "両生類" };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const state = { tab: "all", focus: null };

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
    host.appendChild(photoEl(sp, want));
    host.firstChild.style.position = "absolute";
    host.firstChild.style.inset = "0";
  }

  /* =======================================================
     Header / Hero
     ======================================================= */
  const header = $(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function countUp(el, to) {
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
  countUp($("#statAll"), SPECIES.length);
  countUp($("#statRep"), nRep);
  countUp($("#statAmp"), nAmp);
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

  const visible = () => SPECIES.filter((s) => state.tab === "all" || s.type === state.tab);

  /* =======================================================
     Gallery
     ======================================================= */
  const gallery = $("#gallery");
  const PATTERN = ["big", "", "", "tall", "", "wide", "", "", "", "wide", "big", "", "tall", "", ""];

  function tagsHtml(sp) {
    let h = `<span class="tag ${sp.type}">${TYPE_LABEL[sp.type]}</span>`;
    if (sp.danger) h += `<span class="tag danger">毒あり</span>`;
    if (sp.status) h += `<span class="tag status">${esc(sp.status)}</span>`;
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
          <div class="card-tags">${tagsHtml(sp)}</div>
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

  const map = L.map("leafletMap", { zoomSnap: 0.25, scrollWheelZoom: false, minZoom: 4, maxZoom: 13 });
  L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(map);
  map.fitBounds(JAPAN, { padding: [10, 10] });
  map.on("click", () => clearFocus());
  // ホイールズームは地図をクリックしてから有効化（ページスクロールを妨げない）
  map.on("focus", () => map.scrollWheelZoom.enable());
  map.on("blur", () => map.scrollWheelZoom.disable());

  const pinIcon = (type) => L.divIcon({ className: "", html: `<div class="pin ${type}"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
  const markers = []; // {sp, marker}
  const layer = L.layerGroup().addTo(map);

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
      markers.push({ sp, marker: m });
    });
  });

  function applyMapFilter() {
    layer.clearLayers();
    markers.forEach(({ sp, marker }) => {
      if (state.tab === "all" || sp.type === state.tab) layer.addLayer(marker);
    });
    if (state.focus && state.tab !== "all" && BY_ID[state.focus].type !== state.tab) clearFocus();
    else paintPins();
  }

  function paintPins() {
    markers.forEach(({ sp, marker }) => {
      const el = marker.getElement();
      if (!el) return;
      const pin = el.firstElementChild;
      pin.classList.toggle("hot", state.focus === sp.id);
      pin.classList.toggle("dim", !!state.focus && state.focus !== sp.id);
      marker.setZIndexOffset(state.focus === sp.id ? 1000 : 0);
    });
  }

  /* 地方チップ */
  const chips = $("#regionChips");
  window.REGIONS.forEach((r, i) => {
    const b = document.createElement("button");
    b.className = `chip${i === 0 ? " active" : ""}`;
    b.textContent = r.label;
    b.addEventListener("click", () => {
      $$(".chip", chips).forEach((c) => c.classList.toggle("active", c === b));
      clearFocus(false);
      map.flyToBounds(r.bounds, { padding: [20, 20], duration: 1.1 });
    });
    chips.appendChild(b);
  });

  /* 種リスト */
  const mapList = $("#mapList");
  function renderMapList() {
    mapList.innerHTML = "";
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
  }

  const focusBox = $("#mapFocus");
  function focusSpecies(id, fly) {
    const sp = BY_ID[id];
    state.focus = id;
    $$(".map-item", mapList).forEach((el) => {
      const on = el.dataset.id === id;
      el.classList.toggle("active", on);
      if (on) el.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    });
    $$(".chip", chips).forEach((c) => c.classList.remove("active"));
    paintPins();

    focusBox.hidden = false;
    focusBox.innerHTML = "";
    focusBox.appendChild(photoEl(sp, 500));
    focusBox.insertAdjacentHTML("beforeend", `
      <button class="map-focus-close" aria-label="閉じる">×</button>
      <div class="map-focus-body">
        <div class="card-tags">${tagsHtml(sp)}</div>
        <h4>${esc(sp.name)}</h4>
        <div class="sci">${esc(sp.sci)}</div>
        <ul>${sp.spots.map((s) => `<li>${esc(s[2])}</li>`).join("")}</ul>
        <div class="map-focus-actions">
          <button class="btn-ghost solid" data-detail>詳細を見る</button>
        </div>
      </div>`);
    $(".map-focus-close", focusBox).addEventListener("click", () => clearFocus());
    $("[data-detail]", focusBox).addEventListener("click", () => openModal(id));

    if (fly) {
      const b = L.latLngBounds(sp.spots.map((s) => [s[0], s[1]]));
      map.flyToBounds(b.pad(0.4), { maxZoom: sp.spots.length === 1 ? 9 : 7, duration: 1.2, padding: [40, 40] });
    }
  }

  function clearFocus() {
    state.focus = null;
    focusBox.hidden = true;
    $$(".map-item", mapList).forEach((el) => el.classList.remove("active"));
    map.closePopup();
    paintPins();
  }

  /* 地図に流し込まれた後のピンに状態を反映 */
  map.on("zoomend moveend layeradd", paintPins);
  window.addEventListener("resize", () => map.invalidateSize());

  /* =======================================================
     Modal
     ======================================================= */
  const modal = $("#modal");
  let miniMap = null;
  let lastFocus = null;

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
      <p class="mini-map-title">会える場所（目安）</p>
      <div class="mini-map" id="miniMap"></div>
      <div class="modal-actions">
        <button class="btn-ghost solid" data-goto-map>大きな地図で見る</button>
      </div>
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
      if (state.tab !== "all" && state.tab !== sp.type) setTab("all");
      $("#map").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => focusSpecies(sp.id, true), 500);
    });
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
  setTab("all");
})();
