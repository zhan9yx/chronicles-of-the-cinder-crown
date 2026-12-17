/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_sisters_split_jade_pendant.js
 * Session 5 Phase 5 - Wave P5F22 (Sisters Split Celadon Jade Pendant).
 *
 * Implements the V3.2 Mastercraft story clue relic
 * `c11_sty_sisters_split_jade_pendant`
 * (`pack_c11_living_world_story_props_and_clues`):
 * - Softly pleated purple silk brocade drawstring pouch grounded strictly flush
 *   at y = 0 across both LOD0 and LOD1, embroidered with antique gold wave trim
 *   and sculpted purely in solid micro-voxels (`matte_organic`).
 * - Warm celadon-white half-moon split jade bi-pendant (`glazed_ceramic` with
 *   luminous `translucent_crystal` core veins and relief sea-cloud scroll),
 *   featuring cleanly carved inner crescent opening and suspension eyelet via
 *   `g.clear()`.
 * - Delicate inlaid silver-filigree hinge knuckles and wire clasp gripping the
 *   straight fracture edge, plus a top silver bail ring and tassel bell-cap
 *   (`metallic_forged`).
 * - Signature South Bay twin-sister crimson silk double-loop fisherman knot
 *   with a central sea-pearl bead and fanned fluted tassel strands.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_sisters_split_jade_pendant';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.004;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 60;
const CX = 32;
const CZ = 30;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '姐妹半块玉',
  nameEn: 'Sisters Split Celadon Jade Pendant',
  category: 'relic',
  subCategory: 'story_clue_jade_pendant',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'south_bay_twin_sisters_jade_token' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['jade', 'pendant', 'pouch', 'tassel', 'clue', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.23, 0.06, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.23, 0.06, 0.21]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'examine_split_jade',
      kind: 'inspect',
      offset: Object.freeze([0, 0.05, 0.13]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the pleated purple silk brocade drawstring pouch grounded strictly
 * flush at gy = 0..3 across both LOD0 and LOD1, with gold-thread embroidered
 * trim and a gathered drawstring neck toward the back edge.
 */
function buildPurpleSilkPouch(g, pal) {
  for (let dx = -25; dx <= 25; dx++) {
    for (let dz = -23; dz <= 22; dz++) {
      // Soft pillowed pouch silhouette narrowing gently into a gathered neck at -z
      const neckPinch = dz < -13 ? 1.0 - ((-13 - dz) / 14.0) * 0.42 : 1.0;
      const rx = 24.5 * neckPinch;
      const rz = 22.0;
      const d = Math.hypot(dx / rx, (dz + 0.5) / rz);
      if (d > 1.0) continue;

      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      // Gentle pillowed height profile with radial silk fold pleats
      const foldWave = Math.sin(dx * 0.42 + dz * 0.18) * 0.55 + Math.cos(dz * 0.35) * 0.35;
      const isCinchBand = dz >= -16 && dz <= -14 && Math.abs(dx) <= 17;
      const isBorderBand = d >= 0.84 && d <= 0.93 && dz > -14;

      let topY = 3;
      if (d < 0.82 && foldWave > 0.25) topY = 4;
      if (isCinchBand) topY = 4;
      if (d > 0.93) topY = 2;

      for (let y = 0; y <= topY; y++) {
        const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;
        let col = pal.silkMid;

        if (y === 0) {
          col = pal.silkShadow;
        } else if (isCinchBand && y >= topY - 1) {
          // Gold-plum twisted drawstring cord cinching the pouch neck
          col = ((dx + dz) & 1) === 0 ? pal.goldEmbroidery : pal.silkHighlight;
        } else if (isBorderBand && y === topY && hash <= 11) {
          // Subtle antique gold embroidered wave border along the pouch hem
          col = hash <= 7 ? pal.goldEmbroidery : pal.goldMuted;
        } else if (y === topY) {
          if (foldWave > 0.32) col = pal.silkHighlight;
          else if (foldWave < -0.25) col = pal.silkDeep;
          else col = hash <= 4 ? pal.silkDeep : pal.silkMid;
        } else {
          col = hash <= 6 ? pal.silkShadow : pal.silkDeep;
        }

        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Two short gold-tipped drawstring loops resting on the upper-left corner
  const cordPts = [
    [-16, -15], [-18, -16], [-20, -17], [-21, -15], [-20, -13], [-18, -14],
    [15, -15], [17, -16], [19, -17], [20, -15], [19, -13], [17, -14],
  ];
  for (const [cdx, cdz] of cordPts) {
    const x = CX + cdx;
    const z = CZ + cdz;
    for (let y = 2; y <= 3; y++) {
      if (!inBounds(x, y, z)) continue;
      g.set(x, y, z, y === 3 ? pal.goldEmbroidery : pal.goldMuted, 'matte_organic');
    }
  }
}

/**
 * 2. Builds the warm celadon-white half-moon split jade bi-pendant resting on
 * the left-center of the purple silk pouch, with cleanly carved inner half-ring
 * void and top suspension eyelet via `g.clear()`, luminous `translucent_crystal`
 * veins, and carved sea-cloud relief.
 */
function buildSplitCeladonJade(g, pal) {
  const jx = CX - 2;
  const jz = CZ + 1;
  const rOut = 16.4;
  const rIn = 5.4;

  // Center of the top suspension eyelet on the upper horn
  const eyeX = jx - 5;
  const eyeZ = jz - 12;

  for (let dx = -17; dx <= 1; dx++) {
    for (let dz = -17; dz <= 17; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > rOut) continue;

      const x = jx + dx;
      const z = jz + dz;

      // Cleanly carve inner half-bi opening so the purple silk shows through
      if (r < rIn) {
        for (let y = 5; y <= 10; y++) {
          if (inBounds(x, y, z)) g.clear(x, y, z);
        }
        continue;
      }

      // Cleanly carve top suspension eyelet hole
      const dEye = Math.hypot(x - eyeX, z - eyeZ);
      if (dEye < 1.55) {
        for (let y = 5; y <= 10; y++) {
          if (inBounds(x, y, z)) g.clear(x, y, z);
        }
        continue;
      }

      // Smoothly domed jade cross-section thicker along the middle annulus
      const midDist = Math.abs(r - (rOut + rIn) * 0.5) / ((rOut - rIn) * 0.5);
      const isEdgeBevel = midDist > 0.78 || dx >= 0;
      const topY = isEdgeBevel ? 8 : 9;

      // Subtle carved sea-wave / cloud scroll relief on the upper jade face
      const angle = Math.atan2(dz, dx);
      const scrollWave = Math.sin(angle * 6.0 + r * 0.45);
      const isRelief = !isEdgeBevel && scrollWave > 0.62 && dEye > 3.2;

      for (let y = 4; y <= topY + (isRelief ? 1 : 0); y++) {
        if (!inBounds(x, y, z)) continue;
        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;

        // Luminous celadon translucent veins & polished rim highlight
        const isVein =
          Math.abs(Math.sin(dx * 0.28 - dz * 0.22)) < 0.16 ||
          (y >= 9 && midDist < 0.25 && hash <= 5);

        if (isVein && y >= 7) {
          const col = y >= 9 ? pal.jadeCrystalBright : pal.jadeCrystalMid;
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y === 4) {
          g.set(x, y, z, pal.jadeDeepEdge, 'glazed_ceramic');
        } else if (isRelief && y === topY + 1) {
          g.set(x, y, z, pal.jadeWhite, 'glazed_ceramic');
        } else if (midDist > 0.72) {
          g.set(x, y, z, hash <= 6 ? pal.jadeCeladonMid : pal.jadePaleCeladon, 'glazed_ceramic');
        } else {
          const col = hash <= 3 ? pal.jadeWhite : (hash <= 12 ? pal.jadePaleCeladon : pal.jadeCeladonMid);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * 3. Builds the inlaid silver-filigree hinge knuckles, wire clasp brackets along
 * the straight split fracture edge of the half-moon jade, and the top silver
 * bail ring threaded through the suspension eyelet (`metallic_forged`).
 */
function buildSilverFiligreeHinge(g, pal) {
  const jx = CX - 2;
  const jz = CZ + 1;

  // Two split fracture segments along the straight vertical break (dx = 1..3):
  // Upper arm: dz in [-15..-6], Lower arm: dz in [+6..+15]
  const fractureSegments = [
    { zMin: -15, zMax: -6, knuckles: [-13, -10, -7] },
    { zMin: 6, zMax: 15, knuckles: [7, 10, 13] },
  ];

  for (const seg of fractureSegments) {
    // Silver inlay collar hugging the split edge (dx = 0..2)
    for (let dz = seg.zMin; dz <= seg.zMax; dz++) {
      const z = jz + dz;
      for (let dx = 0; dx <= 2; dx++) {
        const x = jx + dx;
        for (let y = 5; y <= 9; y++) {
          if (!inBounds(x, y, z)) continue;
          if (dx === 0 && y !== 9 && y !== 5) continue;
          const col = y >= 8 ? pal.silverBright : (y === 5 ? pal.silverDark : pal.silverMid);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }

    // Protruding cylindrical silver hinge barrels & pin along dx = 3..4
    for (const kz of seg.knuckles) {
      for (let oz = -1; oz <= 1; oz++) {
        const z = jz + kz + oz;
        for (let dx = 2; dx <= 4; dx++) {
          const x = jx + dx;
          for (let y = 5; y <= 9; y++) {
            if (dx === 4 && (y === 5 || y === 9)) continue;
            if (!inBounds(x, y, z)) continue;
            const col = y >= 8 ? pal.silverBright : (dx === 4 ? pal.silverMid : pal.silverDark);
            g.set(x, y, z, col, 'metallic_forged');
          }
        }
      }
    }

    // Delicate silver filigree claw curls wrapping onto the jade face (dx = -3..-1)
    for (const kz of [seg.knuckles[0], seg.knuckles[2]]) {
      for (let dx = -3; dx <= -1; dx++) {
        const x = jx + dx;
        const z = jz + kz + (dx === -3 ? (kz < 0 ? 1 : -1) : 0);
        if (!inBounds(x, 9, z)) continue;
        g.set(x, 9, z, pal.silverBright, 'metallic_forged');
        if (inBounds(x, 10, z) && dx === -2) {
          g.set(x, 10, z, pal.silverBright, 'metallic_forged');
        }
      }
    }
  }

  // Silver suspension bail ring threading the top eyelet (eyeX = jx - 5, eyeZ = jz - 12)
  const bailPts = [
    [-5, -13, 8], [-5, -14, 8], [-4, -15, 7], [-3, -16, 7],
    [-2, -16, 7], [-1, -15, 7], [0, -14, 7],
  ];
  for (const [bdx, bdz, by] of bailPts) {
    const x = jx + bdx;
    const z = jz + bdz;
    for (let dy = -1; dy <= 1; dy++) {
      if (!inBounds(x, by + dy, z)) continue;
      g.set(x, by + dy, z, dy >= 0 ? pal.silverBright : pal.silverDark, 'metallic_forged');
    }
  }
}

/**
 * 4. Builds the South Bay twin-sister crimson silk cord, interlocking double-loop
 * fisherman knot with a translucent sea-pearl center bead, silver filigree bell
 * cap, and lush fanned crimson silk tassel purely in solid micro-voxels.
 */
function buildCrimsonFishermanTassel(g, pal) {
  const jx = CX - 2;
  const jz = CZ + 1;

  // Helper to stamp a rounded braided crimson silk cord segment
  const stampCord = (cx, cy, cz, r = 1.15) => {
    const lim = Math.ceil(r);
    for (let dx = -lim; dx <= lim; dx++) {
      for (let dy = -lim; dy <= lim; dy++) {
        for (let dz = -lim; dz <= lim; dz++) {
          if (Math.hypot(dx, dy, dz) > r) continue;
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          if (!inBounds(x, y, z)) continue;
          const braid = ((x + y + z) & 1) === 0;
          const col = dy > 0
            ? (braid ? pal.crimsonBright : pal.vermilionHighlight)
            : (dy < 0 ? pal.crimsonDark : pal.crimsonMid);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  };

  // A. Upper crimson cord curving from the silver bail over to the twin-sister knot
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = (jx - 2) * (1 - t) + (CX + 13) * t + Math.sin(t * Math.PI) * 3.5;
    const pz = (jz - 15) * (1 - t) + (CZ - 5) * t - Math.sin(t * Math.PI) * 3.0;
    const py = 5.5 + Math.sin(t * Math.PI) * 1.4;
    stampCord(px, py, pz, 1.15);
  }

  // B. Signature South Bay twin-sister double-loop fisherman knot at (CX + 13, CZ - 1)
  const kx = CX + 13;
  const kz = CZ - 1;
  const loopCenters = [
    { ox: -3.2, oz: -2.0 },
    { ox: 3.2, oz: -2.0 },
    { ox: -3.2, oz: 2.4 },
    { ox: 3.2, oz: 2.4 },
  ];
  for (const lc of loopCenters) {
    for (let a = 0; a < 24; a++) {
      const th = (a / 24) * Math.PI * 2;
      const lx = kx + lc.ox + Math.cos(th) * 2.6;
      const lz = kz + lc.oz + Math.sin(th) * 2.2;
      const ly = 5.2 + Math.sin(th * 2) * 0.6;
      stampCord(lx, ly, lz, 1.05);
    }
  }

  // Central woven knot core & gold-thread binding collar
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot(dx, dz) > 2.4) continue;
      for (let y = 4; y <= 7; y++) {
        const x = kx + dx;
        const z = kz + dz;
        if (!inBounds(x, y, z)) continue;
        const isGold = y === 7 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
        g.set(x, y, z, isGold ? pal.goldEmbroidery : pal.crimsonMid, 'matte_organic');
      }
    }
  }

  // Luminous translucent South Bay sea-pearl bead nestled at the heart of the knot
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = 0; dy <= 2; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.hypot(dx, dy - 1, dz) > 1.55) continue;
        const x = kx + dx;
        const y = 7 + dy;
        const z = kz + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, dy >= 1 ? pal.pearlBright : pal.pearlWarm, 'translucent_crystal');
      }
    }
  }

  // C. Filigree silver bell-cap below the knot (z = kz + 4..kz + 7)
  for (let dz = 4; dz <= 7; dz++) {
    const rCap = 1.6 + (dz - 4) * 0.45;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if (Math.hypot(dx, dy) > rCap) continue;
        const x = kx + dx;
        const y = 5 + dy;
        const z = kz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = dy >= 1 ? pal.silverBright : (dy <= -1 ? pal.silverDark : pal.silverMid);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // D. Lush fanned crimson silk tassel strands (solid micro-voxel sculpted flutes)
  const strandCount = 9;
  for (let s = 0; s < strandCount; s++) {
    const u = (s / (strandCount - 1)) * 2 - 1; // -1..+1
    const strandLen = 13 - Math.abs(u) * 2.2;
    for (let step = 0; step <= 18; step++) {
      const t = step / 18;
      const sx = kx + u * (1.5 + t * 5.2) + Math.sin(t * 2.5 + s) * 0.45;
      const sz = kz + 7.5 + t * strandLen;
      const sy = 5.2 - t * 1.4 + Math.cos(u * 1.6) * 0.7;
      const ix = Math.round(sx);
      const iy = Math.round(sy);
      const iz = Math.round(sz);
      for (let dy = -1; dy <= 1; dy++) {
        if (!inBounds(ix, iy + dy, iz)) continue;
        const hash = ((ix * 13 + iz * 17 + s * 7) >>> 0) % 7;
        let col = pal.crimsonMid;
        if (dy > 0) col = hash <= 2 ? pal.vermilionHighlight : pal.crimsonBright;
        else if (dy < 0) col = pal.crimsonDark;
        else if (t > 0.82 && hash <= 2) col = pal.goldMuted;
        g.set(ix, iy + dy, iz, col, 'matte_organic');
      }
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
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) => _rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Purple silk brocade pouch & antique gold embroidery (matte_organic)
    silkShadow: paint('silk', 0x2a1438),
    silkDeep: paint('silk', 0x45205c),
    silkMid: paint('silk', 0x623180),
    silkHighlight: paint('silk', 0x8a52a8),
    goldEmbroidery: paint('metal', 0xdcb45c),
    goldMuted: paint('metal', 0x9e7a34),
    // Celadon-white half-moon jade pendant (glazed_ceramic + translucent_crystal)
    jadeDeepEdge: paint('glaze', 0x7ca692),
    jadeCeladonMid: paint('glaze', 0xa6ccb8),
    jadePaleCeladon: paint('glaze', 0xcce6d8),
    jadeWhite: paint('glaze', 0xe8f4ec),
    jadeCrystalMid: paint('glaze', 0xb8e0cc),
    jadeCrystalBright: paint('glaze', 0xeafbf2),
    // Inlaid silver-filigree hinge, bail ring & tassel cap (metallic_forged)
    silverDark: paint('metal', 0x6c7582),
    silverMid: paint('metal', 0xaab4c2),
    silverBright: paint('metal', 0xe4ecf4),
    // South Bay twin-sister crimson silk knot & tassel (matte_organic)
    crimsonDark: paint('silk', 0x66121a),
    crimsonMid: paint('silk', 0x9e1b26),
    crimsonBright: paint('silk', 0xc92a34),
    vermilionHighlight: paint('silk', 0xe24b42),
    // Sea-pearl accent bead (translucent_crystal)
    pearlWarm: paint('glaze', 0xdcd2c4),
    pearlBright: paint('glaze', 0xf6f0e6),
  };

  // 1. Pleated purple silk brocade pouch grounded flush at gy = 0..3
  buildPurpleSilkPouch(g, pal);

  // 2. Warm celadon-white split half-moon jade bi-pendant with relief scroll
  buildSplitCeladonJade(g, pal);

  // 3. Inlaid silver-filigree hinge knuckles, wire claws & top bail ring
  buildSilverFiligreeHinge(g, pal);

  // 4. South Bay twin-sister crimson fisherman knot, sea-pearl & fanned tassel
  buildCrimsonFishermanTassel(g, pal);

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
  min: Object.freeze({ x: -0.115, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.115, y: 0.044, z: 0.105 }),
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
  name: '姐妹半块玉',
  nameEn: 'Sisters Split Celadon Jade Pendant',
  lore: '紫绸小袋衬着温润青白半月玉佩，断口镶有银丝合页，红穗系结手法独属南湾渔家双生姐妹。',
  category: 'relic',
  domain: 'quests_factions',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'jade', 'pendant', 'pouch', 'tassel', 'story_prop']),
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
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze([
      'matte_organic',
      'glazed_ceramic',
      'translucent_crystal',
      'metallic_forged',
    ]),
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
