/**
 * @file src/content/packs/relics_artifacts/p5r_ss_crimson_chimera_dragoncrystal.js
 * Session 5 Phase 5 - Wave P5F32 (Crimson Chimera Dragoncrystal Core).
 *
 * Implements the V3.2 Mastercraft SS-rank relic
 * `c2_relic_ss_crimson_chimera_dragoncrystal`
 * (`pack_c2_relics_artifacts_curios`):
 * - Heavy three-tier stepped molded octagonal obsidian stone pedestal grounded
 *   strictly flush at y = 0 across both LOD0 and LOD1 (`stone_obsidian`), carved
 *   with recessed flame-ward rune grooves (`g.clear()` inlaid with `emissive_glow`),
 *   topped by a gold-threaded crimson velvet pad and fronted with an engraved
 *   SS-rank brass nameplate (`metallic_forged`).
 * - Soaring three-peak stepped crimson-gold dragoncrystal cluster sculpted in
 *   pure solid micro-voxels (`translucent_crystal`) with sharp faceted terraces
 *   and surging magma-gold inner mana veins (`emissive_glow`).
 * - Four curved black-iron dragon-claw talon prongs and openwork containment
 *   collars (`metallic_forged`, vents carved via `g.clear()`) clasping the
 *   crystal spires.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_ss_crimson_chimera_dragoncrystal';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.01;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 66;
const GRID_D = 50;
const CX = 28;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '炎冠奇美拉绯金龙晶核心',
  nameEn: 'Crimson Chimera Dragoncrystal Core',
  category: 'relic',
  subCategory: 'ss_rank_dragoncrystal_core',
  voxelSizeMeters: VOXEL_SIZE,
  artifact: Object.freeze({
    rank: 'SS',
    origin: 'flamecrown_chimera',
    containment: 'black_iron_dragonclaw_clasp',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['crystal', 'dragoncrystal', 'chimera', 'ss_rank', 'obsidian', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.62, 0.42]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.62, 0.42]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_dragoncrystal_core',
      kind: 'inspect',
      offset: Object.freeze([0, 0.32, 0.3]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the heavy three-tier stepped molded octagonal obsidian stone base
 * grounded strictly flush at gy = 0..8 across both LOD0 and LOD1 (`stone_obsidian`),
 * recessed flame-ward rune grooves (`g.clear()` + `emissive_glow`), front
 * engraved SS-rank brass nameplate (`metallic_forged`), and gold-threaded
 * crimson velvet cushion.
 */
function buildObsidianPlinthAndVelvet(g, pal) {
  const tiers = [
    { y0: 0, y1: 2, rx: 23, rz: 19 },
    { y0: 3, y1: 5, rx: 20, rz: 16 },
    { y0: 6, y1: 8, rx: 18, rz: 14 },
  ];

  for (const tier of tiers) {
    const octCut = tier.rx + tier.rz - 7;
    for (let y = tier.y0; y <= tier.y1; y++) {
      for (let dx = -tier.rx; dx <= tier.rx; dx++) {
        for (let dz = -tier.rz; dz <= tier.rz; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > octCut) continue;
          const x = CX + dx;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;

          const isOuterWall =
            Math.abs(dx) === tier.rx ||
            Math.abs(dz) === tier.rz ||
            Math.abs(dx) + Math.abs(dz) === octCut;

          // Recessed flame-ward rune grooves carved into the middle obsidian molding
          const inFlameGroove =
            y === 4 &&
            ((dz === tier.rz && Math.abs(dx) >= 9 && Math.abs(dx) <= 13) ||
              (Math.abs(dx) === tier.rx && Math.abs(dz) <= 7));

          if (inFlameGroove) {
            g.clear(x, y, z);
            // Place glowing ember-ward rune directly inside the recessed groove backing
            const bx = x - Math.sign(dx) * (Math.abs(dx) === tier.rx ? 1 : 0);
            const bz = z - Math.sign(dz) * (Math.abs(dz) === tier.rz ? 1 : 0);
            if (inBounds(bx, y, bz)) {
              g.set(bx, y, bz, ((dx + dz) & 1) === 0 ? pal.magmaBright : pal.magmaOrange, 'emissive_glow');
            }
            continue;
          }

          // Stepped architectural molding lip on top of each obsidian tier
          const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;
          let col = pal.obsidianMid;
          if (y === 0) col = pal.obsidianDark;
          else if (isOuterWall && y === tier.y1) col = pal.obsidianEdge;
          else col = hash <= 4 ? pal.obsidianDark : (hash >= 14 ? pal.obsidianEdge : pal.obsidianMid);
          g.set(x, y, z, col, 'stone_obsidian');
        }
      }
    }
  }

  // Front SS-Rank Engraved Brass Nameplate inlaid on Tier 2 front bevel (dx in [-7..+7], y = 3..5, z = CZ + 16..+17)
  for (let dx = -7; dx <= 7; dx++) {
    for (let y = 3; y <= 5; y++) {
      const x = CX + dx;
      const z = CZ + 16;
      if (!inBounds(x, y, z)) continue;
      const isRivet = Math.abs(dx) === 6 && (y === 3 || y === 5);
      // Stylized embossed "SS" twin-sigil notches in the center of the brass plate
      const isSigil =
        y === 4 &&
        (dx === -3 || dx === -2 || dx === 2 || dx === 3);
      const col = isRivet
        ? pal.brassBright
        : (isSigil ? pal.brassDark : (y === 5 ? pal.brassBright : pal.brassMid));
      g.set(x, y, z, col, 'metallic_forged');
      if (isRivet && inBounds(x, y, z + 1)) {
        g.set(x, y, z + 1, pal.brassBright, 'metallic_forged');
      }
    }
  }

  // Gold-threaded crimson velvet exhibition cushion atop Tier 3 (gy = 9..11)
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -12; dz <= 12; dz++) {
      const d = Math.hypot(dx / 16.5, dz / 12.5);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const topY = d < 0.78 ? 11 : 10;
      for (let y = 9; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        // Gold-thread embroidered trim framing the crimson velvet cushion perimeter
        const isGoldThread = y === topY && d >= 0.86 && d <= 0.96;
        if (isGoldThread) {
          g.set(x, y, z, ((dx + dz) & 1) === 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
          continue;
        }
        const isTuft = y === topY && ((Math.abs(dx + dz) % 6 === 0) || (Math.abs(dx - dz) % 6 === 0));
        const col = isTuft
          ? pal.velvetShadow
          : (y === 11 ? pal.velvetPlush : pal.velvetCrimson);
        g.set(x, y, z, col, 'cloth_velvet');
      }
    }
  }
}

/**
 * Helper to sculpt a faceted hexagonal-prismatic stepped crimson-gold
 * dragoncrystal spire (`translucent_crystal`) with surging magma-gold inner
 * mana veins (`emissive_glow`).
 */
function sculptSteppedCrystalPeak(g, pal, opts) {
  const { baseX, baseZ, tiltX, tiltZ, yStart, yEnd, baseR, steps } = opts;
  const totalH = Math.max(1, yEnd - yStart);

  for (let y = yStart; y <= yEnd; y++) {
    const t = (y - yStart) / totalH; // 0..1
    const cx = baseX + tiltX * t;
    const cz = baseZ + tiltZ * t;

    // Stepped terrace growth profile: discrete crystal shoulders + sharp pyramidal tip
    let r = baseR;
    if (t > 0.78) {
      // Sharp faceted pyramidal apex
      const tipT = (t - 0.78) / 0.22;
      r = Math.max(0.6, baseR * 0.56 * (1.0 - tipT));
    } else {
      const stepIdx = Math.floor(t * steps);
      r = baseR * (1.0 - stepIdx * 0.14);
    }

    const lim = Math.ceil(r + 1);
    for (let ox = -lim; ox <= lim; ox++) {
      for (let oz = -lim; oz <= lim; oz++) {
        // Hexagonal prism facet distance for sharp crystalline geometry
        const hexDist = Math.max(
          Math.abs(ox),
          Math.abs(ox) * 0.5 + Math.abs(oz) * 0.866,
        );
        if (hexDist > r) continue;

        const x = Math.round(cx + ox);
        const z = Math.round(cz + oz);
        if (!inBounds(x, y, z)) continue;

        const isFacetRidge = hexDist >= r - 0.95;
        const isInnerCore = hexDist < r * 0.42;
        const manaWave = Math.sin(y * 0.35 + ox * 0.4 - oz * 0.35);

        // Surging magma-gold mana core & glowing facet fissures
        const isManaVein =
          (isInnerCore && t > 0.12 && t < 0.86) ||
          (isFacetRidge && manaWave > 0.82 && t > 0.18 && t < 0.88);

        if (isManaVein) {
          const col = t > 0.55 || isInnerCore ? pal.magmaCore : pal.magmaBright;
          g.set(x, y, z, col, 'emissive_glow');
        } else {
          // Layered translucent crimson-ruby to fiery amber-gold crystal facets
          let col = pal.crystalCrimson;
          if (t > 0.68 || (isFacetRidge && oz > 0)) col = pal.crystalGold;
          else if (isFacetRidge) col = pal.crystalAmber;
          else if (t < 0.25 || oz < -2) col = pal.crystalRubyDark;
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * 2. Builds the soaring three-peak stepped crimson-gold dragoncrystal cluster
 * plus four smaller basal crystal shards rising from the crimson velvet pad.
 */
function buildThreePeakDragoncrystal(g, pal) {
  // Peak 1: Central primary soaring stepped dragoncrystal spire (y = 11..61)
  sculptSteppedCrystalPeak(g, pal, {
    baseX: CX,
    baseZ: CZ,
    tiltX: 0,
    tiltZ: 0,
    yStart: 11,
    yEnd: 61,
    baseR: 7.4,
    steps: 4,
  });

  // Peak 2: Left secondary stepped crystal spire leaning outward-left (y = 11..46)
  sculptSteppedCrystalPeak(g, pal, {
    baseX: CX - 6,
    baseZ: CZ - 1,
    tiltX: -8.5,
    tiltZ: -2.0,
    yStart: 11,
    yEnd: 46,
    baseR: 4.9,
    steps: 3,
  });

  // Peak 3: Right tertiary stepped crystal spire leaning outward-right (y = 11..42)
  sculptSteppedCrystalPeak(g, pal, {
    baseX: CX + 7,
    baseZ: CZ + 1,
    tiltX: 7.5,
    tiltZ: 2.5,
    yStart: 11,
    yEnd: 42,
    baseR: 4.6,
    steps: 3,
  });

  // Basal crystal satellite shards framing the lower cluster
  const shards = [
    { baseX: CX - 4, baseZ: CZ + 6, tiltX: -3.5, tiltZ: 4.0, yEnd: 26, baseR: 2.8 },
    { baseX: CX + 5, baseZ: CZ - 6, tiltX: 3.5, tiltZ: -4.0, yEnd: 28, baseR: 2.9 },
    { baseX: CX - 10, baseZ: CZ + 3, tiltX: -4.5, tiltZ: 2.0, yEnd: 23, baseR: 2.4 },
    { baseX: CX + 10, baseZ: CZ - 3, tiltX: 4.5, tiltZ: -2.0, yEnd: 24, baseR: 2.4 },
  ];
  for (const sh of shards) {
    sculptSteppedCrystalPeak(g, pal, {
      baseX: sh.baseX,
      baseZ: sh.baseZ,
      tiltX: sh.tiltX,
      tiltZ: sh.tiltZ,
      yStart: 11,
      yEnd: sh.yEnd,
      baseR: sh.baseR,
      steps: 2,
    });
  }
}

/**
 * 3. Builds the heavy black-iron dragon-claw talon prongs and interlocking
 * openwork containment collars (`metallic_forged`, vent slots carved via
 * `g.clear()`) clasping the three-peak dragoncrystal cluster.
 */
function buildDragonClawBindings(g, pal) {
  // A. Lower & Upper Octagonal Black-Iron Containment Collars around the central spire
  const collars = [
    { y0: 15, y1: 19, rIn: 8.6, rOut: 10.8 },
    { y0: 29, y1: 32, rIn: 6.8, rOut: 8.8 },
  ];
  for (const c of collars) {
    const lim = Math.ceil(c.rOut + 1);
    for (let y = c.y0; y <= c.y1; y++) {
      for (let dx = -lim; dx <= lim; dx++) {
        for (let dz = -lim; dz <= lim; dz++) {
          const r = Math.hypot(dx, dz);
          if (r < c.rIn || r > c.rOut) continue;
          const x = CX + dx;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;

          // Openwork mana-vent slots carved cleanly in the middle of the iron collar via g.clear()
          const isMidBand = y > c.y0 && y < c.y1;
          const isVent = isMidBand && (Math.abs(dx) <= 2 || Math.abs(dz) <= 2);
          if (isVent) {
            g.clear(x, y, z);
            continue;
          }

          const isStud = isMidBand && Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && r >= c.rOut - 0.9;
          const col = isStud
            ? pal.brassBright
            : (y === c.y1 ? pal.ironHighlight : (y === c.y0 ? pal.ironDark : pal.ironMid));
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // B. Four Curved Black-Iron Dragon-Claw Talon Prongs rising from the diagonal plinth corners
  const claws = [
    { sx: -1, sz: -1 },
    { sx: 1, sz: -1 },
    { sx: -1, sz: 1 },
    { sx: 1, sz: 1 },
  ];
  for (const cl of claws) {
    // Trace a sweeping curved talon from anchor (r = 12, y = 9) curving outward then hooking in (r = 5.5, y = 40)
    const segs = 36;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const y = 9 + t * 31.5;
      // Sweeps out to r = 13.5 around mid-height, then hooks sharply inward to grip the crystal
      const rad = 11.8 + Math.sin(t * Math.PI * 0.85) * 2.4 - Math.pow(t, 2.2) * 7.2;
      const px = CX + cl.sx * rad * 0.78;
      const pz = CZ + cl.sz * rad * 0.68;
      const thick = t > 0.85 ? 0.9 : (t < 0.2 ? 1.8 : 1.35);
      const lim = Math.ceil(thick);

      for (let ox = -lim; ox <= lim; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          for (let oz = -lim; oz <= lim; oz++) {
            if (Math.hypot(ox, oy, oz) > thick) continue;
            const x = Math.round(px + ox);
            const yy = Math.round(y + oy);
            const z = Math.round(pz + oz);
            if (!inBounds(x, yy, z)) continue;
            const isKnuckle = (i === 12 || i === 24) && oy >= 0;
            const col = isKnuckle
              ? pal.brassMid
              : (t > 0.82 || oy > 0 ? pal.ironHighlight : (oy < 0 ? pal.ironDark : pal.ironMid));
            g.set(x, yy, z, col, 'metallic_forged');
          }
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
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) =>
    rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Heavy stepped molded obsidian stone pedestal (stone_obsidian)
    obsidianDark: paint('ashlar', 0x16171d),
    obsidianMid: paint('ashlar', 0x262933),
    obsidianEdge: paint('ashlar', 0x414756),
    // Crimson velvet cushion (cloth_velvet)
    velvetShadow: paint('silk', 0x3a0a14),
    velvetCrimson: paint('silk', 0x6c1424),
    velvetPlush: paint('silk', 0x981e34),
    // Black-iron dragon-claw bindings & SS-rank brass nameplate (metallic_forged)
    ironDark: paint('metal', 0x1d2026),
    ironMid: paint('metal', 0x353b46),
    ironHighlight: paint('metal', 0x5c6678),
    brassDark: paint('metal', 0x7c581a),
    brassMid: paint('metal', 0xc49430),
    brassBright: paint('metal', 0xf6d66e),
    // Three-peak stepped crimson-gold dragoncrystal cluster (translucent_crystal)
    crystalRubyDark: paint('glaze', 0x7a1018),
    crystalCrimson: paint('glaze', 0xc41e28),
    crystalAmber: paint('glaze', 0xe86c24),
    crystalGold: paint('glaze', 0xf6b83e),
    // Surging magma-gold inner mana veins & flame-ward runes (emissive_glow)
    magmaOrange: paint('glaze', 0xff621a),
    magmaBright: paint('glaze', 0xffb838),
    magmaCore: paint('glaze', 0xfff0b0),
  };

  // 1. Heavy stepped obsidian base, flame-ward grooves, SS brass plate & velvet pad
  buildObsidianPlinthAndVelvet(g, pal);

  // 2. Three-peak stepped crimson-gold dragoncrystal cluster with surging mana core
  buildThreePeakDragoncrystal(g, pal);

  // 3. Black-iron dragon-claw talon prongs & openwork containment collars
  buildDragonClawBindings(g, pal);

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
  min: Object.freeze({ x: -0.24, y: 0, z: -0.2 }),
  max: Object.freeze({ x: 0.24, y: 0.62, z: 0.2 }),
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
  name: '炎冠奇美拉绯金龙晶核心',
  nameEn: 'Crimson Chimera Dragoncrystal Core',
  lore: '镇奉于黑曜石阶梯线脚重座与金线绯绒垫上的三峰阶梯绯金龙晶簇，黑铁龙爪箍扣锁住奔涌魔素，底座正面嵌有SS级黄铜铭牌与镇炎凹槽。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'crystal', 'dragoncrystal', 'chimera', 'ss_rank', 'obsidian']),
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
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze([
      'stone_obsidian', 'cloth_velvet',
      'metallic_forged',
      'translucent_crystal',
      'emissive_glow',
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
