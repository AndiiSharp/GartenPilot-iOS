import {
  zoneTemplates,
  plantTemplates,
  checklistGroups,
  companionProfiles,
  pestAndDiseaseGuides,
  monthlyCalendar,
  seedLongevityGuide,
  bedBlueprints,
  organicTonics,
  pruningGuides,
  beneficialInsects,
} from "./data.js";
import { gzipSync, gunzipSync } from "fflate";

export {
  zoneTemplates,
  plantTemplates,
  checklistGroups,
  companionProfiles,
  pestAndDiseaseGuides,
  monthlyCalendar,
  seedLongevityGuide,
  bedBlueprints,
  organicTonics,
  pruningGuides,
  beneficialInsects,
};

export const COLOR_WORLDS = [
  { id: "WALDMOOS", name: "Waldmoos", tagline: "Tiefes Tannengrün & frisches Limetten-Gold", accent: "#4ADE80", accent2: "#A3E635", bg: "#0B1813", surface: "#13261E", lightBg: "#F4FBF7" },
  { id: "TERRAKOTTA", name: "Terrakotta", tagline: "Sonnenwarmer Ton & mediterranes Oliv", accent: "#FB923C", accent2: "#84CC16", bg: "#1A120E", surface: "#281C16", lightBg: "#FFF8F3" },
  { id: "SALBEI", name: "Salbei", tagline: "Sanftes Kräutergrün & klares Morgengrau", accent: "#6EE7B7", accent2: "#93C5FD", bg: "#101918", surface: "#192625", lightBg: "#F5FAF8" },
  { id: "LAVENDEL", name: "Lavendel", tagline: "Blühender Bauerngarten & Violett-Akzent", accent: "#C084FC", accent2: "#4ADE80", bg: "#14101D", surface: "#1E182B", lightBg: "#FAF7FF" },
  { id: "SMARAGD", name: "Gewächshaus", tagline: "Sattes Smaragd & tropisches Türkis", accent: "#2DD4BF", accent2: "#34D399", bg: "#071A19", surface: "#0F2B29", lightBg: "#F0FDFA" },
  { id: "HERBSTGOLD", name: "Herbstgold", tagline: "Warmes Ernte-Ocker & Kastanienbraun", accent: "#FBBF24", accent2: "#4ADE80", bg: "#19150C", surface: "#262013", lightBg: "#FFFBEB" },
];

export const GardenTemplates = {
  zoneTemplates,
  plantTemplates,
  checklistGroups,
  findTemplate(key) {
    if (key == null) return null;
    return plantTemplates.find((t) => t.key === key) || null;
  },
  findTemplateByName(name) {
    const norm = String(name || "").trim().toLowerCase();
    return plantTemplates.find((it) => {
      const n = it.name.toLowerCase();
      return n.includes(norm) || norm.includes(it.key) || norm.includes(n.split(" ")[0]);
    }) || null;
  },
};

export const GardenKnowledgeLibrary = { pestAndDiseaseGuides, monthlyCalendar, seedLongevityGuide };
export const GardenFrostAndPruningLibrary = { pruningGuides, beneficialInsects };

function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
function roundToInt(n) { return Math.round(n); }

export function localDateFromEpoch(ms) {
  const d = new Date(ms);
  return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
}
export function epochForLocalDate(date) {
  return new Date(date.y, date.m - 1, date.d).getTime();
}
export function ymd(y, m, d) { return { y, m, d }; }
function dateKey(date) { return date.y * 10000 + date.m * 100 + date.d; }
function toUtcDay(date) { return Date.UTC(date.y, date.m - 1, date.d) / 86400000; }
export function daysBetween(a, b) { return Math.round(toUtcDay(b) - toUtcDay(a)); }
export function addDays(date, n) {
  const dt = new Date(Date.UTC(date.y, date.m - 1, date.d + n));
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}
export function todayLocal() {
  const d = new Date();
  return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
}
function pad(n) { return String(n).padStart(2, "0"); }
export function formatDateDe(date) { return pad(date.d) + "." + pad(date.m) + "." + date.y; }
const WEEKDAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
function weekdayShort(date) {
  return WEEKDAYS[new Date(date.y, date.m - 1, date.d).getDay()];
}
function formatGerman1(n) {
  return n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export const WateringStatus = { OVERDUE: "OVERDUE", DUE_TODAY: "DUE_TODAY", SOON: "SOON", FRESH: "FRESH", DORMANT: "DORMANT" };

export const GardenVitalityEngine = {
  isWinterSeason(month) { return [11, 12, 1, 2].includes(month); },
  evaluatePlant(plant, today = todayLocal(), summerModeAuto = true) {
    if (plant.status === "ABGEERNTET") {
      return {
        plant,
        effectiveIntervalDays: plant.waterIntervalDays,
        daysSinceWatered: 0,
        daysUntilDue: 999,
        status: WateringStatus.DORMANT,
        fertilizeDue: false,
        statusLabel: "Abgeerntet",
      };
    }
    const lastWateredDate = localDateFromEpoch(plant.lastWateredAt);
    const daysSince = Math.max(0, daysBetween(lastWateredDate, today));
    const interval = summerModeAuto && this.isWinterSeason(today.m)
      ? Math.max(plant.winterWaterIntervalDays, plant.waterIntervalDays)
      : Math.max(plant.waterIntervalDays, 1);
    const daysUntil = interval - daysSince;
    let status;
    if (plant.status === "RUHEPHASE" && daysUntil > 0) status = WateringStatus.DORMANT;
    else if (daysUntil < 0) status = WateringStatus.OVERDUE;
    else if (daysUntil === 0) status = WateringStatus.DUE_TODAY;
    else if (daysUntil === 1) status = WateringStatus.SOON;
    else status = WateringStatus.FRESH;

    let fertilizeDue = false;
    if (!this.isWinterSeason(today.m)) {
      if (plant.lastFertilizedAt == null) {
        fertilizeDue = daysBetween(localDateFromEpoch(plant.plantedAt), today) >= plant.fertilizeIntervalDays;
      } else {
        fertilizeDue = daysBetween(localDateFromEpoch(plant.lastFertilizedAt), today) >= plant.fertilizeIntervalDays;
      }
    }
    const label = status === WateringStatus.OVERDUE ? (-daysUntil) + " T. überfällig"
      : status === WateringStatus.DUE_TODAY ? "Heute gießen"
      : status === WateringStatus.SOON ? "Morgen fällig"
      : status === WateringStatus.FRESH ? "In " + daysUntil + " Tagen"
      : "Ruhephase";
    return {
      plant,
      effectiveIntervalDays: interval,
      daysSinceWatered: daysSince,
      daysUntilDue: daysUntil,
      status,
      fertilizeDue,
      statusLabel: label,
    };
  },
  calculateVitality(plants, careLogs, beds, bedCells, seeds, harvests, today = todayLocal(), summerModeAuto = true) {
    const activePlants = plants.filter((p) => !p.isDeleted && p.status !== "ABGEERNTET");
    const evals = activePlants.map((p) => this.evaluatePlant(p, today, summerModeAuto));
    const overdue = evals.filter((e) => e.status === WateringStatus.OVERDUE).length;
    const dueToday = evals.filter((e) => e.status === WateringStatus.DUE_TODAY).length;
    const fertDue = evals.filter((e) => e.fertilizeDue).length;

    let wateringScore;
    if (activePlants.length === 0) wateringScore = 20;
    else {
      const penalty = overdue * 12 + dueToday * 4;
      const denom = Math.max(activePlants.length * 10, 10);
      const ratio = clamp(1 - penalty / denom, 0, 1);
      wateringScore = roundToInt(ratio * 35);
    }

    const recentCareCount = careLogs.filter((log) => daysBetween(localDateFromEpoch(log.performedAt), today) <= 14).length;
    let careScore;
    if (activePlants.length === 0) careScore = 12;
    else {
      const baseCare = roundToInt((Math.min(recentCareCount, 10) / 10) * 15);
      const fertBonus = roundToInt(clamp(1 - fertDue / Math.max(activePlants.length, 1), 0, 1) * 10);
      careScore = clamp(baseCare + fertBonus, 0, 25);
    }

    let bedHarmonyAvg;
    if (beds.length === 0) bedHarmonyAvg = 70;
    else {
      const scores = beds.map((bed) => {
        const cells = bedCells.filter((c) => c.bedId === bed.id);
        return CompanionPlantingEngine.analyzeBedGrid(bed.rows, bed.cols, cells, bed.currentFeederYear).harmonyScore;
      });
      bedHarmonyAvg = roundToInt(scores.reduce((a, b) => a + b, 0) / scores.length);
    }
    const expiredSeeds = seeds.filter((s) => s.bestBeforeYear < today.y).length;
    const seedPenalty = Math.min(expiredSeeds * 2, 8);
    const bedAndSeedScore = clamp(roundToInt((bedHarmonyAvg / 100) * 20) - seedPenalty, 0, 20);

    const plantPresence = roundToInt(Math.min(activePlants.length, 8) * 1.5);
    const harvestBonus = Math.min(harvests.length, 4) * 2;
    const seasonScore = clamp(plantPresence + harvestBonus, 0, 20);
    const total = clamp(wateringScore + careScore + bedAndSeedScore + seasonScore, 0, 100);

    const headline = overdue >= 3 ? "Dringend gießen"
      : overdue > 0 ? "Gieß-Nachholbedarf"
      : dueToday > 0 ? "Heute Pflege fällig"
      : total >= 85 ? "Garten in Bestform"
      : total >= 65 ? "Vital & gut gepflegt"
      : "Garten im Aufbau";
    const nextActionHint = overdue > 0 ? overdue + " Pflanze(n) sind überfällig — jetzt in der Gießrunde abhaken."
      : dueToday > 0 ? dueToday + " Pflanze(n) stehen heute zum Gießen an."
      : fertDue > 0 ? fertDue + " Pflanze(n) freuen sich wieder über eine Düngung."
      : activePlants.length === 0 ? "Lege deine ersten Pflanzen aus den Vorlagen an."
      : "Alles im grünen Bereich — ideal für Aussaatkalender, Beetplan oder Erntebuch.";

    return {
      totalScore: total,
      wateringScore,
      careScore,
      bedAndSeedScore,
      seasonActivityScore: seasonScore,
      overdueCount: overdue,
      dueTodayCount: dueToday,
      fertilizeDueCount: fertDue,
      statusHeadline: headline,
      nextActionHint,
    };
  },
  getEisheiligeInfo(today = todayLocal()) {
    const eisheiligeEnd = { y: today.y, m: 5, d: 15 };
    const daysUntil = daysBetween(today, eisheiligeEnd);
    const m = today.m;
    const frostSensitive = [1, 2, 3, 4].includes(m) || (m === 5 && today.d <= 15) || [11, 12].includes(m);
    const headline = (m === 5 && today.d >= 11 && today.d <= 15) ? "Eisheilige aktiv (11.–15. Mai)"
      : (daysUntil >= 1 && daysUntil <= 60) ? "Noch " + daysUntil + " Tage bis nach den Eisheiligen"
      : (m >= 5 && m <= 9) ? "Frostfreie Freilandsaison"
      : m === 10 ? "Übergang: Erste Nachtfröste möglich"
      : "Winterruhe & Voranzucht-Planung";
    const detail = (m === 5 && today.d >= 11 && today.d <= 15) ? "Wärmeliebende Jungpflanzen (Tomate, Gurke, Basilikum) nachts mit Vlies schützen (unverbindliche Orientierung)."
      : (daysUntil >= 1 && daysUntil <= 60) ? "Voranzucht auf der Fensterbank; frostempfindliche Kulturen erst nach dem 15. Mai ins Freiland setzen."
      : (m >= 5 && m <= 9) ? "Hauptwachstumszeit: regelmäßig gießen, mulchen, ernten und Lücken mit Nachkulturen füllen."
      : m === 10 ? "Kürbisse & letzte Tomaten ernten, empfindliche Kübelpflanzen frostfrei einräumen."
      : "Saatgut prüfen, Beetplan & Fruchtfolge für die nächste Saison planen, Zimmerpflanzen sparsamer gießen.";
    return { currentMonth: m, daysUntilEisheiligeEnd: daysUntil, isFrostSensitiveWindow: frostSensitive, headline, detail };
  },
};

export const NeighborRelation = { GOOD: "GOOD", BAD: "BAD", SAME_FAMILY: "SAME_FAMILY", NEUTRAL: "NEUTRAL" };

export const CompanionPlantingEngine = {
  profiles: companionProfiles,
  findProfile(keyOrName) {
    const norm = String(keyOrName || "").trim().toLowerCase();
    return companionProfiles.find((it) => it.key === norm || it.name.toLowerCase() === norm || it.name.toLowerCase().includes(norm) || norm.includes(it.key)) || null;
  },
  familyLabel(code) {
    return ({
      NACHTSCHATTEN: "Nachtschattengewächse",
      KREUZBLUETLER: "Kreuzblütler (Kohl)",
      HUELSENFRUECHTE: "Hülsenfrüchte",
      DOLDENBLUETLER: "Doldenblütler",
      KUERBISGEWAECHSE: "Kürbisgewächse",
      LAUCHGEWAECHSE: "Lauchgewächse",
      LIPPENBLUETLER: "Lippenblütler",
      ROSENGEWAECHSE: "Rosengewächse",
      KORBBLUETLER: "Korbblütler",
      ZIMMER: "Zimmerpflanzen",
    })[code] || "Sonstige";
  },
  feederLabel(code) {
    return ({
      STARKZEHRER: "Starkzehrer",
      MITTELZEHRER: "Mittelzehrer",
      SCHWACHZEHRER: "Schwachzehrer",
      MEHRJAEHRIG: "Mehrjährig",
      ZIMMER: "Zimmerpflanze",
    })[code] || code;
  },
  checkRelation(cropKeyA, cropKeyB) {
    if (cropKeyA === cropKeyB) return [NeighborRelation.NEUTRAL, "Gleiche Kultur"];
    const a = this.findProfile(cropKeyA);
    const b = this.findProfile(cropKeyB);
    if (!a || !b) return [NeighborRelation.NEUTRAL, "Keine bekannte Unverträglichkeit"];
    const isBad = a.badNeighbors.includes(b.key) || b.badNeighbors.includes(a.key);
    if (isBad) return [NeighborRelation.BAD, a.name + " & " + b.name + " sind ungünstige Nachbarn (Nährstoff- oder Krankheitskonkurrenz)."];
    const isGood = a.goodNeighbors.includes(b.key) || b.goodNeighbors.includes(a.key);
    if (isGood) return [NeighborRelation.GOOD, a.name + " & " + b.name + " fördern sich gegenseitig (Mischkultur-Vorteil)."];
    if (a.plantFamily === b.plantFamily && a.plantFamily !== "SONSTIGE") {
      return [NeighborRelation.SAME_FAMILY, a.name + " & " + b.name + " gehören zur selben Familie (" + this.familyLabel(a.plantFamily) + ") — Fruchtfolge beachten."];
    }
    return [NeighborRelation.NEUTRAL, "Neutrale Nachbarschaft"];
  },
  analyzeBedGrid(rows, cols, cells, currentFeederYear) {
    const totalCells = Math.max(rows * cols, 1);
    const findings = [];
    const seenPairs = new Set();
    let goodPairs = 0, conflictPairs = 0, familyWarnings = 0;
    for (let i = 0; i < cells.length; i++) {
      for (let j = i + 1; j < cells.length; j++) {
        const c1 = cells[i];
        const c2 = cells[j];
        const manhattan = Math.abs(c1.rowIndex - c2.rowIndex) + Math.abs(c1.colIndex - c2.colIndex);
        if (manhattan === 1 && c1.cropKey !== c2.cropKey) {
          const pairKey = [c1.cropKey, c2.cropKey].sort().join("|");
          const [rel, reason] = this.checkRelation(c1.cropKey, c2.cropKey);
          if (rel === NeighborRelation.GOOD) {
            goodPairs++;
            if (!seenPairs.has("G:" + pairKey)) { seenPairs.add("G:" + pairKey); findings.push({ cropA: c1.cropName, cropB: c2.cropName, relation: rel, reason }); }
          } else if (rel === NeighborRelation.BAD) {
            conflictPairs++;
            if (!seenPairs.has("B:" + pairKey)) { seenPairs.add("B:" + pairKey); findings.push({ cropA: c1.cropName, cropB: c2.cropName, relation: rel, reason }); }
          } else if (rel === NeighborRelation.SAME_FAMILY) {
            familyWarnings++;
            if (!seenPairs.has("F:" + pairKey)) { seenPairs.add("F:" + pairKey); findings.push({ cropA: c1.cropName, cropB: c2.cropName, relation: rel, reason }); }
          }
        }
      }
    }
    const score = cells.length === 0 ? 50 : clamp(75 + goodPairs * 8 - conflictPairs * 22 - familyWarnings * 8, 10, 100);
    const rotationTip = currentFeederYear === 1 ? "Jahr 1 (Starkzehrer): Nächstes Jahr auf Mittelzehrer wechseln (z. B. Karotten, Zwiebeln, Spinat, Erdbeeren)."
      : currentFeederYear === 2 ? "Jahr 2 (Mittelzehrer): Nächstes Jahr auf Schwachzehrer wechseln (z. B. Buschbohnen, Radieschen, Salat, Kräuter)."
      : currentFeederYear === 3 ? "Jahr 3 (Schwachzehrer): Nächstes Jahr Gründüngung (Phacelia/Klee) & frischer Kompost für den Neustart."
      : "Jahr 4 (Gründüngung / Regeneration): Nächstes Jahr bereit für Starkzehrer (Tomate, Zucchini, Kürbis, Kartoffel).";
    const order = { BAD: 0, SAME_FAMILY: 1, GOOD: 2, NEUTRAL: 3 };
    findings.sort((a, b) => order[a.relation] - order[b.relation]);
    return { harmonyScore: score, occupiedCells: cells.length, totalCells, goodPairs, conflictPairs, familyWarnings, findings, nextYearRotationTip: rotationTip };
  },
};

export const GardenCalculators = {
  calculateRaisedBedVolume(lengthCm, widthCm, heightCm) {
    const l = Math.max(lengthCm, 10), w = Math.max(widthCm, 10), h = Math.max(heightCm, 10);
    const totalLiters = (l * w * h) / 1000;
    return {
      totalLiters,
      bags40L: Math.ceil(totalLiters / 40),
      bags70L: Math.ceil(totalLiters / 70),
      layerBranchesLiters: totalLiters * 0.25,
      layerLeavesSodLiters: totalLiters * 0.25,
      layerCompostLiters: totalLiters * 0.25,
      layerTopSoilLiters: totalLiters * 0.25,
    };
  },
  calculateIrrigationNeed(bedAreaSqm, weatherFactor, mulched, rainwaterStoredLiters) {
    const area = Math.max(bedAreaSqm, 0.5);
    const mulchFactor = mulched ? 0.72 : 1;
    const daily = area * 3.5 * clamp(weatherFactor, 0.4, 2.2) * mulchFactor;
    return {
      dailyLiters: daily,
      weeklyLiters: daily * 7,
      rainwaterAutonomyDays: daily > 0 ? Math.max(rainwaterStoredLiters, 0) / daily : 0,
      wateringCans10LPerDay: daily / 10,
    };
  },
  calculateSeedSpacing(bedLengthCm, bedWidthCm, rowSpacingCm, plantSpacingCm) {
    const l = Math.max(bedLengthCm, 20), w = Math.max(bedWidthCm, 20);
    const rs = Math.max(rowSpacingCm, 5), ps = Math.max(plantSpacingCm, 3);
    const rows = Math.max(Math.floor(w / rs), 1);
    const perRow = Math.max(Math.floor(l / ps), 1);
    const total = rows * perRow;
    return {
      plantsPerRow: perRow,
      rowCount: rows,
      totalPlants: total,
      recommendedSeedsWithReserve: Math.ceil(total * 1.15),
      areaSqm: (l * w) / 10000,
    };
  },
  calculateFertilizerDose(canLiters, mlPerLiterLabel, canCount, currentSoilPh, targetSoilPh) {
    const liters = Math.max(canLiters, 1);
    const mlPerL = Math.max(mlPerLiterLabel, 0.5);
    const cans = Math.max(canCount, 1);
    const mlPerCan = liters * mlPerL;
    const capsPerCan = mlPerCan / 15;
    const phDiff = Math.max(targetSoilPh - currentSoilPh, 0);
    const limeGrams = phDiff <= 0.1 ? 0 : Math.min(roundToInt(phDiff * 140), 350);
    const note = limeGrams > 0
      ? "Unverbindlicher Richtwert zur pH-Anhebung: ca. " + limeGrams + " g Gartenkalk/m² (vorher Bodenprobe prüfen)."
      : "Boden-pH liegt im Zielbereich — keine Aufkalkung erforderlich.";
    return { mlPerCan, capsPerCan, totalMlForCans: mlPerCan * cans, limeGramsPerSqmHint: limeGrams, note };
  },
  calculateCompostAndMulch(greenBuckets, brownBuckets, mulchAreaSqm, mulchDepthCm) {
    const g = Math.max(greenBuckets, 0);
    const b = Math.max(brownBuckets, 0);
    const sum = Math.max(g + b, 0.1);
    const cn = (g * 15 + b * 60) / sum;
    let status, rec;
    if (cn < 22) {
      status = "Zu stickstoffreich (feucht/Geruch)";
      rec = "Mehr braunes Material zugeben (trockenes Laub, Häckselgut, unbedruckte Pappe).";
    } else if (cn > 38) {
      status = "Zu kohlenstoffreich (rottet langsam)";
      rec = "Mehr grünes Material zugeben (Rasenschnitt, Küchenabfälle, Kaffeesatz) und leicht anfeuchten.";
    } else {
      status = "Optimales C:N-Verhältnis (25–35:1)";
      rec = "Sehr gute Mischung für zügige Heißrotte und krümeligen Humus.";
    }
    return {
      estimatedCnRatio: cn,
      statusLabel: status,
      recommendation: rec,
      mulchLitersNeeded: Math.max(mulchAreaSqm, 0) * Math.max(mulchDepthCm, 0) * 10,
    };
  },
};

const knownBrands = ["Kiepenkerl","Quedlinburger","Sperli","Bingenheimer","Sativa","Neudorff","Compo","Dehner","Reinsaat","Dreschflegel","Chrestensen","Vilmorin","FloraSelf","Bio-Garten","Substral"];
const monthMap = {
  jan: 1, januar: 1, feb: 2, februar: 2, "mär": 3, maer: 3, "märz": 3, maerz: 3, mrz: 3,
  apr: 4, april: 4, mai: 5, jun: 6, juni: 6, jul: 7, juli: 7, aug: 8, august: 8,
  sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, nov: 11, november: 11, dez: 12, dezember: 12,
};

function parseMonthTokens(text) {
  const lower = text.toLowerCase();
  const found = [];
  const tokenRegex = /\b(januar|jan|februar|feb|märz|maerz|mär|maer|mrz|april|apr|mai|juni|jun|juli|jul|august|aug|september|sept|sep|oktober|okt|november|nov|dezember|dez)\b/g;
  let m;
  while ((m = tokenRegex.exec(lower))) {
    const num = monthMap[m[1]];
    if (num != null) found.push(num);
  }
  if (found.length === 2 && (lower.includes("-") || lower.includes("–") || lower.includes("bis"))) {
    const start = found[0], end = found[1];
    if (start <= end) {
      const out = [];
      for (let i = start; i <= end; i++) out.push(i);
      return out;
    }
  }
  return [...new Set(found)].sort((a, b) => a - b);
}
function extractMonthRangeFromLines(lines, keywords) {
  const matchingLine = lines.find((line) => keywords.some((kw) => line.toLowerCase().includes(kw)));
  if (!matchingLine) return [];
  return parseMonthTokens(matchingLine);
}

export const GardenOcrParser = {
  parse(rawText) {
    const cleaned = String(rawText || "").replace(/\r\n/g, "\n").trim();
    if (!cleaned) return { rawText: "", detectedDocumentType: "SAATGUT", indoorSowMonths: [], outdoorSowMonths: [], harvestMonths: [], isOrganic: false };
    const lower = cleaned.toLowerCase();
    const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
    const npkMatch = /NPK\s*[:\-]?\s*(\d{1,2}\s*[\-+:/]\s*\d{1,2}\s*[\-+:/]\s*\d{1,2})/i.exec(cleaned);
    const npkRatio = npkMatch ? npkMatch[1].replace(/\s+/g, "") : null;
    const docType = (npkRatio != null || lower.includes("flüssigdünger") || lower.includes("langzeitdünger") || lower.includes("dosierung")) ? "DUENGER"
      : (lower.includes("saattiefe") || lower.includes("keimdauer") || lower.includes("aussaat") || lower.includes("samen")) ? "SAATGUT"
      : "PFLANZENETIKETT";
    const brand = knownBrands.find((b) => lower.includes(b.toLowerCase())) || null;
    const matchedTemplate = plantTemplates.find((tpl) => {
      const primaryWord = tpl.name.toLowerCase().split(" ")[0].split("/")[0];
      return lower.includes(primaryWord) || lower.includes(tpl.key) || lower.includes(tpl.botanicalName.toLowerCase());
    }) || null;
    const varietyRegex = /(?:Sorte|Varietät)[ \t]*[:\-]?[ \t]*([A-ZÄÖÜ][A-Za-zÄÖÜäöüß0-9\- ]{2,28})/;
    const quotedRegex = /['"„»]([A-ZÄÖÜ][A-Za-zÄÖÜäöüß0-9\-\s]{2,26})['"“«]/;
    const variety = (varietyRegex.exec(cleaned)?.[1] || quotedRegex.exec(cleaned)?.[1] || "").trim() || null;
    const isOrganic = lower.includes("bio") || lower.includes("samenfest") || lower.includes("demeter") || lower.includes("ökologisch");
    let lightNeed;
    if (lower.includes("vollsonnig") || lower.includes("sonnig")) lightNeed = "SONNIG";
    else if (lower.includes("halbschattig") || lower.includes("halbschatten")) lightNeed = "HALBSCHATTEN";
    else if (lower.includes("schattig") || lower.includes("schatten")) lightNeed = "SCHATTEN";
    else if (lower.includes("hell") && lower.includes("indirekt")) lightNeed = "HELL_INDIREKT";
    else lightNeed = matchedTemplate?.lightNeed ?? null;

    const spacingMatch = /(?:Pflanzabstand|Abstand|Reihenabstand)\s*[:\-]?\s*(?:ca\.?\s*)?(\d{1,3})\s*(?:x\s*\d{1,3}\s*)?cm/i.exec(cleaned);
    const spacingCm = spacingMatch ? Number(spacingMatch[1]) : (matchedTemplate?.spacingCm ?? null);

    const depthCmMatch = /(?:Saattiefe|Aussaattiefe|Tiefe)\s*[:\-]?\s*(?:ca\.?\s*)?(\d+(?:[.,]\d+)?)\s*(?:-\s*\d+(?:[.,]\d+)?\s*)?(cm|mm)/i.exec(cleaned);
    let sowingDepthCm = null;
    if (depthCmMatch) {
      const v = Number(depthCmMatch[1].replace(",", "."));
      if (!Number.isNaN(v)) sowingDepthCm = depthCmMatch[2].toLowerCase() === "mm" ? v / 10 : v;
    } else sowingDepthCm = matchedTemplate?.sowingDepthCm ?? null;

    const germDaysMatch = /(?:Keimdauer|Keimzeit)\s*[:\-]?\s*(?:ca\.?\s*)?(\d{1,2})\s*(?:[-–bis]+\s*(\d{1,2}))?\s*Tage/i.exec(cleaned);
    const germMin = germDaysMatch?.[1] != null ? Number(germDaysMatch[1]) : (matchedTemplate?.germinationDaysMin ?? null);
    const germMax = germDaysMatch?.[2] != null ? Number(germDaysMatch[2]) : (germMin ?? matchedTemplate?.germinationDaysMax ?? null);

    const germTempMatch = /(?:Keimtemperatur|Keimtemp\.?)\s*[:\-]?\s*(?:ca\.?\s*)?(\d{1,2})(?:\s*[-–]\s*\d{1,2})?\s*°?\s*C/i.exec(cleaned);
    const germTemp = germTempMatch ? Number(germTempMatch[1]) : (matchedTemplate?.germinationTempC ?? null);

    const yearMatch = /(?:MHD|haltbar|keimfähig|verpackt|bis)\s*[:\-]?\s*(?:\d{2}[./])?(20[2-3]\d)/i.exec(cleaned)
      || /\b(202[6-9]|203[0-5])\b/.exec(cleaned);
    const bestBeforeYear = yearMatch ? Number(yearMatch[1]) : null;

    let indoorMonths = extractMonthRangeFromLines(lines, ["voranzucht", "vorkultur", "haus", "fensterbank", "gewächshaus"]);
    if (!indoorMonths.length) indoorMonths = matchedTemplate?.indoorSowMonths || [];
    let outdoorMonths = extractMonthRangeFromLines(lines, ["direktsaat", "freiland", "aussaat"]);
    if (!outdoorMonths.length) outdoorMonths = matchedTemplate?.outdoorSowMonths || [];
    let harvestMonths = extractMonthRangeFromLines(lines, ["ernte", "blüte", "erntezeit"]);
    if (!harvestMonths.length) harvestMonths = matchedTemplate?.harvestMonths || [];

    const fallbackCrop = matchedTemplate?.name || lines.find((it) => it.length >= 3 && it.length <= 32 && !/MHD/i.test(it)) || null;
    return {
      detectedCropName: fallbackCrop,
      detectedVariety: variety,
      detectedBrand: brand,
      detectedDocumentType: docType,
      indoorSowMonths: indoorMonths,
      outdoorSowMonths: outdoorMonths,
      harvestMonths,
      spacingCm,
      sowingDepthCm,
      germinationDaysMin: germMin,
      germinationDaysMax: germMax,
      germinationTempC: germTemp,
      bestBeforeYear,
      lightNeed,
      npkRatio,
      isOrganic,
      matchedTemplateKey: matchedTemplate?.key ?? null,
      rawText: cleaned,
    };
  },
};

export const PlantSymptom = {
  YELLOW_LEAVES: { id: "YELLOW_LEAVES", label: "Gelbe Blätter", group: "Blattfarbe" },
  YELLOW_BETWEEN_VEINS: { id: "YELLOW_BETWEEN_VEINS", label: "Gelbe Blätter mit grünen Adern", group: "Blattfarbe" },
  WHITE_POWDER: { id: "WHITE_POWDER", label: "Weißer, mehliger Belag", group: "Belag" },
  STICKY_HONEYDEW: { id: "STICKY_HONEYDEW", label: "Klebrige Blätter / Honigtau", group: "Belag" },
  FINE_WEBBING: { id: "FINE_WEBBING", label: "Feine Gespinste an Blättern", group: "Belag" },
  HOLES_SLIME: { id: "HOLES_SLIME", label: "Lochfraß & Schleimspuren", group: "Fraß" },
  HOLES_CATERPILLAR: { id: "HOLES_CATERPILLAR", label: "Lochfraß & gelbe Eier / Raupen", group: "Fraß" },
  BROWN_ROT_SPOTS: { id: "BROWN_ROT_SPOTS", label: "Braune Flecken an Laub/Früchten", group: "Flecken" },
  BLACK_FRUIT_BOTTOM: { id: "BLACK_FRUIT_BOTTOM", label: "Schwarze eingesunkene Fruchtspitze", group: "Flecken" },
  SMALL_BLACK_FLIES: { id: "SMALL_BLACK_FLIES", label: "Kleine schwarze Fliegen über Erde", group: "Insekten" },
  WHITE_TINY_MOTHS: { id: "WHITE_TINY_MOTHS", label: "Kleine weiße Motten fliegen auf", group: "Insekten" },
  BROWN_SHIELDS: { id: "BROWN_SHIELDS", label: "Braune harte Schilde an Stängeln", group: "Insekten" },
  SILVERY_SPOTS: { id: "SILVERY_SPOTS", label: "Silbrige Saugflecken + schwarze Punkte", group: "Flecken" },
  WILTING_WET_SOIL: { id: "WILTING_WET_SOIL", label: "Schlaffe Blätter trotz nasser Erde", group: "Wuchs" },
  CURLED_SHOOTS: { id: "CURLED_SHOOTS", label: "Eingerollte Triebspitzen", group: "Wuchs" },
  ORANGE_PUSTULES: { id: "ORANGE_PUSTULES", label: "Orange-braune Pusteln unter Blättern", group: "Flecken" },
};

const symptomRules = {
  blattlaeuse: ["STICKY_HONEYDEW", "CURLED_SHOOTS"],
  nacktschnecken: ["HOLES_SLIME"],
  mehltau: ["WHITE_POWDER"],
  braunfaeule: ["BROWN_ROT_SPOTS"],
  spinnmilben: ["FINE_WEBBING", "YELLOW_LEAVES"],
  trauermuecken: ["SMALL_BLACK_FLIES", "WILTING_WET_SOIL"],
  bluetenendfaeule: ["BLACK_FRUIT_BOTTOM"],
  weisse_fliege: ["WHITE_TINY_MOTHS", "STICKY_HONEYDEW"],
  schildlaeuse: ["BROWN_SHIELDS", "STICKY_HONEYDEW"],
  thripse: ["SILVERY_SPOTS", "YELLOW_LEAVES"],
  kohlweissling: ["HOLES_CATERPILLAR"],
  rostpilz: ["ORANGE_PUSTULES"],
  staunaesse: ["WILTING_WET_SOIL", "YELLOW_LEAVES"],
  chlorose: ["YELLOW_BETWEEN_VEINS", "YELLOW_LEAVES"],
  sternrusstau: ["BROWN_ROT_SPOTS", "YELLOW_LEAVES"],
};

function symptomId(s) { return typeof s === "string" ? s : s.id; }

export const GardenPlantDoctorEngine = {
  substrateRecipes: null,
  containerSizeGuides: null,
  diagnose(selectedSymptoms, cropFilter = "") {
    const selected = [...selectedSymptoms].map(symptomId);
    if (!selected.length) return [];
    const cropNorm = String(cropFilter || "").trim().toLowerCase();
    return pestAndDiseaseGuides.map((guide) => {
      const ruleSet = symptomRules[guide.id] || [];
      const matches = selected.filter((s) => ruleSet.includes(s));
      if (!matches.length) return null;
      const recall = matches.length / Math.max(ruleSet.length, 1);
      const precision = matches.length / Math.max(selected.length, 1);
      const cropBonus = cropNorm && guide.affectedCrops.toLowerCase().includes(cropNorm) ? 0.15 : 0;
      const score = clamp(Math.trunc((recall * 0.55 + precision * 0.45 + cropBonus) * 100), 25, 98);
      return {
        guide,
        confidencePercent: score,
        matchedSymptoms: matches.map((id) => PlantSymptom[id].label),
      };
    }).filter(Boolean).sort((a, b) => b.confidencePercent - a.confidencePercent).slice(0, 4);
  },
  evaluateSoilFingerTest(feelsGritty, canFormRoll, sticksStronglyToFingers, darkCrumblyHumus) {
    if (darkCrumblyHumus && canFormRoll && !sticksStronglyToFingers) {
      return {
        soilTypeName: "Humoser Lehmboden (Ideal)",
        characteristics: "Dunkel, krümelig, angenehm feucht, klebt kaum und lässt sich locker formen.",
        waterRetention: "Sehr ausgewogen — speichert Feuchte ohne Staunässe.",
        improvementTips: ["Jährlich 2–3 cm reifen Kompost oberflächlich einarbeiten", "Mit Rasenschnitt oder Stroh mulchen schützt das Bodenleben", "Nur lockern statt tief umgraben"],
        idealCrops: "Nahezu alle Gemüse-, Kräuter-, Beeren- und Blumenarten",
      };
    }
    if (feelsGritty && !canFormRoll) {
      return {
        soilTypeName: "Sandboden (Leicht)",
        characteristics: "Knirscht zwischen den Fingern, lässt sich nicht zu einer Wurst rollen, rieselt sofort auseinander.",
        waterRetention: "Gering — erwärmt sich im Frühjahr schnell, trocknet aber rasch aus und verliert Nährstoffe.",
        improvementTips: ["Reichlich reifen Kompost und Bentonit (Tonmineral) einarbeiten", "Konsequent mulchen (4–5 cm) reduziert Verdunstung deutlich", "Lieber öfter in kleineren Gaben organisch düngen"],
        idealCrops: "Karotten, Radieschen, Kartoffeln, Zwiebeln, Spargel, Rosmarin, Lavendel",
      };
    }
    if (sticksStronglyToFingers && canFormRoll && !feelsGritty) {
      return {
        soilTypeName: "Tonboden (Schwer)",
        characteristics: "Sehr glatt, glänzend beim Verreiben, stark klebend und formbar; im Sommer steinhart mit Rissen.",
        waterRetention: "Sehr hoch — nährstoffreich, aber Risiko für Staunässe und langsames Erwärmen im Frühjahr.",
        improvementTips: ["Quarzsand (0–2 mm), Laubkompost und Strukturmaterial einarbeiten", "Tiefwurzelnde Gründüngung (Lupine, Ölrettich) lockert den Unterboden", "Niemals im klatschnassen Zustand betreten oder bearbeiten"],
        idealCrops: "Kohl, Kohlrabi, Sellerie, Rosen, Obstbäume, Beerensträucher",
      };
    }
    return {
      soilTypeName: "Lehmboden (Mittelschwer)",
      characteristics: "Lässt sich gut formen, kaum fühlbare Sandkörner, klebt nur leicht.",
      waterRetention: "Gut — zuverlässiger Wasser- und Nährstoffspeicher für den Nutzgarten.",
      improvementTips: ["Regelmäßig Kompost und Gründüngung für feine Krümelstruktur", "Im Herbst nicht nackt liegen lassen, sondern mit Laub abdecken", "Boden-pH alle 2 Jahre prüfen (Idealbereich 6,0–7,0)"],
      idealCrops: "Tomaten, Zucchini, Kürbis, Bohnen, Spinat, Mangold, Erdbeeren",
    };
  },
};

GardenPlantDoctorEngine.substrateRecipes = [
  { id: "anzucht", name: "Torffreie Anzuchterde", useCase: "Aussaat & Pikieren von Jungpflanzen", components: ["50 % fein gesiebter reifer Kompost oder Kokoshum", "30 % gewaschener Quarzsand (0–2 mm)", "20 % feine Gartenerde oder Perlite"], phRange: "6,0 – 6,5", tip: "Nährstoffarm halten, damit Keimlinge kräftige Wurzeln auf der Suche nach Nährstoffen bilden." },
  { id: "tomate_kuebel", name: "Starkzehrer-Kübelmix (Tomate / Chili / Gurke)", useCase: "Große Töpfe (ab 15–20 L) auf Balkon & Terrasse", components: ["55 % hochwertige torffreie Gemüseerde", "25 % reifer Kompost", "10 % Perlite oder Blähtonbruch (Drainage)", "10 % Urgesteinsmehl & Schafwollpellets/Hornspäne"], phRange: "6,0 – 6,8", tip: "Unten 4 cm Blähton-Drainageschicht einfüllen, damit bei Starkregen keine Staunässe entsteht." },
  { id: "aroid_zimmer", name: "Luftiger Zimmerpflanzen-Mix (Monstera / Philodendron)", useCase: "Tropische Zimmerpflanzen mit empfindlichen Wurzeln", components: ["40 % torffreie Grünpflanzenerde", "25 % Pinienrinde (mittel)", "20 % Perlite oder Bims", "15 % Kokoschips / Pflanzenkohle"], phRange: "5,5 – 6,5", tip: "Grobstückige Struktur verhindert Wurzelfäule und imitiert luftige Regenwald-Böden." },
  { id: "mediterran", name: "Mediterraner Kräuter-Mix (Rosmarin / Lavendel / Thymian)", useCase: "Trockenheitsliebende Kräuter & Balkonkästen", components: ["50 % magere Gartenerde", "35 % Quarzsand oder feiner Splitt", "15 % reifer Kompost"], phRange: "6,8 – 7,5", tip: "Keine zu fetten Blumenerden verwenden — magere Erde bringt deutlich intensiveres Aroma." },
  { id: "moorbeet", name: "Saures Substrat (Heidelbeere / Hortensie)", useCase: "Säureliebende Beeren & Ziersträucher", components: ["50 % Rindenhumus / Nadelkompost", "30 % Holzfaser / Pinienrinde fein", "20 % Quarzsand"], phRange: "4,2 – 5,2", tip: "Unbedingt mit Regenwasser gießen, da kalkhaltiges Leitungswasser den pH-Wert anhebt." },
];
GardenPlantDoctorEngine.containerSizeGuides = [
  { cropName: "Stabtomate / Fleischtomate", minVolumeLiters: 20, minDepthCm: 35, plantsPerPot: "1 Pflanze / Kübel", tip: "Großes Volumen verhindert schnelles Austrocknen und Blütenendfäule." },
  { cropName: "Busch- & Balkontomate", minVolumeLiters: 10, minDepthCm: 25, plantsPerPot: "1 Pflanze / Topf", tip: "Kompakter Wuchs — ideal für sonnige Südbalkone." },
  { cropName: "Salatgurke (Kletternd)", minVolumeLiters: 20, minDepthCm: 35, plantsPerPot: "1 Pflanze / Kübel", tip: "Stabile Rankhilfe direkt beim Pflanzen einsetzen." },
  { cropName: "Zucchini (Buschform)", minVolumeLiters: 30, minDepthCm: 40, plantsPerPot: "1 Pflanze / Kübel", tip: "Starkzehrer: 30 % reifen Kompost ins Substrat mischen." },
  { cropName: "Paprika & Chili", minVolumeLiters: 12, minDepthCm: 28, plantsPerPot: "1 Pflanze / Topf", tip: "Dunkle Töpfe erwärmen den Wurzelballen schneller im Frühjahr." },
  { cropName: "Kartoffel (Pflanzsack)", minVolumeLiters: 30, minDepthCm: 45, plantsPerPot: "2–3 Saatkartoffeln", tip: "Anfangs nur 15 cm Erde einfüllen und mit dem Wachstum anhäufeln." },
  { cropName: "Karotte (kurze Sorten)", minVolumeLiters: 12, minDepthCm: 25, plantsPerPot: "Reihensaat 4 cm", tip: "Kugelige Sorten wie Pariser Markt gelingen selbst im tiefen Balkonkasten." },
  { cropName: "Radieschen & Rucola", minVolumeLiters: 6, minDepthCm: 15, plantsPerPot: "Breitsaat / 5 cm", tip: "Flachwurzler — ideal für normale 60–80 cm Balkonkästen." },
  { cropName: "Pflücksalat & Spinat", minVolumeLiters: 8, minDepthCm: 18, plantsPerPot: "3–4 Pflanzen / Kasten", tip: "Wächst auch im Halbschatten auf Ost- und Westbalkonen zuverlässig." },
  { cropName: "Erdbeere (Hänge-/Monats-)", minVolumeLiters: 8, minDepthCm: 20, plantsPerPot: "3 Pflanzen / 80-cm-Kasten", tip: "Ampel oder Kasten hält Schnecken auf Abstand." },
  { cropName: "Buschbohne", minVolumeLiters: 15, minDepthCm: 25, plantsPerPot: "5–6 Bohnen / Topf", tip: "Windgeschützter Platz, nach den Eisheiligen direkt legen." },
  { cropName: "Kräuter (Basilikum/Rosmarin)", minVolumeLiters: 5, minDepthCm: 18, plantsPerPot: "1–2 Pflanzen / Topf", tip: "Mediterrane Kräuter nie zusammen mit durstigem Basilikum in denselben Topf." },
];

const LOCATION_LABELS = { FREILAND: "Freiland", HOCHBEET: "Hochbeet", BALKON: "Balkon", GEWAECHSHAUS: "Gewächshaus", FENSTERBANK: "Fensterbank", TERRASSE: "Terrasse" };
export const GardenPreservationAndSeasonalEngine = {
  bedBlueprints,
  organicTonics,
  generateVacationPlan(plants, durationDays, startDate = addDays(todayLocal(), 1), summerHotWeather = true) {
    const days = clamp(durationDays, 2, 30);
    const active = plants.filter((p) => !p.isDeleted && p.status !== "ABGEERNTET");
    const schedule = [];
    for (let d = 1; d <= days; d++) {
      const date = addDays(startDate, d - 1);
      const due = active.filter((p) => {
        const rawInterval = Math.max(p.waterIntervalDays, 1);
        const interval = summerHotWeather && rawInterval >= 3 ? rawInterval - 1 : rawInterval;
        return d % interval === 0 || (d === 1 && rawInterval === 1);
      });
      const liters = due.reduce((sum, p) => {
        const perPlant = p.waterNeed === "HOCH" ? 1.8 : p.waterNeed === "MITTEL" ? 0.9 : 0.4;
        return sum + perPlant * clamp(p.quantity, 1, 10);
      }, 0);
      schedule.push({
        dayNumber: d,
        dateLabel: weekdayShort(date) + " " + pad(date.d) + "." + pad(date.m) + ".",
        plantsToWater: due.map((p) => p.name + " (" + (LOCATION_LABELS[p.location] || p.location) + ")"),
        estimatedLiters: liters,
      });
    }
    const totalLiters = schedule.reduce((a, b) => a + b.estimatedLiters, 0);
    const prepChecklist = [
      "Am Abend vor der Abreise alle Beete und Kübel einmal durchdringend wässern.",
      "Mobile Balkon- und Terrassenkübel an einen halbschattigen, windgeschützten Platz rücken.",
      "Reife Früchte (Zucchini, Gurken, Erdbeeren, Tomaten) komplett abernten — sonst stoppt die Bildung.",
      "Beete 4 cm dick mulchen und gefüllte Gießkannen / Regentonnen-Zugang für die Vertretung zeigen.",
      "Für Durst-Kandidaten im Topf Tonkegel (Ollas) oder Flaschen-Adapter testen.",
    ];
    let shareableText = "GartenPilot — Urlaubs-Gießplan (" + days + " Tage)\n";
    shareableText += "Geschätzter Wasserbedarf gesamt: ca. " + formatGerman1(totalLiters) + " Liter\n\n";
    for (const day of schedule.filter((x) => x.plantsToWater.length)) {
      shareableText += "Tag " + day.dayNumber + " (" + day.dateLabel + ") — ca. " + formatGerman1(day.estimatedLiters) + " L:\n";
      for (const p of day.plantsToWater) shareableText += "  • " + p + "\n";
    }
    shareableText += "\nHinweis: Bei kräftigem Regen draußen das Freiland-Gießen einfach aussetzen.\n";
    return { durationDays: days, totalEstimatedLiters: totalLiters, dailySchedule: schedule, prepChecklist, shareableText };
  },
};

export const GardenAnalyticsEngine = {
  buildSummary(plants, careLogs, beds, seeds, harvests, today = todayLocal(), summerModeAuto = true) {
    const activePlants = plants.filter((p) => !p.isDeleted && p.status !== "ABGEERNTET");
    const evals = activePlants.map((p) => GardenVitalityEngine.evaluatePlant(p, today, summerModeAuto));
    const forecast = [];
    for (let offset = 0; offset <= 6; offset++) {
      const date = addDays(today, offset);
      const count = evals.filter((ev) => {
        if (offset === 0) return ev.daysUntilDue <= 0;
        const interval = Math.max(ev.effectiveIntervalDays, 1);
        const delta = offset - ev.daysUntilDue;
        return delta >= 0 && delta % interval === 0;
      }).length;
      const label = offset === 0 ? "Heute" : offset === 1 ? "Morg." : weekdayShort(date).slice(0, 2);
      forecast.push({ dayOffset: offset, label, dueCount: count });
    }
    const activeHarvests = harvests.filter((h) => !h.isDeleted);
    const totalHarvestGrams = activeHarvests.reduce((a, h) => a + h.weightGrams, 0);
    const totalHarvestPieces = activeHarvests.reduce((a, h) => a + h.pieceCount, 0);
    const groups = new Map();
    for (const h of activeHarvests) {
      const name = h.cropName.trim();
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(h);
    }
    const topCrops = [...groups.entries()].map(([cropName, list]) => ({
      cropName,
      totalGrams: list.reduce((a, h) => a + h.weightGrams, 0),
      totalPieces: list.reduce((a, h) => a + h.pieceCount, 0),
      harvestCount: list.length,
    })).sort((a, b) => (b.totalGrams * 10 + b.totalPieces * 50) - (a.totalGrams * 10 + a.totalPieces * 50)).slice(0, 5);

    const activeSeeds = seeds.filter((s) => !s.isDeleted);
    const seedRadar = {
      totalPackets: activeSeeds.reduce((a, s) => a + s.packetCount, 0),
      expiredCount: activeSeeds.filter((s) => s.bestBeforeYear < today.y).length,
      expiringThisYearCount: activeSeeds.filter((s) => s.bestBeforeYear === today.y).length,
      freshCount: activeSeeds.filter((s) => s.bestBeforeYear > today.y).length,
    };
    const activeLogs = careLogs.filter((l) => !l.isDeleted);
    const careActionsLast30Days = activeLogs.filter((l) => {
      const diff = daysBetween(localDateFromEpoch(l.performedAt), today);
      return diff >= 0 && diff <= 30;
    }).length;
    const activeDays = new Set(activeLogs.map((l) => dateKey(localDateFromEpoch(l.performedAt))));
    let streak = 0;
    let cursor = activeDays.has(dateKey(today)) ? today : addDays(today, -1);
    while (activeDays.has(dateKey(cursor))) {
      streak++;
      cursor = addDays(cursor, -1);
    }
    const cats = new Set(activePlants.map((p) => p.category)).size;
    const milestones = [
      { id: "m1", title: "Grüner Daumen", description: "Erste 5 Pflanzen im GartenPilot angelegt", achieved: activePlants.length >= 5, progressText: Math.min(activePlants.length, 5) + "/5" },
      { id: "m2", title: "Beet-Architekt", description: "Mindestens 1 Beetplan erstellt", achieved: beds.some((b) => !b.isDeleted), progressText: Math.min(beds.filter((b) => !b.isDeleted).length, 1) + "/1" },
      { id: "m3", title: "Saatgut-Sammler", description: "5 Saatguttütchen im Tresor erfasst", achieved: activeSeeds.length >= 5, progressText: Math.min(activeSeeds.length, 5) + "/5" },
      { id: "m4", title: "Erste Ernte", description: "Ersten Ernteeintrag im Erntebuch dokumentiert", achieved: activeHarvests.length > 0, progressText: Math.min(activeHarvests.length, 1) + "/1" },
      { id: "m5", title: "Selbstversorger", description: "Über 5 kg Gesamternte protokolliert", achieved: totalHarvestGrams >= 5000, progressText: formatGerman1(totalHarvestGrams / 1000) + "/5,0 kg" },
      { id: "m6", title: "Pflege-Profi", description: "15 Pflege-Ereignisse dokumentiert", achieved: activeLogs.length >= 15, progressText: Math.min(activeLogs.length, 15) + "/15" },
      { id: "m7", title: "Artenvielfalt", description: "Mindestens 3 Pflanzenkategorien aktiv", achieved: cats >= 3, progressText: Math.min(cats, 3) + "/3" },
      { id: "m8", title: "Dranbleiber", description: "3 Tage Pflege-Serie in Folge", achieved: streak >= 3, progressText: Math.min(streak, 3) + "/3 T." },
    ];
    return { wateringForecast7Days: forecast, totalHarvestGrams, totalHarvestPieces, topCrops, seedRadar, careActionsLast30Days, careStreakDays: streak, milestones };
  },
};

export const GardenFrostAndWeatherRuleEngine = {
  assessFrostRisk(plants, expectedNightTempC) {
    const active = plants.filter((p) => !p.isDeleted && p.status !== "ABGEERNTET");
    const assessed = active.map((p) => {
      const margin = expectedNightTempC - p.minTempCelsius;
      let risk, hint;
      if (p.location === "FENSTERBANK") {
        risk = "SAFE";
        hint = "Steht geschützt im Innenraum (nicht direkt über kalter gekippter Scheibe).";
      } else if (margin <= 0) {
        risk = "CRITICAL";
        hint = "Sofort frostfrei reinholen oder doppelt mit Gartenvlies/Jute abdecken (Grenze: " + p.minTempCelsius + " °C).";
      } else if (margin <= 3) {
        risk = "WARNING";
        hint = "Knapp über der Grenze (" + p.minTempCelsius + " °C) — abends mit Vlies schützen oder an geschützte Hauswand rücken.";
      } else {
        risk = "SAFE";
        hint = "Unkritisch bei " + expectedNightTempC + " °C (verträgt bis " + p.minTempCelsius + " °C).";
      }
      return { plant: p, risk, marginCelsius: margin, actionHint: hint };
    });
    const critical = assessed.filter((a) => a.risk === "CRITICAL").sort((a, b) => a.marginCelsius - b.marginCelsius);
    const warning = assessed.filter((a) => a.risk === "WARNING").sort((a, b) => a.marginCelsius - b.marginCelsius);
    const safe = assessed.filter((a) => a.risk === "SAFE").sort((a, b) => a.plant.name.localeCompare(b.plant.name));
    const headline = critical.length ? "Frost-Alarm: " + critical.length + " Pflanze(n) sofort schützen!"
      : warning.length ? "Achtung: " + warning.length + " Pflanze(n) im Grenzbereich"
      : "Alle " + safe.length + " Pflanzen sind bei " + expectedNightTempC + " °C sicher";
    return { expectedNightTempC, criticalPlants: critical, warningPlants: warning, safePlants: safe, overallHeadline: headline };
  },
  buildHarvestCountdowns(plants, today = todayLocal()) {
    return plants
      .filter((p) => !p.isDeleted && p.status !== "ABGEERNTET" && p.category !== "ZIMMERPFLANZE" && p.expectedHarvestDays >= 10 && p.expectedHarvestDays <= 260)
      .map((p) => {
        const plantedDate = localDateFromEpoch(p.plantedAt);
        const elapsed = Math.max(0, daysBetween(plantedDate, today));
        const targetDays = Math.max(p.expectedHarvestDays, 1);
        const remaining = Math.max(targetDays - elapsed, 0);
        const pct = clamp(Math.trunc((elapsed / targetDays) * 100), 0, 100);
        return {
          plant: p,
          daysElapsed: elapsed,
          daysRemaining: remaining,
          progressPercent: pct,
          estimatedDateLabel: formatDateDe(addDays(plantedDate, targetDays)),
          isReady: remaining === 0 || p.status === "ERNTEREIF",
        };
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  },
};

export async function hashPin(pin) {
  const data = new TextEncoder().encode("gp_salt_v1:" + pin);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const MAGIC = new TextEncoder().encode("GPB1");
const SALT_LEN = 16;
const IV_LEN = 12;
const PBKDF2_ITERATIONS = 120000;

async function deriveAesKey(passphrase, salt) {
  const baseKey = await globalThis.crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return globalThis.crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export const GardenBackupManager = {
  async encryptPayload(payload, passphrase) {
    if (!passphrase || passphrase.length < 6) throw new Error("Passwort muss mindestens 6 Zeichen lang sein.");
    const plain = new TextEncoder().encode(JSON.stringify(payload, null, 2));
    const compressed = gzipSync(plain);
    const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_LEN));
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_LEN));
    const key = await deriveAesKey(passphrase, salt);
    const cipherBytes = new Uint8Array(await globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, compressed));
    const out = new Uint8Array(MAGIC.length + salt.length + iv.length + cipherBytes.length);
    out.set(MAGIC, 0);
    out.set(salt, MAGIC.length);
    out.set(iv, MAGIC.length + salt.length);
    out.set(cipherBytes, MAGIC.length + salt.length + iv.length);
    return out;
  },
  async decryptPayload(encrypted, passphrase) {
    const bytes = encrypted instanceof Uint8Array ? encrypted : new Uint8Array(encrypted);
    if (bytes.length <= MAGIC.length + SALT_LEN + IV_LEN + 16) throw new Error("Ungültige Backup-Datei.");
    for (let i = 0; i < MAGIC.length; i++) {
      if (bytes[i] !== MAGIC[i]) throw new Error("Kein gültiges GartenPilot-Backup (.gpbak).");
    }
    const salt = bytes.slice(MAGIC.length, MAGIC.length + SALT_LEN);
    const iv = bytes.slice(MAGIC.length + SALT_LEN, MAGIC.length + SALT_LEN + IV_LEN);
    const cipherBytes = bytes.slice(MAGIC.length + SALT_LEN + IV_LEN);
    const key = await deriveAesKey(passphrase, salt);
    const compressed = new Uint8Array(await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipherBytes));
    return JSON.parse(new TextDecoder().decode(gunzipSync(compressed)));
  },
};

export function bytesToBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
export function base64ToBytes(b64) {
  const bin = atob(String(b64).trim());
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function csvEscape(raw) {
  const clean = String(raw ?? "").replace(/[\r\n]+/g, " ");
  return (clean.includes(";") || clean.includes('"')) ? '"' + clean.replace(/"/g, '""') + '"' : clean;
}
