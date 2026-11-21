/* =========================================================
   Supabase から図鑑データを読み込む
   - 読み込めない場合は js/data.js のデータ（同じ内容）で表示する
   - 公開用の publishable キーのみ使用（テーブルは読み取り専用の RLS）
   ========================================================= */
(() => {
  const SUPABASE_URL = "https://gmiwgvjyfberzxugolce.supabase.co";
  const SUPABASE_KEY = "sb_publishable_ez5I5H9SXdKbFMCBEIKCwQ_98nAD8kg";

  async function get(path, signal) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: SUPABASE_KEY, Accept: "application/json" },
      signal,
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    return res.json();
  }

  const bySort = (a, b) => a.sort_order - b.sort_order;

  window.ZUKAN_SOURCE = "local";
  window.ZUKAN_READY = (async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const [species, facilities] = await Promise.all([
        get("zukan_species?select=*,zukan_spots(lat,lng,place,sort_order)&order=sort_order", ctrl.signal),
        get("zukan_facilities?select=*,zukan_facility_species(species_id,sort_order)&order=sort_order", ctrl.signal),
      ]);
      if (!species.length) throw new Error("empty");

      window.SPECIES = species.map((s) => ({
        id: s.id, type: s.type, name: s.name, sci: s.sci,
        wiki: s.wiki, jaWiki: s.ja_wiki,
        size: s.size, season: s.season, range: s.range, habitat: s.habitat,
        desc: s.description, tip: s.tip,
        status: s.status || undefined, danger: !!s.danger,
        spots: (s.zukan_spots || []).sort(bySort).map((p) => [p.lat, p.lng, p.place]),
      }));
      window.FACILITIES = facilities.map((f) => ({
        id: f.id, kind: f.kind, name: f.name, pref: f.pref,
        lat: f.lat, lng: f.lng, note: f.note,
        species: (f.zukan_facility_species || []).sort(bySort).map((x) => x.species_id),
      }));
      window.ZUKAN_SOURCE = "supabase";
    } catch (e) {
      console.warn("Supabase から読み込めなかったため、同梱データで表示します。", e);
    } finally {
      clearTimeout(timer);
    }
  })();
})();
