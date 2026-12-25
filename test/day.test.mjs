import test from "node:test";
import assert from "node:assert/strict";
import { GardenAnalyticsEngine, GardenBackupManager, GardenCalculators, epochForLocalDate, plantTemplates, ymd } from "../src-web/domain.js";
import { backupPayload, careDays, careStreak, nextIdFor, readPayload, searchGarden, sowNow, templateFor, wateringRound } from "../src-web/day.js";
import { emptyState } from "../src-web/store.js";
import { num } from "../src-web/kit.js";

const today = ymd(2026, 6, 15), at = (d) => epochForLocalDate(ymd(2026, 6, d));
const plant = (o) => ({ id: 1, gardenId: 1, name: "Tomate", variety: "", location: "HOCHBEET", notes: "", status: "AKTIV", waterIntervalDays: 2, winterWaterIntervalDays: 7, fertilizeIntervalDays: 14, lastWateredAt: at(10), plantedAt: at(1), isDeleted: false, ...o });
const seed = (o) => ({ id: 1, cropName: "Karotte", variety: "", brand: "", bestBeforeYear: 2027, remainingPercent: 100, indoorSowMonths: "", outdoorSowMonths: "", isDeleted: false, ...o });
const log = (d, o) => ({ id: d, performedAt: at(d), isDeleted: false, ...o });

test("Gießrunde fasst Fälliges nach Standort zusammen", () => {
  const r = wateringRound([plant({ id: 1 }), plant({ id: 2, location: "BALKON" }), plant({ id: 3 }), plant({ id: 4, lastWateredAt: at(15) }), plant({ id: 5, status: "ABGEERNTET" }), plant({ id: 6, isDeleted: true })], today);
  assert.deepEqual(r.map((s) => [s.label, s.items.map((e) => e.plant.id)]), [["Hochbeet", [1, 3]], ["Balkon", [2]]]);
});
test("Aussaat nutzt Tütchen, sonst die Vorlage", () => {
  const t = plantTemplates.find((x) => x.outdoorSowMonths.includes(6));
  const r = sowNow([seed({ id: 1, cropName: "Eigene", outdoorSowMonths: "6,7", bestBeforeYear: 2025 }), seed({ id: 2, cropName: t.name }), seed({ id: 3, cropName: "Eigene", indoorSowMonths: "2" }), seed({ id: 4, outdoorSowMonths: "6", remainingPercent: 0 })], today);
  assert.deepEqual(r.map((x) => [x.seed.id, x.expired]), [[1, true], [2, false]]);
});
test("Vorlage wird auch über Kurz- und Zweitnamen gefunden", () => {
  assert.deepEqual(["Karotte", "möhre", "Kürbis", "Rote Bete", "Unbekannt", ""].map((n) => templateFor(n)?.key ?? null), ["karotte", "karotte", "kuerbis", "rotebete", null, null]);
});
test("Serie bricht morgens nicht ab", () => {
  assert.equal(careStreak([log(14), log(13), log(11)], today), 2);
  assert.equal(careStreak([log(15), log(14)], today), 2);
  assert.equal(careStreak([log(13)], today), 0);
  assert.equal(careStreak([log(14, { isDeleted: true })], today), 0);
  assert.equal(GardenAnalyticsEngine.buildSummary([], [log(14), log(13)], [], [], [], today).careStreakDays, 2);
  assert.deepEqual(careDays([log(15), log(15), log(13)], 3, today), [1, 0, 2]);
});
test("Suche verlangt alle Wörter und lässt Gelöschtes weg", () => {
  const d = { plants: [plant({ variety: "Harzfeuer" }), plant({ id: 2, name: "Tomate alt", isDeleted: true })], seeds: [seed({ cropName: "Tomate", brand: "Haus" })], beds: [], harvests: [], journal: [] };
  assert.equal(searchGarden("tomate", d).length, 2);
  assert.deepEqual(searchGarden("tomate harz", d).map((h) => h.type), ["Pflanze"]);
  assert.equal(searchGarden("t", d).length, 0);
});
test("Sicherung: Rundlauf, fremde Dateien, neue Kennungen", async () => {
  const s = emptyState(); s.gardens.push({ id: 3, name: "Garten", isDeleted: false }); s.plants.push(plant({ id: 41, gardenId: 3 }));
  const lists = readPayload(await GardenBackupManager.decryptPayload(await GardenBackupManager.encryptPayload(backupPayload(s), "geheim1"), "geheim1"));
  assert.equal(lists.plants[0].id, 41);
  assert.equal(nextIdFor(lists), 42);
  assert.throws(() => readPayload({ appId: "de.anders", gardens: s.gardens }), /Keine GartenPilot-Daten/);
  assert.throws(() => readPayload({ ...backupPayload(s), plants: [{ name: "ohne Kennung" }] }), /Keine GartenPilot-Daten/);
  assert.throws(() => readPayload(backupPayload(emptyState())), /Keine GartenPilot-Daten/);
});
test("Komma und leere Eingaben im Rechner", () => {
  assert.equal(num("6,5"), 6.5);
  assert.equal(num("", 200), 200);
  assert.equal(GardenCalculators.calculateRaisedBedVolume(num("", 200), num("100"), num("80")).totalLiters, 1600);
});
