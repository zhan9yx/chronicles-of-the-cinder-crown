/**
 * @file src/content/packs/weapons_tools/p3w_tool_apothecary_brass_herb_shears.js
 * Wave P3A16 - Portable Apothecary Tool (AtomicSpec v1 `item`):
 * `c5_wt_tool_apothecary_brass_herb_shears` - 药师黄铜采药剪
 * (Apothecary Filigree Brass Herb-Harvesting Shears).
 *
 * Sculpted at 5mm voxel resolution (<= 0.006m, true-to-life ~28cm handheld shears resting flat
 * on Y = 0 without any welded base):
 *  - Gently curved thin forged-steel shearing blades (`metallic_forged`) with honed bright edge,
 *    satin fuller, and blued spine crossing cleanly at a layered floral brass pivot rivet inlaid
 *    with a celadon-jade cabochon.
 *  - Diverging brass shanks spirally wrapped in moss-green velvet leather strips with gold
 *    stitching.
 *  - Hollowed brass leaf-vein filigree finger loops with curled botanical finials and an
 *    interlocking twin-leaf curved brass return spring tucked between the shanks.
 */

import {
  finish,
  grid,
  strand, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_wt_tool_apothecary_brass_herb_shears';

const VS = 0.005; // 5mm fine botanical instrument craft (<= 0.006m)
const DIM_X = 64; // 0.320m grid span
const DIM_Y = 12; // 0.060m grid span
const DIM_Z = 36; // 0.180m grid span
const CZ = 18;

const MAT_STEEL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LEATHER = 'fur';
const MAT_JADE = 'glaze';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.29, 0.04, 0.145]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'apothecary_tool',
      'shears',
      'gathering_tool',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function buildHerbShears(g, lodLevel) {
  // Rich apothecary metallurgy & moss-velvet leather palette (>= 12 distinct colors)
  const steelEdge = 0xe6eef5;
  const steelSatin = 0xa8b5c2;
  const steelMid = 0x768391;
  const steelSpine = 0x454f5c;
  const ironDark = 0x2c323b;

  const brassBright = 0xe8bf54;
  const brassMid = 0xc99a3b;
  const brassAged = 0x9c722a;
  const bronzeDark = 0x6b4b1d;
  const springCopper = 0xd98943;

  const velvetGreen = 0x2d6140;
  const velvetLight = 0x438258;
  const velvetDark = 0x1d422a;
  const stitchGold = 0xc9a359;
  const jadeMid = 0x4bbf8a;
  const jadeHighlight = 0x85ebbc;

  const PIVOT_X = 33;

  // ---------------------------------------------------------------------------
  // 1. Gently curved forged-steel shearing blades (`metallic_forged`)
  // ---------------------------------------------------------------------------
  for (const [sgn, y0, y1] of [[-1, 3, 4], [1, 1, 2]]) {
    for (let x = PIVOT_X; x <= 60; x++) {
      const t = (x - PIVOT_X) / 27;
      const zCenter = CZ + sgn * (0.9 + 6.4 * t - 1.8 * t * t * t);
      const width = Math.max(1.0, 3.4 * (1 - 0.72 * Math.pow(t, 1.2)));
      const zInner = Math.round(zCenter - sgn * (width * 0.45));
      const zOuter = Math.round(zCenter + sgn * (width * 0.55));
      const zMin = Math.min(zInner, zOuter);
      const zMax = Math.max(zInner, zOuter);

      for (let z = zMin; z <= zMax; z++) {
        const isCuttingEdge = (sgn < 0 && z === zMax) || (sgn > 0 && z === zMin);
        const isSpine = (sgn < 0 && z === zMin) || (sgn > 0 && z === zMax);
        let col = steelSatin;
        if (isCuttingEdge) col = steelEdge;
        else if (isSpine) col = steelSpine;
        else if (lodLevel === 0 && (x % 3 === 0)) col = steelMid;
        if (x <= PIVOT_X + 2 && isSpine) col = brassMid;
        g.box(x, y0, z, x, y1, z, col, (x <= PIVOT_X + 2 && isSpine) ? MAT_BRASS : MAT_STEEL);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Floral brass pivot boss, rivet pin & inlaid celadon-jade cabochon
  // ---------------------------------------------------------------------------
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 3.2) continue;
      const col = d >= 2.1 ? brassAged : d >= 1.2 ? brassBright : bronzeDark;
      g.set(PIVOT_X + dx, 0, CZ + dz, col, MAT_BRASS);
      g.set(PIVOT_X + dx, 5, CZ + dz, col, MAT_BRASS);
      if (d <= 1.8) {
        g.box(PIVOT_X + dx, 1, CZ + dz, PIVOT_X + dx, 4, CZ + dz, ironDark, MAT_STEEL);
      }
      if (d <= 2.1 && d >= 1.1) {
        g.set(PIVOT_X + dx, 6, CZ + dz, brassBright, MAT_BRASS);
      }
    }
  }
  g.box(PIVOT_X - 1, 6, CZ - 1, PIVOT_X + 1, 6, CZ + 1, jadeMid, MAT_JADE);
  g.set(PIVOT_X, 7, CZ, jadeHighlight, MAT_JADE);

  // ---------------------------------------------------------------------------
  // 3. Diverging brass handle shanks wrapped in moss-green velvet leather
  // ---------------------------------------------------------------------------
  for (const [sgn, y0, y1] of [[1, 2, 4], [-1, 1, 3]]) {
    for (let x = 16; x <= PIVOT_X; x++) {
      const t = (PIVOT_X - x) / 17;
      const zc = Math.round(CZ + sgn * (0.9 + 6.2 * Math.pow(t, 0.85)));
      const isLeatherWrap = x >= 19 && x <= 29;

      if (isLeatherWrap) {
        const spiral = (x + (sgn > 0 ? 1 : 0)) % 3;
        const wrapCol = spiral === 0 ? velvetDark : spiral === 1 ? velvetGreen : velvetLight;
        g.box(x, Math.max(0, y0 - 1), zc - 1, x, y1 + 1, zc + 1, wrapCol, MAT_LEATHER);
        if (lodLevel === 0 && x % 2 === 0) {
          g.set(x, y1 + 1, zc, stitchGold, MAT_BRASS);
        }
        if (x === 19 || x === 29) {
          g.box(x, Math.max(0, y0 - 1), zc - 1, x, y1 + 1, zc + 1, brassBright, MAT_BRASS);
        }
      } else {
        const col = (x % 2 === 0) ? brassBright : brassMid;
        g.box(x, y0, zc - 1, x, y1, zc + 1, col, MAT_BRASS);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Hollowed brass leaf-vein filigree finger loops (x = 4..18)
  // ---------------------------------------------------------------------------
  for (const [sgn, y0, y1] of [[1, 1, 4], [-1, 0, 3]]) {
    const rcx = 11;
    const rcz = CZ + sgn * 9;
    const rxOuter = 6.8;
    const rzOuter = 5.0;
    const rxInner = 4.2;
    const rzInner = 2.6;

    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const outNorm = (dx * dx) / (rxOuter * rxOuter) + (dz * dz) / (rzOuter * rzOuter);
        const inNorm = (dx * dx) / (rxInner * rxInner) + (dz * dz) / (rzInner * rzInner);
        if (outNorm > 1.0) continue;
        if (inNorm < 1.0) {
          g.clearBox(rcx + dx, y0, rcz + dz, rcx + dx, y1, rcz + dz);
          continue;
        }
        const ang = Math.atan2(dz, dx);
        const vein = Math.sin(ang * 6) > 0.35;
        const col = vein ? brassBright : outNorm > 0.82 ? bronzeDark : brassMid;
        g.box(rcx + dx, y0, rcz + dz, rcx + dx, y1, rcz + dz, col, MAT_BRASS);
      }
    }

    // Botanical curled leaf-tip finial extending from outer crest of finger loop
    strand(
      g,
      [
        [8, Math.round((y0 + y1) * 0.5), rcz + sgn * 5],
        [5, Math.round((y0 + y1) * 0.5), rcz + sgn * 4],
        [4, Math.round((y0 + y1) * 0.5), rcz + sgn * 1],
      ],
      brassBright,
      0.85,
      MAT_BRASS
    );
    if (lodLevel === 0) {
      g.box(3, y0, rcz - 1, 4, y1, rcz + 1, brassAged, MAT_BRASS);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Interlocking curved brass leaf-spring return mechanism (x = 18..29)
  // ---------------------------------------------------------------------------
  strand(
    g,
    [
      [19, 2, CZ + 6],
      [23, 2, CZ + 4],
      [25, 2, CZ + 1],
      [23, 2, CZ - 1],
    ],
    springCopper,
    0.85,
    MAT_BRASS
  );
  strand(
    g,
    [
      [19, 2, CZ - 6],
      [23, 2, CZ - 4],
      [25, 2, CZ - 1],
      [27, 2, CZ + 1],
    ],
    brassBright,
    0.85,
    MAT_BRASS
  );
  g.box(18, 1, CZ + 5, 20, 3, CZ + 6, bronzeDark, MAT_BRASS);
  g.box(18, 1, CZ - 6, 20, 3, CZ - 5, bronzeDark, MAT_BRASS);
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);
  _w7CraftPaint(g, 'metal');
  buildHerbShears(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel, lodStep: lodLevel >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id: entryId,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
