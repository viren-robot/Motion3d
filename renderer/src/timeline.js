// Pure timing logic: which shot is on screen, dip-to-colour alpha, title opacity.

export function buildShotStarts(shots) {
  let start = 0;
  return shots.map((s) => {
    const out = { ...s, start, end: start + s.duration };
    start = out.end;
    return out;
  });
}

// Returns which shot to show at global time T, its local time, and any dip overlay.
export function shotAt(shots, T) {
  let idx = shots.length - 1;
  for (let i = 0; i < shots.length; i++) {
    if (T < shots[i].end) { idx = i; break; }
  }
  let shotIndex = idx;
  let dip = null;
  // A dip is centred on the boundary where a shot with transitionIn starts.
  for (let i = 1; i < shots.length; i++) {
    const tr = shots[i].transitionIn;
    if (!tr) continue;
    const b = shots[i].start;
    const half = tr.duration / 2;
    const dist = Math.abs(T - b);
    if (dist < half) {
      const alpha = 1 - dist / half;
      shotIndex = T < b ? i - 1 : i;
      dip = { alpha, color: tr.color };
    }
  }
  const shot = shots[shotIndex];
  const localT = Math.min(Math.max(T - shot.start, 0), shot.duration);
  return { shotIndex, localT, dip };
}

export function titlesAt(titles, T) {
  const out = [];
  for (const t of titles) {
    const local = T - t.start;
    if (local < 0 || local >= t.duration) continue;
    const fadeIn = t.fadeIn > 0 ? Math.min(1, local / t.fadeIn) : 1;
    const fadeOut = t.fadeOut > 0 ? Math.min(1, (t.duration - local) / t.fadeOut) : 1;
    const opacity = Math.max(0, Math.min(1, fadeIn, fadeOut));
    out.push({ template: t.template, text: t.text, subtitle: t.subtitle, opacity });
  }
  return out;
}
