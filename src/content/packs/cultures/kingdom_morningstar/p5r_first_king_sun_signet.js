/**
 * @file src/content/packs/cultures/kingdom_morningstar/p5r_first_king_sun_signet.js
 * Session 5 Phase 5 - Wave P5F35 (First King Dawn Sun-Signet Reliquary).
 *
 * Implements the V3.2 Mastercraft Kingdom of Morningstar relic
 * `c3_ms_relic_first_king_sun_signet`
 * (`pack_c3_culture_kingdom_morningstar`):
 * - Molded deep-oak royal reliquary casket grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_voxel`), hollowed via `g.clear()`, lined
 *   with a pillowed royal crimson velvet ring cushion and an open hinged lid
 *   displaying an inlaid Morningstar sunburst covenant crest.
 * - Gilt corner filigree, twin rear barrel hinges, front A-rank royal clasp
 *   escutcheon with pierced keyhole (`g.clear()`), and the centerpiece Dawn
 *   Rose-Gold First-King Sun Signet Ring (`metallic_forged`) with cleanly
 *   hollowed finger band (`g.clear()`) and sculpted sunburst shoulders.
 * - Faceted dawn sunstone gem (`translucent_crystal`) set into the octagonal
 *   signet bezel, radiating a warm golden covenant aura (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_ms_relic_first_king_sun_signet';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_kingdom_morningstar';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 50;
const GRID_D = 50;
const CX = 29;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '先王破晓金印戒盒',
  nameEn: 'First King Dawn Sun-Signet Reliquary',
  category: 'relic',
  subCategory: 'morningstar_royal_signet_reliquary',
  voxelSizeMeters: VOXEL_SIZE,
  culture: Object.freeze({
    kingdom: 'kingdom_morningstar',
    rankRequirement: 'A_rank_plate',
    covenant: 'first_valley_treaty',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['signet', 'ring', 'reliquary', 'morningstar', 'dawn', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.23, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.23, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_first_king_signet',
      kind: 'inspect',
      offset: Object.freeze([0, 0.14, 0.16]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'reliquary_casket_lid',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 1.25,
    speed: 0.35,
    pivot: Object.freeze([0, 14 * VS, -14 * VS]),
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the molded deep-oak royal reliquary casket base grounded strictly
 * flush at gy = 0..14 across both LOD0 and LOD1 (`matte_voxel`), hollowed via
 * `g.clear()`, trimmed with gilt filigree, twin rear barrel hinges, and a
 * front A-rank royal clasp escutcheon with pierced keyhole (`metallic_forged`).
 */
function buildOakReliquaryBase(g, pal) {
  for (let y = 0; y <= 14; y++) {
    const isFoot = y <= 2;
    const rx = isFoot ? 22 : 20;
    const rz = isFoot ? 16 : 14;
    const octCut = rx + rz - 3;

    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > octCut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Cleanly hollow the casket interior well for gy = 4..14 via g.clear()
        const inInterior = y >= 4 && Math.abs(dx) <= 16 && Math.abs(dz) <= 10;
        if (inInterior) {
          g.clear(x, y, z);
          continue;
        }

        const isOuterFace =
          Math.abs(dx) === rx || Math.abs(dz) === rz || Math.abs(dx) + Math.abs(dz) === octCut;
        const isCornerFiligree =
          Math.abs(dx) >= rx - 3 && Math.abs(dz) >= rz - 3 && (y <= 3 || y >= 12);
        const isGiltTrim = (y === 3 || y === 14) && isOuterFace;

        if (isCornerFiligree || isGiltTrim) {
          g.set(x, y, z, y === 14 || y === 3 ? pal.giltBright : pal.giltMid, 'metallic_forged');
          continue;
        }

        const grain = ((x * 13 + y * 7 + z * 29) >>> 0) % 17;
        let col = pal.oakMid;
        if (y === 0) col = pal.oakDark;
        else if (grain <= 4) col = pal.oakDark;
        else if (grain >= 14) col = pal.oakLight;
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Front A-Rank Royal Clasp Escutcheon Plate (dx in [-5..+5], gy = 6..13, z = CZ + 14..+15)
  for (let dx = -5; dx <= 5; dx++) {
    for (let y = 6; y <= 13; y++) {
      if (Math.abs(dx) === 5 && (y === 6 || y === 13)) continue;
      const x = CX + dx;
      const z = CZ + 15;
      if (!inBounds(x, y, z)) continue;
      // Pierced keyhole cutout at center of lock plate via g.clear()
      if (dx === 0 && (y === 9 || y === 10)) {
        g.clear(x, y, z);
        continue;
      }
      const isBevel = Math.abs(dx) >= 4 || y === 6 || y === 13;
      g.set(x, y, z, isBevel ? pal.giltBright : pal.giltMid, 'metallic_forged');
    }
  }

  // Twin Forged-Gilt Rear Barrel Hinges (dx in [-13..-9] and [+9..+13], gy = 13..15, z = CZ - 15)
  for (const hx of [-11, 11]) {
    for (let ox = -2; ox <= 2; ox++) {
      for (let y = 13; y <= 15; y++) {
        const x = CX + hx + ox;
        const z = CZ - 15;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 15 ? pal.giltBright : pal.giltDark, 'metallic_forged');
      }
    }
  }
}

/**
 * 2. Builds the pillowed royal crimson velvet ring cushion inside the casket
 * well (`matte_voxel`, gy = 4..15) with gold-braid trim and a recessed central
 * signet mounting slot carved via `g.clear()`.
 */
function buildRoyalVelvetCushion(g, pal) {
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -10; dz <= 10; dz++) {
      const x = CX + dx;
      const z = CZ + dz;
      const dome = Math.cos((dx / 17.5) * Math.PI * 0.5) * Math.cos((dz / 11.5) * Math.PI * 0.5);
      const topY = Math.round(11.5 + dome * 3.8);

      for (let y = 4; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;

        // Cleanly carve central signet presenter slot via g.clear()
        if (Math.abs(dx) <= 6 && Math.abs(dz) <= 1 && y >= 13) {
          g.clear(x, y, z);
          continue;
        }

        // Gold-braid inner perimeter cord around the velvet well
        const isGoldBraid = y === topY && (Math.abs(dx) === 16 || Math.abs(dz) === 10);
        if (isGoldBraid) {
          g.set(x, y, z, ((dx + dz) & 1) === 0 ? pal.giltBright : pal.giltMid, 'metallic_forged');
          continue;
        }

        const isTuft = y === topY && ((Math.abs(dx + dz) % 6 === 0) || (Math.abs(dx - dz) % 6 === 0));
        const col = isTuft
          ? pal.velvetShadow
          : (y >= 14 ? pal.velvetPlush : pal.velvetCrimson);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * 3. Builds the open hinged deep-oak reliquary lid propped back at ~75 deg
 * from the rear hinges (gy = 15..44), bordered with gilt trim and lined inside
 * with royal silk displaying an inlaid Morningstar 8-point Dawn Sunburst crest.
 */
function buildOpenReliquaryLid(g, pal) {
  // Lid sweeps upward from (y = 15, z = CZ - 14) to (y = 43, z = CZ - 21)
  for (let step = 0; step <= 28; step++) {
    const y = 15 + step;
    const zBase = CZ - 14 - Math.round(step * 0.25);
    const rx = step >= 26 ? 18 : 20;

    for (let dx = -rx; dx <= rx; dx++) {
      const x = CX + dx;
      const isOuterFrame = Math.abs(dx) >= rx - 2 || step <= 1 || step >= 26;

      // 4-voxel thick lid shell: back oak panel (oz = -3..-1), inner velvet/silk lining (oz = 0)
      for (let oz = -3; oz <= 0; oz++) {
        const z = zBase + oz;
        if (!inBounds(x, y, z)) continue;

        if (oz === 0 && !isOuterFrame) {
          // Inner lid cream-ivory silk lining with centered Morningstar Sunburst Crest
          const cy = 29;
          const dy = y - cy;
          const r = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const rayWave = Math.cos(ang * 8.0);
          const isSunCore = r <= 2.3;
          const isSunRays = r > 2.3 && r <= 7.8 && rayWave > 0.58;
          const isBorderLine = Math.abs(dx) === rx - 4 || step === 3 || step === 24;

          if (isSunCore) {
            g.set(x, y, z, r <= 1.2 ? pal.dawnCore : pal.dawnGold, 'emissive_glow');
          } else if (isSunRays || isBorderLine) {
            g.set(x, y, z, pal.giltBright, 'metallic_forged');
          } else {
            const hash = ((x * 19 + y * 13) >>> 0) % 11;
            g.set(x, y, z, hash <= 3 ? pal.silkLiningShade : pal.silkLining, 'matte_voxel');
          }
          continue;
        }

        // Gilt filigree trim along the front rim & corners of the open lid
        const isGiltRim =
          (oz === 0 && isOuterFrame) ||
          (oz === -3 && (Math.abs(dx) >= rx - 3 && (step <= 3 || step >= 24)));
        if (isGiltRim) {
          g.set(x, y, z, oz === 0 ? pal.giltBright : pal.giltMid, 'metallic_forged');
        } else {
          const grain = ((x * 17 + y * 11) >>> 0) % 13;
          g.set(x, y, z, grain <= 3 ? pal.oakDark : (grain >= 10 ? pal.oakLight : pal.oakMid), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * 4. Builds the centerpiece First King's Dawn Rose-Gold Sun Signet Ring
 * standing proudly in the velvet presenter slot (`metallic_forged`), with a
 * cleanly hollowed finger hoop (`g.clear()`), carved solar-ray shoulders, an
 * octagonal sunburst bezel, faceted dawn sunstone gem (`translucent_crystal`),
 * and warm golden covenant aura (`emissive_glow`).
 */
function buildDawnSunSignetRing(g, pal) {
  const ryCenter = 20;
  const rOut = 8.3;
  const rIn = 5.2;

  // A. Heavy Dawn Rose-Gold Signet Hoop standing in the XY plane (tilted gently forward)
  for (let dx = -9; dx <= 9; dx++) {
    for (let dy = -9; dy <= 9; dy++) {
      const r = Math.hypot(dx, dy);
      if (r > rOut) continue;

      const x = CX + dx;
      const y = ryCenter + dy;
      // Flared broad signet shoulders widening toward the top bezel (dy > 0)
      const halfThickZ = dy > 2 ? 3 : 2;

      for (let dz = -halfThickZ; dz <= halfThickZ; dz++) {
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (r < rIn) {
          // Cleanly hollow the finger opening via g.clear()
          g.clear(x, y, z);
          continue;
        }

        // Carved solar fluting along the upper rose-gold shoulders
        const isShoulderFlute = dy >= 3 && Math.abs(dz) === halfThickZ && ((dx + dy) & 1) === 0;
        let col = pal.roseGoldMid;
        if (isShoulderFlute || dy >= 6) col = pal.roseGoldBright;
        else if (dy <= -5 || dz === -halfThickZ) col = pal.roseGoldDark;
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // B. Prominent Octagonal Sunburst Signet Bezel crowning the ring (y = 26..33, tilted toward +z)
  const bx = CX;
  const by = 29;
  const bz = CZ + 2;

  for (let ox = -6; ox <= 6; ox++) {
    for (let oy = -4; oy <= 4; oy++) {
      const mAbs = Math.max(Math.abs(ox), Math.abs(oy));
      const sAbs = Math.abs(ox) + Math.abs(oy);
      if (mAbs > 6 || sAbs > 8) continue;

      const x = bx + ox;
      const y = by + oy;
      for (let oz = -2; oz <= 2; oz++) {
        const z = bz + oz;
        if (!inBounds(x, y, z)) continue;

        // Faceted Dawn Sunstone Gem seated in the heart of the signet bezel (oz >= 0, r <= 3.2)
        const rGem = Math.hypot(ox, oy * 1.15);
        if (oz >= 0 && rGem <= 3.2) {
          if (rGem <= 1.4 && oz >= 1) {
            // Warm golden dawn covenant core glowing from the heart of the sunstone
            g.set(x, y, z, oz === 2 ? pal.dawnCore : pal.dawnGold, 'emissive_glow');
          } else {
            const col = oz === 2
              ? pal.sunstoneAmber
              : (rGem > 2.3 ? pal.sunstoneRose : pal.sunstoneAmber);
            g.set(x, y, z, col, 'translucent_crystal');
          }
          continue;
        }

        // Eight sculpted sunburst collar rays framing the bezel perimeter
        const ang = Math.atan2(oy, ox);
        const isSunRay = oz >= 1 && mAbs >= 4 && Math.cos(ang * 8.0) > 0.55;
        if (isSunRay) {
          g.set(x, y, z, pal.dawnGold, 'emissive_glow');
        } else {
          const col = oz >= 1 || oy >= 3
            ? pal.roseGoldBright
            : (oz <= -1 ? pal.roseGoldDark : pal.roseGoldMid);
          g.set(x, y, z, col, 'metallic_forged');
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
    // Molded deep-oak reliquary casket (matte_voxel)
    oakDark: paint('timber', 0x26160c),
    oakMid: paint('timber', 0x462814),
    oakLight: paint('timber', 0x6b3e20),
    // Royal crimson velvet ring cushion & cream silk inner lid lining (matte_voxel)
    velvetShadow: paint('silk', 0x3b0a14),
    velvetCrimson: paint('silk', 0x701424),
    velvetPlush: paint('silk', 0x9e2036),
    silkLining: paint('plaster', 0xeee2c6),
    silkLiningShade: paint('plaster', 0xd2c09a),
    // Gilt casket filigree, hinges & Dawn Rose-Gold Signet Ring (metallic_forged)
    giltDark: paint('metal', 0x825e18),
    giltMid: paint('metal', 0xc99a2e),
    giltBright: paint('metal', 0xf6d66e),
    roseGoldDark: paint('metal', 0x8c4424),
    roseGoldMid: paint('metal', 0xd67e46),
    roseGoldBright: paint('metal', 0xffbe7c),
    // Faceted dawn sunstone gem (translucent_crystal)
    sunstoneRose: paint('glaze', 0xd8462c),
    sunstoneAmber: paint('glaze', 0xff9e38),
    // Warm golden dawn covenant aura & sunburst core (emissive_glow)
    dawnGold: paint('glaze', 0xffc844),
    dawnCore: paint('glaze', 0xfff6c8),
  };

  // 1. Deep-oak gilt reliquary casket base grounded flush at gy = 0..14
  buildOakReliquaryBase(g, pal);

  // 2. Pillowed royal crimson velvet ring cushion with recessed presenter slot
  buildRoyalVelvetCushion(g, pal);

  // 3. Open hinged reliquary lid with inlaid Morningstar Dawn Sunburst crest
  buildOpenReliquaryLid(g, pal);

  // 4. Centerpiece First King Dawn Rose-Gold Sun Signet Ring with sunstone gem
  buildDawnSunSignetRing(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.12, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.12, y: 0.23, z: 0.12 }),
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
  name: '先王破晓金印戒盒',
  nameEn: 'First King Dawn Sun-Signet Reliquary',
  lore: '晨星开国先王签署初代河谷盟约所用的破晓赤金印戒，安放于深橡木鎏金天鹅绒圣物匣内，须持 A 级冒险铭牌方可奉敕佩用。',
  category: 'relic',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'signet', 'ring', 'reliquary', 'morningstar', 'dawn']),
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
      'matte_voxel',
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
