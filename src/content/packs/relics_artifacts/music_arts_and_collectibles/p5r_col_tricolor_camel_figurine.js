/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_tricolor_camel_figurine.js
 * Session 5 Phase 5 - Wave P5F28 (Tang Tricolor Glazed Caravan Camel Figurine).
 *
 * Implements the V3.2 Mastercraft collectible relic
 * `c11_col_tricolor_camel_figurine`
 * (`pack_c11_music_arts_and_collectibles`):
 * - Beveled unglazed buff-terracotta plinth grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_voxel`), dappled with authentic Sancai
 *   glaze drips around the four hooves.
 * - Proud striding Bactrian camel figurine sculpted in pure solid micro-voxels
 *   with four separated articulated legs, twin humps, sweeping S-curved neck
 *   with shaggy throat ruff, and lifted roaring head (`g.clear()` mouth cleft),
 *   dressed in flowing Tang-sancai amber-yellow, emerald-green, and ivory-white
 *   dripping lead glaze (`glazed_ceramic`).
 * - Laden between the twin humps with a scalloped Sancai saddle blanket, lashed
 *   brocade silk cargo rolls (`matte_voxel`), a gilt-bronze Sogdian ewer with a
 *   pierced handle loop (`g.clear()`), gilt saddle medallions, and a hanging
 *   brass caravan chest bell (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_tricolor_camel_figurine';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 52;
const GRID_H = 60;
const GRID_D = 30;
const CX = 26;
const CZ = 15;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '三彩驮队俑',
  nameEn: 'Tang Tricolor Glazed Caravan Camel Figurine',
  category: 'relic',
  subCategory: 'collectible_sancai_camel',
  voxelSizeMeters: VOXEL_SIZE,
  collectible: Object.freeze({
    era: 'silk_road_ceramic',
    glaze: 'tricolor_amber_emerald_ivory',
    cargo: 'sogdian_ewer_and_silk_bolts',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['camel', 'ceramic', 'sancai', 'figurine', 'collectible', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.45, 0.2]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.45, 0.2]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_sancai_camel',
      kind: 'inspect',
      offset: Object.freeze([0, 0.24, 0.18]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Computes a deterministic flowing Tang-sancai tricolor glaze color (amber
 * yellow, emerald green, and ivory white) with vertical gravity drip streaks.
 */
function sampleSancaiGlaze(pal, x, y, z, greenBias = 0) {
  const drip =
    Math.sin(x * 0.44 + z * 0.52) * 0.65 +
    Math.cos(x * 0.27 - z * 0.39) * 0.45 +
    Math.sin(y * 0.08 + x * 0.15) * 0.22 +
    greenBias;
  const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;

  if (drip > 0.46) {
    return hash <= 6 ? pal.sancaiEmerald : pal.sancaiJade;
  }
  if (drip < -0.34) {
    return hash <= 7 ? pal.sancaiIvory : pal.sancaiCream;
  }
  return hash <= 6 ? pal.sancaiOchre : (hash >= 15 ? pal.sancaiIvory : pal.sancaiAmber);
}

/**
 * Helper to stamp a smooth solid ellipsoid of voxels.
 */
function stampEllipsoid(g, cx, cy, cz, rx, ry, rz, painter) {
  const lx = Math.ceil(rx);
  const ly = Math.ceil(ry);
  const lz = Math.ceil(rz);
  for (let dx = -lx; dx <= lx; dx++) {
    for (let dy = -ly; dy <= ly; dy++) {
      for (let dz = -lz; dz <= lz; dz++) {
        const d = Math.hypot(dx / rx, dy / ry, dz / rz);
        if (d > 1.0) continue;
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);
        if (!inBounds(x, y, z)) continue;
        painter(x, y, z, d, dx, dy, dz);
      }
    }
  }
}

/**
 * 1. Builds the beveled unglazed buff-terracotta earthenware plinth grounded
 * strictly flush at gy = 0..3 across both LOD0 and LOD1 (`matte_voxel`), with
 * faint Sancai glaze splashes near the hooves.
 */
function buildTerracottaPlinth(g, pal) {
  for (let dx = -16; dx <= 17; dx++) {
    for (let dz = -8; dz <= 8; dz++) {
      if (Math.abs(dx - 0.5) + Math.abs(dz) > 22.5) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      const isEdge = dx <= -15 || dx >= 16 || Math.abs(dz) >= 7;
      const topY = isEdge ? 2 : 3;
      for (let y = 0; y <= topY; y++) {
        const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;
        // Subtle Sancai glaze droplets that ran down onto the plinth top
        const isGlazeDrop = y === 3 && ((x === CX + 9 && z === CZ + 4) || (x === CX - 10 && z === CZ - 3));
        if (isGlazeDrop) {
          g.set(x, y, z, pal.sancaiAmber, 'glazed_ceramic');
          continue;
        }
        let col = pal.terracottaMid;
        if (y === 0) col = pal.terracottaDark;
        else if (isEdge) col = pal.terracottaLight;
        else col = hash <= 4 ? pal.terracottaDark : (hash >= 14 ? pal.terracottaLight : pal.terracottaMid);
        g.set(x, y, z, col, 'clay_terracotta');
      }
    }
  }
}

/**
 * 2. Builds the striding Tang Sancai Bactrian camel body: four articulated
 * separated legs with unglazed hooves, barrel torso, short tail, twin humps,
 * sweeping S-curved neck with throat ruff, and lifted roaring head (`g.clear()`
 * mouth cleft).
 */
function buildSancaiCamelBody(g, pal) {
  // A. Four articulated legs rising from plinth gy = 4..23
  const legs = [
    { xBot: CX + 9, zBot: CZ - 4, xTop: CX + 8, zTop: CZ - 4, stride: 1.0 },
    { xBot: CX + 11, zBot: CZ + 4, xTop: CX + 9, zTop: CZ + 4, stride: 0.4 },
    { xBot: CX - 10, zBot: CZ - 4, xTop: CX - 9, zTop: CZ - 4, stride: -0.6 },
    { xBot: CX - 8, zBot: CZ + 4, xTop: CX - 8, zTop: CZ + 4, stride: -0.2 },
  ];

  for (const leg of legs) {
    for (let y = 4; y <= 23; y++) {
      const t = (y - 4) / 19.0;
      const kneeBend = Math.sin(t * Math.PI) * leg.stride * 1.4;
      const lx = leg.xBot * (1 - t) + leg.xTop * t + kneeBend;
      const lz = leg.zBot * (1 - t) + leg.zTop * t;
      // Flared hoof at y = 4..5, knobby knee at y = 12..13, muscular thigh at y >= 18
      let rad = 1.65;
      if (y <= 5) rad = 2.3;
      else if (y === 12 || y === 13) rad = 2.05;
      else if (y >= 17) rad = 1.85 + (y - 17) * 0.34;

      const lim = Math.ceil(rad);
      for (let ox = -lim; ox <= lim; ox++) {
        for (let oz = -lim; oz <= lim; oz++) {
          if (Math.hypot(ox, oz) > rad) continue;
          const x = Math.round(lx + ox);
          const z = Math.round(lz + oz);
          if (!inBounds(x, y, z)) continue;
          if (y <= 5) {
            // Unglazed terracotta camel hoof pad
            g.set(x, y, z, y === 4 ? pal.terracottaDark : pal.terracottaMid, 'clay_terracotta');
          } else {
            // Ivory-cream fading upward into amber-green Sancai glaze
            const col = y <= 14
              ? (y % 3 === 0 ? pal.sancaiAmber : pal.sancaiCream)
              : sampleSancaiGlaze(pal, x, y, z, -0.1);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
        }
      }
    }
  }

  // B. Barrel torso (CX - 12..CX + 11, y = 20..32)
  stampEllipsoid(g, CX - 0.5, 26.0, CZ, 12.6, 6.2, 6.0, (x, y, z) => {
    const col = sampleSancaiGlaze(pal, x, y, z, 0.0);
    g.set(x, y, z, col, 'glazed_ceramic');
  });

  // Short tufted tail hanging down the rump (dx = -13..-14, y = 20..26)
  for (let y = 20; y <= 26; y++) {
    const x = CX - 13 - (y <= 22 ? 1 : 0);
    for (let dz = -1; dz <= 1; dz++) {
      if (y > 22 && dz !== 0) continue;
      if (!inBounds(x, y, CZ + dz)) continue;
      g.set(x, y, CZ + dz, y <= 22 ? pal.sancaiOchre : pal.sancaiAmber, 'glazed_ceramic');
    }
  }

  // C. Twin Bactrian Humps peaking proudly above the saddle
  stampEllipsoid(g, CX + 4.5, 34.5, CZ, 4.4, 5.2, 3.6, (x, y, z) => {
    g.set(x, y, z, sampleSancaiGlaze(pal, x, y, z, -0.15), 'glazed_ceramic');
  });
  stampEllipsoid(g, CX - 6.5, 34.0, CZ, 4.4, 4.8, 3.5, (x, y, z) => {
    g.set(x, y, z, sampleSancaiGlaze(pal, x, y, z, -0.15), 'glazed_ceramic');
  });

  // D. Sweeping S-curved neck from chest (CX + 10, 26) dipping forward then soaring to (CX + 17, 48)
  const neckSteps = 34;
  for (let i = 0; i <= neckSteps; i++) {
    const t = i / neckSteps;
    const nx = CX + 10.0 + Math.sin(t * Math.PI * 0.85) * 6.8 + t * 5.2;
    const ny = 25.0 + t * 24.5 - Math.sin(t * Math.PI) * 5.2;
    const rNeck = 3.8 * (1 - t * 0.36);
    stampEllipsoid(g, nx, ny, CZ, rNeck, rNeck * 0.95, rNeck * 0.85, (x, y, z) => {
      g.set(x, y, z, sampleSancaiGlaze(pal, x, y, z, -0.22), 'glazed_ceramic');
    });
  }

  // Sculpted shaggy throat ruff hanging beneath the lower neck curve
  stampEllipsoid(g, CX + 16.5, 24.5, CZ, 2.8, 3.4, 2.4, (x, y, z) => {
    const col = ((x + y) & 1) === 0 ? pal.sancaiIvory : pal.sancaiAmber;
    g.set(x, y, z, col, 'glazed_ceramic');
  });

  // E. Lifted roaring camel head facing +x (CX + 15..CX + 23, y = 47..54)
  stampEllipsoid(g, CX + 17.5, 50.5, CZ, 4.6, 3.3, 2.9, (x, y, z) => {
    g.set(x, y, z, sampleSancaiGlaze(pal, x, y, z, -0.35), 'glazed_ceramic');
  });
  // Extended muzzle snout toward +x
  stampEllipsoid(g, CX + 21.5, 49.5, CZ, 2.8, 2.1, 1.9, (x, y, z) => {
    g.set(x, y, z, y >= 50 ? pal.sancaiCream : pal.sancaiAmber, 'glazed_ceramic');
  });

  // Open roaring mouth cleft cleanly carved via g.clear()
  for (let dx = 21; dx <= 24; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      if (inBounds(CX + dx, 49, CZ + dz)) g.clear(CX + dx, 49, CZ + dz);
    }
  }

  // Dark glazed eyes & twin upright camel ears
  for (const side of [-1, 1]) {
    if (inBounds(CX + 19, 52, CZ + side * 2)) {
      g.set(CX + 19, 52, CZ + side * 2, pal.eyeInk, 'glazed_ceramic');
    }
    for (let ey = 53; ey <= 55; ey++) {
      if (inBounds(CX + 15, ey, CZ + side * 2)) {
        g.set(CX + 15, ey, CZ + side * 2, pal.sancaiOchre, 'glazed_ceramic');
      }
    }
  }

  // Hanging gilt-brass caravan bell beneath the chest throat (`metallic_forged`)
  for (let dy = 0; dy <= 2; dy++) {
    const r = dy === 0 ? 1.5 : 1.0;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const x = CX + 15 + dx;
        const y = 20 + dy;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, dy === 2 ? pal.giltBright : pal.giltMid, 'metallic_forged');
      }
    }
  }
}

/**
 * 3. Builds the scalloped emerald-and-amber Tang Sancai saddle blanket,
 * crossed timber pack frame, lashed silk brocade cargo bundles (`matte_voxel`),
 * gilt-bronze Sogdian phoenix-head ewer (`胡瓶`, pierced handle via `g.clear()`),
 * and gilt saddle medallions (`metallic_forged`).
 */
function buildCaravanPacksAndEwer(g, pal) {
  // A. Scalloped Sancai saddle blanket draped over both flanks (dx = -10..+8, y = 22..32)
  for (let dx = -10; dx <= 8; dx++) {
    const scallop = Math.round(Math.sin((dx + 10) * 0.95) * 1.1);
    const yBot = 22 + scallop;
    for (let y = yBot; y <= 32; y++) {
      for (const side of [-1, 1]) {
        const z = CZ + side * (y >= 29 ? 6 : 7);
        const x = CX + dx;
        if (!inBounds(x, y, z)) continue;
        const isHem = y <= yBot + 1;
        const col = isHem
          ? pal.sancaiEmerald
          : sampleSancaiGlaze(pal, x, y, z, 0.35);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // B. Lashed Silk Brocade Cargo Rolls cradled between the twin humps (dz = -9..-5 & +5..+9)
  for (const side of [-1, 1]) {
    const bz = CZ + side * 7;
    for (let dx = -5; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let oz = -2; oz <= 2; oz++) {
          const r = Math.hypot(dy, oz);
          if (r > 2.8) continue;
          const x = CX + dx;
          const y = 32 + dy;
          const z = bz + oz;
          if (!inBounds(x, y, z)) continue;

          // Crossed gilt/hemp lashing straps at dx = -3 and dx = +1
          const isStrap = (dx === -3 || dx === 1) && r >= 2.0;
          if (isStrap) {
            g.set(x, y, z, pal.giltMid, 'metallic_forged');
          } else {
            // Brocade silk bolt stripes (madder crimson, indigo, saffron)
            const stripe = ((dx + 6) % 3);
            let col = pal.silkCrimson;
            if (stripe === 1) col = pal.silkSaffron;
            else if (stripe === 2) col = pal.silkIndigo;
            g.set(x, y, z, col, 'cloth_linen');
          }
        }
      }
    }
  }

  // Top saddle pack bundle nestled snugly in the valley between the two humps
  stampEllipsoid(g, CX - 1, 34.5, CZ, 3.8, 3.0, 4.6, (x, y, z) => {
    const isBand = x === CX - 1;
    if (isBand) {
      g.set(x, y, z, pal.giltBright, 'metallic_forged');
    } else {
      g.set(x, y, z, ((x + z) & 1) === 0 ? pal.silkCrimson : pal.silkSaffron, 'cloth_linen');
    }
  });

  // C. Gilt-Bronze Sogdian Ewer (`胡瓶`) slung on the right flank (+z side, z = CZ + 8..+10)
  const ex = CX - 1;
  const ez = CZ + 9;
  // Pear-shaped ewer belly (y = 24..30)
  stampEllipsoid(g, ex, 27.0, ez, 2.7, 3.2, 2.2, (x, y, z) => {
    const col = y >= 28 ? pal.giltBright : (y <= 25 ? pal.giltDark : pal.giltMid);
    g.set(x, y, z, col, 'metallic_forged');
  });
  // Slender ewer neck, flared phoenix-head lip & foot (y = 23, 31..35)
  for (let y = 30; y <= 35; y++) {
    const r = y >= 34 ? 1.5 : 1.0;
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        if (Math.hypot(ox, oz) > r) continue;
        const x = ex + ox;
        const z = ez + oz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y >= 33 ? pal.giltBright : pal.giltMid, 'metallic_forged');
      }
    }
  }
  // Arched ewer handle on -x side of ewer with clean g.clear() handle eye
  for (let y = 27; y <= 34; y++) {
    const hx = ex - (y >= 29 && y <= 32 ? 4 : 3);
    if (inBounds(hx, y, ez)) g.set(hx, y, ez, pal.giltBright, 'metallic_forged');
  }
  for (let y = 29; y <= 32; y++) {
    if (inBounds(ex - 2, y, ez)) g.clear(ex - 2, y, ez);
  }

  // D. Ornate gilt-bronze caravan medallion boss on the left flank (-z side, z = CZ - 8)
  const mz = CZ - 8;
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = -2; oy <= 2; oy++) {
      const r = Math.hypot(ox, oy);
      if (r > 2.4) continue;
      const x = CX - 1 + ox;
      const y = 27 + oy;
      if (!inBounds(x, y, mz)) continue;
      g.set(x, y, mz, r < 1.1 ? pal.giltBright : pal.giltDark, 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) =>
    rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Unglazed buff-terracotta plinth & hooves (matte_voxel)
    terracottaDark: paint('plaster', 0xa68364),
    terracottaMid: paint('plaster', 0xc9a684),
    terracottaLight: paint('plaster', 0xe2c7a8),
    // Silk Road brocade cargo rolls (matte_voxel)
    silkCrimson: paint('silk', 0x9c2824),
    silkSaffron: paint('silk', 0xd69628),
    silkIndigo: paint('silk', 0x26446e),
    // Tang Sancai dripping tricolor glaze: amber-yellow, emerald-green, ivory-white (glazed_ceramic)
    sancaiOchre: paint('glaze', 0xb86614),
    sancaiAmber: paint('glaze', 0xe69e28),
    sancaiEmerald: paint('glaze', 0x1c7a48),
    sancaiJade: paint('glaze', 0x3ea868),
    sancaiCream: paint('glaze', 0xede2c8),
    sancaiIvory: paint('glaze', 0xfaf5e8),
    eyeInk: paint('glaze', 0x1e1814),
    // Gilt-bronze Sogdian ewer, caravan bell & saddle medallions (metallic_forged)
    giltDark: paint('metal', 0x7c581c),
    giltMid: paint('metal', 0xc49432),
    giltBright: paint('metal', 0xf2cf6c),
  };

  // 1. Beveled unglazed terracotta plinth grounded strictly flush at gy = 0..3
  buildTerracottaPlinth(g, pal);

  // 2. Striding Tang Sancai Bactrian camel with twin humps & roaring head
  buildSancaiCamelBody(g, pal);

  // 3. Scalloped Sancai saddle blanket, silk cargo rolls & gilt Sogdian ewer
  buildCaravanPacksAndEwer(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.17, y: 0, z: -0.1 }),
  max: Object.freeze({ x: 0.2, y: 0.45, z: 0.1 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '三彩驮队俑',
  nameEn: 'Tang Tricolor Glazed Caravan Camel Figurine',
  lore: '黄绿白三彩流釉陶骆驼摆件，双峰间满载胡瓶丝绸包裹。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'camel', 'ceramic', 'sancai', 'figurine', 'collectible']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'clay_terracotta', 'metallic_forged', 'cloth_linen']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
