/** @typedef {{theme:'obsidian'|'moonstone',motion:boolean,companion:boolean,priority:'balanced'|'commitments'|'rhythm'|'off'}} Preferences */
/** @param {unknown} raw @returns {Preferences} */
export function normalizePreferences(raw) {
  const p = raw && typeof raw === 'object' ? /** @type {Record<string,unknown>} */ (raw) : {};
  return {
    theme: p.theme === 'moonstone' ? 'moonstone' : 'obsidian',
    motion: p.motion !== false,
    companion: p.companion === true,
    priority:
      p.priority === 'commitments' || p.priority === 'rhythm' || p.priority === 'off'
        ? p.priority
        : 'balanced'
  };
}
