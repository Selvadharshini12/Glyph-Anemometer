const STORAGE_KEY = 'glyph-anemometer.preferences';
let warnedStorageUnavailable = false;
let warnedInvalidPreferences = false;

function warnOnce(kind, message, error) {
  if (kind === 'storage' && warnedStorageUnavailable) return;
  if (kind === 'invalid' && warnedInvalidPreferences) return;
  if (kind === 'storage') warnedStorageUnavailable = true;
  else warnedInvalidPreferences = true;
  console.warn(`Glyph Anemometer: ${message}`, error);
}

function defaultPreferences(storageAvailable) {
  return { sound: true, visualEffects: true, storageAvailable };
}

export function loadPreferences(windowRef) {
  let saved;

  try {
    saved = windowRef.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    warnOnce('storage', 'localStorage is unavailable; using default preferences.', error);
    return defaultPreferences(false);
  }

  if (saved === null) return defaultPreferences(true);

  let values;
  try {
    values = JSON.parse(saved);
  } catch (error) {
    warnOnce('invalid', 'Saved preferences are invalid; using defaults.', error);
    return defaultPreferences(true);
  }

  if (!values || typeof values !== 'object' || Array.isArray(values)) {
    warnOnce('invalid', 'Saved preferences have an invalid format; using defaults.');
    return defaultPreferences(true);
  }

  const sound = typeof values.sound === 'boolean' ? values.sound : true;
  const visualEffects = typeof values.visualEffects === 'boolean' ? values.visualEffects : true;
  if (typeof values.sound !== 'boolean' || typeof values.visualEffects !== 'boolean') {
    warnOnce('invalid', 'Saved preference values are invalid; using defaults for those values.');
  }
  return { sound, visualEffects, storageAvailable: true };
}

export function savePreferences(windowRef, preferences) {
  try {
    windowRef.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      sound: preferences.sound,
      visualEffects: preferences.visualEffects,
    }));
    return true;
  } catch (error) {
    warnOnce('storage', 'localStorage is unavailable; preference changes are session-only.', error);
    return false;
  }
}
