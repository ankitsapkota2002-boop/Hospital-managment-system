import bundled from "./data/hms.json";

const MODULE_STORE = "uelcare.modules";

function readStoredModules() {
  try {
    return JSON.parse(localStorage.getItem(MODULE_STORE)) || {};
  } catch {
    return {};
  }
}

function writeStoredModules(modules) {
  localStorage.setItem(MODULE_STORE, JSON.stringify(modules));
}

export const getDashboard = async () => bundled.dashboard;

export const getModule = async (key) => {
  const base = bundled.modules[key];
  if (!base) return undefined;

  const stored = readStoredModules();
  const rows = stored[key];
  return rows ? { ...base, rows } : base;
};

export async function addRow(key, row) {
  const stored = readStoredModules();
  const baseRows = bundled.modules[key]?.rows || [];
  const currentRows = stored[key] || baseRows;
  writeStoredModules({ ...stored, [key]: [row, ...currentRows] });
}
