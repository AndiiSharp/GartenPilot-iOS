// Nur fuer den Simulator (ci/sim.sh): Selbsttest und automatischer Rundgang fuer das Vorschauvideo. Nie im Store-Build.
(function () {
  const D = window.DEMO, q = new URLSearchParams({ noonb: '1', lang: D.lang, ...(D.query || {}) }); window.__demo = true;
  history.replaceState(null, '', '?' + q);
  const errs = (D.errs = []); addEventListener('error', (e) => errs.push(String(e.message))); addEventListener('unhandledrejection', (e) => errs.push(String(e.reason?.message || e.reason)));
  const wait = (D.wait = (ms) => new Promise((r) => setTimeout(r, ms)));
  D.until = async (f, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('Zeit abgelaufen: ' + f); await wait(100); } };
  D.report = async (r) => { r.errors = errs; r.ok = r.ok && !errs.length; if (window.Capacitor?.isNativePlatform?.()) await Capacitor.nativePromise('Filesystem', 'writeFile', { path: 'selftest.json', data: JSON.stringify(r), directory: 'DOCUMENTS', encoding: 'utf8' }); window.__report = r; };
  // Farbtafeln markieren Anfang und Ende der Aufnahme, danach wird exakt darauf zugeschnitten
  D.mark = async (on, col) => { let m = document.getElementById('mark'); if (on) { m = document.createElement('div'); m.id = 'mark'; m.style.cssText = `position:fixed;inset:0;z-index:2147483647;background:${col}`; document.body.append(m); } else m?.remove(); };
  const fg = document.createElement('div'); fg.style.cssText = 'position:fixed;left:50%;top:115%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(140,140,150,.42);border:2px solid rgba(255,255,255,.85);box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:2147483000;pointer-events:none;transition:left .42s ease,top .42s ease,transform .12s';
  D.tap = async (sel, after = 700) => {
    fg.isConnected || document.body.append(fg); const el = typeof sel === 'string' ? document.querySelector(sel) : sel(); if (!el) { errs.push('nicht gefunden: ' + sel); return; }
    const r = el.getBoundingClientRect(); fg.style.left = r.left + r.width / 2 + 'px'; fg.style.top = r.top + r.height / 2 + 'px'; await wait(460); fg.style.transform = 'scale(.78)'; await wait(110); fg.style.transform = ''; el.click(); await wait(after);
  };
  D.park = () => { fg.style.top = '115%'; };
  D.text = (t, root = document) => [...root.querySelectorAll('button,a,label')].filter((b) => b.getClientRects().length && b.innerText.trim().toLowerCase().includes(t.toLowerCase())).sort((a, b) => a.innerText.length - b.innerText.length)[0];
  D.scroll = async (dy, ms = 900) => { const s = document.querySelector('.scroll'), y0 = s.scrollTop, t0 = performance.now(); await new Promise((res) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; s.scrollTop = y0 + dy * e; k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }); await wait(250); };
  D.go = (self, video, prep) => addEventListener('load', async () => {
    try {
      await D.until(D.ready); await prep?.();
      if (D.mode === 'selftest') { await D.report(await self()); return; }
      if (D.mode === 'video') { await D.mark(true, '#ff00ff'); await wait(2500); D.mark(false); await video(); D.park(); await D.mark(true, '#00ff00'); D.done = true; }
    } catch (e) { errs.push(String(e?.stack || e)); await D.report({ ok: false }); }
  });
})();
// GartenPilot: Beispieldaten, Selbsttest der nativen Teile und Rundgang.
(function () {
  // Aufnahmen zeigen einen Gartentag im Juni, damit Aussaat und Ernte gefüllt sind.
  const Real = Date, shift = new Real(2026, 5, 5, 9, 41).getTime() - Real.now();
  window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + shift); } static now() { return Real.now() + shift; } };
  const D = window.DEMO, wait = D.wait; D.ready = () => window.__gp && document.getElementById('app').children.length;
  const DAY = 86400000;
  D.seed = () => {
    const G = __gp, now = Date.now(); localStorage.clear();
    const s = { nextId: 1, selectedGardenId: null, settings: { ...G.state.settings, onboardingDone: true, darkMode: false, colorWorld: 'WALDMOOS', remindersEnabled: false, reducedMotion: false, reminderHour: 8 } };
    for (const k of G.LISTS) s[k] = [];
    G.state = s; G.addGarden({ name: 'Garten am Weiher', areaSqm: 65, rainwaterCapacityLiters: 500 });
    const add = (name, variety, w, age, o = {}) => { const p = G.addPlant({ ...G.fromTemplate(G.templateFor(name)), variety, notes: '', ...o }); p.lastWateredAt = now - w * DAY; p.plantedAt = now - age * DAY; p.lastFertilizedAt = now - 5 * DAY; return p; };
    const tom = add('Tomate', 'Harzfeuer', 2, 48, { quantity: 4, location: 'HOCHBEET', waterIntervalDays: 2 });
    add('Zucchini', 'Black Beauty', 2, 24, { quantity: 2, location: 'HOCHBEET', waterIntervalDays: 2 });
    add('Radieschen', 'Sora', 2, 20, { quantity: 24, location: 'HOCHBEET', waterIntervalDays: 2 });
    add('Basilikum', 'Genoveser', 2, 30, { quantity: 3, location: 'BALKON', waterIntervalDays: 2 });
    add('Erdbeere', 'Korona', 1, 62, { quantity: 8, location: 'FREILAND', waterIntervalDays: 3 });
    add('Lavendel', '', 2, 200, { location: 'TERRASSE', waterIntervalDays: 7 });
    const mon = G.templateFor('Monstera') || G.templateFor('Monstera Deliciosa'); if (mon) add(mon.name, '', 5, 400, { location: 'FENSTERBANK', waterIntervalDays: 7 });
    for (let d = 1; d <= 13; d++) { const at = now - d * DAY; G.logCare(tom, 'GIESSEN', '', at); if (d % 2) G.logCare(s.plants[1], 'GIESSEN', '', at); if (d % 3 === 0) G.logCare(s.plants[4], 'GIESSEN', '', at); if (d % 5 === 0) G.logCare(tom, 'DUENGEN', '', at); }
    tom.lastWateredAt = now - 2 * DAY; s.plants[1].lastWateredAt = now - 2 * DAY; s.plants[4].lastWateredAt = now - DAY; s.careLogs = s.careLogs.filter((l) => l.performedAt < now - 1.5 * DAY || l.plantId === s.plants[4].id);
    G.logCare(s.plants[4], 'GIESSEN', '', now - DAY);
    const bed = G.addBed({ name: 'Hochbeet Süd', rows: 3, cols: 4 });
    [['tomate', 'basilikum', 'karotte', 'zwiebel'], ['kopfsalat', 'radieschen', 'buschbohne', 'spinat'], ['erdbeere', 'knoblauch', 'petersilie', 'ringelblume']].forEach((r, i) => r.forEach((k, j) => G.setCell(bed.id, i, j, k)));
    const b2 = G.addBed({ name: 'Kräuterbeet', rows: 2, cols: 3, bedType: 'FREILANDBEET' }); G.setCell(b2.id, 0, 0, 'petersilie'); G.set({ bed: bed.id });
    G.addSeed({ cropName: 'Karotte', variety: 'Nantaise 2', packetCount: 2, bestBeforeYear: 2028 }); G.addSeed({ cropName: 'Radieschen', variety: 'Sora', remainingPercent: 50, bestBeforeYear: 2026 }); G.addSeed({ cropName: 'Buschbohne', variety: 'Maxi', bestBeforeYear: 2027 }); G.addSeed({ cropName: 'Tomate', variety: 'Harzfeuer', remainingPercent: 70, bestBeforeYear: 2028 });
    [['Erdbeere', 820, 41, 2], ['Radieschen', 380, 18, 6], ['Spinat', 640, 0, 14], ['Kopfsalat', 910, 3, 19], ['Rhabarber', 1850, 9, 31], ['Erdbeere', 460, 24, 5], ['Radieschen', 290, 14, 40]].forEach(([cropName, weightGrams, pieceCount, d]) => G.addHarvest({ cropName, weightGrams, pieceCount, harvestedAt: now - d * DAY }));
    G.addJournal({ title: 'Erste Tomatenblüte', entryType: 'BLUETE', content: 'Drei Tage früher als letztes Jahr.', recordedAt: now - 2 * DAY }); G.addJournal({ title: 'Boden gemessen', entryType: 'BODEN_PH', content: 'Hochbeet Süd, nach der Kompostgabe.', soilPhMeasured: 6.5, recordedAt: now - 12 * DAY });
    G.state = s; G.go(0);
  };
  const LINES = ['Karotte Nantaise 2', 'Aussaat: April - Juli', 'Haltbar bis 12/2028', 'Abstand 5 cm, Tiefe 1 cm'];
  const draw = () => { const c = document.createElement('canvas'); c.width = 900; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#111'; x.font = '52px Helvetica, sans-serif'; LINES.forEach((l, i) => x.fillText(l, 60, 120 + i * 104)); return c.toDataURL('image/jpeg', 0.92).split(',')[1]; };
  D.go(async () => {
    const r = {}, G = __gp, P = Capacitor.Plugins.GartenNative || Capacitor.registerPlugin('GartenNative');
    r.features = await P.features(); const o = await P.recognize({ data: draw() }); r.text = o.text; r.ocr = /karotte/i.test(o.text) && /2028/.test(o.text);
    r.privacy = await P.setPrivacy({ on: true }).then(() => P.setPrivacy({ on: false })).then(() => true, (e) => String(e));
    D.seed(); const n = G.state.careLogs.length; document.querySelector('.drop').click(); await wait(400); r.done = G.state.careLogs.length === n + 1; document.querySelector('[data-undo]').click(); await wait(400); r.undo = G.state.careLogs.length === n;
    const B = G.GardenBackupManager, back = G.readPayload(await B.decryptPayload(await B.encryptPayload(G.backupPayload(G.state), 'geheim1'), 'geheim1')); r.backup = back.plants.length === G.state.plants.length && back.bedCells.length === 13;
    r.tabs = []; for (let t = 4; t >= 0; t--) { G.go(t); await wait(250); r.tabs.push(document.getElementById('content').innerText.length > 100); }
    r.ok = r.ocr && r.privacy === true && r.done && r.undo && r.backup && r.tabs.every(Boolean); return r;
  }, async () => {
    const tab = (i) => () => document.querySelectorAll('[data-tab]')[i], sub = (k, i) => `[data-sub="${k}:${i}"]`;
    await wait(1000); await D.tap('.drop', 1300); await D.tap('[data-act^="waterStop"]', 1400); D.park(); await D.scroll(520, 1200); await wait(500); await D.scroll(-520, 500);
    await D.tap(tab(1), 1000); D.park(); await D.scroll(300, 900); await wait(400); await D.tap(tab(2), 1400); await D.tap('[data-act="cell:2:3"]', 1100); await D.tap(() => D.text('Knoblauch', document.getElementById('modal-root')) || D.text('Zwiebel', document.getElementById('modal-root')), 1100);
    await D.tap(sub('beds', 1), 1300); await D.tap(tab(3), 1100); D.park(); await D.scroll(260, 900); await wait(400); await D.tap(sub('harvest', 2), 1300); await D.tap(tab(0), 1500);
  }, async () => { if (D.mode === 'video') D.seed(); });
})();
