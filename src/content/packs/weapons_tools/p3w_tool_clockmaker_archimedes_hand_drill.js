/**
 * @file src/content/packs/weapons_tools/p3w_tool_clockmaker_archimedes_hand_drill.js
 * Phase 3 Wave P3A16 (Part B Portable Tool - AtomicSpec v1 item):
 * `c5_wt_tool_clockmaker_archimedes_hand_drill` (钟表匠阿基米德螺旋手钻 / Clockmaker's Archimedes Spiral Hand Drill).
 *
 * High-detail Skill 06 & 13 craft (0.005m voxel scale, <= 0.006m fine tool standard):
 * - Forged-brass double-helix Archimedes spiral-grooved main shaft (`forged_metal`).
 * - Hourglass-profiled ebony sliding push-handle with inlaid brass ferrule rings.
 * - Top swivel brass bearing collar and domed mushroom-shaped ebony palm rest with crown medallion.
 * - Precision three-jaw hardened-steel chuck with knurled tightening sleeve and tapered nose.
 * - Fine tempered-steel twist drill bit with helical flutes resting cleanly at y = 0 (>= 2x2 LOD1 safe).
 * - Zero heavy pedestal or stand; groundOffsetY = 0, bufMinY = 0.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_wt_tool_clockmaker_archimedes_hand_drill';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.005; // <= 0.006m precision clockmaker tool scale
const DIM_X = 28;
const DIM_Y = 92;
const DIM_Z = 28;
const CX = 14;
const CZ = 14;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.075, 0.435, 0.075]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'clockmaker_tool',
      'hand_drill',
      'crafting_tool',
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

const PAL = Object.freeze({
  brassDeep: 0x7d5a1e,
  brassGrooveDark: 0x573d14,
  brassMid: 0xb88b32,
  brassBright: 0xe3ba5b,
  brassHighlight: 0xf2d47e,
  copperRing: 0xa85832,
  steelDark: 0x3b424d,
  steelFluteBlue: 0x4f5c6e,
  steelMid: 0x7a8696,
  steelBright: 0xb8c4d4,
  steelEdge: 0xdce6f2,
  ebonyDeep: 0x1c1718,
  ebonyMid: 0x2b2324,
  ebonySheen: 0x3e3233,
  walnutAccent: 0x593927,
  walnutWarm: 0x754c33,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function buildTwistDrillBit(g) {
  // Fine tempered-steel twist drill bit (y = 0..22), >= 2x2 at tip for LOD1 stability
  for (let y = 0; y <= 22; y++) {
    if (y <= 1) {
      // 2x2 drill point seated cleanly at y = 0 (bufMinY === 0)
      for (let dz = -1; dz <= 0; dz++) {
        for (let dx = -1; dx <= 0; dx++) {
          const col = y === 0 ? PAL.steelEdge : PAL.steelBright;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
      continue;
    }

    const r = y === 2 ? 1.5 : 1.95;
    const twist = y * 0.52;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const angle = Math.atan2(dz, dx);
        const helix = Math.sin(angle * 2 + twist);
        // Carve recessed helical flute channels on the outer surface while keeping solid core
        if (dist > 1.25 && helix < -0.45 && y >= 4 && y <= 20) {
          continue;
        }
        let col = PAL.steelMid;
        if (helix > 0.55) col = PAL.steelEdge;
        else if (helix > 0.1) col = PAL.steelBright;
        else if (helix < -0.15) col = PAL.steelFluteBlue;
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }
}

function buildThreeJawChuck(g) {
  // Precision 3-jaw clamping claws (y = 23..27)
  const jawAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  for (let y = 23; y <= 27; y++) {
    const t = (y - 23) / 4;
    const outerR = 2.6 + t * 1.4;
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR) continue;
        if (dist <= 1.7) {
          // Solid inner chuck core gripping bit shank
          setSafe(g, CX + dx, y, CZ + dz, PAL.steelDark, 'forged_metal');
          continue;
        }
        const ang = Math.atan2(dz, dx);
        let minDiff = Math.PI;
        for (const ja of jawAngles) {
          let d = Math.abs(ang - ja);
          if (d > Math.PI) d = Math.PI * 2 - d;
          if (d < minDiff) minDiff = d;
        }
        // Distinct 3-jaw separation slits at lower jaw tip
        if (y <= 25 && minDiff > 0.72) continue;
        const col = minDiff < 0.35 ? PAL.steelBright : PAL.steelMid;
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // Tapered chuck nose & knurled steel tightening sleeve (y = 28..36)
  for (let y = 28; y <= 36; y++) {
    let r = 4.4;
    if (y <= 30) r = 3.9 + (y - 28) * 0.25;
    else if (y === 36) r = 3.6;

    const isBrassCollar = y === 35 || y === 36;
    const isKnurled = y >= 30 && y <= 34;

    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        if (isBrassCollar) {
          const col = y === 35 ? PAL.brassBright : PAL.brassMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isKnurled) {
          // Diamond-knurled steel grip pattern
          const angIdx = Math.round(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 16);
          const knurl = (angIdx + y) % 2 === 0;
          const col = knurl ? PAL.steelBright : PAL.steelDark;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          const col = dx + dz < 0 ? PAL.steelBright : PAL.steelMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }
}

function buildArchimedesSpiralShaft(g) {
  // Forged-brass double-helix Archimedes spiral main shaft (y = 37..72)
  for (let y = 37; y <= 72; y++) {
    const twist = y * 0.42;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > 2.65) continue;
        const ang = Math.atan2(dz, dx);
        const groove = Math.sin(ang * 2 + twist);
        // Physically carve the spiral groove recesses on outer perimeter while preserving core
        if (dist > 1.85 && groove < -0.35) {
          continue;
        }
        let col = PAL.brassMid;
        if (groove > 0.5) col = PAL.brassHighlight;
        else if (groove > 0.1) col = PAL.brassBright;
        else if (groove < -0.2) col = PAL.brassGrooveDark;
        else col = PAL.brassDeep;
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }
}

function buildEbonySlidingHandle(g) {
  // Hourglass-profiled ebony sliding push-handle with inlaid brass ferrule rings (y = 48..62)
  const midY = 55;
  for (let y = 48; y <= 62; y++) {
    const ny = (y - midY) / 7; // -1..1
    const isEndRing = y === 48 || y === 49 || y === 61 || y === 62;
    const isCenterInlay = y === midY;
    // Concave hourglass waist for ergonomic thumb-and-finger grip
    const r = 4.25 + 1.25 * ny * ny + (isEndRing ? 0.25 : 0);

    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -6; dx <= 6; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r || dist < 1.8) continue;
        if (isEndRing) {
          const isOuterEdge = y === 48 || y === 62;
          const col = isOuterEdge ? PAL.brassBright : PAL.copperRing;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isCenterInlay) {
          const col = (dx + dz) % 2 === 0 ? PAL.brassHighlight : PAL.brassMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Turned ebony wood with subtle vertical sheen grain
          const grain = Math.abs((dx * 5 + dz * 11 + y) % 6);
          let col = PAL.ebonyDeep;
          if (grain === 0) col = PAL.ebonySheen;
          else if (grain <= 2) col = PAL.ebonyMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
        }
      }
    }
  }
}

function buildTopSwivelAndMushroomPalmRest(g) {
  // Swivel brass ball-bearing neck collar (y = 73..76)
  for (let y = 73; y <= 76; y++) {
    const r = y === 74 ? 3.6 : (y === 75 ? 3.2 : 3.9);
    const isSteelBearing = y === 75;
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const col = isSteelBearing
          ? (dx < 0 ? PAL.steelBright : PAL.steelMid)
          : (y === 76 ? PAL.brassBright : PAL.brassMid);
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // Ergonomic domed mushroom-shaped palm rest (y = 77..86)
  for (let y = 77; y <= 86; y++) {
    let r;
    if (y === 77) r = 5.0;
    else if (y === 78) r = 6.4;
    else if (y === 79) r = 7.2;
    else if (y === 80) r = 7.4;
    else if (y === 81) r = 7.3;
    else if (y === 82) r = 6.9;
    else if (y === 83) r = 6.2;
    else if (y === 84) r = 5.2;
    else if (y === 85) r = 3.9;
    else r = 2.4;

    const isLowerRimBezel = y === 77 || y === 78;
    const isCrownMedallion = y >= 85;

    for (let dz = -8; dz <= 8; dz++) {
      for (let dx = -8; dx <= 8; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;

        if (isLowerRimBezel && dist >= r - 1.3) {
          const col = y === 78 ? PAL.brassBright : PAL.brassDeep;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isCrownMedallion && dist <= 2.3) {
          // Inlaid golden-brass clockmaker crown medallion at apex
          const col = dist <= 1.1 ? PAL.brassHighlight : PAL.brassMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (y === 81 && dist >= r - 1.0) {
          // Subtle warm walnut equatorial inlay stripe on mushroom dome
          const col = dx < 0 ? PAL.walnutWarm : PAL.walnutAccent;
          setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
        } else {
          const grain = Math.abs((dx * 7 + dz * 13 + y * 3) % 7);
          let col = PAL.ebonyDeep;
          if (grain === 0) col = PAL.ebonySheen;
          else if (grain <= 3) col = PAL.ebonyMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildTwistDrillBit(g);
  buildThreeJawChuck(g);
  buildArchimedesSpiralShaft(g);
  buildEbonySlidingHandle(g);
  buildTopSwivelAndMushroomPalmRest(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '钟表匠阿基米德螺旋手钻',
  nameZh: '钟表匠阿基米德螺旋手钻',
  nameEn: 'Clockmaker Archimedes Spiral Hand Drill',
  category: 'tool',
  voxelSizeMeters: VOXEL_SIZE,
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
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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
