// Small shared helpers. (XP, levels, the daily login reward, daily challenges and the featured mode of the day
// were removed in the 2026-11 UI rework: matches pay tokens directly, see game.js `matchTokens`.)

export const fmtDuration = (ms) => {
  const m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60), d = Math.floor(h / 24);
  return d >= 1 ? `${d}d ${h % 24}h` : h >= 1 ? `${h}h ${m % 60}m` : `${m}m`;
};

// Tokens for finishing a match: a flat amount, more for a win, a little per kill (capped).
export const MATCH_TOKENS = { finish: 25, win: 25, perKill: 2, killCap: 30 };
export const matchTokens = (won, kills) => MATCH_TOKENS.finish + (won ? MATCH_TOKENS.win : 0) + Math.min(MATCH_TOKENS.killCap, MATCH_TOKENS.perKill * (kills || 0));
