/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p5r_run_weathered_saint_statue.js
 * Session 5 Phase 5 (Wave P5F16 / Seat neon03) standalone Relic V3.2 module:
 * `c10_run_weathered_saint_statue` (pack_c10_ancient_ruins_and_shrines).
 *
 * Sculpted Rain-Smoothed Lantern Saint Statue
 * (`古圣徒石像` / `Rain-Smoothed Lantern Saint Statue`):
 * - Two-tier weathered granite roadside plinth with carved side panels and
 *   creeping forest moss grounded flush at y = 0 across both LOD0 and LOD1
 *   (`stone_ashlar`).
 * - Cloaked stone saint statue with flowing vertical robe drapery, rain-smoothed
 *   featureless face recessed inside a deep cowl hood, lush emerald moss across
 *   the shoulders, and a weathered bronze halo ring (`stone_ashlar` +
 *   `metallic_forged`).
 * - Cupped stone hands cradling a forged-iron pilgrim lantern with tinted
 *   glass walls and a warm glowing wick (`metallic_forged` +
 *   `translucent_crystal` + `emissive_glow`).
 * - Fresh wildflower bouquet and melted beeswax votive candles with warm
 *   glowing flames arranged along the front steps (`stone_ashlar` +
 *   `emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_run_weathered_saint_statue';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const VOXEL_SIZE = 0.03;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 70;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '古圣徒石像',
  nameEn: 'Rain-Smoothed Lantern Saint Statue',
  category: 'relic',
  subCategory: 'wayside_statue',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({ primary: 'weathered_granite', accent: 'forged_iron_lantern' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'statue', 'saint', 'lantern', 'shrine', 'ancient_ruins']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.14, 2.04, 1.14]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.14, 2.04, 1.14]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'saint_pilgrim_lantern',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 1.44, 0.30]),
    minAngleRad: -0.08,
    maxAngleRad: 0.08,
    description: 'Forged-iron pilgrim lantern cradled in the saint statue hands',
  }),
]);

/**
 * Sculpts the two-tier weathered granite roadside plinth with creeping moss
 * grounded strictly flush at gy = 0..14.
 */
function buildWeatheredGranitePlinth(g, pal) {
  const cx = 24;
  const cz = 22;

  // 1. Broad lower roadside stone step (gy = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    const halfW = 17;
    const halfD = 18;
    const oct = 29;
    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > oct) continue;
        const gx = cx + dx;
        const gz = cz + dz + 2;
        const isEdge = Math.abs(dx) >= halfW - 1 || Math.abs(dz) >= halfD - 1 || (Math.abs(dx) + Math.abs(dz) >= oct - 1);
        const isMoss = y === 4 && isEdge && ((gx * 5 + gz * 7) % 5 <= 1);
        const isSeam = (Math.abs(dx) % 6 === 0) || (Math.abs(dz) % 6 === 0);

        let col;
        if (isMoss) {
          col = ((gx + gz) & 1) === 0 ? pal.mossBright(gx, y, gz) : pal.mossDeep(gx, y, gz);
        } else if (y === 0) {
          col = pal.stoneShadow(gx, y, gz);
        } else if (isSeam) {
          col = pal.stoneSeam(gx, y, gz);
        } else {
          col = pal.stoneMain(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'stone_ashlar');
      }
    }
  }

  // 2. Paneled upper granite pedestal & molded plinth cap (gy = 5..14)
  for (let y = 5; y <= 14; y += 1) {
    const isCap = y >= 13;
    const isBaseMold = y === 5;
    const halfSpan = (isCap || isBaseMold) ? 12 : 10;

    for (let dz = -halfSpan; dz <= halfSpan; dz += 1) {
      for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > halfSpan * 1.72) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        // Recessed stone inscription panels on the four faces (gy = 7..11)
        const onFace = Math.abs(dx) === halfSpan || Math.abs(dz) === halfSpan;
        const inPanel = !isCap && !isBaseMold && y >= 7 && y <= 11 && onFace && Math.abs(dx) <= 6 && Math.abs(dz) <= 6;
        if (inPanel && (Math.abs(dx) === halfSpan || Math.abs(dz) === halfSpan)) {
          g.set(gx, y, gz, pal.stoneShadow(gx, y, gz), 'stone_ashlar');
          continue;
        }

        const isMossCap = isCap && y === 14 && (Math.abs(dx) >= 8 || Math.abs(dz) >= 8) && ((gx * 3 + gz * 5) % 4 === 0);
        const col = isMossCap
          ? pal.mossDeep(gx, y, gz)
          : (isCap ? pal.stoneLight(gx, y, gz) : pal.stoneMain(gx, y, gz));
        g.set(gx, y, gz, col, 'stone_ashlar');
      }
    }
  }
}

/**
 * Sculpts the rain-smoothed cloaked saint statue with flowing vertical robe
 * folds, mossy shoulders, deep hooded cowl framing a weathered featureless
 * face, weathered bronze halo, and extended arms cupping the lantern.
 */
function buildSaintStatueAndHalo(g, pal) {
  const cx = 24;
  const cz = 22;

  // 1. Draped stone robe torso & lower column (gy = 15..48)
  for (let y = 15; y <= 48; y += 1) {
    const t = (y - 15) / 33; // 0 at hem -> 1 at shoulders
    // Broad flaring hem -> slender waist -> broad cloaked shoulders
    const rx = t < 0.72
      ? (8.8 - t * 2.4)
      : (7.1 + (t - 0.72) * 11.5);
    const rz = t < 0.72
      ? (7.6 - t * 1.8)
      : (6.3 + (t - 0.72) * 3.8);

    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const ang = Math.atan2(dz, dx);
        // Sculpted vertical robe drapery folds
        const fold = 0.45 * Math.sin(ang * 9 + (y < 32 ? 0.3 : 0));
        const rNorm = Math.hypot(dx / (rx + fold), dz / (rz + fold * 0.6));
        if (rNorm > 1.0) continue;

        const gx = cx + dx;
        const gz = cz + dz;

        // Lush forest moss blanketing the upper shoulders (gy = 45..48)
        const isShoulderMoss = y >= 45 && Math.abs(dx) >= 4 && rNorm >= 0.65;
        const isRainStreak = rNorm >= 0.85 && Math.sin(ang * 13) > 0.72;

        let col;
        if (isShoulderMoss) {
          col = ((gx * 3 + gz * 5 + y) % 3 === 0) ? pal.mossBright(gx, y, gz) : pal.mossDeep(gx, y, gz);
        } else if (isRainStreak) {
          col = pal.stoneRainStreak(gx, y, gz);
        } else {
          col = fold > 0.15 ? pal.stoneLight(gx, y, gz) : (fold < -0.2 ? pal.stoneShadow(gx, y, gz) : pal.stoneMain(gx, y, gz));
        }
        g.set(gx, y, gz, col, 'stone_ashlar');
      }
    }
  }

  // Extra thick moss cushions draping over both stone shoulders (gy = 48..50)
  for (const side of [-1, 1]) {
    for (let dx = 4; dx <= 10; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.hypot((dx - 7) / 3.4, dz / 4.2) > 1.0) continue;
        const gx = cx + side * dx;
        const gz = cz + dz;
        g.set(gx, 49, gz, ((gx + gz) & 1) === 0 ? pal.mossBright(gx, 49, gz) : pal.mossDeep(gx, 49, gz), 'foliage_moss');
        if (Math.hypot((dx - 7) / 2.2, dz / 2.5) <= 1.0) {
          g.set(gx, 50, gz, pal.mossBright(gx, 50, gz), 'foliage_moss');
        }
      }
    }
  }

  // 2. Deep stone cowl hood & rain-smoothed face with subtle hood, brow & nose bevel relief (gy = 49..65)
  const headY = 56.5;
  for (let y = 49; y <= 65; y += 1) {
    const tY = (y - 49) / 16; // 0 neck -> 1 crown peak
    const dy = (y - headY) / 8.0;
    // Slight forward droop peak at the top front rim of the cowl and wider drape at the shoulders
    const hoodRX = tY < 0.25 ? (6.4 - tY * 1.4) : (6.05 - Math.pow(Math.max(0, tY - 0.52) / 0.48, 1.5) * 1.35);
    const hoodRZ = tY < 0.25 ? (6.2 - tY * 0.8) : (6.0 - Math.pow(Math.max(0, tY - 0.55) / 0.45, 1.5) * 1.55);
    const peakZ = Math.sin(Math.min(1, Math.max(0, (tY - 0.45) / 0.5)) * Math.PI) * 1.25;

    for (let dz = -7; dz <= 8; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const ax = Math.abs(dx);
        const effZ = dz - (dz > 0 ? peakZ * (1 - Math.min(1, ax / 6.0)) : 0);
        const dHood = Math.hypot(dx / hoodRX, dy * (y > 60 ? 1.06 : 0.98), effZ / hoodRZ);
        if (dHood > 1.0) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        // Tapered arched hood opening facing +Z (rounded brow arch, narrower chin)
        const faceHalfW = y >= 57
          ? Math.max(1.4, 3.3 - (y - 57) * 0.42)
          : Math.max(1.8, 3.3 - (57 - y) * 0.28);
        const inFaceWindow = dz >= 1 && y >= 51 && y <= 60 && ax <= faceHalfW;

        if (inFaceWindow) {
          // Gently beveled rain-smoothed face plane tucked inside the cowl shadow
          const fX = dx / 2.85;
          const fY = (y - 55.8) / 3.95;
          const browPush = (y === 58 && ax <= 2) ? 0.55 : (y === 57 && ax <= 2 ? 0.30 : 0);
          const nosePush = (dx === 0 && y >= 54 && y <= 57)
            ? (y === 54 ? 0.85 : y === 55 ? 0.95 : y === 56 ? 0.70 : 0.45)
            : 0;
          const cheekRecess = (y >= 55 && y <= 57 && ax >= 2) ? -0.45 : 0;
          const chinTaper = y <= 52 ? -0.55 : 0;
          const faceMaxZ = 3.6 + browPush + nosePush + cheekRecess + chinTaper;
          const dFace = Math.hypot(fX, fY);
          const isSolidFace = dFace <= 1.0 && dz <= faceMaxZ;

          if (isSolidFace) {
            const isEyeShadow = y === 56 && (ax === 1 || ax === 2) && dz >= Math.floor(faceMaxZ - 0.6);
            const isNoseHighlight = dx === 0 && (y === 54 || y === 55) && dz >= Math.floor(faceMaxZ - 0.4);
            const isBrowHighlight = y === 58 && ax <= 1 && dz >= Math.floor(faceMaxZ - 0.4);
            const isRimShadow = dFace >= 0.78 || dz === 1;

            let fCol;
            if (isEyeShadow || isRimShadow) {
              fCol = pal.stoneRainStreak(gx, y, gz);
            } else if (isNoseHighlight || isBrowHighlight) {
              fCol = pal.stoneLight(gx, y, gz);
            } else {
              fCol = pal.faceSmoothed(gx, y, gz);
            }
            g.set(gx, y, gz, fCol, 'stone_ashlar');
          } else {
            g.clear(gx, y, gz);
          }
          continue;
        }

        // Moss cap resting along the crown and upper back ridge of the hood
        const isCrownMoss = (y >= 62 || (y >= 60 && dz <= 0)) && ((gx * 5 + gz * 3 + y) % 3 !== 0);
        // Sculpted beveled cowl rim framing the face
        const isRim = dz >= 1 && y >= 51 && y <= 61 && ax <= faceHalfW + 1.2 && ax > faceHalfW;
        let col;
        if (isCrownMoss) {
          col = ((gx + gz) & 1) === 0 ? pal.mossBright(gx, y, gz) : pal.mossDeep(gx, y, gz);
        } else if (isRim && y >= 58) {
          col = pal.stoneLight(gx, y, gz);
        } else if (isRim) {
          col = pal.stoneSeam(gx, y, gz);
        } else {
          col = dHood >= 0.86 ? pal.stoneLight(gx, y, gz) : pal.stoneMain(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'stone_ashlar');
      }
    }
  }

  // 3. Weathered aged-bronze halo ring anchored behind the saint's hood (z = cz - 5, gy = 50..66)
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    for (const rad of [7.6, 8.4]) {
      const hx = Math.round(cx + Math.cos(ang) * rad);
      const hy = Math.round(57.5 + Math.sin(ang) * rad);
      const hz = cz - 5;
      const isVerdigris = (a % 5 === 0);
      g.set(hx, hy, hz, isVerdigris ? pal.bronzeVerdigris(hx, hy, hz) : pal.bronzeMain(hx, hy, hz), 'metallic_forged');
    }
  }

  // 4. Twin draped stone sleeves & cupped hands extending forward to cradle the lantern (z = 26..35, gy = 34..43)
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 9; step += 1) {
      const ax = Math.round(cx + side * (7.2 - step * 0.42));
      const ay = Math.round(42 - step * 0.55);
      const az = 24 + step;
      const armR = step <= 6 ? 2.4 : 1.7;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dy) > armR) continue;
          const gx = ax + dx;
          const gy = ay + dy;
          const isHand = step >= 7;
          const col = isHand ? pal.faceSmoothed(gx, gy, az) : pal.stoneMain(gx, gy, az);
          g.set(gx, gy, az, col, 'stone_ashlar');
        }
      }
    }
  }
}

/**
 * Sculpts the forged-iron pilgrim lantern held in the saint's cupped hands
 * (`metallic_forged` frame + `translucent_crystal` glass + `emissive_glow` wick).
 */
function buildPilgrimLantern(g, pal) {
  const lx = 24;
  const lz = 34;

  // 1. Iron lantern base plate (gy = 36..37)
  for (let y = 36; y <= 37; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 5) continue;
        g.set(lx + dx, y, lz + dz, pal.ironMain(lx + dx, y, lz + dz), 'metallic_forged');
      }
    }
  }

  // 2. Iron corner cage bars, warm glass walls & glowing lantern flame core (gy = 38..44)
  for (let y = 38; y <= 44; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > 5) continue;

        const gx = lx + dx;
        const gz = lz + dz;
        const isCornerPost = (ax === 3 && az === 2) || (ax === 2 && az === 3) || (ax === 3 && az === 3);
        const isGlassWall = (ax === 3 || az === 3) && !isCornerPost;

        if (isCornerPost) {
          g.set(gx, y, gz, pal.ironMain(gx, y, gz), 'metallic_forged');
        } else if (isGlassWall) {
          g.set(gx, y, gz, pal.lanternGlass(gx, y, gz), 'translucent_crystal');
        } else if (y >= 39 && y <= 43 && Math.hypot(dx, dz, (y - 41) * 0.8) <= 1.75) {
          // Warm glowing pilgrim lantern flame core (`emissive_glow`)
          const col = y === 41 && dx === 0 && dz === 0 ? pal.flameWhiteGold(gx, y, gz) : pal.flameAmber(gx, y, gz);
          g.set(gx, y, gz, col, 'emissive_glow');
        }
      }
    }
  }

  // 3. Stepped iron pyramidal lantern roof cap & top ring (gy = 45..49)
  for (let y = 45; y <= 48; y += 1) {
    const span = Math.max(1, 4 - (y - 45));
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > span + 1) continue;
        const gx = lx + dx;
        const gz = lz + dz;
        g.set(gx, y, gz, y >= 47 ? pal.ironHighlight(gx, y, gz) : pal.ironMain(gx, y, gz), 'metallic_forged');
      }
    }
  }
  g.set(lx, 49, lz, pal.ironHighlight(lx, 49, lz), 'metallic_forged');
}

/**
 * Sculpts the fresh roadside wildflower bouquet and melted beeswax votive
 * candles with warm glowing flames resting at the saint's feet (`gy = 5..18`).
 */
function buildBouquetAndVotiveCandles(g, pal) {
  // 1. Fresh meadow wildflower bouquet wrapped in twine on front-left step (x = 11..19, z = 34..39, gy = 5..9)
  // Stems & twine wrap at rear-left (x = 12..15, z = 37..39, gy = 5..6)
  for (let x = 12; x <= 16; x += 1) {
    for (let z = 36; z <= 39; z += 1) {
      const isTwine = x === 14 && (z === 37 || z === 38);
      g.set(x, 5, z, isTwine ? pal.twineWarm(x, 5, z) : pal.stemGreen(x, 5, z), 'cord_hemp');
      if (isTwine || (x >= 13 && x <= 15 && z === 37)) {
        g.set(x, 6, z, isTwine ? pal.twineWarm(x, 6, z) : pal.stemGreen(x, 6, z), 'cord_hemp');
      }
    }
  }
  // Lush flower heads fanned toward front-right (x = 15..20, z = 33..38, gy = 5..8)
  const blooms = [
    { x: 16, y: 6, z: 35, c: 'blue' },
    { x: 18, y: 6, z: 34, c: 'rose' },
    { x: 17, y: 7, z: 36, c: 'white' },
    { x: 19, y: 6, z: 36, c: 'gold' },
    { x: 15, y: 7, z: 34, c: 'rose' },
    { x: 18, y: 7, z: 35, c: 'blue' },
    { x: 16, y: 6, z: 37, c: 'white' },
  ];
  for (const bl of blooms) {
    g.set(bl.x, bl.y - 1, bl.z, pal.stemGreen(bl.x, bl.y - 1, bl.z), 'foliage_moss');
    const fn = bl.c === 'blue'
      ? pal.flowerBlue
      : (bl.c === 'rose' ? pal.flowerRose : (bl.c === 'gold' ? pal.flowerGold : pal.flowerWhite));
    g.set(bl.x, bl.y, bl.z, fn(bl.x, bl.y, bl.z), 'stone_ashlar');
    g.set(bl.x + 1, bl.y, bl.z, fn(bl.x + 1, bl.y, bl.z), 'stone_ashlar');
    g.set(bl.x, bl.y + 1, bl.z, pal.flowerGold(bl.x, bl.y + 1, bl.z), 'foliage_moss');
  }

  // 2. Melted beeswax votive candles with warm glowing flames (`emissive_glow`) on front-right step & ledge
  const candles = [
    { x: 29, z: 36, y0: 5, h: 6 },
    { x: 32, z: 37, y0: 5, h: 4 },
    { x: 34, z: 35, y0: 5, h: 5 },
    { x: 26, z: 37, y0: 5, h: 3 },
    { x: 16, z: 31, y0: 15, h: 4 },
  ];
  for (const cd of candles) {
    // Melted wax puddle at candle base
    g.set(cd.x - 1, cd.y0, cd.z, pal.waxMelt(cd.x - 1, cd.y0, cd.z), 'wax_seal');
    g.set(cd.x + 1, cd.y0, cd.z, pal.waxMelt(cd.x + 1, cd.y0, cd.z), 'wax_seal');
    // Candle pillar shaft
    for (let dy = 0; dy < cd.h; dy += 1) {
      const gy = cd.y0 + dy;
      g.set(cd.x, gy, cd.z, pal.waxIvory(cd.x, gy, cd.z), 'wax_seal');
      g.set(cd.x + 1, gy, cd.z, pal.waxMelt(cd.x + 1, gy, cd.z), 'wax_seal');
    }
    // Glowing warm candle flame (`emissive_glow`)
    const fy = cd.y0 + cd.h;
    g.set(cd.x, fy, cd.z, pal.flameAmber(cd.x, fy, cd.z), 'emissive_glow');
    g.set(cd.x, fy + 1, cd.z, pal.flameWhiteGold(cd.x, fy + 1, cd.z), 'emissive_glow');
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
    stoneShadow: paint('ashlar', 0x696d6b),
    stoneSeam: paint('ashlar', 0x7a7f7c),
    stoneRainStreak: paint('ashlar', 0x868c88),
    stoneMain: paint('ashlar', 0x9fa4a0),
    stoneLight: paint('ashlar', 0xbac0ba),
    faceSmoothed: paint('plaster', 0xc4c7c0),

    mossDeep: paint('plaster', 0x355e32),
    mossBright: paint('plaster', 0x568c44),

    ironMain: paint('metal', 0x3b4047),
    ironHighlight: paint('metal', 0x5c646e),
    bronzeMain: paint('metal', 0x8f6f40),
    bronzeVerdigris: paint('metal', 0x4f8a7a),

    lanternGlass: paint('glaze', 0xf2d99b),
    flameAmber: paint('glaze', 0xff9424),
    flameWhiteGold: paint('glaze', 0xfff0a6),

    twineWarm: paint('thatch', 0xb89660),
    stemGreen: paint('plaster', 0x3a7a3e),
    flowerBlue: paint('plaster', 0x63a6e6),
    flowerRose: paint('plaster', 0xe6839b),
    flowerWhite: paint('plaster', 0xf7f5ed),
    flowerGold: paint('plaster', 0xf2c94c),

    waxIvory: paint('plaster', 0xf0e6cc),
    waxMelt: paint('plaster', 0xd9ccb0),
  };

  // 1. Weathered granite roadside plinth grounded flush at gy = 0
  buildWeatheredGranitePlinth(g, pal);

  // 2. Rain-smoothed cloaked saint statue with mossy shoulders & bronze halo
  buildSaintStatueAndHalo(g, pal);

  // 3. Forged-iron pilgrim lantern with warm glowing flame cradled in hands
  buildPilgrimLantern(g, pal);

  // 4. Fresh meadow wildflower bouquet & glowing votive candles at the feet
  buildBouquetAndVotiveCandles(g, pal);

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
  min: Object.freeze({ x: -0.525, y: 0, z: -0.555 }),
  max: Object.freeze({ x: 0.525, y: 2.01, z: 0.555 }),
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
    tag: 'prop_relic_statue',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '古圣徒石像',
  nameEn: 'Rain-Smoothed Lantern Saint Statue',
  lore: '林道青苔石座上伫立着面容已被风雨磨平的披袍圣徒石像，肩头与兜帽落满绿苔，脑后悬锈铜光轮，双手稳捧暖光锻铁提灯，脚下摆着新鲜野花束与温暖烛火。',
  category: 'relic',
  domain: 'ancient_ruins_and_shrines',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'statue', 'saint', 'lantern', 'shrine', 'ancient_ruins']),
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
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['stone_ashlar', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
