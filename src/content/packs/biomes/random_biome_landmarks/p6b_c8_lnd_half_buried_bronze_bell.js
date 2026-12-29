/**
 * @file src/content/packs/biomes/random_biome_landmarks/p6b_c8_lnd_half_buried_bronze_bell.js
 * Phase 6B standalone hard-voxel prop module for `pack_c8_random_biome_landmarks`:
 * `c8_lnd_half_buried_bronze_bell` (半埋青铜钟 / Half-Buried Verdigris Bronze Bell).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `brass`        : thick verdigris-patinated cast-bronze temple bell, relief bands & crown loops
 * - `ashlar`       : monastery-hill earth slope, fallen carved stone terrace blocks & scree
 * - `plaster`      : hillside moss & damp lichen patches clinging to buried bell skirt
 * - `timber`       : snapped oak belfry yoke beam stub bolted to crown cannon loops
 * - `iron`         : rusted yoke strap bolts & weathered iron clapper tongue inside bell
 * - `fabric`       : dry oilcloth-wrapped monastery journal bundle tucked inside bell hollow
 * - `crystal`      : faint amber relic seal glint on the hidden oilcloth bundle (`emissive_rune`)
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_half_buried_bronze_bell';

const VS = 0.026; // 0.026m per voxel (~2.39m x 1.92m x 2.39m)
const GRID_W = 92;
const GRID_H = 74;
const GRID_D = 92;
const CX = 46;
const CZ = 46;

const r4 = (n) => Number(n.toFixed(4));
const toLocal = (vx, vy, vz) => Object.freeze({
  x: r4((vx - CX) * VS),
  y: r4(vy * VS),
  z: r4((vz - CZ) * VS),
});
const toVec3 = (vx, vy, vz) => Object.freeze([
  r4((vx - CX) * VS),
  r4(vy * VS),
  r4((vz - CZ) * VS),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '半埋青铜钟',
  nameEn: 'Half-Buried Verdigris Bronze Bell',
  category: 'prop',
  subCategory: 'biome_ancient_ruin_landmark',
  polityId: 'neutral_astral_monastic_order',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'brass',
    'ashlar',
    'plaster',
    'timber',
    'iron',
    'fabric',
    'crystal',
  ]),
  landmarkSpawnMeta: Object.freeze({
    biomeAffinityTags: Object.freeze(['monastery_hill', 'mist_slope', 'ruined_terrace']),
    rarityTier: 'rare',
    minSeedSpacingM: 300,
    shelterCapable: false,
    interactionHookTag: 'sound_ancient_bell_oilcloth_notes',
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_bell_oilcloth_notes',
    role: 'clue',
    label: '从古钟下方干燥空隙取出油布包裹的旧手札',
    approachLocal: Object.freeze({ position: toLocal(46, 5, 80) }),
    contactLocal: Object.freeze({ position: toLocal(46, 11, 58) }),
    exitLocal: Object.freeze({ position: toLocal(46, 5, 84) }),
  }),
  Object.freeze({
    id: 'sock_bell_sound_rim',
    role: 'control',
    label: '敲击绿锈斑驳的青铜古钟残口试音',
    approachLocal: Object.freeze({ position: toLocal(74, 6, 58) }),
    contactLocal: Object.freeze({ position: toLocal(66, 22, 50) }),
    exitLocal: Object.freeze({ position: toLocal(78, 6, 62) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'random_biome_landmarks',
  variantId: 'p6b_half_buried_bronze_bell',
  motif: 'bronze_bell',
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'monastery_bell_relic',
  familyId: 'random_biome_landmarks',
  variantId: 'p6b_half_buried_bronze_bell',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bell_notes_clue',
      kind: 'clue',
      socket: 'sock_bell_oilcloth_notes',
      at: toVec3(46, 11, 58),
    }),
    Object.freeze({
      id: 'port_bell_chime_control',
      kind: 'control',
      socket: 'sock_bell_sound_rim',
      at: toVec3(66, 22, 50),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(g, x, y, z) {
  return x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ;
}

function setV(g, x, y, z, colorOrFn, mat = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!inBounds(g, ix, iy, iz)) return;
  const col = typeof colorOrFn === 'function' ? colorOrFn(ix, iy, iz) : colorOrFn;
  g.set(ix, iy, iz, col, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters
  const pal = {
    earthDark: paint('ashlar', 0x453d33),
    earthMid: paint('ashlar', 0x5c5245),
    mossGreen: paint('plaster', 0x4f6e44),
    ruinStone: paint('ashlar', 0x7c7c76),
    ruinLight: paint('ashlar', 0x9c9a90),
    verdigrisBright: paint('metal', 0x559684),
    verdigrisMid: paint('metal', 0x3f7568),
    bronzeDark: paint('metal', 0x59492f),
    bronzeAged: paint('metal', 0x8c703e),
    bronzeGold: paint('metal', 0xb8954c),
    ironRust: paint('metal', 0x4d382c),
    yokeOak: paint('timber', 0x543c29),
    oilclothTan: paint('silk', 0xa68e63),
    waxSealGlow: paint('plaster', 0xffb852),
  };

  // 1. Grounded sloped monastery-hill earth & scree mound (higher on -Z rear, lower on +Z front)
  for (let dz = -40; dz <= 40; dz += 1) {
    for (let dx = -40; dx <= 40; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 40) continue;
      const slopeBias = Math.max(0, -dz * 0.24);
      const baseH = Math.max(1, Math.round((8.5 + slopeBias) * (1 - (r / 42) * (r / 42))));
      for (let y = 0; y <= baseH; y += 1) {
        const isTop = y === baseH;
        const isMoss = isTop && ((dx * 5 + dz * 9) & 3) === 0;
        setV(g, CX + dx, y, CZ + dz, isMoss ? pal.mossGreen : (isTop ? pal.earthMid : pal.earthDark), isMoss ? 'foliage' : 'soil');
      }
    }
  }

  // Scattered fallen monastery terrace stones around bell perimeter
  fillBox(g, 14, 2, 54, 28, 10, 68, pal.ruinStone, 'ashlar');
  fillBox(g, 15, 10, 55, 27, 11, 67, pal.ruinLight, 'ashlar');
  fillBox(g, 66, 2, 22, 78, 13, 36, pal.ruinStone, 'ashlar');
  fillBox(g, 67, 13, 23, 77, 14, 35, pal.mossGreen, 'foliage');

  // 2. Massive Tilted Verdigris-Patinated Cast-Bronze Temple Bell
  // Tilted forward-upward around X axis by ~22 deg so rear (-Z) rim sinks into earth mound
  // while front (+Z) sound-bow rises cleanly above the ground, creating a dry hollow underneath.
  const tiltRad = 0.38;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const bCx = CX;
  const bCy = 16;
  const bCz = CZ - 2;

  for (let y = 1; y <= 66; y += 1) {
    for (let z = 10; z <= 82; z += 1) {
      for (let x = 14; x <= 78; x += 1) {
        const lx = x - bCx;
        const dy0 = y - bCy;
        const dz0 = z - bCz;
        // Inverse rotate into bell-local coordinates (u = height along bell axis 0..46)
        const u = dy0 * cosT + dz0 * sinT;
        const lz = -dy0 * sinT + dz0 * cosT;
        if (u < 0 || u > 46) continue;

        const t = u / 46;
        // Authentic flared temple-bell profile: wide flared lip at u=0, waist in mid, domed shoulder at top
        let rOut;
        if (t < 0.16) {
          rOut = 26.0 - (t / 0.16) * 4.5;
        } else if (t < 0.78) {
          rOut = 21.5 - ((t - 0.16) / 0.62) * 5.0;
        } else {
          const dt = (t - 0.78) / 0.22;
          rOut = 16.5 * Math.sqrt(Math.max(0, 1 - dt * dt * 0.92));
        }
        const wall = t < 0.15 ? 3.4 : 2.6;
        const rIn = t > 0.90 ? 0 : Math.max(0, rOut - wall);
        const rad = Math.hypot(lx, lz);
        if (rad > rOut) continue;

        // Cracked sound-bow V-notch on front-east rim
        if (u < 11 && lx > 10 && lz > 12 && Math.abs(lx - lz * 0.9) < 2.2) continue;

        if (rad < rIn) {
          // Keep interior hollow dry above earth floor
          if (y > 8) g.clear(x, y, z);
          continue;
        }

        // Raised relief inscription bands & lotus shoulder bosses
        const isBand = (u >= 5 && u <= 7) || (u >= 21 && u <= 23) || (u >= 33 && u <= 35);
        const ang = Math.atan2(lz, lx);
        const isBoss = !isLod1 && u >= 26 && u <= 31 && Math.abs(Math.sin(ang * 8)) > 0.85 && rad > rOut - 1.4;
        const patinaHash = ((x * 7 + y * 13 + z * 11) & 15);
        let fn;
        if (isBand || isBoss) {
          fn = patinaHash < 5 ? pal.bronzeGold : pal.bronzeAged;
        } else if (patinaHash < 6) {
          fn = pal.verdigrisBright;
        } else if (patinaHash < 11) {
          fn = pal.verdigrisMid;
        } else {
          fn = pal.bronzeDark;
        }
        setV(g, x, y, z, fn, 'metallic_forged');
      }
    }
  }

  // 3. Heavy Twin-Loop Bronze Crown Cannon & Snapped Oak Belfry Yoke Stub atop Bell Summit
  const topY = Math.round(bCy + 45 * cosT);
  const topZ = Math.round(bCz + 45 * sinT);
  for (const ox of [-5, 5]) {
    for (let a = 0; a <= 18; a += 1) {
      const ang = (a / 18) * Math.PI;
      const lx = bCx + ox + Math.cos(ang) * 4.5;
      const ly = topY + Math.sin(ang) * 6.5;
      fillBox(g, lx - 1, ly - 1, topZ - 2, lx + 1, ly + 1, topZ + 2, pal.bronzeAged, 'metallic_forged');
    }
  }
  // Snapped weathered oak yoke timber & iron strap through crown loops
  fillBox(g, bCx - 13, topY + 2, topZ - 2, bCx + 11, topY + 7, topZ + 3, pal.yokeOak, 'timber');
  fillBox(g, bCx - 6, topY + 1, topZ - 3, bCx - 3, topY + 8, topZ + 4, pal.ironRust, 'metallic_forged');
  fillBox(g, bCx + 3, topY + 1, topZ - 3, bCx + 6, topY + 8, topZ + 4, pal.ironRust, 'metallic_forged');

  // 4. Dry Oilcloth-Wrapped Monastery Journal Bundle tucked inside the front underside hollow
  fillBox(g, CX - 6, 7, CZ + 8, CX + 6, 12, CZ + 18, pal.oilclothTan, 'fabric');
  fillBox(g, CX - 6, 9, CZ + 12, CX + 6, 10, CZ + 14, pal.yokeOak, 'timber');
  fillBox(g, CX - 1, 12, CZ + 12, CX + 1, 13, CZ + 14, pal.waxSealGlow, 'emissive_rune');

  // Rusted iron clapper tongue resting on dry earth inside bell hollow
  fillBox(g, CX - 14, 7, CZ + 2, CX - 2, 10, CZ + 6, pal.ironRust, 'metallic_forged');
  fillBox(g, CX - 17, 6, CZ + 1, CX - 12, 11, CZ + 7, pal.ironRust, 'metallic_forged');

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.72,
      metalness: 0.40,
      groundOffsetY: 0,
      spec,
      propMeta,
      furnishingMeta,
      atomicSpec,
      kineticParts,
    }
  );
}

export const buildVisual = build;
export default build;
