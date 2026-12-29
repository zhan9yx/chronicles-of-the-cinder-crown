/**
 * @file src/content/packs/biomes/random_biome_landmarks/p6b_c8_lnd_battlefield_stele_grove.js
 * Phase 6B standalone hard-voxel prop module for `pack_c8_random_biome_landmarks`:
 * `c8_lnd_battlefield_stele_grove` (古战残碑林 / Weatherworn Battlefield Stele Cluster).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `ashlar`       : battle-scarred leaning sandstone victory steles & broken carved fragments
 * - `stone`        : grounded battlefield scree mound & weathered cobbles
 * - `plaster`      : yellow-green creeping battlefield lichen & moss crusts
 * - `brass`        : oxidized bronze hero-stele laurel plaque & snapped bronze spearhead
 * - `iron`         : half-buried rusted heater shield & iron vigil lantern housing
 * - `timber`       : splintered ashwood spear shaft wedged between fallen stone blocks
 * - `crystal`      : flickering amber traveler vigil flame (`emissive_rune`)
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_battlefield_stele_grove';

const VS = 0.028; // 0.028m per voxel (~2.69m x 2.30m x 2.69m)
const GRID_W = 96;
const GRID_H = 82;
const GRID_D = 96;
const CX = 48;
const CZ = 48;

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
  name: '古战残碑林',
  nameEn: 'Weatherworn Battlefield Stele Cluster',
  category: 'prop',
  subCategory: 'biome_ancient_ruin_landmark',
  polityId: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'plaster',
    'brass',
    'iron',
    'timber',
    'crystal',
  ]),
  landmarkSpawnMeta: Object.freeze({
    biomeAffinityTags: Object.freeze(['grassland_knoll', 'border_march', 'old_battlefield']),
    rarityTier: 'common',
    minSeedSpacingM: 170,
    shelterCapable: false,
    interactionHookTag: 'decipher_war_epitaph_relic',
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_battlefield_stele_epitaph',
    role: 'text',
    label: '拂去地衣辨认古战纪功残碑铭文',
    approachLocal: Object.freeze({ position: toLocal(48, 6, 76) }),
    contactLocal: Object.freeze({ position: toLocal(48, 36, 56) }),
    exitLocal: Object.freeze({ position: toLocal(48, 6, 82) }),
  }),
  Object.freeze({
    id: 'sock_battlefield_spear_relic',
    role: 'clue',
    label: '拾检碎石间半埋的折断青铜矛头',
    approachLocal: Object.freeze({ position: toLocal(68, 4, 72) }),
    contactLocal: Object.freeze({ position: toLocal(64, 12, 62) }),
    exitLocal: Object.freeze({ position: toLocal(72, 4, 78) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'random_biome_landmarks',
  variantId: 'p6b_battlefield_stele_grove',
  motif: 'stele_grove',
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'battlefield_stele_landmark',
  familyId: 'random_biome_landmarks',
  variantId: 'p6b_battlefield_stele_grove',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_battlefield_epitaph_text',
      kind: 'text',
      socket: 'sock_battlefield_stele_epitaph',
      at: toVec3(48, 36, 56),
    }),
    Object.freeze({
      id: 'port_battlefield_relic_clue',
      kind: 'clue',
      socket: 'sock_battlefield_spear_relic',
      at: toVec3(64, 12, 62),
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

function sculptLeaningStele(g, { x, z, yBase, height, halfW, halfD, leanX, leanZ, notchY, pal, isLod1 }) {
  for (let h = 0; h <= height; h += 1) {
    const t = h / Math.max(1, height);
    const sx = x + leanX * t;
    const sz = z + leanZ * t;
    const y = yBase + h;
    // Fractured jagged crown taper at top 18%
    const crownTrim = t > 0.82 ? Math.floor(((t - 0.82) / 0.18) * halfW * 0.65) : 0;
    const hw = Math.max(2, halfW - crownTrim);
    const hd = halfD;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        // Diagonal sword-gash chip on one edge
        if (Math.abs(h - notchY) <= 2 && dx >= hw - 2) continue;
        // Recessed carved epitaph bands on front face
        const isEpitaph = !isLod1 && dz === hd && Math.abs(dx) <= hw - 2 && h > 10 && h < height - 10 && (h % 5 === 0);
        const isLichen = (h < 14 || t > 0.72) && ((dx * 7 + h * 5 + dz * 3) & 7) === 0;
        const fn = isLichen
          ? pal.lichenGreen
          : (isEpitaph ? pal.sandDark : (Math.abs(dx) === hw || Math.abs(dz) === hd ? pal.sandLight : pal.sandMid));
        setV(g, sx + dx, y, sz + dz, fn, isLichen ? 'foliage' : 'ashlar');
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
    earthDark: paint('ashlar', 0x4a4236),
    turfOlive: paint('plaster', 0x5c6943),
    lichenGreen: paint('plaster', 0x7c8f4b),
    sandDark: paint('ashlar', 0x6b604e),
    sandMid: paint('ashlar', 0x91836c),
    sandLight: paint('ashlar', 0xb3a388),
    screeGrey: paint('ashlar', 0x6e706c),
    rustIron: paint('metal', 0x5c3c2e),
    darkIron: paint('metal', 0x303338),
    bronzeVerdigris: paint('metal', 0x58806d),
    bronzeAged: paint('metal', 0x9c7b3e),
    ashWood: paint('timber', 0x6b533b),
    vigilFlame: paint('plaster', 0xffbe52),
  };

  // 1. Grounded battlefield earth & turf knoll (y = 0..10, solidly seated at y = 0)
  for (let dz = -42; dz <= 42; dz += 1) {
    for (let dx = -42; dx <= 42; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 42) continue;
      const hillH = Math.max(1, Math.round(9.5 * (1 - (r / 42) * (r / 42)) + Math.sin(dx * 0.17) * Math.cos(dz * 0.19) * 1.4));
      for (let y = 0; y <= hillH; y += 1) {
        const isTop = y === hillH;
        const isCobble = isTop && ((dx * 11 + dz * 17) & 15) === 0;
        const fn = isCobble ? pal.screeGrey : (isTop ? pal.turfOlive : pal.earthDark);
        const mat = isCobble ? 'stone' : (isTop ? 'foliage' : 'soil');
        setV(g, CX + dx, y, CZ + dz, fn, mat);
      }
    }
  }

  // 2. Central tall hero victory stele + 6 leaning weathered companion steles
  const steles = [
    { x: CX, z: CZ - 2, yBase: 6, height: 68, halfW: 9, halfD: 4, leanX: 2.5, leanZ: -2.0, notchY: 42 },
    { x: CX - 22, z: CZ + 6, yBase: 4, height: 50, halfW: 7, halfD: 3, leanX: -7.0, leanZ: 4.5, notchY: 28 },
    { x: CX + 21, z: CZ - 8, yBase: 4, height: 56, halfW: 7, halfD: 3, leanX: 6.5, leanZ: -3.5, notchY: 34 },
    { x: CX - 16, z: CZ - 20, yBase: 4, height: 42, halfW: 6, halfD: 3, leanX: -4.5, leanZ: -5.5, notchY: 20 },
    { x: CX + 17, z: CZ + 18, yBase: 3, height: 38, halfW: 6, halfD: 3, leanX: 5.0, leanZ: 5.0, notchY: 18 },
    { x: CX - 29, z: CZ - 10, yBase: 2, height: 28, halfW: 5, halfD: 3, leanX: -6.0, leanZ: 1.5, notchY: 14 },
    { x: CX + 29, z: CZ + 5, yBase: 2, height: 24, halfW: 5, halfD: 3, leanX: 5.5, leanZ: 2.0, notchY: 11 },
  ];
  for (const st of steles) {
    sculptLeaningStele(g, { ...st, pal, isLod1 });
  }
  // Oxidized bronze laurel medallion riveted onto central hero stele front face
  fillBox(g, CX - 4, 52, CZ + 1, CX + 6, 61, CZ + 3, pal.bronzeVerdigris, 'metallic_forged');
  fillBox(g, CX - 2, 54, CZ + 2, CX + 4, 59, CZ + 4, pal.bronzeAged, 'metallic_forged');

  // 3. Fallen broken stele slab lying across front-west grass & offering stone
  fillBox(g, CX - 18, 5, CZ + 18, CX - 2, 11, CZ + 27, pal.sandMid, 'ashlar');
  fillBox(g, CX - 16, 11, CZ + 20, CX - 4, 12, CZ + 25, pal.lichenGreen, 'foliage');

  // 4. Embedded battlefield relics: half-buried rusted heater shield & snapped bronze spear
  for (let sy = 0; sy <= 14; sy += 1) {
    const sw = Math.round(5.5 - (sy < 6 ? (6 - sy) * 0.7 : 0));
    fillBox(g, CX - 6 - sw, 7 + sy, CZ + 6, CX - 6 + sw, 7 + sy, CZ + 8, pal.rustIron, 'metallic_forged');
  }
  fillBox(g, CX - 7, 13, CZ + 8, CX - 5, 19, CZ + 9, pal.bronzeAged, 'metallic_forged');

  // Snapped bronze spearhead & splintered ashwood shaft driven into scree at (+X, +Z)
  strand(g, [[CX + 12, 6, CZ + 16], [CX + 22, 24, CZ + 10]], pal.ashWood, 1.3, 'timber');
  strand(g, [[CX + 22, 24, CZ + 10], [CX + 26, 31, CZ + 8]], pal.bronzeVerdigris, 1.8, 'metallic_forged');

  // 5. Small traveler's iron vigil lantern resting on front offering stone (CX + 4, y = 9..18, CZ + 14)
  fillBox(g, CX + 1, 7, CZ + 11, CX + 9, 11, CZ + 19, pal.sandLight, 'ashlar');
  fillBox(g, CX + 3, 12, CZ + 13, CX + 7, 13, CZ + 17, pal.darkIron, 'metallic_forged');
  fillBox(g, CX + 4, 14, CZ + 14, CX + 6, 17, CZ + 16, pal.vigilFlame, 'emissive_rune');
  fillBox(g, CX + 3, 18, CZ + 13, CX + 7, 19, CZ + 17, pal.darkIron, 'metallic_forged');

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.86,
      metalness: 0.22,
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
