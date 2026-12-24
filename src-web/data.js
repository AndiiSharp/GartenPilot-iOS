// Statische GartenPilot-Bibliotheken, 1:1 aus der Android-Quelle v1.0 uebernommen.

export const zoneTemplates = [
  {
    "key": "hausgarten",
    "name": "Hausgarten",
    "zoneType": "HAUSGARTEN",
    "areaSqm": 80.0,
    "sunExposure": "SONNIG",
    "soilType": "HUMOS",
    "rainwaterCapacityLiters": 500,
    "description": "Klassischer Nutz- & Ziergarten mit Gemüsebeeten, Beeren und Kräutern."
  },
  {
    "key": "hochbeet",
    "name": "Hochbeet-Paradies",
    "zoneType": "HOCHBEET",
    "areaSqm": 12.0,
    "sunExposure": "SONNIG",
    "soilType": "HUMOS",
    "rainwaterCapacityLiters": 300,
    "description": "Rückenschonende Hochbeete mit nährstoffreicher 4-Schichten-Füllung."
  },
  {
    "key": "suedbalkon",
    "name": "Südbalkon",
    "zoneType": "BALKON",
    "areaSqm": 8.0,
    "sunExposure": "SONNIG",
    "soilType": "SUBSTRAT",
    "rainwaterCapacityLiters": 50,
    "description": "Kübel, Balkonkästen, Naschtomaten, Chili und mediterrane Kräuter."
  },
  {
    "key": "gewaechshaus",
    "name": "Gewächshaus",
    "zoneType": "GEWAECHSHAUS",
    "areaSqm": 10.0,
    "sunExposure": "SONNIG",
    "soilType": "HUMOS",
    "rainwaterCapacityLiters": 400,
    "description": "Verlängerte Saison für Tomaten, Gurken, Paprika und frühe Salate."
  },
  {
    "key": "zimmer",
    "name": "Zimmerpflanzen-Dschungel",
    "zoneType": "ZIMMER",
    "areaSqm": 15.0,
    "sunExposure": "HALBSCHATTEN",
    "soilType": "SUBSTRAT",
    "rainwaterCapacityLiters": 0,
    "description": "Grünpflanzen, Orchideen und Sukkulenten für Fensterbank & Wohnraum."
  },
  {
    "key": "kleingarten",
    "name": "Kleingarten / Parzelle",
    "zoneType": "KLEINGARTEN",
    "areaSqm": 250.0,
    "sunExposure": "SONNIG",
    "soilType": "LEHMIG",
    "rainwaterCapacityLiters": 1000,
    "description": "Selbstversorger-Parzelle mit Fruchtfolge-Beeten, Obstbäumen und Kompost."
  }
];

export const plantTemplates = [
  {
    "key": "tomate",
    "name": "Tomate",
    "botanicalName": "Solanum lycopersicum",
    "category": "GEMUESE",
    "defaultLocation": "GEWAECHSHAUS",
    "plantFamily": "NACHTSCHATTEN",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "HOCH",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 14,
    "expectedHarvestDays": 75,
    "soilPhMin": 6.0,
    "soilPhMax": 6.8,
    "minTempCelsius": 8,
    "indoorSowMonths": [
      2,
      3,
      4
    ],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 7,
    "germinationDaysMax": 14,
    "germinationTempC": 22,
    "sowingDepthCm": 0.5,
    "spacingCm": 50,
    "careTip": "Regengeschützt stellen, Geiztriebe ausbrechen und nur an den Wurzeln gießen."
  },
  {
    "key": "zucchini",
    "name": "Zucchini",
    "botanicalName": "Cucurbita pepo",
    "category": "GEMUESE",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "KUERBISGEWAECHSE",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "HOCH",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 14,
    "expectedHarvestDays": 55,
    "soilPhMin": 6.0,
    "soilPhMax": 7.2,
    "minTempCelsius": 8,
    "indoorSowMonths": [
      4
    ],
    "outdoorSowMonths": [
      5,
      6
    ],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 6,
    "germinationDaysMax": 10,
    "germinationTempC": 22,
    "sowingDepthCm": 2.0,
    "spacingCm": 80,
    "careTip": "Jung bei 15–20 cm ernten für dauerhaften Nachschub; reichlich Kompost einarbeiten."
  },
  {
    "key": "karotte",
    "name": "Karotte / Möhre",
    "botanicalName": "Daucus carota",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "DOLDENBLUETLER",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 80,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": -2,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      3,
      4,
      5,
      6
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 14,
    "germinationDaysMax": 21,
    "germinationTempC": 14,
    "sowingDepthCm": 1.0,
    "spacingCm": 5,
    "careTip": "Tiefgründiger, steinfreier Boden; Zwiebeln als Nachbarn halten Möhrenfliegen fern."
  },
  {
    "key": "radieschen",
    "name": "Radieschen",
    "botanicalName": "Raphanus sativus",
    "category": "GEMUESE",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "KREUZBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 6,
    "fertilizeIntervalDays": 30,
    "expectedHarvestDays": 28,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": -2,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      3,
      4,
      5,
      6,
      7,
      8,
      9
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      4,
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 4,
    "germinationDaysMax": 8,
    "germinationTempC": 12,
    "sowingDepthCm": 1.0,
    "spacingCm": 5,
    "careTip": "Gleichmäßig feucht halten, damit die Knollen zart bleiben und nicht pelzig werden."
  },
  {
    "key": "basilikum",
    "name": "Basilikum",
    "botanicalName": "Ocimum basilicum",
    "category": "KRAEUTER",
    "defaultLocation": "BALKON",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "HOCH",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 5,
    "fertilizeIntervalDays": 21,
    "expectedHarvestDays": 35,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": 10,
    "indoorSowMonths": [
      3,
      4
    ],
    "outdoorSowMonths": [
      5,
      6
    ],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      6,
      7,
      8,
      9
    ],
    "germinationDaysMin": 7,
    "germinationDaysMax": 14,
    "germinationTempC": 20,
    "sowingDepthCm": 0.2,
    "spacingCm": 20,
    "careTip": "Lichtkeimer (nicht mit Erde bedecken); immer oberhalb eines Blattpaars kappen."
  },
  {
    "key": "erdbeere",
    "name": "Erdbeere",
    "botanicalName": "Fragaria × ananassa",
    "category": "OBST",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "ROSENGEWAECHSE",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 65,
    "soilPhMin": 5.5,
    "soilPhMax": 6.5,
    "minTempCelsius": -15,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      3,
      4,
      8
    ],
    "harvestMonths": [
      5,
      6,
      7,
      8
    ],
    "germinationDaysMin": 14,
    "germinationDaysMax": 28,
    "germinationTempC": 18,
    "sowingDepthCm": 0.2,
    "spacingCm": 30,
    "careTip": "Stroh unter die Früchte legen schützt vor Grauschimmel; Herz nicht mit Erde bedecken."
  },
  {
    "key": "gurke",
    "name": "Salatgurke",
    "botanicalName": "Cucumis sativus",
    "category": "GEMUESE",
    "defaultLocation": "GEWAECHSHAUS",
    "plantFamily": "KUERBISGEWAECHSE",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "HOCH",
    "waterIntervalDays": 1,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 14,
    "expectedHarvestDays": 60,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": 10,
    "indoorSowMonths": [
      4
    ],
    "outdoorSowMonths": [
      5,
      6
    ],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      7,
      8,
      9
    ],
    "germinationDaysMin": 5,
    "germinationDaysMax": 10,
    "germinationTempC": 24,
    "sowingDepthCm": 2.0,
    "spacingCm": 50,
    "careTip": "Mit abgestandenem, lauwarmem Wasser gießen; Kletterhilfe spart Platz im Beet."
  },
  {
    "key": "paprika",
    "name": "Paprika",
    "botanicalName": "Capsicum annuum",
    "category": "GEMUESE",
    "defaultLocation": "GEWAECHSHAUS",
    "plantFamily": "NACHTSCHATTEN",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 14,
    "expectedHarvestDays": 85,
    "soilPhMin": 6.0,
    "soilPhMax": 6.8,
    "minTempCelsius": 10,
    "indoorSowMonths": [
      2,
      3
    ],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 10,
    "germinationDaysMax": 21,
    "germinationTempC": 25,
    "sowingDepthCm": 0.5,
    "spacingCm": 45,
    "careTip": "Königsblüte ausbrechen fördert stärkeres Wachstum und mehr Früchte."
  },
  {
    "key": "chili",
    "name": "Chili / Peperoni",
    "botanicalName": "Capsicum chinense",
    "category": "GEMUESE",
    "defaultLocation": "BALKON",
    "plantFamily": "NACHTSCHATTEN",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 14,
    "expectedHarvestDays": 90,
    "soilPhMin": 6.0,
    "soilPhMax": 6.8,
    "minTempCelsius": 10,
    "indoorSowMonths": [
      1,
      2,
      3
    ],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      8,
      9,
      10
    ],
    "germinationDaysMin": 10,
    "germinationDaysMax": 24,
    "germinationTempC": 26,
    "sowingDepthCm": 0.5,
    "spacingCm": 40,
    "careTip": "Sehr warmer Keimort nötig; vollsonnig stellen und Staunässe unbedingt vermeiden."
  },
  {
    "key": "kopfsalat",
    "name": "Kopfsalat / Pflücksalat",
    "botanicalName": "Lactuca sativa",
    "category": "GEMUESE",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "KORBBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "HALBSCHATTEN",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 45,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": -3,
    "indoorSowMonths": [
      2,
      3
    ],
    "outdoorSowMonths": [
      3,
      4,
      5,
      6,
      7,
      8
    ],
    "plantOutMonths": [
      4,
      5,
      6,
      7
    ],
    "harvestMonths": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 5,
    "germinationDaysMax": 10,
    "germinationTempC": 15,
    "sowingDepthCm": 0.2,
    "spacingCm": 25,
    "careTip": "Lichtkeimer; nicht zu tief pflanzen, sonst fault der Kopf. Ideal als Vor- oder Nachkultur."
  },
  {
    "key": "spinat",
    "name": "Spinat",
    "botanicalName": "Spinacia oleracea",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "SONSTIGE",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "HALBSCHATTEN",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 45,
    "soilPhMin": 6.5,
    "soilPhMax": 7.5,
    "minTempCelsius": -10,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      3,
      4,
      8,
      9
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      4,
      5,
      6,
      10,
      11
    ],
    "germinationDaysMin": 7,
    "germinationDaysMax": 14,
    "germinationTempC": 10,
    "sowingDepthCm": 2.0,
    "spacingCm": 10,
    "careTip": "Ideale Frühjahrs- und Herbstkultur; im Hochsommer schießt Spinat schnell in Blüte."
  },
  {
    "key": "buschbohne",
    "name": "Buschbohne",
    "botanicalName": "Phaseolus vulgaris",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "HUELSENFRUECHTE",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 35,
    "expectedHarvestDays": 60,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": 8,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      5,
      6,
      7
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 8,
    "germinationDaysMax": 14,
    "germinationTempC": 18,
    "sowingDepthCm": 3.0,
    "spacingCm": 10,
    "careTip": "Erst nach den Eisheiligen säen! Bindet Stickstoff im Boden und verbessert die Erde."
  },
  {
    "key": "kartoffel",
    "name": "Kartoffel",
    "botanicalName": "Solanum tuberosum",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "NACHTSCHATTEN",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 4,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 95,
    "soilPhMin": 5.5,
    "soilPhMax": 6.5,
    "minTempCelsius": 2,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      4,
      5
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 14,
    "germinationDaysMax": 21,
    "germinationTempC": 10,
    "sowingDepthCm": 10.0,
    "spacingCm": 35,
    "careTip": "Regelmäßig anhäufeln, damit Knollen kein Licht abbekommen und nicht ergrünen."
  },
  {
    "key": "zwiebel",
    "name": "Speisezwiebel",
    "botanicalName": "Allium cepa",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "LAUCHGEWAECHSE",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 5,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 30,
    "expectedHarvestDays": 110,
    "soilPhMin": 6.2,
    "soilPhMax": 7.2,
    "minTempCelsius": -5,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      3,
      4
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      7,
      8,
      9
    ],
    "germinationDaysMin": 12,
    "germinationDaysMax": 20,
    "germinationTempC": 14,
    "sowingDepthCm": 1.5,
    "spacingCm": 10,
    "careTip": "Wenig gießen, besonders vor der Ernte; reif, wenn zwei Drittel des Laubs umknicken."
  },
  {
    "key": "knoblauch",
    "name": "Knoblauch",
    "botanicalName": "Allium sativum",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "LAUCHGEWAECHSE",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 6,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 30,
    "expectedHarvestDays": 210,
    "soilPhMin": 6.2,
    "soilPhMax": 7.2,
    "minTempCelsius": -15,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      3,
      9,
      10
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      7,
      8
    ],
    "germinationDaysMin": 14,
    "germinationDaysMax": 21,
    "germinationTempC": 10,
    "sowingDepthCm": 4.0,
    "spacingCm": 12,
    "careTip": "Herbstpflanzung liefert größere Knollen; hervorragender Nachbar für Erdbeeren & Rosen."
  },
  {
    "key": "kuerbis",
    "name": "Hokkaido-Kürbis",
    "botanicalName": "Cucurbita maxima",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "KUERBISGEWAECHSE",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "HOCH",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 14,
    "expectedHarvestDays": 100,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": 8,
    "indoorSowMonths": [
      4
    ],
    "outdoorSowMonths": [
      5
    ],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      9,
      10
    ],
    "germinationDaysMin": 7,
    "germinationDaysMax": 12,
    "germinationTempC": 22,
    "sowingDepthCm": 3.0,
    "spacingCm": 100,
    "careTip": "Liebt sonnige Plätze am Kompost; vor dem ersten Nachtfrost mit Stielansatz ernten."
  },
  {
    "key": "kohlrabi",
    "name": "Kohlrabi",
    "botanicalName": "Brassica oleracea",
    "category": "GEMUESE",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "KREUZBLUETLER",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 21,
    "expectedHarvestDays": 60,
    "soilPhMin": 6.5,
    "soilPhMax": 7.2,
    "minTempCelsius": -2,
    "indoorSowMonths": [
      2,
      3
    ],
    "outdoorSowMonths": [
      4,
      5,
      6,
      7
    ],
    "plantOutMonths": [
      4,
      5,
      6,
      7
    ],
    "harvestMonths": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 6,
    "germinationDaysMax": 10,
    "germinationTempC": 16,
    "sowingDepthCm": 1.0,
    "spacingCm": 25,
    "careTip": "Gleichmäßig gießen verhindert Aufplatzen; zart bei ca. 8 cm Knollen-Durchmesser."
  },
  {
    "key": "rotebete",
    "name": "Rote Bete",
    "botanicalName": "Beta vulgaris",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "SONSTIGE",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 85,
    "soilPhMin": 6.2,
    "soilPhMax": 7.2,
    "minTempCelsius": -2,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      4,
      5,
      6
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 10,
    "germinationDaysMax": 16,
    "germinationTempC": 15,
    "sowingDepthCm": 2.0,
    "spacingCm": 12,
    "careTip": "Samenknäuel vereinzeln nach dem Auflaufen; Blätter lassen sich wie Mangold verwenden."
  },
  {
    "key": "lauch",
    "name": "Porree / Lauch",
    "botanicalName": "Allium ampeloprasum",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "LAUCHGEWAECHSE",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 21,
    "expectedHarvestDays": 130,
    "soilPhMin": 6.2,
    "soilPhMax": 7.2,
    "minTempCelsius": -12,
    "indoorSowMonths": [
      2,
      3
    ],
    "outdoorSowMonths": [
      4
    ],
    "plantOutMonths": [
      5,
      6
    ],
    "harvestMonths": [
      9,
      10,
      11,
      12,
      1
    ],
    "germinationDaysMin": 12,
    "germinationDaysMax": 20,
    "germinationTempC": 16,
    "sowingDepthCm": 1.0,
    "spacingCm": 15,
    "careTip": "Tief pflanzen und anhäufeln für lange weiße Schäfte; Winterlauch übersteht starken Frost."
  },
  {
    "key": "mangold",
    "name": "Mangold",
    "botanicalName": "Beta vulgaris subsp. vulgaris",
    "category": "GEMUESE",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "SONSTIGE",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 21,
    "expectedHarvestDays": 65,
    "soilPhMin": 6.2,
    "soilPhMax": 7.2,
    "minTempCelsius": -5,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      4,
      5,
      6,
      7
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "germinationDaysMin": 10,
    "germinationDaysMax": 16,
    "germinationTempC": 15,
    "sowingDepthCm": 2.0,
    "spacingCm": 25,
    "careTip": "Immer die äußeren Stiele abdrehen, das Herz stehen lassen — wächst bis in den Spätherbst nach."
  },
  {
    "key": "rucola",
    "name": "Rucola / Rauke",
    "botanicalName": "Eruca sativa",
    "category": "GEMUESE",
    "defaultLocation": "BALKON",
    "plantFamily": "KREUZBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 7,
    "fertilizeIntervalDays": 30,
    "expectedHarvestDays": 35,
    "soilPhMin": 6.0,
    "soilPhMax": 7.2,
    "minTempCelsius": -4,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      3,
      4,
      5,
      6,
      7,
      8,
      9
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      4,
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 4,
    "germinationDaysMax": 8,
    "germinationTempC": 15,
    "sowingDepthCm": 0.5,
    "spacingCm": 10,
    "careTip": "Wächst rasant auf Balkon und Hochbeet; jung geerntet am aromatischsten."
  },
  {
    "key": "himbeere",
    "name": "Himbeere",
    "botanicalName": "Rubus idaeus",
    "category": "OBST",
    "defaultLocation": "FREILAND",
    "plantFamily": "ROSENGEWAECHSE",
    "feederClass": "MEHRJAEHRIG",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 30,
    "expectedHarvestDays": 90,
    "soilPhMin": 5.5,
    "soilPhMax": 6.5,
    "minTempCelsius": -20,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      3,
      4,
      10,
      11
    ],
    "harvestMonths": [
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 21,
    "germinationDaysMax": 35,
    "germinationTempC": 16,
    "sowingDepthCm": 0.5,
    "spacingCm": 50,
    "careTip": "Sommerhimbeeren nach der Ernte am Boden abschneiden; Herbsthimbeeren im Spätwinter."
  },
  {
    "key": "apfelbaum",
    "name": "Apfelbaum (Spalier/Zwerg)",
    "botanicalName": "Malus domestica",
    "category": "OBST",
    "defaultLocation": "FREILAND",
    "plantFamily": "ROSENGEWAECHSE",
    "feederClass": "MEHRJAEHRIG",
    "lightNeed": "SONNIG",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 7,
    "winterWaterIntervalDays": 21,
    "fertilizeIntervalDays": 45,
    "expectedHarvestDays": 150,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": -25,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      3,
      4,
      10,
      11
    ],
    "harvestMonths": [
      8,
      9,
      10
    ],
    "germinationDaysMin": 30,
    "germinationDaysMax": 60,
    "germinationTempC": 12,
    "sowingDepthCm": 1.0,
    "spacingCm": 200,
    "careTip": "Winterschnitt im Februar/März an frostfreien Tagen fördert Fruchtbildung und Licht."
  },
  {
    "key": "rosmarin",
    "name": "Rosmarin",
    "botanicalName": "Salvia rosmarinus",
    "category": "KRAEUTER",
    "defaultLocation": "BALKON",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 5,
    "winterWaterIntervalDays": 12,
    "fertilizeIntervalDays": 45,
    "expectedHarvestDays": 60,
    "soilPhMin": 6.5,
    "soilPhMax": 7.5,
    "minTempCelsius": -5,
    "indoorSowMonths": [
      3,
      4
    ],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "germinationDaysMin": 14,
    "germinationDaysMax": 28,
    "germinationTempC": 20,
    "sowingDepthCm": 0.3,
    "spacingCm": 40,
    "careTip": "Durchlässige, magere Erde mit Sand; lieber etwas trockener halten als zu nass."
  },
  {
    "key": "minze",
    "name": "Pfefferminze",
    "botanicalName": "Mentha × piperita",
    "category": "KRAEUTER",
    "defaultLocation": "BALKON",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "MEHRJAEHRIG",
    "lightNeed": "HALBSCHATTEN",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 45,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": -20,
    "indoorSowMonths": [
      3,
      4
    ],
    "outdoorSowMonths": [
      4,
      5
    ],
    "plantOutMonths": [
      4,
      5
    ],
    "harvestMonths": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 10,
    "germinationDaysMax": 18,
    "germinationTempC": 18,
    "sowingDepthCm": 0.2,
    "spacingCm": 35,
    "careTip": "Im Beet unbedingt mit Wurzelsperre oder im separaten Kübel pflanzen, da stark wuchernd."
  },
  {
    "key": "schnittlauch",
    "name": "Schnittlauch",
    "botanicalName": "Allium schoenoprasum",
    "category": "KRAEUTER",
    "defaultLocation": "BALKON",
    "plantFamily": "LAUCHGEWAECHSE",
    "feederClass": "MEHRJAEHRIG",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 50,
    "soilPhMin": 6.2,
    "soilPhMax": 7.2,
    "minTempCelsius": -20,
    "indoorSowMonths": [
      3
    ],
    "outdoorSowMonths": [
      4,
      5,
      6
    ],
    "plantOutMonths": [
      4,
      5
    ],
    "harvestMonths": [
      4,
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 10,
    "germinationDaysMax": 18,
    "germinationTempC": 16,
    "sowingDepthCm": 0.5,
    "spacingCm": 20,
    "careTip": "Immer 3–5 cm über dem Boden schneiden; violette Blüten sind essbar und bienenfreundlich."
  },
  {
    "key": "petersilie",
    "name": "Petersilie",
    "botanicalName": "Petroselinum crispum",
    "category": "KRAEUTER",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "DOLDENBLUETLER",
    "feederClass": "MITTELZEHRER",
    "lightNeed": "HALBSCHATTEN",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 65,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": -10,
    "indoorSowMonths": [
      3
    ],
    "outdoorSowMonths": [
      4,
      5,
      6,
      7
    ],
    "plantOutMonths": [
      4,
      5
    ],
    "harvestMonths": [
      5,
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "germinationDaysMin": 18,
    "germinationDaysMax": 28,
    "germinationTempC": 16,
    "sowingDepthCm": 1.0,
    "spacingCm": 20,
    "careTip": "Keimt langsam — Geduld haben und Saatbeet feucht halten; nie direkt hinter sich selbst säen."
  },
  {
    "key": "lavendel",
    "name": "Echter Lavendel",
    "botanicalName": "Lavandula angustifolia",
    "category": "BLUMEN",
    "defaultLocation": "FREILAND",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 6,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 60,
    "expectedHarvestDays": 90,
    "soilPhMin": 6.8,
    "soilPhMax": 7.8,
    "minTempCelsius": -15,
    "indoorSowMonths": [
      2,
      3
    ],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      4,
      5
    ],
    "harvestMonths": [
      6,
      7,
      8
    ],
    "germinationDaysMin": 14,
    "germinationDaysMax": 28,
    "germinationTempC": 18,
    "sowingDepthCm": 0.2,
    "spacingCm": 40,
    "careTip": "Nach der Blüte um ein Drittel kürzen, aber nicht ins alte Holz schneiden; Top-Bienenweide."
  },
  {
    "key": "sonnenblume",
    "name": "Sonnenblume",
    "botanicalName": "Helianthus annuus",
    "category": "BLUMEN",
    "defaultLocation": "FREILAND",
    "plantFamily": "KORBBLUETLER",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 21,
    "expectedHarvestDays": 90,
    "soilPhMin": 6.0,
    "soilPhMax": 7.2,
    "minTempCelsius": 2,
    "indoorSowMonths": [
      4
    ],
    "outdoorSowMonths": [
      4,
      5,
      6
    ],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      8,
      9,
      10
    ],
    "germinationDaysMin": 7,
    "germinationDaysMax": 14,
    "germinationTempC": 18,
    "sowingDepthCm": 2.0,
    "spacingCm": 40,
    "careTip": "Windgeschützt pflanzen; hohe Sorten anbinden. Samenköpfe im Herbst für Vögel stehen lassen."
  },
  {
    "key": "ringelblume",
    "name": "Ringelblume",
    "botanicalName": "Calendula officinalis",
    "category": "BLUMEN",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "KORBBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 4,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 45,
    "expectedHarvestDays": 55,
    "soilPhMin": 6.0,
    "soilPhMax": 7.2,
    "minTempCelsius": -5,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      4,
      5,
      6
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 7,
    "germinationDaysMax": 14,
    "germinationTempC": 15,
    "sowingDepthCm": 1.5,
    "spacingCm": 25,
    "careTip": "Gesundheitspflanze im Gemüsebeet: schützt Nachbarwurzeln vor Nematoden."
  },
  {
    "key": "monstera",
    "name": "Monstera Deliciosa",
    "botanicalName": "Monstera deliciosa",
    "category": "ZIMMERPFLANZE",
    "defaultLocation": "FENSTERBANK",
    "plantFamily": "ZIMMER",
    "feederClass": "ZIMMER",
    "lightNeed": "HELL_INDIREKT",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 7,
    "winterWaterIntervalDays": 12,
    "fertilizeIntervalDays": 21,
    "expectedHarvestDays": 365,
    "soilPhMin": 5.5,
    "soilPhMax": 6.5,
    "minTempCelsius": 15,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [],
    "harvestMonths": [],
    "germinationDaysMin": 0,
    "germinationDaysMax": 0,
    "germinationTempC": 22,
    "sowingDepthCm": 0.0,
    "spacingCm": 60,
    "careTip": "Oberste 3 cm Erde vor dem Gießen antrocknen lassen; Luftwurzeln am Moosstab führen."
  },
  {
    "key": "ficus",
    "name": "Geigenfeige / Ficus",
    "botanicalName": "Ficus lyrata",
    "category": "ZIMMERPFLANZE",
    "defaultLocation": "FENSTERBANK",
    "plantFamily": "ZIMMER",
    "feederClass": "ZIMMER",
    "lightNeed": "HELL_INDIREKT",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 7,
    "winterWaterIntervalDays": 12,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 365,
    "soilPhMin": 6.0,
    "soilPhMax": 7.0,
    "minTempCelsius": 15,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [],
    "harvestMonths": [],
    "germinationDaysMin": 0,
    "germinationDaysMax": 0,
    "germinationTempC": 20,
    "sowingDepthCm": 0.0,
    "spacingCm": 50,
    "careTip": "Standorttreu ohne Zugluft; Blätter gelegentlich mit weichem Tuch entstauben."
  },
  {
    "key": "einblatt",
    "name": "Einblatt",
    "botanicalName": "Spathiphyllum wallisii",
    "category": "ZIMMERPFLANZE",
    "defaultLocation": "FENSTERBANK",
    "plantFamily": "ZIMMER",
    "feederClass": "ZIMMER",
    "lightNeed": "HALBSCHATTEN",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 4,
    "winterWaterIntervalDays": 8,
    "fertilizeIntervalDays": 21,
    "expectedHarvestDays": 365,
    "soilPhMin": 5.5,
    "soilPhMax": 6.5,
    "minTempCelsius": 15,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [],
    "harvestMonths": [],
    "germinationDaysMin": 0,
    "germinationDaysMax": 0,
    "germinationTempC": 20,
    "sowingDepthCm": 0.0,
    "spacingCm": 35,
    "careTip": "Zeigt Durst durch hängende Blätter an; kalkarmes Wasser und gelegentliches Besprühen."
  },
  {
    "key": "bogenhanf",
    "name": "Bogenhanf",
    "botanicalName": "Dracaena trifasciata",
    "category": "ZIMMERPFLANZE",
    "defaultLocation": "FENSTERBANK",
    "plantFamily": "ZIMMER",
    "feederClass": "ZIMMER",
    "lightNeed": "HELL_INDIREKT",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 14,
    "winterWaterIntervalDays": 24,
    "fertilizeIntervalDays": 45,
    "expectedHarvestDays": 365,
    "soilPhMin": 6.0,
    "soilPhMax": 7.5,
    "minTempCelsius": 12,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [],
    "harvestMonths": [],
    "germinationDaysMin": 0,
    "germinationDaysMax": 0,
    "germinationTempC": 20,
    "sowingDepthCm": 0.0,
    "spacingCm": 25,
    "careTip": "Äußerst pflegeleicht; im Winter sehr sparsam gießen, da Wurzeln rasch faulen."
  },
  {
    "key": "efeutute",
    "name": "Efeutute",
    "botanicalName": "Epipremnum aureum",
    "category": "ZIMMERPFLANZE",
    "defaultLocation": "FENSTERBANK",
    "plantFamily": "ZIMMER",
    "feederClass": "ZIMMER",
    "lightNeed": "HALBSCHATTEN",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 6,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 365,
    "soilPhMin": 5.8,
    "soilPhMax": 6.8,
    "minTempCelsius": 15,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [],
    "harvestMonths": [],
    "germinationDaysMin": 0,
    "germinationDaysMax": 0,
    "germinationTempC": 20,
    "sowingDepthCm": 0.0,
    "spacingCm": 30,
    "careTip": "Perfekt für Ampeln oder Regale; lässt sich kinderleicht über Kopfstecklinge im Wasser vermehren."
  },
  {
    "key": "brokkoli",
    "name": "Brokkoli",
    "botanicalName": "Brassica oleracea var. italica",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "KREUZBLUETLER",
    "feederClass": "STARKZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 2,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 14,
    "expectedHarvestDays": 80,
    "soilPhMin": 6.5,
    "soilPhMax": 7.2,
    "minTempCelsius": -5,
    "indoorSowMonths": [
      3,
      4
    ],
    "outdoorSowMonths": [
      5,
      6
    ],
    "plantOutMonths": [
      4,
      5,
      6
    ],
    "harvestMonths": [
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 6,
    "germinationDaysMax": 10,
    "germinationTempC": 16,
    "sowingDepthCm": 1.0,
    "spacingCm": 45,
    "careTip": "Hauptkopf ernten, solange Knospen fest geschlossen sind — danach folgen viele Seitentriebe."
  },
  {
    "key": "erbse",
    "name": "Zuckererbse / Markerbs",
    "botanicalName": "Pisum sativum",
    "category": "GEMUESE",
    "defaultLocation": "FREILAND",
    "plantFamily": "HUELSENFRUECHTE",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 3,
    "winterWaterIntervalDays": 10,
    "fertilizeIntervalDays": 35,
    "expectedHarvestDays": 65,
    "soilPhMin": 6.0,
    "soilPhMax": 7.2,
    "minTempCelsius": -4,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      3,
      4,
      5,
      6
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      6,
      7,
      8
    ],
    "germinationDaysMin": 8,
    "germinationDaysMax": 14,
    "germinationTempC": 10,
    "sowingDepthCm": 3.0,
    "spacingCm": 8,
    "careTip": "Früh säbar (keimt schon ab 5 °C); Ranknetz frühzeitig aufstellen, sammelt Stickstoff im Boden."
  },
  {
    "key": "feldsalat",
    "name": "Feldsalat / Rapunzel",
    "botanicalName": "Valerianella locusta",
    "category": "GEMUESE",
    "defaultLocation": "HOCHBEET",
    "plantFamily": "SONSTIGE",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "HALBSCHATTEN",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 4,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 40,
    "expectedHarvestDays": 55,
    "soilPhMin": 6.2,
    "soilPhMax": 7.2,
    "minTempCelsius": -15,
    "indoorSowMonths": [],
    "outdoorSowMonths": [
      8,
      9,
      10
    ],
    "plantOutMonths": [],
    "harvestMonths": [
      10,
      11,
      12,
      1,
      2,
      3
    ],
    "germinationDaysMin": 10,
    "germinationDaysMax": 18,
    "germinationTempC": 12,
    "sowingDepthCm": 0.5,
    "spacingCm": 8,
    "careTip": "Extrem frostharter Wintersalat — wächst nach Tomaten oder Bohnen als perfekte Nachkultur."
  },
  {
    "key": "thymian",
    "name": "Echter Thymian",
    "botanicalName": "Thymus vulgaris",
    "category": "KRAEUTER",
    "defaultLocation": "BALKON",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 6,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 60,
    "expectedHarvestDays": 70,
    "soilPhMin": 6.5,
    "soilPhMax": 7.5,
    "minTempCelsius": -15,
    "indoorSowMonths": [
      3,
      4
    ],
    "outdoorSowMonths": [
      4,
      5
    ],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "germinationDaysMin": 12,
    "germinationDaysMax": 21,
    "germinationTempC": 18,
    "sowingDepthCm": 0.2,
    "spacingCm": 25,
    "careTip": "Durchlässige, sandige Erde; nach der Blüte um ein Drittel einkürzen."
  },
  {
    "key": "salbei",
    "name": "Garten-Salbei",
    "botanicalName": "Salvia officinalis",
    "category": "KRAEUTER",
    "defaultLocation": "BALKON",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "lightNeed": "SONNIG",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 5,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 45,
    "expectedHarvestDays": 75,
    "soilPhMin": 6.5,
    "soilPhMax": 7.5,
    "minTempCelsius": -15,
    "indoorSowMonths": [
      3,
      4
    ],
    "outdoorSowMonths": [
      5
    ],
    "plantOutMonths": [
      5
    ],
    "harvestMonths": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "germinationDaysMin": 14,
    "germinationDaysMax": 21,
    "germinationTempC": 18,
    "sowingDepthCm": 0.5,
    "spacingCm": 40,
    "careTip": "Winterhartes Heilkraut und hervorragender Nachbar gegen Kohlweißling & Schnecken."
  },
  {
    "key": "johannisbeere",
    "name": "Rote Johannisbeere",
    "botanicalName": "Ribes rubrum",
    "category": "OBST",
    "defaultLocation": "FREILAND",
    "plantFamily": "SONSTIGE",
    "feederClass": "MEHRJAEHRIG",
    "lightNeed": "SONNIG",
    "waterNeed": "MITTEL",
    "waterIntervalDays": 4,
    "winterWaterIntervalDays": 14,
    "fertilizeIntervalDays": 30,
    "expectedHarvestDays": 100,
    "soilPhMin": 5.8,
    "soilPhMax": 6.8,
    "minTempCelsius": -25,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [
      3,
      4,
      10,
      11
    ],
    "harvestMonths": [
      6,
      7,
      8
    ],
    "germinationDaysMin": 21,
    "germinationDaysMax": 35,
    "germinationTempC": 14,
    "sowingDepthCm": 0.5,
    "spacingCm": 120,
    "careTip": "Flachwurzler: Baumscheibe mulchen statt tief hacken; älteste Triebe im Spätwinter auslichten."
  },
  {
    "key": "orchidee",
    "name": "Phalaenopsis-Orchidee",
    "botanicalName": "Phalaenopsis",
    "category": "ZIMMERPFLANZE",
    "defaultLocation": "FENSTERBANK",
    "plantFamily": "ZIMMER",
    "feederClass": "ZIMMER",
    "lightNeed": "HELL_INDIREKT",
    "waterNeed": "NIEDRIG",
    "waterIntervalDays": 8,
    "winterWaterIntervalDays": 12,
    "fertilizeIntervalDays": 28,
    "expectedHarvestDays": 365,
    "soilPhMin": 5.5,
    "soilPhMax": 6.2,
    "minTempCelsius": 16,
    "indoorSowMonths": [],
    "outdoorSowMonths": [],
    "plantOutMonths": [],
    "harvestMonths": [],
    "germinationDaysMin": 0,
    "germinationDaysMax": 0,
    "germinationTempC": 22,
    "sowingDepthCm": 0.0,
    "spacingCm": 25,
    "careTip": "Einmal wöchentlich 10 Min. in zimmerwarmes Wasser tauchen und komplett abtropfen lassen."
  }
];

export const checklistGroups = [
  {
    "key": "FRUEHJAHR",
    "title": "Frühjahrsstart (März–April)",
    "seasonHint": "Bodenvorbereitung & Voranzucht",
    "items": [
      "Beete von Winterlaub befreien und reifen Kompost einarbeiten",
      "Saatgut-Bestand prüfen und Keimprobe bei älteren Tütchen machen",
      "Tomaten, Paprika & Chili auf warmer Fensterbank vorziehen",
      "Regentonnen reinigen und Zulauf nach dem letzten Dauerfrost anschließen",
      "Obstbäume & Beerensträucher an frostfreien Tagen zurückschneiden",
      "Gartengeräte schärfen, ölen und Rankhilfen kontrollieren"
    ]
  },
  {
    "key": "EISHEILIGE",
    "title": "Eisheilige & Auspflanzen (Mai)",
    "seasonHint": "Ab ca. 16. Mai frostfrei in Mitteleuropa",
    "items": [
      "Jungpflanzen 5–7 Tage im Halbschatten abhärten (UV-Schutz)",
      "Tomaten, Gurken, Zucchini, Paprika & Basilikum auspflanzen",
      "Buschbohnen und Kürbis direkt ins warme Beet säen",
      "Stützstäbe, Tomatenspiralen und Mulchschicht anbringen",
      "Schneckenbarrieren und Mischkultur-Partner (z. B. Ringelblume) prüfen"
    ]
  },
  {
    "key": "HOCHSOMMER",
    "title": "Hochsommer & Urlaubs-Gießplan",
    "seasonHint": "Hitzeschutz & Erntespitze",
    "items": [
      "Morgens früh oder abends spät direkt an der Wurzel gießen",
      "Beete 3–5 cm mit Rasenschnitt oder Stroh gegen Verdunstung mulchen",
      "Tomaten regelmäßig ausgeizen und auf Braunfäule kontrollieren",
      "Abgeerntete Frühbeete direkt mit Nachkulturen (Spinat, Radieschen, Feldsalat) besäen",
      "Für Urlaubstage Gießvertretung, Ollas oder Tropf-System vorbereiten"
    ]
  },
  {
    "key": "HERBST",
    "title": "Herbst & Einwintern (Okt–Nov)",
    "seasonHint": "Frostschutz & Bodenruhe",
    "items": [
      "Frostempfindliche Kübelpflanzen (Rosmarin, Chili, Zitrus) einräumen",
      "Leere Beete mit Gründüngung (Phacelia, Senf) oder Laub-Mulch schützen",
      "Kürbisse und letzte grüne Tomaten vor dem ersten Nachtfrost ernten",
      "Wasserleitungen, Schläuche und Regentonnen frostsicher entleeren",
      "Knoblauch & Frühlingsblumenzwiebeln für das nächste Jahr stecken"
    ]
  },
  {
    "key": "ZIMMER_WINTER",
    "title": "Zimmerpflanzen-Winterpflege",
    "seasonHint": "Wenig Licht & trockene Heizungsluft",
    "items": [
      "Gießintervalle im Winter deutlich verlängern (Staunässe vermeiden)",
      "Düngung von November bis Februar pausieren oder stark reduzieren",
      "Pflanzen näher ans helle Fenster rücken (ohne kalte Zugluft beim Lüften)",
      "Blätter regelmäßig entstauben und auf Spinnmilben/Trauermücken prüfen",
      "Luftfeuchtigkeit für tropische Pflanzen durch Wasserschalen erhöhen"
    ]
  }
];

export const companionProfiles = [
  {
    "key": "tomate",
    "name": "Tomate",
    "plantFamily": "NACHTSCHATTEN",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "basilikum",
      "karotte",
      "knoblauch",
      "zwiebel",
      "kopfsalat",
      "petersilie",
      "spinat",
      "ringelblume",
      "buschbohne",
      "lauch"
    ],
    "badNeighbors": [
      "kartoffel",
      "gurke",
      "kohlrabi",
      "paprika"
    ],
    "benefitNote": "Basilikum & Ringelblume stärken das Aroma und halten Schädlinge fern; Abstand zu Kartoffeln senkt Braunfäule-Risiko."
  },
  {
    "key": "karotte",
    "name": "Karotte",
    "plantFamily": "DOLDENBLUETLER",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "zwiebel",
      "knoblauch",
      "lauch",
      "schnittlauch",
      "tomate",
      "radieschen",
      "kopfsalat",
      "buschbohne",
      "ringelblume"
    ],
    "badNeighbors": [
      "petersilie",
      "rotebete"
    ],
    "benefitNote": "Klassische Mischkultur mit Zwiebel & Lauch: gegenseitiger Schutz vor Möhren- und Zwiebelfliege."
  },
  {
    "key": "zwiebel",
    "name": "Zwiebel",
    "plantFamily": "LAUCHGEWAECHSE",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "karotte",
      "erdbeere",
      "kopfsalat",
      "gurke",
      "tomate",
      "rotebete",
      "mangold"
    ],
    "badNeighbors": [
      "buschbohne",
      "kohlrabi",
      "lauch",
      "knoblauch"
    ],
    "benefitNote": "Ätherische Öle vertreiben viele Pilze und Fliegen; verträgt sich nicht mit Bohnen."
  },
  {
    "key": "basilikum",
    "name": "Basilikum",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "tomate",
      "paprika",
      "chili",
      "zucchini",
      "gurke",
      "kohlrabi"
    ],
    "badNeighbors": [
      "rosmarin",
      "minze"
    ],
    "benefitNote": "Ideal unter Tomaten & Paprika: schützt vor Mehltau und weißer Fliege."
  },
  {
    "key": "zucchini",
    "name": "Zucchini",
    "plantFamily": "KUERBISGEWAECHSE",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "buschbohne",
      "zwiebel",
      "basilikum",
      "ringelblume",
      "kopfsalat",
      "spinat"
    ],
    "badNeighbors": [
      "gurke",
      "kuerbis",
      "kartoffel"
    ],
    "benefitNote": "Bohnen liefern Stickstoff für den Starkzehrer Zucchini; nicht neben andere Kürbisgewächse."
  },
  {
    "key": "gurke",
    "name": "Salatgurke",
    "plantFamily": "KUERBISGEWAECHSE",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "buschbohne",
      "kopfsalat",
      "zwiebel",
      "basilikum",
      "spinat",
      "kohlrabi",
      "knoblauch"
    ],
    "badNeighbors": [
      "tomate",
      "kartoffel",
      "radieschen",
      "zucchini"
    ],
    "benefitNote": "Liebt feuchte Wärme, während Tomaten trockene Luft bevorzugen — daher getrennt pflanzen."
  },
  {
    "key": "erdbeere",
    "name": "Erdbeere",
    "plantFamily": "ROSENGEWAECHSE",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "knoblauch",
      "zwiebel",
      "schnittlauch",
      "kopfsalat",
      "spinat",
      "buschbohne",
      "radieschen",
      "ringelblume"
    ],
    "badNeighbors": [
      "kohlrabi",
      "kartoffel"
    ],
    "benefitNote": "Knoblauch & Zwiebeln dazwischen schützen zuverlässig vor Grauschimmel."
  },
  {
    "key": "radieschen",
    "name": "Radieschen",
    "plantFamily": "KREUZBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "goodNeighbors": [
      "karotte",
      "kopfsalat",
      "spinat",
      "tomate",
      "erdbeere",
      "buschbohne",
      "mangold"
    ],
    "badNeighbors": [
      "gurke",
      "kohlrabi",
      "rucola"
    ],
    "benefitNote": "Schnelle Markiersaat zwischen langsam keimenden Karotten; nutzt Lücken optimal."
  },
  {
    "key": "kopfsalat",
    "name": "Salat",
    "plantFamily": "KORBBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "goodNeighbors": [
      "radieschen",
      "karotte",
      "erdbeere",
      "tomate",
      "gurke",
      "kohlrabi",
      "zwiebel",
      "buschbohne",
      "rotebete"
    ],
    "badNeighbors": [
      "petersilie"
    ],
    "benefitNote": "Universeller Lückenfüller, der den Boden schattiert und feucht hält."
  },
  {
    "key": "buschbohne",
    "name": "Buschbohne",
    "plantFamily": "HUELSENFRUECHTE",
    "feederClass": "SCHWACHZEHRER",
    "goodNeighbors": [
      "gurke",
      "zucchini",
      "kartoffel",
      "kohlrabi",
      "kopfsalat",
      "radieschen",
      "erdbeere",
      "rotebete",
      "tomate"
    ],
    "badNeighbors": [
      "zwiebel",
      "knoblauch",
      "lauch",
      "schnittlauch"
    ],
    "benefitNote": "Stickstoffsammler: wertet das Beet für nachfolgende Starkzehrer auf; meidet alle Lauchgewächse."
  },
  {
    "key": "kartoffel",
    "name": "Kartoffel",
    "plantFamily": "NACHTSCHATTEN",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "buschbohne",
      "spinat",
      "kohlrabi",
      "ringelblume",
      "knoblauch"
    ],
    "badNeighbors": [
      "tomate",
      "paprika",
      "chili",
      "gurke",
      "zucchini",
      "kuerbis",
      "erdbeere",
      "sonnenblume"
    ],
    "benefitNote": "Nie neben Tomaten oder andere Nachtschattengewächse (Kraut- und Braunfäule)."
  },
  {
    "key": "paprika",
    "name": "Paprika",
    "plantFamily": "NACHTSCHATTEN",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "basilikum",
      "karotte",
      "kopfsalat",
      "zwiebel",
      "knoblauch",
      "ringelblume"
    ],
    "badNeighbors": [
      "kartoffel",
      "tomate",
      "kohlrabi"
    ],
    "benefitNote": "Profitiert stark von Basilikum und Ringelblume im warmen Hochbeet."
  },
  {
    "key": "chili",
    "name": "Chili",
    "plantFamily": "NACHTSCHATTEN",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "basilikum",
      "karotte",
      "zwiebel",
      "knoblauch",
      "ringelblume"
    ],
    "badNeighbors": [
      "kartoffel",
      "kohlrabi"
    ],
    "benefitNote": "Ähnliche Ansprüche wie Paprika; liebt sonnige, geschützte Plätze."
  },
  {
    "key": "spinat",
    "name": "Spinat",
    "plantFamily": "SONSTIGE",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "erdbeere",
      "tomate",
      "kartoffel",
      "kohlrabi",
      "radieschen",
      "buschbohne",
      "gurke"
    ],
    "badNeighbors": [
      "rotebete",
      "mangold"
    ],
    "benefitNote": "Saponine in den Wurzeln fördern Nachbarpflanzen und lockern die Erde."
  },
  {
    "key": "knoblauch",
    "name": "Knoblauch",
    "plantFamily": "LAUCHGEWAECHSE",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "erdbeere",
      "tomate",
      "karotte",
      "gurke",
      "kartoffel",
      "paprika",
      "himbeere",
      "apfelbaum"
    ],
    "badNeighbors": [
      "buschbohne",
      "zwiebel",
      "lauch"
    ],
    "benefitNote": "Natürlicher Pflanzenschutz gegen Pilzkrankheiten und Wühlmäuse."
  },
  {
    "key": "kuerbis",
    "name": "Kürbis",
    "plantFamily": "KUERBISGEWAECHSE",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "buschbohne",
      "zwiebel",
      "ringelblume",
      "sonnenblume"
    ],
    "badNeighbors": [
      "kartoffel",
      "zucchini",
      "gurke"
    ],
    "benefitNote": "Klassisch im Milpa-Beet mit Bohnen; braucht viel Platz und Nährstoffe."
  },
  {
    "key": "kohlrabi",
    "name": "Kohlrabi",
    "plantFamily": "KREUZBLUETLER",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "kopfsalat",
      "spinat",
      "buschbohne",
      "kartoffel",
      "rotebete",
      "lauch",
      "basilikum"
    ],
    "badNeighbors": [
      "tomate",
      "erdbeere",
      "zwiebel",
      "radieschen",
      "rucola"
    ],
    "benefitNote": "Lauch & Salat lenken Kohlweißlinge ab; nicht mit anderen Kreuzblütlern kombinieren."
  },
  {
    "key": "rotebete",
    "name": "Rote Bete",
    "plantFamily": "SONSTIGE",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "buschbohne",
      "kohlrabi",
      "kopfsalat",
      "zwiebel",
      "knoblauch",
      "gurke"
    ],
    "badNeighbors": [
      "spinat",
      "mangold",
      "karotte"
    ],
    "benefitNote": "Verträgt sich nicht mit der eigenen Gänsefuß-Familie (Spinat, Mangold)."
  },
  {
    "key": "lauch",
    "name": "Lauch / Porree",
    "plantFamily": "LAUCHGEWAECHSE",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "karotte",
      "kohlrabi",
      "tomate",
      "kopfsalat",
      "erdbeere"
    ],
    "badNeighbors": [
      "buschbohne",
      "zwiebel",
      "knoblauch",
      "rotebete"
    ],
    "benefitNote": "Spitzen-Partner für Karotten und Kohlrabi."
  },
  {
    "key": "mangold",
    "name": "Mangold",
    "plantFamily": "SONSTIGE",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "buschbohne",
      "karotte",
      "kohlrabi",
      "radieschen",
      "zwiebel",
      "kopfsalat"
    ],
    "badNeighbors": [
      "spinat",
      "rotebete"
    ],
    "benefitNote": "Langlebiger Ertragsspender im Hochbeet."
  },
  {
    "key": "rucola",
    "name": "Rucola",
    "plantFamily": "KREUZBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "goodNeighbors": [
      "kopfsalat",
      "tomate",
      "karotte",
      "buschbohne",
      "erdbeere"
    ],
    "badNeighbors": [
      "kohlrabi",
      "radieschen"
    ],
    "benefitNote": "Schnell wachsend; Abstand zu anderen Kohlgewächsen mindert Erdfloh-Befall."
  },
  {
    "key": "petersilie",
    "name": "Petersilie",
    "plantFamily": "DOLDENBLUETLER",
    "feederClass": "MITTELZEHRER",
    "goodNeighbors": [
      "tomate",
      "radieschen",
      "zwiebel",
      "schnittlauch",
      "paprika"
    ],
    "badNeighbors": [
      "kopfsalat",
      "karotte"
    ],
    "benefitNote": "Unverträglich mit Kopfsalat und anderen Doldenblütlern wie Karotte."
  },
  {
    "key": "schnittlauch",
    "name": "Schnittlauch",
    "plantFamily": "LAUCHGEWAECHSE",
    "feederClass": "MEHRJAEHRIG",
    "goodNeighbors": [
      "karotte",
      "erdbeere",
      "tomate",
      "petersilie",
      "apfelbaum"
    ],
    "badNeighbors": [
      "buschbohne",
      "zwiebel"
    ],
    "benefitNote": "Stärkt Obstbäume und Erdbeeren gegen Pilze."
  },
  {
    "key": "rosmarin",
    "name": "Rosmarin",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "goodNeighbors": [
      "karotte",
      "kohlrabi",
      "buschbohne",
      "lavendel"
    ],
    "badNeighbors": [
      "basilikum"
    ],
    "benefitNote": "Stark duftendes mediterranes Kraut, das Kohlweißlinge & Möhrenfliegen irritiert."
  },
  {
    "key": "lavendel",
    "name": "Lavendel",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "goodNeighbors": [
      "rosmarin",
      "erdbeere",
      "apfelbaum"
    ],
    "badNeighbors": [
      "basilikum",
      "minze"
    ],
    "benefitNote": "Zieht Bestäuber an und hält Blattläuse sowie Ameisen auf Abstand."
  },
  {
    "key": "ringelblume",
    "name": "Ringelblume",
    "plantFamily": "KORBBLUETLER",
    "feederClass": "SCHWACHZEHRER",
    "goodNeighbors": [
      "tomate",
      "kartoffel",
      "karotte",
      "erdbeere",
      "zucchini",
      "kuerbis",
      "paprika",
      "chili"
    ],
    "badNeighbors": [],
    "benefitNote": "Alleskönner-Heilpflanze für fast jedes Gemüsebeet (Boden-Gesundung)."
  },
  {
    "key": "sonnenblume",
    "name": "Sonnenblume",
    "plantFamily": "KORBBLUETLER",
    "feederClass": "STARKZEHRER",
    "goodNeighbors": [
      "kuerbis",
      "gurke",
      "buschbohne",
      "zucchini"
    ],
    "badNeighbors": [
      "kartoffel"
    ],
    "benefitNote": "Zieht Bienen an und dient Rankbohnen als natürliche Kletterstange."
  },
  {
    "key": "minze",
    "name": "Pfefferminze",
    "plantFamily": "LIPPENBLUETLER",
    "feederClass": "MEHRJAEHRIG",
    "goodNeighbors": [
      "kohlrabi",
      "tomate",
      "karotte"
    ],
    "badNeighbors": [
      "basilikum",
      "lavendel"
    ],
    "benefitNote": "Im Topf neben Kohl gestellt vertreibt der Duft Erdflöhe und Kohlweißlinge."
  },
  {
    "key": "himbeere",
    "name": "Himbeere",
    "plantFamily": "ROSENGEWAECHSE",
    "feederClass": "MEHRJAEHRIG",
    "goodNeighbors": [
      "knoblauch",
      "ringelblume",
      "schnittlauch"
    ],
    "badNeighbors": [
      "kartoffel",
      "erdbeere"
    ],
    "benefitNote": "Nicht direkt neben Erdbeeren (gleiche Familie / Pilzübertragung)."
  },
  {
    "key": "apfelbaum",
    "name": "Apfelbaum",
    "plantFamily": "ROSENGEWAECHSE",
    "feederClass": "MEHRJAEHRIG",
    "goodNeighbors": [
      "knoblauch",
      "schnittlauch",
      "lavendel",
      "ringelblume"
    ],
    "badNeighbors": [
      "kartoffel"
    ],
    "benefitNote": "Unterpflanzung mit Schnittlauch & Knoblauch stärkt die Baumscheibe."
  }
];

export const pestAndDiseaseGuides = [
  {
    "id": "blattlaeuse",
    "name": "Blattläuse",
    "category": "SCHAEDLING",
    "affectedCrops": "Tomate, Paprika, Bohnen, Rosen, Obst",
    "symptoms": "Klebriger Honigtau, eingerollte Triebspitzen, Kolonien an Blattunterseiten.",
    "organicAction": "Mit kräftigem Wasserstrahl abspülen, Schmierseifen-Lösung (1 % Kaliseife) sprühen, Marienkäfer fördern.",
    "prevention": "Keine Überdüngung mit Stickstoff; Lavendel, Bohnenkraut und Kapuzinerkresse als Begleiter."
  },
  {
    "id": "nacktschnecken",
    "name": "Nacktschnecken",
    "category": "SCHAEDLING",
    "affectedCrops": "Salat, Zucchini, Erdbeeren, Jungpflanzen",
    "symptoms": "Große Lochfraßstellen und silbrige Schleimspuren über Nacht.",
    "organicAction": "Morgens und abends absammeln, Schneckenkragen um Jungpflanzen, Laufkäfer & Igel fördern.",
    "prevention": "Nur morgens gießen (abends trockene Erde), nicht zu grob mulchen bei starkem Druck."
  },
  {
    "id": "mehltau",
    "name": "Echter Mehltau",
    "category": "PILZ",
    "affectedCrops": "Zucchini, Gurke, Kürbis, Rosen, Apfel",
    "symptoms": "Weißer, abwischbarer, mehlartiger Belag auf der Blattoberseite.",
    "organicAction": "Stark befallene Blätter im Hausmüll entfernen; Milch-Wasser-Mischung (1:9) oder Ackerschachtelhalm-Brühe sprühen.",
    "prevention": "Luftiger Pflanzabstand, resistente Sorten wählen, nicht über die Blätter gießen."
  },
  {
    "id": "braunfaeule",
    "name": "Kraut- & Braunfäule",
    "category": "PILZ",
    "affectedCrops": "Tomate, Kartoffel",
    "symptoms": "Graubraune Flecken an Blättern, Stängeln und verhärtete braune Stellen an Früchten.",
    "organicAction": "Befallenes Laub sofort abschneiden und im Restmüll entsorgen (nicht auf den Kompost!).",
    "prevention": "Regendach für Tomaten, Abstand zu Kartoffeln halten, bodennah gießen, untere Blätter entfernen."
  },
  {
    "id": "spinnmilben",
    "name": "Spinnmilben",
    "category": "SCHAEDLING",
    "affectedCrops": "Gurke, Zimmerpflanzen, Chili, Gewächshaus",
    "symptoms": "Feine Gespinste, gelb gesprenkelte Blätter bei trockener, warmer Luft.",
    "organicAction": "Pflanze abduschen, Luftfeuchtigkeit erhöhen, Rapsöl-Präparat oder Raubmilben einsetzen.",
    "prevention": "Regelmäßig lüften, Trockenstress vermeiden, Zimmerpflanzen im Winter mit Wasser besprühen."
  },
  {
    "id": "trauermuecken",
    "name": "Trauermücken",
    "category": "SCHAEDLING",
    "affectedCrops": "Anzucht, Zimmerpflanzen, Kräutertöpfe",
    "symptoms": "Kleine schwarze Fliegen über feuchter Erde; Larven schädigen zarte Wurzeln.",
    "organicAction": "Gelbtafeln gegen Fliegen, Erde oben abtrocknen lassen, SF-Nematoden gießen oder Quarzsand-Schicht aufstreuen.",
    "prevention": "Staunässe vermeiden, hochwertige und trockene Anzuchterde verwenden."
  },
  {
    "id": "bluetenendfaeule",
    "name": "Blütenendfäule",
    "category": "MANGEL",
    "affectedCrops": "Tomate, Paprika",
    "symptoms": "Eingesunkene, dunkle, ledrige Stelle an der Fruchtspitze (Kalzium-Transportstörung).",
    "organicAction": "Gleichmäßiger gießen! Betroffene Früchte abnehmen, damit neue Früchte gesund bleiben.",
    "prevention": "Keine starken Schwankungen zwischen Austrocknen und Überwässern; ausgewogene Düngung."
  },
  {
    "id": "weisse_fliege",
    "name": "Weiße Fliege",
    "category": "SCHAEDLING",
    "affectedCrops": "Gewächshaus, Tomate, Kohl, Gurke",
    "symptoms": "Kleine weiße Motten fliegen beim Schütteln auf; klebrige Blattunterseiten.",
    "organicAction": "Gelbtafeln aufhängen, Schlupfwespen (Encarsia) im Gewächshaus, Kaliseifen-Lösung.",
    "prevention": "Gewächshaus gut belüften, Basilikum und Tagetes dazwischen pflanzen."
  },
  {
    "id": "schildlaeuse",
    "name": "Schildläuse",
    "category": "SCHAEDLING",
    "affectedCrops": "Zitrus, Ficus, Orchideen, Rosmarin",
    "symptoms": "Braune, harte kleine Schilde an Stängeln und Blattadern, klebriger Belag.",
    "organicAction": "Mit alkoholgetränktem Wattestäbchen abstreifen, Rapsöl-Emulsion anwenden.",
    "prevention": "Standort optimieren (kein Zug, genügend Licht), Neuzugänge kurz isoliert prüfen."
  },
  {
    "id": "thripse",
    "name": "Thripse (Fransenflügler)",
    "category": "SCHAEDLING",
    "affectedCrops": "Monstera, Zimmerpflanzen, Lauch, Gurke",
    "symptoms": "Silbrig schimmernde Saugflecken mit winzigen schwarzen Kotpunkten.",
    "organicAction": "Blätter abwaschen, Blautafeln aufstellen, Raubmilben oder Neem-Anwendung prüfen.",
    "prevention": "Ausreichende Luftfeuchtigkeit und gesunde, nicht zu trocken stehende Pflanzen."
  },
  {
    "id": "kohlweissling",
    "name": "Kohlweißling-Raupen",
    "category": "SCHAEDLING",
    "affectedCrops": "Kohlrabi, Brokkoli, Rucola, Radieschen",
    "symptoms": "Gelbe Eier an Blattunterseiten, starker Lochfraß durch grün-gelbe Raupen.",
    "organicAction": "Eigelege zerdrücken und Raupen frühzeitig absammeln.",
    "prevention": "Feinmaschiges Kulturschutznetz über Kohlbeete spannen; Mischkultur mit Sellerie/Tomate."
  },
  {
    "id": "wuehlmaeuse",
    "name": "Wühlmäuse",
    "category": "SCHAEDLING",
    "affectedCrops": "Wurzelgemüse, Obstbäume, Hochbeet",
    "symptoms": "Abgefressene Wurzeln, plötzliches Welken, flache Erdhügel mit seitlichem Gang.",
    "organicAction": "Hochbeet-Boden mit engmaschigem Wühlmausgitter (12 mm) auskleiden; Vergrämung mit Knoblauch/Holunder.",
    "prevention": "Wurzeln junger Obstbäume im Drahtkorb pflanzen."
  },
  {
    "id": "ameisen",
    "name": "Ameisen (Blattlaus-Pflege)",
    "category": "SCHAEDLING",
    "affectedCrops": "Obstbäume, Hochbeet, Terrassenkübel",
    "symptoms": "Ameisenstraßen an Stämmen schützen oft Blattlaus-Kolonien.",
    "organicAction": "Blattläuse bekämpfen, Leimringe an Obstbaumstämmen anbringen, Zimt/Lavendel an Wegen.",
    "prevention": "Boden gleichmäßig feucht halten — Ameisen bevorzugen sehr trockene Nester."
  },
  {
    "id": "sternrusstau",
    "name": "Sternrußtau",
    "category": "PILZ",
    "affectedCrops": "Rosen",
    "symptoms": "Dunkle, sternförmig ausgefranste Flecken auf Blättern, frühzeitiger Blattfall.",
    "organicAction": "Befallene Blätter und Falllaub im Restmüll entsorgen; mit Schachtelhalm stärken.",
    "prevention": "ADR-zertifizierte robuste Rosensorten wählen, luftig pflanzen."
  },
  {
    "id": "rostpilz",
    "name": "Pflanzenrost",
    "category": "PILZ",
    "affectedCrops": "Lauch, Schnittlauch, Himbeere, Malven",
    "symptoms": "Orange-braune Pusteln auf Blattunterseiten.",
    "organicAction": "Befallenes Laub entfernen, Mischkultur mit Karotten stärkt Lauch.",
    "prevention": "Fruchtfolge von mindestens 3 Jahren einhalten, nicht abends über Laub gießen."
  },
  {
    "id": "staunaesse",
    "name": "Staunässe & Wurzelfäule",
    "category": "MANGEL",
    "affectedCrops": "Zimmerpflanzen, Kübel, Balkonkästen",
    "symptoms": "Gelbe, schlaffe Blätter trotz nasser Erde, muffiger Geruch, dunkle matschige Wurzeln.",
    "organicAction": "Aus dem Topf nehmen, faule Wurzeln sauber abschneiden, in frisches durchlässiges Substrat setzen.",
    "prevention": "Abzugslöcher, Blähton-Drainageschicht und Übertopf nach dem Gießen ausleeren."
  },
  {
    "id": "chlorose",
    "name": "Eisenmangel (Chlorose)",
    "category": "MANGEL",
    "affectedCrops": "Erdbeere, Himbeere, Zitrus, Hortensie",
    "symptoms": "Blattadern bleiben grün, während die Blattflächen dazwischen gelb werden.",
    "organicAction": "Boden-pH prüfen (zu kalkhaltig blockiert Eisen); mit Regenwasser gießen, ggf. Eisendünger.",
    "prevention": "Kompost statt kalkreichem Leitungswasser für säureliebende Kulturen verwenden."
  },
  {
    "id": "buchsbaumzuensler",
    "name": "Buchsbaumzünsler",
    "category": "SCHAEDLING",
    "affectedCrops": "Buchsbaum",
    "symptoms": "Grün-schwarz gestreifte Raupen, Gespinste und Kahlfraß von innen nach außen.",
    "organicAction": "Regelmäßig ins Innere schauen, Raupen absammeln oder biologisches Bacillus-thuringiensis-Präparat.",
    "prevention": "Pheromonfallen zur Flugzeit-Überwachung (April bis Oktober) einsetzen."
  }
];

export const monthlyCalendar = [
  {
    "month": 1,
    "monthName": "Januar",
    "seasonTitle": "Winterruhe & Planung",
    "focusTasks": [
      "Saatgut-Tresor sortieren und Keimfähigkeit testen",
      "Beetplan & 4-Jahres-Fruchtfolge entwerfen",
      "Chili & Paprika ab Ende Januar auf warmer Fensterbank vorziehen",
      "Zimmerpflanzen sparsam gießen und Blätter entstauben"
    ]
  },
  {
    "month": 2,
    "monthName": "Februar",
    "seasonTitle": "Erste Voranzucht",
    "focusTasks": [
      "Paprika, Chili, Lauch & frühe Salate drinnen aussäen",
      "Obstbäume & Beerensträucher an frostfreien Tagen schneiden",
      "Hochbeet-Erde auffüllen, sobald der Boden offen ist",
      "Frühbeetkasten reinigen und vorbereiten"
    ]
  },
  {
    "month": 3,
    "monthName": "März",
    "seasonTitle": "Saisonstart",
    "focusTasks": [
      "Tomaten ab Mitte März auf der Fensterbank vorziehen",
      "Karotten, Radieschen, Spinat, Zwiebeln & Rucola direkt säen",
      "Reifen Kompost in die Beete einarbeiten",
      "Stauden und Gräser bodennah zurückschneiden"
    ]
  },
  {
    "month": 4,
    "monthName": "April",
    "seasonTitle": "Wachstum & Schutz",
    "focusTasks": [
      "Zucchini, Gurken & Kürbis Mitte April vorziehen",
      "Kartoffeln legen, Rote Bete & Mangold direkt säen",
      "Jungpflanzen vor Spätfrösten mit Vlies schützen",
      "Schnecken frühzeitig im Blick behalten"
    ]
  },
  {
    "month": 5,
    "monthName": "Mai",
    "seasonTitle": "Eisheilige & Auspflanzen",
    "focusTasks": [
      "Nach dem 15. Mai Tomaten, Gurken, Zucchini, Paprika & Basilikum auspflanzen",
      "Buschbohnen und Kürbis direkt ins warme Beet säen",
      "Regelmäßig mulchen spart bis zu 30 % Gießwasser",
      "Erdbeeren mit Stroh unterlegen"
    ]
  },
  {
    "month": 6,
    "monthName": "Juni",
    "seasonTitle": "Erste reiche Ernte",
    "focusTasks": [
      "Erdbeeren, Radieschen, Salate & erste Zucchini ernten",
      "Tomaten ausgeizen und hochbinden",
      "Starkzehrer regelmäßig mit Brennnesseljauche oder Bio-Dünger versorgen",
      "Lücken direkt mit Buschbohnen oder Kohlrabi nachsäen"
    ]
  },
  {
    "month": 7,
    "monthName": "Juli",
    "seasonTitle": "Hochsommer-Pflege",
    "focusTasks": [
      "Morgens früh oder abends spät direkt an den Wurzeln gießen",
      "Regentonnen-Vorrat im Blick behalten und Mulchschicht nachlegen",
      "Knoblauch und Sommerzwiebeln ernten, wenn Laub umknickt",
      "Zweite Aussaat für Buschbohnen, Karotten & Salate"
    ]
  },
  {
    "month": 8,
    "monthName": "August",
    "seasonTitle": "Haupternte & Herbstsaat",
    "focusTasks": [
      "Tomaten, Gurken, Paprika, Zucchini & Beeren laufend ernten",
      "Spinat, Feldsalat, Rucola & Winterradieschen für den Herbst säen",
      "Neue Erdbeerbeete anlegen für das nächste Jahr",
      "Sommerhimbeeren nach der Ernte bodennah schneiden"
    ]
  },
  {
    "month": 9,
    "monthName": "September",
    "seasonTitle": "Spätsommer & Einlagern",
    "focusTasks": [
      "Kürbisse ausreifen lassen, Äpfel & Herbsthimbeeren ernten",
      "Knoblauch für die Überwinterung stecken",
      "Abgeerntete Beete mit Gründüngung (Phacelia, Senf) bestellen",
      "Erste Nachtfrost-Meldungen beachten"
    ]
  },
  {
    "month": 10,
    "monthName": "Oktober",
    "seasonTitle": "Herbst & Einwintern",
    "focusTasks": [
      "Frostempfindliche Kübelpflanzen ins Winterquartier holen",
      "Letzte grüne Tomaten & Kürbisse vor dem ersten Frost ernten",
      "Beete mit Laub und Kompost als Winterschutz abdecken",
      "Frühlingsblumenzwiebeln setzen"
    ]
  },
  {
    "month": 11,
    "monthName": "November",
    "seasonTitle": "Frostschutz & Bodenruhe",
    "focusTasks": [
      "Wasserleitungen, Schläuche & Regentonnen frostsicher entleeren",
      "Werkzeuge reinigen, ölen und trocken lagern",
      "Rosen anhäufeln und junge Stämme vor Frostsprengung schützen",
      "Zimmerpflanzen auf Winter-Gießintervall umstellen"
    ]
  },
  {
    "month": 12,
    "monthName": "Dezember",
    "seasonTitle": "Jahresrückblick",
    "focusTasks": [
      "Erntebilanz im GartenPilot auswerten und Top-Sorten merken",
      "Winterschutz bei starkem Kahlfrost kontrollieren",
      "Zimmerpflanzen auf trockene Heizungsluft & Spinnmilben prüfen",
      "Saatgut-Wunschliste für die neue Saison anlegen"
    ]
  }
];

export const seedLongevityGuide = [
  {
    "cropName": "Zwiebel, Lauch, Pastinake",
    "typicalYears": "1 – 2 Jahre",
    "storageHint": "Sehr kurzlebig — am besten jährlich frisch säen oder Keimprobe auf feuchtem Küchenpapier machen."
  },
  {
    "cropName": "Petersilie, Schnittlauch, Dill",
    "typicalYears": "2 – 3 Jahre",
    "storageHint": "Kühl, dunkel und luftdicht lagern; verliert bei Wärme rasch Keimkraft."
  },
  {
    "cropName": "Karotte, Spinat, Feldsalat",
    "typicalYears": "3 – 4 Jahre",
    "storageHint": "Bei trockener Lagerung (10–15 °C) zuverlässig keimfähig."
  },
  {
    "cropName": "Buschbohne, Erbse, Salat",
    "typicalYears": "3 – 5 Jahre",
    "storageHint": "Trocken in Schraubglas oder Metalldose lagern."
  },
  {
    "cropName": "Radieschen, Kohlrabi, Brokkoli",
    "typicalYears": "4 – 5 Jahre",
    "storageHint": "Kreuzblütler bleiben bei kühler Lagerung lange vital."
  },
  {
    "cropName": "Tomate, Paprika, Chili",
    "typicalYears": "4 – 6 Jahre",
    "storageHint": "Sehr lagerfähig — ältere Samen keimen lediglich 2–3 Tage langsamer."
  },
  {
    "cropName": "Gurke, Zucchini, Kürbis",
    "typicalYears": "5 – 8 Jahre",
    "storageHint": "Extrem langlebiges Saatgut; 2–3 Jahre altes Gurkensaatgut bildet oft sogar mehr weibliche Blüten."
  }
];

export const bedBlueprints = [
  {
    "id": "bp_hochbeet_klassik",
    "name": "Selbstversorger-Hochbeet (3×4)",
    "subtitle": "Perfekte Mischkultur ohne Konflikte: Tomate, Basilikum, Karotte, Zwiebel, Salat, Radieschen",
    "bedType": "HOCHBEET",
    "lengthCm": 200,
    "widthCm": 100,
    "rows": 3,
    "cols": 4,
    "feederYear": 1,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "cropKey": "tomate"
      },
      {
        "row": 0,
        "col": 1,
        "cropKey": "basilikum"
      },
      {
        "row": 0,
        "col": 2,
        "cropKey": "tomate"
      },
      {
        "row": 0,
        "col": 3,
        "cropKey": "ringelblume"
      },
      {
        "row": 1,
        "col": 0,
        "cropKey": "karotte"
      },
      {
        "row": 1,
        "col": 1,
        "cropKey": "zwiebel"
      },
      {
        "row": 1,
        "col": 2,
        "cropKey": "karotte"
      },
      {
        "row": 1,
        "col": 3,
        "cropKey": "knoblauch"
      },
      {
        "row": 2,
        "col": 0,
        "cropKey": "kopfsalat"
      },
      {
        "row": 2,
        "col": 1,
        "cropKey": "radieschen"
      },
      {
        "row": 2,
        "col": 2,
        "cropKey": "kopfsalat"
      },
      {
        "row": 2,
        "col": 3,
        "cropKey": "spinat"
      }
    ]
  },
  {
    "id": "bp_pizza_balkon",
    "name": "Pizza- & Mittelmeer-Beet (2×4)",
    "subtitle": "Sonnenhungrige Aromakulturen für Südbalkon oder Terrassen-Hochbeet",
    "bedType": "BALKONKASTEN",
    "lengthCm": 160,
    "widthCm": 60,
    "rows": 2,
    "cols": 4,
    "feederYear": 1,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "cropKey": "tomate"
      },
      {
        "row": 0,
        "col": 1,
        "cropKey": "basilikum"
      },
      {
        "row": 0,
        "col": 2,
        "cropKey": "chili"
      },
      {
        "row": 0,
        "col": 3,
        "cropKey": "ringelblume"
      },
      {
        "row": 1,
        "col": 0,
        "cropKey": "knoblauch"
      },
      {
        "row": 1,
        "col": 1,
        "cropKey": "petersilie"
      },
      {
        "row": 1,
        "col": 2,
        "cropKey": "rosmarin"
      },
      {
        "row": 1,
        "col": 3,
        "cropKey": "lavendel"
      }
    ]
  },
  {
    "id": "bp_naschbeet",
    "name": "Bienen- & Naschbeet (3×3)",
    "subtitle": "Erdbeeren geschützt von Knoblauch & Zwiebeln, umrahmt von Kräutern & Blüten",
    "bedType": "HOCHBEET",
    "lengthCm": 150,
    "widthCm": 120,
    "rows": 3,
    "cols": 3,
    "feederYear": 2,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "cropKey": "erdbeere"
      },
      {
        "row": 0,
        "col": 1,
        "cropKey": "knoblauch"
      },
      {
        "row": 0,
        "col": 2,
        "cropKey": "erdbeere"
      },
      {
        "row": 1,
        "col": 0,
        "cropKey": "schnittlauch"
      },
      {
        "row": 1,
        "col": 1,
        "cropKey": "ringelblume"
      },
      {
        "row": 1,
        "col": 2,
        "cropKey": "spinat"
      },
      {
        "row": 2,
        "col": 0,
        "cropKey": "erdbeere"
      },
      {
        "row": 2,
        "col": 1,
        "cropKey": "zwiebel"
      },
      {
        "row": 2,
        "col": 2,
        "cropKey": "kopfsalat"
      }
    ]
  },
  {
    "id": "bp_schnellstarter",
    "name": "Anfänger-Schnellstarter (2×4)",
    "subtitle": "Robuste, ertragreiche Kulturen mit schneller erster Ernte nach 4–8 Wochen",
    "bedType": "HOCHBEET",
    "lengthCm": 180,
    "widthCm": 80,
    "rows": 2,
    "cols": 4,
    "feederYear": 2,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "cropKey": "zucchini"
      },
      {
        "row": 0,
        "col": 1,
        "cropKey": "buschbohne"
      },
      {
        "row": 0,
        "col": 2,
        "cropKey": "mangold"
      },
      {
        "row": 0,
        "col": 3,
        "cropKey": "ringelblume"
      },
      {
        "row": 1,
        "col": 0,
        "cropKey": "radieschen"
      },
      {
        "row": 1,
        "col": 1,
        "cropKey": "kopfsalat"
      },
      {
        "row": 1,
        "col": 2,
        "cropKey": "rucola"
      },
      {
        "row": 1,
        "col": 3,
        "cropKey": "schnittlauch"
      }
    ]
  },
  {
    "id": "bp_herbst_winter",
    "name": "Spätsommer- & Herbstbeet (3×3)",
    "subtitle": "Kältetolerante Kulturen für lange Ernten bis in den Frost",
    "bedType": "FREILANDBEET",
    "lengthCm": 180,
    "widthCm": 120,
    "rows": 3,
    "cols": 3,
    "feederYear": 2,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "cropKey": "lauch"
      },
      {
        "row": 0,
        "col": 1,
        "cropKey": "karotte"
      },
      {
        "row": 0,
        "col": 2,
        "cropKey": "lauch"
      },
      {
        "row": 1,
        "col": 0,
        "cropKey": "kopfsalat"
      },
      {
        "row": 1,
        "col": 1,
        "cropKey": "kohlrabi"
      },
      {
        "row": 1,
        "col": 2,
        "cropKey": "spinat"
      },
      {
        "row": 2,
        "col": 0,
        "cropKey": "rotebete"
      },
      {
        "row": 2,
        "col": 1,
        "cropKey": "kopfsalat"
      },
      {
        "row": 2,
        "col": 2,
        "cropKey": "radieschen"
      }
    ]
  },
  {
    "id": "bp_gewaechshaus",
    "name": "Gewächshaus-Wärmebeet (2×4)",
    "subtitle": "Optimale Trennung von Tomaten & Gurken mit schützenden Begleitkräutern",
    "bedType": "GEWAECHSHAUSBEET",
    "lengthCm": 240,
    "widthCm": 100,
    "rows": 2,
    "cols": 4,
    "feederYear": 1,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "cropKey": "tomate"
      },
      {
        "row": 0,
        "col": 1,
        "cropKey": "basilikum"
      },
      {
        "row": 0,
        "col": 2,
        "cropKey": "kopfsalat"
      },
      {
        "row": 0,
        "col": 3,
        "cropKey": "gurke"
      },
      {
        "row": 1,
        "col": 0,
        "cropKey": "ringelblume"
      },
      {
        "row": 1,
        "col": 1,
        "cropKey": "paprika"
      },
      {
        "row": 1,
        "col": 2,
        "cropKey": "radieschen"
      },
      {
        "row": 1,
        "col": 3,
        "cropKey": "buschbohne"
      }
    ]
  }
];

export const organicTonics = [
  {
    "id": "brennnessel",
    "name": "Brennnesseljauche (Stickstoff-Booster)",
    "purpose": "Kräftiger Bio-Flüssigdünger für Starkzehrer (Tomate, Zucchini, Kürbis, Kohl)",
    "ingredients": "1 kg frische Brennnesseln (ohne Samen) auf 10 L Regenwasser",
    "preparation": "Zerkleinert in Kunststoff- oder Holzfass 10–14 Tage gären lassen, täglich umrühren (Urgesteinsmehl mindert Geruch).",
    "dilutionAndUse": "1:10 mit Wasser verdünnt alle 2 Wochen an die Wurzeln gießen (nicht für Bohnen, Zwiebeln, Knoblauch)."
  },
  {
    "id": "beinwell",
    "name": "Beinwelljauche (Kalium für Früchte)",
    "purpose": "Fördert Fruchtansatz, Aroma und Blütenbildung bei Tomaten, Paprika & Beeren",
    "ingredients": "1 kg frische Beinwellblätter auf 10 L Regenwasser",
    "preparation": "Wie Brennnesseljauche ca. 10–14 Tage vergären lassen, bis die Flüssigkeit dunkel ist und nicht mehr schäumt.",
    "dilutionAndUse": "1:10 verdünnt ab Beginn der Blüte alle 14 Tage gießen; hervorragend im Wechsel mit Brennnesseljauche."
  },
  {
    "id": "schachtelhalm",
    "name": "Ackerschachtelhalm-Brühe (Kieselsäure)",
    "purpose": "Stärkt Zellwände vorbeugend gegen Mehltau, Rost und Braunfäule",
    "ingredients": "1 kg frischer oder 150 g getrockneter Ackerschachtelhalm auf 10 L Wasser",
    "preparation": "24 Std. einweichen, dann 30 Min. köcheln lassen, abkühlen lassen und abseihen.",
    "dilutionAndUse": "1:5 verdünnt an trockenen Vormittagen alle 10–14 Tage fein auf die Blätter sprühen."
  },
  {
    "id": "knoblauch_sud",
    "name": "Knoblauch- & Zwiebelschalen-Tee",
    "purpose": "Sanfte Stärkung bei Pilzdruck und saugenden Schädlingen",
    "ingredients": "50 g gehackter Knoblauch oder 2 Handvoll Zwiebelschalen auf 1 L heißes Wasser",
    "preparation": "Mit kochendem Wasser übergießen, abgedeckt 24 Std. ziehen lassen und filtern.",
    "dilutionAndUse": "Unverdünnt auf betroffene Triebe sprühen oder 1:3 verdünnt an die Wurzeln gießen."
  },
  {
    "id": "milch_mehltau",
    "name": "Milch-Wasser-Spritzung (Echter Mehltau)",
    "purpose": "Traditionelles Hausmittel bei beginnendem Echtem Mehltau an Zucchini & Gurken",
    "ingredients": "100 ml frische Vollmilch (keine H-Milch) auf 900 ml Wasser",
    "preparation": "Direkt vor der Anwendung frisch anmischen (Milchsäurebakterien wirken gegen Pilzmyzel).",
    "dilutionAndUse": "Bei bedecktem Himmel 2× wöchentlich blattober- und -unterseits fein aufsprühen."
  },
  {
    "id": "kaliseife",
    "name": "Kaliseifen-Lösung (Blattläuse)",
    "purpose": "Biologische Soforthilfe gegen Blattläuse und Weiße Fliege",
    "ingredients": "10–15 g reine, unparfümierte Kaliseife (Schmierseife) in 1 L warmem Regenwasser",
    "preparation": "Seife vollständig im warmen Wasser lösen und abkühlen lassen.",
    "dilutionAndUse": "Abends (wenn keine Bienen fliegen) gezielt auf Kolonien sprühen; nach 4 Tagen ggf. wiederholen."
  }
];

export const pruningGuides = [
  {
    "id": "apfel",
    "plantName": "Apfelbaum (Spalier & Halbstamm)",
    "category": "OBST",
    "bestMonths": "Februar – März (frostfrei)",
    "methodType": "SCHNITT",
    "technique": "Nach innen wachsende, sich kreuzende und steile Wasserschosse auf Astring entfernen; Krone luftig halten.",
    "commonMistake": "Nie bei starkem Frost unter -5 °C schneiden, da Schnittwunden sonst erfrieren."
  },
  {
    "id": "sommerhimbeere",
    "plantName": "Sommerhimbeere",
    "category": "BEERE",
    "bestMonths": "August (direkt nach Ernte)",
    "methodType": "SCHNITT",
    "technique": "Alle abgeernteten, verholzten Ruten bodennah abschneiden; 8–10 kräftige neue grüne Ruten pro Meter stehen lassen.",
    "commonMistake": "Neue grüne Jungruten nicht versehentlich abschneiden — sie tragen nächstes Jahr die Früchte."
  },
  {
    "id": "herbsthimbeere",
    "plantName": "Herbsthimbeere",
    "category": "BEERE",
    "bestMonths": "Februar – März",
    "methodType": "SCHNITT",
    "technique": "Komplett alle Ruten handbreit über dem Boden zurückschneiden; sie fruchtet zuverlässig am diesjährigen Holz.",
    "commonMistake": "Zu früher Schnitt im Spätherbst schwächt den Rückzug der Nährstoffe in die Wurzeln."
  },
  {
    "id": "johannisbeere",
    "plantName": "Johannisbeere & Stachelbeere",
    "category": "BEERE",
    "bestMonths": "Februar – März",
    "methodType": "SCHNITT",
    "technique": "Älteste, dunkel verholzte Triebe (älter als 4 Jahre) bodennah entfernen, damit 8–12 junge Fruchttriebe bleiben.",
    "commonMistake": "Zu dichte Sträucher fördern Mehltau und liefern kleinere Beeren."
  },
  {
    "id": "rosen",
    "plantName": "Beet- & Edelrosen",
    "category": "BLUME",
    "bestMonths": "März – April (Forsythienblüte)",
    "methodType": "SCHNITT",
    "technique": "Kräftige Triebe schräg 5 mm über einem nach außen zeigenden Auge auf 3–5 Augen zurückschneiden; Totholz entfernen.",
    "commonMistake": "Nicht waagerecht oder zu weit über dem Auge schneiden, sonst fault der Stummel zurück."
  },
  {
    "id": "lavendel",
    "plantName": "Echter Lavendel",
    "category": "KRAUT",
    "bestMonths": "März + nach Blüte (Aug.)",
    "methodType": "SCHNITT",
    "technique": "Im Frühjahr um 1/3 kürzen, nach der Blüte verblühte Stiele samt oberem Grün abschneiden.",
    "commonMistake": "Nie tief ins alte, blattlose Holz schneiden — dort treibt Lavendel kaum noch aus."
  },
  {
    "id": "rosmarin",
    "plantName": "Rosmarin & Salbei",
    "category": "KRAUT",
    "bestMonths": "April – Mai",
    "methodType": "BEIDES",
    "technique": "Triebspitzen regelmäßig für die Küche ernten hält den Strauch kompakt; halbverholzte 10-cm-Stecklinge bewurzeln im Sand-Substrat.",
    "commonMistake": "Starkes Zurückschneiden im Spätherbst mindert die Frosthärte."
  },
  {
    "id": "tomate_geiz",
    "plantName": "Tomate (Ausgeizen & Köpfen)",
    "category": "GEMUESE",
    "bestMonths": "Juni – August",
    "methodType": "SCHNITT",
    "technique": "Seitentriebe in den Blattachseln jung mit den Fingern ausbrechen; ab Mitte August Haupttrieb über dem 5.–6. Blütenstand kappen.",
    "commonMistake": "Buschtomaten und Wildtomaten werden NICHT ausgegeizt — nur Stabtomaten!"
  },
  {
    "id": "erdbeere_auslaeufer",
    "plantName": "Erdbeere (Ausläufer vermehren)",
    "category": "BEERE",
    "bestMonths": "Juli – August",
    "methodType": "VERMEHRUNG",
    "technique": "Kräftigste erste Tochterpflanze am Ausläufer in kleinen Topf mit Erde leiten, nach 3 Wochen Bewurzelung abtrennen.",
    "commonMistake": "Alte Mutterpflanzen nach 3 Ertragsjahren erneuern, da der Ertrag sonst stark sinkt."
  },
  {
    "id": "basilikum_steckling",
    "plantName": "Basilikum (Kopfstecklinge)",
    "category": "KRAUT",
    "bestMonths": "Mai – August",
    "methodType": "VERMEHRUNG",
    "technique": "Kräftige Triebspitze (8–10 cm) unterhalb eines Blattknotens schneiden, untere Blätter abnehmen, im Wasserglas bewurzeln.",
    "commonMistake": "Blütenansätze früh ausknipsen, sonst verholzt die Pflanze und verliert Aroma."
  },
  {
    "id": "hortensie_1",
    "plantName": "Bauernhortensie (Schnittgruppe 1)",
    "category": "BLUME",
    "bestMonths": "März – April",
    "methodType": "SCHNITT",
    "technique": "Nur alte Blütenköpfe bis zum ersten kräftigen grünen Knospenpaar darunter entfernen und erfrorene Spitzen kappen.",
    "commonMistake": "Starker Rückschnitt im Frühjahr entfernt alle bereits im Vorjahr angelegten Blütenknospen!"
  },
  {
    "id": "hortensie_2",
    "plantName": "Rispenhortensie (Schnittgruppe 2)",
    "category": "BLUME",
    "bestMonths": "Februar – März",
    "methodType": "SCHNITT",
    "technique": "Kräftig auf 2–3 Augen über dem Vorjahresholz zurückschneiden — sie blüht am neuen Holz mit großen Rispen.",
    "commonMistake": "Unbeschnittene Sträucher fallen bei Regen leicht auseinander."
  },
  {
    "id": "monstera_steckling",
    "plantName": "Monstera & Efeutute (Stecklinge)",
    "category": "ZIMMER",
    "bestMonths": "April – August",
    "methodType": "VERMEHRUNG",
    "technique": "Mit sauberem, desinfiziertem Messer 1–2 cm unterhalb eines Knotens mit Luftwurzel-Ansatz schneiden und in Wasser oder Moos bewurzeln.",
    "commonMistake": "Blattstiele ohne Knoten (Nodium) bilden keine neue Pflanze."
  },
  {
    "id": "minze_teilung",
    "plantName": "Minze, Schnittlauch & Melisse",
    "category": "KRAUT",
    "bestMonths": "März – April / September",
    "methodType": "VERMEHRUNG",
    "technique": "Wurzelballen mit scharfem Spaten oder Messer teilen und mit frischer Erde neu einpflanzen — verjüngt die Pflanze sofort.",
    "commonMistake": "Minze im Freiland nie ohne Wurzelsperre teilen und einsetzen."
  },
  {
    "id": "apfel_sommer",
    "plantName": "Obstbaum-Sommerschnitt (Riss)",
    "category": "OBST",
    "bestMonths": "Juli – August",
    "methodType": "SCHNITT",
    "technique": "Senkrechte, noch weiche Wassertriebe von Hand ausreißen statt schneiden bremst neuen Austrieb nachhaltig.",
    "commonMistake": "Nicht bei praller Mittagshitze arbeiten, damit sonnenexponierte Früchte keinen Sonnenbrand bekommen."
  },
  {
    "id": "kuerbis_kappen",
    "plantName": "Kürbis & Melone (Entspitzen)",
    "category": "GEMUESE",
    "bestMonths": "August",
    "methodType": "SCHNITT",
    "technique": "Ranken 2–3 Blätter hinter den angesetzten Früchten kappen, damit die ganze Energie in die Reifung geht.",
    "commonMistake": "Zu frühes Kappen im Juni nimmt der Pflanze zu viel Blattmasse."
  }
];

export const beneficialInsects = [
  {
    "id": "marienkaefer",
    "name": "Marienkäfer & Larven",
    "helpsAgainst": "Blattläuse, Spinnmilben, Schildläuse",
    "howToAttract": "Brennnessel-Ecke, Dill, Schafgarbe, Ringelblume und Laubhaufen zum Überwintern.",
    "avoidHint": "Keine chemischen Breitband-Insektizide spritzen."
  },
  {
    "id": "florfliege",
    "name": "Florfliege (Blattlauslöwe)",
    "helpsAgainst": "Blattläuse, Thripse, Milben, Weiße Fliege",
    "howToAttract": "Doldenblütler (Fenchel, Koriander, Petersilie blühen lassen) & Insektenhotel.",
    "avoidHint": "Späte Gartenbeleuchtung stört nachtaktive Nützlinge."
  },
  {
    "id": "schwebfliege",
    "name": "Schwebfliege",
    "helpsAgainst": "Blattläuse (eine Larve frisst bis zu 700 Läuse!)",
    "howToAttract": "Flache Blüten wie Ringelblume, Tagetes, Buchweizen, Phacelia und Thymian.",
    "avoidHint": "Keinen sterilen Kurzrasen ohne Blüteninseln."
  },
  {
    "id": "ohrwurm",
    "name": "Ohrwurm",
    "helpsAgainst": "Blattläuse, Spinnmilben, kleine Raupen",
    "howToAttract": "Umgedrehte Tontöpfe mit Holzwolle/Stroh direkt in Obstbäume hängen (mit Stammkontakt).",
    "avoidHint": "Töpfe nicht frei baumeln lassen — Ohrwürmer klettern über Äste hinein."
  },
  {
    "id": "igel",
    "name": "Igel",
    "helpsAgainst": "Nacktschnecken, Käferlarven, Engerlinge",
    "howToAttract": "Durchgänge unter Zäunen (10×10 cm), Laub- und Totholzhaufen, flache Wasserschale.",
    "avoidHint": "Mähroboter niemals in der Dämmerung oder nachts fahren lassen!"
  },
  {
    "id": "wildbiene",
    "name": "Wildbienen & Hummeln",
    "helpsAgainst": "Unverzichtbare Bestäuber für Obst, Tomaten, Beeren & Zucchini",
    "howToAttract": "Heimische Blühpflanzen von März bis Oktober (Lavendel, Salbei, Obstblüte, Klee) & markhaltige Stängel.",
    "avoidHint": "Gebohrte Nistblöcke nur sauber ins Längsholz bohren, nie in Stirnholz."
  },
  {
    "id": "laufkaefer",
    "name": "Laufkäfer",
    "helpsAgainst": "Schneckeneier, Nacktschnecken, Drahtwürmer",
    "howToAttract": "Trockenmauern, Steinhaufen, ungestörte Mulch- und Staudenbereiche.",
    "avoidHint": "Nicht zu oft tief umgraben — zerstört die Bodenverstecke."
  },
  {
    "id": "schlupfwespe",
    "name": "Schlupfwespen",
    "helpsAgainst": "Weiße Fliege, Blattläuse, Kohlweißling-Raupen",
    "howToAttract": "Feinblütige Kräuter (Dill, Kerbel, Schafgarbe) im Gewächshaus & Beetrand.",
    "avoidHint": "Im Gewächshaus ausreichend lüften und nicht mit Ölpräparaten kombinieren."
  },
  {
    "id": "regenwurm",
    "name": "Regenwurm",
    "helpsAgainst": "Bodenlockerung, Humusbildung, Drainage gegen Staunässe",
    "howToAttract": "Regelmäßig mulchen, reifen Kompost geben und Boden schonend mit Grabegabel lockern.",
    "avoidHint": "Boden nicht nackt austrocknen lassen und keine aggressiven Mineraldünger überdosieren."
  },
  {
    "id": "erdkroete",
    "name": "Erdkröte & Eidechse",
    "helpsAgainst": "Nacktschnecken, Asseln, Käfer, Fliegen",
    "howToAttract": "Schattige Steinhaufen, Totholz, kleiner Gartenteich oder feuchte Natursteinecke.",
    "avoidHint": "Kellerschächte mit feinem Gitter abdecken, damit keine Tiere hineinfallen."
  }
];
