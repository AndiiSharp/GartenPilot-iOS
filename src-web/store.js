import { checklistGroups } from "./data.js";

const KEY = "gartenpilot.state.v1";

export function defaultSettings() {
  return {
    onboardingDone: false,
    colorWorld: "WALDMOOS",
    darkMode: false,
    depth3dEnabled: true,
    highContrast: false,
    reducedMotion: false,
    remindersEnabled: false,
    reminderHour: 8,
    summerModeAuto: true,
    appLockEnabled: false,
    pinHash: "",
    biometricEnabled: false,
    flagSecureEnabled: false,
  };
}

export function emptyState() {
  return {
    nextId: 1,
    selectedGardenId: null,
    gardens: [],
    plants: [],
    careLogs: [],
    beds: [],
    bedCells: [],
    seeds: [],
    harvests: [],
    journal: [],
    checklists: [],
    settings: defaultSettings(),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const p = JSON.parse(raw);
    const base = emptyState();
    return {
      ...base,
      ...p,
      settings: { ...defaultSettings(), ...(p.settings || {}) },
      gardens: p.gardens || [],
      plants: p.plants || [],
      careLogs: p.careLogs || [],
      beds: p.beds || [],
      bedCells: p.bedCells || [],
      seeds: p.seeds || [],
      harvests: p.harvests || [],
      journal: p.journal || [],
      checklists: p.checklists || [],
    };
  } catch {
    return emptyState();
  }
}

export function saveState(st) {
  localStorage.setItem(KEY, JSON.stringify(st));
}

export const savedRaw = () => localStorage.getItem(KEY);
export const clearState = () => localStorage.removeItem(KEY);

export function allocId(st) {
  const id = st.nextId || 1;
  st.nextId = id + 1;
  return id;
}

export function seedChecklists(st, gardenId) {
  for (const group of checklistGroups) {
    group.items.forEach((text, idx) => {
      st.checklists.push({
        id: allocId(st),
        gardenId,
        checklistKey: group.key,
        title: text,
        isDone: false,
        sortOrder: idx,
      });
    });
  }
}
