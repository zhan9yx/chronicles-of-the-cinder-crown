/**
 * @file src/content/packs/weapons_tools/p3w_ironthorn_bastion_tower_pavise.js
 * Phase 3 Wave P3A13 (Part B Portable Weapon/Shield - AtomicSpec v1 item):
 * `c2_wep_ironthorn_bastion_tower_pavise` (铁棘壁垒大塔盾 / Ironthorn Bastion Tower Pavise).
 *
 * High-detail Skill 06 & 13 craft (0.009m voxel scale, 1.75m character proportion):
 * - Gently curved laminated oak-core heavy infantry tower pavise (~1.20m tall).
 * - Riveted blackened-iron border binding, raised central pavise spine ridge, and
 *   forged-steel corner reinforcements (`forged_metal`).
 * - Ironthorn barbed-bramble heraldic relief over deep crimson & charcoal quarters with
 *   a glowing crimson-ember central boss crest (`emissive_rune`).
 * - Forged-steel ground-planting spikes resting cleanly at y = 0 (no bulky base) and
 *   rear quilted leather forearm pad, buckled straps, and forged-iron vertical grip.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_ironthorn_bastion_tower_pavise';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.009; // <= 0.010m portable weapon fine detail standard
const DIM_X = 68;
const DIM_Y = 136;
const DIM_Z = 28;
const CX = 34;
const CZ = 13;

// Exact positive bounding box in meters (verified against built geometry)
const SIZE_M = Object.freeze([0.531, 1.197, 0.162]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'shield',
      'tower_shield',
      'pavise',
      'ironthorn_weapon',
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
  oakDeep: 0x452d1c,
  oakMid: 0x634129,
  oakWarm: 0x805638,
  crimsonDeep: 0x5c181b,
  crimsonMid: 0x822226,
  crimsonBright: 0xa32e32,
  charcoalField: 0x262930,
  ironBlack: 0x1f2329,
  ironDark: 0x333942,
  ironMid: 0x4e5663,
  steelBright: 0x8b96a6,
  brassDark: 0x8f6926,
  brassBright: 0xd4a444,
  leatherDark: 0x362014,
  leatherMid: 0x593622,
  leatherTan: 0x7a4e32,
  thornGlowDeep: 0xc92a1e,
  thornGlowBright: 0xff5a2e,
});

function setSafe(g, x, y, z, col, mat = 'timber_oak') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber_oak') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

// Half-width of tower pavise at vertical voxel y (6..132)
function shieldHalfW(y) {
  if (y < 6 || y > 132) return 0;
  if (y >= 120) {
    // Bastion pitched crown gable narrowing gracefully from 29 to 15
    const t = (y - 120) / 12;
    return Math.round(29 - t * 14);
  }
  const t = (y - 6) / 114;
  return Math.round(23 + t * 6);
}

// Forward convex curvature Z-offset for horizontal offset dx from CX
function curveZ(dx, halfW) {
  const u = Math.min(1, Math.abs(dx) / Math.max(1, halfW));
  return Math.round(CZ + 5.2 * (1 - u * u));
}

function buildCurvedPaviseBodyAndRim(g) {
  for (let y = 6; y <= 132; y += 1) {
    const hw = shieldHalfW(y);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const x = CX + dx;
      const adx = Math.abs(dx);
      const zFront = curveZ(dx, hw);

      const isBorder =
        adx >= hw - 3 ||
        y <= 9 ||
        y >= 129 ||
        (y >= 120 && adx >= hw - 3);

      // Rear staved oak core (2 voxels thick behind front plate)
      const oakCol = (dx >> 2) % 2 === 0 ? PAL.oakMid : (y >> 3) % 2 === 0 ? PAL.oakDeep : PAL.oakWarm;
      setSafe(g, x, y, zFront - 3, oakCol, 'timber_oak');
      setSafe(g, x, y, zFront - 2, PAL.oakDeep, 'timber_oak');

      if (isBorder) {
        // Heavy riveted blackened-iron rim binding (projects +1 forward)
        const isEdge = adx >= hw - 1 || y <= 7 || y >= 131;
        const rimCol = isEdge ? PAL.ironMid : PAL.ironBlack;
        setSafe(g, x, y, zFront - 1, PAL.ironBlack, 'forged_metal');
        setSafe(g, x, y, zFront, rimCol, 'forged_metal');
        setSafe(g, x, y, zFront + 1, isEdge ? PAL.ironDark : PAL.ironBlack, 'forged_metal');

        // Brass dome rivets spaced cleanly along border centerline
        const onSideRivet = adx === hw - 2 && y >= 14 && y <= 122 && (y - 14) % 10 === 0;
        const onTopBotRivet = (y === 8 || y === 130) && adx <= hw - 4 && adx % 6 === 0;
        if (onSideRivet || onTopBotRivet) {
          setSafe(g, x, y, zFront + 2, PAL.brassBright, 'forged_metal');
        }
      } else {
        // Inner heraldic shield face: Ironthorn crimson & charcoal quarters
        const isUpper = y >= 68;
        const isLeft = dx < 0;
        const isCrimson = isUpper === isLeft;
        const fieldCol = isCrimson
          ? (y >> 3) % 2 === 0
            ? PAL.crimsonMid
            : PAL.crimsonDeep
          : PAL.charcoalField;
        setSafe(g, x, y, zFront - 1, PAL.ironDark, 'forged_metal');
        setSafe(g, x, y, zFront, fieldCol, 'leather_dark');
      }
    }
  }
}

function buildCentralSpineAndHeraldicThorns(g) {
  // Prominent raised forged-iron central pavise spine ridge (y = 8..130, dx in [-4..4])
  for (let y = 8; y <= 130; y += 1) {
    const hw = shieldHalfW(y);
    for (let dx = -4; dx <= 4; dx += 1) {
      const adx = Math.abs(dx);
      const zFront = curveZ(dx, hw);
      const ridgeH = adx <= 1 ? 4 : adx <= 2 ? 3 : 2;
      for (let dz = 1; dz <= ridgeH; dz += 1) {
        const col = dz === ridgeH && adx <= 1 ? PAL.steelBright : adx <= 2 ? PAL.ironMid : PAL.ironDark;
        setSafe(g, CX + dx, y, zFront + dz, col, 'forged_metal');
      }
    }
  }

  // Three horizontal forged-iron chevron reinforcement bands across the shield face
  for (const by of [30, 68, 104]) {
    const hw = shieldHalfW(by);
    for (let dx = -(hw - 3); dx <= hw - 3; dx += 1) {
      const adx = Math.abs(dx);
      const cy = by - Math.round(adx * 0.22);
      const zFront = curveZ(dx, hw);
      boxSafe(g, CX + dx, cy - 1, zFront + 1, CX + dx, cy + 1, zFront + 1, PAL.ironDark, 'forged_metal');
      if (adx % 7 === 0) {
        setSafe(g, CX + dx, cy, zFront + 2, PAL.brassBright, 'forged_metal');
      }
    }
  }

  // Sculpted Ironthorn barbed-bramble diagonal heraldic reliefs radiating from central boss (y = 68)
  for (const sgnX of [-1, 1]) {
    for (const sgnY of [-1, 1]) {
      for (let s = 6; s <= 18; s += 1) {
        const bx = CX + sgnX * s;
        const by = 68 + sgnY * Math.round(s * 1.35);
        const hw = shieldHalfW(by);
        if (Math.abs(bx - CX) >= hw - 4) continue;
        const zFront = curveZ(bx - CX, hw);
        boxSafe(g, bx, by - 1, zFront + 1, bx + sgnX, by + 1, zFront + 1, PAL.steelBright, 'forged_metal');
        // Alternating protruding ironthorn barbs along each bramble branch
        if (s % 4 === 0) {
          setSafe(g, bx, by + sgnY * 2, zFront + 2, PAL.brassBright, 'forged_metal');
        }
      }
    }
  }

  // Heavy forged-steel central shield boss (umbo) with glowing Ironthorn ember crest (y = 61..75)
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 7.2) continue;
      const y = 68 + dy;
      const hw = shieldHalfW(y);
      const zFront = curveZ(dx, hw);
      const dome = Math.round(Math.sqrt(Math.max(0, 52 - d * d)) * 0.72);
      if (d <= 2.6) {
        // Thick >= 2x2 glowing crimson-amber Ironthorn heraldic core (`emissive_rune`)
        boxSafe(
          g,
          CX + dx,
          y,
          zFront + 2,
          CX + dx,
          y,
          zFront + dome + 1,
          d <= 1.4 ? PAL.thornGlowBright : PAL.thornGlowDeep,
          'emissive_rune'
        );
      } else {
        const col = d > 5.8 ? PAL.brassBright : d > 4.2 ? PAL.ironDark : PAL.steelBright;
        boxSafe(g, CX + dx, y, zFront + 1, CX + dx, y, zFront + dome, col, 'forged_metal');
      }
    }
  }
}

function buildGroundPlantingSpikes(g) {
  // Twin corner ground-planting steel spikes + central lower iron shoe resting cleanly at y = 0
  const spikeXs = [CX - 16, CX, CX + 16];
  for (const sx of spikeXs) {
    const hw = shieldHalfW(6);
    const zFront = curveZ(sx - CX, hw);
    for (let y = 0; y <= 7; y += 1) {
      const half = y <= 1 ? 1 : y <= 4 ? 2 : 3;
      const col = y <= 2 ? PAL.steelBright : y <= 5 ? PAL.ironMid : PAL.brassDark;
      boxSafe(g, sx - half, y, zFront - 2, sx + half, y, zFront + 1, col, 'forged_metal');
    }
  }
}

function buildRearLeatherStrapsAndIronGrip(g) {
  // Quilted dark-leather forearm cushion behind central spine (y = 50..86, x = CX - 9..CX + 9)
  for (let y = 50; y <= 86; y += 1) {
    const hw = shieldHalfW(y);
    for (let dx = -9; dx <= 9; dx += 1) {
      const zFront = curveZ(dx, hw);
      const quilt = ((dx + y) % 6 === 0) || ((dx - y + 200) % 6 === 0);
      boxSafe(
        g,
        CX + dx,
        y,
        zFront - 5,
        CX + dx,
        y,
        zFront - 4,
        quilt ? PAL.leatherDark : PAL.leatherMid,
        'leather_dark'
      );
    }
  }

  // Twin arched horizontal leather forearm straps with brass buckles (y = 56..61 and y = 75..80)
  for (const sy of [56, 75]) {
    const zBase = curveZ(0, 26) - 5;
    // Left & right strap anchors
    boxSafe(g, CX - 13, sy, zBase - 1, CX - 9, sy + 4, zBase + 1, PAL.leatherTan, 'leather_dark');
    boxSafe(g, CX + 1, sy, zBase - 1, CX + 5, sy + 4, zBase + 1, PAL.leatherTan, 'leather_dark');
    // Raised leather arm-loop bridge
    boxSafe(g, CX - 11, sy, zBase - 5, CX + 3, sy + 4, zBase - 4, PAL.leatherMid, 'leather_dark');
    boxSafe(g, CX - 12, sy, zBase - 4, CX - 10, sy + 4, zBase - 1, PAL.leatherDark, 'leather_dark');
    boxSafe(g, CX + 2, sy, zBase - 4, CX + 4, sy + 4, zBase - 1, PAL.leatherDark, 'leather_dark');
    // Brass strap buckle
    boxSafe(g, CX - 6, sy, zBase - 6, CX - 3, sy + 4, zBase - 5, PAL.brassBright, 'forged_metal');
  }

  // Heavy forged-iron vertical hand-grip bar on right rear side (x = CX + 11..CX + 14, y = 56..78)
  const gx = CX + 12;
  const zBack = curveZ(12, 26) - 3;
  // Upper & lower iron standoffs
  boxSafe(g, gx - 1, 56, zBack - 5, gx + 1, 59, zBack, PAL.ironDark, 'forged_metal');
  boxSafe(g, gx - 1, 75, zBack - 5, gx + 1, 78, zBack, PAL.ironDark, 'forged_metal');
  // Leather-wrapped forged-iron grip shaft (2x2 thick for LOD1)
  boxSafe(g, gx - 1, 58, zBack - 6, gx + 1, 76, zBack - 4, PAL.leatherDark, 'leather_dark');
  boxSafe(g, gx - 1, 56, zBack - 6, gx + 1, 58, zBack - 4, PAL.steelBright, 'forged_metal');
  boxSafe(g, gx - 1, 76, zBack - 6, gx + 1, 78, zBack - 4, PAL.steelBright, 'forged_metal');
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildCurvedPaviseBodyAndRim(g);
  buildCentralSpineAndHeraldicThorns(g);
  buildGroundPlantingSpikes(g);
  buildRearLeatherStrapsAndIronGrip(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '铁棘壁垒大塔盾',
  nameZh: '铁棘壁垒大塔盾',
  nameEn: 'Ironthorn Bastion Tower Pavise',
  category: 'weapon',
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
