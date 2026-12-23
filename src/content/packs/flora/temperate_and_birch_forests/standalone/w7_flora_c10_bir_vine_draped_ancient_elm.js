/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_vine_draped_ancient_elm.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT3):
 * c10_bir_vine_draped_ancient_elm (Vine Draped Ancient Elm).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_vine_draped_ancient_elm';

export const spec = Object.freeze({
  id: entryId,
  name: 'Vine Draped Ancient Elm',
  category: 'flora',
  botanicalTier: 'opt3',
  archetype: 'opt3_broadleaf',
  voxelSizeMeters: 0.0625,
  tags: Object.freeze(['flora', 'opt3', 'opt3_broadleaf']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt3']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.69, 5.19, 4.94]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.69, 5.19, 4.94]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt3',
  stiffness: 0.42,
  amplitudeM: 0.14,
  freqHz: 0.65,
  gustResponse: 0.85,
  phaseSeed: 29,
});

function _buildLeafSprigCards() {
  let s = 419818029 >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const tints = ['#a8d65c', '#6fa63c', '#457828', '#274d18'];
  const variants = ['broadleaf_sprig_a', 'broadleaf_sprig_b', 'sunlit_sprig_tip'];
  const cards = [];
  const total = 580;
  for (let i = 0; i < total; i++) {
    const u = rnd();
    const v = rnd();
    const theta = u * Math.PI * 2;
    const layer = i % 3; // 0: outer shell, 1: mid crown, 2: interior boughs
    const layerScale = layer === 0 ? 1.0 : layer === 1 ? 0.78 : 0.56;
    const hNorm = 0.36 + v * 0.60;
    const crownH = 5.4;
    const y = Number((hNorm * crownH).toFixed(3));
    const maxR = Math.sin(Math.min(1, Math.max(0.05, (hNorm - 0.30) / 0.68)) * Math.PI) * 2.35 + 0.35;
    const r = maxR * layerScale * (0.82 + rnd() * 0.28);
    const x = Number((Math.cos(theta) * r).toFixed(3));
    const z = Number((Math.sin(theta) * r).toFixed(3));
    // 3D outward crown dome normal with organic pitch strictly in [15, 75] deg (NEVER 90 deg vertical!)
    const pitchDeg = Number((18 + (1 - hNorm) * 42 + (rnd() - 0.5) * 14).toFixed(1));
    const clampedPitch = Math.max(15, Math.min(75, pitchDeg));
    const yawDeg = Number((rnd() * 360).toFixed(1));
    const rollDeg = Number(((rnd() - 0.5) * 48).toFixed(1));
    const pRad = (clampedPitch * Math.PI) / 180;
    const ny = Number(Math.cos(pRad).toFixed(4));
    const nh = Math.sin(pRad);
    const nx = Number((Math.cos(theta) * nh).toFixed(4));
    const nz = Number((Math.sin(theta) * nh).toFixed(4));
    const tintIdx = hNorm > 0.76 ? 0 : hNorm > 0.56 ? 1 : layer === 2 ? 3 : 2;
    cards.push(Object.freeze({
      pos: Object.freeze([x, y, z]),
      normal: Object.freeze([nx, ny, nz]),
      pitchDeg: clampedPitch,
      yawDeg,
      rollDeg,
      scaleM: Number((0.42 + rnd() * 0.34).toFixed(3)),
      cardVariant: variants[i % variants.length],
      tintHex: tints[tintIdx],
      windPhase: Number((rnd() * Math.PI * 2).toFixed(3)),
    }));
  }
  return Object.freeze(cards);
}

export const leafSprigCards = _buildLeafSprigCards();

function hash3(x, y, z, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1597334677);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise3(x, y, z, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);
  const c000 = hash3(xi, yi, zi, seed);
  const c100 = hash3(xi + 1, yi, zi, seed);
  const c010 = hash3(xi, yi + 1, zi, seed);
  const c110 = hash3(xi + 1, yi + 1, zi, seed);
  const c001 = hash3(xi, yi, zi + 1, seed);
  const c101 = hash3(xi + 1, yi, zi + 1, seed);
  const c011 = hash3(xi, yi + 1, zi + 1, seed);
  const c111 = hash3(xi + 1, yi + 1, zi + 1, seed);
  const x00 = c000 + (c100 - c000) * u;
  const x10 = c010 + (c110 - c010) * u;
  const x01 = c001 + (c101 - c001) * u;
  const x11 = c011 + (c111 - c011) * u;
  const y0 = x00 + (x10 - x00) * v;
  const y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}

function stampFlaredRoots(g, cx, cz, rootCount, reachMin, reachMax, collarH, barkFn, mossFn, rnd) {
  for (let r = 0; r < rootCount; r++) {
    const ang = (r / rootCount) * Math.PI * 2 + (rnd() - 0.5) * 0.42;
    const reach = reachMin + rnd() * (reachMax - reachMin);
    const kneeH = collarH + rnd() * 3.5;
    const steps = 12;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const wiggle = Math.sin(t * Math.PI * 2.2 + r) * 1.1;
      const px = cx + Math.cos(ang) * (2.2 + t * reach) - Math.sin(ang) * wiggle;
      const pz = cz + Math.sin(ang) * (2.2 + t * reach) + Math.cos(ang) * wiggle;
      const py = Math.max(0, Math.pow(1 - t, 1.55) * kneeH);
      const rad = Math.max(0.85, (1 - t * 0.72) * 2.6);
      g.ellipsoid(px, py, pz, rad, rad * 0.85, rad, barkFn, 'bark_rough');
      if (t > 0.25 && t < 0.82 && k % 3 === 0) {
        g.ellipsoid(px, py + rad * 0.65, pz, rad * 0.75, 0.85, rad * 0.75, mossFn, 'moss_tuft');
      }
    }
  }
  // Small irregular organic moss tufts nestled strictly inside root clefts (zero circular coaster disc!)
  for (let m = 0; m < rootCount; m++) {
    const ma = ((m + 0.5) / rootCount) * Math.PI * 2 + (rnd() - 0.5) * 0.25;
    const mr = 3.2 + rnd() * 3.2;
    const mx = cx + Math.cos(ma) * mr;
    const mz = cz + Math.sin(ma) * mr;
    g.ellipsoid(mx, 0.8, mz, 2.2 + rnd() * 1.3, 1.1, 1.9 + rnd() * 1.2, mossFn, 'moss_tuft');
  }
}


function pruneFloating26CC(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  const n = cells.length;
  const compId = new Int32Array(n);
  const stack = new Int32Array(n);
  let nextId = 0;
  let bestId = 0;
  let bestSize = 0;
  for (let i = 0; i < n; i++) {
    if (cells[i] === 0 || compId[i] !== 0) continue;
    const cid = ++nextId;
    let sp = 0;
    let size = 0;
    stack[sp++] = i;
    compId[i] = cid;
    while (sp > 0) {
      const cur = stack[--sp];
      size++;
      const y = (cur / _strideY) | 0;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const nyo = ny * _strideY;
        for (let dz = -1; dz <= 1; dz++) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const nzo = nyo + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = nzo + nx;
            if (cells[ni] !== 0 && compId[ni] === 0) {
              compId[ni] = cid;
              stack[sp++] = ni;
            }
          }
        }
      }
    }
    if (size > bestSize) {
      bestSize = size;
      bestId = cid;
    }
  }
  if (bestId > 0 && nextId > 1) {
    for (let i = 0; i < n; i++) {
      if (compId[i] !== 0 && compId[i] !== bestId) cells[i] = 0;
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.0625;
  const g = grid(104, 96, 96, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  const seed = 419818029;
  let _s = seed >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkMid = paint('timber', 0x664d38);
  const barkDark = paint('timber', 0x4a3626);
  const leafSun = paint('scale', 0xa8d65c);
  const leafMid = paint('scale', 0x6fa63c);
  const leafCore = paint('scale', 0x457828);
  const leafShade = paint('scale', 0x274d18);
  const mossCol = paint('scale', 0x4e7531);
  const vineBright = paint('scale', 0x7cb348);
  const vineMid = paint('scale', 0x4f8430);
  const vineDeep = paint('scale', 0x2d5920);

  const cx = 50, cz = 48;
  stampFlaredRoots(g, cx, cz, 6, 11, 16, 11, barkDark, mossCol, rnd);
  // Gnarled fluted trunk with organic lean and bark ridges
  const trunkTop = 48;
  const phaseX = (seed % 7) * 0.9;
  const phaseZ = ((seed >> 3) % 7) * 0.9;
  for (let y = 0; y <= trunkTop; y++) {
    const t = y / trunkTop;
    const swayX = Math.sin(t * 2.3 + phaseX) * 3.2 + t * 1.4;
    const swayZ = Math.cos(t * 1.9 + phaseZ) * 2.6 - t * 0.8;
    const rad = Math.max(1.5, (1 - t * 0.66) * 5.4 + Math.pow(1 - t, 3.0) * 1.9);
    const rMax = Math.ceil(rad + 1);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const ang = Math.atan2(dz, dx);
        const flute = rad * (1 + 0.14 * Math.sin(ang * 5 + y * 0.13));
        if (Math.hypot(dx, dz) > flute) continue;
        const isGroove = Math.sin(ang * 5 + y * 0.13) < -0.45;
        const col = isGroove || y % 5 === 0 ? barkDark : barkMid;
        g.set(Math.round(cx + swayX + dx), y, Math.round(cz + swayZ + dz), col, 'bark_rough');
      }
    }
  }
  // Forked primary limbs + wide sweeping asymmetric secondary branches
  const limbCount = 7;
  const clusters = [];
  const boughAnchors = [];
  for (let i = 0; i < limbCount; i++) {
    const a = (i / limbCount) * Math.PI * 2 + (rnd() - 0.5) * 0.38;
    // Asymmetric sweeping bias toward +X / -Z so silhouette differs cleanly from golden sugar maple
    const asymBoost = Math.cos(a - 0.35) * 5.5 + (i === 0 || i === 1 ? 4.0 : 0);
    const reach = Math.max(16, 19 + rnd() * 12 + asymBoost);
    const startY = 30 + (i % 3) * 4;
    const midY = startY + 8 + rnd() * 5;
    const endY = midY + 8 + rnd() * 7;
    const mx = cx + Math.cos(a) * reach * 0.52;
    const mz = cz + Math.sin(a) * reach * 0.52;
    const ex = Math.max(14, Math.min(g.dimX - 15, cx + Math.cos(a) * reach));
    const ez = Math.max(14, Math.min(g.dimZ - 15, cz + Math.sin(a) * reach));
    strand(g, [[cx, startY, cz], [mx, midY, mz], [ex, endY, ez]], barkMid, 1.55, 'bark_rough');
    boughAnchors.push([Math.round(ex), Math.round(endY), Math.round(ez)]);
    // Secondary forked sub-branch extending lower and wider
    const fa = a + (i % 2 === 0 ? 0.56 : -0.56);
    const fReach = 10 + rnd() * 7;
    const fx = Math.max(13, Math.min(g.dimX - 14, mx + Math.cos(fa) * fReach));
    const fz = Math.max(13, Math.min(g.dimZ - 14, mz + Math.sin(fa) * fReach));
    const fy = midY + 6 + rnd() * 6;
    strand(g, [[mx, midY, mz], [fx, fy, fz]], barkDark, 1.0, 'bark_rough');
    boughAnchors.push([Math.round(fx), Math.round(fy), Math.round(fz)]);
    clusters.push([ex, endY + 3, ez, 11.2 + rnd() * 4.2, 6.2 + rnd() * 2.4]);
    clusters.push([fx, fy + 3, fz, 9.8 + rnd() * 3.6, 5.6 + rnd() * 2.1]);
  }
  clusters.push([cx - 3, 68, cz + 2, 13.8, 7.8]);
  clusters.push([cx + 7, 73, cz - 4, 11.8, 7.0]);
  clusters.push([cx - 7, 63, cz - 6, 10.6, 6.2]);

  // Organic branch-anchored sub-clusters routed through 3D noise carving (zero smooth pancakes)
  const baseClusterLen = clusters.length;
  for (let sc = 0; sc < 4; sc++) {
    const [ax, ay, az, arx, ary] = clusters[(sc * 3) % baseClusterLen];
    const ang = (sc / 4) * Math.PI * 2 + 0.45;
    const ox = Math.max(13, Math.min(g.dimX - 14, ax + Math.cos(ang) * 5.0));
    const oz = Math.max(13, Math.min(g.dimZ - 14, az + Math.sin(ang) * 5.0));
    const oy = Math.max(36, Math.min(g.dimY - 12, ay - 2.0 + (sc % 2) * 3.5));
    clusters.push([ox, oy, oz, arx * 0.88, ary * 0.85]);
  }

  // Jagged 3D-noise-eroded botanical leaf clusters with sky-light cavities & per-voxel sun-dappled gradients
  const canopyMinY = 32;
  const canopySpanY = 48;
  const stride = lod1 ? 2 : 1;
  for (let ci = 0; ci < clusters.length; ci++) {
    const [bx, by, bz, rx, ry] = clusters[ci];
    const rz = rx * (0.88 + (ci % 3) * 0.08);
    const x0 = Math.max(1, Math.floor(bx - rx * 1.25));
    const x1 = Math.min(g.dimX - 2, Math.ceil(bx + rx * 1.25));
    const y0 = Math.max(8, Math.floor(by - ry * 1.25));
    const y1 = Math.min(g.dimY - 2, Math.ceil(by + ry * 1.25));
    const z0 = Math.max(1, Math.floor(bz - rz * 1.25));
    const z1 = Math.min(g.dimZ - 2, Math.ceil(bz + rz * 1.25));

    for (let y = y0; y <= y1; y += stride) {
      const dy = (y - by) / ry;
      for (let z = z0; z <= z1; z += stride) {
        const dz = (z - bz) / rz;
        for (let x = x0; x <= x1; x += stride) {
          const dx = (x - bx) / rx;
          const d = Math.hypot(dx, dy * 1.08, dz);
          if (d > 1.28) continue;

          const nMacro = vnoise3(x * 0.21, y * 0.23, z * 0.21, seed + ci * 17);
          const nMicro = vnoise3(x * 0.56, y * 0.56, z * 0.56, seed + 991);
          const edge = d + (nMacro - 0.5) * 0.66 + (nMicro - 0.5) * 0.36;
          if (edge > 0.97) continue;

          const h = hash3(x, y, z, seed + 37);
          // Interior sky-light perforations so light & woody branches peek through airy foliage
          if (d > 0.25 && d < 0.84 && nMacro > 0.66 && h > 0.32) continue;
          // Crisp serrated outer leaf-sprig fringe
          if (edge > 0.78 && h < 0.26) continue;

          // Smooth directional sun-dappled per-voxel shading (zero abrupt horizontal color seams!)
          const localSun = dx * 0.28 + dy * 0.62 + dz * 0.22;
          const crownBias = ((y - canopyMinY) / canopySpanY - 0.48) * 0.42;
          const dither = (h - 0.5) * 0.28 + (nMicro - 0.5) * 0.22;
          const light = localSun * 0.68 + crownBias + dither;

          const col = light > 0.44 ? leafSun : light > 0.06 ? leafMid : light > -0.28 ? leafCore : leafShade;
          if (stride === 1) {
            g.set(x, y, z, col, 'foliage_leaf');
          } else {
            g.box(x, y, z, Math.min(g.dimX - 2, x + 1), Math.min(g.dimY - 2, y + 1), Math.min(g.dimZ - 2, z + 1), col, 'foliage_leaf');
          }
        }
      }
    }
  }

  // Draping hanging vines & ivy curtains descending solidly from lower boughs and outer canopy rims
  const vineStep = lod1 ? 2 : 1;
  const findSolidAnchorY = (vx, vz, yStart) => {
    for (let y = Math.min(g.dimY - 4, yStart); y >= 24; y--) {
      if (g.get(vx, y, vz) !== 0 && g.get(vx, y - 1, vz) === 0) return y;
    }
    for (let y = Math.min(g.dimY - 4, yStart + 10); y >= 24; y--) {
      if (g.get(vx, y, vz) !== 0 && g.get(vx, y - 1, vz) === 0) return y;
    }
    return -1;
  };
  const dropVineCurtain = (ax, az, yHint, len, seedOff) => {
    const startY = findSolidAnchorY(ax, az, yHint);
    if (startY < 26) return;
    let curX = ax;
    let curZ = az;
    const swayPhase = seedOff * 1.37;
    const swayAmpX = (hash3(ax, startY, az, seed + 411) - 0.5) * 0.9;
    const swayAmpZ = (hash3(az, startY, ax, seed + 617) - 0.5) * 0.9;
    for (let k = 0; k < len; k += vineStep) {
      const y = startY - k;
      if (y < 14) break;
      const t = k / Math.max(1, len);
      // Gentle organic drift that stays 26-connected step-by-step (max +/-1 voxel shift per step)
      const wantX = ax + Math.round(Math.sin(t * Math.PI * 1.6 + swayPhase) * swayAmpX);
      const wantZ = az + Math.round(Math.cos(t * Math.PI * 1.4 + swayPhase) * swayAmpZ);
      const nx = curX + Math.max(-1, Math.min(1, wantX - curX));
      const nz = curZ + Math.max(-1, Math.min(1, wantZ - curZ));
      if (nx < 2 || nx >= g.dimX - 2 || nz < 2 || nz >= g.dimZ - 2) break;
      curX = nx;
      curZ = nz;
      const col = t < 0.25 ? vineDeep : (k % 3 === 0 ? vineBright : vineMid);
      if (vineStep === 1) {
        g.set(curX, y, curZ, col, 'foliage_leaf');
        // Lush leafy ivy tufts near top/mid section of each vine curtain
        if (k < len * 0.72 && (k + seedOff) % 4 === 0) {
          const ox = (k % 8 === 0) ? 1 : -1;
          const oz = ((k + seedOff) % 2 === 0) ? 1 : -1;
          g.set(curX + ox, y, curZ, k % 2 === 0 ? vineMid : vineBright, 'foliage_leaf');
          if (k < len * 0.35) {
            g.set(curX, y, curZ + oz, vineDeep, 'foliage_leaf');
          }
        }
      } else {
        g.box(curX, y, curZ, Math.min(g.dimX - 2, curX + 1), Math.min(g.dimY - 2, y + 1), Math.min(g.dimZ - 2, curZ + 1), col, 'foliage_leaf');
      }
    }
  };

  // Primary curtains anchored directly beneath the bough tips & outer skirts
  for (let i = 0; i < boughAnchors.length; i++) {
    const [bx, by, bz] = boughAnchors[i];
    const curtainCount = i % 2 === 0 ? 4 : 3;
    for (let j = 0; j < curtainCount; j++) {
      const ang = (j / curtainCount) * Math.PI * 2 + rnd() * 0.8;
      const rad = 2 + rnd() * 7;
      const vx = Math.max(4, Math.min(g.dimX - 5, Math.round(bx + Math.cos(ang) * rad)));
      const vz = Math.max(4, Math.min(g.dimZ - 5, Math.round(bz + Math.sin(ang) * rad)));
      const len = Math.round(11 + rnd() * 17);
      dropVineCurtain(vx, vz, by + 4, len, i * 13 + j);
    }
  }
  // Extra shorter fringe tendrils around the outer lower crown for lush layered draping
  for (let k = 0; k < 28; k++) {
    const ang = (k / 28) * Math.PI * 2 + (rnd() - 0.5) * 0.25;
    const dist = 14 + rnd() * 20;
    const vx = Math.max(4, Math.min(g.dimX - 5, Math.round(cx + Math.cos(ang) * dist)));
    const vz = Math.max(4, Math.min(g.dimZ - 5, Math.round(cz + Math.sin(ang) * dist)));
    const len = Math.round(7 + rnd() * 13);
    dropVineCurtain(vx, vz, 52, len, 100 + k);
  }

  pruneFloating26CC(g);

  return finish(id, g, ctx);
}

export default build;
