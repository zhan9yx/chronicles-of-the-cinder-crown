/**
 * @file src/content/packs/settlement_layouts/regional_farmsteads_and_livestock_pens/frm_sunspire_oasis_camel_corral_and_shade.js
 * Sunspire Oasis Camel Corral & Shade (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (8.20m W x 6.00m H x 7.00m D -> 164 x 120 x 140 vox):
 * - Warm canyon sandstone apron with wind-rippled golden sand drifts & limestone-turquoise entry runner
 * - Battered ochre mudbrick oasis corral walls with rounded adobe merlons, projecting timber rain-scuppers & tile friezes
 * - Wide pointed Moorish entry archway (2.00m clear) framed by twin gate towers with brass crescent finials
 * - Sweeping crimson-and-saffron striped canvas shade canopy over lashed timber poles & guy-ropes
 * - Dry carved cream limestone watering trough (`initialMass: 0`, ZERO static water!) & dry glazed amphorae
 * - Woven saddle-bag stack, rolled rugs, potted oasis date palms & glowing pierced brass lanterns (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawGlazedJar,
  drawHangingLantern,
  drawOasisPalmPlanter,
  drawRoundPost,
  finishFarmsteadHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './farmstead_helpers.js';

export const entryId = 'frm_sunspire_oasis_camel_corral_and_shade';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed pointed oasis arch
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'sand',
  'timber',
  'foliage',
  'iron',
  'brass',
  'fabric',
  'silk',
  'glaze',
  'emissive_rune',
]);

// Clear 40 vox (2.00m) pointed Moorish entry archway from courtyard straight past south apron
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -20, // cx = 86 -> x in [66..105]
  xMaxOff: 19,
  minClearHeightVox: 48, // y = 3..50 (2.40m straight clear before arch curves to apex y=74!)
  zMinOff: 22, // z = 96..147
  zMaxOff: 73,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_oasis_corral_entry_runner',
    kind: 'walkway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.1, y: 0.0, z: 2.1 }, max: { x: 1.1, y: 0.15, z: 3.5 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_oasis_corral_courtyard',
    kind: 'courtyard',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.2, y: 0.0, z: -2.5 }, max: { x: 3.2, y: 0.15, z: 2.2 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_oasis_tack_dais',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.1, y: 0.15, z: -2.2 }, max: { x: -1.3, y: 0.4, z: -0.6 } }),
    topY: 0.4,
  }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'frm_sunspire_oasis_watering_trough',
    kind: 'trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    forbidStaticWater: true,
    capacityL: 260,
    floorY: 0.3,
    rimY: 0.8,
    spillRimY: 0.8,
    maxFillY: 0.75,
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: 0.65, y: 0.15, z: -1.0 }),
      max: Object.freeze({ x: 2.65, y: 0.8, z: -0.1 }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'frm_sunspire_oasis_watering_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 1.65, y: 0.8, z: -0.55 }),
      }),
    ]),
  }),
]);

function drawWovenSaddleBag(g, cx, y0, cz, w, h, d, bodyFn, stripeFn, trimFn, brassFn) {
  const hw = Math.floor(w / 2);
  const hd = Math.floor(d / 2);
  for (let dy = 0; dy < h; dy += 1) {
    const bulge = Math.sin(((dy + 0.5) / h) * Math.PI) * 0.25;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        const edge = Math.abs(dx) >= hw || Math.abs(dz) >= hd;
        if (edge && dy === h - 1 && Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const px = cx + dx;
        const py = y0 + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (dy === h - 1 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
          g.set(px, py, pz, brassFn(px, py, pz), 'brass');
        } else if (dy % 4 === 1) {
          g.set(px, py, pz, stripeFn(px, py, pz), 'silk');
        } else if (dy === 0 || dy === h - 1) {
          g.set(px, py, pz, trimFn(px, py, pz), 'fabric');
        } else {
          g.set(px, py, pz, shadeColorHex(bodyFn(px, py, pz), 0.94 + bulge * 0.25), 'fabric');
        }
      }
    }
  }
}

function drawLimestoneTrough(g, x0, y0, z0, x1, z1, limeFn, stoneFn, tileFn) {
  // Stepped sandstone pedestal footing
  g.box(x0 - 1, y0, z0 - 1, x1 + 1, y0 + 2, z1 + 1, stoneFn, 'stone');
  // Thick carved cream limestone floor & closed side walls (strictly dry empty cavity!)
  g.box(x0, y0 + 3, z0, x1, y0 + 5, z1, limeFn, 'ashlar');
  g.box(x0, y0 + 6, z0, x1, y0 + 14, z0 + 2, limeFn, 'ashlar');
  g.box(x0, y0 + 6, z1 - 2, x1, y0 + 14, z1, limeFn, 'ashlar');
  g.box(x0, y0 + 6, z0, x0 + 2, y0 + 14, z1, limeFn, 'ashlar');
  g.box(x1 - 2, y0 + 6, z0, x1, y0 + 14, z1, limeFn, 'ashlar');
  // Carved turquoise glaze frieze band encircling outer wall + projecting fluted coping lip
  g.box(x0, y0 + 10, z0 - 1, x1, y0 + 11, z0 - 1, tileFn, 'glaze');
  g.box(x0, y0 + 10, z1 + 1, x1, y0 + 11, z1 + 1, tileFn, 'glaze');
  g.box(x0 - 1, y0 + 10, z0, x0 - 1, y0 + 11, z1, tileFn, 'glaze');
  g.box(x1 + 1, y0 + 10, z0, x1 + 1, y0 + 11, z1, tileFn, 'glaze');
  g.box(x0 - 1, y0 + 14, z0 - 1, x1 + 1, y0 + 15, z0 + 2, limeFn, 'ashlar');
  g.box(x0 - 1, y0 + 14, z1 - 2, x1 + 1, y0 + 15, z1 + 1, limeFn, 'ashlar');
  g.box(x0 - 1, y0 + 14, z0 - 1, x0 + 2, y0 + 15, z1 + 1, limeFn, 'ashlar');
  g.box(x1 - 2, y0 + 14, z0 - 1, x1 + 1, y0 + 15, z1 + 1, limeFn, 'ashlar');
}

function buildGrid() {
  const dimX = 172;
  const dimY = 124;
  const dimZ = 148;
  const cx = 86;
  const cz = 74;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..167] = 164 vox = 8.20m, y: [0..119] = 120 vox = 6.00m, z: [4..143] = 140 vox = 7.00m
  const xMin = 4;
  const xMax = 167;
  const zMin = 4;
  const zMax = 143;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural painters (strictly valid paint() presets)
  const sandstoneBase = paint('ashlar', 0xa67448, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.085 });
  const limestone = paint('ashlar', 0xdcd0b6, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 });
  const limestoneDeck = paint('ashlar', 0xe2d6be, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.07 });
  const mudbrick = paint('plaster', 0xc98c4d, { plane: 'xy', variance: 0.09 });
  const mudbrickDark = paint('plaster', 0xab6c36, { plane: 'zy', variance: 0.085 });
  const goldenSand = (x, y, z) => {
    const ripple = Math.sin(z * 0.28 + Math.sin(x * 0.08) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0xc99652, 0xe5bb73, ripple * 0.6 + hash2(x >> 1, z >> 1, 1009) * 0.4);
  };
  const acaciaWood = paint('timber', 0x6e4729, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const palmBark = paint('timber', 0x7c5b3b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 });
  const palmFrond = (x, y, z) => lerpColorHex(0x3b7332, 0x6aa046, hash3(x >> 1, y >> 1, z >> 1, 1013));
  const dateFruit = (x, y, z) => lerpColorHex(0x8e4a22, 0xc27732, hash3(x, y, z, 1019));
  const ironCol = paint('metal', 0x3b3532, { variance: 0.075 });
  const brassCol = paint('metal', 0xdfb143, { variance: 0.065 });
  const crimsonCanvas = paint('silk', 0x9c262b, { variance: 0.075 });
  const saffronCanvas = paint('silk', 0xdba02f, { variance: 0.075 });
  const ivoryCanvas = paint('silk', 0xe6dac1, { variance: 0.065 });
  const turquoiseSilk = paint('silk', 0x2a8d8e, { variance: 0.07 });
  const turquoiseGlaze = paint('glaze', 0x25888e, { variance: 0.075 });
  const cobaltGlaze = paint('glaze', 0x28568e, { variance: 0.07 });
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.55 + y * 0.42 + z * 0.5) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a5 : p > 0.28 ? 0xffba38 : 0xe07420;
  };

  // ---------------------------------------------------------------------------
  // 1. Warm Canyon Sandstone Apron, Rippled Sand & Limestone Entry Runner
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      g.set(x, 0, z, sandstoneBase(x, 0, z), 'stone');
      g.set(x, 1, z, goldenSand(x, 1, z), 'sand');
      const isEdgeStone = edgeX < 3 || edgeZ < 3;
      g.set(x, 2, z, isEdgeStone ? sandstoneBase(x, 2, z) : goldenSand(x, 2, z), isEdgeStone ? 'stone' : 'sand');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, sandstoneBase, 'stone');

  // Sculpted gentle sand ripples & wind-blown drifts around exterior perimeter corners
  for (const [dx, dz, rx, rz, h] of [
    [16, 134, 10, 7, 3], [156, 134, 10, 7, 3], [16, 14, 10, 6, 3], [155, 14, 10, 6, 3],
  ]) {
    for (let z = dz - rz; z <= dz + rz; z += 1) {
      for (let x = dx - rx; x <= dx + rx; x += 1) {
        const d = Math.hypot((x - dx) / rx, (z - dz) / rz);
        if (d > 1.0) continue;
        const sh = Math.max(1, Math.round(h * (1 - d * d)));
        for (let dy = 1; dy <= sh; dy += 1) {
          if (g.inBounds(x, 2 + dy, z)) g.set(x, 2 + dy, z, goldenSand(x, 2 + dy, z), 'sand');
        }
      }
    }
  }

  // Geometric cream limestone entry runner framed by turquoise glaze tile mosaic border
  for (let z = 62; z <= 142; z += 1) {
    for (let x = 68; x <= 103; x += 1) {
      const border = x <= 70 || x >= 101;
      const diamond = ((x + z) % 16 === 0) || ((x - z + 200) % 16 === 0);
      if (border || (z > 88 && z < 118 && diamond && x > 74 && x < 97)) {
        g.set(x, 2, z, turquoiseGlaze(x, 2, z), 'glaze');
      } else {
        g.set(x, 2, z, limestoneDeck(x, 2, z), 'ashlar');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Warm Ochre Mudbrick Corral Walls & Wide Pointed Moorish Entry Arch
  // ---------------------------------------------------------------------------
  // North rear wall (z: 14..24), West wall (x: 14..24), East wall (x: 147..157)
  // South wing walls split strictly outside arch x:[66..105]!
  const wallSegs = [
    [14, 14, 157, 24],
    [14, 14, 24, 128],
    [147, 14, 157, 128],
    [14, 118, 53, 128],
    [118, 118, 157, 128],
  ];
  for (const [wx0, wz0, wx1, wz1] of wallSegs) {
    g.box(wx0, 2, wz0, wx1, 7, wz1, sandstoneBase, 'stone');
    g.box(wx0, 8, wz0, wx1, 36, wz1, mudbrick, 'plaster');
    // Subtle battered lower adobe flare & turquoise glazed tile upper frieze
    g.box(wx0, 31, wz0, wx1, 33, wz1, turquoiseGlaze, 'glaze');
    g.box(wx0 - 1, 34, wz0 - 1, wx1 + 1, 36, wz1 + 1, mudbrickDark, 'plaster');
  }
  // Stepped rounded adobe parapet merlons crowning all 4 corral wall crests
  for (let x = 14; x <= 157; x += 12) {
    g.box(x, 37, 14, Math.min(157, x + 6), 41, 24, mudbrick, 'plaster');
    g.box(x + 1, 42, 15, Math.min(156, x + 5), 43, 23, limestone, 'ashlar');
    if (x <= 46 || x >= 118) {
      g.box(x, 37, 118, Math.min(157, x + 6), 41, 128, mudbrick, 'plaster');
      g.box(x + 1, 42, 119, Math.min(156, x + 5), 43, 127, limestone, 'ashlar');
    }
  }
  for (let z = 28; z <= 112; z += 12) {
    g.box(14, 37, z, 24, 41, Math.min(116, z + 6), mudbrick, 'plaster');
    g.box(15, 42, z + 1, 23, 43, Math.min(115, z + 5), limestone, 'ashlar');
    g.box(147, 37, z, 157, 41, Math.min(116, z + 6), mudbrick, 'plaster');
    g.box(148, 42, z + 1, 156, 43, Math.min(115, z + 5), limestone, 'ashlar');
  }
  // Projecting desert acacia timber rain-scupper poles along upper adobe walls (classic Sunspire detail!)
  for (let x = 28; x <= 144; x += 18) {
    g.box(x, 28, 10, x + 2, 30, 16, acaciaWood, 'timber');
    if (x <= 48 || x >= 122) g.box(x, 28, 126, x + 2, 30, 132, acaciaWood, 'timber');
  }
  for (let z = 36; z <= 104; z += 18) {
    g.box(10, 28, z, 16, 30, z + 2, acaciaWood, 'timber');
    g.box(155, 28, z, 161, 30, z + 2, acaciaWood, 'timber');
  }
  // Rear & side wall recessed arched blind niches so Back (-Z) and Side (+X/-X) walls look authentically carved!
  for (const nx of [44, 86, 128]) {
    g.box(nx - 6, 12, 13, nx + 6, 26, 14, mudbrickDark, 'plaster');
    g.box(nx - 4, 14, 13, nx + 4, 24, 14, turquoiseGlaze, 'glaze');
  }
  for (const [wx, dir] of [[13, -1], [158, 1]]) {
    for (const nz of [48, 74, 100]) {
      g.box(wx, 12, nz - 6, wx, 26, nz + 6, mudbrickDark, 'plaster');
      g.box(wx, 14, nz - 4, wx, 24, nz + 4, turquoiseGlaze, 'glaze');
      g.box(wx, 25, nz - 5, wx + dir * 0, 26, nz + 5, limestone, 'ashlar');
    }
    // Corner sandstone pilasters anchoring East & West mudbrick faces
    for (const pz of [20, 122]) {
      g.box(wx, 2, pz - 4, wx, 36, pz + 4, sandstoneBase, 'stone');
    }
  }

  // Twin Monumental Gate Towers flanking the 2.00m Pointed Moorish Arch (x:[66..105] strictly open!)
  for (const [tx0, tx1] of [[52, 65], [106, 119]]) {
    g.box(tx0, 2, 116, tx1, 7, 130, sandstoneBase, 'stone');
    g.box(tx0, 8, 117, tx1, 74, 129, mudbrick, 'plaster');
    g.box(tx0, 62, 116, tx1, 65, 130, turquoiseGlaze, 'glaze');
    g.box(tx0 - 1, 66, 116, tx1 + 1, 75, 130, mudbrickDark, 'plaster');
    // Stepped battlements + small brass crescent finial dome atop each tower
    g.box(tx0, 76, 117, tx0 + 4, 80, 121, limestone, 'ashlar');
    g.box(tx1 - 4, 76, 117, tx1, 80, 121, limestone, 'ashlar');
    g.box(tx0, 76, 125, tx0 + 4, 80, 129, limestone, 'ashlar');
    g.box(tx1 - 4, 76, 125, tx1, 80, 129, limestone, 'ashlar');
    const mx = Math.floor((tx0 + tx1) / 2);
    g.box(mx - 3, 76, 121, mx + 3, 81, 125, brassCol, 'brass');
    g.box(mx - 1, 82, 122, mx + 1, 87, 124, brassCol, 'brass');
  }

  // Pointed Ogee/Moorish Arch Spandrel bridging gate towers (strictly y >= 51 -> 2.40m+ clear height!)
  for (let x = 66; x <= 105; x += 1) {
    const dx = Math.abs(x - 85.5);
    const t = dx / 20;
    // Arch underside springs from y=51 at edges up to pointed apex y=72 at center
    const archBot = Math.max(51, Math.round(72 - Math.pow(t, 0.78) * 21));
    for (let y = archBot; y <= 76; y += 1) {
      const isVoussoir = y <= archBot + 3;
      const isAlt = (Math.floor(dx / 3) & 1) === 0;
      const isTileSpandrel = y >= 66 && y <= 73 && !isVoussoir;
      if (isVoussoir) {
        g.box(x, y, 117, x, y, 129, isAlt ? limestone : mudbrickDark, isAlt ? 'ashlar' : 'plaster');
      } else if (isTileSpandrel) {
        g.box(x, y, 117, x, y, 129, turquoiseGlaze, 'glaze');
      } else {
        g.box(x, y, 117, x, y, 129, mudbrick, 'plaster');
      }
    }
  }
  // Projecting arch parapet cornice & brass center keystone crescent
  g.box(64, 75, 116, 107, 78, 130, limestone, 'ashlar');
  g.box(cx - 2, 79, 121, cx + 1, 86, 124, brassCol, 'brass');
  g.box(cx - 4, 83, 122, cx + 3, 85, 123, brassCol, 'brass');

  // Corner Oasis Date-Palm Planters framing the exterior entrance corners (strictly dry sand, inside zMax=143!)
  drawOasisPalmPlanter(g, 31, 3, 127, 22, {
    glazeFn: turquoiseGlaze,
    trimFn: limestone,
    sandFn: goldenSand,
    barkFn: palmBark,
    frondFn: palmFrond,
    dateFn: dateFruit,
  });
  drawOasisPalmPlanter(g, 140, 3, 127, 24, {
    glazeFn: cobaltGlaze,
    trimFn: limestone,
    sandFn: goldenSand,
    barkFn: palmBark,
    frondFn: palmFrond,
    dateFn: dateFruit,
  });

  // ---------------------------------------------------------------------------
  // 3. Woven Crimson-and-Saffron Canvas Shade Canopy over Timber Poles
  // ---------------------------------------------------------------------------
  const canopyPoles = [
    [28, 28, 74], [86, 28, 92], [143, 28, 74],
    [28, 86, 72], [143, 86, 72],
  ];
  for (const [px, pz, pyTop] of canopyPoles) {
    drawRoundPost(g, px, pz, 3, pyTop, 2.3, acaciaWood, acaciaWood);
    g.box(px - 3, 2, pz - 3, px + 3, 6, pz + 3, sandstoneBase, 'stone');
    g.box(px - 3, pyTop - 4, pz - 3, px + 3, pyTop - 1, pz + 3, brassCol, 'brass');
  }
  // Sturdy center ridge mast rising to exact y = 119 (6.00m odd!) with brass Sunspire crescent
  drawRoundPost(g, cx, 56, 3, 108, 2.5, acaciaWood, acaciaWood);
  g.box(cx - 3, 2, 53, cx + 3, 6, 59, limestone, 'ashlar');
  g.box(cx - 2, 105, 54, cx + 1, 111, 57, brassCol, 'brass');
  g.box(cx - 1, 112, 55, cx, 119, 56, brassCol, 'brass');
  g.box(cx - 5, 114, 55, cx + 4, 116, 56, brassCol, 'brass');

  // Horizontal ridge spars & eave timber tie-poles supporting canopy (strictly 6-connected!)
  g.box(26, 72, 26, 145, 75, 30, acaciaWood, 'timber');
  g.box(26, 70, 84, 145, 73, 88, acaciaWood, 'timber');
  g.box(26, 70, 26, 30, 74, 88, acaciaWood, 'timber');
  g.box(141, 70, 26, 145, 74, 88, acaciaWood, 'timber');
  // Diagonal peak rafters into center mast
  drawBeam6(g, 28, 73, 28, cx, 98, 56, acaciaWood, 'timber', 1, 1, 1);
  drawBeam6(g, 143, 73, 28, cx, 98, 56, acaciaWood, 'timber', 1, 1, 1);
  drawBeam6(g, 28, 71, 86, cx, 98, 56, acaciaWood, 'timber', 1, 1, 1);
  drawBeam6(g, 143, 71, 86, cx, 98, 56, acaciaWood, 'timber', 1, 1, 1);
  // 2-vox thick warm braided hemp corner stay-ropes anchoring shade canopy eaves down into corral mudbrick walls!
  const ropeCol = paint('timber', 0x9c7848, { variance: 0.08 });
  drawBeam6(g, 28, 70, 86, 19, 36, 118, ropeCol, 'timber', 1, 1, 1);
  drawBeam6(g, 143, 70, 86, 152, 36, 118, ropeCol, 'timber', 1, 1, 1);
  // Courtyard turquoise & limestone mosaic octagon apron around center mast base
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 9.2 || d < 3.0) continue;
      const isRing = d >= 7.2 || Math.abs(d - 5.0) < 0.85;
      g.set(cx + dx, 2, 56 + dz, isRing ? turquoiseGlaze(cx + dx, 2, 56 + dz) : limestoneDeck(cx + dx, 2, 56 + dz), isRing ? 'glaze' : 'ashlar');
    }
  }

  // Sweeping Woven Crimson, Saffron & Ivory Catenary Canvas Shade Canopy
  const stripeCol = (x, y, z) => {
    const band = Math.floor((x - 18) / 8) % 3;
    return band === 0 ? crimsonCanvas(x, y, z) : band === 1 ? saffronCanvas(x, y, z) : ivoryCanvas(x, y, z);
  };
  for (let z = 22; z <= 94; z += 1) {
    for (let x = 20; x <= 151; x += 1) {
      const nx = (x - cx) / 66;
      const nz = (z - 56) / 38;
      const radial = Math.min(1.0, Math.hypot(nx * 0.92, nz * 0.95));
      // Graceful billowing catenary droop toward corners & edges
      const sag = Math.sin(Math.min(1, Math.hypot(nx, nz)) * Math.PI) * 2.2;
      const ySurf = Math.round(100 - Math.pow(radial, 1.15) * 29 - sag);
      for (let dy = 0; dy < 3; dy += 1) {
        const py = ySurf - dy;
        if (!g.inBounds(x, py, z)) continue;
        const c = dy === 0 ? stripeCol(x, py, z) : shadeColorHex(stripeCol(x, py, z), 0.85);
        g.set(x, py, z, c, 'fabric');
      }
      // Scalloped hanging fringe valance with turquoise silk trim & brass weights
      const isValance = z <= 24 || z >= 92 || x <= 22 || x >= 149;
      if (isValance) {
        const phase = (z <= 24 || z >= 92) ? x : z;
        const drop = 4 + Math.round(Math.sin(phase * 0.55) * 2.5 + 2.5);
        for (let py = ySurf - drop; py < ySurf; py += 1) {
          if (py < 60) continue;
          const isTrim = py === ySurf - drop;
          g.set(x, py, z, isTrim ? brassCol(x, py, z) : turquoiseSilk(x, py, z), isTrim ? 'brass' : 'silk');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Dry Carved Limestone Watering Trough, Glazed Amphorae & Saddle-Bag Stack
  // ---------------------------------------------------------------------------
  // East shaded corral: Dry carved cream limestone watering trough (initialMass: 0, ZERO static water!)
  drawLimestoneTrough(g, 99, 3, 54, 139, 72, limestone, sandstoneBase, turquoiseGlaze);
  // Two tall glazed desert amphorae (dry hollow tops) beside trough
  drawGlazedJar(g, 138, 3, 38, 17, 4.6, turquoiseGlaze, brassCol);
  drawGlazedJar(g, 126, 3, 34, 14, 3.8, cobaltGlaze, limestone);

  // West shaded corral: Raised adobe-and-timber tack dais + woven saddle-bag stack
  g.box(28, 3, 30, 62, 7, 62, sandstoneBase, 'stone');
  g.box(29, 7, 31, 61, 8, 61, crimsonCanvas, 'fabric'); // woven kilim rug
  g.box(32, 7, 34, 58, 8, 58, saffronCanvas, 'silk');
  // Stack of plump patterned camel saddle-bags & rolled desert sleeping mats
  drawWovenSaddleBag(g, 42, 9, 44, 15, 10, 12, crimsonCanvas, saffronCanvas, ivoryCanvas, brassCol);
  drawWovenSaddleBag(g, 44, 19, 44, 12, 8, 10, turquoiseSilk, saffronCanvas, crimsonCanvas, brassCol);
  drawWovenSaddleBag(g, 53, 9, 52, 12, 9, 10, saffronCanvas, crimsonCanvas, turquoiseSilk, brassCol);
  // Rolled crimson rug tucked on dais corner
  for (let x = 32; x <= 52; x += 1) {
    g.box(x, 9, 34, x, 13, 38, (x & 3) === 0 ? saffronCanvas : crimsonCanvas, 'silk');
  }
  // Acacia timber camel hitching-rail along east wall (strictly clear of entry runner!)
  for (const hz of [82, 108]) {
    g.box(134, 3, hz, 137, 22, hz + 3, acaciaWood, 'timber');
  }
  g.box(134, 18, 82, 137, 21, 111, acaciaWood, 'timber');
  g.box(133, 18, 95, 134, 21, 97, brassCol, 'brass'); // hitching ring

  // ---------------------------------------------------------------------------
  // 5. Glowing Pierced Brass Oasis Lanterns (`emissive_rune`)
  // ---------------------------------------------------------------------------
  // Twin hanging oasis lanterns flanking the pointed arch portal (strictly outside x:[66..105]!)
  for (const lx of [58, 113]) {
    g.box(lx - 1, 56, 127, lx + 1, 59, 135, ironCol, 'iron');
    drawHangingLantern(g, lx, 47, 134, 57, {
      frameFn: brassCol,
      frameMat: 'brass',
      capFn: brassCol,
      capMat: 'brass',
      glowFn: lanternGlow,
      halfW: 2,
      halfH: 3,
      chainMat: 'iron',
    });
  }
  // Twin warm oasis canopy lanterns hanging beneath shade rafters above trough & tack stack
  for (const [lx, lz] of [[46, 52], [119, 63]]) {
    drawHangingLantern(g, lx, 56, lz, 83, {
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
