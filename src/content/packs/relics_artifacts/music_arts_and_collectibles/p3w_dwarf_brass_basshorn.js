/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_dwarf_brass_basshorn.js
 * Wave P3A25 - Portable Musical Collectible (AtomicSpec v1 `item`):
 * `c11_col_dwarf_brass_basshorn` - 矮人黄铜低音号
 * (Dwarven Forged-Brass Basshorn).
 *
 * Sculpted at 8mm voxel resolution (<= 0.010m, ~0.76m tall concert/marching dwarven basshorn
 * resting directly on its reinforced bottom brass bow at Y = 0 — NO welded base):
 *  - Coiled heavy forged-brass main tubing (`brass`) with copper bow guard and three
 *    hammered-copper U-shaped tuning crooks.
 *  - Wide flared hollow bell throat carved deeply via `g.clear` and crowned with a geometric
 *    dwarven key-rune engraved bronze-and-gold garland rim.
 *  - Three vertical brass piston valves with ivory-pearl finger buttons, curving copper leadpipe
 *    with hollowed silver mouthpiece, and dark-brown stitched leather grip sleeve & carry strap.
 */

import {
  finish,
  grid,
  strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_dwarf_brass_basshorn';
export const entryId = id;

const VS = 0.008; // 8mm bold dwarven brasswork craft (<= 0.010m)
const DIM_X = 64; // 0.512m grid span
const DIM_Y = 100; // 0.800m grid span
const DIM_Z = 54; // 0.432m grid span
const CZ = 26;

const MAT_METAL = 'brass';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.416, 0.768, 0.296]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'basshorn',
      'brass',
      'collectible',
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

function addTubeSegment(g, points, r0, r1, colFn, channel) {
  const segs = points.length - 1;
  for (let s = 0; s < segs; s++) {
    const a = points[s];
    const b = points[s + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.4));
    for (let i = 0; i <= steps; i++) {
      const tLocal = i / steps;
      const tGlobal = (s + tLocal) / segs;
      const px = a[0] + (b[0] - a[0]) * tLocal;
      const py = a[1] + (b[1] - a[1]) * tLocal;
      const pz = a[2] + (b[2] - a[2]) * tLocal;
      const r = r0 + (r1 - r0) * tGlobal;
      const ri = Math.ceil(r);
      const cx = Math.round(px);
      const cy = Math.round(py);
      const cz = Math.round(pz);
      for (let dx = -ri; dx <= ri; dx++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dz = -ri; dz <= ri; dz++) {
            if (dx * dx + dy * dy + dz * dz <= r * r) {
              const x = cx + dx;
              const y = cy + dy;
              const z = cz + dz;
              if (y >= 0) {
                g.set(x, y, z, colFn(x, y, z, tGlobal), channel);
              }
            }
          }
        }
      }
    }
  }
}

function buildDwarfBrassBasshorn(g, lodLevel) {
  // Dwarven forged brass, hammered copper, antique bronze & dark saddle leather (>= 12 colors)
  const brassBright = 0xf0c959;
  const brassGold = 0xd9aa3e;
  const brassMid = 0xb8892c;
  const brassDeep = 0x8f661e;
  const bronzeRune = 0x5c3e14;
  const bellInnerGold = 0xe8b646;

  const copperBright = 0xd97d45;
  const copperMid = 0xb05b2b;
  const copperDark = 0x7d3d1a;
  const silverMouth = 0xdbe3eb;
  const pearlIvory = 0xf2ece0;

  const leatherDark = 0x361f14;
  const leatherMid = 0x573422;
  const leatherStitch = 0x8f5d3c;

  // ---------------------------------------------------------------------------
  // 1. Coiled heavy forged-brass main tubing loop resting on Y = 0
  // ---------------------------------------------------------------------------
  // Sweeps from mid-right valve exit -> upper arch -> right bore -> broad bottom bow (touching Y=0)
  // -> ascending wide left bell-branch (y = 5..58).
  const mainLoop = [
    [35, 42, CZ - 2],
    [43, 52, CZ - 2],
    [48, 44, CZ - 1],
    [48, 22, CZ],
    [43, 8, CZ],
    [32, 5, CZ],
    [21, 9, CZ],
    [19, 26, CZ],
    [21, 44, CZ],
    [22, 56, CZ],
  ];
  addTubeSegment(
    g,
    mainLoop,
    3.2,
    6.4,
    (x, y, z, t) => {
      // Bottom bow hammered copper wear-guard (y <= 4)
      if (y <= 4) return (x % 3 === 0) ? copperBright : copperMid;
      // Brass ferrule joints along the coil
      if (Math.abs(t - 0.25) < 0.02 || Math.abs(t - 0.55) < 0.02 || Math.abs(t - 0.85) < 0.02) {
        return bronzeRune;
      }
      return ((x + y + z) % 5 === 0) ? brassBright : brassGold;
    },
    MAT_METAL
  );
  // Flat copper-bronze bottom bow guard plate ensuring clean stable grounding on Y = 0
  g.box(25, 0, CZ - 3, 39, 2, CZ + 3, copperDark, MAT_METAL);
  g.box(27, 0, CZ - 2, 37, 1, CZ + 2, copperMid, MAT_METAL);

  // Inner brass structural stay-braces welding the coiled loop solidly together
  g.box(24, 18, CZ - 1, 44, 20, CZ + 1, bronzeRune, MAT_METAL);
  g.box(25, 46, CZ - 2, 43, 48, CZ, bronzeRune, MAT_METAL);

  // ---------------------------------------------------------------------------
  // 2. Three hammered-copper U-shaped tuning crooks (`brass`)
  // ---------------------------------------------------------------------------
  const crookCol = (x, y) => ((x + y) % 3 === 0 ? copperBright : copperMid);
  // First tuning crook (tall upper loop behind valves)
  addTubeSegment(
    g,
    [
      [30, 38, CZ - 2],
      [29, 52, CZ - 7],
      [35, 55, CZ - 7],
      [36, 38, CZ - 2],
    ],
    1.8,
    1.8,
    crookCol,
    MAT_METAL
  );
  // Second tuning crook (medium rear loop)
  addTubeSegment(
    g,
    [
      [34, 34, CZ - 3],
      [33, 22, CZ - 9],
      [39, 22, CZ - 9],
      [40, 34, CZ - 3],
    ],
    1.7,
    1.7,
    crookCol,
    MAT_METAL
  );
  // Third tuning crook (compact lower-left slide loop)
  addTubeSegment(
    g,
    [
      [28, 30, CZ - 2],
      [27, 16, CZ - 7],
      [32, 16, CZ - 7],
      [33, 30, CZ - 2],
    ],
    1.6,
    1.6,
    crookCol,
    MAT_METAL
  );

  // ---------------------------------------------------------------------------
  // 3. Wide flared hollow bell throat & geometric dwarven rune rim (y = 55..95)
  // ---------------------------------------------------------------------------
  const bellX = 22;
  const bellTopY = 95;
  for (let y = 55; y <= bellTopY; y++) {
    const t = (y - 55) / (bellTopY - 55); // 0 at throat -> 1 at wide bell mouth
    // Dramatic exponential brass-horn bell flare (r = 6.2 -> 18.2)
    const outerR = 6.2 + 12.0 * Math.pow(t, 2.15);
    const wallThick = y >= 90 ? 2.4 : 2.1;
    const innerR = Math.max(0, outerR - wallThick);
    const ri = Math.ceil(outerR);

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        // Genuine deep hollow bell interior cavity carved via `g.clear`
        if (y >= 58 && d < innerR) {
          g.clear(bellX + dx, y, CZ + dz);
          continue;
        }

        const ang = Math.atan2(dz, dx);
        const isInnerWall = d < innerR + 0.9;
        const isGarlandZone = y >= 89;

        if (isGarlandZone && !isInnerWall) {
          // Geometric dwarven stepped key-rune engraved garland rim!
          const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24);
          const isRuneGroove =
            (y === 91 || y === 93)
              ? (sector % 2 === 0)
              : (y === 92 && sector % 4 === 0);
          const col = y === bellTopY
            ? brassBright
            : isRuneGroove
              ? bronzeRune
              : (y === 89 ? copperBright : brassGold);
          g.set(bellX + dx, y, CZ + dz, col, MAT_METAL);
        } else if (isInnerWall) {
          // Warm burnished golden acoustic interior lining
          g.set(bellX + dx, y, CZ + dz, (y % 4 === 0) ? brassBright : bellInnerGold, MAT_METAL);
        } else {
          // Hand-hammered outer brass bell body with bronze structural ring at y = 66
          const col = (y === 65 || y === 66)
            ? copperBright
            : ((dx + dz + y) % 6 === 0)
              ? brassBright
              : (t > 0.65 ? brassGold : brassMid);
          g.set(bellX + dx, y, CZ + dz, col, MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Three vertical brass piston valves, pearl buttons & leadpipe mouthpiece
  // ---------------------------------------------------------------------------
  const valveXs = [30, 35, 40];
  const valveZ = CZ + 5;
  // Horizontal copper manifold linking the three piston casings
  g.box(28, 32, CZ, 42, 36, valveZ, copperMid, MAT_METAL);
  for (const vx of valveXs) {
    // Cylindrical vertical brass piston casing (y = 26..40)
    for (let y = 26; y <= 40; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (dx * dx + dz * dz > 4.4) continue;
          const isCap = y === 26 || y === 27 || y === 39 || y === 40;
          g.set(vx + dx, y, valveZ + dz, isCap ? bronzeRune : brassGold, MAT_METAL);
        }
      }
    }
    // Raised brass valve stem (y = 41..43) & ivory-pearl inlaid finger button (y = 44..45)
    g.box(vx, 41, valveZ, vx, 43, valveZ, silverMouth, 'metal');
    g.box(vx - 1, 44, valveZ - 1, vx + 1, 44, valveZ + 1, brassBright, MAT_METAL);
    g.box(vx - 1, 45, valveZ - 1, vx + 1, 45, valveZ + 1, pearlIvory, 'plaster');
  }
  // Brass pinky finger-hook ring next to 3rd valve
  g.box(43, 39, valveZ - 1, 46, 43, valveZ + 1, brassBright, MAT_METAL);
  if (lodLevel === 0) {
    g.clear(44, 41, valveZ);
  }

  // Curving copper leadpipe & silver-plated cup mouthpiece (x = 41 -> 54)
  addTubeSegment(
    g,
    [
      [41, 35, valveZ],
      [48, 39, valveZ + 3],
      [53, 44, valveZ + 4],
    ],
    1.35,
    1.2,
    () => copperBright,
    MAT_METAL
  );
  // Turned silver-plated cup mouthpiece with hollowed cup opening
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (dx * dx + dy * dy <= 5.2) {
        g.box(53, 44 + dy, valveZ + 4 + dx, 55, 44 + dy, valveZ + 4 + dx, silverMouth, 'metal');
      }
    }
  }
  g.clear(55, 44, valveZ + 4);

  // ---------------------------------------------------------------------------
  // 5. Dark-brown stitched leather hand-guard sleeve & carrying strap
  // ---------------------------------------------------------------------------
  // Laced dark-brown leather grip sleeve wrapped around right vertical brass branch (y = 22..36)
  for (let y = 22; y <= 36; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > 4.4 || d < 3.4) continue;
        const isStitch = lodLevel === 0 && dz >= 3 && y % 3 === 0;
        const col = isStitch ? leatherStitch : (y % 4 === 0 ? leatherDark : leatherMid);
        g.set(48 + dx, y, CZ + dz, col, 'fur');
      }
    }
  }

  // Dark-brown leather carrying strap looping along outer left flank (x = 9..17, y = 18..62)
  // Brass strap attachment rings
  g.box(14, 18, CZ - 2, 16, 20, CZ, brassBright, MAT_METAL);
  g.box(14, 60, CZ - 2, 16, 62, CZ, brassBright, MAT_METAL);
  strand(
    g,
    [
      [14, 19, CZ - 2],
      [10, 32, CZ - 6],
      [9, 45, CZ - 6],
      [14, 61, CZ - 2],
    ],
    leatherMid,
    1.35,
    'fur'
  );
  // Forged brass strap buckle at mid-strap
  g.box(8, 39, CZ - 8, 11, 43, CZ - 5, brassBright, MAT_METAL);
  if (lodLevel === 0) {
    g.box(9, 40, CZ - 7, 10, 42, CZ - 6, leatherDark, 'fur');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);
  buildDwarfBrassBasshorn(g, lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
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
  id,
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
  g.set = (x, y, z, colorHex, matKey = 'brass') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 'brass') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 'brass') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
