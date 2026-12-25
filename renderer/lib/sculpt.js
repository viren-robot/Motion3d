
// Deterministic value noise: the same inputs always give the same output.
function hash(i, j, k, seed) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483647) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

export function noise3(x, y, z, seed = 1) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const s = (f) => f * f * (3 - 2 * f);
  const u = s(xf), v = s(yf), w = s(zf);
  const l = (a, b, f) => a + (b - a) * f;
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz, seed);
  const x00 = l(c(0, 0, 0), c(1, 0, 0), u), x10 = l(c(0, 1, 0), c(1, 1, 0), u);
  const x01 = l(c(0, 0, 1), c(1, 0, 1), u), x11 = l(c(0, 1, 1), c(1, 1, 1), u);
  return l(l(x00, x10, v), l(x01, x11, v), w) * 2 - 1; // -1..1
}

export function fbm3(x, y, z, seed = 1, octaves = 3) {
  let amp = 0.5, freq = 1, sum = 0, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise3(x * freq, y * freq, z * freq, seed + o);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

// Noise sculpting on a mesh. Returns update(t) that pushes vertices along their base normals.
// brush: { point:[x,y,z], radius, strength } adds a smooth push near the point (optional).
export function noiseSculpt(geometry, { amplitude = 0.15, frequency = 1.2, speed = 0.4, seed = 1, octaves = 3, brush = null } = {}) {
  const pos = geometry.attributes.position;
  if (!geometry.attributes.normal) geometry.computeVertexNormals();
  const nrm = geometry.attributes.normal;
  const base = Float32Array.from(pos.array);
  const baseN = Float32Array.from(nrm.array);
  const count = pos.count;

  return function update(t) {
    for (let i = 0; i < count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1], bz = base[i * 3 + 2];
      const nx = baseN[i * 3], ny = baseN[i * 3 + 1], nz = baseN[i * 3 + 2];
      let d = amplitude * fbm3(bx * frequency + t * speed, by * frequency, bz * frequency, seed, octaves);
      if (brush) {
        const dx = bx - brush.point[0], dy = by - brush.point[1], dz = bz - brush.point[2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < brush.radius) {
          const f = 1 - dist / brush.radius;
          d += brush.strength * f * f;
        }
      }
      pos.setXYZ(i, bx + nx * d, by + ny * d, bz + nz * d);
    }
    pos.needsUpdate = true;
    geometry.computeBoundingSphere();
    return geometry;
  };
}

