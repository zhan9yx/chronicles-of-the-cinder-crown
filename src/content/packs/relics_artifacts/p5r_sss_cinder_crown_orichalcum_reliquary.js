/**
 * @file src/content/packs/relics_artifacts/p5r_sss_cinder_crown_orichalcum_reliquary.js
 * Session 5 Phase 5 (Wave P5F32 / Seat neon03) standalone Relic V3.2 module:
 * `c2_relic_sss_cinder_crown_orichalcum_reliquary` (pack_c2_relics_artifacts_curios).
 *
 * Sculpted Cinder Crown Orichalcum Reliquary
 * (`神代山铜余烬圣冠匣` / `Cinder Crown Orichalcum Reliquary`):
 * - Two-tier ceremonial crimson-velvet and dark-ebony stepped throne dais
 *   grounded strictly flush at y = 0 across both LOD0 and LOD1, trimmed with
 *   rose-gold orichalcum risers (`matte_voxel` + `metallic_forged`).
 * - Carved divine-era rose-gold orichalcum reliquary casket (`metallic_forged`)
 *   resting on four corner claws, featuring recessed sacred ember-gold
 *   inscription grooves (`g.clear()` + `emissive_glow`), twin rear double-knuckle
 *   orichalcum strap hinges, and a precision front relief lock clasp with a
 *   hollowed keyhole (`g.clear()`), ruby cabochons (`translucent_crystal`), and
 *   ember seal rune (`emissive_glow`).
 * - Crowning five-peaked micro-voxel Cinder Crown crest (`metallic_forged`)
 *   with hollowed inter-spire arches (`g.clear()`), ruby-and-topaz jewels
 *   (`translucent_crystal`), and a radiant ember-gold Cinder Crown core
 *   (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_sss_cinder_crown_orichalcum_reliquary';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.015;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 44;
const GRID_D = 40;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '神代山铜余烬圣冠匣',
  nameEn: 'Cinder Crown Orichalcum Reliquary',
  category: 'relic',
  subCategory: 'divine_era_royal_reliquary',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'rose_gold_orichalcum_and_crimson_velvet',
    accent: 'crown_rubies_and_sacred_ember_inscriptions',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'sss_rank', 'cinder_crown', 'orichalcum', 'reliquary', 'royal']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.56, 0.60, 0.48]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.56, 0.60, 0.48]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'orichalcum_reliquary_lid',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.315, -0.15]),
    description: 'Hinged rose-gold orichalcum reliquary lid and five-peaked Cinder Crown crest',
  }),
]);

/**
 * Sculpts the two-tier ceremonial crimson-velvet and dark-ebony stepped throne
 * dais grounded strictly flush at y = 0..9 with gilded orichalcum trim.
 */
function buildCrimsonVelvetThroneDais(g, pal) {
  // Tier 1: x = 4..41, z = 4..35, y = 0..4
  // Tier 2: x = 7..38, z = 7..32, y = 5..9
  for (let y = 0; y <= 9; y += 1) {
    const x0 = y <= 4 ? 4 : 7;
    const x1 = y <= 4 ? 41 : 38;
    const z0 = y <= 4 ? 4 : 7;
    const z1 = y <= 4 ? 35 : 32;

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isCornerCut =
          (x === x0 || x === x1) && (z === z0 || z === z1);
        if (isCornerCut) continue;

        const isOuterWall = x === x0 || x === x1 || z === z0 || z === z1;
        const isGoldRiser = (y === 1 || y === 4 || y === 6 || y === 9) && isOuterWall;
        const isEbonyFoot = y === 0 && isOuterWall;
        const isTuft = (y === 4 || y === 9) && !isOuterWall && ((x % 4 === 0) && (z % 4 === 0));

        if (isGoldRiser) {
          const col = (y === 4 || y === 9) ? pal.oriBright(x, y, z) : pal.oriMain(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        } else if (isEbonyFoot) {
          g.set(x, y, z, pal.ebonyDark(x, y, z), 'matte_voxel');
        } else {
          let col = pal.velvetMain(x, y, z);
          if (y === 0 || isTuft) col = pal.velvetDeep(x, y, z);
          else if (y === 4 || y === 9) col = pal.velvetBright(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // Four ornamental orichalcum corner finials on the lower dais step (y = 5..6)
  const finials = [
    [5, 5], [40, 5], [5, 34], [40, 34],
  ];
  for (const [fx, fz] of finials) {
    g.set(fx, 5, fz, pal.oriMain(fx, 5, fz), 'metallic_forged');
    g.set(fx, 6, fz, pal.oriBright(fx, 6, fz), 'metallic_forged');
  }
}

/**
 * Sculpts the carved divine-era rose-gold orichalcum reliquary casket
 * (`x = 10..35, z = 10..29, y = 10..26`), twin rear hinges, precision front
 * relief lock clasp with hollowed keyhole (`g.clear()`), and recessed glowing
 * sacred ember-gold inscription grooves (`g.clear()` + `emissive_glow`).
 */
function buildOrichalcumReliquaryCasket(g, pal) {
  const xMin = 10;
  const xMax = 35;
  const zMin = 10;
  const zMax = 29;

  // 1. Four low orichalcum claw feet elevating the casket slightly off the velvet dais (y = 10..11)
  const footCorners = [
    [xMin, zMin, 1, 1],
    [xMax, zMin, -1, 1],
    [xMin, zMax, 1, -1],
    [xMax, zMax, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of footCorners) {
    for (let dz = 0; dz <= 2; dz += 1) {
      for (let dx = 0; dx <= 2; dx += 1) {
        if (dx + dz > 3) continue;
        const gx = cx + dx * sx;
        const gz = cz + dz * sz;
        g.set(gx, 10, gz, pal.oriDeep(gx, 10, gz), 'metallic_forged');
        g.set(gx, 11, gz, pal.oriMain(gx, 11, gz), 'metallic_forged');
      }
    }
  }

  // 2. Main carved rose-gold orichalcum casket body (y = 11..21)
  for (let y = 11; y <= 21; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        const isWall = x === xMin || x === xMax || z === zMin || z === zMax;
        if (!isWall && y >= 13 && y <= 20) continue;

        const isCorner = (x <= xMin + 1 || x >= xMax - 1) && (z <= zMin + 1 || z >= zMax - 1);
        const isPilaster = ((x - xMin) % 5 === 0 && (z === zMin || z === zMax)) || ((z - zMin) % 5 === 0 && (x === xMin || x === xMax));
        const isMolding = y === 11 || y === 12 || y === 20 || y === 21;

        let col = pal.oriMain(x, y, z);
        if (isCorner || y === 21) {
          col = pal.oriBright(x, y, z);
        } else if (y === 11 || isMolding) {
          col = pal.oriDeep(x, y, z);
        } else if (isPilaster) {
          col = pal.oriBright(x, y, z);
        }
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Recessed sacred ember-gold inscription grooves carved into left, right & front flanks via g.clear()
  // Side inscription panels (x = xMin and x = xMax, y = 14..18, z = 13..26)
  for (const [wallX, innerX] of [[xMin, xMin + 1], [xMax, xMax - 1]]) {
    for (let y = 14; y <= 18; y += 1) {
      for (let z = 13; z <= 26; z += 1) {
        const isRuneGroove =
          (y === 16 && z % 2 === 0) ||
          ((y === 15 || y === 17) && (z === 14 || z === 18 || z === 21 || z === 25)) ||
          (y === 14 && (z === 16 || z === 23)) ||
          (y === 18 && (z === 16 || z === 23));
        if (isRuneGroove) {
          g.clear(wallX, y, z);
          g.set(innerX, y, z, y === 16 ? pal.emberBright(innerX, y, z) : pal.emberGold(innerX, y, z), 'emissive_glow');
        }
      }
    }
  }
  // Front flanking sacred inscription grooves beside the central lock clasp (x = 12..17 & 28..33, y = 15..17)
  for (const [fx0, fx1] of [[12, 17], [28, 33]]) {
    for (let y = 15; y <= 17; y += 1) {
      for (let x = fx0; x <= fx1; x += 1) {
        const isGroove = (y === 16) || ((x === fx0 + 2 || x === fx1 - 2) && (y === 15 || y === 17));
        if (isGroove) {
          g.clear(x, y, zMax);
          g.set(x, y, zMax - 1, y === 16 ? pal.emberBright(x, y, zMax - 1) : pal.emberGold(x, y, zMax - 1), 'emissive_glow');
        }
      }
    }
  }

  // 4. Stepped beveled pyramidal orichalcum reliquary lid (y = 22..27)
  for (let y = 22; y <= 27; y += 1) {
    const inset = y <= 22 ? 0 : (y <= 24 ? 1 : (y <= 26 ? 2 : 3));
    const x0 = xMin + inset;
    const x1 = xMax - inset;
    const z0 = zMin + inset;
    const z1 = zMax - inset;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isSurface = y === 27 || x === x0 || x === x1 || z === z0 || z === z1;
        if (!isSurface && y <= 26) continue;
        const isEdge = x === x0 || x === x1 || z === z0 || z === z1;
        const col = (y === 27 || isEdge) ? pal.oriBright(x, y, z) : pal.oriMain(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 5. Twin rear double-knuckle orichalcum strap hinges (z = 8..10, y = 16..24)
  for (const [hx0, hx1] of [[14, 17], [28, 31]]) {
    for (let y = 16; y <= 24; y += 1) {
      const isKnuckle = y === 20 || y === 21;
      const zOut = isKnuckle ? zMin - 2 : zMin - 1;
      for (let x = hx0; x <= hx1; x += 1) {
        const col = isKnuckle ? pal.oriBright(x, y, zOut) : (y <= 17 ? pal.oriDeep(x, y, zOut) : pal.oriMain(x, y, zOut));
        g.set(x, y, zOut, col, 'metallic_forged');
        if (isKnuckle) {
          g.set(x, y, zMin - 1, pal.oriMain(x, y, zMin - 1), 'metallic_forged');
        }
      }
    }
  }

  // 6. Precision front relief lock clasp (x = 19..26, y = 14..23, z = 30..31)
  for (let y = 14; y <= 23; y += 1) {
    const dxLim = y <= 15 ? 2 : (y <= 21 ? 3 : 2);
    for (let dx = -dxLim; dx <= dxLim; dx += 1) {
      const gx = 22 + dx + (dx >= 0 ? 1 : 0);
      const isRim = Math.abs(dx) === dxLim || y === 14 || y === 23;
      g.set(gx, y, zMax + 1, isRim ? pal.oriBright(gx, y, zMax + 1) : pal.oriMain(gx, y, zMax + 1), 'metallic_forged');
      if (!isRim && y >= 16 && y <= 21) {
        g.set(gx, y, zMax + 2, pal.oriBright(gx, y, zMax + 2), 'metallic_forged');
      }
    }
  }
  // Hollow keyhole slot cleanly via g.clear() at (22..23, y = 16..17)
  g.clear(22, 16, zMax + 2);
  g.clear(23, 16, zMax + 2);
  g.clear(22, 17, zMax + 2);
  g.clear(23, 17, zMax + 2);
  // Flanking ruby crystal cabochons (`translucent_crystal`) & central ember seal (`emissive_glow`)
  g.set(20, 19, zMax + 2, pal.rubyBright(20, 19, zMax + 2), 'translucent_crystal');
  g.set(25, 19, zMax + 2, pal.rubyBright(25, 19, zMax + 2), 'translucent_crystal');
  g.set(22, 20, zMax + 2, pal.emberBright(22, 20, zMax + 2), 'emissive_glow');
  g.set(23, 20, zMax + 2, pal.emberBright(23, 20, zMax + 2), 'emissive_glow');
}

/**
 * Sculpts the crowning five-peaked micro-voxel Cinder Crown crest atop the
 * reliquary lid (`y = 27..39`), with hollowed inter-spire gothic arches
 * (`g.clear()`), faceted ruby & topaz jewels (`translucent_crystal`), and a
 * radiant glowing Cinder Crown ember core (`emissive_glow`).
 */
function buildFivePeakedCinderCrownCrest(g, pal) {
  const cx = 22.5;
  const cz = 19.5;

  // 1. Royal circular-octagonal orichalcum crown circlet band (y = 27..31, r = 5.2..6.6)
  for (let y = 27; y <= 31; y += 1) {
    for (let z = 12; z <= 27; z += 1) {
      for (let x = 15; x <= 30; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > 6.6 || r < 4.8) continue;
        const isRim = y === 27 || y === 31;
        const ang = Math.atan2(z - cz, x - cx);
        const isRubySocket = y === 29 && r >= 5.6 && Math.abs(Math.sin(ang * 4)) < 0.25;
        const isTopazSocket = y === 29 && r >= 5.6 && Math.abs(Math.cos(ang * 4)) < 0.25;

        if (isRubySocket) {
          g.set(x, y, z, pal.rubyBright(x, y, z), 'translucent_crystal');
        } else if (isTopazSocket) {
          g.set(x, y, z, pal.topazBright(x, y, z), 'translucent_crystal');
        } else {
          const col = isRim ? pal.oriBright(x, y, z) : pal.oriMain(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Hollow the interior of the crown circlet cleanly via g.clear() (y = 28..31)
  for (let y = 28; y <= 31; y += 1) {
    for (let z = 14; z <= 25; z += 1) {
      for (let x = 17; x <= 28; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= 4.6) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // 2. Five soaring Cinder Crown spires distributed cleanly around the circlet
  // Front-center sovereign peak (tallest, y = 39), 2 front-flank peaks (y = 36), 2 rear-flank peaks (y = 34)
  const spires = [
    { angle: Math.PI * 0.50, peakH: 9, baseW: 2.2 }, // Front sovereign peak (highest)
    { angle: Math.PI * 0.14, peakH: 6, baseW: 1.7 }, // Right-front peak
    { angle: Math.PI * 0.86, peakH: 6, baseW: 1.7 }, // Left-front peak
    { angle: -Math.PI * 0.26, peakH: 5, baseW: 1.6 }, // Right-rear peak
    { angle: -Math.PI * 0.74, peakH: 5, baseW: 1.6 }, // Left-rear peak
  ];
  for (const sp of spires) {
    const ux = Math.cos(sp.angle);
    const uz = Math.sin(sp.angle);
    const sx = cx + ux * 5.8;
    const sz = cz + uz * 5.8;

    for (let h = 0; h <= sp.peakH; h += 1) {
      const t = h / sp.peakH;
      const gy = 31 + h;
      const rad = Math.max(0.55, sp.baseW * (1.0 - t * 0.75));
      // Slight regal outward flare near the spire tip
      const flare = t * 0.85;
      const px = sx + ux * flare;
      const pz = sz + uz * flare;

      const bound = Math.ceil(rad) + 1;
      for (let dz = -bound; dz <= bound; dz += 1) {
        for (let dx = -bound; dx <= bound; dx += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const gx = Math.round(px + dx);
          const gz = Math.round(pz + dz);
          if (h === sp.peakH) {
            // Glowing ember spark crowning each spire tip
            g.set(gx, gy, gz, pal.emberBright(gx, gy, gz), 'emissive_glow');
          } else if (h === 2 && dx === 0 && dz === 0) {
            g.set(gx, gy, gz, pal.rubyMid(gx, gy, gz), 'translucent_crystal');
          } else {
            const col = h >= sp.peakH - 2 ? pal.oriBright(gx, gy, gz) : pal.oriMain(gx, gy, gz);
            g.set(gx, gy, gz, col, 'metallic_forged');
          }
        }
      }
    }
  }

  // 3. Radiant Cinder Crown Ember Core floating inside the hollowed crown circlet (y = 29..36)
  for (let y = 29; y <= 36; y += 1) {
    const dy = (y - 32.5) / 3.8;
    const rLim = Math.max(0.8, 3.2 * Math.sqrt(Math.max(0, 1.0 - dy * dy)));
    for (let z = 16; z <= 23; z += 1) {
      for (let x = 19; x <= 26; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > rLim) continue;
        if (r <= rLim * 0.58) {
          g.set(x, y, z, y >= 32 ? pal.emberWhiteGold(x, y, z) : pal.emberBright(x, y, z), 'emissive_glow');
        } else {
          g.set(x, y, z, pal.emberGold(x, y, z), 'emissive_glow');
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
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    ebonyDark: paint('timber', 0x241612),
    velvetDeep: paint('silk', 0x4a0f18),
    velvetMain: paint('silk', 0x7d1826),
    velvetBright: paint('silk', 0xa62435),

    oriDeep: paint('metal', 0x7a4826),
    oriMain: paint('metal', 0xc98249),
    oriBright: paint('metal', 0xf5be7a),

    rubyMid: paint('glaze', 0xb81c2e),
    rubyBright: paint('glaze', 0xf24455),
    topazBright: paint('glaze', 0xf5be47),

    emberGold: paint('glaze', 0xff7b1a),
    emberBright: paint('glaze', 0xffc84d),
    emberWhiteGold: paint('glaze', 0xfff2b2),
  };

  // 1. Two-tier ceremonial crimson-velvet stepped throne dais grounded flush at y = 0
  buildCrimsonVelvetThroneDais(g, pal);

  // 2. Carved divine-era rose-gold orichalcum reliquary casket, hinges, lock & runes
  buildOrichalcumReliquaryCasket(g, pal);

  // 3. Five-peaked micro-voxel Cinder Crown crest & glowing ember core
  buildFivePeakedCinderCrownCrest(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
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
  min: Object.freeze({ x: -0.285, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.285, y: 0.615, z: 0.24 }),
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
    tag: 'prop_relic_cinder_crown_reliquary',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '神代山铜余烬圣冠匣',
  nameEn: 'Cinder Crown Orichalcum Reliquary',
  lore: '安奉于绯红天鹅绒阶梯宝座上的失落神代玫瑰金山铜雕花圣冠匣，背部配双联山铜合页、正面镶红宝石精密浮雕锁扣与发光神代铭文凹槽，匣顶拱卫五峰微体素余烬王冠徽记与炽金余烬核心。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'sss_rank', 'cinder_crown', 'orichalcum', 'reliquary', 'royal']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 48000,
    declaredVertices: 36000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
