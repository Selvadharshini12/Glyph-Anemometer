const STORAGE_KEY = 'glyph-anemometer.preferences';

export function loadPreferences(windowRef) {
  const defaults = { sound: true, visualEffects: true };

  try {
    const saved = windowRef.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...defaults, storageAvailable: true };

    const parsed = JSON.parse(saved);
    const values = parsed && typeof parsed === 'object' ? parsed : {};
    return {
      sound: typeof values.sound === 'boolean' ? values.sound : defaults.sound,
      visualEffects: typeof values.visualEffects === 'boolean'
        ? values.visualEffects
        : defaults.visualEffects,
      storageAvailable: true,
    };
  } catch {
    return { ...defaults, storageAvailable: false };
  }
}

export function savePreferences(windowRef, preferences) {
  try {
    windowRef.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      sound: preferences.sound,
      visualEffects: preferences.visualEffects,
    }));
    return true;
  } catch {
    return false;
  }
}
