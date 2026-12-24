import {
  COLOR_WORLDS,
  CompanionPlantingEngine,
  GardenAnalyticsEngine,
  GardenBackupManager,
  GardenCalculators,
  GardenFrostAndPruningLibrary,
  GardenFrostAndWeatherRuleEngine,
  GardenKnowledgeLibrary,
  GardenOcrParser,
  GardenPlantDoctorEngine,
  GardenPreservationAndSeasonalEngine,
  GardenTemplates,
  GardenVitalityEngine,
  PlantSymptom,
  WateringStatus,
  base64ToBytes,
  bytesToBase64,
  formatDateDe,
  hashPin,
  localDateFromEpoch,
  plantTemplates,
  todayLocal,
} from "./domain.js";
import { allocId, emptyState, loadState, saveState, seedChecklists } from "./store.js";

const Cap = window.Capacitor?.Plugins || {};
const Native = Cap.GartenNative;

let state = loadState();
let tab = 0;
let toolSection = "home";
let plantQuery = "";
let dueOnly = false;
let locked = Boolean(state.settings.appLockEnabled && state.settings.pinHash);
let selectedBedId = null;
let frostTemp = 2;
let calc = { l: 200, w: 100, h: 80, area: 10, rain: 350, mulched: false, weather: 1, row: 25, plant: 20, can: 10, ml: 6, cans: 3, ph: 5.5, target: 6.5, green: 4, brown: 2, mulchArea: 10, mulchDepth: 5 };
let doctorSel = new Set();
let doctorCrop = "";
let soil = { grit: false, roll: false, stick: false, humus: false };
let vacationDays = 7;
let vacationHot = true;
let ocrText = "";
let ocrResult = null;

const persist = () => saveState(state);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt1 = (n) => Number(n || 0).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function toast(msg) {
  const r = document.getElementById("toast-root");
  r.innerHTML = '<div class="toast">' + esc(msg) + "</div>";
  clearTimeout(window.__gpT);
  window.__gpT = setTimeout(() => { r.innerHTML = ""; }, 2600);
}
function haptic() { try { Cap.Haptics?.impact({ style: "LIGHT" }); } catch {} }

function applyTheme() {
  const w = COLOR_WORLDS.find((c) => c.id === state.settings.colorWorld) || COLOR_WORLDS[0];
  const root = document.documentElement.style;
  const dark = state.settings.darkMode !== false;
  root.setProperty("--accent", w.accent);
  root.setProperty("--accent-2", w.accent2);
  root.setProperty("--bg", dark ? w.bg : w.lightBg);
  root.setProperty("--surface", dark ? w.surface : "#ffffff");
  root.setProperty("--text", dark ? "#F8FAFC" : "#0F172A");
  root.setProperty("--muted", dark ? "#94A3B8" : "#475569");
  document.body.style.background = dark ? w.bg : w.lightBg;
  document.body.style.color = dark ? "#F8FAFC" : "#0F172A";
}

function openModal(html, bind) {
  const r = document.getElementById("modal-root");
  r.innerHTML = '<div class="modal-backdrop" id="mbg"><div class="modal-sheet">' + html + "</div></div>";
  document.getElementById("mbg").onclick = (e) => { if (e.target.id === "mbg") closeModal(); };
  if (bind) bind(r);
}
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }

async function shareFile(filename, content, title, isBase64 = false) {
  try {
    if (Cap.Filesystem && Cap.Share) {
      const data = isBase64 ? content : btoa(unescape(encodeURIComponent(content)));
      const res = await Cap.Filesystem.writeFile({ path: filename, data, directory: "CACHE" });
      await Cap.Share.share({ title, url: res.uri });
      return;
    }
  } catch {}
  const blob = isBase64 ? new Blob([base64ToBytes(content)], { type: "application/octet-stream" }) : new Blob([content], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  toast(filename + " exportiert");
}

function garden() {
  const live = state.gardens.filter((g) => !g.isDeleted);
  return live.find((g) => g.id === state.selectedGardenId) || live[0] || null;
}
function gid() { return garden()?.id ?? null; }
function plantsOf(includeDeleted = false) {
  const id = gid();
  return state.plants.filter((p) => p.gardenId === id && (includeDeleted || !p.isDeleted));
}
function bedsOf() { return state.beds.filter((b) => b.gardenId === gid() && !b.isDeleted); }
function seedsOf(includeDeleted = false) { return state.seeds.filter((s) => s.gardenId === gid() && (includeDeleted || !s.isDeleted)); }
function harvestsOf(includeDeleted = false) { return state.harvests.filter((h) => h.gardenId === gid() && (includeDeleted || !h.isDeleted)); }
function journalOf(includeDeleted = false) { return state.journal.filter((j) => j.gardenId === gid() && (includeDeleted || !j.isDeleted)); }
function logsOf() { return state.careLogs.filter((l) => l.gardenId === gid() && !l.isDeleted); }
function cellsOf(bedId) { return state.bedCells.filter((c) => c.bedId === bedId); }

function createGarden(withDemo) {
  const id = allocId(state);
  state.gardens.push({
    id, name: "Mein Hausgarten & Hochbeet", zoneType: "HAUSGARTEN", areaSqm: 65, sunExposure: "SONNIG", soilType: "HUMOS",
    hardinessZone: "7b (Mitteleuropa)", rainwaterCapacityLiters: 500, notes: "Süd-Ausrichtung mit 2 Hochbeeten und Kräuterspirale.",
    isActive: true, createdAt: Date.now(), isDeleted: false,
  });
  state.selectedGardenId = id;
  seedChecklists(state, id);
  if (withDemo) {
    const now = Date.now();
    const day = 86400000;
    const tomId = allocId(state);
    const mk = (p) => ({ gardenId: id, variety: "", botanicalName: "", category: "GEMUESE", location: "HOCHBEET", plantFamily: "NACHTSCHATTEN", feederClass: "STARKZEHRER", lightNeed: "SONNIG", waterNeed: "MITTEL", waterIntervalDays: 3, winterWaterIntervalDays: 7, fertilizeIntervalDays: 14, lastWateredAt: now, lastFertilizedAt: null, plantedAt: now, expectedHarvestDays: 75, quantity: 1, minTempCelsius: 5, status: "AKTIV", notes: "", templateKey: null, createdAt: now, isDeleted: false, ...p });
    state.plants.push(mk({ id: tomId, name: "Strauchtomate", variety: "Harzfeuer", botanicalName: "Solanum lycopersicum", location: "GEWAECHSHAUS", waterNeed: "HOCH", waterIntervalDays: 2, lastWateredAt: now - 3 * day, plantedAt: now - 45 * day, quantity: 4, notes: "Regengeschützt, wöchentlich ausgeizen.", templateKey: "tomate" }));
    state.plants.push(mk({ id: allocId(state), name: "Basilikum", variety: "Genoveser", botanicalName: "Ocimum basilicum", category: "KRAEUTER", plantFamily: "LIPPENBLUETLER", feederClass: "MITTELZEHRER", waterNeed: "HOCH", waterIntervalDays: 2, winterWaterIntervalDays: 5, fertilizeIntervalDays: 21, lastWateredAt: now - 2 * day, plantedAt: now - 30 * day, expectedHarvestDays: 35, quantity: 3, notes: "Direkt neben den Tomaten als Mischkultur-Partner.", templateKey: "basilikum" }));
    state.plants.push(mk({ id: allocId(state), name: "Erdbeere", variety: "Korona", botanicalName: "Fragaria × ananassa", category: "OBST", plantFamily: "ROSENGEWAECHSE", feederClass: "MITTELZEHRER", waterIntervalDays: 3, winterWaterIntervalDays: 10, fertilizeIntervalDays: 28, lastWateredAt: now - 1 * day, plantedAt: now - 60 * day, expectedHarvestDays: 65, quantity: 8, notes: "Mit Stroh unterlegt.", templateKey: "erdbeere", minTempCelsius: -15 }));
    state.plants.push(mk({ id: allocId(state), name: "Monstera Deliciosa", variety: "Fensterblatt", botanicalName: "Monstera deliciosa", category: "ZIMMERPFLANZE", location: "FENSTERBANK", plantFamily: "ZIMMER", feederClass: "ZIMMER", lightNeed: "HELL_INDIREKT", waterIntervalDays: 7, winterWaterIntervalDays: 12, fertilizeIntervalDays: 21, lastWateredAt: now - 6 * day, plantedAt: now - 180 * day, expectedHarvestDays: 365, notes: "Wohnzimmer Ostfenster, Moosstab vorhanden.", templateKey: "monstera", minTempCelsius: 15 }));
    state.plants.push(mk({ id: allocId(state), name: "Radieschen", variety: "Sora", botanicalName: "Raphanus sativus", plantFamily: "KREUZBLUETLER", feederClass: "SCHWACHZEHRER", waterIntervalDays: 2, winterWaterIntervalDays: 6, fertilizeIntervalDays: 30, lastWateredAt: now - 1 * day, plantedAt: now - 18 * day, expectedHarvestDays: 28, quantity: 24, notes: "Reihensaat am Hochbeet-Rand.", templateKey: "radieschen" }));
    state.careLogs.push({ id: allocId(state), gardenId: id, plantId: tomId, plantName: "Strauchtomate", careType: "DUENGEN", amountNote: "Bio-Tomatendünger", performedAt: now - 5 * day, notes: "", isDeleted: false });
    const bedId = allocId(state);
    state.beds.push({ id: bedId, gardenId: id, name: "Hochbeet Süd (200×100)", bedType: "HOCHBEET", lengthCm: 200, widthCm: 100, rows: 3, cols: 4, currentFeederYear: 1, lastYearCropSummary: "", soilPh: 6.5, notes: "4-Schichten-Füllung Frühjahr 2026", createdAt: now, isDeleted: false });
    const cells = [[0,0,"tomate","Tomate","STARKZEHRER","NACHTSCHATTEN"],[0,1,"basilikum","Basilikum","MITTELZEHRER","LIPPENBLUETLER"],[1,0,"karotte","Karotte","MITTELZEHRER","DOLDENBLUETLER"],[1,1,"zwiebel","Zwiebel","MITTELZEHRER","LAUCHGEWAECHSE"],[2,0,"kopfsalat","Salat","SCHWACHZEHRER","KORBBLUETLER"],[2,1,"radieschen","Radieschen","SCHWACHZEHRER","KREUZBLUETLER"]];
    for (const c of cells) state.bedCells.push({ id: allocId(state), bedId, rowIndex: c[0], colIndex: c[1], cropKey: c[2], cropName: c[3], feederClass: c[4], plantFamily: c[5], plantId: null, sowedAt: null, notes: "" });
    state.seeds.push({ id: allocId(state), gardenId: id, cropName: "Tomate", variety: "Harzfeuer F1", brand: "Kiepenkerl", category: "GEMUESE", packetCount: 1, remainingPercent: 70, purchaseYear: 2025, bestBeforeYear: 2028, germinationDaysMin: 7, germinationDaysMax: 14, germinationTempC: 22, sowingDepthCm: 0.5, spacingCm: 50, indoorSowMonths: "2,3,4", outdoorSowMonths: "", harvestMonths: "7,8,9,10", isHeirloomOrganic: true, notes: "", createdAt: now, isDeleted: false });
    state.seeds.push({ id: allocId(state), gardenId: id, cropName: "Karotte", variety: "Nantaise 2", brand: "Bingenheimer", category: "GEMUESE", packetCount: 2, remainingPercent: 90, purchaseYear: 2026, bestBeforeYear: 2028, germinationDaysMin: 14, germinationDaysMax: 21, germinationTempC: 14, sowingDepthCm: 1, spacingCm: 5, indoorSowMonths: "", outdoorSowMonths: "3,4,5,6", harvestMonths: "6,7,8,9,10", isHeirloomOrganic: true, notes: "", createdAt: now, isDeleted: false });
    state.seeds.push({ id: allocId(state), gardenId: id, cropName: "Radieschen", variety: "Sora", brand: "Sperli", category: "GEMUESE", packetCount: 1, remainingPercent: 50, purchaseYear: 2024, bestBeforeYear: 2026, germinationDaysMin: 4, germinationDaysMax: 8, germinationTempC: 12, sowingDepthCm: 1, spacingCm: 5, indoorSowMonths: "", outdoorSowMonths: "3,4,5,6,7,8,9", harvestMonths: "4,5,6,7,8,9,10", isHeirloomOrganic: false, notes: "", createdAt: now, isDeleted: false });
    state.harvests.push({ id: allocId(state), gardenId: id, plantId: tomId, cropName: "Strauchtomate", category: "GEMUESE", weightGrams: 1450, pieceCount: 16, qualityRating: 5, harvestedAt: now - 4 * day, notes: "Vollreif und sehr aromatisch", isDeleted: false });
    state.harvests.push({ id: allocId(state), gardenId: id, plantId: null, cropName: "Radieschen", category: "GEMUESE", weightGrams: 380, pieceCount: 18, qualityRating: 5, harvestedAt: now - 2 * day, notes: "Knackig aus dem Hochbeet", isDeleted: false });
    state.journal.push({ id: allocId(state), gardenId: id, title: "Boden-pH Hochbeet geprüft", entryType: "BODEN_PH", content: "Schnelltest ergab pH 6,5 — ideal für Tomaten, Salat und Kräuter. 3 cm Mulchschicht aufgebracht.", soilPhMeasured: 6.5, recordedAt: now - 6 * day, isDeleted: false });
  }
  state.settings.onboardingDone = true;
  persist();
}

function vitality() {
  return GardenVitalityEngine.calculateVitality(plantsOf(), logsOf(), bedsOf(), state.bedCells, seedsOf(), harvestsOf(), todayLocal(), state.settings.summerModeAuto);
}

function waterPlant(p) {
  p.lastWateredAt = Date.now();
  state.careLogs.push({ id: allocId(state), gardenId: p.gardenId, plantId: p.id, plantName: p.name, careType: "GIESSEN", amountNote: "", performedAt: Date.now(), notes: "", isDeleted: false });
  persist();
}

function renderOnboarding() {
  return '<div class="content"><div class="card"><h1>GartenPilot</h1><p>100 % offline Garten-, Beet-, Saatgut- und Erntebegleiter.</p><button class="smallbtn" id="demo">Mit Beispiel-Garten starten</button> <button class="ghost" id="empty">Leer starten & eigene Pflanzen anlegen</button></div></div>';
}
function renderLock() {
  return '<div class="content"><div class="card"><h2>GartenPilot gesperrt</h2><p>Bitte PIN eingeben oder per Biometrie entsperren.</p><input id="pin" type="password" inputmode="numeric" placeholder="PIN" /><button class="smallbtn" id="unlock">Entsperren</button> <button class="ghost" id="bio">Mit Biometrie entsperren</button></div></div>';
}

function renderCockpit() {
  const g = garden();
  const v = vitality();
  const eis = GardenVitalityEngine.getEisheiligeInfo(todayLocal());
  const month = GardenKnowledgeLibrary.monthlyCalendar.find((m) => m.month === todayLocal().m);
  const due = plantsOf().filter((p) => {
    const ev = GardenVitalityEngine.evaluatePlant(p, todayLocal(), state.settings.summerModeAuto);
    return ev.status === WateringStatus.OVERDUE || ev.status === WateringStatus.DUE_TODAY;
  });
  const harvestKg = harvestsOf().reduce((a, h) => a + h.weightGrams, 0) / 1000;
  return '<div class="card"><div class="muted">' + esc(g?.name || "Garten") + '</div><div class="score">' + v.totalScore + '</div><b>' + esc(v.statusHeadline) + '</b><p class="muted">' + esc(v.nextActionHint) + '</p><div class="grid2"><div>Gießen ' + v.wateringScore + '/35</div><div>Pflege ' + v.careScore + '/25</div><div>Beet & Saat ' + v.bedAndSeedScore + '/20</div><div>Saison ' + v.seasonActivityScore + '/20</div></div></div>'
    + '<div class="card grid2"><div><b>' + plantsOf().length + '</b><div class="muted">Pflanzen</div></div><div><b>' + bedsOf().length + ' / ' + seedsOf().length + '</b><div class="muted">Beete / Saatgut</div></div><div><b>' + fmt1(harvestKg) + ' kg</b><div class="muted">Saison-Ernte</div></div><div><b>' + esc(eis.headline) + '</b><div class="muted">' + esc(eis.detail) + '</div></div></div>'
    + '<div class="card"><h3>Gieß- & Pflege-Radar</h3>' + (due.length ? due.map((p) => { const ev = GardenVitalityEngine.evaluatePlant(p, todayLocal(), state.settings.summerModeAuto); return '<div class="row"><span>' + esc(p.name) + ' · ' + esc(ev.statusLabel) + '</span><button class="smallbtn" data-water="' + p.id + '">Gegossen</button></div>'; }).join("") + '<button class="ghost" id="waterall">Alle ' + due.length + ' fälligen Pflanzen gießen</button>' : '<p class="muted">Keine fälligen Pflanzen.</p>') + '</div>'
    + (month ? '<div class="card"><h3>' + esc(month.monthName) + ' — ' + esc(month.seasonTitle) + '</h3>' + month.focusTasks.map((t) => '<div>• ' + esc(t) + '</div>').join("") + '</div>' : "")
    + '<div class="card"><h3>Saison-Checkliste</h3>' + state.checklists.filter((c) => c.gardenId === gid()).map((c) => '<label class="row"><input type="checkbox" data-check="' + c.id + '" ' + (c.isDone ? "checked" : "") + '/> ' + esc(c.title) + '</label>').join("") + '</div>';
}

function renderPlants() {
  let list = plantsOf();
  if (plantQuery) list = list.filter((p) => (p.name + " " + p.variety + " " + p.location).toLowerCase().includes(plantQuery.toLowerCase()));
  if (dueOnly) list = list.filter((p) => {
    const st = GardenVitalityEngine.evaluatePlant(p, todayLocal(), state.settings.summerModeAuto).status;
    return st === WateringStatus.OVERDUE || st === WateringStatus.DUE_TODAY;
  });
  return '<div class="card"><h2>Pflanzen & Pflege</h2><div class="muted">' + plantsOf().length + ' Kulturen aktiv • 42 deutsche Vorlagen</div><div class="row"><button class="smallbtn" id="templates">Vorlagen</button><button class="ghost" id="newplant">Neu</button></div><input id="psearch" placeholder="Pflanze, Sorte oder Standort suchen…" value="' + esc(plantQuery) + '"/><label><input type="checkbox" id="dueonly" ' + (dueOnly ? "checked" : "") + '/> Nur Fällige</label></div>'
    + (list.length ? list.map((p) => { const ev = GardenVitalityEngine.evaluatePlant(p, todayLocal(), state.settings.summerModeAuto); return '<div class="card"><b>' + esc(p.name) + '</b> <span class="muted">' + esc(p.variety) + '</span><div class="muted">' + esc(p.location) + ' · ' + esc(ev.statusLabel) + ' · ' + esc(p.status) + '</div><div class="row"><button class="smallbtn" data-water="' + p.id + '">Gießen</button><button class="ghost" data-care="' + p.id + '">Pflege</button><button class="ghost" data-editplant="' + p.id + '">Bearbeiten</button><button class="ghost" data-delplant="' + p.id + '">Löschen</button></div></div>'; }).join("") : '<div class="card muted">Keine passenden Pflanzen gefunden.</div>');
}

function renderBeds() {
  const beds = bedsOf();
  if (!selectedBedId || !beds.some((b) => b.id === selectedBedId)) selectedBedId = beds[0]?.id || null;
  const bed = beds.find((b) => b.id === selectedBedId);
  let grid = "";
  if (bed) {
    const cells = cellsOf(bed.id);
    const analysis = CompanionPlantingEngine.analyzeBedGrid(bed.rows, bed.cols, cells, bed.currentFeederYear);
    grid = '<div class="card"><h3>Interaktiver Beetplan</h3><p class="muted">Tippe auf ein Feld für Kultur, Mischkultur & Fruchtfolge</p><select id="bedsel">' + beds.map((b) => '<option value="' + b.id + '" ' + (b.id === bed.id ? "selected" : "") + '>' + esc(b.name) + '</option>').join("") + '</select><div class="bedgrid" style="grid-template-columns:repeat(' + bed.cols + ',1fr)">'
      + Array.from({ length: bed.rows * bed.cols }, (_, i) => {
        const r = Math.floor(i / bed.cols), c = i % bed.cols;
        const cell = cells.find((x) => x.rowIndex === r && x.colIndex === c);
        return '<button class="cell" data-cell="' + r + ',' + c + '">' + esc(cell ? cell.cropName : "+") + "</button>";
      }).join("") + '</div><p>Harmonie ' + analysis.harmonyScore + '/100 · gut ' + analysis.goodPairs + ' · Konflikte ' + analysis.conflictPairs + '</p><p class="muted">4-Jahres-Fruchtfolge: ' + esc(analysis.nextYearRotationTip) + '</p><div class="muted">Live-Mischkultur-Prüfung</div>' + analysis.findings.slice(0, 8).map((f) => '<div>' + esc(f.cropA) + ' / ' + esc(f.cropB) + ': ' + esc(f.reason) + '</div>').join("") + '</div>';
  } else {
    grid = '<div class="card"><h3>Noch kein Beet angelegt</h3><p class="muted">Erstelle ein Hochbeet oder Freilandbeet mit flexiblem Raster (z. B. 3×4).</p></div>';
  }
  const month = todayLocal().m;
  const sow = plantTemplates.filter((t) => (t.outdoorSowMonths || []).includes(month) || (t.indoorSowMonths || []).includes(month));
  return '<div class="row" style="margin-bottom:8px"><button class="smallbtn" id="newbed">Neues Beet anlegen</button><button class="ghost" id="blueprints">6 Beet-Pläne</button></div>' + grid
    + '<div class="card"><h3>Deutscher 12-Monats-Aussaatkalender</h3><div class="muted">Monat ' + month + '</div>' + sow.map((t) => '<div>' + esc(t.name) + ' · Voranzucht ' + esc((t.indoorSowMonths || []).join(",")) + ' · Freiland ' + esc((t.outdoorSowMonths || []).join(",")) + '</div>').join("") + '</div>'
    + '<div class="card"><h3>Saatgut-Tresor</h3><div class="muted">' + seedsOf().length + ' Sorten • Keimfähigkeit & Tütchen-OCR</div><button class="smallbtn" id="newseed">Neu</button> <button class="ghost" id="seedocr">OCR</button>'
    + (seedsOf().length ? seedsOf().map((s) => '<div class="row"><span>' + esc(s.cropName) + ' ' + esc(s.variety) + ' · ' + esc(s.brand) + ' · MHD ' + s.bestBeforeYear + '</span><button class="ghost" data-delseed="' + s.id + '">Löschen</button></div>').join("") : '<p class="muted">Noch kein Saatgut eingetragen. Scanne ein Saatguttütchen per Offline-OCR oder lege dein Saatgut manuell an.</p>')
    + '<h4>Keimfähigkeits-Richtwerte & Keimprobe</h4>' + GardenKnowledgeLibrary.seedLongevityGuide.map((s) => '<div>' + esc(s.cropName) + ': ' + esc(s.typicalYears) + ' · ' + esc(s.storageHint) + '</div>').join("") + '</div>';
}

function renderHarvest() {
  const an = GardenAnalyticsEngine.buildSummary(plantsOf(), logsOf(), bedsOf(), seedsOf(), harvestsOf(), todayLocal(), state.settings.summerModeAuto);
  return '<div class="card"><h2>Erntebuch</h2><p class="muted">Eigene Erträge in Gramm & Stück</p><button class="smallbtn" id="newharvest">Ernte</button><div>Saison-Gesamt <b>' + fmt1(an.totalHarvestGrams / 1000) + ' kg</b></div><div class="muted">' + an.totalHarvestPieces + ' Stk. (' + harvestsOf().length + '×)</div><div>Top-Ertrags-Kulturen:</div>' + an.topCrops.map((s) => '<div>' + esc(s.cropName) + ' · ' + s.totalGrams + ' g • ' + s.totalPieces + ' Stk.</div>').join("") + (harvestsOf().length ? harvestsOf().map((h) => '<div class="row"><span>' + formatDateDe(localDateFromEpoch(h.harvestedAt)) + ' • ' + esc(h.cropName) + ' • ' + h.weightGrams + ' g • ' + h.pieceCount + ' Stk. • ' + h.qualityRating + '★</span><button class="ghost" data-delharvest="' + h.id + '">Löschen</button></div>').join("") : '<p class="muted">Noch keine Ernten protokolliert.</p>') + '</div>'
    + '<div class="card"><h3>Gartentagebuch</h3><p class="muted">Wachstum, Frost, Boden-pH & Beobachtungen</p><button class="smallbtn" id="newjournal">Eintrag</button>' + (journalOf().length ? journalOf().map((j) => '<div><b>' + esc(j.title) + '</b><div class="muted">' + formatDateDe(localDateFromEpoch(j.recordedAt)) + ' • ' + esc(j.entryType) + '</div><div>' + esc(j.content) + '</div></div>').join("") : '<p class="muted">Noch keine Tagebucheinträge. Halte Blühbeginn, Frostnächte, Boden-pH-Messungen und Fotofortschritte fest.</p>') + '</div>'
    + '<div class="card"><h3>7-Tage-Gieß-Vorschau</h3><div class="row">' + an.wateringForecast7Days.map((d) => '<div class="chip">' + esc(d.label) + ': ' + d.dueCount + '</div>').join("") + '</div><h3>Saatgut-Keimfähigkeits-Radar & Pflege-Serie</h3><div>Frisch ' + an.seedRadar.freshCount + ' · dieses Jahr ' + an.seedRadar.expiringThisYearCount + ' · abgelaufen ' + an.seedRadar.expiredCount + '</div><div>Pflege-Serie: ' + an.careStreakDays + ' Tage · letzte 30 Tage: ' + an.careActionsLast30Days + '</div><h3>Garten-Meilensteine (' + an.milestones.filter((m) => m.achieved).length + '/8)</h3>' + an.milestones.map((m) => '<div>' + (m.achieved ? "✓" : "○") + ' ' + esc(m.title) + ' · ' + esc(m.progressText) + '<div class="muted">' + esc(m.description) + '</div></div>').join("") + '</div>';
}

function toolHome() {
  return '<div class="card"><h2>Werkzeuge, Wissen & Tresor</h2><div class="row">'
    + [["ocr","Saatgut-OCR"],["calc","Rechner"],["doctor","Pflanzendoktor"],["frost","Frost-Wächter"],["extra","Urlaub & Pläne"],["prune","Schnitt & Nützlinge"],["export","Export & Backup"],["design","Design"],["lock","App-Sperre"],["trash","Papierkorb"]].map(([id, label]) => '<button class="ghost" data-tool="' + id + '">' + label + '</button>').join("")
    + '</div></div>';
}

function renderTools() {
  if (toolSection === "home") return toolHome();
  let body = '<button class="ghost" id="toolback">Zurück</button>';
  if (toolSection === "ocr") {
    body += '<div class="card"><h3>Saatgut- & Pflanzenetikett-OCR (100 % Offline)</h3><textarea id="ocrtext" rows="6" placeholder="Erkannten Text einfügen oder scannen">' + esc(ocrText) + '</textarea><div class="row"><button class="smallbtn" id="scan">Kamera</button><button class="ghost" id="parseocr">Auswerten</button></div>'
      + (ocrResult ? '<h4>Erkanntes Ergebnis</h4><div>Kultur: ' + esc(ocrResult.detectedCropName || "—") + '</div><div>Sorte: ' + esc(ocrResult.detectedVariety || "—") + '</div><div>Hersteller: ' + esc(ocrResult.detectedBrand || "—") + '</div><div>Keimfähig / MHD bis: ' + esc(ocrResult.bestBeforeYear || "—") + '</div><div>Pflanzabstand: ' + esc(ocrResult.spacingCm ?? "—") + ' cm</div><div>Saattiefe: ' + esc(ocrResult.sowingDepthCm ?? "—") + ' cm</div><div>NPK-Verhältnis: ' + esc(ocrResult.npkRatio || "—") + '</div><button class="smallbtn" id="ocrseed">Als Saatgut</button> <button class="ghost" id="ocrplant">Als Pflanze</button> <button class="ghost" id="ocrdrop">Scan verwerfen</button>' : "") + '</div>';
  } else if (toolSection === "calc") {
    const vol = GardenCalculators.calculateRaisedBedVolume(calc.l, calc.w, calc.h);
    const irr = GardenCalculators.calculateIrrigationNeed(calc.area, calc.weather, calc.mulched, calc.rain);
    const sp = GardenCalculators.calculateSeedSpacing(calc.l, calc.w, calc.row, calc.plant);
    const fert = GardenCalculators.calculateFertilizerDose(calc.can, calc.ml, calc.cans, calc.ph, calc.target);
    const comp = GardenCalculators.calculateCompostAndMulch(calc.green, calc.brown, calc.mulchArea, calc.mulchDepth);
    body += '<div class="card"><h3>Hochbeet- & Kübel-Erdvolumen (4-Schichten)</h3><div class="grid2"><label>L cm<input data-calc="l" type="number" value="' + calc.l + '"></label><label>B cm<input data-calc="w" type="number" value="' + calc.w + '"></label><label>H cm<input data-calc="h" type="number" value="' + calc.h + '"></label></div><p>Gesamtvolumen: ' + fmt1(vol.totalLiters) + ' L</p><p>Säcke: ca. ' + vol.bags40L + '× 40-L-Sack oder ' + vol.bags70L + '× 70-L-Sack</p><div>1. Grober Ast-/Strauchschnitt: ' + Math.trunc(vol.layerBranchesLiters) + ' L</div><div>2. Laub / Rasensoden / Häcksel: ' + Math.trunc(vol.layerLeavesSodLiters) + ' L</div><div>3. Reifer Kompost: ' + Math.trunc(vol.layerCompostLiters) + ' L</div><div>4. Pflanz- & Gartenerde: ' + Math.trunc(vol.layerTopSoilLiters) + ' L</div></div>'
      + '<div class="card"><h3>Gießwasser- & Regentonnen-Rechner</h3><label>Beetfläche m²<input data-calc="area" type="number" value="' + calc.area + '"></label><label>Regentonne L<input data-calc="rain" type="number" value="' + calc.rain + '"></label><label><input data-calc="mulched" type="checkbox" ' + (calc.mulched ? "checked" : "") + '/> Beete gemulcht (spart ~28 %)</label><p>Tagesbedarf: ' + fmt1(irr.dailyLiters) + ' L · Wochenbedarf: ' + fmt1(irr.weeklyLiters) + ' L</p></div>'
      + '<div class="card"><h3>Saatgut- & Pflanzabstand-Rechner</h3><div class="grid2"><label>Reihen cm<input data-calc="row" type="number" value="' + calc.row + '"></label><label>Pflanze cm<input data-calc="plant" type="number" value="' + calc.plant + '"></label></div><p>' + sp.rowCount + ' Reihen · ' + sp.plantsPerRow + ' Pflanzen/Reihe · ' + sp.totalPlants + ' Pflanzen · ' + sp.recommendedSeedsWithReserve + ' Samen mit Reserve</p></div>'
      + '<div class="card"><h3>Flüssigdünger- & pH-Kalk-Rechner</h3><div class="grid2"><label>Kanne L<input data-calc="can" type="number" value="' + calc.can + '"></label><label>ml / Liter<input data-calc="ml" type="number" value="' + calc.ml + '"></label><label>Kannen<input data-calc="cans" type="number" value="' + calc.cans + '"></label><label>Ist-pH<input data-calc="ph" type="number" step="0.1" value="' + calc.ph + '"></label><label>Ziel-pH<input data-calc="target" type="number" step="0.1" value="' + calc.target + '"></label></div><p>Pro Gießkanne: ' + fmt1(fert.mlPerCan) + ' ml · ' + fmt1(fert.capsPerCan) + ' Kappen</p><p>' + esc(fert.note) + '</p></div>'
      + '<div class="card"><h3>Kompost-C:N- & Mulch-Rechner</h3><div class="grid2"><label>Grün (Eimer)<input data-calc="green" type="number" value="' + calc.green + '"></label><label>Braun (Eimer)<input data-calc="brown" type="number" value="' + calc.brown + '"></label></div><p>Geschätztes C:N-Verhältnis: ' + fmt1(comp.estimatedCnRatio) + '</p><p>' + esc(comp.statusLabel) + '</p><p>Mulch-Volumen: ' + Math.trunc(comp.mulchLitersNeeded) + ' Liter</p></div>'
      + '<div class="card"><h3>Mischkultur (30)</h3>' + CompanionPlantingEngine.profiles.map((p) => '<div><b>' + esc(p.name) + '</b> · ' + esc(CompanionPlantingEngine.familyLabel(p.plantFamily)) + '<div class="muted">' + esc(p.benefitNote) + '</div></div>').join("") + '</div>'
      + '<div class="card"><h3>Schädlinge & Pilze (18)</h3>' + GardenKnowledgeLibrary.pestAndDiseaseGuides.map((g) => '<div><b>' + esc(g.name) + '</b><div class="muted">' + esc(g.symptoms) + '</div></div>').join("") + '</div>';
  } else if (toolSection === "doctor") {
    const diags = GardenPlantDoctorEngine.diagnose(doctorSel, doctorCrop);
    const soilRes = GardenPlantDoctorEngine.evaluateSoilFingerTest(soil.grit, soil.roll, soil.stick, soil.humus);
    body += '<div class="card"><h3>Offline-Pflanzendoktor (Symptom-Check)</h3><input id="doccrop" placeholder="Betroffene Kultur (optional, z. B. Tomate, Monstera)" value="' + esc(doctorCrop) + '"/>'
      + Object.values(PlantSymptom).map((s) => '<button class="chip ' + (doctorSel.has(s.id) ? "on" : "") + '" data-sym="' + s.id + '">' + esc(s.label) + '</button>').join("")
      + '<div><button class="ghost" id="symreset">Auswahl zurücksetzen</button></div>'
      + (diags.length ? diags.map((d) => '<div><b>' + esc(d.guide.name) + '</b> · ' + d.confidencePercent + ' %<div>Passende Symptome: ' + esc(d.matchedSymptoms.join(", ")) + '</div><div>Typische Kulturen: ' + esc(d.guide.affectedCrops) + '</div><div>Soforthilfe (Bio): ' + esc(d.guide.organicAction) + '</div><div>Vorbeugung: ' + esc(d.guide.prevention) + '</div></div>').join("") : '<p class="muted">Keine eindeutige Übereinstimmung</p>') + '</div>'
      + '<div class="card"><h3>Boden-Fingerprobe (4-Schritte-Test)</h3>'
      + '<label><input type="checkbox" data-soil="grit" ' + (soil.grit ? "checked" : "") + '/> Knirscht sandig</label><br>'
      + '<label><input type="checkbox" data-soil="roll" ' + (soil.roll ? "checked" : "") + '/> Lässt sich rollen</label><br>'
      + '<label><input type="checkbox" data-soil="stick" ' + (soil.stick ? "checked" : "") + '/> Klebt stark</label><br>'
      + '<label><input type="checkbox" data-soil="humus" ' + (soil.humus ? "checked" : "") + '/> Dunkel krümeliger Humus</label>'
      + '<p>Ergebnis: ' + esc(soilRes.soilTypeName) + '</p><p>Wasserhaushalt: ' + esc(soilRes.waterRetention) + '</p>' + soilRes.improvementTips.map((t) => '<div>• ' + esc(t) + '</div>').join("") + '<p>Besonders geeignet für: ' + esc(soilRes.idealCrops) + '</p></div>'
      + '<div class="card"><h3>5 eigene Substrat- & Erdmischungen (torffrei)</h3>' + GardenPlantDoctorEngine.substrateRecipes.map((r) => '<div><b>' + esc(r.name) + '</b><div class="muted">' + esc(r.useCase) + '</div>' + r.components.map((c) => '<div> • ' + esc(c) + '</div>').join("") + '<div>Tipp: ' + esc(r.tip) + '</div></div>').join("") + '</div>'
      + '<div class="card"><h3>Balkon- & Kübel-Mindestgrößen (12 Kulturen)</h3>' + GardenPlantDoctorEngine.containerSizeGuides.map((g) => '<div><b>' + esc(g.cropName) + '</b> · ' + g.minVolumeLiters + ' L · ' + g.minDepthCm + ' cm<div class="muted">' + esc(g.plantsPerPot) + ' — ' + esc(g.tip) + '</div></div>').join("") + '</div>';
  } else if (toolSection === "frost") {
    const frost = GardenFrostAndWeatherRuleEngine.assessFrostRisk(plantsOf(), frostTemp);
    const cd = GardenFrostAndWeatherRuleEngine.buildHarvestCountdowns(plantsOf(), todayLocal());
    body += '<div class="card"><h3>Frost- & Überwinterungs-Wächter</h3><label>Erwartete Nachttemperatur °C<input id="frosttemp" type="number" value="' + frostTemp + '"></label><p>' + esc(frost.overallHeadline) + '</p><h4>Sofort schützen / reinholen (' + frost.criticalPlants.length + ')</h4>' + frost.criticalPlants.map((a) => '<div>' + esc(a.plant.name) + ' (' + esc(a.plant.location) + ')<div class="muted">' + esc(a.actionHint) + '</div></div>').join("") + '<h4>Vlies bereithalten / Grenzbereich (' + frost.warningPlants.length + ')</h4>' + frost.warningPlants.map((a) => '<div>' + esc(a.plant.name) + '</div>').join("") + '</div>'
      + '<div class="card"><h3>Saison-Ernte-Countdown (' + cd.length + ' Kulturen)</h3>' + cd.map((c) => '<div>' + esc(c.plant.name) + ' · noch ' + c.daysRemaining + ' Tage · ' + c.progressPercent + ' % · ' + esc(c.estimatedDateLabel) + '</div>').join("") + '</div>';
  } else if (toolSection === "extra") {
    const plan = GardenPreservationAndSeasonalEngine.generateVacationPlan(plantsOf(), vacationDays, undefined, vacationHot);
    body += '<div class="card"><h3>Urlaubs-Gießplan für deine Vertretung</h3><label>Tage<input id="vacdays" type="number" value="' + vacationDays + '"></label><label><input id="vachot" type="checkbox" ' + (vacationHot ? "checked" : "") + '/> Hochsommer-Modus (kürzere Abstände)</label><p>Geschätzter Wasserbedarf: ca. ' + fmt1(plan.totalEstimatedLiters) + ' L</p><button class="smallbtn" id="sharevac">Urlaubsplan an Gießvertretung teilen</button>' + (plantsOf().length ? plan.dailySchedule.map((d) => '<div><b>Tag ' + d.dayNumber + ' — ' + esc(d.dateLabel) + '</b>' + d.plantsToWater.map((p) => '<div>• ' + esc(p) + '</div>').join("") + '</div>').join("") : '<p class="muted">Keine aktiven Pflanzen im gewählten Garten.</p>') + '<h4>Vorbereitung vor Abreise:</h4>' + plan.prepChecklist.map((i) => '<div>• ' + esc(i) + '</div>').join("") + '</div>'
      + '<div class="card"><h3>6 Beet-Pläne</h3>' + GardenPreservationAndSeasonalEngine.bedBlueprints.map((bp) => '<div><b>' + esc(bp.name) + '</b><div class="muted">' + esc(bp.subtitle) + '</div><button class="smallbtn" data-bp="' + bp.id + '">Als fertiges Beet übernehmen</button></div>').join("") + '</div>'
      + '<div class="card"><h3>Traditionelle Bio-Pflanzenjauchen & Hausmittel (unverbindliche Orientierung):</h3>' + GardenPreservationAndSeasonalEngine.organicTonics.map((t) => '<div><b>' + esc(t.name) + '</b><div>' + esc(t.purpose) + '</div><div>Zutaten: ' + esc(t.ingredients) + '</div><div>Herstellung: ' + esc(t.preparation) + '</div><div>Anwendung: ' + esc(t.dilutionAndUse) + '</div></div>').join("") + '</div>';
  } else if (toolSection === "prune") {
    body += '<div class="card"><h3>Schnitt & Stecklinge (16)</h3>' + GardenFrostAndPruningLibrary.pruningGuides.map((g) => '<div><b>' + esc(g.plantName) + '</b><div>Beste Zeit: ' + esc(g.bestMonths) + '</div><div>Technik: ' + esc(g.technique) + '</div><div>Häufiger Fehler: ' + esc(g.commonMistake) + '</div></div>').join("") + '</div>'
      + '<div class="card"><h3>Nützlings-Radar (10)</h3>' + GardenFrostAndPruningLibrary.beneficialInsects.map((b) => '<div><b>' + esc(b.name) + '</b><div>Hilft gegen / Nutzen: ' + esc(b.helpsAgainst) + '</div><div>Anlocken & fördern: ' + esc(b.howToAttract) + '</div><div>Bitte vermeiden: ' + esc(b.avoidHint) + '</div></div>').join("") + '</div>';
  } else if (toolSection === "export") {
    body += '<div class="card"><h3>Export & Berichte</h3><button class="smallbtn" id="csv">Excel-CSV</button> <button class="ghost" id="share">Garten-Status teilen</button><h3>Verschlüsseltes Backup (.gpbak • AES-256-GCM)</h3><input id="bkpw" type="password" placeholder="Backup-Passwort (mind. 6 Zeichen)"/><button class="smallbtn" id="bkexp">Backup sichern</button> <label class="ghost">Wiederherstellen<input id="bkimp" type="file" accept=".gpbak,application/octet-stream" hidden></label></div>';
  } else if (toolSection === "design") {
    body += '<div class="card"><h3>Design & 6 botanische Farbwelten</h3>' + COLOR_WORLDS.map((w) => '<button class="chip ' + (state.settings.colorWorld === w.id ? "on" : "") + '" data-world="' + w.id + '">' + esc(w.name) + '</button>').join("") + '<label><input type="checkbox" id="dark" ' + (state.settings.darkMode ? "checked" : "") + '/> Dunkles Design</label><br><label><input type="checkbox" id="summer" ' + (state.settings.summerModeAuto ? "checked" : "") + '/> Winter-Gießintervall automatisch</label><br><button class="ghost" id="demo2">Weiteren Beispiel-Garten anlegen</button></div>'
      + '<div class="card"><h3>Gärten</h3>' + state.gardens.filter((g) => !g.isDeleted).map((g) => '<div class="row"><button class="ghost" data-garden="' + g.id + '">' + esc(g.name) + (g.id === gid() ? " ✓" : "") + '</button></div>').join("") + '</div>';
  } else if (toolSection === "lock") {
    body += '<div class="card"><h3>App-Sperre & Datenschutz</h3><input id="newpin" type="password" inputmode="numeric" placeholder="Neue PIN (4–8 Ziffern)"/><button class="smallbtn" id="lockon">Sperre aktivieren</button> <button class="ghost" id="lockoff">Deaktivieren</button><label><input type="checkbox" id="privacy" ' + (state.settings.flagSecureEnabled ? "checked" : "") + '/> Datenschutz-Bildschirm</label></div>';
  } else if (toolSection === "trash") {
    const deleted = [
      ...state.plants.filter((p) => p.isDeleted).map((p) => ["plant", p.id, p.name]),
      ...state.seeds.filter((p) => p.isDeleted).map((p) => ["seed", p.id, p.cropName]),
      ...state.harvests.filter((p) => p.isDeleted).map((p) => ["harvest", p.id, p.cropName]),
      ...state.journal.filter((p) => p.isDeleted).map((p) => ["journal", p.id, p.title]),
    ];
    body += '<div class="card"><h3>Papierkorb (' + deleted.length + ' Elemente)</h3><p class="muted">Gelöschte Einträge lassen sich wiederherstellen oder dauerhaft entfernen.</p>' + deleted.map((d) => '<div class="row"><span>' + esc(d[2]) + '</span><button class="smallbtn" data-restore="' + d[0] + ':' + d[1] + '">Wiederherstellen</button><button class="ghost" data-purge="' + d[0] + ':' + d[1] + '">Endgültig</button></div>').join("") + '</div>';
  }
  return body;
}

function render() {
  applyTheme();
  const app = document.getElementById("app");
  if (!state.settings.onboardingDone) {
    app.innerHTML = renderOnboarding();
    document.getElementById("demo").onclick = () => { createGarden(true); render(); };
    document.getElementById("empty").onclick = () => { createGarden(false); render(); };
    return;
  }
  if (locked) {
    app.innerHTML = renderLock();
    document.getElementById("unlock").onclick = async () => {
      const pin = document.getElementById("pin").value;
      if (await hashPin(pin) === state.settings.pinHash) { locked = false; render(); }
      else toast("PIN falsch");
    };
    document.getElementById("bio").onclick = async () => {
      try {
        const res = await Native?.authenticate?.({ reason: "GartenPilot entsperren" });
        if (res?.ok) { locked = false; render(); }
      } catch { toast("Biometrie nicht verfügbar"); }
    };
    return;
  }
  const titles = ["Cockpit", "Pflanzen", "Beete", "Ernte", "Werkzeug"];
  const body = tab === 0 ? renderCockpit() : tab === 1 ? renderPlants() : tab === 2 ? renderBeds() : tab === 3 ? renderHarvest() : renderTools();
  app.innerHTML = '<header class="topbar"><div><h1>GartenPilot</h1><div class="topbar-sub">' + esc(garden()?.name || "") + ' · ' + titles[tab] + '</div></div></header><main class="content">' + body + '</main><nav class="tabbar">' + titles.map((t, i) => '<button class="' + (tab === i ? "active" : "") + '" data-tab="' + i + '">' + t + '</button>').join("") + '</nav>';
  wire();
}

function plantForm(existing) {
  const p = existing || {};
  openModal('<h3>' + (existing ? "Pflanze bearbeiten" : "Neue Pflanze") + '</h3><label>Name<input id="pn" value="' + esc(p.name || "") + '"></label><label>Sorte (optional)<input id="pv" value="' + esc(p.variety || "") + '"></label><label>Gießen (T.)<input id="pw" type="number" value="' + (p.waterIntervalDays || 3) + '"></label><label>Winter (T.)<input id="pwi" type="number" value="' + (p.winterWaterIntervalDays || 7) + '"></label><label>Anzahl<input id="pq" type="number" value="' + (p.quantity || 1) + '"></label><label>Notizen / Pflegetipp<textarea id="pno">' + esc(p.notes || "") + '</textarea></label><button class="smallbtn" id="psave">Speichern</button> <button class="ghost" id="pcancel">Abbrechen</button>', () => {
    document.getElementById("pcancel").onclick = closeModal;
    document.getElementById("psave").onclick = () => {
      const name = document.getElementById("pn").value.trim();
      if (!name) return toast("Name fehlt");
      if (existing) {
        existing.name = name;
        existing.variety = document.getElementById("pv").value;
        existing.waterIntervalDays = Number(document.getElementById("pw").value) || 3;
        existing.winterWaterIntervalDays = Number(document.getElementById("pwi").value) || 7;
        existing.quantity = Number(document.getElementById("pq").value) || 1;
        existing.notes = document.getElementById("pno").value;
      } else {
        state.plants.push({ id: allocId(state), gardenId: gid(), name, variety: document.getElementById("pv").value, botanicalName: "", category: "GEMUESE", location: "HOCHBEET", plantFamily: "SONSTIGE", feederClass: "MITTELZEHRER", lightNeed: "SONNIG", waterNeed: "MITTEL", waterIntervalDays: Number(document.getElementById("pw").value) || 3, winterWaterIntervalDays: Number(document.getElementById("pwi").value) || 7, fertilizeIntervalDays: 14, lastWateredAt: Date.now(), plantedAt: Date.now(), expectedHarvestDays: 75, quantity: Number(document.getElementById("pq").value) || 1, minTempCelsius: 5, status: "AKTIV", notes: document.getElementById("pno").value, isDeleted: false });
      }
      persist(); closeModal(); render();
    };
  });
}

function wire() {
  document.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => { tab = Number(b.dataset.tab); if (tab === 4) toolSection = "home"; haptic(); render(); });
  document.querySelectorAll("[data-water]").forEach((b) => b.onclick = () => { const p = state.plants.find((x) => x.id === Number(b.dataset.water)); if (p) waterPlant(p); render(); });
  const wa = document.getElementById("waterall");
  if (wa) wa.onclick = () => {
    plantsOf().forEach((p) => {
      const st = GardenVitalityEngine.evaluatePlant(p, todayLocal(), state.settings.summerModeAuto).status;
      if (st === WateringStatus.OVERDUE || st === WateringStatus.DUE_TODAY) waterPlant(p);
    });
    render();
  };
  document.querySelectorAll("[data-check]").forEach((c) => c.onchange = () => { const item = state.checklists.find((x) => x.id === Number(c.dataset.check)); if (item) item.isDone = c.checked; persist(); });
  const ps = document.getElementById("psearch");
  if (ps) ps.oninput = () => { plantQuery = ps.value; render(); const n = document.getElementById("psearch"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };
  const du = document.getElementById("dueonly");
  if (du) du.onchange = () => { dueOnly = du.checked; render(); };
  const np = document.getElementById("newplant");
  if (np) np.onclick = () => plantForm(null);
  document.querySelectorAll("[data-editplant]").forEach((b) => b.onclick = () => plantForm(state.plants.find((p) => p.id === Number(b.dataset.editplant))));
  document.querySelectorAll("[data-delplant]").forEach((b) => b.onclick = () => { const p = state.plants.find((x) => x.id === Number(b.dataset.delplant)); if (p) { p.isDeleted = true; p.deletedAt = Date.now(); persist(); render(); } });
  document.querySelectorAll("[data-care]").forEach((b) => b.onclick = () => {
    const p = state.plants.find((x) => x.id === Number(b.dataset.care));
    openModal('<h3>Schnellpflege protokollieren</h3><select id="ctype"><option>GIESSEN</option><option>DUENGEN</option><option>SCHNEIDEN</option><option>UMTOPFEN</option><option>BESPRUEHEN</option><option>SCHAEDLINGSCHECK</option><option>MULCHEN</option></select><button class="smallbtn" id="csave">Speichern</button>', () => {
      document.getElementById("csave").onclick = () => {
        const careType = document.getElementById("ctype").value;
        if (careType === "GIESSEN") p.lastWateredAt = Date.now();
        if (careType === "DUENGEN") p.lastFertilizedAt = Date.now();
        state.careLogs.push({ id: allocId(state), gardenId: p.gardenId, plantId: p.id, plantName: p.name, careType, amountNote: "", performedAt: Date.now(), notes: "", isDeleted: false });
        persist(); closeModal(); render();
      };
    });
  });
  const tpl = document.getElementById("templates");
  if (tpl) tpl.onclick = () => {
    openModal('<h3>42 deutsche Pflanzen-Vorlagen</h3><input id="tq" placeholder="Suchen (z. B. Tomate, Monstera)…"><div id="tlist">' + plantTemplates.map((t) => '<button class="ghost" data-tpl="' + t.key + '" style="display:block;width:100%;text-align:left;margin:4px 0">' + esc(t.name) + '</button>').join("") + '</div><button class="ghost" id="tclose">Schließen</button>', () => {
      document.getElementById("tclose").onclick = closeModal;
      document.querySelectorAll("[data-tpl]").forEach((b) => b.onclick = () => {
        const t = GardenTemplates.findTemplate(b.dataset.tpl);
        state.plants.push({ id: allocId(state), gardenId: gid(), name: t.name, variety: "", botanicalName: t.botanicalName, category: t.category, location: t.defaultLocation, plantFamily: t.plantFamily, feederClass: t.feederClass, lightNeed: t.lightNeed, waterNeed: t.waterNeed, waterIntervalDays: t.waterIntervalDays, winterWaterIntervalDays: t.winterWaterIntervalDays, fertilizeIntervalDays: t.fertilizeIntervalDays, lastWateredAt: Date.now(), plantedAt: Date.now(), expectedHarvestDays: t.expectedHarvestDays, quantity: 1, minTempCelsius: t.minTempCelsius, status: "AKTIV", notes: t.careTip, templateKey: t.key, isDeleted: false });
        persist(); closeModal(); render();
      });
    });
  };
  const nb = document.getElementById("newbed");
  if (nb) nb.onclick = () => openModal('<h3>Neues Beet anlegen</h3><label>Beetname<input id="bn" value="Hochbeet"></label><label>Länge cm<input id="bl" type="number" value="200"></label><label>Breite cm<input id="bw" type="number" value="100"></label><label>Zeilen (2–6)<input id="br" type="number" value="3"></label><label>Spalten (2–6)<input id="bc" type="number" value="4"></label><button class="smallbtn" id="bsave">Anlegen</button> <button class="ghost" id="bcancel">Abbrechen</button>', () => {
    document.getElementById("bcancel").onclick = closeModal;
    document.getElementById("bsave").onclick = () => {
      const id = allocId(state);
      state.beds.push({ id, gardenId: gid(), name: document.getElementById("bn").value || "Beet", bedType: "HOCHBEET", lengthCm: Number(document.getElementById("bl").value) || 200, widthCm: Number(document.getElementById("bw").value) || 100, rows: Math.min(6, Math.max(2, Number(document.getElementById("br").value) || 3)), cols: Math.min(6, Math.max(2, Number(document.getElementById("bc").value) || 4)), currentFeederYear: 1, soilPh: 6.5, notes: "", isDeleted: false });
      selectedBedId = id; persist(); closeModal(); render();
    };
  });
  const bedsel = document.getElementById("bedsel");
  if (bedsel) bedsel.onchange = () => { selectedBedId = Number(bedsel.value); render(); };
  document.querySelectorAll("[data-cell]").forEach((b) => b.onclick = () => {
    const [r, c] = b.dataset.cell.split(",").map(Number);
    openModal('<h3>Feld (Z' + (r + 1) + ' / S' + (c + 1) + ') bepflanzen</h3>' + CompanionPlantingEngine.profiles.map((p) => '<button class="ghost" data-crop="' + p.key + '">' + esc(p.name) + '</button> ').join("") + '<div><button class="ghost" id="clearcell">Feld leeren</button></div>', () => {
      const setCell = (key) => {
        state.bedCells = state.bedCells.filter((x) => !(x.bedId === selectedBedId && x.rowIndex === r && x.colIndex === c));
        if (key) {
          const prof = CompanionPlantingEngine.findProfile(key);
          state.bedCells.push({ id: allocId(state), bedId: selectedBedId, rowIndex: r, colIndex: c, cropKey: key, cropName: prof?.name || key, feederClass: prof?.feederClass || "MITTELZEHRER", plantFamily: prof?.plantFamily || "SONSTIGE" });
        }
        persist(); closeModal(); render();
      };
      document.querySelectorAll("[data-crop]").forEach((x) => x.onclick = () => setCell(x.dataset.crop));
      document.getElementById("clearcell").onclick = () => setCell(null);
    });
  });
  const applyBp = (id) => {
    const bp = GardenPreservationAndSeasonalEngine.bedBlueprints.find((b) => b.id === id);
    const bedId = allocId(state);
    state.beds.push({ id: bedId, gardenId: gid(), name: bp.name, bedType: bp.bedType, lengthCm: bp.lengthCm, widthCm: bp.widthCm, rows: bp.rows, cols: bp.cols, currentFeederYear: bp.feederYear, soilPh: 6.5, notes: bp.subtitle, isDeleted: false });
    for (const c of bp.cells) {
      const prof = CompanionPlantingEngine.findProfile(c.cropKey);
      state.bedCells.push({ id: allocId(state), bedId, rowIndex: c.row, colIndex: c.col, cropKey: c.cropKey, cropName: prof?.name || c.cropKey, feederClass: prof?.feederClass || "MITTELZEHRER", plantFamily: prof?.plantFamily || "SONSTIGE" });
    }
    selectedBedId = bedId; persist(); closeModal(); tab = 2; render();
  };
  const bps = document.getElementById("blueprints");
  if (bps) bps.onclick = () => { toolSection = "extra"; tab = 4; render(); };
  document.querySelectorAll("[data-bp]").forEach((b) => b.onclick = () => applyBp(b.dataset.bp));
  const ns = document.getElementById("newseed");
  if (ns) ns.onclick = () => openModal('<h3>Saatgut</h3><label>Kultur (z. B. Tomate)<input id="sc"></label><label>Sorte<input id="sv"></label><label>Hersteller / Marke<input id="sb"></label><label>MHD-Jahr<input id="sy" type="number" value="2028"></label><button class="smallbtn" id="ssave">Speichern</button>', () => {
    document.getElementById("ssave").onclick = () => {
      state.seeds.push({ id: allocId(state), gardenId: gid(), cropName: document.getElementById("sc").value || "Saatgut", variety: document.getElementById("sv").value, brand: document.getElementById("sb").value, category: "GEMUESE", packetCount: 1, remainingPercent: 100, purchaseYear: 2026, bestBeforeYear: Number(document.getElementById("sy").value) || 2028, isDeleted: false });
      persist(); closeModal(); render();
    };
  });
  document.querySelectorAll("[data-delseed]").forEach((b) => b.onclick = () => { const s = state.seeds.find((x) => x.id === Number(b.dataset.delseed)); if (s) { s.isDeleted = true; persist(); render(); } });
  const nh = document.getElementById("newharvest");
  if (nh) nh.onclick = () => openModal('<h3>Ernte protokollieren</h3><label>Kultur / Sorte<input id="hc"></label><label>Gewicht (g)<input id="hg" type="number" value="0"></label><label>Stück<input id="hp" type="number" value="0"></label><label>Qualität / Geschmack<input id="hq" type="number" min="1" max="5" value="5"></label><button class="smallbtn" id="hsave">Speichern</button>', () => {
    document.getElementById("hsave").onclick = () => {
      state.harvests.push({ id: allocId(state), gardenId: gid(), cropName: document.getElementById("hc").value || "Ernte", category: "GEMUESE", weightGrams: Number(document.getElementById("hg").value) || 0, pieceCount: Number(document.getElementById("hp").value) || 0, qualityRating: Number(document.getElementById("hq").value) || 5, harvestedAt: Date.now(), notes: "", isDeleted: false });
      persist(); closeModal(); render();
    };
  });
  document.querySelectorAll("[data-delharvest]").forEach((b) => b.onclick = () => { const h = state.harvests.find((x) => x.id === Number(b.dataset.delharvest)); if (h) { h.isDeleted = true; persist(); render(); } });
  const nj = document.getElementById("newjournal");
  if (nj) nj.onclick = () => openModal('<h3>Neuer Tagebucheintrag</h3><label>Titel<input id="jt"></label><label>Beobachtung / Notiz<textarea id="jc"></textarea></label><button class="smallbtn" id="jsave">Speichern</button>', () => {
    document.getElementById("jsave").onclick = () => {
      state.journal.push({ id: allocId(state), gardenId: gid(), title: document.getElementById("jt").value || "Eintrag", entryType: "BEOBACHTUNG", content: document.getElementById("jc").value, recordedAt: Date.now(), isDeleted: false });
      persist(); closeModal(); render();
    };
  });
  document.querySelectorAll("[data-tool]").forEach((b) => b.onclick = () => { toolSection = b.dataset.tool; render(); });
  const back = document.getElementById("toolback");
  if (back) back.onclick = () => { toolSection = "home"; render(); };
  document.querySelectorAll("[data-calc]").forEach((el) => el.onchange = () => { calc[el.dataset.calc] = el.type === "checkbox" ? el.checked : Number(el.value); render(); });
  document.querySelectorAll("[data-sym]").forEach((b) => b.onclick = () => { const id = b.dataset.sym; if (doctorSel.has(id)) doctorSel.delete(id); else doctorSel.add(id); render(); });
  const sr = document.getElementById("symreset");
  if (sr) sr.onclick = () => { doctorSel = new Set(); render(); };
  const dc = document.getElementById("doccrop");
  if (dc) dc.onchange = () => { doctorCrop = dc.value; render(); };
  document.querySelectorAll("[data-soil]").forEach((el) => el.onchange = () => { soil[el.dataset.soil] = el.checked; render(); });
  const ft = document.getElementById("frosttemp");
  if (ft) ft.onchange = () => { frostTemp = Number(ft.value); render(); };
  const vd = document.getElementById("vacdays");
  if (vd) vd.onchange = () => { vacationDays = Number(vd.value) || 7; render(); };
  const vh = document.getElementById("vachot");
  if (vh) vh.onchange = () => { vacationHot = vh.checked; render(); };
  const sv = document.getElementById("sharevac");
  if (sv) sv.onclick = () => shareFile("GartenPilot-Urlaubsplan.txt", GardenPreservationAndSeasonalEngine.generateVacationPlan(plantsOf(), vacationDays, undefined, vacationHot).shareableText, "Urlaubs-Gießplan");
  const parse = document.getElementById("parseocr");
  if (parse) parse.onclick = () => { ocrText = document.getElementById("ocrtext").value; ocrResult = GardenOcrParser.parse(ocrText); render(); };
  const scan = document.getElementById("scan");
  if (scan) scan.onclick = async () => {
    try {
      const shot = await Native?.scanDocument?.();
      const page = shot?.pages?.[0];
      if (!page) return toast("Kein Scan");
      const rec = await Native.recognize({ data: page });
      ocrText = rec?.text || "";
      ocrResult = GardenOcrParser.parse(ocrText);
      render();
    } catch { toast("Scanner nur auf dem iPhone verfügbar. Text kann eingefügt werden."); }
  };
  const ocrseed = document.getElementById("ocrseed");
  if (ocrseed) ocrseed.onclick = () => {
    state.seeds.push({ id: allocId(state), gardenId: gid(), cropName: ocrResult.detectedCropName || "Saatgut", variety: ocrResult.detectedVariety || "", brand: ocrResult.detectedBrand || "", category: "GEMUESE", packetCount: 1, remainingPercent: 100, bestBeforeYear: ocrResult.bestBeforeYear || 2028, spacingCm: ocrResult.spacingCm || 30, sowingDepthCm: ocrResult.sowingDepthCm || 1, isHeirloomOrganic: !!ocrResult.isOrganic, ocrRawText: ocrText, isDeleted: false });
    persist(); toast("Saatgut gespeichert");
  };
  const ocrplant = document.getElementById("ocrplant");
  if (ocrplant) ocrplant.onclick = () => {
    state.plants.push({ id: allocId(state), gardenId: gid(), name: ocrResult.detectedCropName || "Pflanze", variety: ocrResult.detectedVariety || "", category: "GEMUESE", location: "HOCHBEET", waterIntervalDays: 3, winterWaterIntervalDays: 7, fertilizeIntervalDays: 14, lastWateredAt: Date.now(), plantedAt: Date.now(), expectedHarvestDays: 75, quantity: 1, minTempCelsius: 5, status: "AKTIV", notes: "", isDeleted: false });
    persist(); toast("Pflanze gespeichert");
  };
  const od = document.getElementById("ocrdrop");
  if (od) od.onclick = () => { ocrResult = null; ocrText = ""; render(); };
  const seedocr = document.getElementById("seedocr");
  if (seedocr) seedocr.onclick = () => { tab = 4; toolSection = "ocr"; render(); };
  const csv = document.getElementById("csv");
  if (csv) csv.onclick = () => {
    const lines = ["Typ;Name;Sorte/Details;Kategorie;Standort/Menge;Intervall/Haltbarkeit;Status/Ertrag"];
    const escCsv = (v) => { const clean = String(v ?? "").replace(/[\r\n]+/g, " "); return (clean.includes(";") || clean.includes('"')) ? '"' + clean.replace(/"/g, '""') + '"' : clean; };
    for (const p of plantsOf()) lines.push(["Pflanze", p.name, p.variety, p.category, p.location, p.waterIntervalDays + " Tage", p.status].map(escCsv).join(";"));
    for (const s of seedsOf()) lines.push(["Saatgut", s.cropName, s.variety, s.category, s.packetCount + " Tütchen (" + s.remainingPercent + "%)", "MHD " + s.bestBeforeYear, s.brand].map(escCsv).join(";"));
    for (const h of harvestsOf()) lines.push(["Ernte", h.cropName, h.notes, h.category, h.weightGrams + " g / " + h.pieceCount + " Stk.", formatDateDe(localDateFromEpoch(h.harvestedAt)), h.qualityRating + "/5"].map(escCsv).join(";"));
    shareFile("GartenPilot_Daten.csv", "\uFEFF" + lines.join("\n") + "\n", "GartenPilot CSV");
  };
  const share = document.getElementById("share");
  if (share) share.onclick = () => {
    const v = vitality();
    const totalKg = harvestsOf().reduce((a, h) => a + h.weightGrams, 0) / 1000;
    const text = "GartenPilot-Status — " + (garden()?.name || "") + "\nVitalität: " + v.totalScore + "/100 (" + v.statusHeadline + ")\nPflanzen aktiv: " + plantsOf().length + " | Heute fällig: " + v.dueTodayCount + " | Überfällig: " + v.overdueCount + "\nSaison-Ernte: " + totalKg.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " kg (" + harvestsOf().length + " Ernten)\nErstellt offline mit GartenPilot v1.0\n";
    shareFile("GartenPilot-Status.txt", text, "GartenPilot");
  };
  const bk = document.getElementById("bkexp");
  if (bk) bk.onclick = async () => {
    try {
      const payload = { formatVersion: 1, appId: "de.gartenpilot.app", exportedAt: Date.now(), gardens: state.gardens, plants: state.plants, careLogs: state.careLogs, beds: state.beds, bedCells: state.bedCells, seeds: state.seeds, harvests: state.harvests, journal: state.journal, checklists: state.checklists };
      const bytes = await GardenBackupManager.encryptPayload(payload, document.getElementById("bkpw").value);
      await shareFile("GartenPilot.gpbak", bytesToBase64(bytes), "GartenPilot Backup", true);
    } catch (e) { toast(e.message || "Backup fehlgeschlagen"); }
  };
  const bi = document.getElementById("bkimp");
  if (bi) bi.onchange = async () => {
    const file = bi.files?.[0];
    if (!file) return;
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const payload = await GardenBackupManager.decryptPayload(buf, document.getElementById("bkpw").value);
      state.gardens = payload.gardens || [];
      state.plants = payload.plants || [];
      state.careLogs = payload.careLogs || [];
      state.beds = payload.beds || [];
      state.bedCells = payload.bedCells || [];
      state.seeds = payload.seeds || [];
      state.harvests = payload.harvests || [];
      state.journal = payload.journal || [];
      state.checklists = payload.checklists || [];
      state.selectedGardenId = state.gardens.find((g) => g.isActive)?.id || state.gardens[0]?.id || null;
      persist(); toast("Backup wiederhergestellt"); render();
    } catch { toast("Backup konnte nicht entschlüsselt werden"); }
  };
  document.querySelectorAll("[data-world]").forEach((b) => b.onclick = () => { state.settings.colorWorld = b.dataset.world; persist(); render(); });
  const dark = document.getElementById("dark");
  if (dark) dark.onchange = () => { state.settings.darkMode = dark.checked; persist(); render(); };
  const summer = document.getElementById("summer");
  if (summer) summer.onchange = () => { state.settings.summerModeAuto = summer.checked; persist(); render(); };
  const demo2 = document.getElementById("demo2");
  if (demo2) demo2.onclick = () => { createGarden(true); render(); };
  document.querySelectorAll("[data-garden]").forEach((b) => b.onclick = () => { state.selectedGardenId = Number(b.dataset.garden); persist(); render(); });
  const lockon = document.getElementById("lockon");
  if (lockon) lockon.onclick = async () => {
    const pin = document.getElementById("newpin").value;
    if (!/^\d{4,8}$/.test(pin)) return toast("PIN muss 4–8 Ziffern haben");
    state.settings.pinHash = await hashPin(pin);
    state.settings.appLockEnabled = true;
    persist(); toast("Sperre aktiviert");
  };
  const lockoff = document.getElementById("lockoff");
  if (lockoff) lockoff.onclick = () => { state.settings.appLockEnabled = false; state.settings.pinHash = ""; persist(); toast("Sperre deaktiviert"); };
  const privacy = document.getElementById("privacy");
  if (privacy) privacy.onchange = async () => { state.settings.flagSecureEnabled = privacy.checked; persist(); try { await Native?.setPrivacy?.({ on: privacy.checked }); } catch {} };
  document.querySelectorAll("[data-restore]").forEach((b) => b.onclick = () => {
    const [kind, id] = b.dataset.restore.split(":");
    const map = { plant: state.plants, seed: state.seeds, harvest: state.harvests, journal: state.journal };
    const item = map[kind].find((x) => x.id === Number(id));
    if (item) item.isDeleted = false;
    persist(); render();
  });
  document.querySelectorAll("[data-purge]").forEach((b) => b.onclick = () => {
    const [kind, id] = b.dataset.purge.split(":");
    if (kind === "plant") state.plants = state.plants.filter((x) => x.id !== Number(id));
    if (kind === "seed") state.seeds = state.seeds.filter((x) => x.id !== Number(id));
    if (kind === "harvest") state.harvests = state.harvests.filter((x) => x.id !== Number(id));
    if (kind === "journal") state.journal = state.journal.filter((x) => x.id !== Number(id));
    persist(); render();
  });
}

render();
