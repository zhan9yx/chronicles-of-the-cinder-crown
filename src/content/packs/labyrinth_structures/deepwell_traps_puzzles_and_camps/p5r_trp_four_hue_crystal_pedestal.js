/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_four_hue_crystal_pedestal.js
 * Session 5 Phase 5 - Wave P5F18 (Four Hue Crystal Resonance Pedestal).
 *
 * Implements the V3.2 Mastercraft dungeon puzzle relic
 * `c11_trp_four_hue_crystal_pedestal`
 * (`pack_c11_deepwell_traps_puzzles_and_camps`):
 * - Two-tier octagonal carved deepwell basalt puzzle dais grounded strictly
 *   flush at y = 0 across both LOD0 and LOD1 (`matte_organic`), inlaid with
 *   cruciform brass resonance channels (`metallic_forged`) and glowing
 *   color-matched rune conduits (`emissive_glow`).
 * - Four cruciform cast-bronze three-talon claw pedestals holding faceted
 *   crimson-amber, emerald-green, indigo-blue, and silver-white crystals
 *   (`translucent_crystal` outer facets + `emissive_glow` luminous cores).
 * - Central bronze-socketed hexagonal resonance prism obelisk gathering all
 *   four chromatic channels into a radiant central crystal heart.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_trp_four_hue_crystal_pedestal';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 72;
const GRID_H = 84;
const GRID_D = 72;
const CX = 36;
const CZ = 36;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '四色晶共鸣座',
  nameEn: 'Four Hue Crystal Resonance Pedestal',
  category: 'relic',
  subCategory: 'deepwell_crystal_puzzle_pedestal',
  voxelSizeMeters: VOXEL_SIZE,
  puzzle: Object.freeze({ role: 'four_hue_crystal_resonance', hues: Object.freeze(['crimson_amber', 'emerald', 'indigo', 'silver_white']) }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['crystal', 'pedestal', 'puzzle', 'resonance', 'bronze', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.34, 1.54, 1.34]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.34, 1.54, 1.34]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'attune_crystals',
      kind: 'interact',
      offset: Object.freeze([0, 1.05, 0.72]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

/**
 * 1. Builds the two-tier octagonal carved deepwell basalt puzzle dais grounded
 * strictly flush at gy = 0..10 with brass-rimmed cruciform rune conduits.
 */
function buildOctagonalPuzzleDais(g, pal) {
  // Lower broad octagonal stone slab (gy = 0..5)
  for (let y = 0; y <= 5; y++) {
    const rLim = y === 5 ? 31.5 : 32.5;
    for (let dx = -33; dx <= 33; dx++) {
      for (let dz = -33; dz <= 33; dz++) {
        const od = octDist(dx, dz);
        if (od > rLim) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
        const isEdgeTrim = od >= rLim - 1.5 && y === 5;
        if (isEdgeTrim && (Math.abs(dx) <= 4 || Math.abs(dz) <= 4)) {
          g.set(x, y, z, pal.bronzeMid, 'metallic_forged');
          continue;
        }
        let col = pal.basaltMid;
        if (y === 0) col = pal.basaltDark;
        else if (hash <= 3) col = pal.basaltDark;
        else if (hash >= 16) col = pal.basaltLight;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Upper octagonal puzzle deck (gy = 6..10) with inlaid cruciform bronze & glowing hue conduits
  for (let y = 6; y <= 10; y++) {
    const rLim = y === 10 ? 27.5 : 28.5;
    for (let dx = -29; dx <= 29; dx++) {
      for (let dz = -29; dz <= 29; dz++) {
        const od = octDist(dx, dz);
        if (od > rLim) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const onXTrack = Math.abs(dz) <= 2 && Math.abs(dx) <= 24;
        const onZTrack = Math.abs(dx) <= 2 && Math.abs(dz) <= 24;
        const onRingTrack = Math.abs(Math.hypot(dx, dz) - 13.5) <= 1.2;

        if (y === 10 && (onXTrack || onZTrack)) {
          const isCenterConduit = (Math.abs(dz) === 0 && Math.abs(dx) >= 7 && Math.abs(dx) <= 21) ||
            (Math.abs(dx) === 0 && Math.abs(dz) >= 7 && Math.abs(dz) <= 21);
          if (isCenterConduit) {
            // Color-matched glowing energy conduit leading from each cardinal crystal to the center
            let glowCol = pal.silverGlow;
            if (dx > 0 && Math.abs(dz) === 0) glowCol = pal.amberGlow;
            else if (dx < 0 && Math.abs(dz) === 0) glowCol = pal.emeraldGlow;
            else if (dz > 0 && Math.abs(dx) === 0) glowCol = pal.indigoGlow;
            g.set(x, y, z, glowCol, 'emissive_glow');
          } else {
            g.set(x, y, z, (x + z) % 2 === 0 ? pal.bronzeBright : pal.bronzeMid, 'metallic_forged');
          }
          continue;
        }

        if (y === 10 && onRingTrack) {
          g.set(x, y, z, pal.bronzeMid, 'metallic_forged');
          continue;
        }

        const hash = ((x * 19 + y * 29 + z * 13) >>> 0) % 17;
        const col = y === 10 ? pal.basaltLight : (hash <= 3 ? pal.basaltDark : pal.basaltMid);
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Builds one cast-bronze three-talon claw pedestal at a cardinal position,
 * cradling a faceted chromatic crystal (translucent outer shell + glowing core).
 */
function buildCardinalCrystalLantern(g, pal, px, pz, shellCol, glowCol, brightCol) {
  // Stepped octagonal cast-bronze pedestal column (gy = 11..32)
  for (let y = 11; y <= 32; y++) {
    let rad;
    if (y <= 14) rad = 5.4 - (y - 11) * 0.45;
    else if (y <= 26) rad = 3.6 + Math.sin(((y - 14) / 12) * Math.PI) * 0.45;
    else if (y <= 29) rad = 4.2 + (y - 26) * 0.55;
    else rad = 5.6;

    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const od = octDist(dx, dz);
        if (od > rad) continue;
        const x = px + dx;
        const z = pz + dz;
        if (!inBounds(x, y, z)) continue;
        const isRing = y === 14 || y === 26 || y === 31;
        const col = isRing ? pal.bronzeBright : ((dx + dz + y) % 3 === 0 ? pal.bronzeDark : pal.bronzeMid);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Four curved cast-bronze retaining talon claws gripping the crystal (gy = 32..48)
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + Math.PI / 4;
    for (let s = 0; s <= 16; s++) {
      const t = s / 16;
      const r = 5.2 + Math.sin(t * Math.PI * 0.85) * 1.6 - t * 2.2;
      const cx0 = Math.round(px + Math.cos(a) * r);
      const cz0 = Math.round(pz + Math.sin(a) * r);
      const cy0 = 32 + s;
      for (let dx = -1; dx <= 0; dx++) {
        for (let dz = -1; dz <= 0; dz++) {
          const x = cx0 + dx;
          const z = cz0 + dz;
          if (!inBounds(x, cy0, z)) continue;
          g.set(x, cy0, z, s >= 12 ? pal.bronzeBright : pal.bronzeMid, 'metallic_forged');
        }
      }
    }
  }

  // Faceted double-terminated chromatic prism crystal cradled inside the claws (gy = 33..56)
  for (let y = 33; y <= 56; y++) {
    const midY = 43.5;
    const distY = Math.abs(y - midY);
    const maxSpan = y >= midY ? 12.5 : 10.5;
    const frac = Math.max(0, 1 - distY / maxSpan);
    const outerR = Math.max(0.8, 4.4 * Math.pow(frac, 0.72));
    const coreR = Math.max(0, outerR - 1.45);

    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        // Sharp diamond/hexagonal prism cross-section
        const d = (Math.abs(dx) + Math.abs(dz)) * 0.78;
        if (d > outerR) continue;
        const x = px + dx;
        const z = pz + dz;
        if (!inBounds(x, y, z)) continue;

        if (d <= coreR && y >= 37 && y <= 51) {
          g.set(x, y, z, distY < 4.5 ? brightCol : glowCol, 'emissive_glow');
        } else {
          const isFacetHighlight = (dx === 0 || dz === 0) && y >= 43;
          g.set(x, y, z, isFacetHighlight ? brightCol : shellCol, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * 3. Builds the central cast-bronze resonance socket and towering hexagonal
 * prismatic crystal obelisk (gy = 11..75) where all four chromatic beams converge.
 */
function buildCentralResonancePrism(g, pal) {
  // Heavy stepped cast-bronze central resonance cradle (gy = 11..28)
  for (let y = 11; y <= 28; y++) {
    let rad;
    if (y <= 15) rad = 9.5 - (y - 11) * 0.5;
    else if (y <= 22) rad = 7.4;
    else rad = 7.8 + (y - 22) * 0.4;

    for (let dx = -11; dx <= 11; dx++) {
      for (let dz = -11; dz <= 11; dz++) {
        const od = octDist(dx, dz);
        if (od > rad) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Glowing central resonance rune apertures at cardinal faces (y = 17..21)
        const isRuneSlot = y >= 17 && y <= 21 && od >= rad - 1.2 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
        if (isRuneSlot) {
          g.set(x, y, z, pal.coreGoldGlow, 'emissive_glow');
        } else {
          const isTrim = y === 15 || y === 22 || y === 28;
          const col = isTrim ? pal.bronzeBright : ((dx + dz) % 3 === 0 ? pal.bronzeDark : pal.bronzeMid);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Four tall bronze buttress prongs embracing the central crystal obelisk (gy = 28..48)
  for (let p = 0; p < 4; p++) {
    const a = (p / 4) * Math.PI * 2 + Math.PI / 4;
    for (let s = 0; s <= 20; s++) {
      const t = s / 20;
      const r = 9.2 - t * 2.2;
      const px0 = Math.round(CX + Math.cos(a) * r);
      const pz0 = Math.round(CZ + Math.sin(a) * r);
      const py0 = 28 + s;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > 1) continue;
          if (!inBounds(px0 + dx, py0, pz0 + dz)) continue;
          g.set(px0 + dx, py0, pz0 + dz, s >= 15 ? pal.bronzeBright : pal.bronzeMid, 'metallic_forged');
        }
      }
    }
  }

  // Towering translucent prismatic resonance obelisk (gy = 26..75) with luminous prismatic heart
  for (let y = 26; y <= 75; y++) {
    let outerR;
    if (y <= 56) {
      outerR = 6.2 - ((y - 26) / 30) * 0.9;
    } else {
      // Sharp pyramid/obelisk apex tapering to a crisp point at y = 75
      const t = (y - 56) / 19;
      outerR = Math.max(0.7, 5.3 * (1 - t));
    }
    const coreR = Math.max(0, outerR - 1.9);

    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const od = octDist(dx, dz);
        if (od > outerR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (od <= coreR && y >= 32 && y <= 63) {
          // Radiant white-gold resonance heart inside the central obelisk
          const isBrightCore = y >= 40 && y <= 55 && od <= 2.2;
          g.set(x, y, z, isBrightCore ? pal.coreWhiteGlow : pal.coreGoldGlow, 'emissive_glow');
        } else {
          // Faceted crystal outer prism reflecting subtle four-hue tints toward each cardinal face
          let col = pal.prismClear;
          if (y >= 62) col = pal.prismBright;
          else if (dx > 2 && Math.abs(dz) <= 2) col = pal.amberShell;
          else if (dx < -2 && Math.abs(dz) <= 2) col = pal.emeraldShell;
          else if (dz > 2 && Math.abs(dx) <= 2) col = pal.indigoShell;
          else if (dz < -2 && Math.abs(dx) <= 2) col = pal.silverShell;
          g.set(x, y, z, col, 'translucent_crystal');
        }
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
  g.set = (x, y, z, col, mat) => _rawSet(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mat);

  const pal = {
    // Deepwell carved basalt puzzle dais
    basaltDark: paint('ashlar', 0x22262e),
    basaltMid: paint('ashlar', 0x343a46),
    basaltLight: paint('ashlar', 0x4b5362),
    // Ancient cast bronze pedestals, claws & floor tracks (metallic_forged)
    bronzeDark: paint('metal', 0x5c4422),
    bronzeMid: paint('metal', 0x8f6b34),
    bronzeBright: paint('metal', 0xc49a4e),
    // Four chromatic crystal outer shells (translucent_crystal)
    amberShell: paint('glaze', 0xd95628),
    emeraldShell: paint('glaze', 0x26a862),
    indigoShell: paint('glaze', 0x385cd4),
    silverShell: paint('glaze', 0xd6e6f2),
    prismClear: paint('glaze', 0xcde4f0),
    prismBright: paint('glaze', 0xeef8ff),
    // Four chromatic luminous cores & central resonance heart (emissive_glow)
    amberGlow: paint('glaze', 0xff6e24),
    amberBright: paint('glaze', 0xffb85c),
    emeraldGlow: paint('glaze', 0x2ef082),
    emeraldBright: paint('glaze', 0x9cffc4),
    indigoGlow: paint('glaze', 0x4e82ff),
    indigoBright: paint('glaze', 0xa6c4ff),
    silverGlow: paint('glaze', 0xd8f0ff),
    silverBright: paint('glaze', 0xf6fcff),
    coreGoldGlow: paint('glaze', 0xffdc78),
    coreWhiteGlow: paint('glaze', 0xfffef0),
  };

  // 1. Two-tier octagonal deepwell basalt puzzle dais grounded strictly at gy = 0..10
  buildOctagonalPuzzleDais(g, pal);

  // 2. Four cruciform cast-bronze claw lanterns with crimson-amber, emerald, indigo & silver-white crystals
  buildCardinalCrystalLantern(g, pal, CX + 21, CZ, pal.amberShell, pal.amberGlow, pal.amberBright);
  buildCardinalCrystalLantern(g, pal, CX - 21, CZ, pal.emeraldShell, pal.emeraldGlow, pal.emeraldBright);
  buildCardinalCrystalLantern(g, pal, CX, CZ + 21, pal.indigoShell, pal.indigoGlow, pal.indigoBright);
  buildCardinalCrystalLantern(g, pal, CX, CZ - 21, pal.silverShell, pal.silverGlow, pal.silverBright);

  // 3. Central bronze-socketed prismatic crystal obelisk
  buildCentralResonancePrism(g, pal);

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
  min: Object.freeze({ x: -0.680, y: 0, z: -0.680 }),
  max: Object.freeze({ x: 0.680, y: 1.540, z: 0.680 }),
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
  name: '四色晶共鸣座',
  nameEn: 'Four Hue Crystal Resonance Pedestal',
  lore: '十字分列四座青铜卡爪灯台，分别镶嵌赤珀、翠绿、靛蓝与银白棱晶，光束交汇中心棱柱即触发共鸣。',
  category: 'relic',
  domain: 'labyrinth_structures',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'crystal', 'pedestal', 'puzzle', 'resonance', 'deepwell']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'medium_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
