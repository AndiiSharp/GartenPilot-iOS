import test from "node:test";
import assert from "node:assert/strict";
import {
  GardenTemplates,
  GardenVitalityEngine,
  WateringStatus,
  CompanionPlantingEngine,
  NeighborRelation,
  GardenCalculators,
  GardenOcrParser,
  GardenPlantDoctorEngine,
  PlantSymptom,
  GardenPreservationAndSeasonalEngine,
  GardenAnalyticsEngine,
  GardenKnowledgeLibrary,
  GardenFrostAndPruningLibrary,
  GardenFrostAndWeatherRuleEngine,
  GardenBackupManager,
  hashPin,
  epochForLocalDate,
  ymd,
} from "../src-web/domain.js";

function epochFor(date) { return epochForLocalDate(date); }
function plant(p) {
  return {
    id: 0, gardenId: 1, name: "", variety: "", botanicalName: "", category: "GEMUESE", location: "HOCHBEET",
    plantFamily: "NACHTSCHATTEN", feederClass: "STARKZEHRER", lightNeed: "SONNIG", waterNeed: "MITTEL",
    waterIntervalDays: 3, winterWaterIntervalDays: 7, fertilizeIntervalDays: 14,
    lastWateredAt: Date.now(), lastFertilizedAt: null, plantedAt: Date.now(), expectedHarvestDays: 75,
    quantity: 1, minTempCelsius: 5, status: "AKTIV", isDeleted: false, ...p,
  };
}

test("templatesContain36GermanPlantsAnd6Zones", () => {
  assert.equal(GardenTemplates.plantTemplates.length, 42);
  assert.equal(GardenTemplates.zoneTemplates.length, 6);
  assert.equal(GardenTemplates.checklistGroups.length, 5);
});

test("vitalityDetectsOverdueAndDueTodayPlants", () => {
  const today = ymd(2026, 6, 15);
  const pOverdue = plant({ id: 1, name: "Tomate", waterIntervalDays: 2, lastWateredAt: epochFor(ymd(2026, 6, 11)) });
  const pToday = plant({ id: 2, name: "Basilikum", waterIntervalDays: 2, lastWateredAt: epochFor(ymd(2026, 6, 13)) });
  const pFresh = plant({ id: 3, name: "Lavendel", waterIntervalDays: 6, lastWateredAt: epochFor(ymd(2026, 6, 14)) });
  assert.equal(GardenVitalityEngine.evaluatePlant(pOverdue, today, true).status, WateringStatus.OVERDUE);
  assert.equal(GardenVitalityEngine.evaluatePlant(pToday, today, true).status, WateringStatus.DUE_TODAY);
  assert.equal(GardenVitalityEngine.evaluatePlant(pFresh, today, true).status, WateringStatus.FRESH);
});

test("winterModeExtendsWateringIntervalAutomatically", () => {
  const winterDay = ymd(2026, 12, 20);
  const monstera = plant({ id: 1, name: "Monstera", waterIntervalDays: 7, winterWaterIntervalDays: 14, lastWateredAt: epochFor(ymd(2026, 12, 12)) });
  const evalWinter = GardenVitalityEngine.evaluatePlant(monstera, winterDay, true);
  const evalSummerOverride = GardenVitalityEngine.evaluatePlant(monstera, winterDay, false);
  assert.equal(evalWinter.effectiveIntervalDays, 14);
  assert.equal(evalWinter.status, WateringStatus.FRESH);
  assert.equal(evalSummerOverride.status, WateringStatus.OVERDUE);
});

test("vitalityScoreBreakdownStaysWithinBounds", () => {
  const today = ymd(2026, 7, 10);
  const plants = [
    plant({ id: 1, name: "Tomate", waterIntervalDays: 2, lastWateredAt: epochFor(today), lastFertilizedAt: epochFor(today) }),
    plant({ id: 2, name: "Karotte", waterIntervalDays: 3, lastWateredAt: epochFor(today), lastFertilizedAt: epochFor(today) }),
  ];
  const logs = [{ id: 1, gardenId: 1, plantId: 1, plantName: "Tomate", careType: "GIESSEN", performedAt: epochFor(today) }];
  const res = GardenVitalityEngine.calculateVitality(plants, logs, [], [], [], [], today);
  assert.ok(res.totalScore >= 0 && res.totalScore <= 100);
  assert.equal(res.overdueCount, 0);
  assert.equal(res.wateringScore, 35);
});

test("eisheiligeInfoIdentifiesMayWindowAndFrostFreeSummer", () => {
  const may13 = GardenVitalityEngine.getEisheiligeInfo(ymd(2026, 5, 13));
  const july10 = GardenVitalityEngine.getEisheiligeInfo(ymd(2026, 7, 10));
  assert.equal(may13.isFrostSensitiveWindow, true);
  assert.ok(may13.headline.includes("Eisheilige"));
  assert.equal(july10.isFrostSensitiveWindow, false);
});

test("companionPlantingDetectsGoodAndBadNeighbors", () => {
  assert.equal(CompanionPlantingEngine.checkRelation("tomate", "basilikum")[0], NeighborRelation.GOOD);
  assert.equal(CompanionPlantingEngine.checkRelation("tomate", "kartoffel")[0], NeighborRelation.BAD);
  assert.equal(CompanionPlantingEngine.checkRelation("buschbohne", "zwiebel")[0], NeighborRelation.BAD);
});

test("bedGridAnalyzerComputesHighHarmonyForGoodLayoutAndLowForConflict", () => {
  const goodCells = [
    { bedId: 1, rowIndex: 0, colIndex: 0, cropKey: "tomate", cropName: "Tomate" },
    { bedId: 1, rowIndex: 0, colIndex: 1, cropKey: "basilikum", cropName: "Basilikum" },
    { bedId: 1, rowIndex: 1, colIndex: 0, cropKey: "karotte", cropName: "Karotte" },
    { bedId: 1, rowIndex: 1, colIndex: 1, cropKey: "zwiebel", cropName: "Zwiebel" },
  ];
  const badCells = [
    { bedId: 1, rowIndex: 0, colIndex: 0, cropKey: "tomate", cropName: "Tomate" },
    { bedId: 1, rowIndex: 0, colIndex: 1, cropKey: "kartoffel", cropName: "Kartoffel" },
  ];
  const goodRes = CompanionPlantingEngine.analyzeBedGrid(2, 2, goodCells, 1);
  const badRes = CompanionPlantingEngine.analyzeBedGrid(2, 2, badCells, 1);
  assert.ok(goodRes.goodPairs >= 2);
  assert.equal(goodRes.conflictPairs, 0);
  assert.ok(goodRes.harmonyScore > badRes.harmonyScore);
  assert.equal(badRes.conflictPairs, 1);
});

test("raisedBedVolumeCalculatorComputesLitersBagsAnd4Layers", () => {
  const res = GardenCalculators.calculateRaisedBedVolume(200, 100, 80);
  assert.ok(Math.abs(res.totalLiters - 1600) < 0.01);
  assert.equal(res.bags40L, 40);
  assert.equal(res.bags70L, 23);
  assert.ok(Math.abs(res.layerCompostLiters - 400) < 0.01);
});

test("irrigationCalculatorAccountsForMulchSavingsAndRainwater", () => {
  const unmulched = GardenCalculators.calculateIrrigationNeed(10, 1, false, 350);
  const mulched = GardenCalculators.calculateIrrigationNeed(10, 1, true, 350);
  assert.ok(Math.abs(unmulched.dailyLiters - 35) < 0.01);
  assert.ok(mulched.dailyLiters < unmulched.dailyLiters);
  assert.ok(Math.abs(unmulched.rainwaterAutonomyDays - 10) < 0.01);
});

test("seedSpacingCalculatorComputesRowsPlantsAndReserve", () => {
  const res = GardenCalculators.calculateSeedSpacing(200, 100, 25, 20);
  assert.equal(res.rowCount, 4);
  assert.equal(res.plantsPerRow, 10);
  assert.equal(res.totalPlants, 40);
  assert.equal(res.recommendedSeedsWithReserve, 46);
});

test("fertilizerAndLimeCalculatorComputesCapsAndPhHint", () => {
  const res = GardenCalculators.calculateFertilizerDose(10, 6, 3, 5.5, 6.5);
  assert.ok(Math.abs(res.mlPerCan - 60) < 0.01);
  assert.ok(Math.abs(res.capsPerCan - 4) < 0.01);
  assert.ok(Math.abs(res.totalMlForCans - 180) < 0.01);
  assert.ok(res.limeGramsPerSqmHint > 0);
});

test("compostAndMulchCalculatorIdentifiesOptimalCnRatio", () => {
  const optimal = GardenCalculators.calculateCompostAndMulch(4, 2, 10, 5);
  assert.ok(Math.abs(optimal.estimatedCnRatio - 30) < 0.01);
  assert.ok(optimal.statusLabel.includes("Optimales"));
  assert.ok(Math.abs(optimal.mulchLitersNeeded - 500) < 0.01);
});

test("ocrParserExtractsGermanSeedPacketFields", () => {
  const sample = `Kiepenkerl Bio-Saatgut
Tomate Sorte: Harzfeuer F1
Voranzucht: März - April
Ernte: Juli - Oktober
Pflanzabstand: 50 cm
Saattiefe: 0,5 cm
Keimdauer: 7-14 Tage
Keimtemperatur: 22 °C
Standort: vollsonnig
MHD: 12/2028`;
  const parsed = GardenOcrParser.parse(sample);
  assert.equal(parsed.detectedDocumentType, "SAATGUT");
  assert.equal(parsed.detectedBrand, "Kiepenkerl");
  assert.equal(parsed.detectedCropName, "Tomate");
  assert.equal(parsed.detectedVariety, "Harzfeuer F1");
  assert.equal(parsed.isOrganic, true);
  assert.equal(parsed.spacingCm, 50);
  assert.ok(Math.abs((parsed.sowingDepthCm ?? 0) - 0.5) < 0.01);
  assert.equal(parsed.germinationDaysMin, 7);
  assert.equal(parsed.germinationDaysMax, 14);
  assert.equal(parsed.germinationTempC, 22);
  assert.equal(parsed.bestBeforeYear, 2028);
  assert.equal(parsed.lightNeed, "SONNIG");
  assert.deepEqual(parsed.indoorSowMonths, [3, 4]);
  assert.deepEqual(parsed.harvestMonths, [7, 8, 9, 10]);
});

test("ocrParserRecognizesFertilizerNpkAndBrand", () => {
  const sample = `Neudorff BioTrissol Tomaten-Flüssigdünger
NPK 3-1-5
Dosierung: 10 ml pro Liter Wasser`;
  const parsed = GardenOcrParser.parse(sample);
  assert.equal(parsed.detectedDocumentType, "DUENGER");
  assert.equal(parsed.detectedBrand, "Neudorff");
  assert.equal(parsed.npkRatio, "3-1-5");
});

test("ocrParserHandlesMillimeterSowingDepth", () => {
  const parsed = GardenOcrParser.parse("Bingenheimer Radieschen\nSaattiefe: 10 mm\nDirektsaat: März - September\nMHD 2029");
  assert.ok(Math.abs((parsed.sowingDepthCm ?? 0) - 1) < 0.01);
  assert.equal(parsed.bestBeforeYear, 2029);
});

test("plantDoctorDiagnosesPowderyMildewAndAphids", () => {
  const mildew = GardenPlantDoctorEngine.diagnose(new Set([PlantSymptom.WHITE_POWDER.id]), "Zucchini");
  assert.ok(mildew.length);
  assert.equal(mildew[0].guide.id, "mehltau");
  const aphids = GardenPlantDoctorEngine.diagnose(new Set([PlantSymptom.STICKY_HONEYDEW.id, PlantSymptom.CURLED_SHOOTS.id]), "Tomate");
  assert.ok(aphids.length);
  assert.equal(aphids[0].guide.id, "blattlaeuse");
});

test("plantDoctorDiagnosesBlossomEndRotAndFungusGnats", () => {
  const ber = GardenPlantDoctorEngine.diagnose(new Set([PlantSymptom.BLACK_FRUIT_BOTTOM.id]), "Tomate");
  assert.equal(ber[0].guide.id, "bluetenendfaeule");
  const gnats = GardenPlantDoctorEngine.diagnose(new Set([PlantSymptom.SMALL_BLACK_FLIES.id]));
  assert.equal(gnats[0].guide.id, "trauermuecken");
});

test("soilFingerTestDistinguishesSandClayAndHumusLoam", () => {
  const sand = GardenPlantDoctorEngine.evaluateSoilFingerTest(true, false, false, false);
  const clay = GardenPlantDoctorEngine.evaluateSoilFingerTest(false, true, true, false);
  const humus = GardenPlantDoctorEngine.evaluateSoilFingerTest(false, true, false, true);
  assert.ok(sand.soilTypeName.includes("Sand"));
  assert.ok(clay.soilTypeName.includes("Ton"));
  assert.ok(humus.soilTypeName.includes("Humos"));
});

test("vacationPlanGeneratesScheduleAndShareableText", () => {
  const plants = [
    plant({ id: 1, name: "Tomate", location: "Hochbeet", waterNeed: "HOCH", waterIntervalDays: 2, quantity: 2 }),
    plant({ id: 2, name: "Rosmarin", location: "Balkon", waterNeed: "NIEDRIG", waterIntervalDays: 5, quantity: 1 }),
  ];
  const plan = GardenPreservationAndSeasonalEngine.generateVacationPlan(plants, 7, ymd(2026, 7, 2), false);
  assert.equal(plan.durationDays, 7);
  assert.ok(plan.totalEstimatedLiters > 0);
  assert.ok(plan.shareableText.includes("Tomate"));
  assert.ok(plan.dailySchedule.some((d) => d.plantsToWater.some((s) => s.includes("Tomate"))));
});

test("allSixBedBlueprintsHaveValidCoordinatesAndZeroBadConflicts", () => {
  assert.equal(GardenPreservationAndSeasonalEngine.bedBlueprints.length, 6);
  for (const bp of GardenPreservationAndSeasonalEngine.bedBlueprints) {
    const cells = bp.cells.map((c) => {
      assert.ok(c.row >= 0 && c.row < bp.rows);
      assert.ok(c.col >= 0 && c.col < bp.cols);
      return { bedId: 1, rowIndex: c.row, colIndex: c.col, cropKey: c.cropKey, cropName: c.cropKey };
    });
    const analysis = CompanionPlantingEngine.analyzeBedGrid(bp.rows, bp.cols, cells, bp.feederYear);
    assert.equal(analysis.conflictPairs, 0, "Blueprint " + bp.id);
  }
});

test("analyticsEngineComputesHarvestTotalsSeedRadarAndMilestones", () => {
  const today = ymd(2026, 8, 12);
  const plants = [1, 2, 3, 4, 5].map((idx) => plant({
    id: idx, name: "Pflanze " + idx,
    category: idx < 3 ? "GEMUESE" : idx === 3 ? "OBST" : "KRAEUTER",
    lastWateredAt: epochFor(today),
  }));
  const seeds = [
    { id: 1, gardenId: 1, cropName: "A", bestBeforeYear: 2025, packetCount: 1 },
    { id: 2, gardenId: 1, cropName: "B", bestBeforeYear: 2026, packetCount: 1 },
    { id: 3, gardenId: 1, cropName: "C", bestBeforeYear: 2029, packetCount: 1 },
  ];
  const harvests = [
    { id: 1, gardenId: 1, cropName: "Tomate", weightGrams: 3200, pieceCount: 20 },
    { id: 2, gardenId: 1, cropName: "Zucchini", weightGrams: 2100, pieceCount: 6 },
  ];
  const summary = GardenAnalyticsEngine.buildSummary(plants, [], [{ id: 1, gardenId: 1, name: "Beet 1" }], seeds, harvests, today);
  assert.equal(summary.wateringForecast7Days.length, 7);
  assert.equal(summary.totalHarvestGrams, 5300);
  assert.equal(summary.totalHarvestPieces, 26);
  assert.equal(summary.seedRadar.expiredCount, 1);
  assert.equal(summary.seedRadar.expiringThisYearCount, 1);
  assert.equal(summary.seedRadar.freshCount, 1);
  assert.equal(summary.milestones.find((m) => m.id === "m5").achieved, true);
});

test("encryptedBackupRoundtripSucceedsAndRejectsWrongPassphrase", async () => {
  const payload = {
    gardens: [{ id: 1, name: "Testgarten", isActive: true }],
    plants: [{ id: 1, gardenId: 1, name: "Basilikum" }],
    seeds: [{ id: 1, gardenId: 1, cropName: "Karotte", bestBeforeYear: 2029 }],
  };
  const encrypted = await GardenBackupManager.encryptPayload(payload, "Garten2026!");
  const decrypted = await GardenBackupManager.decryptPayload(encrypted, "Garten2026!");
  assert.equal(decrypted.gardens.length, 1);
  assert.equal(decrypted.gardens[0].name, "Testgarten");
  assert.equal(decrypted.plants[0].name, "Basilikum");
  let threw = false;
  try { await GardenBackupManager.decryptPayload(encrypted, "FalschesPasswort"); } catch { threw = true; }
  assert.equal(threw, true);
});

test("knowledgeAndPruningLibrariesAreComplete", () => {
  assert.equal(GardenKnowledgeLibrary.pestAndDiseaseGuides.length, 18);
  assert.equal(GardenKnowledgeLibrary.monthlyCalendar.length, 12);
  assert.equal(GardenFrostAndPruningLibrary.pruningGuides.length, 16);
  assert.equal(GardenFrostAndPruningLibrary.beneficialInsects.length, 10);
  assert.equal(GardenPlantDoctorEngine.substrateRecipes.length, 5);
  assert.equal(GardenPreservationAndSeasonalEngine.organicTonics.length, 6);
  assert.ok(GardenTemplates.findTemplateByName("Strauchtomate"));
});

test("frostGuardFlagsSensitivePlantsAndProtectsHardyOnes", () => {
  const plants = [
    plant({ id: 1, name: "Basilikum", location: "BALKON", minTempCelsius: 10 }),
    plant({ id: 2, name: "Erdbeere", location: "HOCHBEET", minTempCelsius: -15 }),
    plant({ id: 3, name: "Monstera", location: "FENSTERBANK", minTempCelsius: 15 }),
  ];
  const res = GardenFrostAndWeatherRuleEngine.assessFrostRisk(plants, 2);
  assert.equal(res.criticalPlants.length, 1);
  assert.equal(res.criticalPlants[0].plant.name, "Basilikum");
  assert.equal(res.safePlants.length, 2);
});

test("harvestCountdownComputesRemainingDaysAndProgress", () => {
  const today = ymd(2026, 7, 1);
  const plants = [plant({ id: 1, name: "Tomate", category: "GEMUESE", plantedAt: epochFor(ymd(2026, 5, 12)), expectedHarvestDays: 75 })];
  const list = GardenFrostAndWeatherRuleEngine.buildHarvestCountdowns(plants, today);
  assert.equal(list.length, 1);
  assert.equal(list[0].daysRemaining, 25);
  assert.equal(list[0].progressPercent, 66);
  assert.equal(list[0].isReady, false);
});

test("pinHashingIsDeterministicAndDifferentForDifferentPins", async () => {
  const h1 = await hashPin("1234");
  const h2 = await hashPin("1234");
  const h3 = await hashPin("4321");
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.equal(h1.length, 64);
});
