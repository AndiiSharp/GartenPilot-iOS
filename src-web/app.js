// GartenPilot iOS: Oberfläche und Ablauf (Vanilla JS).
import {
  COLOR_WORLDS, CompanionPlantingEngine, GardenAnalyticsEngine, GardenBackupManager, GardenCalculators, GardenFrostAndPruningLibrary, GardenFrostAndWeatherRuleEngine,
  GardenKnowledgeLibrary, GardenOcrParser, GardenPlantDoctorEngine, GardenPreservationAndSeasonalEngine, GardenTemplates, GardenVitalityEngine, PlantSymptom,
  addDays, base64ToBytes, bytesToBase64, epochForLocalDate, formatDateDe, hashPin, localDateFromEpoch, plantTemplates, todayLocal,
} from "./domain.js";
import { LISTS, LOCATIONS, backupPayload, careDays, careStreak, locationLabel, nextIdFor, readPayload, searchGarden, sowNow, templateFor, wateringRound } from "./day.js";
import { allocId, clearState, loadState, savedRaw, saveState, seedChecklists } from "./store.js";
import { icon, notify, num, revealActive, theme } from "./kit.js";

const VERSION = "2.0.0";
const WEB = "https://andiisharp.github.io/GartenPilot-iOS/";
const Cap = window.Capacitor?.Plugins || {};
const Native = Cap.GartenNative;
const DAY = 86400000;

let state = loadState();
let tab = 0;
const sub = { beds: 0, harvest: 0, more: 0 };
let locked = Boolean(state.settings.appLockEnabled && state.settings.pinHash);
let plantQuery = "", plantFilter = "ALL", gardenQuery = "", selectedBedId = null, sowMonth = todayLocal().m, checkGroup = null;
let calcTab = 0, knowTab = 0, frostTemp = 2, doctorSel = new Set(), doctorCrop = "", soil = { grit: false, roll: false, stick: false, humus: false };
let vacationDays = 7, vacationHot = true, ocrText = "", ocrResult = null;
const calc = { l: 200, w: 100, h: 80, area: 10, rain: 350, mulched: false, weather: 1, sl: 200, sw: 100, row: 25, plant: 20, can: 10, ml: 6, cans: 3, ph: 5.5, target: 6.5, green: 4, brown: 2, mulchArea: 10, mulchDepth: 5 };
const calcDef = { ...calc };

// ---------- Helfer ----------
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n, d = 1) => Number(n || 0).toLocaleString("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: d });
const plural = (s) => String(s).replace(/(\d+) Pflanze\(n\) (sind|stehen|freuen)/, (m, n, v) => (n === "1" ? "1 Pflanze " + { sind: "ist", stehen: "steht", freuen: "freut" }[v] : n + " Pflanzen " + v)).replace(/(\d+) Pflanze\(n\)/, (m, n) => n + (n === "1" ? " Pflanze" : " Pflanzen"));
const weight = (g) => (g >= 1000 ? fmt(g / 1000, 2) + " kg" : fmt(g, 0) + " g");
const fdate = (ms) => formatDateDe(localDateFromEpoch(ms));
const iso = (ms) => { const d = localDateFromEpoch(ms); return d.y + "-" + String(d.m).padStart(2, "0") + "-" + String(d.d).padStart(2, "0"); };
const fromIso = (s, def) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? epochForLocalDate({ y: +m[1], m: +m[2], d: +m[3] }) + 12 * 3600000 : def; };
const val = (id) => (document.getElementById(id)?.value ?? "").trim();
const MONTHS = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const monthNames = (raw) => (Array.isArray(raw) ? raw : String(raw || "").split(",").filter(Boolean)).map((m) => MONTHS[Number(m) - 1]).filter(Boolean).join(", ");
const CATEGORIES = { GEMUESE: "Gemüse", KRAEUTER: "Kräuter", OBST: "Obst", BLUMEN: "Blumen", ZIMMERPFLANZE: "Zimmerpflanze", STRAUCH: "Strauch" };
const STATUS = { VORANZUCHT: "Voranzucht", AKTIV: "Wächst", BLUEHEND: "Blüht", ERNTEREIF: "Erntereif", RUHEPHASE: "Ruhephase", ABGEERNTET: "Abgeerntet" };
const CARE = { GIESSEN: "Gegossen", DUENGEN: "Gedüngt", SCHNEIDEN: "Geschnitten", UMTOPFEN: "Umgetopft", BESPRUEHEN: "Besprüht", SCHAEDLINGSCHECK: "Schädlinge geprüft", MULCHEN: "Gemulcht" };
const ENTRY = { BEOBACHTUNG: "Beobachtung", WETTER_FROST: "Wetter & Frost", BODEN_PH: "Boden-pH", SCHAEDLING: "Schädling", BLUETE: "Blüte", PROJEKT: "Projekt" };
const BEDS = { HOCHBEET: "Hochbeet", FREILANDBEET: "Freilandbeet", FRUEHBEET: "Frühbeet", BALKONKASTEN: "Balkonkasten", GEWAECHSHAUSBEET: "Gewächshausbeet" };
const FEEDER = { 1: "Jahr 1: Starkzehrer", 2: "Jahr 2: Mittelzehrer", 3: "Jahr 3: Schwachzehrer", 4: "Jahr 4: Gründüngung" };
const ZONES = { HAUSGARTEN: "Hausgarten", HOCHBEET: "Hochbeet", BALKON: "Balkon", GEWAECHSHAUS: "Gewächshaus", ZIMMER: "Zimmer", KLEINGARTEN: "Kleingarten" };

const persist = () => saveState(state);
const toast = (msg, undo) => notify(msg, undo);
function haptic() { try { Cap.Haptics?.impact({ style: "LIGHT" }); } catch {} }
/** Speichert, meldet und zeichnet neu. Mit undoable lässt sich der Schritt auf den zuletzt gespeicherten Stand zurücknehmen. */
function changed(msg, undoable = false) {
  const before = undoable ? savedRaw() : null;
  persist();
  if (undoable) haptic();
  if (msg) toast(msg, before ? () => { state = JSON.parse(before); changed("Rückgängig gemacht."); } : undefined);
  render(); remind();
}

function applyTheme() {
  const w = COLOR_WORLDS.find((c) => c.id === state.settings.colorWorld) || COLOR_WORLDS[0];
  theme({ accent: w.accent, accent2: w.accent2, lightBg: w.id === "WALDMOOS" ? "#f6f4ea" : w.lightBg, darkBg: w.bg, darkCard: w.surface, dark: Boolean(state.settings.darkMode), highContrast: state.settings.highContrast, reducedMotion: state.settings.reducedMotion });
}

const btn = (act, label, cls = "", extra = "") => '<button class="btn ' + cls + '" data-act="' + act + '" ' + extra + ">" + label + "</button>";
const iconBtn = (act, name, label, cls = "") => btn(act, icon(name), "btn-sm " + cls, 'aria-label="' + esc(label) + '"');
const chip = (act, label, on) => '<button class="chip' + (on ? " active" : "") + '" data-act="' + act + '" aria-pressed="' + Boolean(on) + '">' + label + "</button>";
const badge = (label, kind = "info") => '<span class="badge badge-' + kind + '">' + esc(label) + "</span>";
const card = (title, body, cls = "") => '<div class="card ' + cls + '">' + (title ? "<h3>" + esc(title) + "</h3>" : "") + body + "</div>";
const empty = (text, action = "") => '<div class="empty"><p>' + esc(text) + "</p>" + action + "</div>";
const kpi = (label, value) => '<div class="kpi-box"><div class="kpi-label">' + esc(label) + '</div><div class="kpi-val">' + esc(value) + "</div></div>";
const lib = (title, note, body) => '<details class="lib"><summary><b>' + esc(title) + "</b>" + (note ? ' <span class="small">' + esc(note) + "</span>" : "") + "</summary>" + body + "</details>";
const line = (label, text) => (text ? "<p><b>" + esc(label) + ":</b> " + esc(text) + "</p>" : "");
const subTabs = (key, labels) => '<div class="chip-row">' + labels.map((l, i) => '<button class="chip' + (sub[key] === i ? " active" : "") + '" data-sub="' + key + ":" + i + '">' + l + "</button>").join("") + "</div>";
function field(id, label, value = "", type = "text", extra = "") {
  if (type === "textarea") return '<label class="fld">' + esc(label) + '<textarea id="' + id + '" rows="3">' + esc(value) + "</textarea></label>";
  if (type === "number") { type = "text"; extra = 'inputmode="decimal" ' + extra; }
  return '<label class="fld">' + esc(label) + '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '" ' + extra + " /></label>";
}
const select = (id, label, map, current) => '<label class="fld">' + esc(label) + '<select id="' + id + '">' + Object.entries(map).map(([v, l]) => '<option value="' + esc(v) + '"' + (String(v) === String(current) ? " selected" : "") + ">" + esc(l) + "</option>").join("") + "</select></label>";
const sw = (id, label, on, note = "") => '<label class="switch-row"><span>' + esc(label) + (note ? '<br><span class="small">' + esc(note) + "</span>" : "") + '</span><input type="checkbox" data-set="' + id + '"' + (on ? " checked" : "") + " /></label>";

function openModal(html) {
  const r = document.getElementById("modal-root");
  r.innerHTML = '<div class="modal-backdrop"><div class="modal-sheet" role="dialog" aria-modal="true">' + html + "</div></div>";
  r.firstChild.onclick = (e) => { if (e.target === r.firstChild) closeModal(); };
}
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }
/** Formular in einem Blatt; save liefert false, wenn etwas fehlt. */
function form(title, html, save, label = "Speichern") {
  openModal("<h3>" + esc(title) + "</h3>" + html + '<div class="row" style="margin-top:12px">' + btn("close", "Abbrechen") + '<button class="btn btn-primary" id="fsave">' + esc(label) + "</button></div>");
  document.getElementById("fsave").onclick = () => { if (save() !== false) closeModal(); };
}
const need = (msg) => { toast(msg); return false; };

async function shareFile(filename, content, title, isBase64 = false) {
  if (Cap.Filesystem && Cap.Share) {
    try {
      const res = await Cap.Filesystem.writeFile({ path: filename, data: isBase64 ? content : bytesToBase64(new TextEncoder().encode(content)), directory: "CACHE" });
      await Cap.Share.share({ title, url: res.uri });
    } catch (e) { if (!/cancel/i.test(String(e?.message))) toast("Teilen hat nicht geklappt. Bitte versuche es noch einmal."); }
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([isBase64 ? base64ToBytes(content) : content]));
  a.download = filename; a.click(); toast(filename + " gespeichert");
}

// ---------- Daten ----------
const gardens = () => state.gardens.filter((g) => !g.isDeleted);
const garden = () => gardens().find((g) => g.id === state.selectedGardenId) || gardens()[0] || null;
const gid = () => garden()?.id ?? null;
const of = (k) => state[k].filter((x) => x.gardenId === gid() && !x.isDeleted);
const plantsOf = () => of("plants"), bedsOf = () => of("beds"), seedsOf = () => of("seeds"), harvestsOf = () => of("harvests"), journalOf = () => of("journal"), logsOf = () => of("careLogs");
const cellsOf = (id) => state.bedCells.filter((c) => c.bedId === id);
const byId = (k, id) => state[k].find((x) => x.id === Number(id));
const evalPlant = (p) => GardenVitalityEngine.evaluatePlant(p, todayLocal(), state.settings.summerModeAuto);
const summary = () => GardenAnalyticsEngine.buildSummary(plantsOf(), logsOf(), bedsOf(), seedsOf(), harvestsOf(), todayLocal(), state.settings.summerModeAuto);
const vitality = () => GardenVitalityEngine.calculateVitality(plantsOf(), logsOf(), bedsOf(), state.bedCells, seedsOf(), harvestsOf(), todayLocal(), state.settings.summerModeAuto);

function addGarden(o) {
  const id = allocId(state);
  state.gardens.push({ id, name: "Mein Garten", zoneType: "HAUSGARTEN", areaSqm: 25, sunExposure: "SONNIG", soilType: "HUMOS", hardinessZone: "7b (Mitteleuropa)", rainwaterCapacityLiters: 300, notes: "", createdAt: Date.now(), isDeleted: false, deletedAt: null, ...o, isActive: true });
  chooseGarden(id); seedChecklists(state, id);
  return id;
}
function chooseGarden(id) { state.selectedGardenId = id; for (const g of state.gardens) g.isActive = g.id === id; selectedBedId = null; }
function addPlant(o) {
  const now = Date.now(), p = { id: allocId(state), gardenId: gid(), name: "", variety: "", botanicalName: "", category: "GEMUESE", location: "HOCHBEET", plantFamily: "SONSTIGE", feederClass: "MITTELZEHRER", lightNeed: "SONNIG", waterNeed: "MITTEL", waterIntervalDays: 3, winterWaterIntervalDays: 7, fertilizeIntervalDays: 14, lastWateredAt: now, lastFertilizedAt: null, lastPrunedAt: null, lastRepottedAt: null, plantedAt: now, expectedHarvestDays: 75, quantity: 1, soilPhMin: 6, soilPhMax: 7, minTempCelsius: 5, status: "AKTIV", photoPath: null, notes: "", templateKey: null, createdAt: now, isDeleted: false, deletedAt: null, ...o };
  state.plants.push(p); return p;
}
const fromTemplate = (t) => ({ name: t.name, botanicalName: t.botanicalName, category: t.category, location: t.defaultLocation, plantFamily: t.plantFamily, feederClass: t.feederClass, lightNeed: t.lightNeed, waterNeed: t.waterNeed, waterIntervalDays: t.waterIntervalDays, winterWaterIntervalDays: t.winterWaterIntervalDays, fertilizeIntervalDays: t.fertilizeIntervalDays, expectedHarvestDays: t.expectedHarvestDays, soilPhMin: t.soilPhMin, soilPhMax: t.soilPhMax, minTempCelsius: t.minTempCelsius, notes: t.careTip, templateKey: t.key });
function addBed(o) {
  const b = { id: allocId(state), gardenId: gid(), name: "Beet", bedType: "HOCHBEET", lengthCm: 200, widthCm: 100, rows: 3, cols: 4, currentFeederYear: 1, lastYearCropSummary: "", soilPh: 6.5, notes: "", createdAt: Date.now(), isDeleted: false, deletedAt: null, ...o };
  state.beds.push(b); selectedBedId = b.id; return b;
}
function setCell(bedId, r, c, key) {
  state.bedCells = state.bedCells.filter((x) => !(x.bedId === bedId && x.rowIndex === r && x.colIndex === c));
  if (!key) return;
  const prof = CompanionPlantingEngine.findProfile(key);
  state.bedCells.push({ id: allocId(state), bedId, rowIndex: r, colIndex: c, cropKey: key, cropName: prof?.name || key, feederClass: prof?.feederClass || "MITTELZEHRER", plantFamily: prof?.plantFamily || "SONSTIGE", plantId: null, sowedAt: null, notes: "" });
}
function addSeed(o) {
  const y = todayLocal().y, t = templateFor(o.cropName), s = { id: allocId(state), gardenId: gid(), cropName: "", variety: "", brand: "", category: t?.category || "GEMUESE", packetCount: 1, remainingPercent: 100, purchaseYear: y, bestBeforeYear: y + 3, germinationDaysMin: t?.germinationDaysMin ?? 7, germinationDaysMax: t?.germinationDaysMax ?? 14, germinationTempC: t?.germinationTempC ?? 18, sowingDepthCm: t?.sowingDepthCm ?? 1, spacingCm: t?.spacingCm ?? 30, indoorSowMonths: (t?.indoorSowMonths || []).join(","), outdoorSowMonths: (t?.outdoorSowMonths || []).join(","), harvestMonths: (t?.harvestMonths || []).join(","), isHeirloomOrganic: false, photoPath: null, ocrRawText: "", notes: "", createdAt: Date.now(), isDeleted: false, deletedAt: null, ...o };
  state.seeds.push(s); return s;
}
const addHarvest = (o) => state.harvests.push({ id: allocId(state), gardenId: gid(), plantId: null, cropName: "", category: "GEMUESE", weightGrams: 0, pieceCount: 0, qualityRating: 5, harvestedAt: Date.now(), photoPath: null, notes: "", isDeleted: false, deletedAt: null, ...o });
const addJournal = (o) => state.journal.push({ id: allocId(state), gardenId: gid(), title: "", entryType: "BEOBACHTUNG", content: "", temperatureC: null, soilPhMeasured: null, plantId: null, photoPath: null, recordedAt: Date.now(), isDeleted: false, deletedAt: null, ...o });
function logCare(p, careType, note = "", at = Date.now()) {
  const k = { GIESSEN: "lastWateredAt", DUENGEN: "lastFertilizedAt", SCHNEIDEN: "lastPrunedAt", UMTOPFEN: "lastRepottedAt" }[careType];
  if (k) p[k] = Math.max(p[k] || 0, at);
  state.careLogs.push({ id: allocId(state), gardenId: p.gardenId, plantId: p.id, plantName: p.name, careType, amountNote: note, performedAt: at, notes: "", isDeleted: false, deletedAt: null });
}
function waterAll(list, msg) { if (!list.length) return; for (const p of list) logCare(p, "GIESSEN"); changed(msg || (list.length === 1 ? list[0].name + " gegossen." : list.length + " Pflanzen gegossen."), true); }

function exampleGarden() {
  const id = addGarden({ name: "Beispielgarten", areaSqm: 65, rainwaterCapacityLiters: 500, notes: "Zum Ausprobieren. Unter Mehr → Einstellungen kannst du ihn löschen." }), now = Date.now();
  const add = (key, o) => { const p = addPlant({ ...fromTemplate(GardenTemplates.findTemplate(key)), ...o }); p.lastWateredAt = now - o.w * DAY; p.plantedAt = now - o.a * DAY; delete p.w; delete p.a; return p; };
  const tom = add("tomate", { variety: "Harzfeuer", quantity: 4, w: 9, a: 45 });
  add("basilikum", { variety: "Genoveser", quantity: 3, w: 8, a: 30 }); add("erdbeere", { variety: "Korona", quantity: 8, w: 1, a: 60 }); add("monstera", { w: 6, a: 180 }); add("radieschen", { variety: "Sora", quantity: 24, w: 1, a: 18 });
  const bed = addBed({ name: "Hochbeet Süd" });
  [[0, 0, "tomate"], [0, 1, "basilikum"], [1, 0, "karotte"], [1, 1, "zwiebel"], [2, 0, "kopfsalat"], [2, 1, "radieschen"]].forEach(([r, c, k]) => setCell(bed.id, r, c, k));
  const y = todayLocal().y; addSeed({ cropName: "Tomate", variety: "Harzfeuer", remainingPercent: 70, bestBeforeYear: y + 2 }); addSeed({ cropName: "Karotte", variety: "Nantaise 2", packetCount: 2, bestBeforeYear: y + 2 }); addSeed({ cropName: "Radieschen", variety: "Sora", remainingPercent: 50, bestBeforeYear: y });
  addHarvest({ plantId: tom.id, cropName: "Tomate", weightGrams: 1450, pieceCount: 16, harvestedAt: now - 4 * DAY }); addHarvest({ cropName: "Radieschen", weightGrams: 380, pieceCount: 18, harvestedAt: now - 2 * DAY });
  addJournal({ title: "Boden-pH geprüft", entryType: "BODEN_PH", content: "Schnelltest ergab pH 6,5.", soilPhMeasured: 6.5, recordedAt: now - 6 * DAY });
  return id;
}

// ---------- Erinnerungen ----------
async function remind(ask = false) {
  const LN = Cap.LocalNotifications;
  if (!LN) return !ask;
  try {
    const old = ((await LN.getPending()).notifications || []).filter((n) => n.id >= 5200 && n.id < 5300).map((n) => ({ id: n.id }));
    if (old.length) await LN.cancel({ notifications: old });
    if (!state.settings.remindersEnabled) return true;
    const perm = ask ? await LN.requestPermissions() : await LN.checkPermissions();
    if (perm.display !== "granted") return false;
    const plants = state.plants.filter((p) => !p.isDeleted && p.status !== "ABGEERNTET" && gardens().some((g) => g.id === p.gardenId)), notifications = [];
    for (let d = 0; d < 14; d++) {
      const names = plants.filter((p) => { const due = evalPlant(p).daysUntilDue; return d === 0 ? due <= 0 : due === d; }).map((p) => p.name);
      const at = new Date(); at.setDate(at.getDate() + d); at.setHours(state.settings.reminderHour, 0, 0, 0);
      if (!names.length || at.getTime() < Date.now() + 60000) continue;
      notifications.push({ id: 5200 + d, title: "Gießrunde", body: names.length === 1 ? names[0] + " braucht Wasser." : names.slice(0, 3).join(", ") + (names.length > 3 ? " und " + (names.length - 3) + " weitere" : "") + " brauchen Wasser.", schedule: { at, allowWhileIdle: true } });
    }
    if (notifications.length) await LN.schedule({ notifications });
    return true;
  } catch { return false; }
}

// ---------- Heute ----------
function routineCard() {
  const plants = plantsOf(), stops = wateringRound(plants, todayLocal(), state.settings.summerModeAuto), due = stops.reduce((n, s) => n + s.items.length, 0);
  const streak = careStreak(logsOf()), days = careDays(logsOf()), top = Math.max(...days, 1);
  const outside = stops.filter((s) => ["FREILAND", "HOCHBEET"].includes(s.location)).reduce((n, s) => n + s.items.length, 0);
  let body = '<div class="row"><h3 style="margin:0">Gießrunde</h3>' + (streak ? '<span class="badge badge-warn">' + icon("flame") + "&nbsp;" + streak + (streak === 1 ? " Tag" : " Tage") + "</span>" : "") + "</div>";
  if (!plants.length) body += empty("Lege deine erste Pflanze an. Dann siehst du hier jeden Tag, was Wasser braucht.", btn("templates", icon("leaf") + "Vorlage wählen", "btn-primary") + " " + btn("plant", "Eigene Pflanze"));
  else if (!due) body += '<div class="done">' + icon("check") + "<div><b>Alles gegossen</b><br><span class=\"small\">" + esc(nextWater(plants)) + "</span></div></div>";
  else body += '<p class="muted">' + (due === 1 ? "1 Pflanze braucht Wasser" : due + " Pflanzen brauchen Wasser") + "</p>" + stops.map((s) => '<div class="stop"><div class="row"><b>' + esc(s.label) + "</b>" + (s.items.length > 1 ? btn("waterStop:" + s.location, "Alle " + s.items.length, "btn-sm") : "") + "</div>" + s.items.map((ev) => '<div class="list-item"><div><b>' + esc(ev.plant.name) + "</b>" + (ev.plant.variety ? " " + esc(ev.plant.variety) : "") + '<div class="small' + (ev.daysUntilDue < 0 ? " danger" : "") + '">' + esc(ev.daysUntilDue < 0 ? overdue(ev) : "Heute fällig") + '</div></div><button class="drop" data-act="water:' + ev.plant.id + '" aria-label="' + esc(ev.plant.name) + ' gegossen">' + DROP + "</button></div>").join("") + "</div>").join("")
    + (due > 1 || outside ? '<div class="row-wrap" style="margin-top:12px">' + (due > 1 ? btn("waterAll", "Alles gegossen", "btn-primary") : "") + (outside ? btn("rain", "Es hat geregnet") : "") + "</div>" : "");
  if (logsOf().length) body += '<div class="days" aria-hidden="true">' + days.map((n) => '<i class="' + (n ? "on" : "") + '" style="height:' + Math.round((n ? 25 + 75 * n / top : 12)) + '%"></i>').join("") + '</div><div class="small">Pflege der letzten 14 Tage</div>';
  return card("", body);
}
const DROP = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500c3.500 4.300 5.800 7.200 5.800 10.300a5.800 5.800 0 0 1-11.600 0C6.200 10.700 8.500 7.800 12 3.500z"/></svg>';
const overdue = (ev) => "Seit " + -ev.daysUntilDue + (ev.daysUntilDue === -1 ? " Tag" : " Tagen") + " überfällig";
function nextWater(plants) {
  const next = plants.filter((p) => p.status !== "ABGEERNTET").map(evalPlant).sort((a, b) => a.daysUntilDue - b.daysUntilDue)[0];
  return next ? "Als Nächstes: " + next.plant.name + (next.daysUntilDue === 1 ? " morgen" : " in " + next.daysUntilDue + " Tagen") : "Keine aktiven Pflanzen";
}
function renderToday() {
  const v = vitality(), t = todayLocal(), eis = GardenVitalityEngine.getEisheiligeInfo(t), month = GardenKnowledgeLibrary.monthlyCalendar.find((m) => m.month === t.m), sow = sowNow(seedsOf());
  const fert = plantsOf().filter((p) => p.status !== "ABGEERNTET" && evalPlant(p).fertilizeDue), grams = harvestsOf().filter((h) => localDateFromEpoch(h.harvestedAt).y === t.y).reduce((a, h) => a + h.weightGrams, 0);
  const lists = state.checklists.filter((c) => c.gardenId === gid()), groups = Object.fromEntries(GardenTemplates.checklistGroups.map((g) => [g.key, g.title]));
  checkGroup ??= t.m === 5 ? "EISHEILIGE" : t.m >= 6 && t.m <= 8 ? "HOCHSOMMER" : t.m >= 9 && t.m <= 11 ? "HERBST" : t.m === 3 || t.m === 4 ? "FRUEHJAHR" : "ZIMMER_WINTER";
  const items = lists.filter((c) => c.checklistKey === checkGroup), hits = searchGarden(gardenQuery, { plants: plantsOf(), seeds: seedsOf(), beds: bedsOf(), harvests: harvestsOf(), journal: journalOf() });
  return '<div class="search wide">' + icon("search") + '<input id="gsearch" type="search" placeholder="Im ganzen Garten suchen" value="' + esc(gardenQuery) + '" aria-label="Im ganzen Garten suchen" /></div>'
    + (gardenQuery.trim().length > 1 ? card(hits.length ? (hits.length === 1 ? "1 Treffer" : hits.length + " Treffer") : "Keine Treffer", hits.map((h) => '<button class="list-item hit" data-act="hit:' + h.kind + ":" + h.id + '"><div><b>' + esc(h.title) + '</b><div class="small">' + esc(h.type + (h.detail ? " · " + h.detail : "")) + "</div></div></button>").join("") || '<p class="muted">Prüfe die Schreibweise oder suche nach Sorte, Standort oder Notiz.</p>', "wide") : "")
    + routineCard()
    + (plantsOf().length ? '<div class="card hero-card"><div class="row"><div><div class="muted">Gartenzustand</div><div class="hero-val">' + v.totalScore + '<span style="font-size:18px">/100</span></div><b>' + esc(v.statusHeadline) + '</b></div><div class="score-ring" style="--p:' + v.totalScore + '"><span>' + v.totalScore + '</span></div></div><div class="kpi-grid-4">' + kpi("Gießen", v.wateringScore + "/35") + kpi("Pflege", v.careScore + "/25") + kpi("Beete", v.bedAndSeedScore + "/20") + kpi("Saison", v.seasonActivityScore + "/20") + "</div></div>" : "")
    + (fert.length ? card("Düngen", fert.map((p) => '<div class="list-item"><div><b>' + esc(p.name) + '</b><div class="small">' + (p.lastFertilizedAt ? "Zuletzt " + fdate(p.lastFertilizedAt) : "Noch nicht gedüngt") + "</div></div>" + btn("care1:" + p.id + ":DUENGEN", "Gedüngt", "btn-sm") + "</div>").join("")) : "")
    + (seedsOf().length ? card("Jetzt aussäen", sow.length ? sow.map((s) => '<div class="list-item"><div><b>' + esc(s.seed.cropName) + "</b> " + esc(s.seed.variety) + '<div class="small">' + esc(s.place) + (s.expired ? " · abgelaufen, Keimprobe machen" : "") + "</div></div>" + btn("sow:" + s.seed.id, "Ausgesät", "btn-sm") + "</div>").join("") : '<p class="muted">Von deinem Saatgut passt im ' + esc(month.monthName) + " nichts zur Aussaat.</p>") : "")
    + card(month.monthName + ": " + month.seasonTitle, '<ul class="plain">' + month.focusTasks.map((x) => "<li>" + esc(x) + "</li>").join("") + '</ul><div class="note"><b>' + esc(eis.headline) + "</b><br>" + esc(eis.detail) + "</div>")
    + card("Checkliste", select("checksel", "Jahreszeit", groups, checkGroup) + '<div class="bar-track"><div class="bar-fill" style="width:' + (items.length ? 100 * items.filter((c) => c.isDone).length / items.length : 0) + '%"></div></div>' + items.map((c) => '<label class="switch-row"><span' + (c.isDone ? ' class="muted"' : "") + ">" + esc(c.title) + '</span><input type="checkbox" data-check="' + c.id + '"' + (c.isDone ? " checked" : "") + " /></label>").join("") + (items.some((c) => c.isDone) ? btn("checkReset", "Haken zurücksetzen", "btn-sm") : ""))
    + '<div class="card"><div class="kpi-grid" style="margin:0">' + kpi("Pflanzen", plantsOf().length) + kpi("Beete", bedsOf().length) + kpi("Saatgut", seedsOf().length) + kpi("Ernte " + t.y, weight(grams)) + "</div></div>";
}

// ---------- Pflanzen ----------
function renderPlants() {
  const all = plantsOf(), q = plantQuery.toLowerCase(), used = Object.keys(LOCATIONS).filter((l) => all.some((p) => p.location === l));
  if (!["ALL", "DUE"].includes(plantFilter) && !used.includes(plantFilter)) plantFilter = "ALL";
  const list = all.map(evalPlant).filter((ev) => { const p = ev.plant; return (!q || (p.name + " " + p.variety + " " + locationLabel(p.location) + " " + p.notes).toLowerCase().includes(q)) && (plantFilter === "ALL" || (plantFilter === "DUE" ? ev.daysUntilDue <= 0 : p.location === plantFilter)); }).sort((a, b) => a.daysUntilDue - b.daysUntilDue || a.plant.name.localeCompare(b.plant.name));
  return '<div class="row-wrap wide" style="margin-bottom:12px">' + btn("templates", icon("plus") + "Aus Vorlage", "btn-primary") + btn("plant", "Eigene Pflanze") + "</div>"
    + (all.length ? '<div class="search wide">' + icon("search") + '<input id="psearch" type="search" placeholder="Pflanze, Sorte oder Standort" value="' + esc(plantQuery) + '" aria-label="Pflanzen suchen" /></div><div class="chip-row">' + chip("filter:ALL", "Alle " + all.length, plantFilter === "ALL") + chip("filter:DUE", "Fällig", plantFilter === "DUE") + used.map((l) => chip("filter:" + l, esc(LOCATIONS[l]), plantFilter === l)).join("") + "</div>" : "")
    + (list.length ? list.map(plantCard).join("") : card("", empty(all.length ? "Keine Pflanze passt zu Suche und Filter." : "Noch keine Pflanzen. 42 Vorlagen bringen Gießabstand, Standort und Pflegetipp gleich mit.")));
}
function plantCard(ev) {
  const p = ev.plant, pct = ev.effectiveIntervalDays && p.status !== "ABGEERNTET" ? Math.max(4, Math.min(100, 100 * ev.daysUntilDue / ev.effectiveIntervalDays)) : 0;
  return '<div class="card"><div class="row"><button class="hit" data-act="show:' + p.id + '"><b class="big">' + esc(p.name) + (p.quantity > 1 ? " × " + p.quantity : "") + '</b><div class="small">' + esc([p.variety, locationLabel(p.location), STATUS[p.status]].filter(Boolean).join(" · ")) + "</div></button>" + badge(ev.daysUntilDue < 0 ? overdue(ev).replace("Seit ", "").replace(" überfällig", " drüber") : ev.statusLabel, ev.daysUntilDue < 0 ? "bad" : ev.daysUntilDue <= 1 && p.status !== "ABGEERNTET" ? "warn" : "good") + "</div>"
    + '<div class="bar-track water"><div class="bar-fill" style="width:' + pct + '%"></div></div><div class="row"><div class="row-wrap">' + btn("water:" + p.id, DROP + "Gießen", "btn-sm btn-primary") + btn("care:" + p.id, "Pflege", "btn-sm") + '</div><div class="row-wrap">' + iconBtn("plant:" + p.id, "edit", p.name + " bearbeiten") + iconBtn("del:plants:" + p.id, "trash", p.name + " löschen", "btn-danger") + "</div></div></div>";
}
function plantForm(p) {
  const x = p || { waterIntervalDays: 3, winterWaterIntervalDays: 7, fertilizeIntervalDays: 14, quantity: 1, location: "HOCHBEET", category: "GEMUESE", status: "AKTIV", plantedAt: Date.now(), expectedHarvestDays: 75, minTempCelsius: 5 };
  form(p ? "Pflanze bearbeiten" : "Neue Pflanze", field("pn", "Name", x.name) + field("pv", "Sorte (freiwillig)", x.variety)
    + '<div class="field-grid">' + select("pl", "Standort", LOCATIONS, x.location) + select("pc", "Kategorie", CATEGORIES, x.category) + select("ps", "Zustand", STATUS, x.status) + field("pq", "Anzahl", x.quantity, "number") + field("pw", "Gießen alle … Tage", x.waterIntervalDays, "number") + field("pwi", "Im Winter alle … Tage", x.winterWaterIntervalDays, "number") + field("pf", "Düngen alle … Tage", x.fertilizeIntervalDays, "number") + field("ph", "Tage bis zur Ernte", x.expectedHarvestDays, "number") + field("pm", "Verträgt bis °C", x.minTempCelsius, "number") + field("pd", "Gepflanzt am", iso(x.plantedAt), "date") + "</div>"
    + field("pno", "Notizen", x.notes, "textarea"), () => {
    if (!val("pn")) return need("Gib der Pflanze einen Namen.");
    const int = (id, def, min, max) => Math.round(Math.min(max, Math.max(min, num(val(id), def))));
    const o = { name: val("pn"), variety: val("pv"), location: val("pl"), category: val("pc"), status: val("ps"), quantity: int("pq", 1, 1, 9999), waterIntervalDays: int("pw", x.waterIntervalDays, 1, 90), winterWaterIntervalDays: int("pwi", x.winterWaterIntervalDays, 1, 180), fertilizeIntervalDays: int("pf", x.fertilizeIntervalDays, 1, 365), expectedHarvestDays: int("ph", x.expectedHarvestDays, 0, 2000), minTempCelsius: int("pm", x.minTempCelsius, -40, 30), plantedAt: iso(x.plantedAt) === val("pd") ? x.plantedAt : fromIso(val("pd"), x.plantedAt), notes: val("pno") };
    if (p) Object.assign(p, o); else { const f = CompanionPlantingEngine.profiles.find((c) => c.name.toLowerCase() === o.name.toLowerCase()); addPlant({ ...(f ? { plantFamily: f.plantFamily, feederClass: f.feederClass } : {}), ...o }); }
    changed(p ? "Gespeichert." : o.name + " angelegt.", !p);
  });
}
function plantDetail(p) {
  const ev = evalPlant(p), logs = logsOf().filter((l) => l.plantId === p.id).sort((a, b) => b.performedAt - a.performedAt), t = p.templateKey ? GardenTemplates.findTemplate(p.templateKey) : null, last = (k) => (p[k] ? fdate(p[k]) : "noch nie");
  openModal("<h3>" + esc(p.name) + "</h3>" + '<p class="muted">' + esc([p.variety, p.botanicalName, CATEGORIES[p.category], locationLabel(p.location)].filter(Boolean).join(" · ")) + '</p><div class="kpi-grid">' + kpi("Nächstes Gießen", ev.statusLabel) + kpi("Zuletzt gegossen", last("lastWateredAt")) + kpi("Zuletzt gedüngt", last("lastFertilizedAt")) + kpi("Gepflanzt", fdate(p.plantedAt)) + "</div>" + (p.notes ? '<div class="note">' + esc(p.notes) + "</div>" : "")
    + (t ? line("Aussaat drinnen", monthNames(t.indoorSowMonths)) + line("Aussaat draußen", monthNames(t.outdoorSowMonths)) + line("Auspflanzen", monthNames(t.plantOutMonths)) + line("Ernte", monthNames(t.harvestMonths)) : "")
    + "<h3>Verlauf</h3>" + (logs.length ? logs.slice(0, 30).map((l) => '<div class="list-item"><div><b>' + esc(CARE[l.careType] || l.careType) + '</b><div class="small">' + fdate(l.performedAt) + (l.amountNote ? " · " + esc(l.amountNote) : "") + "</div></div>" + iconBtn("del:careLogs:" + l.id, "trash", "Eintrag löschen", "btn-danger") + "</div>").join("") : '<p class="muted">Noch keine Pflege eingetragen.</p>') + '<div class="row" style="margin-top:12px">' + btn("close", "Schließen") + btn("harvest:" + p.id, "Ernte eintragen", "btn-primary") + "</div>");
}
function templatePicker() {
  const draw = (q) => plantTemplates.filter((t) => (t.name + " " + t.botanicalName + " " + CATEGORIES[t.category]).toLowerCase().includes(q.toLowerCase())).map((t) => '<button class="list-item hit" data-act="tpl:' + t.key + '"><div><b>' + esc(t.name) + '</b><div class="small">' + esc(CATEGORIES[t.category] + " · alle " + t.waterIntervalDays + " Tage gießen") + "</div></div>" + icon("plus") + "</button>").join("") || '<p class="muted">Keine Vorlage gefunden. Lege die Pflanze als eigene Pflanze an.</p>';
  openModal("<h3>Vorlage wählen</h3>" + field("tq", "Suchen", "", "search") + '<div id="tlist">' + draw("") + "</div>" + btn("close", "Schließen", "btn-block"));
  document.getElementById("tq").oninput = (e) => { document.getElementById("tlist").innerHTML = draw(e.target.value.trim()); };
}

// ---------- Beete ----------
function renderBeds() {
  return subTabs("beds", ["Beetplan", "Aussaat", "Saatgut", "Fertige Pläne"]) + [bedPlan, sowCalendar, seedBox, blueprints][sub.beds]();
}
function bedPlan() {
  const beds = bedsOf();
  if (!beds.some((b) => b.id === selectedBedId)) selectedBedId = beds[0]?.id ?? null;
  const bed = beds.find((b) => b.id === selectedBedId);
  if (!bed) return card("Dein erstes Beet", empty("Lege ein Beet mit Raster an und setze Kulturen in die Felder. Gute und schlechte Nachbarn siehst du sofort.", btn("bed", icon("plus") + "Beet anlegen", "btn-primary") + " " + btn("goSub:beds:3", "Fertige Pläne")));
  const cells = cellsOf(bed.id), a = CompanionPlantingEngine.analyzeBedGrid(bed.rows, bed.cols, cells, bed.currentFeederYear), bad = new Set(), good = new Set();
  for (const x of cells) for (const y of cells) if (Math.abs(x.rowIndex - y.rowIndex) + Math.abs(x.colIndex - y.colIndex) === 1) { const r = CompanionPlantingEngine.checkRelation(x.cropKey, y.cropKey)[0]; if (r === "BAD") bad.add(x.id); else if (r === "GOOD") good.add(x.id); }
  return (beds.length > 1 ? '<div class="chip-row">' + beds.map((b) => chip("pickBed:" + b.id, esc(b.name), b.id === bed.id)).join("") + "</div>" : "")
    + '<div class="card"><div class="row"><div><b class="big">' + esc(bed.name) + '</b><div class="small">' + esc(BEDS[bed.bedType] || bed.bedType) + " · " + bed.lengthCm + " × " + bed.widthCm + " cm · pH " + fmt(bed.soilPh) + '</div></div><div class="row-wrap">' + iconBtn("bed:" + bed.id, "edit", "Beet bearbeiten") + iconBtn("del:beds:" + bed.id, "trash", "Beet löschen", "btn-danger") + '</div></div><div class="bedgrid" style="grid-template-columns:repeat(' + bed.cols + ',minmax(0,1fr))">'
    + Array.from({ length: bed.rows * bed.cols }, (_, i) => { const r = Math.floor(i / bed.cols), c = i % bed.cols, x = cells.find((k) => k.rowIndex === r && k.colIndex === c); return '<button class="cell' + (x ? " set" + (bad.has(x.id) ? " bad" : good.has(x.id) ? " good" : "") : "") + '" data-act="cell:' + r + ":" + c + '" aria-label="Reihe ' + (r + 1) + ", Feld " + (c + 1) + ": " + esc(x ? x.cropName : "leer") + '">' + (x ? esc(x.cropName) : icon("plus")) + "</button>"; }).join("")
    + '</div><p class="small">Tippe auf ein Feld, um es zu bepflanzen. Grün: gute Nachbarn. Rot: ungünstige Nachbarn.</p></div>'
    + (cells.length ? card("Nachbarschaft", '<div class="row"><span>Verträglichkeit</span><b>' + a.harmonyScore + '/100</b></div><div class="bar-track"><div class="bar-fill" style="width:' + a.harmonyScore + '%"></div></div>' + (a.findings.map((f) => '<div class="list-item"><div>' + esc(f.reason) + "</div>" + badge(f.relation === "GOOD" ? "Gut" : f.relation === "BAD" ? "Ungünstig" : "Gleiche Familie", f.relation === "GOOD" ? "good" : f.relation === "BAD" ? "bad" : "warn") + "</div>").join("") || '<p class="muted">Keine Besonderheiten zwischen den Nachbarn.</p>')) : "")
    + card("Fruchtfolge", '<p>' + esc(a.nextYearRotationTip) + "</p>" + btn("rotate:" + bed.id, "Neues Gartenjahr beginnen")) + '<div class="wide">' + btn("bed", icon("plus") + "Weiteres Beet", "btn-block") + "</div>";
}
function sowCalendar() {
  const group = (title, key) => { const l = plantTemplates.filter((t) => t[key].includes(sowMonth)); return card(title, l.length ? '<div class="row-wrap">' + l.map((t) => '<button class="chip" data-act="info:' + t.key + '">' + esc(t.name) + "</button>").join("") + "</div>" : '<p class="muted">In diesem Monat nichts.</p>'); };
  return '<div class="chip-row">' + MONTHS.map((m, i) => chip("month:" + (i + 1), m, sowMonth === i + 1)).join("") + "</div>" + group("Voranzucht im Haus", "indoorSowMonths") + group("Direkt ins Freiland säen", "outdoorSowMonths") + group("Auspflanzen", "plantOutMonths") + group("Ernten", "harvestMonths");
}
function seedBox() {
  const y = todayLocal().y;
  return '<div class="row-wrap wide" style="margin-bottom:12px">' + btn("seed", icon("plus") + "Saatgut", "btn-primary") + btn("goSub:more:5", icon("camera") + "Tütchen scannen") + "</div>"
    + card("Dein Saatgut", seedsOf().length ? [...seedsOf()].sort((a, b) => a.bestBeforeYear - b.bestBeforeYear).map((s) => '<div class="list-item"><div><b>' + esc(s.cropName) + "</b> " + esc(s.variety) + " " + badge(s.bestBeforeYear < y ? "Abgelaufen " + s.bestBeforeYear : "Bis " + s.bestBeforeYear, s.bestBeforeYear < y ? "bad" : s.bestBeforeYear === y ? "warn" : "good") + '<div class="small">' + esc([s.brand, s.packetCount + (s.packetCount === 1 ? " Tütchen" : " Tütchen, davon noch"), s.remainingPercent + " % voll"].filter(Boolean).join(" · ").replace("davon noch · ", "noch ")) + '</div></div><div class="row-wrap">' + iconBtn("seed:" + s.id, "edit", "Bearbeiten") + iconBtn("del:seeds:" + s.id, "trash", "Löschen", "btn-danger") + "</div></div>").join("") : empty("Noch kein Saatgut. Trage deine Tütchen ein, dann schlägt dir die App jeden Monat vor, was du aussäen kannst."))
    + card("Wie lange hält Saatgut?", GardenKnowledgeLibrary.seedLongevityGuide.map((s) => lib(s.cropName, s.typicalYears, "<p>" + esc(s.storageHint) + "</p>")).join(""));
}
const blueprints = () => card("Fertige Beetpläne", '<p class="muted">Ein Tipp legt das Beet mit allen Kulturen an.</p>' + GardenPreservationAndSeasonalEngine.bedBlueprints.map((b) => '<div class="list-item"><div><b>' + esc(b.name) + '</b><div class="small">' + esc(b.subtitle) + "</div></div>" + btn("bp:" + b.id, "Anlegen", "btn-sm") + "</div>").join(""));
function bedForm(b) {
  const x = b || { name: "", bedType: "HOCHBEET", lengthCm: 200, widthCm: 100, rows: 3, cols: 4, currentFeederYear: 1, soilPh: 6.5, notes: "" };
  form(b ? "Beet bearbeiten" : "Neues Beet", field("bn", "Name", x.name, "text", 'placeholder="z. B. Hochbeet Süd"') + select("bt", "Art", BEDS, x.bedType) + '<div class="field-grid">' + field("bl", "Länge (cm)", x.lengthCm, "number") + field("bw", "Breite (cm)", x.widthCm, "number") + select("br", "Reihen", { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 }, x.rows) + select("bc", "Felder je Reihe", { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 }, x.cols) + "</div>" + select("by", "Fruchtfolge", FEEDER, x.currentFeederYear) + field("bp", "Boden-pH", fmt(x.soilPh), "number") + field("bno", "Notizen", x.notes, "textarea"), () => {
    const rows = Number(val("br")), cols = Number(val("bc")), o = { name: val("bn") || BEDS[val("bt")], bedType: val("bt"), lengthCm: Math.round(Math.max(20, num(val("bl"), x.lengthCm))), widthCm: Math.round(Math.max(20, num(val("bw"), x.widthCm))), rows, cols, currentFeederYear: Number(val("by")), soilPh: Math.min(14, Math.max(0, num(val("bp"), x.soilPh))), notes: val("bno") };
    if (b) { Object.assign(b, o); state.bedCells = state.bedCells.filter((c) => c.bedId !== b.id || (c.rowIndex < rows && c.colIndex < cols)); } else addBed(o);
    changed(b ? "Beet gespeichert." : "Beet angelegt.", true);
  });
}
function seedForm(s) {
  const y = todayLocal().y, x = s || { packetCount: 1, remainingPercent: 100, purchaseYear: y, bestBeforeYear: y + 3 };
  form(s ? "Saatgut bearbeiten" : "Neues Saatgut", field("sc", "Kultur", x.cropName, "text", 'list="crops" placeholder="z. B. Tomate"') + '<datalist id="crops">' + plantTemplates.map((t) => '<option value="' + esc(t.name) + '">').join("") + "</datalist>" + field("sv", "Sorte", x.variety) + field("sb", "Hersteller", x.brand) + '<div class="field-grid">' + field("sp", "Tütchen", x.packetCount, "number") + field("sr", "Noch voll (%)", x.remainingPercent, "number") + field("sk", "Gekauft (Jahr)", x.purchaseYear, "number") + field("sy", "Haltbar bis (Jahr)", x.bestBeforeYear, "number") + "</div>" + '<p class="small">Aussaat als Monatszahlen, z. B. 3,4,5. Bei bekannten Kulturen kannst du die Felder leer lassen.</p><div class="field-grid">' + field("si", "Voranzucht", x.indoorSowMonths, "text", 'inputmode="numeric"') + field("so", "Freiland", x.outdoorSowMonths, "text") + "</div>" + field("sno", "Notizen", x.notes, "textarea"), () => {
    if (!val("sc")) return need("Welche Kultur ist es?");
    const int = (id, def, min, max) => Math.round(Math.min(max, Math.max(min, num(val(id), def)))), mon = (id) => [...new Set(val(id).split(/[^0-9]+/).map(Number).filter((m) => m >= 1 && m <= 12))].sort((a, b) => a - b).join(",");
    const o = { cropName: val("sc"), variety: val("sv"), brand: val("sb"), packetCount: int("sp", 1, 1, 999), remainingPercent: int("sr", 100, 0, 100), purchaseYear: int("sk", y, 1990, 2100), bestBeforeYear: int("sy", y + 3, 1990, 2100), notes: val("sno") }, i = mon("si"), a = mon("so");
    if (s) Object.assign(s, o, { indoorSowMonths: i, outdoorSowMonths: a }); else addSeed({ ...o, ...(i || a ? { indoorSowMonths: i, outdoorSowMonths: a } : {}) });
    changed("Saatgut gespeichert.", !s);
  });
}

// ---------- Ernte ----------
function renderHarvest() { return subTabs("harvest", ["Erntebuch", "Tagebuch", "Auswertung"]) + [harvestBook, diary, stats][sub.harvest](); }
function harvestBook() {
  const an = summary(), list = [...harvestsOf()].sort((a, b) => b.harvestedAt - a.harvestedAt), top = Math.max(...an.topCrops.map((c) => c.totalGrams), 1);
  return '<div class="card hero-card"><div class="muted">Gesamternte</div><div class="hero-val">' + weight(an.totalHarvestGrams) + "</div><div>" + an.totalHarvestPieces + " Stück · " + (list.length === 1 ? "1 Ernte" : list.length + " Ernten") + '</div><div style="margin-top:12px">' + btn("harvest", icon("plus") + "Ernte eintragen") + "</div></div>"
    + (an.topCrops.length ? card("Ergiebigste Kulturen", an.topCrops.map((c) => '<div class="row"><span>' + esc(c.cropName) + "</span><b>" + (c.totalGrams ? weight(c.totalGrams) : c.totalPieces + " Stück") + '</b></div><div class="bar-track"><div class="bar-fill" style="width:' + 100 * c.totalGrams / top + '%"></div></div>').join("")) : "")
    + card("Einträge", list.length ? list.map((h) => '<div class="list-item"><div><b>' + esc(h.cropName) + '</b><div class="small">' + esc([fdate(h.harvestedAt), h.weightGrams ? weight(h.weightGrams) : "", h.pieceCount ? h.pieceCount + " Stück" : "", "★".repeat(h.qualityRating), h.notes].filter(Boolean).join(" · ")) + '</div></div><div class="row-wrap">' + iconBtn("editHarvest:" + h.id, "edit", "Bearbeiten") + iconBtn("del:harvests:" + h.id, "trash", "Löschen", "btn-danger") + "</div></div>").join("") : empty("Trage deine erste Ernte ein und sieh, was dein Garten übers Jahr bringt."));
}
function harvestForm(h, plant) {
  const x = h || { cropName: plant?.name || "", weightGrams: "", pieceCount: "", qualityRating: 5, harvestedAt: Date.now(), notes: "" };
  form(h ? "Ernte bearbeiten" : "Ernte eintragen", field("hc", "Kultur", x.cropName, "text", 'list="mine"') + '<datalist id="mine">' + [...new Set(plantsOf().map((p) => p.name))].map((n) => '<option value="' + esc(n) + '">').join("") + '</datalist><div class="field-grid">' + field("hg", "Gewicht (g)", x.weightGrams, "number") + field("hp", "Stück", x.pieceCount, "number") + select("hq", "Geschmack", { 5: "★★★★★", 4: "★★★★", 3: "★★★", 2: "★★", 1: "★" }, x.qualityRating) + field("hd", "Geerntet am", iso(x.harvestedAt), "date") + "</div>" + field("hn", "Notiz", x.notes), () => {
    const g = Math.round(Math.max(0, num(val("hg")))), n = Math.round(Math.max(0, num(val("hp"))));
    if (!val("hc")) return need("Was hast du geerntet?");
    if (!g && !n) return need("Trage Gewicht oder Stückzahl ein.");
    const o = { cropName: val("hc"), weightGrams: g, pieceCount: n, qualityRating: Number(val("hq")), harvestedAt: iso(x.harvestedAt) === val("hd") ? x.harvestedAt : fromIso(val("hd"), x.harvestedAt), notes: val("hn") };
    if (h) Object.assign(h, o); else { const p = plant || plantsOf().find((q) => q.name === o.cropName); addHarvest({ ...o, plantId: p?.id ?? null, category: p?.category || "GEMUESE" }); }
    changed(h ? "Gespeichert." : "Ernte eingetragen.", !h);
  });
}
function diary() {
  const list = [...journalOf()].sort((a, b) => b.recordedAt - a.recordedAt);
  return '<div class="wide" style="margin-bottom:12px">' + btn("journal", icon("plus") + "Eintrag", "btn-primary") + "</div>" + (list.length ? list.map((j) => '<div class="card"><div class="row"><b class="big">' + esc(j.title) + "</b>" + badge(ENTRY[j.entryType] || j.entryType) + '</div><div class="small">' + fdate(j.recordedAt) + (j.soilPhMeasured != null ? " · pH " + fmt(j.soilPhMeasured) : "") + (j.temperatureC != null ? " · " + fmt(j.temperatureC) + " °C" : "") + "</div>" + (j.content ? '<p style="white-space:pre-wrap">' + esc(j.content) + "</p>" : "") + '<div class="row-wrap">' + iconBtn("journal:" + j.id, "edit", "Bearbeiten") + iconBtn("del:journal:" + j.id, "trash", "Löschen", "btn-danger") + "</div></div>").join("") : card("", empty("Halte Blühbeginn, Frostnächte und Bodenmessungen fest. Nächstes Jahr weißt du dann, wann es losging.")));
}
function journalForm(j) {
  const x = j || { title: "", content: "", entryType: "BEOBACHTUNG", recordedAt: Date.now() }, n = (v) => (v == null ? "" : fmt(v));
  form(j ? "Eintrag bearbeiten" : "Neuer Eintrag", field("jt", "Titel", x.title) + select("je", "Art", ENTRY, x.entryType) + field("jc", "Beobachtung", x.content, "textarea") + '<div class="field-grid">' + field("jd", "Datum", iso(x.recordedAt), "date") + field("jp", "Boden-pH", n(x.soilPhMeasured), "number") + field("jg", "Temperatur (°C)", n(x.temperatureC), "text") + "</div>", () => {
    if (!val("jt") && !val("jc")) return need("Schreib einen Titel oder eine Beobachtung.");
    const o = { title: val("jt") || ENTRY[val("je")], content: val("jc"), entryType: val("je"), recordedAt: iso(x.recordedAt) === val("jd") ? x.recordedAt : fromIso(val("jd"), x.recordedAt), soilPhMeasured: num(val("jp"), null), temperatureC: num(val("jg"), null) };
    if (j) Object.assign(j, o); else addJournal(o);
    changed("Eintrag gespeichert.", !j);
  });
}
function stats() {
  const an = summary(), streak = careStreak(logsOf()), top = Math.max(...an.wateringForecast7Days.map((d) => d.dueCount), 1), year = todayLocal().y, by = MONTHS.map((_, i) => harvestsOf().filter((h) => { const d = localDateFromEpoch(h.harvestedAt); return d.y === year && d.m === i + 1; }).reduce((a, h) => a + h.weightGrams, 0)), hi = Math.max(...by, 1);
  const bars = (list) => '<div class="bars">' + list.map(([l, n, pct, t]) => '<div><span>' + t + '</span><i class="' + (n ? "on" : "") + '" style="height:' + (n ? 10 + 90 * pct : 4) + 'px"></i><small>' + esc(l) + "</small></div>").join("") + "</div>", ms = an.milestones.map((m) => (m.id === "m8" ? { ...m, achieved: m.achieved || streak >= 3, progressText: Math.min(streak, 3) + "/3 T." } : m));
  return card("Gießen in den nächsten 7 Tagen", bars(an.wateringForecast7Days.map((d) => [d.label, d.dueCount, d.dueCount / top, d.dueCount || ""])))
    + card("Ernte " + year, bars(by.map((g, i) => [MONTHS[i][0], g, g / hi, g >= 1000 ? fmt(g / 1000) : ""])) + '<div class="small">Beschriftung in Kilogramm</div>')
    + card("Pflege", '<div class="kpi-grid" style="margin:0">' + kpi("Serie", streak + (streak === 1 ? " Tag" : " Tage")) + kpi("Letzte 30 Tage", an.careActionsLast30Days + " Einträge") + kpi("Saatgut frisch", an.seedRadar.freshCount) + kpi("Saatgut abgelaufen", an.seedRadar.expiredCount) + "</div>")
    + card("Meilensteine (" + ms.filter((m) => m.achieved).length + " von " + ms.length + ")", ms.map((m) => '<div class="list-item"><div><b>' + esc(m.title) + '</b><div class="small">' + esc(m.description) + "</div></div>" + badge(m.achieved ? "Geschafft" : m.progressText, m.achieved ? "good" : "info") + "</div>").join(""));
}

// ---------- Mehr ----------
function renderMore() { return subTabs("more", ["Rechner", "Pflanzendoktor", "Frost", "Urlaub", "Wissen", "Scannen", "Daten", "Einstellungen", "Papierkorb"]) + [calculators, doctor, frost, vacation, knowledge, scan, data, settings, trash][sub.more](); }
const cf = (k, label) => '<label class="fld">' + esc(label) + '<input data-calc="' + k + '" inputmode="decimal" value="' + fmt(calc[k], 2).replace(/\./g, "") + '" /></label>';
const res = (label, v) => '<div class="row res"><span>' + esc(label) + "</span><b>" + esc(v) + "</b></div>";
function calculators() {
  const g = (x) => '<div class="field-grid">' + x + "</div>", L = (n) => fmt(n, 0) + " l";
  const parts = [() => { const v = GardenCalculators.calculateRaisedBedVolume(calc.l, calc.w, calc.h); return card("Erde fürs Hochbeet", g(cf("l", "Länge (cm)") + cf("w", "Breite (cm)") + cf("h", "Höhe (cm)")) + res("Gesamt", L(v.totalLiters)) + res("Säcke zu 40 l", v.bags40L) + res("oder Säcke zu 70 l", v.bags70L) + '<h3 style="margin-top:14px">Schichten von unten</h3>' + res("Äste und Strauchschnitt", L(v.layerBranchesLiters)) + res("Laub und Häcksel", L(v.layerLeavesSodLiters)) + res("Kompost", L(v.layerCompostLiters)) + res("Pflanzerde", L(v.layerTopSoilLiters))); },
    () => { const v = GardenCalculators.calculateIrrigationNeed(calc.area, calc.weather, calc.mulched, calc.rain); return card("Gießwasser und Regentonne", g(cf("area", "Beetfläche (m²)") + cf("rain", "In der Tonne (l)")) + '<label class="fld">Wetter<select data-calc="weather">' + [[0.6, "Kühl oder regnerisch"], [1, "Normal"], [1.5, "Heiß"], [2, "Hitzewelle"]].map(([v2, l]) => '<option value="' + v2 + '"' + (calc.weather === v2 ? " selected" : "") + ">" + l + "</option>").join("") + '</select></label><label class="switch-row"><span>Beet ist gemulcht</span><input type="checkbox" data-calc="mulched"' + (calc.mulched ? " checked" : "") + " /></label>" + res("Bedarf pro Tag", fmt(v.dailyLiters) + " l") + res("Bedarf pro Woche", fmt(v.weeklyLiters) + " l") + res("Gießkannen zu 10 l am Tag", fmt(v.wateringCans10LPerDay)) + res("Tonne reicht für", fmt(v.rainwaterAutonomyDays) + " Tage")); },
    () => { const v = GardenCalculators.calculateSeedSpacing(calc.sl, calc.sw, calc.row, calc.plant); return card("Pflanzabstand", g(cf("sl", "Beetlänge (cm)") + cf("sw", "Beetbreite (cm)") + cf("row", "Reihenabstand (cm)") + cf("plant", "In der Reihe (cm)")) + res("Reihen", v.rowCount) + res("Pflanzen je Reihe", v.plantsPerRow) + res("Pflanzen gesamt", v.totalPlants) + res("Samen mit Reserve", v.recommendedSeedsWithReserve)); },
    () => { const v = GardenCalculators.calculateFertilizerDose(calc.can, calc.ml, calc.cans, calc.ph, calc.target); return card("Dünger und Kalk", g(cf("can", "Gießkanne (l)") + cf("ml", "Dünger (ml je l)") + cf("cans", "Anzahl Kannen") + cf("ph", "pH gemessen") + cf("target", "pH gewünscht")) + res("Je Gießkanne", fmt(v.mlPerCan) + " ml") + res("Insgesamt", fmt(v.totalMlForCans) + " ml") + '<div class="note">' + esc(v.note) + "</div>"); },
    () => { const v = GardenCalculators.calculateCompostAndMulch(calc.green, calc.brown, calc.mulchArea, calc.mulchDepth); return card("Kompost", g(cf("green", "Grünes (Eimer)") + cf("brown", "Braunes (Eimer)")) + res("C:N-Verhältnis", fmt(v.estimatedCnRatio) + " : 1") + '<div class="note"><b>' + esc(v.statusLabel) + "</b><br>" + esc(v.recommendation) + "</div>") + card("Mulch", g(cf("mulchArea", "Fläche (m²)") + cf("mulchDepth", "Schichtdicke (cm)")) + res("Benötigt", L(v.mulchLitersNeeded))); }];
  return '<div class="row-wrap wide" style="margin-bottom:12px">' + ["Hochbeet", "Wasser", "Abstand", "Dünger", "Kompost"].map((l, i) => chip("calcTab:" + i, l, calcTab === i)).join("") + "</div>" + parts[calcTab]();
}
function doctor() {
  const d = GardenPlantDoctorEngine.diagnose(doctorSel, doctorCrop), s = GardenPlantDoctorEngine.evaluateSoilFingerTest(soil.grit, soil.roll, soil.stick, soil.humus);
  return card("Was fehlt deiner Pflanze?", field("doccrop", "Kultur (freiwillig)", doctorCrop) + '<p class="muted">Wähle alles, was du siehst:</p><div class="row-wrap">' + Object.values(PlantSymptom).map((x) => chip("sym:" + x.id, esc(x.label), doctorSel.has(x.id))).join("") + "</div>" + (doctorSel.size ? "<p>" + btn("symReset", "Auswahl löschen", "btn-sm") + "</p>" : ""))
    + (doctorSel.size ? card("Mögliche Ursachen", (d.map((x) => lib(x.guide.name, x.confidencePercent + " % Übereinstimmung", line("Passt zu", x.matchedSymptoms.join(", ")) + line("Hilft sofort", x.guide.organicAction) + line("Beugt vor", x.guide.prevention) + line("Betrifft oft", x.guide.affectedCrops))).join("") || '<p class="muted">Dazu passt nichts eindeutig.</p>') + '<p class="small">Orientierung anhand der Merkmale, keine sichere Diagnose.</p>') : "")
    + card("Fingerprobe: Welcher Boden ist das?", [["grit", "Knirscht zwischen den Fingern"], ["roll", "Lässt sich zu einer Wurst rollen"], ["stick", "Klebt stark"], ["humus", "Dunkel und krümelig"]].map(([k, l]) => '<label class="switch-row"><span>' + l + '</span><input type="checkbox" data-soil="' + k + '"' + (soil[k] ? " checked" : "") + " /></label>").join("") + (Object.values(soil).some(Boolean) ? '<div class="note"><b>' + esc(s.soilTypeName) + "</b><br>" + esc(s.waterRetention) + '</div><ul class="plain">' + s.improvementTips.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul>" + line("Geeignet für", s.idealCrops) : ""));
}
function frost() {
  const f = GardenFrostAndWeatherRuleEngine.assessFrostRisk(plantsOf(), frostTemp), cd = GardenFrostAndWeatherRuleEngine.buildHarvestCountdowns(plantsOf()), list = (l) => l.map((a) => '<div class="list-item"><div><b>' + esc(a.plant.name) + '</b><div class="small">' + esc(locationLabel(a.plant.location) + " · " + a.actionHint) + "</div></div></div>").join("");
  return card("Wie kalt wird die Nacht?", '<div class="row"><span>Erwartet</span><b class="big" id="frostval">' + frostTemp + ' °C</b></div><input type="range" id="frosttemp" min="-15" max="15" value="' + frostTemp + '" aria-label="Erwartete Nachttemperatur" /><p class="small">Trage die Temperatur aus deinem Wetterbericht ein. Die App ruft keine Wetterdaten ab.</p>' + (plantsOf().length ? '<div class="note"><b>' + esc(plural(f.overallHeadline)) + "</b></div>" : '<p class="muted">Noch keine Pflanzen angelegt.</p>'))
    + (f.criticalPlants.length ? card("Sofort schützen", list(f.criticalPlants)) : "") + (f.warningPlants.length ? card("Vlies bereithalten", list(f.warningPlants)) : "")
    + (cd.length ? card("Bis zur Ernte", cd.map((c) => '<div class="row"><span>' + esc(c.plant.name) + "</span><b>" + (c.isReady ? "Erntereif" : c.daysRemaining + " Tage") + '</b></div><div class="bar-track"><div class="bar-fill" style="width:' + c.progressPercent + '%"></div></div><div class="small" style="margin-bottom:8px">Voraussichtlich ' + esc(c.estimatedDateLabel) + "</div>").join("")) : "");
}
const vacPlan = () => GardenPreservationAndSeasonalEngine.generateVacationPlan(plantsOf(), vacationDays, undefined, vacationHot);
function vacation() {
  const p = vacPlan(), days = p.dailySchedule.filter((d) => d.plantsToWater.length);
  return card("Gießplan für die Vertretung", field("vacdays", "Wie viele Tage bist du weg?", vacationDays, "number") + '<label class="switch-row"><span>Heißes Wetter<br><span class="small">Kürzere Abstände</span></span><input type="checkbox" id="vachot"' + (vacationHot ? " checked" : "") + " /></label>" + (plantsOf().length ? res("Wasser insgesamt", "ca. " + fmt(p.totalEstimatedLiters, 0) + " l") + '<div style="margin-top:12px">' + btn("shareVac", icon("share") + "Plan teilen", "btn-primary btn-block") + "</div>" : '<p class="muted">Lege zuerst Pflanzen an.</p>'))
    + (days.length ? card("Tag für Tag", days.map((d) => lib(d.dateLabel, d.plantsToWater.length + (d.plantsToWater.length === 1 ? " Pflanze" : " Pflanzen") + " · " + fmt(d.estimatedLiters) + " l", '<ul class="plain">' + d.plantsToWater.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>")).join("")) : "") + card("Vor der Abreise", '<ul class="plain">' + p.prepChecklist.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>");
}
function knowledge() {
  const parts = [["Mischkultur", () => CompanionPlantingEngine.profiles.map((p) => lib(p.name, CompanionPlantingEngine.familyLabel(p.plantFamily), line("Gute Nachbarn", p.goodNeighbors.map(cropName).join(", ")) + line("Ungünstig", p.badNeighbors.map(cropName).join(", ")) + "<p>" + esc(p.benefitNote) + "</p>"))],
    ["Schädlinge", () => GardenKnowledgeLibrary.pestAndDiseaseGuides.map((g) => lib(g.name, "", line("Erkennen", g.symptoms) + line("Hilft", g.organicAction) + line("Vorbeugen", g.prevention) + line("Betrifft", g.affectedCrops)))],
    ["Schnitt", () => GardenFrostAndPruningLibrary.pruningGuides.map((g) => lib(g.plantName, g.bestMonths, line("So geht es", g.technique) + line("Häufiger Fehler", g.commonMistake)))],
    ["Nützlinge", () => GardenFrostAndPruningLibrary.beneficialInsects.map((b) => lib(b.name, "", line("Nutzen", b.helpsAgainst) + line("Anlocken", b.howToAttract) + line("Vermeiden", b.avoidHint)))],
    ["Hausmittel", () => GardenPreservationAndSeasonalEngine.organicTonics.map((t) => lib(t.name, "", line("Wofür", t.purpose) + line("Zutaten", t.ingredients) + line("Herstellung", t.preparation) + line("Anwendung", t.dilutionAndUse))).concat('<p class="small">Überlieferte Mittel zur Orientierung, ohne Gewähr.</p>')],
    ["Erdmischungen", () => GardenPlantDoctorEngine.substrateRecipes.map((r) => lib(r.name, "", line("Für", r.useCase) + '<ul class="plain">' + r.components.map((c) => "<li>" + esc(c) + "</li>").join("") + "</ul>" + line("pH", r.phRange) + line("Tipp", r.tip)))],
    ["Topfgrößen", () => GardenPlantDoctorEngine.containerSizeGuides.map((g) => lib(g.cropName, "ab " + g.minVolumeLiters + " l", line("Tiefe", "mindestens " + g.minDepthCm + " cm") + line("Pflanzen", g.plantsPerPot) + line("Tipp", g.tip)))]];
  return '<div class="row-wrap wide" style="margin-bottom:12px">' + parts.map((p, i) => chip("knowTab:" + i, p[0], knowTab === i)).join("") + "</div>" + card(parts[knowTab][0], parts[knowTab][1]().join(""), "wide");
}
const cropName = (k) => CompanionPlantingEngine.profiles.find((p) => p.key === k)?.name || GardenTemplates.findTemplate(k)?.name || k[0].toUpperCase() + k.slice(1);
function scan() {
  const o = ocrResult, d = (v, unit = "") => (v == null || v === "" ? "nicht erkannt" : v + unit);
  return card("Saatguttütchen einlesen", '<p class="muted">Fotografiere die Rückseite. Der Text wird nur auf deinem iPhone gelesen.</p>' + btn("scan", icon("camera") + "Mit der Kamera scannen", "btn-primary btn-block") + '<label class="fld" style="margin-top:12px">Oder Text einfügen<textarea id="ocrtext" rows="5">' + esc(ocrText) + "</textarea></label>" + btn("parse", "Auswerten"))
    + (o ? card("Erkannt", res("Kultur", d(o.detectedCropName)) + res("Sorte", d(o.detectedVariety)) + res("Hersteller", d(o.detectedBrand)) + res("Haltbar bis", d(o.bestBeforeYear)) + res("Abstand", d(o.spacingCm, " cm")) + res("Saattiefe", d(o.sowingDepthCm, " cm")) + '<div class="row-wrap" style="margin-top:12px">' + btn("ocrSeed", "Als Saatgut speichern", "btn-primary") + btn("ocrPlant", "Als Pflanze anlegen") + btn("ocrDrop", "Verwerfen") + "</div>") : "");
}
const fileBtn = (id, label, accept) => '<label class="btn">' + label + '<input id="' + id + '" type="file" accept="' + accept + '" hidden /></label>';
const data = () => card("Teilen", '<div class="row-wrap">' + btn("csv", "Tabelle (CSV)") + btn("status", "Gartenstatus") + "</div>")
  + card("Offene Sicherung (JSON)", '<p class="muted">Enthält alle Gärten in lesbarer Form, ohne Passwort.</p><div class="row-wrap">' + btn("json", "Exportieren") + fileBtn("jsonimp", "Einlesen", ".json,application/json") + "</div>")
  + card("Verschlüsselte Sicherung", '<p class="muted">Ohne Passwort lässt sich die Datei nicht öffnen. Bewahre es gut auf.</p>' + field("bkpw", "Passwort (mindestens 6 Zeichen)", "", "password", 'autocomplete="off"') + '<div class="row-wrap">' + btn("backup", "Sichern", "btn-primary") + fileBtn("bkimp", "Wiederherstellen", ".gpbak,application/octet-stream") + "</div>");
function settings() {
  const s = state.settings, hours = Object.fromEntries([6, 7, 8, 9, 10, 12, 17, 18, 19, 20].map((h) => [h, h + ":00 Uhr"]));
  return card("Gärten", gardens().map((g) => '<div class="list-item"><button class="hit" data-act="useGarden:' + g.id + '"><b>' + esc(g.name) + "</b> " + (g.id === gid() ? badge("Aktiv", "good") : "") + '<div class="small">' + esc((ZONES[g.zoneType] || g.zoneType) + " · " + fmt(g.areaSqm) + " m²") + '</div></button><div class="row-wrap">' + iconBtn("garden:" + g.id, "edit", "Garten bearbeiten") + (gardens().length > 1 ? iconBtn("del:gardens:" + g.id, "trash", "Garten löschen", "btn-danger") : "") + "</div></div>").join("") + '<div class="row-wrap" style="margin-top:12px">' + btn("garden", icon("plus") + "Garten") + btn("example", "Beispielgarten") + "</div>")
    + card("Aussehen", '<div class="row-wrap">' + COLOR_WORLDS.map((w) => chip("world:" + w.id, '<i class="dot" style="background:' + w.accent + '"></i>' + esc(w.name), s.colorWorld === w.id)).join("") + "</div>" + sw("darkMode", "Dunkles Design", s.darkMode) + sw("highContrast", "Hoher Kontrast", s.highContrast) + sw("reducedMotion", "Weniger Bewegung", s.reducedMotion))
    + card("Gießen", sw("summerModeAuto", "Winterabstände verwenden", s.summerModeAuto, "Von November bis Februar") + sw("remindersEnabled", "An die Gießrunde erinnern", s.remindersEnabled) + (s.remindersEnabled ? select("remhour", "Uhrzeit", hours, s.reminderHour) : ""))
    + card("App-Sperre", s.appLockEnabled ? sw("biometricEnabled", "Mit Face ID oder Touch ID entsperren", s.biometricEnabled) + btn("lockOff", "Sperre ausschalten") : field("newpin", "Neue PIN (4 bis 8 Ziffern)", "", "password", 'inputmode="numeric" maxlength="8" autocomplete="off"') + btn("lockOn", "Sperre einschalten", "btn-primary"))
    + card("Info und Datenschutz", '<p>Deine Gartendaten liegen nur auf diesem Gerät. Es gibt kein Konto, keine Werbung und kein Tracking.</p><div class="row-wrap"><a class="btn" href="' + WEB + 'privacy.html" target="_blank" rel="noopener">Datenschutzerklärung</a><a class="btn" href="' + WEB + 'support.html" target="_blank" rel="noopener">Hilfe und Kontakt</a></div><p class="small">GartenPilot ' + VERSION + "</p>" + btn("reset", "Alle Daten zurücksetzen", "btn-danger btn-block"));
}
const TRASH = { plants: ["Pflanze", "name"], seeds: ["Saatgut", "cropName"], beds: ["Beet", "name"], harvests: ["Ernte", "cropName"], journal: ["Tagebuch", "title"], gardens: ["Garten", "name"] };
function trash() {
  const l = Object.entries(TRASH).flatMap(([k, [t, n]]) => state[k].filter((x) => x.isDeleted).map((x) => ({ k, t, name: x[n], x }))).sort((a, b) => (b.x.deletedAt || 0) - (a.x.deletedAt || 0));
  return card("Papierkorb", l.length ? l.map((d) => '<div class="list-item"><div><b>' + esc(d.name) + '</b><div class="small">' + d.t + (d.x.deletedAt ? " · gelöscht am " + fdate(d.x.deletedAt) : "") + '</div></div><div class="row-wrap">' + btn("restore:" + d.k + ":" + d.x.id, "Zurückholen", "btn-sm") + iconBtn("purge:" + d.k + ":" + d.x.id, "trash", "Endgültig löschen", "btn-danger") + "</div></div>").join("") : empty("Der Papierkorb ist leer."), "wide");
}

// ---------- Aktionen ----------
async function importText(read) {
  try {
    const lists = readPayload(await read());
    openModal("<h3>Sicherung einlesen?</h3><p>Sie enthält " + (lists.gardens.filter((g) => !g.isDeleted).length === 1 ? "1 Garten" : lists.gardens.filter((g) => !g.isDeleted).length + " Gärten") + " und " + lists.plants.filter((p) => !p.isDeleted).length + ' Pflanzen. Deine jetzigen Gartendaten werden dadurch ersetzt.</p><div class="row">' + btn("close", "Abbrechen") + '<button class="btn btn-primary" id="impok">Ersetzen</button></div>');
    document.getElementById("impok").onclick = () => {
      Object.assign(state, lists); state.nextId = nextIdFor(lists); state.settings.onboardingDone = true;
      chooseGarden((gardens().find((g) => g.isActive) || gardens()[0]).id); closeModal(); changed("Sicherung eingelesen.", true);
    };
  } catch (e) { toast(/GartenPilot|Passwort|Backup/.test(e?.message || "") ? e.message : "Die Datei lässt sich nicht lesen. Stimmt das Passwort?"); }
}
async function resetAll() {
  try { const p = await Cap.LocalNotifications?.getPending(); if (p?.notifications?.length) await Cap.LocalNotifications.cancel({ notifications: p.notifications.map((n) => ({ id: n.id })) }); } catch {}
  try { await Native?.setPrivacy?.({ on: false }); } catch {}
  clearState(); location.reload();
}
const go = (t, key, i) => { tab = t; if (key) sub[key] = i; render(); };
const A = {
  close: closeModal,
  water: (id) => waterAll([byId("plants", id)]),
  waterStop: (loc) => waterAll(wateringRound(plantsOf(), todayLocal(), state.settings.summerModeAuto).find((s) => s.location === loc)?.items.map((e) => e.plant) || []),
  waterAll: () => waterAll(wateringRound(plantsOf(), todayLocal(), state.settings.summerModeAuto).flatMap((s) => s.items.map((e) => e.plant))),
  rain: () => { const l = plantsOf().filter((p) => ["FREILAND", "HOCHBEET"].includes(p.location) && p.status !== "ABGEERNTET"); for (const p of l) logCare(p, "GIESSEN", "Regen"); changed("Regen für " + l.length + (l.length === 1 ? " Pflanze" : " Pflanzen") + " draußen eingetragen.", true); },
  care1: (id, type) => { const p = byId("plants", id); logCare(p, type); changed(p.name + ": " + CARE[type] + ".", true); },
  care: (id) => { const p = byId("plants", id); form("Pflege: " + p.name, select("ctype", "Was hast du gemacht?", CARE, "DUENGEN") + field("cnote", "Menge oder Notiz (freiwillig)") + field("cdate", "Wann?", iso(Date.now()), "date", 'max="' + iso(Date.now()) + '"'), () => { const type = val("ctype"); logCare(p, type, val("cnote"), val("cdate") === iso(Date.now()) ? Date.now() : Math.min(Date.now(), fromIso(val("cdate"), Date.now()))); changed(p.name + ": " + CARE[type] + ".", true); }); },
  sow: (id) => { const s = byId("seeds", id), t = templateFor(s.cropName), x = sowNow([s])[0]; s.remainingPercent = Math.max(0, s.remainingPercent - 25); const p = addPlant({ ...(t ? fromTemplate(t) : { name: s.cropName, category: s.category }), variety: s.variety, status: "VORANZUCHT", ...(x?.indoor ? { location: "FENSTERBANK" } : {}) }); logCare(p, "GIESSEN", "Aussaat"); changed(s.cropName + " ausgesät und als Pflanze angelegt.", true); },
  hit: (kind, id) => { gardenQuery = ""; if (kind === "plant") { go(1); plantDetail(byId("plants", id)); } else if (kind === "seed") go(2, "beds", 2); else if (kind === "bed") { selectedBedId = Number(id); go(2, "beds", 0); } else go(3, "harvest", kind === "harvest" ? 0 : 1); },
  checkReset: () => { for (const c of state.checklists) if (c.gardenId === gid() && c.checklistKey === checkGroup) c.isDone = false; changed("Haken zurückgesetzt.", true); },
  goSub: (key, i) => go({ beds: 2, harvest: 3, more: 4 }[key], key, Number(i)),
  filter: (f) => { plantFilter = f; render(); }, templates: templatePicker, plant: (id) => plantForm(id ? byId("plants", id) : null), show: (id) => plantDetail(byId("plants", id)),
  tpl: (key) => { const t = GardenTemplates.findTemplate(key); addPlant(fromTemplate(t)); closeModal(); changed(t.name + " angelegt.", true); },
  info: (key) => { const t = GardenTemplates.findTemplate(key); openModal("<h3>" + esc(t.name) + '</h3><p class="muted">' + esc(t.botanicalName) + "</p>" + line("Voranzucht", monthNames(t.indoorSowMonths)) + line("Freiland", monthNames(t.outdoorSowMonths)) + line("Auspflanzen", monthNames(t.plantOutMonths)) + line("Ernte", monthNames(t.harvestMonths)) + line("Keimung", t.germinationDaysMin + " bis " + t.germinationDaysMax + " Tage bei " + t.germinationTempC + " °C") + line("Saattiefe und Abstand", fmt(t.sowingDepthCm) + " cm, " + t.spacingCm + " cm") + '<div class="note">' + esc(t.careTip) + '</div><div class="row" style="margin-top:12px">' + btn("close", "Schließen") + btn("tpl:" + t.key, "Als Pflanze anlegen", "btn-primary") + "</div>"); },
  month: (m) => { sowMonth = Number(m); render(); }, pickBed: (id) => { selectedBedId = Number(id); render(); }, bed: (id) => bedForm(id ? byId("beds", id) : null),
  rotate: (id) => { const b = byId("beds", id); b.lastYearCropSummary = [...new Set(cellsOf(b.id).map((c) => c.cropName))].join(", "); b.currentFeederYear = b.currentFeederYear % 4 + 1; state.bedCells = state.bedCells.filter((c) => c.bedId !== b.id); changed("Neues Gartenjahr: " + FEEDER[b.currentFeederYear].split(": ")[1] + ". Die Felder sind frei.", true); },
  cell: (r, c) => { const x = cellsOf(selectedBedId).find((k) => k.rowIndex === +r && k.colIndex === +c), near = cellsOf(selectedBedId).filter((k) => Math.abs(k.rowIndex - r) + Math.abs(k.colIndex - c) === 1); const rate = (p) => { const l = near.map((n) => CompanionPlantingEngine.checkRelation(p.key, n.cropKey)[0]); return l.includes("BAD") ? 2 : l.includes("GOOD") ? 0 : 1; }; openModal("<h3>Reihe " + (+r + 1) + ", Feld " + (+c + 1) + "</h3>" + (near.length ? '<p class="muted">Passende Nachbarn stehen oben.</p>' : "") + '<div class="row-wrap">' + CompanionPlantingEngine.profiles.map((p) => [rate(p), p]).sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name)).map(([q, p]) => '<button class="chip' + (x?.cropKey === p.key ? " active" : "") + (near.length && q !== 1 ? (q ? " no" : " yes") : "") + '" data-act="put:' + r + ":" + c + ":" + p.key + '">' + esc(p.name) + "</button>").join("") + '</div><div class="row" style="margin-top:14px">' + btn("close", "Abbrechen") + (x ? btn("put:" + r + ":" + c + ":", "Feld leeren", "btn-danger") : "") + "</div>"); },
  put: (r, c, key) => { setCell(selectedBedId, +r, +c, key); closeModal(); changed(key ? cropName(key) + " gesetzt." : "Feld geleert.", true); },
  bp: (id) => { const p = GardenPreservationAndSeasonalEngine.bedBlueprints.find((b) => b.id === id), b = addBed({ name: p.name, bedType: p.bedType, lengthCm: p.lengthCm, widthCm: p.widthCm, rows: p.rows, cols: p.cols, currentFeederYear: p.feederYear, notes: p.subtitle }); for (const c of p.cells) setCell(b.id, c.row, c.col, c.cropKey); sub.beds = 0; changed("Beet angelegt.", true); },
  seed: (id) => seedForm(id ? byId("seeds", id) : null), harvest: (id) => harvestForm(null, id ? byId("plants", id) : null), editHarvest: (id) => harvestForm(byId("harvests", id)), journal: (id) => journalForm(id ? byId("journal", id) : null),
  del: (k, id) => { const x = byId(k, id); x.isDeleted = true; x.deletedAt = Date.now(); if (k === "gardens" && x.id === state.selectedGardenId) chooseGarden(gardens()[0].id); closeModal(); changed(k === "careLogs" ? "Eintrag gelöscht." : "Gelöscht. Liegt im Papierkorb.", true); },
  restore: (k, id) => { const x = byId(k, id); x.isDeleted = false; x.deletedAt = null; changed("Zurückgeholt.", true); },
  purge: (k, id) => { const n = Number(id); if (k === "gardens") for (const l of LISTS) if (l !== "gardens" && l !== "bedCells") { if (l === "beds") { const own = state.beds.filter((b) => b.gardenId === n).map((b) => b.id); state.bedCells = state.bedCells.filter((c) => !own.includes(c.bedId)); } state[l] = state[l].filter((x) => x.gardenId !== n); } if (k === "beds") state.bedCells = state.bedCells.filter((c) => c.bedId !== n); state[k] = state[k].filter((x) => x.id !== n); changed("Endgültig gelöscht.", true); },
  calcTab: (i) => { calcTab = Number(i); render(); }, knowTab: (i) => { knowTab = Number(i); render(); },
  sym: (id) => { doctorSel.has(id) ? doctorSel.delete(id) : doctorSel.add(id); render(); }, symReset: () => { doctorSel = new Set(); render(); },
  shareVac: () => shareFile("GartenPilot-Giessplan.txt", vacPlan().shareableText, "Gießplan"),
  parse: () => { ocrText = val("ocrtext"); if (!ocrText) return toast("Füge zuerst Text ein."); ocrResult = GardenOcrParser.parse(ocrText); render(); },
  scan: async () => { try { const shot = await Native?.scanDocument?.(); if (!shot) return toast("Der Scanner ist hier nicht verfügbar. Füge den Text ein."); const page = shot.pages?.[0]; if (!page) return; ocrText = (await Native.recognize({ data: page }))?.text || ""; ocrResult = ocrText ? GardenOcrParser.parse(ocrText) : null; render(); if (!ocrText) toast("Kein Text erkannt. Versuche es mit mehr Licht."); } catch (e) { if (/cancel/i.test(String(e?.message))) return; toast("Der Scan hat nicht geklappt. Erlaube die Kamera in den iOS-Einstellungen oder füge den Text ein."); } },
  ocrSeed: () => { const o = ocrResult; addSeed({ cropName: o.detectedCropName || "Saatgut", variety: o.detectedVariety || "", brand: o.detectedBrand || "", ...(o.bestBeforeYear ? { bestBeforeYear: o.bestBeforeYear } : {}), ...(o.spacingCm ? { spacingCm: o.spacingCm } : {}), ...(o.sowingDepthCm ? { sowingDepthCm: o.sowingDepthCm } : {}), isHeirloomOrganic: Boolean(o.isOrganic), ocrRawText: ocrText }); ocrResult = null; ocrText = ""; go(2, "beds", 2); changed("Saatgut gespeichert.", true); },
  ocrPlant: () => { const o = ocrResult, t = templateFor(o.detectedCropName); addPlant({ ...(t ? fromTemplate(t) : { name: o.detectedCropName || "Pflanze" }), variety: o.detectedVariety || "" }); ocrResult = null; ocrText = ""; go(1); changed("Pflanze angelegt.", true); },
  ocrDrop: () => { ocrResult = null; ocrText = ""; render(); },
  csv: () => { const q = (v) => { const c = String(v ?? "").replace(/[\r\n]+/g, " ").replace(/^([=+\-@])/, "'$1"); return /[;"]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }, rows = [["Typ", "Name", "Sorte/Details", "Kategorie", "Standort/Menge", "Intervall/Haltbarkeit", "Status/Ertrag"]]; for (const p of plantsOf()) rows.push(["Pflanze", p.name, p.variety, CATEGORIES[p.category], locationLabel(p.location), p.waterIntervalDays + " Tage", STATUS[p.status]]); for (const s of seedsOf()) rows.push(["Saatgut", s.cropName, s.variety, CATEGORIES[s.category], s.packetCount + " Tütchen (" + s.remainingPercent + " %)", "bis " + s.bestBeforeYear, s.brand]); for (const h of harvestsOf()) rows.push(["Ernte", h.cropName, h.notes, CATEGORIES[h.category], h.weightGrams + " g / " + h.pieceCount + " Stück", fdate(h.harvestedAt), h.qualityRating + "/5"]); shareFile("GartenPilot_Daten.csv", "\uFEFF" + rows.map((r) => r.map(q).join(";")).join("\r\n") + "\r\n", "GartenPilot-Tabelle"); },
  status: () => { const v = vitality(); shareFile("GartenPilot-Status.txt", garden().name + "\nGartenzustand: " + v.totalScore + "/100 (" + v.statusHeadline + ")\nPflanzen: " + plantsOf().length + ", heute fällig: " + v.dueTodayCount + ", überfällig: " + v.overdueCount + "\nErnte: " + weight(harvestsOf().reduce((a, h) => a + h.weightGrams, 0)) + " in " + harvestsOf().length + " Einträgen\n", "Gartenstatus"); },
  json: () => shareFile("GartenPilot-Daten.json", JSON.stringify(backupPayload(state), null, 2), "GartenPilot-Daten"),
  backup: async () => { const pw = val("bkpw"); if (pw.length < 6) return toast("Das Passwort braucht mindestens 6 Zeichen."); try { await shareFile("GartenPilot.gpbak", bytesToBase64(await GardenBackupManager.encryptPayload(backupPayload(state), pw)), "GartenPilot-Sicherung", true); } catch { toast("Die Sicherung hat nicht geklappt."); } },
  useGarden: (id) => { chooseGarden(Number(id)); changed(garden().name + " ist jetzt aktiv."); },
  garden: (id) => { const g = id ? byId("gardens", id) : null, x = g || { name: "", zoneType: "HAUSGARTEN", areaSqm: 25, rainwaterCapacityLiters: 300, notes: "" }; form(g ? "Garten bearbeiten" : "Neuer Garten", field("gn", "Name", x.name) + select("gz", "Art", ZONES, x.zoneType) + '<div class="field-grid">' + field("ga", "Fläche (m²)", fmt(x.areaSqm), "number") + field("gr", "Regentonne (l)", x.rainwaterCapacityLiters, "number") + "</div>" + field("gno", "Notizen", x.notes, "textarea"), () => { const o = { name: val("gn") || ZONES[val("gz")], zoneType: val("gz"), areaSqm: Math.max(0, num(val("ga"), x.areaSqm)), rainwaterCapacityLiters: Math.round(Math.max(0, num(val("gr"), x.rainwaterCapacityLiters))), notes: val("gno") }; if (g) Object.assign(g, o); else addGarden(o); changed("Garten gespeichert.", !g); }); },
  example: () => { exampleGarden(); tab = 0; changed("Beispielgarten angelegt.", true); }, world: (id) => { state.settings.colorWorld = id; changed(); },
  lockOn: async () => { const pin = val("newpin"); if (!/^\d{4,8}$/.test(pin)) return toast("Die PIN braucht 4 bis 8 Ziffern."); state.settings.pinHash = await hashPin(pin); state.settings.appLockEnabled = true; try { await Native?.setPrivacy?.({ on: true }); } catch {} changed("App-Sperre ist an."); },
  lockOff: () => { Object.assign(state.settings, { appLockEnabled: false, biometricEnabled: false, pinHash: "" }); try { Native?.setPrivacy?.({ on: false }); } catch {} changed("App-Sperre ist aus."); },
  reset: () => { openModal('<h3>Alle Daten zurücksetzen?</h3><p>Alle Gärten, Pflanzen, Beete, Ernten und Einstellungen auf diesem Gerät werden gelöscht. Das lässt sich nicht rückgängig machen. Sichere deine Daten vorher unter „Daten“.</p><div class="row">' + btn("close", "Abbrechen") + btn("resetNow", "Alles löschen", "btn-danger") + "</div>"); }, resetNow: resetAll,
  start: () => { addGarden({ name: val("obname") || "Mein Garten" }); state.settings.onboardingDone = true; changed(); }, startDemo: () => { exampleGarden(); state.settings.onboardingDone = true; changed(); },
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tab],[data-sub],[data-act]");
  if (!t) return;
  if (t.dataset.tab) { tab = Number(t.dataset.tab); haptic(); return render(); }
  if (t.dataset.sub) { const [k, i] = t.dataset.sub.split(":"); sub[k] = Number(i); return render(); }
  const [n, ...a] = t.dataset.act.split(":"); A[n]?.(...a);
});
document.addEventListener("change", async (e) => {
  const t = e.target, d = t.dataset;
  if (d.check) { byId("checklists", d.check).isDone = t.checked; haptic(); persist(); render(); }
  else if (d.calc) { calc[d.calc] = t.type === "checkbox" ? t.checked : num(t.value, calcDef[d.calc]); render(); }
  else if (d.soil) { soil[d.soil] = t.checked; render(); }
  else if (d.set) { state.settings[d.set] = t.checked; if (d.set === "remindersEnabled" && t.checked) { persist(); if (!(await remind(true))) { state.settings.remindersEnabled = false; toast("Erlaube Mitteilungen in den iOS-Einstellungen."); } } changed(); }
  else if (t.id === "checksel") { checkGroup = t.value; render(); } else if (t.id === "remhour") { state.settings.reminderHour = Number(t.value); changed(); }
  else if (t.id === "doccrop") { doctorCrop = t.value.trim(); render(); } else if (t.id === "frosttemp") { frostTemp = Number(t.value); render(); }
  else if (t.id === "vacdays") { vacationDays = Math.round(Math.min(30, Math.max(2, num(t.value, 7)))); render(); } else if (t.id === "vachot") { vacationHot = t.checked; render(); }
  else if (t.id === "jsonimp" && t.files[0]) { const f = t.files[0]; t.value = ""; importText(async () => JSON.parse(await f.text())); }
  else if (t.id === "bkimp" && t.files[0]) { const f = t.files[0], pw = val("bkpw"); t.value = ""; if (!pw) return toast("Gib zuerst das Passwort der Sicherung ein."); importText(async () => GardenBackupManager.decryptPayload(new Uint8Array(await f.arrayBuffer()), pw)); }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "frosttemp") document.getElementById("frostval").textContent = t.value + " °C";
  if (t.id !== "psearch" && t.id !== "gsearch") return;
  if (t.id === "psearch") plantQuery = t.value; else gardenQuery = t.value;
  if (e.isComposing) return;
  const at = t.selectionStart; render(); const n = document.getElementById(t.id); n.focus(); n.setSelectionRange(at, at);
});

// ---------- Rahmen ----------
function renderOnboarding(app) {
  app.innerHTML = '<div class="onboarding"><div class="card hero-card"><h1>Willkommen im Garten</h1><p>GartenPilot sagt dir jeden Tag, was Wasser braucht, plant deine Beete und schlägt vor, was du jetzt aussäen kannst.</p><p>Kein Konto, keine Werbung. Alles bleibt auf deinem Gerät.</p></div>' + card("Wie heißt dein Garten?", field("obname", "Name", "", "text", 'placeholder="Mein Garten"') + btn("start", "Loslegen", "btn-primary btn-block")) + '<p class="muted" style="text-align:center">Erst einmal umsehen?</p>' + btn("startDemo", "Mit Beispielgarten starten", "btn-block") + "</div>";
}
function renderLock(app) {
  app.innerHTML = '<div class="lock-screen">' + icon("lock") + '<h2>GartenPilot ist gesperrt</h2><input id="pin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN" aria-label="PIN" style="max-width:220px;text-align:center;font-size:22px;letter-spacing:6px" /><p class="danger" id="pinerr"></p><div class="row-wrap" style="justify-content:center"><button class="btn btn-primary" id="unlock">Entsperren</button>' + (state.settings.biometricEnabled ? '<button class="btn" id="bio">Face ID oder Touch ID</button>' : "") + "</div></div>";
  const go2 = async () => { if (await hashPin(val("pin")) === state.settings.pinHash) { locked = false; render(); } else document.getElementById("pinerr").textContent = "Die PIN stimmt nicht."; };
  document.getElementById("unlock").onclick = go2; document.getElementById("pin").onkeydown = (e) => { if (e.key === "Enter") go2(); };
  const b = document.getElementById("bio"); if (b) b.onclick = biometric;
}
async function biometric() { try { if ((await Native?.authenticate?.({ reason: "GartenPilot entsperren" }))?.ok) { locked = false; render(); } } catch {} }

const TABS = [["home", "Heute"], ["leaf", "Pflanzen"], ["list", "Beete"], ["bag", "Ernte"], ["more", "Mehr"]];
const view = { at: "", top: 0 };
function render() {
  const app = document.getElementById("app"); view.top = document.getElementById("content")?.scrollTop ?? 0; applyTheme();
  if (!state.settings.onboardingDone || !garden()) return renderOnboarding(app);
  if (locked) { closeModal(); return renderLock(app); }
  const d = new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
  app.innerHTML = '<header class="topbar"><div><h1>' + (tab ? TABS[tab][1] : esc(garden().name)) + '</h1><div class="topbar-sub">' + (tab ? esc(garden().name) : d) + '</div></div></header><main class="content scroll" id="content">' + [renderToday, renderPlants, renderBeds, renderHarvest, renderMore][tab]() + '</main><nav class="tabbar" aria-label="Bereiche">' + TABS.map((t, i) => '<button class="tab' + (i === tab ? " active" : "") + '" data-tab="' + i + '"' + (i === tab ? ' aria-current="page"' : "") + ">" + icon(t[0]) + t[1] + "</button>").join("") + "</nav>";
  const c = document.getElementById("content"), at = tab + ":" + Object.values(sub).join(); if (at === view.at) c.scrollTop = view.top; view.at = at; revealActive(c);
}
render(); remind();
try { Native?.setPrivacy?.({ on: Boolean(state.settings.appLockEnabled) }); } catch {}
if (locked && state.settings.biometricEnabled) setTimeout(biometric, 400);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { if (state.settings.appLockEnabled) { locked = true; render(); } } else if (!document.querySelector(".modal-sheet") && !locked && document.activeElement?.tagName !== "INPUT") render(); });
// Zugriff für die automatischen Aufnahmen (ci/demo.js); im Store-Build ist __demo nie gesetzt.
if (window.__demo) window.__gp = { addPlant, addGarden, addBed, setCell, addSeed, addHarvest, addJournal, logCare, fromTemplate, templateFor, LISTS, backupPayload, readPayload, GardenBackupManager, A, get state() { return state; }, set state(v) { state = v; persist(); render(); }, go(t, k, i) { tab = t; if (k) sub[k] = i; render(); }, set(o) { if ("frostTemp" in o) frostTemp = o.frostTemp; if ("bed" in o) selectedBedId = o.bed; if ("month" in o) sowMonth = o.month; render(); } };
