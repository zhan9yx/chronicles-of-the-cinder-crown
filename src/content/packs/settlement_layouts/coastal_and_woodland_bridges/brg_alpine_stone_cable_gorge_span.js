/**
 * @file src/content/packs/settlement_layouts/coastal_and_woodland_bridges/brg_alpine_stone_cable_gorge_span.js
 * Alpine Stone Cable Gorge Span (`alpine_snowpeak` / `snow_divide`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (8.40m L x 4.80m H x 3.40m W):
 * - High-altitude snow-dusted frost-granite cliff abutments, anchor blocks & twin monumental
 *   Ironthorn suspension pylons reaching exact `4.80m` (`y = 95`)
 * - Crenellated dark-slate gothic pylon portals (`>= 1.60m` wide x `>= 2.25m` clear height!),
 *   forged-iron saddle housings, dry frost icicles (`ice` solid crystal teeth beneath rock ledges),
 *   and natural wind-drifted `snow` caps on flat ledges and pylon cornices
 * - Thick 2-vox forged-iron catenary suspension cables (`forged_metal` + alternating `iron` clamps)
 *   tied back to heavy stone deadman anchors & linked to the deck via crisp 2-vox vertical suspender rods
 * - Heavy weathered alpine larch plank deck (`1.70m` = 34 vox unobstructed width >= `1.60m`!)
 *   with iron edge curb box-girders, diagonal cross-braced wind ties & drifted kerb snow edges
 * - Blue-flame Ironthorn pass beacons (`emissive_rune` ice-blue cobalt flames in black-iron cages)
 *   flanking pylon shoulders and crowning both stone portal peaks (zero static fluids!)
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
  hash3,
  lerpColorHex,
  shadeColorHex,
} from './bridge_helpers.js';

export const entryId = 'brg_alpine_stone_cable_gorge_span';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'forged_metal',
  'iron',
  'brass',
  'timber',
  'endgrain',
  'snow',
  'ice',
  'glass',
  'emissive_rune',
]);

const DECK_Y = 26; // 1.35m deck surface elevation
const PYLON_X_OFF = 48; // Twin monumental granite pylons at cx-48 and cx+48
const ANCHOR_X_OFF = 77; // Outer rock deadman anchor blocks at cx-77 and cx+77
const CABLE_Z_OFF = 21; // Cables slung strictly outside 1.70m clear walkway!

// Honest unobstructed larch carriageway probe:
// 34 vox clear width (z in [cz-17..cz+16] = 1.70m >= 1.60m!), clear height 45 vox = 2.25m above deck y=26
export const DECK_PROBE = Object.freeze({
  floorYVox: DECK_Y,
  xMinOff: -56,
  xMaxOff: 55,
  zMinOff: -17,
  zMaxOff: 16,
  minClearHeightVox: 45,
});

function mainCableY(dx) {
  const abs = Math.abs(dx);
  if (abs <= PYLON_X_OFF) {
    // Graceful catenary dipping from pylon saddles (y=80) down to midspan (y=48)
    const u = abs / PYLON_X_OFF;
    return Math.round(48 + u * u * 32);
  }
  // Taut diagonal back-stay dropping cleanly to outer rock deadman anchors (y=26)
  const t = clamp((abs - PYLON_X_OFF) / (ANCHOR_X_OFF - PYLON_X_OFF), 0, 1);
  return Math.round(80 - t * 54);
}

function approachTopY(absDx) {
  if (absDx <= PYLON_X_OFF + 8) return DECK_Y;
  const t = clamp((83 - absDx) / 27, 0, 1);
  return Math.round(3 + t * (DECK_Y - 3));
}

function drawBlueFlameBeacon(g, bx, yBase, bz, ironFn, forgedFn, brassFn, glassFn, flameFn, maxY) {
  // Heavy black-iron Ironthorn brazier basket bowl solidly seated at yBase
  g.box(bx - 3, yBase, bz - 3, bx + 2, yBase + 1, bz + 2, forgedFn, 'forged_metal');
  g.box(bx - 2, yBase + 2, bz - 2, bx + 1, yBase + 2, bz + 1, brassFn, 'brass');
  g.box(bx - 3, yBase + 2, bz - 3, bx + 2, yBase + 4, bz + 2, ironFn, 'iron');
  // Hollow upper basket framing vivid glowing ice-blue pass flame
  g.clearBox(bx - 2, yBase + 3, bz - 2, bx + 1, yBase + 4, bz + 1);
  // 4 forged corner prongs anchored solidly down to the solid bowl rim (yBase + 1!)
  for (const [ox, oz] of [[-3, -3], [2, -3], [-3, 2], [2, 2]]) {
    g.box(bx + ox, yBase + 1, bz + oz, bx + ox, Math.min(maxY, yBase + 9), bz + oz, forgedFn, 'forged_metal');
  }
  // Luminous blue-flame core seated solidly onto the brass base bed (yBase + 2!), filling cage brightly!
  const flameTop = Math.min(maxY, yBase + 10);
  g.box(bx - 2, yBase + 3, bz - 1, bx + 1, Math.min(maxY, yBase + 7), bz, (x, y, z) => flameFn(x, y, z, (y - yBase) / 8), 'emissive_rune');
  g.box(bx - 1, yBase + 2, bz - 2, bx, Math.min(maxY, yBase + 7), bz + 1, (x, y, z) => flameFn(x, y, z, (y - yBase) / 8), 'emissive_rune');
  g.box(bx - 1, Math.min(maxY, yBase + 8), bz - 1, bx, flameTop, bz, (x, y, z) => flameFn(x, y, z, 0.96), 'emissive_rune');
  // Translucent frost-glass wind shields anchored cleanly around flame base rim
  for (let y = yBase + 3; y <= yBase + 5; y += 1) {
    g.set(bx - 2, y, bz - 2, glassFn(bx - 2, y, bz - 2), 'glass');
    g.set(bx + 1, y, bz + 1, glassFn(bx + 1, y, bz + 1), 'glass');
  }
}

function drawIcicle(g, ix, yTop, iz, len, iceFn) {
  for (let dy = 0; dy <= len; dy += 1) {
    const y = yTop - dy;
    if (y < 4) break;
    g.set(ix, y, iz, iceFn(ix, y, iz), 'ice');
    if (dy < Math.ceil(len * 0.72)) {
      g.set(ix + 1, y, iz, iceFn(ix + 1, y, iz), 'ice');
      g.set(ix, y, iz + 1, iceFn(ix, y, iz + 1), 'ice');
    }
  }
}

function buildGrid() {
  const dimX = 176;
  const dimY = 102;
  const dimZ = 76;
  const cx = 88;
  const cz = 38;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..171] = 168 vox = 8.40m
  // y: [0..95]  =  96 vox = 4.80m
  // z: [4..71]  =  68 vox = 3.40m
  const X_MIN = 4;
  const X_MAX = 171;
  const Z_MIN = 4;
  const Z_MAX = 71;
  const Y_MAX = 95;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cohesive Ironthorn alpine granite, snow, frost-ice, weathered larch & ice-blue flame palette
  const cliffGranite = (x, y, z) => {
    const strata = Math.sin(y * 0.14 + Math.cos(x * 0.08 + z * 0.09) * 1.4) * 0.5 + 0.5;
    const base = lerpColorHex(0x474f58, 0x76808a, strata * 0.65 + hash3(x >> 1, y >> 1, z >> 1, 401) * 0.35);
    return y < 6 ? shadeColorHex(base, 0.78) : base;
  };
  const graniteXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6f7782,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x3b4149,
    variation: 0.09,
    seed: 409,
  });
  const graniteZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x636b75,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x343a42,
    variation: 0.09,
    seed: 419,
  });
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7e858f,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x454b54,
    variation: 0.08,
    seed: 421,
  });
  const larchPlank = (x, y, z) => {
    const seam = (x % 4) === 0 ? 0.76 : 1.0;
    const tone = (Math.floor(x / 4) & 1) === 0 ? 0.94 : 1.05;
    const wear = Math.abs(z - (cz - 0.5)) < 8 ? 1.06 : 0.90;
    return shadeColorHex(0x7c5b40, seam * tone * wear);
  };
  const endgrainLarch = paint('timber', 0x9c7858, { plane: 'zy', variance: 0.08 });
  const forgedSteel = paint('metal', 0x4d5664, { variance: 0.09 });
  const blackIron = paint('metal', 0x262b33, { variance: 0.08 });
  const ironthornBrass = paint('metal', 0xb69558, { variance: 0.08 });
  const snowCol = (x, y, z) => {
    const shimmer = hash3(x >> 1, y >> 1, z >> 1, 431) * 0.06;
    return lerpColorHex(0xd4e2ee, 0xebf3fa, 0.45 + shimmer);
  };
  const iceCol = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x96d9f2 : 0x62b4d8;
  const blueGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x6ecaff : 0x3582c8;
  const blueFlame = (x, y, z, t = 0.5) => {
    if (t > 0.72) return 0xcff5ff;
    if (t > 0.34) return 0x4cb8ff;
    return 0x1a68c8;
  };

  // ---------------------------------------------------------------------------
  // 1. Snow-Dusted Granite Cliff Abutments, Cutwaters & Deadman Cable Anchors
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const xInner = cx + sx * (PYLON_X_OFF - 6);
    const xOuter = sx < 0 ? X_MIN : X_MAX;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let x = x0; x <= x1; x += 1) {
      const absDx = Math.abs(x - cx);
      const topH = approachTopY(absDx);

      for (let z = Z_MIN; z <= Z_MAX; z += 1) {
        const dz = Math.abs(z - (cz - 0.5));
        const maxZHalf = absDx > 66 ? 25 + Math.round(((83 - absDx) / 17) * 5) : 30.5;
        if (dz > maxZHalf) continue;
        if (absDx > 78 && dz > 22) continue;

        for (let y = 0; y <= topH; y += 1) {
          const isDeck = y === topH && dz <= 18;
          const isOuterSnow = y === topH && dz >= 21 && hash2(x >> 1, z >> 1, 443) > 0.25;
          if (isDeck) {
            g.set(x, y, z, flagstoneXZ(x, y, z), 'ashlar');
          } else if (isOuterSnow) {
            g.set(x, y, z, snowCol(x, y, z), 'snow');
          } else if (y < 6 || dz >= 27) {
            g.set(x, y, z, cliffGranite(x, y, z), 'stone');
          } else if (Math.abs(absDx - PYLON_X_OFF) <= 1) {
            g.set(x, y, z, graniteZY(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, graniteXY(x, y, z), 'ashlar');
          }
        }
      }
    }

    // Sloped dressed-stone ramp parapets with snow caps & stepped exterior pilasters along outer approaches
    for (const sz of [-1, 1]) {
      for (let absDx = PYLON_X_OFF + 10; absDx <= 80; absDx += 1) {
        const rx = cx + sx * absDx;
        const rTop = approachTopY(absDx);
        const pz = cz + sz * 21;
        g.box(rx, rTop, pz - 1, rx, rTop + 9, pz + 1, graniteXY, 'ashlar');
        if (absDx % 8 === 0) {
          g.box(rx - 1, rTop - 2, pz + (sz > 0 ? 1 : -2), rx + 1, rTop + 10, pz + (sz > 0 ? 2 : -1), cliffGranite, 'stone');
        }
        if (hash2(absDx, sz, 457) > 0.35) {
          g.box(rx, rTop + 10, pz - 1, rx, rTop + 11, pz + 1, snowCol, 'snow');
        }
      }

      // Massive stone deadman anchor blocks receiving the taut back-stay suspension cables!
      const ax = cx + sx * ANCHOR_X_OFF;
      const az = cz + sz * CABLE_Z_OFF;
      const aTop = approachTopY(ANCHOR_X_OFF);
      g.box(ax - 4, 2, az - 4, ax + 3, aTop + 18, az + 3, graniteXY, 'ashlar');
      g.box(ax - 5, aTop + 19, az - 5, ax + 4, aTop + 21, az + 4, forgedSteel, 'forged_metal');
      g.box(ax - 3, aTop + 22, az - 3, ax + 2, aTop + 23, az + 2, snowCol, 'snow');
      // Brass bolt plate collar where back-stay cable dives into stone anchor
      g.box(ax - 2, 24, az - 2, ax + 1, 27, az + 1, ironthornBrass, 'brass');
    }

    // Dry solid icicles hanging beneath rocky cliff corbels + recessed granite drainage weep arches for deep AO!
    for (const sz of [-1, 1]) {
      const iz = cz + sz * 27;
      for (let k = -6; k <= 6; k += 4) {
        const ix = cx + sx * (PYLON_X_OFF - 2) + k;
        drawIcicle(g, ix, 18, iz, 6 + (Math.abs(k) % 4), iceCol);
      }
      // Carved masonry buttress recess niches along outer cliff abutment wall
      const nx = cx + sx * 62;
      const nz = sz > 0 ? cz + 29 : cz - 30;
      g.clearBox(nx - 4, 4, sz > 0 ? nz - 1 : nz, nx + 4, 15, sz > 0 ? nz + 2 : nz + 1);
      g.box(nx - 5, 16, sz > 0 ? nz - 2 : nz - 1, nx + 5, 17, sz > 0 ? nz + 2 : nz + 2, graniteXY, 'ashlar');
      g.box(nx - 4, 18, sz > 0 ? nz - 1 : nz - 1, nx + 4, 18, sz > 0 ? nz + 2 : nz + 1, snowCol, 'snow');
    }

    // Grounded 2-vox ramp approach threshold locking exact X_MIN/X_MAX (zero detached pebble!)
    const ex0 = sx < 0 ? X_MIN : X_MAX - 1;
    g.box(ex0, 0, cz - 20, ex0 + 1, 2, cz + 19, cliffGranite, 'stone');
    g.box(ex0, 3, cz - 18, ex0 + 1, 3, cz + 17, flagstoneXZ, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Twin Monumental Ironthorn Granite Suspension Pylons (`Y_MAX = 95 = 4.80m!`)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const px = cx + sx * PYLON_X_OFF;

    for (const sz of [-1, 1]) {
      const pz = cz + sz * 24;
      // Tall battered granite tower legs with carved iron bands & recessed watch-slit coffers!
      for (let y = 2; y <= 84; y += 1) {
        const halfX = y > 72 ? 4 : y > 54 ? 5 : y > 34 ? 6 : 7;
        const halfZ = y > 72 ? 4 : y > 54 ? 5 : 6;
        // Clamp inner Z face strictly outside clear deck corridor (cz-17..cz+16)
        const zA = sz > 0 ? Math.max(cz + 17, pz - halfZ) : Math.max(Z_MIN, pz - halfZ);
        const zB = sz > 0 ? Math.min(Z_MAX, pz + halfZ) : Math.min(cz - 18, pz + halfZ);
        const isBand = y === 36 || y === 56 || y === 76;
        g.box(px - halfX, y, zA, px + halfX, y, zB, isBand ? blackIron : (Math.abs(y % 12) < 2 ? graniteZY : graniteXY), isBand ? 'iron' : 'ashlar');
      }
      // Recessed gothic narrow slit coffer along outer pylon shaft face for authentic depth & AO
      const cofferZ = sz > 0 ? Math.min(Z_MAX - 1, pz + 5) : Math.max(Z_MIN, pz - 5);
      g.clearBox(px - 1, 40, cofferZ - 1, px + 1, 52, cofferZ + 1);
      g.clearBox(px - 1, 60, cofferZ - 1, px + 1, 70, cofferZ + 1);
      g.box(px - 2, 54, cofferZ - 1, px + 2, 55, cofferZ + 1, ironthornBrass, 'brass');

      // Stepped outer shoulder buttress wing reinforcing pylon lateral thrust out to exact Z_MIN / Z_MAX!
      for (let y = 2; y <= 58; y += 1) {
        const proj = Math.max(1, Math.round((1 - y / 60) * 5));
        const bz = sz > 0 ? Math.min(Z_MAX, pz + 6 + proj) : Math.max(Z_MIN, pz - 6 - proj);
        const z0 = Math.min(pz + sz * 4, bz);
        const z1 = Math.max(pz + sz * 4, bz);
        g.box(px - 3, y, z0, px + 3, y, z1, cliffGranite, 'stone');
      }
      // Solid grounded stone pylon buttress footing reaching exact Z_MIN / Z_MAX (zero mid-gorge pebble!)
      const zFoot = sz > 0 ? Z_MAX - 1 : Z_MIN;
      g.box(px - 4, 0, zFoot, px + 4, 3, zFoot + 1, cliffGranite, 'stone');
      g.box(px - 3, 4, zFoot, px + 3, 4, zFoot + 1, snowCol, 'snow');

      // Natural snow drift caps perched on pylon shoulder ledges & cornice bands
      g.box(px - 5, 57, sz > 0 ? cz + 25 : cz - 31, px + 5, 58, sz > 0 ? cz + 30 : cz - 26, snowCol, 'snow');
      g.box(px - 6, 37, sz > 0 ? cz + 27 : cz - 32, px + 6, 38, sz > 0 ? cz + 31 : cz - 28, snowCol, 'snow');

      // Forged-steel cable saddle housing at y = 78..83 receiving catenary cables
      const cabZ = cz + sz * CABLE_Z_OFF;
      g.box(px - 5, 78, cabZ - 3, px + 5, 83, cabZ + 2, forgedSteel, 'forged_metal');
      g.box(px - 4, 83, cabZ - 2, px + 4, 84, cabZ + 1, ironthornBrass, 'brass');

      // Towering blue-flame Ironthorn pass beacons crowning all 4 pylon corners (exact Y_MAX = 95!)
      drawBlueFlameBeacon(g, px, 85, pz, blackIron, forgedSteel, ironthornBrass, blueGlass, blueFlame, Y_MAX);
      // 2-vox top cap guarantee for exact LOD1 peak height survival
      g.box(px - 1, Y_MAX - 1, pz - 1, px, Y_MAX, pz, (x, y, z) => blueFlame(x, y, z, 0.96), 'emissive_rune');
    }

    // High gothic pointed granite portal cross-bridge tying twin pylon legs (`y = 75..81` -> clear >= 2.40m!)
    g.box(px - 5, 75, cz - 22, px + 5, 81, cz + 21, graniteXY, 'ashlar');
    // Subtle dark-iron spiked crenellation bar & snow cornice across portal top
    g.box(px - 5, 82, cz - 20, px + 5, 84, cz + 19, blackIron, 'iron');
    g.box(px - 4, 84, cz - 14, px + 4, 85, cz + 13, snowCol, 'snow');
    // Center portal raised brass crest shield & Ironthorn spike finial
    g.box(px - 6, 75, cz - 3, px + 6, 80, cz + 2, ironthornBrass, 'brass');
    g.box(px - 1, 86, cz - 1, px + 1, 90, cz, forgedSteel, 'forged_metal');
    // Pointed arch spandrel stone haunches kept cleanly above y=72 so full 1.70m x 2.25m portal stays unobstructed
    for (const sz of [-1, 1]) {
      drawBeam6(g, px - 2, 72, cz + sz * 18, px - 2, 75, cz + sz * 14, graniteZY, 'ashlar', 4, 1, 1);
      // Dry frost icicles beneath outer portal lintel cornice (bottom stays strictly above y = 71)
      drawIcicle(g, px + sx * 5, 75, cz + sz * 11, 3, iceCol);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Thick 2-Vox Forged-Iron Catenary Suspension Cables & Vertical Suspenders
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const cabZ = cz + sz * CABLE_Z_OFF;

    // Continuous 2-vox thick forged-iron catenary main cable + back-stay cables anchored to deadman blocks!
    const segs = 78;
    let prevX = -ANCHOR_X_OFF;
    let prevY = mainCableY(prevX);
    for (let i = 1; i <= segs; i += 1) {
      const t = i / segs;
      const dx = -ANCHOR_X_OFF + t * (ANCHOR_X_OFF * 2);
      const y = mainCableY(dx);
      const alt = Math.floor(i / 3) % 2 === 0;
      drawBeam6(
        g,
        cx + prevX, prevY, cabZ - 1,
        cx + dx, y, cabZ - 1,
        alt ? forgedSteel : blackIron,
        alt ? 'forged_metal' : 'iron',
        1, 1, 1
      );
      prevX = dx;
      prevY = y;
    }

    // Secondary lower forged-iron handrail tension rope
    drawBeam6(g, cx - PYLON_X_OFF, DECK_Y + 17, cabZ - 1, cx + PYLON_X_OFF, DECK_Y + 17, cabZ - 1, blackIron, 'iron', 1, 1, 1);

    // Crisp 2-vox vertical iron suspender rods & brass clamp collars every 12 vox
    for (let dx = -36; dx <= 36; dx += 12) {
      const rx = cx + dx;
      const topY = mainCableY(dx);
      drawBeam6(g, rx - 1, topY, cabZ - 1, rx - 1, DECK_Y - 1, cabZ - 1, forgedSteel, 'forged_metal', 1, 0, 1);
      // Brass collar sockets top and bottom for jewel-like mechanical contrast
      g.box(rx - 1, topY - 1, cabZ - 2, rx + 1, topY + 2, cabZ + 1, ironthornBrass, 'brass');
      g.box(rx - 1, DECK_Y + 1, cabZ - 2, rx + 1, DECK_Y + 3, cabZ + 1, ironthornBrass, 'brass');

      // Diagonal stiffening iron X-braces along railing zone between suspenders (2-vox crisp!)
      if (dx <= 24) {
        drawBeam6(g, rx, DECK_Y + 2, cabZ - 1, rx + 11, DECK_Y + 16, cabZ - 1, blackIron, 'iron', 1, 0, 1);
        drawBeam6(g, rx + 11, DECK_Y + 2, cabZ - 1, rx, DECK_Y + 16, cabZ - 1, forgedSteel, 'forged_metal', 1, 0, 1);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Heavy Weathered Alpine Larch Plank Deck (`1.70m` Clear Width!) & Curb Girders
  // ---------------------------------------------------------------------------
  for (let dx = -PYLON_X_OFF - 6; dx <= PYLON_X_OFF + 6; dx += 1) {
    const x = cx + dx;
    const isFloorBeam = ((dx + 60) % 12) === 0;

    // Heavy black-iron box girder curbs flanking the larch walkway deck
    for (const sz of [-1, 1]) {
      const fz = cz + sz * 19;
      g.box(x, DECK_Y - 3, fz - 1, x, DECK_Y + 2, fz + 1, blackIron, 'iron');
      g.box(x, DECK_Y - 2, fz + sz, x, DECK_Y - 1, fz + sz, forgedSteel, 'forged_metal');
      // Subtle snow dusting along outer railing kerb shoulders (strictly outside clear walkway cz-17..cz+16)
      if (Math.abs(dx) < PYLON_X_OFF - 4 && hash2(x >> 1, sz, 467) > 0.42) {
        g.set(x, DECK_Y + 1, sz > 0 ? cz + 17 : cz - 18, snowCol(x, DECK_Y + 1, sz > 0 ? cz + 17 : cz - 18), 'snow');
      }
    }

    // Solid weathered alpine larch plank deck (2-vox thick base for LOD1)
    for (let z = cz - 17; z <= cz + 16; z += 1) {
      g.set(x, DECK_Y - 1, z, blackIron(x, DECK_Y - 1, z), 'iron');
      g.set(x, DECK_Y, z, larchPlank(x, DECK_Y, z), 'timber');
    }

    // Heavy transverse under-deck floor beams & protruding larch endgrain outriggers
    if (isFloorBeam) {
      g.box(x - 1, DECK_Y - 5, cz - 22, x + 1, DECK_Y - 2, cz + 21, forgedSteel, 'forged_metal');
      g.box(x - 1, DECK_Y - 4, cz - 23, x + 1, DECK_Y - 2, cz - 22, endgrainLarch, 'endgrain');
      g.box(x - 1, DECK_Y - 4, cz + 21, x + 1, DECK_Y - 2, cz + 22, endgrainLarch, 'endgrain');
    } else if (((dx + 60) % 6) === 0) {
      g.box(x, DECK_Y - 3, cz - 19, x, DECK_Y - 2, cz + 18, blackIron, 'iron');
    }
  }

  // Under-deck iron arch truss wind-brace connecting twin cliff abutments cleanly below deck!
  for (const sz of [-1, 1]) {
    const fz = cz + sz * 19;
    drawBeam6(g, cx - PYLON_X_OFF + 4, 8, fz - 1, cx - 20, DECK_Y - 3, fz - 1, forgedSteel, 'forged_metal', 1, 2, 1);
    drawBeam6(g, cx + PYLON_X_OFF - 4, 8, fz - 1, cx + 20, DECK_Y - 3, fz - 1, forgedSteel, 'forged_metal', 1, 2, 1);
    // Longitudinal iron keel stringers & stepped granite corbel dentils beneath deck curb
    g.box(cx - PYLON_X_OFF + 4, DECK_Y - 4, cz + sz * 11, cx + PYLON_X_OFF - 4, DECK_Y - 2, cz + sz * 12, blackIron, 'iron');
    for (let dx = -PYLON_X_OFF + 6; dx <= PYLON_X_OFF - 6; dx += 6) {
      g.box(cx + dx - 1, DECK_Y - 5, sz > 0 ? cz + 18 : cz - 21, cx + dx + 1, DECK_Y - 3, sz > 0 ? cz + 21 : cz - 18, graniteXY, 'ashlar');
    }
  }
  // Diagonal under-deck lateral wind X-bracing between outer floor beams
  for (let dx = -36; dx < 36; dx += 12) {
    drawBeam6(g, cx + dx, DECK_Y - 4, cz - 18, cx + dx + 12, DECK_Y - 4, cz + 17, blackIron, 'iron', 1, 1, 1);
    drawBeam6(g, cx + dx, DECK_Y - 4, cz + 17, cx + dx + 12, DECK_Y - 4, cz - 18, forgedSteel, 'forged_metal', 1, 1, 1);
  }

  return g;
}

export function buildSurfaceSpans() {
  const deckTopM = +((DECK_Y + 1) * VOXEL_SIZE_METERS).toFixed(4);
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_west_approach`,
      minX: -4.2,
      maxX: -2.7,
      minZ: -0.85,
      maxZ: 0.85,
      topY: 0.75,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_deck_west`,
      minX: -2.7,
      maxX: 0.0,
      minZ: -0.85,
      maxZ: 0.85,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_deck_east`,
      minX: 0.0,
      maxX: 2.7,
      minZ: -0.85,
      maxZ: 0.85,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_approach`,
      minX: 2.7,
      maxX: 4.2,
      minZ: -0.85,
      maxZ: 0.85,
      topY: 0.75,
      bottomY: 0.2,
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
    heightGroundShade: 0.13,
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
  name: '霜脊花岗悬索峡桥',
  nameEn: 'Alpine Stone Cable Gorge Span',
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
