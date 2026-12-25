// Tagesbegleiter: Gießrunde, Aussaat aus eigenem Saatgut, Pflegeserie, Suche und offene Sicherung.
import { GardenTemplates, GardenVitalityEngine, addDays, formatDateDe, localDateFromEpoch, plantTemplates, todayLocal } from "./domain.js";

export const LOCATIONS = { FREILAND: "Freiland", HOCHBEET: "Hochbeet", BALKON: "Balkon", GEWAECHSHAUS: "Gewächshaus", FENSTERBANK: "Fensterbank", TERRASSE: "Terrasse" };
export const locationLabel = (key) => LOCATIONS[key] || (key ? key[0] + key.slice(1).toLowerCase() : "Ohne Standort");
const keyOf = (d) => d.y * 10000 + d.m * 100 + d.d;
const live = (list) => list.filter((x) => !x.isDeleted);

/** Fällige Pflanzen nach Standort, der Standort mit den meisten Pflanzen zuerst. */
export function wateringRound(plants, today = todayLocal(), winterAuto = true) {
  const stops = new Map();
  for (const p of live(plants)) {
    if (p.status === "ABGEERNTET") continue;
    const ev = GardenVitalityEngine.evaluatePlant(p, today, winterAuto);
    if (ev.daysUntilDue > 0) continue;
    if (!stops.has(p.location)) stops.set(p.location, { location: p.location, label: locationLabel(p.location), items: [] });
    stops.get(p.location).items.push(ev);
  }
  return [...stops.values()].sort((a, b) => b.items.length - a.items.length || a.label.localeCompare(b.label));
}

const months = (raw) => (Array.isArray(raw) ? raw : String(raw || "").split(",")).map((m) => Number(String(m).trim())).filter((m) => m >= 1 && m <= 12);
const plain = (s) => String(s || "").trim().toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/ /g, "");
/** Vorlage über Kurznamen oder einen der Namen, z. B. „Möhre“ für „Karotte / Möhre“. */
export function templateFor(name) {
  const n = plain(name);
  return n ? plantTemplates.find((t) => t.key === n || plain(t.name) === n || t.name.split("/").some((x) => plain(x) === n)) || null : null;
}
/** Eigenes Saatgut, das im laufenden Monat ausgesät werden kann. Ohne Angaben auf dem Tütchen hilft die gleichnamige Vorlage. */
export function sowNow(seeds, today = todayLocal()) {
  return live(seeds).filter((s) => (s.remainingPercent ?? 100) > 0).map((seed) => {
    let inside = months(seed.indoorSowMonths), outside = months(seed.outdoorSowMonths);
    if (!inside.length && !outside.length) { const t = templateFor(seed.cropName); if (t) { inside = months(t.indoorSowMonths); outside = months(t.outdoorSowMonths); } }
    const indoor = inside.includes(today.m), outdoor = outside.includes(today.m);
    return { seed, indoor, outdoor, expired: seed.bestBeforeYear < today.y, place: indoor && outdoor ? "Voranzucht oder Freiland" : indoor ? "Voranzucht im Haus" : "Direkt ins Freiland" };
  }).filter((x) => x.indoor || x.outdoor).sort((a, b) => a.seed.bestBeforeYear - b.seed.bestBeforeYear || a.seed.cropName.localeCompare(b.seed.cropName));
}

/** Tage in Folge mit Pflege. Heute zählt mit, unterbricht die Serie aber noch nicht. */
export function careStreak(logs, today = todayLocal()) {
  const days = new Set(live(logs).map((l) => keyOf(localDateFromEpoch(l.performedAt))));
  let cursor = days.has(keyOf(today)) ? today : addDays(today, -1), n = 0;
  while (days.has(keyOf(cursor))) { n++; cursor = addDays(cursor, -1); }
  return n;
}
/** Anzahl der Pflegeeinträge je Tag, ältester Tag zuerst. */
export function careDays(logs, count = 14, today = todayLocal()) {
  const by = new Map();
  for (const l of live(logs)) { const k = keyOf(localDateFromEpoch(l.performedAt)); by.set(k, (by.get(k) || 0) + 1); }
  return Array.from({ length: count }, (_, i) => by.get(keyOf(addDays(today, i - count + 1))) || 0);
}

export function searchGarden(query, { plants, seeds, beds, harvests, journal }) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const words = q.split(/\s+/), join = (...x) => x.filter(Boolean).join(" · "), date = (ms) => formatDateDe(localDateFromEpoch(ms));
  const all = [
    ...live(plants).map((p) => ({ kind: "plant", id: p.id, type: "Pflanze", title: [p.name, p.variety].filter(Boolean).join(" "), detail: join(locationLabel(p.location), p.notes) })),
    ...live(seeds).map((s) => ({ kind: "seed", id: s.id, type: "Saatgut", title: [s.cropName, s.variety].filter(Boolean).join(" "), detail: join(s.brand, "haltbar bis " + s.bestBeforeYear, s.notes) })),
    ...live(beds).map((b) => ({ kind: "bed", id: b.id, type: "Beet", title: b.name, detail: join(b.lengthCm + " × " + b.widthCm + " cm", b.notes) })),
    ...live(harvests).map((h) => ({ kind: "harvest", id: h.id, type: "Ernte", title: h.cropName, detail: join(h.weightGrams + " g", date(h.harvestedAt), h.notes) })),
    ...live(journal).map((j) => ({ kind: "journal", id: j.id, type: "Tagebuch", title: j.title, detail: join(date(j.recordedAt), j.content) })),
  ];
  return all.filter((h) => { const t = (h.type + " " + h.title + " " + h.detail).toLowerCase(); return words.every((w) => t.includes(w)); }).slice(0, 25);
}

export const LISTS = ["gardens", "plants", "careLogs", "beds", "bedCells", "seeds", "harvests", "journal", "checklists"];
export const APP_ID = "de.gartenpilot.app";
export function backupPayload(state) {
  const out = { formatVersion: 1, appId: APP_ID, exportedAt: Date.now() };
  for (const k of LISTS) out[k] = state[k];
  return out;
}
/** Prüft eine Sicherung und liefert nur die bekannten Listen; wirft bei fremden oder leeren Dateien. */
export function readPayload(p) {
  const bad = () => { throw new Error("Keine GartenPilot-Daten in dieser Datei."); };
  if (!p || p.appId !== APP_ID || !Array.isArray(p.gardens) || !p.gardens.some((g) => g && !g.isDeleted)) bad();
  const out = {};
  for (const k of LISTS) {
    const list = p[k] ?? [];
    if (!Array.isArray(list) || list.some((x) => !x || !Number.isFinite(x.id))) bad();
    out[k] = list;
  }
  return out;
}
export const nextIdFor = (lists) => LISTS.reduce((m, k) => lists[k].reduce((a, x) => Math.max(a, x.id), m), 0) + 1;

export { GardenTemplates };
