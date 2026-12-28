/**
 * @file src/content/packs/settlement_layouts/regional_farmsteads_and_livestock_pens/frm_ironthorn_timber_caravan_stables.js
 * Ironthorn Timber Caravan Stables (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (8.40m W x 6.20m H x 6.60m D -> 168 x 124 x 132 vox):
 * - Snowy alpine granite apron with drifted snowbanks & cleared flagstone central mount lane
 * - Heavy saddle-notched dark pine timber 3-bay mount stable on battered granite plinth
 * - Wide open central archway (2.00m clear) with dressed timber arch spandrel & hayloft hoist dormer
 * - Timber stall dividers with wrought-iron upper bars, folded wool horse blankets & dry oat manger boxes
 * - Twin carved alpine saddle stands with fur-trimmed saddles & brass stirrups
 * - Steep slate gable roof buried beneath wind-sculpted snowdrifts, curled eave cornices & iron snow guards
 * - Projecting forged iron horseshoe sign & warm glowing brass entrance lanterns (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawDryTimberTrough,
  drawHangingLantern,
  drawRoundPost,
  drawSaddleStand,
  finishFarmsteadHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './farmstead_helpers.js';

export const entryId = 'frm_ironthorn_timber_caravan_stables';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed central mount archway
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'snow',
  'soil',
  'iron',
  'brass',
  'fabric',
  'fur',
  'emissive_rune',
]);

// Clear 40 vox (2.00m) central mount archway running straight from south apron deep into central aisle
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -20, // cx = 88 -> x in [68..107]
  xMaxOff: 19,
  minClearHeightVox: 50, // y = 3..52 (2.50m clear mount headroom under archway!)
  zMinOff: -22, // z = 48..135
  zMaxOff: 65,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_ironthorn_snow_entry_apron',
    kind: 'walkway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.1, y: 0.0, z: 1.8 }, max: { x: 1.1, y: 0.15, z: 3.3 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_ironthorn_central_aisle',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.0, y: 0.0, z: -1.8 }, max: { x: 1.0, y: 0.15, z: 1.8 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_ironthorn_west_stall',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.4, y: 0.0, z: -1.8 }, max: { x: -1.2, y: 0.15, z: 1.5 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_ironthorn_east_stall',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: 1.2, y: 0.0, z: -1.8 }, max: { x: 3.4, y: 0.15, z: 1.5 } }),
    topY: 0.15,
  }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'frm_ironthorn_oat_manger_west',
    kind: 'manger',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    forbidStaticWater: true,
    capacityL: 120,
    floorY: 0.4,
    rimY: 0.75,
    spillRimY: 0.75,
    maxFillY: 0.7,
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0.15, z: -1.8 }),
      max: Object.freeze({ x: -1.7, y: 0.75, z: -1.2 }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'frm_ironthorn_oat_manger_west_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -2.45, y: 0.75, z: -1.5 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'frm_ironthorn_oat_manger_east',
    kind: 'manger',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    forbidStaticWater: true,
    capacityL: 120,
    floorY: 0.4,
    rimY: 0.75,
    spillRimY: 0.75,
    maxFillY: 0.7,
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: 1.7, y: 0.15, z: -1.8 }),
      max: Object.freeze({ x: 3.2, y: 0.75, z: -1.2 }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'frm_ironthorn_oat_manger_east_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 2.45, y: 0.75, z: -1.5 }),
      }),
    ]),
  }),
]);

function drawHorseshoeSign(g, sx, yTop, sz, ironFn, brassFn, woodFn) {
  // Forged horizontal scroll bracket projecting cleanly off front-left timber post (outside x:[68..107]!)
  g.box(sx - 1, yTop, sz - 8, sx + 1, yTop + 2, sz + 5, ironFn, 'iron');
  drawBeam6(g, sx, yTop - 7, sz - 8, sx, yTop + 1, sz + 1, ironFn, 'iron', 1, 1, 1);
  // Twin vertical hanger links connecting bracket down to hanging wooden backing plaque
  g.box(sx, yTop - 4, sz - 2, sx + 1, yTop, sz - 1, ironFn, 'iron');
  g.box(sx, yTop - 4, sz + 2, sx + 1, yTop, sz + 3, ironFn, 'iron');
  // Bright pale-trimmed oak backing plaque so the dark forged horseshoe silhouette pops unmistakably!
  g.box(sx - 1, yTop - 16, sz - 4, sx + 1, yTop - 4, sz + 5, woodFn, 'endgrain');
  g.box(sx - 1, yTop - 17, sz - 5, sx + 1, yTop - 16, sz + 6, brassFn, 'brass');
  g.box(sx - 1, yTop - 4, sz - 5, sx + 1, yTop - 3, sz + 6, brassFn, 'brass');
  // Sculpted proud U-shaped forged iron horseshoe on BOTH left (-X) and right (+X) plaque faces
  const cy = yTop - 10;
  const cz = sz + 0.5;
  for (let a = -Math.PI * 0.22; a <= Math.PI * 1.22; a += 0.22) {
    const py = Math.round(cy + Math.sin(a) * 4.2);
    const pz = Math.round(cz + Math.cos(a) * 3.8);
    g.box(sx - 2, py, pz, sx + 2, py + 1, pz + 1, ironFn, 'iron');
    // Brass nail dots
    if (Math.abs(Math.sin(a * 3)) > 0.85) {
      g.set(sx - 2, py, pz, brassFn(sx - 2, py, pz), 'brass');
      g.set(sx + 2, py, pz, brassFn(sx + 2, py, pz), 'brass');
    }
  }
}

function buildGrid() {
  const dimX = 176;
  const dimY = 128;
  const dimZ = 140;
  const cx = 88;
  const cz = 70;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..171] = 168 vox = 8.40m, y: [0..123] = 124 vox = 6.20m, z: [4..135] = 132 vox = 6.60m
  const xMin = 4;
  const xMax = 171;
  const zMin = 4;
  const zMax = 135;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural painters (strictly valid paint() presets)
  const granite = paint('ashlar', 0x525760, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.085 });
  const graniteFlat = paint('ashlar', 0x626872, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.08 });
  const frostAshlar = paint('ashlar', 0x8e96a1, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 });
  const pineLog = paint('timber', 0x4e3726, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.085 });
  const pineDark = paint('timber', 0x3b281b, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.08 });
  const pineFloor = paint('timber', 0x5d422d, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });
  const pineEndgrain = paint('endgrain', 0xa67e4f, { variance: 0.085 });
  const strawShavings = paint('endgrain', 0xc29e58, { variance: 0.09 });
  const alpineSlate = paint('tile', 0x363e4a, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 });
  const snowCol = (x, y, z) => {
    const n = hash3(x >> 2, y >> 1, z >> 2, 941);
    return lerpColorHex(0xcbd9e8, 0xf2f6fb, n);
  };
  const stallSoil = (x, y, z) => lerpColorHex(0x4c3f34, 0x665546, hash2(x >> 1, z >> 1, 947));
  const ironCol = paint('metal', 0x2c3037, { variance: 0.075 });
  const brassCol = paint('metal', 0xd5a43e, { variance: 0.07 });
  const crimsonWool = paint('silk', 0x8e2932, { variance: 0.075 });
  const cobaltWool = paint('silk', 0x2a456e, { variance: 0.075 });
  const oatSack = paint('silk', 0xb69c6d, { variance: 0.07 });
  const saddleLeather = paint('fur', 0x5c321c, { variance: 0.08 });
  const saddleShearling = paint('fur', 0xd5ccba, { variance: 0.07 });
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.55 + y * 0.42 + z * 0.52) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a5 : p > 0.28 ? 0xffba38 : 0xe07420;
  };

  // ---------------------------------------------------------------------------
  // 1. Snowy Alpine Granite Apron & Cleared Central Mount Track (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      g.set(x, 0, z, granite(x, 0, z), 'stone');
      const isInside = x >= 20 && x <= 155 && z >= 26 && z <= 104;
      const isEntryTrack = x >= 66 && x <= 109 && z >= 96;
      if (isInside) {
        g.set(x, 1, z, stallSoil(x, 1, z), 'soil');
        const isAisle = x >= 66 && x <= 109;
        if (isAisle) {
          g.set(x, 2, z, (z % 8 === 0) ? stallSoil(x, 2, z) : graniteFlat(x, 2, z), (z % 8 === 0) ? 'soil' : 'ashlar');
        } else {
          const shavings = hash2(x >> 1, z >> 1, 953) > 0.42;
          g.set(x, 2, z, shavings ? strawShavings(x, 2, z) : pineFloor(x, 2, z), shavings ? 'endgrain' : 'timber');
        }
      } else if (isEntryTrack) {
        g.set(x, 1, z, granite(x, 1, z), 'stone');
        const rut = Math.abs(x - 75) <= 2 || Math.abs(x - 100) <= 2;
        g.set(x, 2, z, rut ? stallSoil(x, 2, z) : graniteFlat(x, 2, z), rut ? 'soil' : 'ashlar');
      } else {
        g.set(x, 1, z, granite(x, 1, z), 'stone');
        g.set(x, 2, z, snowCol(x, 2, z), 'snow');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, granite, 'stone');

  // Organic asymmetric perimeter snowdrifts & peeking alpine granite corner boulders (clamped!)
  for (const [dx, dz, rx, rz, h] of [
    [15, 121, 9, 7, 3], [159, 121, 9, 7, 3], [16, 16, 9, 6, 3], [158, 16, 9, 6, 3],
    [40, 118, 12, 5, 2], [136, 118, 12, 5, 2],
  ]) {
    for (let z = Math.max(zMin, dz - rz); z <= Math.min(zMax, dz + rz); z += 1) {
      for (let x = Math.max(xMin, dx - rx); x <= Math.min(xMax, dx + rx); x += 1) {
        const d = Math.hypot((x - dx) / rx, (z - dz) / rz);
        if (d > 1.0) continue;
        const soft = Math.min(h, Math.max(1, Math.round(h * (1 - d))));
        for (let dy = 1; dy <= soft; dy += 1) {
          if (g.inBounds(x, 2 + dy, z)) g.set(x, 2 + dy, z, snowCol(x, 2 + dy, z), 'snow');
        }
      }
    }
  }
  // Peeking alpine granite boulders nestled in outer snowdrifts for rich ground silhouette
  for (const [bx, bz] of [[14, 122], [160, 122], [15, 15], [159, 15]]) {
    g.box(bx - 3, 3, bz - 2, bx + 3, 7, bz + 2, granite, 'stone');
    g.box(bx - 2, 8, bz - 1, bx + 2, 9, bz + 1, snowCol, 'snow');
  }

  // ---------------------------------------------------------------------------
  // 2. Heavy Saddle-Notched Pine Timber 3-Bay Mount Stable Shell
  // ---------------------------------------------------------------------------
  // Battered alpine granite foundation plinth (x: 16..159, z: 22..106)
  g.box(16, 2, 22, 159, 10, 29, granite, 'stone'); // rear wall plinth
  g.box(16, 2, 22, 24, 10, 106, granite, 'stone'); // west wall plinth
  g.box(151, 2, 22, 159, 10, 106, granite, 'stone'); // east wall plinth
  g.box(16, 2, 98, 63, 10, 106, granite, 'stone'); // front-left plinth (clearing x:68..107!)
  g.box(112, 2, 98, 159, 10, 106, granite, 'stone'); // front-right plinth
  // Frosted stone cap ledges along plinth top
  g.box(15, 10, 21, 160, 11, 29, frostAshlar, 'ashlar');
  g.box(15, 10, 21, 25, 11, 107, frostAshlar, 'ashlar');
  g.box(150, 10, 21, 160, 11, 107, frostAshlar, 'ashlar');
  g.box(15, 10, 97, 63, 11, 107, frostAshlar, 'ashlar');
  g.box(112, 10, 97, 160, 11, 107, frostAshlar, 'ashlar');

  // Horizontal interlocking pine log walls (rear, west, east, front wings) up to y = 52
  for (let y = 12; y <= 52; y += 1) {
    const isCourse = (y - 12) % 4 === 0;
    const toneFn = isCourse ? pineDark : pineLog;
    // Rear wall (-Z)
    g.box(17, y, 24, 158, y, 28, toneFn, 'timber');
    // West & East walls
    g.box(18, y, 24, 22, y, 104, toneFn, 'timber');
    g.box(153, y, 24, 157, y, 104, toneFn, 'timber');
    // Front wing flanking walls (keeping central archway x:[68..107] 100% open!)
    g.box(18, y, 100, 62, y, 104, toneFn, 'timber');
    g.box(113, y, 100, 157, y, 104, toneFn, 'timber');
    // Saddle-notched projecting corner log ends (`endgrain` signature alpine motif!)
    if (!isCourse) {
      for (const [cxLog, czLog] of [[18, 25], [157, 25], [18, 103], [157, 103]]) {
        g.box(cxLog - 3, y, czLog - 2, cxLog + 3, y, czLog + 2, pineLog, 'timber');
        g.box(cxLog - 2, y, czLog - 3, cxLog + 2, y, czLog + 3, pineLog, 'timber');
        g.box(cxLog - 4, y, czLog - 1, cxLog - 4, y, czLog + 1, pineEndgrain, 'endgrain');
        g.box(cxLog + 4, y, czLog - 1, cxLog + 4, y, czLog + 1, pineEndgrain, 'endgrain');
        g.box(cxLog - 1, y, czLog - 4, cxLog + 1, y, czLog - 4, pineEndgrain, 'endgrain');
        g.box(cxLog - 1, y, czLog + 4, cxLog + 1, y, czLog + 4, pineEndgrain, 'endgrain');
      }
    }
  }

  // Heavy central archway posts (x: 61..67 and x: 108..114 -> clear archway x:[68..107] = 40 vox = 2.00m!)
  for (const [px0, px1] of [[61, 67], [108, 114]]) {
    g.box(px0, 2, 98, px1, 11, 108, frostAshlar, 'ashlar');
    g.box(px0, 12, 99, px1, 62, 107, pineDark, 'timber');
    // Keep iron tie-bands strictly flush on the inner archway side so x:[68..107] stays 100% clear!
    g.box(px0, 22, 98, px1, 24, 108, ironCol, 'iron');
    g.box(px0, 46, 98, px1, 48, 108, ironCol, 'iron');
  }
  // Curved dressed timber arch header above y = 53 (leaving y = 3..52 completely unobstructed!)
  g.box(61, 56, 98, 114, 62, 108, pineDark, 'timber');
  g.box(60, 58, 97, 115, 61, 109, frostAshlar, 'ashlar');
  // Diagonal arch spandrel knee brackets strictly inside y >= 53!
  drawBeam6(g, 66, 53, 100, 74, 57, 100, pineDark, 'timber', 1, 1, 6);
  drawBeam6(g, 108, 53, 100, 100, 57, 100, pineDark, 'timber', 1, 1, 6);
  // Central forged iron crest keystone above arch
  g.box(cx - 3, 55, 108, cx + 2, 62, 110, ironCol, 'iron');
  g.box(cx - 1, 57, 110, cx, 60, 111, brassCol, 'brass');

  // Front shuttered stable ventilation windows flanking the archway (with snow sills!)
  for (const [wx0, wx1] of [[34, 48], [127, 141]]) {
    g.clearBox(wx0, 28, 99, wx1, 42, 105);
    g.box(wx0 - 2, 26, 98, wx1 + 2, 27, 106, frostAshlar, 'ashlar');
    g.box(wx0 - 2, 43, 98, wx1 + 2, 44, 106, frostAshlar, 'ashlar');
    g.box(wx0 - 1, 28, 105, wx1 + 1, 29, 106, snowCol, 'snow'); // snow ledge on sill
    for (let x = wx0 + 3; x <= wx1 - 3; x += 4) {
      g.box(x, 28, 102, x + 1, 42, 103, ironCol, 'iron'); // wrought iron window bars
    }
    g.box(wx0 - 4, 28, 105, wx0 - 2, 42, 105, pineDark, 'timber');
    g.box(wx1 + 2, 28, 105, wx1 + 4, 42, 105, pineDark, 'timber');
  }

  // Rear elevation (-Z): twin iron-barred windows + alpine firewood shelter lean-to!
  for (const [wx0, wx1] of [[42, 58], [118, 134]]) {
    g.clearBox(wx0, 28, 23, wx1, 42, 29);
    g.box(wx0 - 2, 26, 22, wx1 + 2, 27, 30, frostAshlar, 'ashlar');
    g.box(wx0 - 1, 28, 22, wx1 + 1, 29, 23, snowCol, 'snow');
    for (let x = wx0 + 3; x <= wx1 - 3; x += 4) {
      g.box(x, 28, 25, x + 1, 42, 26, ironCol, 'iron');
    }
  }
  // Covered rear firewood lean-to stacked cleanly between windows (x: 68..108, z: 12..23)
  for (const lx of [70, 105]) {
    g.box(lx, 2, 12, lx + 2, 24, 15, pineDark, 'timber');
    drawBeam6(g, lx, 22, 13, lx, 28, 24, pineDark, 'timber', 2, 1, 1);
  }
  g.box(68, 26, 10, 109, 29, 23, alpineSlate, 'tile');
  g.box(68, 30, 10, 109, 32, 22, snowCol, 'snow');
  for (let y = 3; y <= 18; y += 3) {
    for (let x = 74; x <= 102; x += 4) {
      if (y > 12 && x > 92) continue;
      g.box(x, y, 14, x + 2, y + 2, 21, pineLog, 'timber');
      g.box(x, y, 13, x + 2, y + 2, 14, pineEndgrain, 'endgrain');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Steep Snow-Draped Slate Roof + Projecting Hayloft Hoist Dormer
  // ---------------------------------------------------------------------------
  // Gable triangle walls at West & East ends matched EXACTLY to ySlate roof slope (zero gaps!)
  for (let z = 24; z <= 104; z += 1) {
    const dz = Math.abs(z - 64);
    const roofY = Math.round(114 - Math.pow(dz / 50, 1.02) * 57) - 1;
    if (roofY > 52) {
      g.box(18, 52, z, 22, roofY, z, pineLog, 'timber');
      g.box(153, 52, z, 157, roofY, z, pineLog, 'timber');
    }
  }
  // Side gable shuttered hayloft vents & vertical alpine truss framing (breaks flat side slabs!)
  for (const [gx, dir] of [[17, -1], [158, 1]]) {
    g.box(gx, 66, 56, gx + dir, 82, 72, pineDark, 'timber');
    g.box(gx, 68, 58, gx, 80, 70, strawShavings, 'endgrain'); // recessed warm loft slats!
    for (let z = 60; z <= 68; z += 4) {
      g.box(gx + dir, 68, z, gx + dir, 80, z + 1, ironCol, 'iron');
    }
    g.box(gx + dir, 64, 54, gx + dir, 66, 74, frostAshlar, 'ashlar');
    g.box(gx + dir, 66, 54, gx + dir, 67, 74, snowCol, 'snow');
    // Diagonal timber king-post truss bracing on upper gable
    drawBeam6(g, gx, 52, 34, gx, 64, 55, pineDark, 'timber', 1, 1, 1);
    drawBeam6(g, gx, 52, 94, gx, 64, 73, pineDark, 'timber', 1, 1, 1);
    // Decorative iron tie-rod star anchors bolted flush onto lower log walls
    for (const tz of [44, 84]) {
      g.box(gx, 30, tz - 2, gx, 36, tz + 2, ironCol, 'iron');
      g.box(gx, 32, tz - 1, gx, 34, tz + 1, brassCol, 'brass');
    }
  }
  // Eave plates & heavy tie rafters (front plate split strictly outside archway x:[68..107]!)
  g.box(12, 50, 20, 163, 55, 25, pineDark, 'timber');
  g.box(12, 50, 103, 67, 55, 108, pineDark, 'timber');
  g.box(108, 50, 103, 163, 55, 108, pineDark, 'timber');
  g.box(61, 53, 103, 114, 55, 108, pineDark, 'timber');

  // Steep alpine slate pitched roof (x: [8..167], z: [14..114], ridge z=64, y=114 -> eave underside y>=55 over archway!)
  for (let z = 14; z <= 114; z += 1) {
    const dz = Math.abs(z - 64);
    const t = dz / 50;
    const ySlate = Math.round(114 - Math.pow(t, 1.02) * 57);
    for (let x = 8; x <= 167; x += 1) {
      // Slate shingle deck (3 vox thick)
      for (let dy = 0; dy < 3; dy += 1) {
        const py = ySlate - dy;
        if (!g.inBounds(x, py, z)) continue;
        g.set(x, py, z, dy === 2 ? pineDark(x, py, z) : alpineSlate(x, py, z), dy === 2 ? 'timber' : 'tile');
      }
      // Sculpted alpine snow blanket on upper slopes & irregular scalloped drifts exposing rich dark slate along lower eaves!
      const edgeDrop = Math.sin(x * 0.095) * 6 + Math.cos(x * 0.21 + 1.4) * 3;
      const snowLine = 31 + edgeDrop;
      if (dz < snowLine) {
        const snowH = dz < 16 ? 3 : 2;
        for (let dy = 1; dy <= snowH; dy += 1) {
          const py = ySlate + dy;
          if (g.inBounds(x, py, z)) g.set(x, py, z, snowCol(x, py, z), 'snow');
        }
      }
      // Iron snow-guard bar anchored directly onto lower dark-slate eaves
      if (dz === 43 && x >= 16 && x <= 159) {
        g.set(x, ySlate + 1, z, ironCol(x, ySlate + 1, z), 'iron');
        g.set(x, ySlate + 2, z, ironCol(x, ySlate + 2, z), 'iron');
      }
    }
  }
  // Snow-capped central roof ridge & twin forged iron/brass alpine finials reaching exact y = 123 (6.20m!)
  g.box(8, 114, 61, 167, 117, 67, snowCol, 'snow');
  for (const fx of [18, 157]) {
    g.box(fx - 2, 114, 62, fx + 1, 118, 65, ironCol, 'iron');
    g.box(fx - 1, 119, 63, fx, 123, 64, brassCol, 'brass');
  }
  g.box(cx - 2, 114, 62, cx + 1, 119, 65, ironCol, 'iron');
  g.box(cx - 1, 120, 63, cx, 123, 64, brassCol, 'brass');

  // Projecting Front Gable Hayloft Hood & Hoist Beam above central archway (z: 104..116, y: 63..102)
  g.box(68, 63, 102, 107, 94, 111, pineLog, 'timber');
  g.box(74, 65, 111, 101, 88, 112, pineDark, 'timber'); // boarded double loft doors
  g.box(87, 65, 112, 88, 88, 112, ironCol, 'iron');
  for (const hy of [70, 82]) {
    g.box(75, hy, 112, 82, hy + 1, 113, ironCol, 'iron');
    g.box(93, hy, 112, 100, hy + 1, 113, ironCol, 'iron');
  }
  // Dormer pitched roof + thick snow cap
  for (let x = 62; x <= 113; x += 1) {
    const dx = Math.abs(x - cx);
    const py = Math.round(107 - dx * 0.65);
    g.box(x, py - 2, 102, x, py, 116, alpineSlate, 'tile');
    g.box(x, py + 1, 102, x, py + 3, 117, snowCol, 'snow');
  }
  // Projecting hoist cathead beam + iron pulley wheel
  g.box(cx - 2, 92, 110, cx + 1, 95, 121, pineEndgrain, 'endgrain');
  g.box(cx - 1, 85, 118, cx, 92, 120, ironCol, 'iron');
  g.box(cx - 2, 82, 117, cx + 1, 85, 121, brassCol, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Interior 3-Bay Mount Stalls, Dividers, Oat Mangers & Saddle Stands
  // ---------------------------------------------------------------------------
  // Stall dividers separating front & rear side stalls (strictly outside central aisle x:[68..107]!)
  for (const [sx0, sx1, blanketFn] of [
    [23, 62, crimsonWool],
    [113, 152, cobaltWool],
  ]) {
    // Low plank partition divider at z = 62..64
    g.box(sx0, 3, 62, sx1, 20, 64, pineLog, 'timber');
    // Wrought-iron upper grille bars above plank wall
    for (let x = sx0 + 4; x <= sx1 - 4; x += 4) {
      g.box(x, 21, 63, x + 1, 31, 63, ironCol, 'iron');
    }
    g.box(sx0, 31, 62, sx1, 33, 64, pineEndgrain, 'endgrain');
    // Aisle-side low stall gate cheek post (clearing x:[68..107]!)
    const postX = sx0 < 80 ? 62 : 112;
    drawRoundPost(g, postX, 63, 3, 42, 2.0, pineDark, pineEndgrain);
    g.box(postX - 2, 43, 61, postX + 2, 44, 65, brassCol, 'brass');
    // Folded horse blanket draped cleanly over divider rail!
    g.box(sx0 + 10, 22, 60, sx0 + 24, 34, 66, blanketFn, 'fabric');
    g.box(sx0 + 10, 22, 60, sx0 + 24, 24, 66, brassCol, 'brass');
  }

  // Twin Dry Oat Manger Boxes in rear stalls (closed shells, initialMass: 0, ZERO water!)
  drawDryTimberTrough(g, 24, 3, 34, 54, 46, {
    legHeight: 4,
    basinHeight: 9,
    wallThick: 2,
    woodFn: pineLog,
    endFn: pineEndgrain,
    strapFn: ironCol,
  });
  drawDryTimberTrough(g, 121, 3, 34, 151, 46, {
    legHeight: 4,
    basinHeight: 9,
    wallThick: 2,
    woodFn: pineLog,
    endFn: pineEndgrain,
    strapFn: ironCol,
  });

  // Twin Alpine Saddle Stands tucked inside the front side bays (clear of central aisle!)
  drawSaddleStand(g, 42, 3, 81, pineDark, pineEndgrain, saddleLeather, saddleShearling, brassCol, false);
  drawSaddleStand(g, 132, 3, 81, pineDark, pineEndgrain, saddleLeather, saddleShearling, brassCol, false);

  // Stacked dry oat burlap sacks tucked neatly inside rear corner stalls
  for (const [bx, bz] of [[28, 52], [146, 52]]) {
    g.box(bx - 4, 3, bz - 4, bx + 4, 10, bz + 4, oatSack, 'fabric');
    g.box(bx - 3, 11, bz - 3, bx + 3, 13, bz + 3, oatSack, 'fabric');
    g.box(bx - 3, 10, bz - 3, bx + 3, 10, bz + 3, ironCol, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 5. Forged Iron Horseshoe Sign & Warm Brass Entrance Lanterns (`emissive_rune`)
  // ---------------------------------------------------------------------------
  // Iron Horseshoe Sign mounted cleanly on left-of-archway pier (pushed slightly proud for immediate silhouette pop!)
  drawHorseshoeSign(g, 54, 50, 114, ironCol, brassCol, pineEndgrain);

  // Twin glowing brass entrance lanterns flanking the grand archway (strictly outside x:[68..107]!)
  for (const lx of [60, 115]) {
    g.box(lx - 1, 42, 106, lx + 1, 45, 113, ironCol, 'iron');
    drawHangingLantern(g, lx, 33, 112, 43, {
      frameFn: brassCol,
      frameMat: 'brass',
      capFn: ironCol,
      capMat: 'iron',
      glowFn: lanternGlow,
      halfW: 2,
      halfH: 3,
      chainMat: 'brass',
    });
  }
  // Twin warm interior stall lanterns suspended from full-span ceiling tie-beams anchored into both log walls!
  for (const [lx, lz] of [[42, 54], [134, 54]]) {
    g.box(lx - 2, 50, 24, lx + 2, 54, 104, pineDark, 'timber');
    drawHangingLantern(g, lx, 42, lz, 51, {
      frameFn: brassCol,
      frameMat: 'brass',
      capFn: ironCol,
      capMat: 'iron',
      glowFn: lanternGlow,
      halfW: 2,
      halfH: 2,
      chainMat: 'iron',
    });
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishFarmsteadHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}
