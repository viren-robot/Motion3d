// Pure layout helpers. Each returns an array of [x, y, z] positions.

export function gridPositions(count, { cols = Math.ceil(Math.sqrt(count)), spacing = 1.5, y = 0, z = 0 } = {}) {
  const rows = Math.ceil(count / cols);
  const out = [];
  for (let i = 0; i < count; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    out.push([
      (c - (cols - 1) / 2) * spacing,
      y,
      z + (r - (rows - 1) / 2) * spacing,
    ]);
  }
  return out;
}

export function circlePositions(count, { radius = 3, y = 0, startAngle = 0 } = {}) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = startAngle + (i / count) * Math.PI * 2;
    out.push([Math.cos(a) * radius, y, Math.sin(a) * radius]);
  }
  return out;
}
