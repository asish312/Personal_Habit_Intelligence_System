/** @typedef {{theme:'obsidian'|'moonstone',motion:boolean,companion:boolean,atmosphere:'starlight'|'saturn'|'silent',compactNav:boolean,priority:'balanced'|'commitments'|'rhythm'|'off'}} Preferences */
/** @param {unknown} raw @returns {Preferences} */
export function normalizePreferences(raw) {
  const p = raw && typeof raw === 'object' ? /** @type {Record<string,unknown>} */ (raw) : {};
  return {
    theme: p.theme === 'moonstone' ? 'moonstone' : 'obsidian',
    motion: p.motion !== false,
    companion: p.companion === true,
    atmosphere: p.atmosphere === 'saturn' || p.atmosphere === 'silent' ? p.atmosphere : 'starlight',
    compactNav: p.compactNav !== false,
    priority:
      p.priority === 'commitments' || p.priority === 'rhythm' || p.priority === 'off'
        ? p.priority
        : 'balanced'
  };
}
