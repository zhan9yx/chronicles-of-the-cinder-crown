/**
 * @file src/content/packs/settlement_layouts/coastal_and_woodland_bridges/brg_morningstar_covered_timber_bridge.js
 * Morningstar Covered Timber Valley Bridge (`wildflower_meadow` / `alluvial`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (8.20m L x 4.80m H x 3.60m W):
 * - Dressed pale limestone valley abutments with battered wing-walls, dark damp base plinths,
 *   corner quoins, upstream/downstream cutwater prows & sloped flagstone-to-timber approach ramps
 * - Open dressed stone-and-timber valley arch clear beneath the heavy oak floor deck
 * - Honest `1.90m` (38 vox) unobstructed oak plank carriageway with wheel-rut wear & iron tire bands
 * - Classic Kingdom Morningstar covered gallery: cream plaster wainscot panels, dark-oak corner
 *   posts, knee braces, and 4 open arched side viewing bays with diamond-lattice railings per side
 * - Steep pitched terracotta-shingle gabled roof with overhanging eaves, exposed oak rafter tails,
 *   decorative bargeboards, weathered brass ridge cresting & mossy north shingle accents
 * - Hanging brass carriageway lanterns (`emissive_rune` warm amber) suspended cleanly inside
 *   the high ridge portals at `>= 2.20m` clear headroom
 * - Grounded meadow wildflower & grass tufts along limestone abutment toes (zero static fluids)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  finishBridgeHandle,
  hash2,
  lerpColorHex,
  shadeColorHex,
} from './bridge_helpers.js';

export const entryId = 'brg_morningstar_covered_timber_bridge';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'alluvial';
export const POLITY_ID = 'kingdom_morningstar';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'foliage',
  'glass',
  'emissive_rune',
]);

// Honest unobstructed carriageway probe:
// 38 vox clear width (z in [cz-19..cz+18] = 1.90m >= 1.80m!), clear height 44 vox = 2.20m above deck y=22
export const DECK_PROBE = Object.freeze({
  floorYVox: 22,
  xMinOff: -60,
  xMaxOff: 59,
  zMinOff: -19,
  zMaxOff: 18,
  minClearHeightVox: 44,
});

const DECK_Y = 22;
const WALL_Z_INNER = 20; // interior clear half-width 20 vox (cz-19..cz+18 free)
const WALL_Z_OUTER = 24;
const EAVE_Y = 67;
const RIDGE_Y = 93; // ridge crest + brass finial tops at exact y = 95 (4.80m)

function archSoffitY(dx) {
  const halfSpan = 42;
  if (Math.abs(dx) > halfSpan) return -1;
  const u = dx / halfSpan;
  return 6 + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 12); // crown at y = 18
}

function rampTopY(absDx) {
  if (absDx <= 60) return DECK_Y;
  const t = clamp((81 - absDx) / 21, 0, 1);
  return Math.round(3 + t * (DECK_Y - 3));
}

function roofBottomYAtDZ(dzAbs) {
  // Slopes linearly from ridge (dz=0 -> y=90) to outer eaves (dz=35 -> y=63)
  const t = clamp(dzAbs / 35, 0, 1);
  return Math.round(RIDGE_Y - 2 - t * 28);
}

function drawHangingBrassLantern(g, lx, yHook, lz, ironFn, brassFn, glassFn, glowFn) {
  const capTop = yHook - 2;
  // 2-vox thick forged iron chain rod so LOD1 preserves suspension solidly
  g.box(lx - 1, capTop + 1, lz - 1, lx, yHook, lz, ironFn, 'iron');
  // Brass bell hood
  g.box(lx - 2, capTop, lz - 2, lx + 1, capTop, lz + 1, brassFn, 'brass');
  g.box(lx - 3, capTop - 1, lz - 3, lx + 2, capTop - 1, lz + 2, brassFn, 'brass');
  const botY = capTop - 7;
  // 4 corner brass posts
  for (const [ox, oz] of [[-2, -2], [1, -2], [-2, 1], [1, 1]]) {
    g.box(lx + ox, botY, lz + oz, lx + ox, capTop - 2, lz + oz, brassFn, 'brass');
  }
  // Translucent amber panes & 2x2 glowing emissive core (survives LOD1!)
  for (let y = botY + 1; y <= capTop - 2; y += 1) {
    for (let d = -1; d <= 0; d += 1) {
      g.set(lx + d, y, lz + 1, glassFn(lx + d, y, lz + 1), 'glass');
      g.set(lx + d, y, lz - 2, glassFn(lx + d, y, lz - 2), 'glass');
      g.set(lx + 1, y, lz + d, glassFn(lx + 1, y, lz + d), 'glass');
      g.set(lx - 2, y, lz + d, glassFn(lx - 2, y, lz + d), 'glass');
    }
  }
  g.box(lx - 1, botY + 1, lz - 1, lx, capTop - 2, lz, glowFn, 'emissive_rune');
  g.box(lx - 2, botY, lz - 2, lx + 1, botY, lz + 1, brassFn, 'brass');
  g.box(lx - 1, botY - 1, lz - 1, lx, botY - 1, lz, ironFn, 'iron');
}

function drawWildflowerCluster(g, wx, yBase, wz, stemFn, flowerHexA, flowerHexB) {
  g.box(wx - 2, yBase, wz - 2, wx + 2, yBase + 1, wz + 2, stemFn, 'foliage');
  for (let k = 0; k < 4; k += 1) {
    const ang = (k / 4) * Math.PI * 2 + (wx + wz) * 0.13;
    const fx = Math.round(wx + Math.cos(ang) * 2.1);
    const fz = Math.round(wz + Math.sin(ang) * 2.1);
    const fh = 2 + (k & 1);
    for (let dy = 0; dy <= fh; dy += 1) {
      g.set(fx, yBase + 1 + dy, fz, dy === fh ? (k % 2 === 0 ? flowerHexA : flowerHexB) : stemFn(fx, yBase + 1 + dy, fz), 'foliage');
    }
    if (k % 2 === 0) {
      g.set(fx + 1, yBase + 1 + fh, fz, flowerHexA, 'foliage');
    }
  }
}

function buildGrid() {
  const dimX = 172;
  const dimY = 102;
  const dimZ = 80;
  const cx = 86;
  const cz = 40;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..167] = 164 vox = 8.20m
  // y: [0..95]  =  96 vox = 4.80m
  // z: [4..75]  =  72 vox = 3.60m
  const X_MIN = 4;
  const X_MAX = 167;
  const Z_MIN = 4;
  const Z_MAX = 75;
  const Y_MAX = 95;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cohesive Morningstar Kingdom palette (warm cream limestone, rich oak, terracotta shingles, antique brass)
  const limestonePlinth = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7c7b72,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x45453d,
    variation: 0.08,
    seed: 201,
  });
  const limestoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc8bfa8,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x8d846f,
    variation: 0.08,
    seed: 203,
  });
  const limestoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbfb59e,
    plane: 'zy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x837a66,
    variation: 0.08,
    seed: 207,
  });
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xada48e,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x6f6857,
    variation: 0.08,
    seed: 211,
  });
  const quoinCol = paint('ashlar', 0xdcd4bf, { plane: 'xy', courseH: 5, blockW: 6, mortar: true, variance: 0.06 });
  const limePlaster = paint('plaster', 0xe6ddc8, { plane: 'xy', variance: 0.06 });
  const oakDark = paint('timber', 0x4e3522, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.09 });
  const oakMid = paint('timber', 0x7b5231, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.10 });
  const oakDeck = (x, y, z) => {
    const dz = Math.abs(z - (cz - 0.5));
    const wear = Math.abs(dz - 9) < 3 ? 0.88 : 1.0;
    const grain = ((x >> 1) & 1) === 0 ? 0.94 : 1.04;
    const plankSeam = (z % 4) === 0 ? 0.78 : 1.0;
    return shadeColorHex(oakMid(x, y, z), wear * grain * plankSeam);
  };
  const endgrainOak = paint('timber', 0x9b7148, { plane: 'zy', variance: 0.08 });
  const terracottaTile = (x, y, z) => {
    const course = Math.floor(y / 3);
    const stagger = (course & 1) * 3;
    const tileIdx = Math.floor((x + stagger) / 5);
    const isOverlap = (y % 3) === 0;
    const isSeam = ((x + stagger) % 5) === 0;
    const h = hash2(tileIdx, course, 223);
    let col = h < 0.3 ? 0x9c422c : (h < 0.7 ? 0xb55336 : 0xc6643f);
    if (isOverlap) col = shadeColorHex(col, 0.74);
    else if (isSeam) col = shadeColorHex(col, 0.86);
    // Subtle moss streaks along north-facing (-Z) lower shingle rows
    if (z < cz && y < EAVE_Y + 9 && hash2(x >> 2, y >> 2, 227) > 0.76) {
      col = lerpColorHex(col, 0x5c7a3b, 0.48);
    }
    return col;
  };
  const darkIron = paint('metal', 0x33373e, { variance: 0.08 });
  const royalBrass = paint('metal', 0xc99c47, { variance: 0.08 });
  const meadowGrass = (x, y, z) => {
    const v = Math.sin(x * 0.25 + z * 0.21) * 0.5 + 0.5;
    return lerpColorHex(0x416d2b, 0x6c9d3e, v);
  };
  const lanternGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf5d68a : 0xdcb45c;
  const amberGlow = (x, y, z) => {
    const p = Math.sin(y * 0.55 + x * 0.3 + z * 0.3) * 0.5 + 0.5;
    if (p > 0.65) return 0xfff0b2;
    if (p > 0.28) return 0xf8b948;
    return 0xd98223;
  };

  // ---------------------------------------------------------------------------
  // 1. Dressed Limestone Valley Abutments, Wing-Walls, Arched Span & Ramps
  // ---------------------------------------------------------------------------
  for (let x = X_MIN; x <= X_MAX; x += 1) {
    const dx = x - cx;
    const absDx = Math.abs(dx);
    const isApproach = absDx > 60;
    const topH = rampTopY(absDx);
    const soffit = isApproach ? -1 : archSoffitY(dx);

    for (let z = cz - 26; z <= cz + 25; z += 1) {
      const dz = Math.abs(z - (cz - 0.5));
      // Flared stone wing-walls widening along outer approach ramps
      const halfSpanZ = isApproach ? 24 + Math.round(((absDx - 60) / 21) * 5) : 25.5;
      if (dz > halfSpanZ) continue;

      for (let y = 0; y <= topH; y += 1) {
        if (!isApproach && soffit >= 0 && y < soffit) continue;

        const isBasePlinth = y <= 4;
        const isDeckSurface = y === topH;
        const isOuterFace = dz >= halfSpanZ - 1.2;

        if (isDeckSurface) {
          if (dz <= 19.5 && !isApproach) {
            // Smooth oak carriageway plank deck
            const isTireRunner = Math.abs(dz - 9.5) <= 1.0;
            g.set(x, y, z, isTireRunner ? darkIron(x, y, z) : oakDeck(x, y, z), isTireRunner ? 'iron' : 'timber');
          } else if (isApproach && dz <= 19.5) {
            g.set(x, y, z, flagstoneXZ(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, limestoneXY(x, y, z), 'ashlar');
          }
        } else if (isBasePlinth) {
          g.set(x, y, z, limestonePlinth(x, y, z), 'stone');
        } else if (!isApproach && y >= DECK_Y - 3 && dz <= 22) {
          // Exposed heavy oak under-deck longitudinal sills
          g.set(x, y, z, oakDark(x, y, z), 'timber');
        } else if (Math.abs(absDx - 60) <= 1 || Math.abs(absDx - 42) <= 1) {
          g.set(x, y, z, limestoneZY(x, y, z), 'ashlar');
        } else if (isOuterFace && (Math.abs(absDx - 59) <= 3 || Math.abs(absDx - 43) <= 3) && (Math.floor(y / 4) & 1) === 0) {
          g.set(x, y, z, quoinCol(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, limestoneXY(x, y, z), 'ashlar');
        }
      }
    }
  }

  // Grounded 2-vox X-extreme stone approach curbs locking exact 8.20m length at LOD0 & LOD1
  for (const sx of [-1, 1]) {
    const ex0 = sx < 0 ? X_MIN : X_MAX - 1;
    g.box(ex0, 0, cz - 24, ex0 + 1, 2, cz + 23, limestonePlinth, 'stone');
    g.box(ex0, 3, cz - 20, ex0 + 1, 3, cz + 19, flagstoneXZ, 'ashlar');
  }

  // Projecting dressed stone voussoir arch ring & raised royal brass shield keystone
  const archSegs = 54;
  for (let i = 0; i <= archSegs; i += 1) {
    const ang = (i / archSegs) * Math.PI;
    const vx = Math.round(cx + Math.cos(ang) * 42);
    const vy = 6 + Math.round(Math.sin(ang) * 12);
    const isKey = Math.abs(ang - Math.PI * 0.5) < 0.08;
    for (const sz of [-1, 1]) {
      const faceZ = sz > 0 ? cz + 26 : cz - 27;
      const h = isKey ? 4 : 3;
      g.box(vx - 1, vy, faceZ, vx + 1, vy + h, faceZ + (isKey ? sz : 0), isKey ? quoinCol : limestoneXY, 'ashlar');
      if (isKey) {
        g.box(vx - 1, vy + 1, faceZ + sz, vx + 1, vy + 3, faceZ + sz, royalBrass, 'brass');
      }
    }
    // Vaulted timber-and-stone rib lining underneath bridge soffit
    for (let z = cz - 25; z <= cz + 24; z += 1) {
      g.set(vx, vy, z, (i & 1) === 0 ? limestoneXY(vx, vy, z) : oakDark(vx, vy, z), (i & 1) === 0 ? 'stone' : 'timber');
    }
  }

  // Flanking abutment corner buttresses / low cutwaters & approach parapet walls
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 52;
    for (const sz of [-1, 1]) {
      const pz = cz + (sz > 0 ? 28 : -29);
      const zExt = sz > 0 ? Z_MAX : Z_MIN;
      // Continuous battered stone abutment buttress pier + mossy boulder toe grounded strictly at Z_MIN/Z_MAX!
      g.box(bx - 5, 0, Math.min(cz + sz * 24, pz), bx + 5, 5, Math.max(cz + sz * 24, pz), limestonePlinth, 'stone');
      g.box(bx - 4, 0, Math.min(pz, zExt), bx + 4, 1, Math.max(pz, zExt), limestonePlinth, 'stone');
      g.box(bx - 4, 6, Math.min(cz + sz * 24, pz - sz), bx + 4, DECK_Y + 2, Math.max(cz + sz * 24, pz - sz), limestoneXY, 'ashlar');
      g.box(bx - 5, DECK_Y + 3, Math.min(cz + sz * 24, pz), bx + 5, DECK_Y + 4, Math.max(cz + sz * 24, pz), quoinCol, 'ashlar');

      // Sloped dressed-stone wing-wall parapets guiding travelers onto the timber deck
      for (let absDx = 61; absDx <= 79; absDx += 1) {
        const rx = cx + sx * absDx;
        const rTop = rampTopY(absDx);
        const wz = cz + sz * (23 + Math.round(((absDx - 60) / 21) * 4));
        g.box(rx, rTop, wz - 1, rx, rTop + 10, wz + 1, limestoneXY, 'ashlar');
        g.box(rx, rTop + 11, wz - 2, rx, rTop + 12, wz + 2, quoinCol, 'ashlar');
      }
      // Stone entrance bollard finial piers at ramp feet (clamped strictly inside X_MIN..X_MAX)
      const fx = cx + sx * 78;
      const fy = rampTopY(78);
      const fz = cz + sz * 27;
      g.box(fx - 2, 0, fz - 2, fx + 2, fy + 13, fz + 2, limestoneXY, 'ashlar');
      g.box(fx - 3, fy + 14, fz - 3, fx + 3, fy + 15, fz + 3, quoinCol, 'ashlar');
      g.box(fx - 1, fy + 16, fz - 1, fx + 1, fy + 18, fz + 1, royalBrass, 'brass');
    }

    // Meadow grass shoulders & wildflower tufts anchored on continuous abutment bank pads out to Z_MIN/Z_MAX
    for (const sz of [-1, 1]) {
      const gx = cx + sx * 68;
      const gz = cz + sz * 31;
      const zExt = sz > 0 ? Z_MAX : Z_MIN;
      g.box(gx - 8, 0, Math.min(gz - sz * 4, zExt), gx + 8, 2, Math.max(gz - sz * 4, zExt), meadowGrass, 'foliage');
      drawWildflowerCluster(g, gx - 3, 2, clamp(gz, Z_MIN + 2, Z_MAX - 2), meadowGrass, 0xf2c94c, 0xeef3f7);
      drawWildflowerCluster(g, gx + 3, 2, clamp(gz - sz, Z_MIN + 2, Z_MAX - 2), meadowGrass, 0x7aa6e8, 0xf5d66b);
      // Connect grass shoulder seamlessly to stone buttress wing footing
      const bx = cx + sx * 52;
      g.box(Math.min(bx - 4, gx), 0, sz > 0 ? Z_MAX - 3 : Z_MIN, Math.max(bx + 4, gx), 1, sz > 0 ? Z_MAX : Z_MIN + 3, meadowGrass, 'foliage');
    }
  }

  // Heavy exposed transverse oak floor joists jutting beneath outer deck eaves
  for (let dx = -56; dx <= 56; dx += 8) {
    const jx = cx + dx;
    g.box(jx - 1, DECK_Y - 3, cz - 27, jx + 1, DECK_Y - 1, cz + 26, oakDark, 'timber');
    g.box(jx - 1, DECK_Y - 3, cz - 28, jx + 1, DECK_Y - 1, cz - 27, endgrainOak, 'endgrain');
    g.box(jx - 1, DECK_Y - 3, cz + 26, jx + 1, DECK_Y - 1, cz + 27, endgrainOak, 'endgrain');
  }

  // ---------------------------------------------------------------------------
  // 2. Half-Timbered Covered Gallery, Arched Viewing Bays & Lattice Railings
  // ---------------------------------------------------------------------------
  // 6 structural oak bays along [-60 .. +60] (bay width = 20 vox = 1.00m each)
  const postXs = [-60, -40, -20, 0, 20, 40, 60];
  for (const sz of [-1, 1]) {
    const zIn = sz > 0 ? cz + WALL_Z_INNER : cz - WALL_Z_INNER - 1;
    const zOut = sz > 0 ? cz + WALL_Z_OUTER : cz - WALL_Z_OUTER - 1;
    const z0 = Math.min(zIn, zOut);
    const z1 = Math.max(zIn, zOut);
    const zMid = Math.round((z0 + z1) * 0.5);

    // Lower solid sill beam & top plate wall-beam spanning entire gallery
    g.box(cx - 60, DECK_Y + 1, z0, cx + 60, DECK_Y + 4, z1, oakDark, 'timber');
    g.box(cx - 61, EAVE_Y - 3, z0, cx + 61, EAVE_Y + 1, z1, oakDark, 'timber');

    // Cream lime-plaster low wainscot dado panels + oak rail cap
    g.box(cx - 60, DECK_Y + 5, z0 + 1, cx + 60, DECK_Y + 15, z1 - 1, limePlaster, 'plaster');
    g.box(cx - 60, DECK_Y + 16, z0, cx + 60, DECK_Y + 18, z1, oakMid, 'timber');

    // Vertical main oak frame posts (grounding from deck sill right up into eave plate)
    for (const pxOff of postXs) {
      const px = cx + pxOff;
      g.box(px - 2, DECK_Y + 1, z0, px + 2, EAVE_Y + 1, z1, oakDark, 'timber');
      // Subtle iron bolt strap collars at base and header
      g.box(px - 2, DECK_Y + 17, z0 + (sz > 0 ? 3 : 0), px + 2, DECK_Y + 18, z0 + (sz > 0 ? 4 : 1), darkIron, 'iron');
      g.box(px - 2, EAVE_Y - 5, z0 + (sz > 0 ? 3 : 0), px + 2, EAVE_Y - 4, z0 + (sz > 0 ? 4 : 1), darkIron, 'iron');
    }

    // 6 graceful arched open viewing bays with diagonal oak X-braced Howe truss webbing!
    for (let b = 0; b < postXs.length - 1; b += 1) {
      const xL = cx + postXs[b] + 2;
      const xR = cx + postXs[b + 1] - 2;
      const bayMidX = (xL + xR) * 0.5;
      const bayHalf = (xR - xL) * 0.5;

      // Arched timber viewing bay top spandrel cutout (open daylight valley vistas!)
      for (let x = xL; x <= xR; x += 1) {
        const u = (x - bayMidX) / Math.max(1, bayHalf);
        const archY = Math.round(EAVE_Y - 12 + Math.sqrt(Math.max(0, 1 - u * u)) * 8);
        if (archY < EAVE_Y - 3) {
          g.box(x, archY, z0, x, EAVE_Y - 3, z1, oakMid, 'timber');
        }
      }

      // Open diamond-lattice parapet knee-rail inside viewing opening (y=DECK+19..DECK+26)
      // Built 2-vox thick (beam size 1) so LOD1 stays crisp and intact!
      g.box(xL, DECK_Y + 24, zMid, xR, DECK_Y + 25, zMid + 1, oakMid, 'timber');
      drawBeam6(g, xL, DECK_Y + 18, zMid, xL + 7, DECK_Y + 24, zMid, oakDark, 'timber', 1, 1, 1);
      drawBeam6(g, xR - 1, DECK_Y + 18, zMid, xR - 8, DECK_Y + 24, zMid, oakDark, 'timber', 1, 1, 1);

      // Bold angled oak knee-braces framing upper window bay corners (open middle vista!)
      drawBeam6(g, xL, EAVE_Y - 14, zMid, xL + 5, EAVE_Y - 5, zMid, oakDark, 'timber', 1, 1, 1);
      drawBeam6(g, xR - 1, EAVE_Y - 14, zMid, xR - 6, EAVE_Y - 5, zMid, oakDark, 'timber', 1, 1, 1);

      // Cream plaster diamond infill panel in lower wainscot bay center
      g.box(xL + 2, DECK_Y + 6, z0, xR - 2, DECK_Y + 14, z1, limePlaster, 'plaster');
      drawBeam6(g, xL + 1, DECK_Y + 6, z0, Math.round(bayMidX), DECK_Y + 14, z0, oakDark, 'timber', 0, 0, 0);
      drawBeam6(g, xR - 1, DECK_Y + 6, z0, Math.round(bayMidX), DECK_Y + 14, z0, oakDark, 'timber', 0, 0, 0);
      if (sz > 0) {
        drawBeam6(g, xL + 1, DECK_Y + 6, z1, Math.round(bayMidX), DECK_Y + 14, z1, oakDark, 'timber', 0, 0, 0);
        drawBeam6(g, xR - 1, DECK_Y + 6, z1, Math.round(bayMidX), DECK_Y + 14, z1, oakDark, 'timber', 0, 0, 0);
      }
    }
  }

  // Overhead interior oak tie-beams & king-posts across every post pair (clear height >= 2.20m!)
  for (const pxOff of postXs) {
    const px = cx + pxOff;
    const isPortal = Math.abs(pxOff) === 60;
    // Tie-beam underside sits at EAVE_Y + 1 = 68 (46 vox = 2.30m clear above DECK_Y = 22!)
    g.box(px - 2, EAVE_Y + 1, cz - WALL_Z_OUTER, px + 2, EAVE_Y + 4, cz + WALL_Z_OUTER - 1, oakDark, 'timber');
    // King-post rising from tie-beam center to ridge beam
    g.box(px - 2, EAVE_Y + 5, cz - 2, px + 2, RIDGE_Y - 3, cz + 1, oakDark, 'timber');
    // Diagonal queen struts supporting mid-roof rafters
    drawBeam6(g, px - 1, EAVE_Y + 7, cz - 1, px - 1, EAVE_Y + 16, cz - 14, oakMid, 'timber', 2, 1, 1);
    drawBeam6(g, px - 1, EAVE_Y + 7, cz, px - 1, EAVE_Y + 16, cz + 13, oakMid, 'timber', 2, 1, 1);

    // Cream lime-plaster gable tympanums closing both West and East portal gables heroically!
    if (isPortal) {
      for (let dzAbs = 0; dzAbs <= WALL_Z_OUTER; dzAbs += 1) {
        const topRoof = roofBottomYAtDZ(dzAbs);
        if (topRoof <= EAVE_Y + 4) continue;
        for (const sz of [-1, 1]) {
          const gz = sz > 0 ? cz + dzAbs - 1 : cz - dzAbs;
          if (dzAbs <= 1) {
            g.box(px - 1, EAVE_Y + 4, cz - 1, px + 1, topRoof, cz, oakDark, 'timber');
          } else {
            g.box(px - 1, EAVE_Y + 4, gz, px + 1, topRoof, gz, limePlaster, 'plaster');
          }
        }
      }
      // Subtle brass sunburst crest medallion centered on outer gable tympanum!
      const sxOut = pxOff < 0 ? px - 2 : px + 2;
      g.box(sxOut, EAVE_Y + 9, cz - 4, sxOut, EAVE_Y + 15, cz + 3, royalBrass, 'brass');
      g.box(sxOut, EAVE_Y + 10, cz - 3, sxOut, EAVE_Y + 14, cz + 2, amberGlow, 'emissive_rune');
      // Corner arch portal gable knee braces framing entry cleanly ABOVE 2.20m clear headroom!
      for (const sz of [-1, 1]) {
        drawBeam6(g, px - 1, EAVE_Y + 1, cz + sz * 21, px - 1, EAVE_Y + 7, cz + sz * 15, oakDark, 'timber', 2, 1, 1);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Steep Pitched Terracotta-Shingle Gabled Roof, Exposed Rafters & Brass Ridge
  // ---------------------------------------------------------------------------
  // Continuous heavy ridge beam running entire roof overhang length
  g.box(X_MIN + 1, RIDGE_Y - 4, cz - 2, X_MAX - 1, RIDGE_Y - 1, cz + 1, oakDark, 'timber');

  // Exposed oak rafter tails projecting beneath overhanging terracotta eaves
  for (let x = X_MIN + 4; x <= X_MAX - 4; x += 6) {
    for (const sz of [-1, 1]) {
      drawLine6(g, x, RIDGE_Y - 3, cz, x, EAVE_Y - 4, cz + sz * 32, oakDark, 'timber', 0.9);
      // Exposed cut oak endgrain on rafter tail tips
      const rz = clamp(cz + sz * 33, Z_MIN + 2, Z_MAX - 2);
      g.box(x - 1, EAVE_Y - 5, rz, x + 1, EAVE_Y - 4, rz, endgrainOak, 'endgrain');
    }
  }

  // Layered pitched terracotta-shingle roof shell (3-4 vox thick, watertight, Z_MIN..Z_MAX = 3.60m!)
  for (let x = X_MIN + 1; x <= X_MAX - 1; x += 1) {
    const isBargeboard = x <= X_MIN + 3 || x >= X_MAX - 3;
    for (let dzAbs = 0; dzAbs <= 35; dzAbs += 1) {
      const yUnder = roofBottomYAtDZ(dzAbs);
      const yTop = yUnder + 3;
      for (const sz of [-1, 1]) {
        const z = sz > 0 ? cz + dzAbs : cz - 1 - dzAbs;
        if (z < Z_MIN || z > Z_MAX) continue;
        for (let y = yUnder; y <= yTop; y += 1) {
          if (isBargeboard && y < yTop) {
            g.set(x, y, z, oakDark(x, y, z), 'timber');
          } else if (y === yUnder) {
            g.set(x, y, z, oakDark(x, y, z), 'timber');
          } else {
            g.set(x, y, z, terracottaTile(x, y, z), 'tile');
          }
        }
      }
    }
  }

  // Weathered brass ridge cap & twin ornate finials reaching exact Y_MAX = 95 (4.80m!)
  for (let x = X_MIN + 1; x <= X_MAX - 1; x += 1) {
    const isCrestTooth = (x % 8) < 2;
    g.box(x, RIDGE_Y, cz - 2, x, RIDGE_Y + 1, cz + 1, royalBrass, 'brass');
    if (isCrestTooth && x > X_MIN + 8 && x < X_MAX - 8) {
      g.box(x, RIDGE_Y + 2, cz - 1, x, RIDGE_Y + 2, cz, royalBrass, 'brass');
    }
  }
  // Bold 2x2 ridge finials crowning both West and East gable peaks cleanly at exact Y_MAX = 95
  for (const fx of [X_MIN + 2, X_MAX - 3]) {
    g.box(fx - 1, RIDGE_Y, cz - 2, fx + 2, RIDGE_Y + 1, cz + 1, royalBrass, 'brass');
    g.box(fx, RIDGE_Y + 2, cz - 1, fx + 1, Y_MAX, cz, royalBrass, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 4. Hanging Brass Carriageway Lanterns (Portal Peaks + High Interior Ridge!)
  // ---------------------------------------------------------------------------
  // Suspended cleanly from interior ridge tie-beam junctions (bottom y=67 -> 2.25m clear!)
  for (const lxOff of [-40, 0, 40]) {
    const lx = cx + lxOff;
    g.box(lx - 1, 79, cz - 1, lx, RIDGE_Y - 4, cz, ironFnSafe(darkIron), 'iron');
    drawHangingBrassLantern(g, lx, 78, cz, darkIron, royalBrass, lanternGlass, amberGlow);
  }
  // Pair of warm exterior carriageway lanterns hanging prominently under outer gable eaves
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 72;
    g.box(lx - 1, 79, cz - 1, lx, RIDGE_Y - 4, cz, darkIron, 'iron');
    drawHangingBrassLantern(g, lx, 78, cz, darkIron, royalBrass, lanternGlass, amberGlow);
  }

  return g;
}

function ironFnSafe(fn) {
  return fn;
}

export function buildSurfaceSpans() {
  const deckTopM = +((DECK_Y + 1) * VOXEL_SIZE_METERS).toFixed(4);
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_west_ramp`,
      minX: -4.1,
      maxX: -3.0,
      minZ: -0.95,
      maxZ: 0.95,
      topY: 0.65,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_deck_west`,
      minX: -3.0,
      maxX: 0.0,
      minZ: -0.95,
      maxZ: 0.95,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_deck_east`,
      minX: 0.0,
      maxX: 3.0,
      minZ: -0.95,
      maxZ: 0.95,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_ramp`,
      minX: 3.0,
      maxX: 4.1,
      minZ: -0.95,
      maxZ: 0.95,
      topY: 0.65,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBridgeHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.12,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '晨辉陶瓦廊木谷桥',
  nameEn: 'Morningstar Covered Timber Bridge',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  deckProbe: DECK_PROBE,
  buildVisual,
  build,
});

export default entry;
