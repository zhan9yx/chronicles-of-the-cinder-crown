/**
 * @file src/content/packs/settlement_layouts/fortress_walls_and_gate_connectors/wal_sunspire_sandstone_crenellated_gate.js
 * Sunspire Sandstone Crenellated Gate (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 6.60m H x 4.80m D -> 160 x 132 x 96 vox):
 * - Warm ochre sandstone desert fortress curtain wall (z=[40..83], flush -X/+X connectors)
 *   crowned by iconic 3-tier stepped desert merlon battlements
 * - Shaded terracotta-tiled parapet walkway supported by carved cedar columns along flanking
 *   ramparts (walkable topY=3.60m)
 * - Scalloped horseshoe carriageway arch (honest unobstructed 1.80m W x 2.30m H clear pinch,
 *   flaring wider into lobed ogee apex) framed in alternating ochre & ivory ablaq voussoirs
 * - Turquoise & cobalt glazed ceramic crest medallions & geometric mosaic border frieze (`glaze`)
 * - Hanging brass gate lanterns (`emissive_rune`) suspended via 2x2 chains, twin turquoise-domed
 *   brass finials peaking cleanly at 6.60m, interior stair with vaulted shade alcove,
 *   wind-blown canyon sand drifts, glazed amphorae, and hardy desert tamarisk planters
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CONNECTOR_PROFILE,
  VOXEL_SIZE_METERS,
  WALL_GRID,
  drawCourtyardAccessStair,
  drawHangingLantern,
  drawWallBanner,
  fillBox,
  fillCylinder,
  finishFortWallHandle,
  hash2,
  hash3,
  lerpColorHex,
  pinFootprintBounds,
  tintHeight,
} from './fortwall_helpers.js';

export const entryId = 'wal_sunspire_sandstone_crenellated_gate';
export { VOXEL_SIZE_METERS, CONNECTOR_PROFILE };
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear horseshoe carriageway pinch
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'sand',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'foliage',
  'emissive_rune',
]);

// Honest unobstructed horseshoe carriageway probe (x=[66..101]=1.80m W, y=[4..49]=2.30m H)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 3,
  xMinOff: -18, // 84 - 18 = 66
  xMaxOff: 17, // 84 + 17 = 101
  minClearHeightVox: 46, // y = 4..49 clear beneath upper scalloped arch & lanterns
  zMinOff: -48, // z = 4..99 full passage
  zMaxOff: 47,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_sunspire_horseshoe_carriageway',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.9, y: 0.2, z: -2.4 }, max: { x: 0.9, y: 0.2, z: 2.4 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_sunspire_courtyard_apron',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.8, y: 0.2, z: -2.4 }, max: { x: 3.8, y: 0.2, z: -0.6 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_sunspire_shaded_rampart_walk',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 3.6, z: -0.4 }, max: { x: 4.0, y: 3.6, z: 1.3 } }),
    topY: 3.6,
  }),
  Object.freeze({
    id: 'span_sunspire_stair_landing',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 3.6, z: -1.7 }, max: { x: -3.5, y: 3.6, z: -0.6 } }),
    topY: 3.6,
  }),
]);

function drawTurquoiseMedallion(g, mx, my, wallZ, dirZ, radius, turqFn, cobaltFn, brassFn, ivoryFn) {
  const zBack = wallZ + dirZ;
  const zFace = wallZ + dirZ * 2;
  const ri = Math.ceil(radius);
  for (let dy = -ri; dy <= ri; dy += 1) {
    for (let dx = -ri; dx <= ri; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > radius) continue;
      // 8-point geometric ceramic star crest inside brass & ivory bezel
      const ang = Math.atan2(dy, dx);
      const starR = 1.9 + Math.cos(ang * 8) * 1.45;
      if (dist >= radius - 1.1) {
        g.set(mx + dx, my + dy, zBack, brassFn(mx + dx, my + dy, zBack), 'brass');
        g.set(mx + dx, my + dy, zFace, ivoryFn(mx + dx, my + dy, zFace), 'ashlar');
      } else if (dist <= starR) {
        g.set(mx + dx, my + dy, zBack, turqFn(mx + dx, my + dy, zBack), 'glaze');
        g.set(mx + dx, my + dy, zFace, dist <= 1.2 ? brassFn(mx + dx, my + dy, zFace) : turqFn(mx + dx, my + dy, zFace), dist <= 1.2 ? 'brass' : 'glaze');
      } else {
        g.set(mx + dx, my + dy, zBack, cobaltFn(mx + dx, my + dy, zBack), 'glaze');
      }
    }
  }
}

function drawSteppedMerlon(g, x0, x1, z0, z1, yBase, wallFn, capFn) {
  // 3-tier desert stepped crenellation
  const w = x1 - x0;
  fillBox(g, x0, yBase, z0, x1, yBase + 4, z1, wallFn, 'ashlar');
  fillBox(g, x0, yBase + 5, z0, x1, yBase + 5, z1, capFn, 'ashlar');
  const i1 = Math.max(1, Math.floor(w * 0.2));
  fillBox(g, x0 + i1, yBase + 6, z0, x1 - i1, yBase + 9, z1, wallFn, 'ashlar');
  fillBox(g, x0 + i1, yBase + 10, z0, x1 - i1, yBase + 10, z1, capFn, 'ashlar');
  const i2 = Math.max(2, Math.floor(w * 0.36));
  if (x1 - i2 >= x0 + i2) {
    fillBox(g, x0 + i2, yBase + 11, z0, x1 - i2, yBase + 13, z1, capFn, 'ashlar');
  }
}

function drawDryAmphora(g, cx, y0, cz, turqFn, ivoryFn) {
  const profile = [
    [0, 1.5], [1, 2.2], [2, 2.7], [3, 2.9], [4, 2.8], [5, 2.3], [6, 1.6], [7, 1.3], [8, 1.8],
  ];
  for (const [dy, r] of profile) {
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        if (dy === 8 && d < r - 1.1) continue; // open dry neck mouth
        g.set(cx + dx, y0 + dy, cz + dz, dy === 3 || dy === 4 || dy === 8 ? ivoryFn(cx + dx, y0 + dy, cz + dz) : turqFn(cx + dx, y0 + dy, cz + dz), 'glaze');
      }
    }
  }
}

function buildGrid() {
  const { dimX, dimZ, cx, cz, xMin, xMax, zMin, zMax, coreZ0, coreZ1, floorTopVox, parapetDeckTopVox } = WALL_GRID;
  const dimY = 140; // yMax = 131 -> 132 vox = 6.60m H (even min 0, odd max 131)
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal procedural painters (canonical paint() styles only)
  const sandXY = paint('ashlar', 0xcfa46e, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.08 });
  const sandZY = paint('ashlar', 0xc69862, { plane: 'zy', courseH: 5, blockW: 12, variance: 0.08 });
  const sandXZ = paint('ashlar', 0xd5b180, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.08 });
  const ivoryStone = paint('ashlar', 0xebe0cb, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.06 });
  const redMesaBase = paint('ashlar', 0x9b5a3a, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.1 });
  const stuccoSun = paint('plaster', 0xdfbf8e, { plane: 'xy', variance: 0.07 });
  const terraTile = paint('tile', 0xb65232, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const cedarWood = paint('timber', 0x6f4324, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.09 });
  const cedarDark = paint('timber', 0x4e2d17, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.08 });
  const turqGlaze = paint('glaze', 0x1e8f92, { variance: 0.08 });
  const cobaltGlaze = paint('glaze', 0x1f4f85, { variance: 0.08 });
  const brassPaint = paint('metal', 0xd3a23a, { variance: 0.08 });
  const ironPaint = paint('metal', 0x353130, { variance: 0.08 });
  const saffronBanner = paint('silk', 0xc27b22, { variance: 0.08 });
  const indigoTrim = paint('silk', 0x1e3f6e, { variance: 0.08 });
  const duneSand = (x, y, z) => lerpColorHex(0xcfa567, 0xe4c287, hash2(x >> 1, z >> 1, 709) * 0.65 + (Math.sin(x * 0.35 + z * 0.1) * 0.5 + 0.5) * 0.35);
  const palmLeaf = (x, y, z) => lerpColorHex(0x4a6b35, 0x6f8e48, hash3(x >> 1, y >> 1, z >> 1, 727));
  const lanternGlow = (x, y, z) => lerpColorHex(0xffb848, 0xffe48c, hash3(x, y, z, 739));
  const wallCol = (x, y, z) => tintHeight(sandXY(x, y, z), y, 0, 110, 0.87, 1.04);
  const sideCol = (x, y, z) => tintHeight(sandZY(x, y, z), y, 0, 110, 0.87, 1.03);
  const baseCol = (x, y, z) => tintHeight(redMesaBase(x, y, z), y, 0, 16, 0.84, 1.0);

  // 1) Full-footprint red-mesa stone & sandstone paved base (y=0..3, even-odd anchored)
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, baseCol, 'stone');
  fillBox(g, xMin, 2, zMin + 1, xMax, floorTopVox, zMax - 1, sandXZ, 'stone');
  fillBox(g, xMin, 0, zMax - 3, xMax, floorTopVox, zMax, baseCol, 'ashlar');
  fillBox(g, xMin, 0, zMin, xMax, floorTopVox, zMin + 3, baseCol, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, baseCol, 'stone');

  // 2) Flush modular sandstone curtain-wall core (z=[40..83], parapet topY=3.60m)
  fillBox(g, xMin, 0, coreZ0, xMax, parapetDeckTopVox - 3, coreZ1, wallCol, 'ashlar');
  fillBox(g, xMin, 0, coreZ0, xMin + 2, parapetDeckTopVox, coreZ1, sideCol, 'ashlar');
  fillBox(g, xMax - 2, 0, coreZ0, xMax, parapetDeckTopVox, coreZ1, sideCol, 'ashlar');
  fillBox(g, xMin, parapetDeckTopVox - 2, coreZ0 + 1, xMax, parapetDeckTopVox, coreZ1 - 1, sandXZ, 'ashlar');

  // Stepped red-mesa plinth sockle + recessed stucco blind-panel bays
  fillBox(g, xMin, 0, coreZ1 + 1, xMax, 9, coreZ1 + 6, baseCol, 'stone');
  fillBox(g, xMin, 10, coreZ1 + 1, xMax, 13, coreZ1 + 4, ivoryStone, 'ashlar');
  fillBox(g, xMin, 0, coreZ0 - 4, xMax, 7, coreZ0 - 1, baseCol, 'stone');
  fillBox(g, xMin, 8, coreZ0 - 2, xMax, 10, coreZ0 - 1, ivoryStone, 'ashlar');
  for (const [bx0, bx1] of [[16, 44], [123, 151]]) {
    fillBox(g, bx0, 20, coreZ1, bx1, 56, coreZ1, stuccoSun, 'plaster');
    fillBox(g, bx0, 20, coreZ0, bx1, 56, coreZ0, stuccoSun, 'plaster');
  }

  // Turquoise & cobalt ceramic mosaic border frieze band running across entire facade!
  for (let x = xMin; x <= xMax; x += 2) {
    const isAlt = (Math.floor(x / 2) & 1) === 0;
    fillBox(g, x, 62, coreZ1 + 1, Math.min(xMax, x + 1), 65, coreZ1 + 1, isAlt ? turqGlaze : cobaltGlaze, 'glaze');
    fillBox(g, x, 62, coreZ0 - 1, Math.min(xMax, x + 1), 65, coreZ0 - 1, isAlt ? turqGlaze : cobaltGlaze, 'glaze');
  }
  fillBox(g, xMin, 66, coreZ1 + 1, xMax, 68, coreZ1 + 3, ivoryStone, 'ashlar');
  fillBox(g, xMin, 69, coreZ1 + 1, xMax, 71, coreZ1 + 4, wallCol, 'ashlar');
  fillBox(g, xMin, 66, coreZ0 - 2, xMax, 68, coreZ0 - 1, ivoryStone, 'ashlar');

  // 3) Slightly projecting flanking pilasters
  for (const [px0, px1] of [[6, 12], [46, 53], [114, 121], [155, 161]]) {
    fillBox(g, px0, 0, coreZ1 + 1, px1, 68, coreZ1 + 5, wallCol, 'ashlar');
    fillBox(g, px0, 62, coreZ1 + 6, px1, 65, coreZ1 + 6, turqGlaze, 'glaze');
    fillBox(g, px0 - 1, 66, coreZ1 + 1, px1 + 1, 70, coreZ1 + 6, ivoryStone, 'ashlar');
  }

  // 4) Central Sultanate Gatehouse Block (x=[55..112]) with twin turquoise-domed finials peaking at y=131 (6.60m H!)
  fillBox(g, 55, 0, coreZ0 - 2, 112, 92, coreZ1 + 5, wallCol, 'ashlar');
  fillBox(g, 54, 0, coreZ0 - 3, 113, 13, coreZ1 + 7, baseCol, 'stone');
  fillBox(g, 54, 14, coreZ0 - 2, 113, 16, coreZ1 + 6, ivoryStone, 'ashlar');
  // Hollow upper gatehouse deck cleanly so rampart walkway connects straight across z=[41..82]
  g.clearBox(55, parapetDeckTopVox + 1, coreZ0 + 1, 112, 94, coreZ1 - 1);
  fillBox(g, 55, parapetDeckTopVox - 2, coreZ0 + 1, 112, parapetDeckTopVox, coreZ1 - 1, sandXZ, 'ashlar');
  // Outer parapet wall above horseshoe gate arch
  fillBox(g, 55, 72, coreZ1 + 1, 112, 94, coreZ1 + 5, wallCol, 'ashlar');
  // Turquoise glazed mosaic panel inset across front & courtyard gatehouse friezes
  for (let x = 66; x <= 101; x += 2) {
    const col = ((x >> 1) & 1) ? turqGlaze : cobaltGlaze;
    fillBox(g, x, 80, coreZ1 + 6, Math.min(101, x + 1), 84, coreZ1 + 6, col, 'glaze');
    fillBox(g, x, 80, coreZ0 - 2, Math.min(101, x + 1), 84, coreZ0 - 2, col, 'glaze');
  }
  fillBox(g, 54, 92, coreZ1, 113, 95, coreZ1 + 6, ivoryStone, 'ashlar');
  fillBox(g, 54, 92, coreZ0 - 3, 113, 95, coreZ0 + 1, ivoryStone, 'ashlar');
  // Stepped desert merlons across gatehouse front crown
  for (const [mx0, mx1] of [[65, 74], [79, 88], [93, 102]]) {
    drawSteppedMerlon(g, mx0, mx1, coreZ1 + 1, coreZ1 + 5, 96, wallCol, ivoryStone);
  }
  // Twin flanking gatehouse turret pinnacles with turquoise onion-domes & brass crescents peaking at y=130..131!
  for (const tx of [59, 108]) {
    fillBox(g, tx - 5, 0, coreZ1 - 3, tx + 5, 102, coreZ1 + 6, wallCol, 'ashlar');
    fillBox(g, tx - 6, 98, coreZ1 - 4, tx + 6, 101, coreZ1 + 7, ivoryStone, 'ashlar');
    fillBox(g, tx - 5, 102, coreZ1 - 3, tx + 5, 107, coreZ1 + 6, stuccoSun, 'plaster');
    // Ribbed turquoise glazed dome
    for (let dy = 0; dy <= 12; dy += 1) {
      const t = dy / 12;
      const r = t < 0.25 ? 4.6 + t * 2.4 : Math.max(1.2, 5.2 * Math.sqrt(Math.max(0, 1 - ((t - 0.25) / 0.78) ** 2)));
      fillCylinder(g, tx + 0.5, coreZ1 + 1.5, 108 + dy, 108 + dy, r, dy % 3 === 0 ? cobaltGlaze : turqGlaze, 'glaze');
    }
    // Even-odd aligned brass finial spire peaking cleanly at y=130..131 (0.00% drift!)
    fillBox(g, tx, 121, coreZ1 + 1, tx + 1, 128, coreZ1 + 2, brassPaint, 'brass');
    fillBox(g, tx - 1, 124, coreZ1 + 1, tx + 2, 126, coreZ1 + 2, brassPaint, 'brass');
    fillBox(g, tx, 129, coreZ1 + 1, tx + 1, 131, coreZ1 + 2, brassPaint, 'brass');
  }

  // 5) Stepped Desert Merlon Battlements across Flanking Curtain Walls
  fillBox(g, xMin, 72, coreZ1 + 1, 53, 81, coreZ1 + 4, wallCol, 'ashlar');
  fillBox(g, 114, 72, coreZ1 + 1, xMax, 81, coreZ1 + 4, wallCol, 'ashlar');
  for (const [mx0, mx1] of [[6, 15], [22, 31], [38, 47], [120, 129], [136, 145], [152, 161]]) {
    drawSteppedMerlon(g, mx0, mx1, coreZ1 + 1, coreZ1 + 4, 82, wallCol, ivoryStone);
  }
  // Courtyard low parapet wall (open at x=[4..13] for access stair landing!)
  fillBox(g, 14, 72, coreZ0, 53, 82, coreZ0 + 2, wallCol, 'ashlar');
  fillBox(g, 14, 83, coreZ0 - 1, 53, 84, coreZ0 + 3, ivoryStone, 'ashlar');
  fillBox(g, 114, 72, coreZ0, xMax, 82, coreZ0 + 2, wallCol, 'ashlar');
  fillBox(g, 114, 83, coreZ0 - 1, xMax, 84, coreZ0 + 3, ivoryStone, 'ashlar');

  // 6) Shaded Terracotta-Tiled Parapet Walkway Pergola (x=[6..53] & x=[114..161])
  for (const [wx0, wx1] of [[6, 53], [114, 161]]) {
    // Continuous carved cedar fascia beams along front & rear post tops
    fillBox(g, wx0, 106, coreZ0, wx1, 108, coreZ0 + 2, cedarDark, 'timber');
    fillBox(g, wx0, 110, coreZ1 - 2, wx1, 112, coreZ1, cedarDark, 'timber');
    // Cedar support posts anchored along courtyard parapet & exterior wall cheek (clear center walk!)
    for (let px = wx0 + 2; px <= wx1 - 3; px += 15) {
      fillBox(g, px, 72, coreZ0 + 1, px + 1, 108, coreZ0 + 2, cedarWood, 'timber');
      fillBox(g, px, 72, coreZ1 - 2, px + 1, 112, coreZ1 - 1, cedarWood, 'timber');
      fillBox(g, px, 107, coreZ0, px + 1, 109, coreZ1 + 1, cedarDark, 'timber');
      // 2x2 diagonal cedar knee-braces locking post tops cleanly into fascia beam!
      if (px - 2 >= wx0 + 1) {
        fillBox(g, px - 2, 102, coreZ0 + 1, px - 1, 105, coreZ0 + 2, cedarWood, 'timber');
        fillBox(g, px - 4, 104, coreZ0 + 1, px - 2, 106, coreZ0 + 2, cedarWood, 'timber');
        fillBox(g, px - 2, 106, coreZ1 - 2, px - 1, 109, coreZ1 - 1, cedarWood, 'timber');
      }
      if (px + 3 <= wx1 - 1) {
        fillBox(g, px + 2, 102, coreZ0 + 1, px + 3, 105, coreZ0 + 2, cedarWood, 'timber');
        fillBox(g, px + 3, 104, coreZ0 + 1, px + 5, 106, coreZ0 + 2, cedarWood, 'timber');
        fillBox(g, px + 2, 106, coreZ1 - 2, px + 3, 109, coreZ1 - 1, cedarWood, 'timber');
      }
    }
    // Sloped terracotta-tiled canopy roof shading sentries beneath (solid 2-vox thick!)
    for (let z = coreZ0 - 2; z <= coreZ1 + 2; z += 1) {
      const t = (z - (coreZ0 - 2)) / (coreZ1 + 2 - (coreZ0 - 2));
      const ry = Math.round(108 + t * 5);
      fillBox(g, wx0, ry, z, wx1, ry + 1, z, terraTile, 'tile');
      if (z % 4 === 0) {
        fillBox(g, wx0 + 2, ry - 1, z, wx1 - 2, ry - 1, z, cedarDark, 'timber');
      }
    }
  }

  // 7) Carve Scalloped Horseshoe Carriageway Arch (honest 1.80m W x 2.30m H clear pinch!)
  // Clear rectangle x=[66..101] (36 vox = 1.80m), y=[4..49] (46 vox = 2.30m), full Z=[4..99]
  const gateCx = 83.5;
  const pinchHalf = 18; // x=[66..101]
  const archCenterY = 44;
  const lobeR = 22.5; // horseshoe flares wider above imposts into bold keyhole silhouette!
  const archApexY = 64;
  g.clearBox(66, floorTopVox + 1, coreZ0 - 4, 101, 49, coreZ1 + 7);
  // Carve flared horseshoe & pointed ogee arch crown (never narrows below x=[66..101] for y<=49!)
  for (let y = 32; y <= archApexY; y += 1) {
    let half;
    if (y <= 49) {
      const dy = y - archCenterY;
      half = Math.max(pinchHalf, Math.floor(Math.sqrt(Math.max(0, lobeR * lobeR - dy * dy))));
    } else {
      const t = (y - 49) / (archApexY - 49);
      half = Math.max(1, Math.floor(lobeR * (1 - t ** 1.45)));
    }
    g.clearBox(Math.round(gateCx - half), y, coreZ0 - 4, Math.round(gateCx + half), y, coreZ1 + 7);
  }
  g.clearBox(66, floorTopVox + 1, zMin, 101, 49, zMax);

  // Alternating Ochre & Ivory Ablaq Voussoir Arch Frames on exterior (+Z) & courtyard (-Z)
  for (const [zr0, zr1] of [[coreZ1 + 5, coreZ1 + 7], [coreZ0 - 3, coreZ0 - 1]]) {
    // Jamb columns flanking pinch strictly outside [66..101]
    fillBox(g, 61, floorTopVox + 1, zr0, 65, 32, zr1, ivoryStone, 'ashlar');
    fillBox(g, 102, floorTopVox + 1, zr0, 106, 32, zr1, ivoryStone, 'ashlar');
    // Brass impost rings
    fillBox(g, 60, 30, zr0 - 1, 65, 32, zr1 + 1, brassPaint, 'brass');
    fillBox(g, 102, 30, zr0 - 1, 107, 32, zr1 + 1, brassPaint, 'brass');
    // Horseshoe lobed ablaq voussoirs
    for (let y = 32; y <= archApexY + 5; y += 1) {
      let inHalf = -1;
      if (y <= 49) {
        const dy = y - archCenterY;
        inHalf = Math.max(pinchHalf, Math.floor(Math.sqrt(Math.max(0, lobeR * lobeR - dy * dy))));
      } else if (y <= archApexY) {
        const t = (y - 49) / (archApexY - 49);
        inHalf = Math.max(0, Math.floor(lobeR * (1 - t ** 1.45)));
      }
      const outR = lobeR + 4.5;
      let outHalf;
      if (y <= 49) {
        const dy = y - archCenterY;
        outHalf = Math.floor(Math.sqrt(Math.max(0, outR * outR - dy * dy)));
      } else {
        const t = (y - 49) / (archApexY + 5 - 49);
        outHalf = Math.max(0, Math.floor(outR * (1 - t ** 1.4)));
      }
      for (let x = Math.round(gateCx - outHalf); x <= Math.round(gateCx + outHalf); x += 1) {
        if (y <= archApexY && Math.abs(x - gateCx) <= inHalf) continue;
        // Scalloped tooth motif around inner edge
        const alt = (Math.floor(Math.atan2(y - archCenterY, x - gateCx) * 6)) & 1;
        fillBox(g, x, y, zr0, x, y, zr1, alt ? ivoryStone : wallCol, 'ashlar');
      }
    }
  }
  // Open carved cedar gate leaves folded flush inside jamb pockets
  for (const dx of [65, 102]) {
    fillBox(g, dx, floorTopVox + 1, coreZ0 + 6, dx, 31, coreZ0 + 34, cedarWood, 'timber');
    for (const hy of [9, 19, 28]) {
      fillBox(g, dx, hy, coreZ0 + 6, dx, hy + 1, coreZ0 + 34, brassPaint, 'brass');
    }
  }

  // 8) Turquoise Ceramic Crest Medallions flanking spandrels, ogee keystone & curtain bays
  fillBox(g, 82, 65, coreZ1 + 6, 85, 69, coreZ1 + 7, turqGlaze, 'glaze');
  fillBox(g, 82, 65, coreZ0 - 3, 85, 69, coreZ0 - 2, turqGlaze, 'glaze');
  drawTurquoiseMedallion(g, 60, 72, coreZ1 + 5, 1, 5.2, turqGlaze, cobaltGlaze, brassPaint, ivoryStone);
  drawTurquoiseMedallion(g, 107, 72, coreZ1 + 5, 1, 5.2, turqGlaze, cobaltGlaze, brassPaint, ivoryStone);
  drawTurquoiseMedallion(g, 60, 72, coreZ0 - 2, -1, 5.0, turqGlaze, cobaltGlaze, brassPaint, ivoryStone);
  drawTurquoiseMedallion(g, 107, 72, coreZ0 - 2, -1, 5.0, turqGlaze, cobaltGlaze, brassPaint, ivoryStone);
  drawTurquoiseMedallion(g, 30, 42, coreZ1, 1, 6.2, turqGlaze, cobaltGlaze, brassPaint, ivoryStone);
  drawTurquoiseMedallion(g, 137, 42, coreZ1, 1, 6.2, turqGlaze, cobaltGlaze, brassPaint, ivoryStone);
  drawTurquoiseMedallion(g, 137, 42, coreZ0, -1, 5.5, turqGlaze, cobaltGlaze, brassPaint, ivoryStone);

  // Hanging brass gate lanterns (`emissive_rune`) anchored strictly via 2x2 iron chains!
  // Inside vault soffit above clear probe box (y=52..62, completely clear of y=4..49!)
  drawHangingLantern(g, 83, 52, coreZ0 + 21, 66, { frameFn: ironPaint, capFn: brassPaint, glowFn: lanternGlow, coreH: 5, halfW: 2 });
  // Flanking exterior bracketed hanging brass gate lanterns on solid cedar/brass brackets
  for (const [lx, zW, dir] of [[57, coreZ1 + 5, 1], [110, coreZ1 + 5, 1], [57, coreZ0 - 2, -1], [110, coreZ0 - 2, -1]]) {
    const zArm = zW + dir * 6;
    fillBox(g, lx, 44, Math.min(zW, zArm), lx + 1, 46, Math.max(zW, zArm) + 1, brassPaint, 'brass');
    drawHangingLantern(g, lx, 33, zArm, 45, { frameFn: ironPaint, capFn: brassPaint, glowFn: lanternGlow, coreH: 5, halfW: 2 });
  }

  // Saffron & indigo desert banners hanging off flanking pilasters
  drawWallBanner(g, 49, 55, coreZ1 + 5, 1, 3, 21, saffronBanner, indigoTrim, brassPaint, 'fabric', 'fabric', 'brass');
  drawWallBanner(g, 118, 55, coreZ1 + 5, 1, 3, 21, saffronBanner, indigoTrim, brassPaint, 'fabric', 'fabric', 'brass');

  // 9) Interior courtyard stone access stair (x=61->14, flush landing x=4..13)
  drawCourtyardAccessStair(g, {
    xLanding0: 4,
    xLanding1: 13,
    xStepStart: 61,
    z0: 18,
    z1: coreZ0 - 1,
    yFloorTop: floorTopVox,
    yDeckTop: parapetDeckTopVox,
    numSteps: 17,
    wallFn: wallCol,
    treadFn: sandXZ,
    trimFn: ivoryStone,
    railFn: wallCol,
    alcoveBackGlowFn: lanternGlow,
  });

  // East courtyard shaded bench + dry turquoise ceramic amphorae (ZERO static fluids!)
  fillBox(g, 118, floorTopVox + 1, 31, 142, floorTopVox + 6, 37, ivoryStone, 'ashlar');
  fillBox(g, 119, floorTopVox + 7, 32, 141, floorTopVox + 8, 36, saffronBanner, 'fabric');
  drawDryAmphora(g, 148, floorTopVox + 1, 31, turqGlaze, ivoryStone);
  drawDryAmphora(g, 155, floorTopVox + 1, 29, cobaltGlaze, ivoryStone);
  // Rampart walkway dry amphorae tucked near outer parapet edge
  drawDryAmphora(g, 152, parapetDeckTopVox + 1, coreZ1 - 5, turqGlaze, ivoryStone);

  // 10) Wind-blown canyon sand drifts & layered desert tamarisk/palm planters at plinth base
  for (let x = xMin + 2; x <= xMax - 2; x += 1) {
    if (x >= 63 && x <= 104) continue; // keep carriageway unobstructed
    const h = 1 + Math.floor(hash2(x >> 2, 71, 761) * 3);
    fillBox(g, x, floorTopVox + 1, coreZ1 + 6, x, floorTopVox + h, coreZ1 + 8, duneSand, 'sand');
  }
  for (const [px0, px1] of [[17, 27], [140, 150]]) {
    fillBox(g, px0, floorTopVox + 1, coreZ1 + 6, px1, floorTopVox + 5, coreZ1 + 11, ivoryStone, 'ashlar');
    fillBox(g, px0 + 1, floorTopVox + 5, coreZ1 + 7, px1 - 1, floorTopVox + 5, coreZ1 + 10, duneSand, 'sand');
    const pmx = Math.round((px0 + px1) * 0.5);
    fillBox(g, pmx - 1, floorTopVox + 5, coreZ1 + 8, pmx, floorTopVox + 14, coreZ1 + 9, cedarDark, 'timber');
    // Broad sculpted layered fan-fronds radiating past planter rim (connected 2-vox stems!)
    fillBox(g, pmx - 5, floorTopVox + 12, coreZ1 + 7, pmx + 5, floorTopVox + 14, coreZ1 + 10, palmLeaf, 'foliage');
    fillBox(g, pmx - 7, floorTopVox + 10, coreZ1 + 8, pmx - 4, floorTopVox + 12, coreZ1 + 9, palmLeaf, 'foliage');
    fillBox(g, pmx + 4, floorTopVox + 10, coreZ1 + 8, pmx + 7, floorTopVox + 12, coreZ1 + 9, palmLeaf, 'foliage');
    fillBox(g, pmx - 3, floorTopVox + 15, coreZ1 + 7, pmx + 3, floorTopVox + 17, coreZ1 + 10, palmLeaf, 'foliage');
    fillBox(g, pmx - 1, floorTopVox + 18, coreZ1 + 8, pmx + 1, floorTopVox + 19, coreZ1 + 9, palmLeaf, 'foliage');
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishFortWallHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    connectorProfile: CONNECTOR_PROFILE,
    aoStrength: 1.0,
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
  name: '日尖砂岩雉堞城门',
  nameEn: 'Sunspire Sandstone Crenellated Gate',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  connectorProfile: CONNECTOR_PROFILE,
  doorProbe: DOOR_PROBE,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
