/**
 * @file src/content/packs/relics_artifacts/p5r_b_otherworld_leather_rucksack.js
 * Session 5 Phase 5 - Wave P5F30 (Otherworld Four-Dimensional Leather Rucksack).
 *
 * Implements the V3.2 Mastercraft relic
 * `c2_relic_b_otherworld_leather_rucksack`
 * (`pack_c2_relics_artifacts_curios`):
 * - Two-tier stepped carved oak display plinth grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1, topped with a quilted deep-crimson velvet
 *   cushion (`matte_voxel`) and a sun-gold adventurer-rank guild plaque
 *   (`metallic_forged`).
 * - Thick tanned saddle-leather four-dimensional expedition rucksack with
 *   reinforced boot, rounded storm flap, left utility pouch, top lashed bedroll
 *   with hollowed ends (`g.clear()`), and rear shoulder harness (`matte_voxel`).
 * - Dual otherworld forged-steel harness buckles cleanly pierced via `g.clear()`,
 *   riveted corner guards, and sun-gold flap crest (`metallic_forged`), over a
 *   subtle dimensional-folding arcane rune seam (`emissive_glow`).
 * - Side-strapped rolled parchment pass scroll hollowed at both ends via
 *   `g.clear()` and stamped with a glossy vermilion wax seal (`glazed_ceramic`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_b_otherworld_leather_rucksack';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.01;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 60;
const GRID_D = 42;
const CX = 29;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '异界旅者四次元行军皮囊',
  nameEn: 'Otherworld Four-Dimensional Leather Rucksack',
  category: 'relic',
  subCategory: 'otherworld_dimensional_rucksack',
  voxelSizeMeters: VOXEL_SIZE,
  artifact: Object.freeze({
    rankRequirement: 'sungold_plate',
    enchantment: 'four_dimensional_folding',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['rucksack', 'leather', 'otherworld', 'dimensional', 'scroll', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.52, 0.54, 0.34]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.52, 0.54, 0.34]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_dimensional_rucksack',
      kind: 'inspect',
      offset: Object.freeze([0, 0.28, 0.28]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the two-tier stepped carved oak display plinth grounded strictly
 * flush at gy = 0..5 across both LOD0 and LOD1, brass corner brackets, front
 * sun-gold guild nameplate, and tufted deep-crimson velvet exhibition cushion.
 */
function buildOakPlinthAndVelvet(g, pal) {
  const tiers = [
    { y0: 0, y1: 2, rx: 25, rz: 15 },
    { y0: 3, y1: 5, rx: 22, rz: 12 },
  ];
  for (const tier of tiers) {
    for (let y = tier.y0; y <= tier.y1; y++) {
      for (let dx = -tier.rx; dx <= tier.rx; dx++) {
        for (let dz = -tier.rz; dz <= tier.rz; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > tier.rx + tier.rz - 2) continue;
          const x = CX + dx;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;

          const isCornerBracket =
            y === tier.y1 &&
            Math.abs(dx) >= tier.rx - 2 &&
            Math.abs(dz) >= tier.rz - 2;
          if (isCornerBracket) {
            g.set(x, y, z, pal.goldMid, 'metallic_forged');
            continue;
          }

          const grain = ((x * 13 + z * 29) >>> 0) % 17;
          const isRim = Math.abs(dx) === tier.rx || Math.abs(dz) === tier.rz;
          let col = pal.oakMid;
          if (y === 0) col = pal.oakDark;
          else if (isRim && y === tier.y1) col = pal.oakLight;
          else col = grain <= 4 ? pal.oakDark : (grain >= 14 ? pal.oakLight : pal.oakMid);
          g.set(x, y, z, col, 'timber_oak');
        }
      }
    }
  }

  // Sun-gold adventurer-rank guild plaque inlaid on the front plinth riser
  for (let dx = -7; dx <= 7; dx++) {
    for (let y = 3; y <= 4; y++) {
      const x = CX + dx;
      const z = CZ + 12;
      if (!inBounds(x, y, z)) continue;
      const isRivet = Math.abs(dx) === 6;
      g.set(x, y, z, isRivet ? pal.goldBright : (y === 4 ? pal.goldBright : pal.goldDark), 'metallic_forged');
    }
  }

  // Quilted deep-crimson velvet cushion atop the oak pedestal (gy = 6..8)
  for (let dx = -19; dx <= 19; dx++) {
    for (let dz = -10; dz <= 10; dz++) {
      const d = Math.hypot(dx / 19.5, dz / 10.5);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const topY = d < 0.78 ? 8 : 7;
      for (let y = 6; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        const isTuft = y === topY && ((Math.abs(dx + dz) % 6 === 0) || (Math.abs(dx - dz) % 6 === 0));
        const col = isTuft
          ? pal.velvetShadow
          : (y === 8 ? pal.velvetPlush : pal.velvetCrimson);
        g.set(x, y, z, col, 'cloth_velvet');
      }
    }
  }
}

/**
 * 2. Builds the tanned thick cowhide four-dimensional expedition rucksack:
 * sculpted main pack body, overlapping storm flap, subtle dimensional-folding
 * arcane rune seam (`emissive_glow`), dual pierced otherworld forged-steel
 * buckles (`g.clear()`), sun-gold crest, left side utility pouch, top lashed
 * bedroll (`g.clear()` ends), and rear padded shoulder straps.
 */
function buildCowhideRucksack(g, pal) {
  const rxCenter = CX - 2; // Shift slightly left to balance the right-side parchment scroll

  // A. Main plump tanned cowhide pack body (y = 8..40, dx in [-15..+15], dz in [-9..+8])
  for (let y = 8; y <= 40; y++) {
    const ty = (y - 8) / 32.0; // 0 at bottom boot, 1 at top crown
    const bulge = 1.0 + Math.sin(ty * Math.PI) * 0.14 - Math.pow(ty, 2.2) * 0.14;
    const halfX = 14.5 * bulge;
    const halfZ = 8.4 * bulge;

    for (let dx = -16; dx <= 16; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        // Superellipse cross-section for sturdy rectangular-rounded leather satchel look
        const d = Math.pow(Math.pow(Math.abs(dx) / halfX, 3.0) + Math.pow(Math.abs(dz) / halfZ, 3.0), 1 / 3);
        if (d > 1.0) continue;

        const x = rxCenter + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const isBoot = y <= 13;
        const isCornerGuard = isBoot && d > 0.88 && Math.abs(dx) >= 10 && Math.abs(dz) >= 5;
        if (isCornerGuard) {
          g.set(x, y, z, y === 13 ? pal.steelBright : pal.steelDark, 'metallic_forged');
          continue;
        }

        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
        const isStitch = d > 0.92 && (Math.abs(dx) === 11 || y === 14) && ((y + dx + dz) & 1) === 0;
        let col = pal.leatherMid;
        if (isStitch) col = pal.leatherStitch;
        else if (isBoot) col = hash <= 7 ? pal.leatherDark : pal.leatherDeep;
        else if (hash <= 4) col = pal.leatherDeep;
        else if (hash >= 16) col = pal.leatherWarm;
        g.set(x, y, z, col, 'leather_dark');
      }
    }
  }

  // B. Overlapping Curved Top Storm Flap draping down the front face (y = 26..42, z = +7..+10)
  for (let y = 26; y <= 42; y++) {
    const ty = (y - 26) / 16.0;
    const halfX = 14.6 - Math.pow(1 - ty, 2.2) * 2.2;
    for (let dx = -15; dx <= 15; dx++) {
      if (Math.abs(dx) > halfX) continue;
      const x = rxCenter + dx;
      const zFront = Math.round(9.8 - Math.pow(Math.abs(dx) / 16.0, 2.2) * 2.2);
      for (let z = CZ + 7; z <= CZ + zFront; z++) {
        if (!inBounds(x, y, z)) continue;
        const isEdge = y === 26 || Math.abs(dx) >= Math.floor(halfX);
        const hash = ((x * 19 + y * 13 + z * 23) >>> 0) % 13;
        const col = isEdge
          ? pal.leatherDark
          : (hash <= 3 ? pal.leatherDeep : (hash >= 10 ? pal.leatherWarm : pal.leatherMid));
        g.set(x, y, z, col, 'leather_dark');
      }
    }
  }

  // Subtle dimensional-folding arcane rune seam peeking right beneath the flap lip (y = 25, z = +8..+9)
  for (let dx = -11; dx <= 11; dx++) {
    const x = rxCenter + dx;
    const z = CZ + 9;
    if (!inBounds(x, 25, z)) continue;
    const isBrightNode = (Math.abs(dx) % 4 === 0);
    g.set(x, 25, z, isBrightNode ? pal.runeCore : pal.runeIndigo, 'emissive_glow');
  }

  // C. Dual Vertical Harness Belting Straps & Pierced Otherworld Forged-Steel Buckles
  const strapCenters = [-8, 8];
  for (const scx of strapCenters) {
    // Vertical dark-chocolate leather strap running over top crown & down front face
    for (let y = 14; y <= 43; y++) {
      for (let ox = -1; ox <= 1; ox++) {
        const x = rxCenter + scx + ox;
        const z = CZ + (y >= 26 ? 10 : 9);
        if (!inBounds(x, y, z)) continue;
        const isEyelet = y >= 15 && y <= 20 && ox === 0 && (y % 2 === 0);
        if (isEyelet) {
          g.set(x, y, z, pal.steelBright, 'metallic_forged');
        } else {
          g.set(x, y, z, ox === 0 ? pal.strapMid : pal.strapDark, 'leather_dark');
        }
      }
    }

    // Chunky Otherworld Forged-Steel Buckle Frame at y = 22..28 with g.clear() opening
    for (let ox = -2; ox <= 2; ox++) {
      for (let y = 22; y <= 28; y++) {
        const x = rxCenter + scx + ox;
        for (let z = CZ + 10; z <= CZ + 11; z++) {
          if (!inBounds(x, y, z)) continue;
          const isInnerHole = Math.abs(ox) <= 1 && y >= 24 && y <= 26 && z === CZ + 11;
          if (isInnerHole) {
            if (ox === 0 && y === 25) {
              // Center forged-steel buckle tongue pin
              g.set(x, y, z, pal.steelBright, 'metallic_forged');
            } else {
              g.clear(x, y, z);
            }
            continue;
          }
          const isOuter = Math.abs(ox) === 2 || y === 22 || y === 28;
          g.set(
            x,
            y,
            z,
            z === CZ + 11 && isOuter ? pal.steelBright : (isOuter ? pal.steelMid : pal.steelDark),
            'metallic_forged',
          );
        }
      }
    }
  }

  // Sun-Gold Adventurer-Rank Crest Medallion centered on the front flap (y = 32..37)
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = -2; oy <= 2; oy++) {
      const r = Math.hypot(ox, oy);
      if (r > 2.4) continue;
      const x = rxCenter + ox;
      const y = 34 + oy;
      if (!inBounds(x, y, CZ + 10)) continue;
      if (r < 0.9) {
        g.set(x, y, CZ + 10, pal.runeCore, 'emissive_glow');
      } else {
        g.set(x, y, CZ + 10, oy >= 1 ? pal.goldBright : pal.goldMid, 'metallic_forged');
      }
    }
  }

  // D. Left-Flank Utility Leather Pouch (dx = -19..-15, y = 13..29, dz = -4..+4)
  for (let dx = -19; dx <= -15; dx++) {
    for (let y = 13; y <= 29; y++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (dx === -19 && (Math.abs(dz) === 4 || y === 13 || y === 29)) continue;
        const x = rxCenter + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const isClasp = dx === -19 && dz === 0 && y >= 21 && y <= 23;
        if (isClasp) {
          g.set(x, y, z, pal.steelBright, 'metallic_forged');
        } else {
          g.set(x, y, z, y >= 24 ? pal.leatherDark : pal.leatherMid, 'leather_dark');
        }
      }
    }
  }

  // E. Top Lashed Cylindrical Expedition Bedroll (y = 41..49, hollowed ends via g.clear())
  const rollY = 45;
  const rollZ = CZ - 1;
  for (let dx = -14; dx <= 14; dx++) {
    const x = rxCenter + dx;
    const isStrapRing = Math.abs(dx) === 8 || Math.abs(dx) === 7;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        const r = Math.hypot(dy, dz);
        if (r > 4.2) continue;
        const y = rollY + dy;
        const z = rollZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Cleanly hollow the rolled ends of the bedroll at dx <= -13 and dx >= +13
        if (Math.abs(dx) >= 13 && r < 1.8) {
          g.clear(x, y, z);
          continue;
        }
        if (isStrapRing && r >= 3.3) {
          g.set(x, y, z, dy >= 3 ? pal.steelBright : pal.strapDark, dy >= 3 ? 'metallic_forged' : 'leather_dark');
        } else {
          const spiral = ((Math.round(r * 2) + dx) & 1) === 0;
          g.set(x, y, z, spiral ? pal.bedrollMid : pal.bedrollDark, 'cloth_linen');
        }
      }
    }
  }

  // F. Rear Padded Leather Shoulder Straps & Top Grab Loop (z = CZ - 11..-9)
  for (const scx of [-8, 8]) {
    for (let y = 13; y <= 38; y++) {
      for (let ox = -2; ox <= 2; ox++) {
        const x = rxCenter + scx + ox;
        const z = CZ - 10 - (y >= 18 && y <= 32 ? 1 : 0);
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, Math.abs(ox) === 2 ? pal.strapDark : pal.leatherDeep, 'leather_dark');
      }
    }
  }
}

/**
 * 3. Builds the side-strapped rolled parchment deep-layer pass scroll on the
 * right flank (`dx = +14..+20, y = 12..41`), cleanly hollowed at both ends via
 * `g.clear()`, secured by forged-steel strap rings and stamped with a glossy
 * vermilion prohibition wax seal (`glazed_ceramic`).
 */
function buildWaxSealedPassScroll(g, pal) {
  const sx = CX + 16;
  const sz = CZ + 1;
  const rOut = 3.3;
  const rIn = 1.45;

  for (let y = 12; y <= 41; y++) {
    const isBand = y === 19 || y === 20 || y === 33 || y === 34;
    const isEndHollow = y <= 14 || y >= 39;

    for (let ox = -4; ox <= 4; ox++) {
      for (let oz = -4; oz <= 4; oz++) {
        const r = Math.hypot(ox, oz);
        if (r > (isBand ? rOut + 0.55 : rOut)) continue;
        const x = sx + ox;
        const z = sz + oz;
        if (!inBounds(x, y, z)) continue;

        if (isEndHollow && r < rIn) {
          g.clear(x, y, z);
          continue;
        }

        if (isBand && r >= rOut - 0.5) {
          const isBuckle = oz >= 3;
          g.set(
            x,
            y,
            z,
            isBuckle ? pal.steelBright : pal.strapDark,
            isBuckle ? 'metallic_forged' : 'leather_dark',
          );
          continue;
        }

        const hash = ((x * 23 + y * 17 + z * 13) >>> 0) % 13;
        const col = y <= 13 || y >= 40
          ? pal.parchmentEdge
          : (hash <= 3 ? pal.parchmentWarm : pal.parchmentBase);
        g.set(x, y, z, col, 'parchment_aged');
      }
    }
  }

  // Crimson silk tie ribbon wrapping the center of the pass scroll (y = 26..27)
  for (let y = 26; y <= 27; y++) {
    for (let ox = -4; ox <= 4; ox++) {
      for (let oz = -4; oz <= 4; oz++) {
        const r = Math.hypot(ox, oz);
        if (r > rOut + 0.5 || r < rOut - 0.5) continue;
        const x = sx + ox;
        const z = sz + oz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 27 ? pal.waxRedBright : pal.waxRedDark, 'glazed_ceramic');
      }
    }
  }

  // Raised glossy vermilion wax seal stamp on the front-right face of the pass scroll
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = -2; oy <= 2; oy++) {
      const r = Math.hypot(ox, oy);
      if (r > 2.3) continue;
      const x = sx + 1 + ox;
      const y = 26 + oy;
      for (let z = sz + 3; z <= sz + 4; z++) {
        if (z === sz + 4 && r > 1.45) continue;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, z === sz + 4 ? pal.waxRedBright : pal.waxRedMid, 'glazed_ceramic');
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
    // Stepped carved oak display plinth (matte_voxel)
    oakDark: paint('timber', 0x422814),
    oakMid: paint('timber', 0x6b4424),
    oakLight: paint('timber', 0x94643a),
    // Quilted deep-crimson velvet cushion (matte_voxel)
    velvetShadow: paint('silk', 0x3b0c16),
    velvetCrimson: paint('silk', 0x6b1426),
    velvetPlush: paint('silk', 0x962036),
    // Tanned thick cowhide rucksack, straps, bedroll & parchment pass scroll (matte_voxel)
    leatherDark: paint('timber', 0x381e10),
    leatherDeep: paint('timber', 0x563018),
    leatherMid: paint('timber', 0x7c4824),
    leatherWarm: paint('timber', 0xa26436),
    leatherStitch: paint('plaster', 0xd6b47c),
    strapDark: paint('timber', 0x26140c),
    strapMid: paint('timber', 0x422414),
    bedrollDark: paint('silk', 0x4c543e),
    bedrollMid: paint('silk', 0x6a7456),
    parchmentBase: paint('plaster', 0xe2d2ae),
    parchmentWarm: paint('plaster', 0xcab486),
    parchmentEdge: paint('plaster', 0xa28658),
    // Otherworld forged-steel buckles, rivets & sun-gold guild plate (metallic_forged)
    steelDark: paint('metal', 0x38424e),
    steelMid: paint('metal', 0x6e7d8e),
    steelBright: paint('metal', 0xb8c8d8),
    goldDark: paint('metal', 0x8a6418),
    goldMid: paint('metal', 0xc99a2e),
    goldBright: paint('metal', 0xf6d468),
    // Glossy vermilion wax seal & tie ribbon (glazed_ceramic)
    waxRedDark: paint('glaze', 0x6c1018),
    waxRedMid: paint('glaze', 0xa81c24),
    waxRedBright: paint('glaze', 0xde2e34),
    // Subtle four-dimensional folding arcane seam runes (emissive_glow)
    runeIndigo: paint('glaze', 0x4c74ff),
    runeCore: paint('glaze', 0x9ef2ff),
  };

  // 1. Stepped carved oak plinth, sun-gold plaque & crimson velvet cushion
  buildOakPlinthAndVelvet(g, pal);

  // 2. Tanned cowhide dimensional rucksack, dual forged-steel buckles & bedroll
  buildCowhideRucksack(g, pal);

  // 3. Side-strapped wax-sealed parchment deep-layer pass scroll
  buildWaxSealedPassScroll(g, pal);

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
  min: Object.freeze({ x: -0.25, y: 0, z: -0.15 }),
  max: Object.freeze({ x: 0.25, y: 0.51, z: 0.15 }),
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
  name: '异界旅者四次元行军皮囊',
  nameEn: 'Otherworld Four-Dimensional Leather Rucksack',
  lore: '安放于阶梯橡木展台与深绯绒垫上的鞣制厚牛皮四次元行军背囊，配异界精钢双搭扣、侧系火漆封蜡通行羊皮卷筒，唯有曜金铭牌以上资深冒险者方获准携行入深层。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'rucksack', 'leather', 'otherworld', 'dimensional', 'scroll']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'leather_dark', 'cloth_velvet', 'emissive_glow', 'cloth_linen', 'parchment_aged', 'glazed_ceramic', 'timber_oak']),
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
