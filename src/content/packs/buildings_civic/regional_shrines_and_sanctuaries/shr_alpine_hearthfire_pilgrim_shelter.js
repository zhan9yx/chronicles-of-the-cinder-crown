/**
 * @file src/content/packs/buildings_civic/regional_shrines_and_sanctuaries/shr_alpine_hearthfire_pilgrim_shelter.js
 * Alpine Hearthfire Pilgrim Shelter (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (5.40m W x 5.20m H x 4.60m D):
 * - Mountain-pass granite terrace apron with wind-packed leeward snow drifts
 * - Open three-sided Ironthorn heavy-timber & rough granite refuge frame with iron shoes
 *   and heavy battered rear windbreak wall protecting travelers from alpine gales
 * - Hooded granite fireplace with forged-iron mantel bar & mighty flared rear chimney
 *   crowned at exact 5.20m height with rain-cap piers and wrought-iron spark cage
 * - Glowing amber ember-log hearth (`emissive_rune`) cradled on crossed charred logs & andirons
 * - Sheltered west firewood bay stacked with split logs revealing rich cut `endgrain` faces
 * - East pilgrim resting bench (thick dark-pine slab seat on mortised trestle legs)
 * - Steep snow-laden slate gable roof with overhanging eaves, exposed timber rafters,
 *   evergreen pass garland & hanging bronze pass-bell under front-right gable beam
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  finishShrineHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './shrine_helpers.js';

export const entryId = 'shr_alpine_hearthfire_pilgrim_shelter';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'snow',
  'foliage',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 116;
  const dimY = 112;
  const dimZ = 100;
  const cx = 58;
  const cz = 50;

  // Exact target footprint: 108 x 104 x 92 voxels = 5.40m W x 5.20m H x 4.60m D
  const xMin = 4;
  const xMax = 111;
  const zMin = 4;
  const zMax = 95;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const graniteXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6c747e,
    plane: 'xy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0x3b4149,
    variation: 0.08,
    seed: 401,
  });
  const graniteZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x636b75,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x373c44,
    variation: 0.08,
    seed: 409,
  });
  const graniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x767f89,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x424850,
    variation: 0.07,
    seed: 419,
  });
  const roughGranite = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1, 421);
    return n > 0.65 ? 0x7a828c : n > 0.32 ? 0x5d656f : 0x484f58;
  };
  const heavyPine = paint('timber', 0x473324, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.08 });
  const benchPine = paint('timber', 0x61442f, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.07 });
  const slateRoof = paint('tile', 0x353f48, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.06 });
  const forgedIron = paint('metal', 0x2c3138, { variance: 0.07 });
  const agedBrass = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.22 + z * 0.28) * 0.5 + 0.5;
    return lerpColorHex(0x886c36, 0xcfaa58, s * 0.72 + 0.2);
  };
  const snowBank = (x, y, z) => {
    const spark = Math.sin(x * 0.18 + z * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0xd0e2f0, 0xeef5fc, spark * 0.72 + 0.22);
  };
  const pineNeedle = (x, y, z) => {
    const w = Math.sin(x * 0.25 + y * 0.2 + z * 0.22);
    return w > 0.4 ? 0x3b6a41 : w > -0.3 ? 0x284e2e : 0x1b3720;
  };
  const cutEndgrain = (x, y, z) => {
    const ring = ((Math.floor(x) + Math.floor(y)) % 2 === 0);
    return ring ? 0xb88b5a : 0x8f663c;
  };
  const emberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.45 + y * 0.55 + z * 0.4) * 0.5 + 0.5;
    if (p > 0.72) return 0xffe985;
    if (p > 0.36) return 0xff9a29;
    return 0xd9471a;
  };

  // ---------------------------------------------------------------------------
  // 1. Granite Mountain-Pass Terrace & Wind-Packed Snow Apron (y = 0..8)
  // ---------------------------------------------------------------------------
  const floorTopY = 8; // 0.40m shelter slate floor
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = z - cz;
      const inOuterMargin = dx > 44 || dz < -36 || dz > 34;
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      const cornerCut = edgeX < 8 && edgeZ < 8 && (8 - edgeX) + (8 - edgeZ) > 10;
      if (cornerCut) continue;

      if (inOuterMargin) {
        const edgeNoise = Math.sin(x * 0.14 + z * 0.18) + Math.cos(x * 0.09 - z * 0.15);
        const isSnow = (dz < -16 && edgeNoise > -0.8) || (dx > 43 && edgeNoise > -0.45 && dz < 26) || (hash2(x >> 2, z >> 2, 439) > 0.56 && dz < 20);
        const driftH = isSnow ? Math.max(1, Math.min(4, Math.round(1.5 + (dz < -24 ? 1.8 : 0.5) + Math.sin(x * 0.16 + z * 0.12) * 1.1))) : 1;
        g.set(x, 0, z, roughGranite(x, 0, z), 'stone');
        for (let y = 1; y <= driftH; y += 1) {
          g.set(x, y, z, isSnow ? snowBank(x, y, z) : roughGranite(x, y, z), isSnow ? 'snow' : 'stone');
        }
      } else {
        g.set(x, 0, z, roughGranite(x, 0, z), 'stone');
        g.set(x, 1, z, roughGranite(x, 1, z), 'stone');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughGranite, 'stone');

  // Solid raised granite shelter terrace (x: cx-42..cx+42, z: cz-32..cz+28, y: 2..8)
  for (let y = 2; y <= floorTopY; y += 1) {
    for (let z = cz - 32; z <= cz + 28; z += 1) {
      for (let x = cx - 42; x <= cx + 42; x += 1) {
        const isEdge = x === cx - 42 || x === cx + 42 || z === cz - 32 || z === cz + 28;
        if (y === floorTopY) {
          // Hearth apron inlaid right around central fireplace
          const nearHearth = Math.abs(x - cx) <= 18 && z >= cz - 24 && z <= cz - 4;
          g.set(x, y, z, nearHearth ? shadeColorHex(graniteXZ(x, y, z), 0.88) : graniteXZ(x, y, z), 'ashlar');
        } else if (isEdge) {
          g.set(x, y, z, x === cx - 42 || x === cx + 42 ? graniteZY(x, y, z) : graniteXY(x, y, z), y < 5 ? 'stone' : 'ashlar');
        } else {
          g.set(x, y, z, roughGranite(x, y, z), 'stone');
        }
      }
    }
  }
  // Wide granite entrance approach step (+Z)
  g.box(cx - 28, 2, cz + 28, cx + 28, 5, cz + 35, graniteXY, 'ashlar');
  g.box(cx - 28, 5, cz + 28, cx + 28, 5, cz + 35, graniteXZ, 'ashlar');

  // Soft snow drifts banked naturally against rear & outer flank foundation corners
  for (const [sx, sy, sz, rx, ry, rz] of [
    [cx - 43, 3, cz - 24, 6.5, 4.0, 12.0],
    [cx + 43, 3, cz - 22, 6.0, 3.8, 11.0],
    [cx - 38, 3, cz + 24, 6.0, 2.5, 6.5],
    [cx + 38, 3, cz + 22, 5.5, 2.2, 6.0],
    [cx - 28, 3, cz - 34, 14.0, 3.6, 5.5],
    [cx + 28, 3, cz - 34, 14.0, 3.6, 5.5],
  ]) {
    g.ellipsoid(sx, sy, sz, rx, ry, rz, snowBank, 'snow');
    g.ellipsoid(sx, 0, sz, rx * 0.9, 1.8, rz * 0.9, roughGranite, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Open Three-Sided Heavy-Timber & Granite Refuge Walls (y = 9..52)
  // ---------------------------------------------------------------------------
  const wx0 = cx - 39;
  const wx1 = cx + 39;
  const wz0 = cz - 28;
  const wz1 = cz + 24;
  const plateY = 50;

  // Heavy battered rear granite windbreak wall (-Z)
  for (let y = floorTopY + 1; y <= plateY; y += 1) {
    const zBack = wz0 - (y < 24 ? 1 : 0);
    for (let x = wx0; x <= wx1; x += 1) {
      g.box(x, y, zBack, x, y, wz0 + 4, (y < 20 && hash2(x >> 1, y >> 1, 457) > 0.7) ? roughGranite : graniteXY, (y < 18) ? 'stone' : 'ashlar');
    }
  }
  // Partial shelter cheek stone wing walls framing west firewood bay & east resting bench
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? wx0 - 1 : wx1 - 4;
    const x1 = sx < 0 ? wx0 + 4 : wx1 + 1;
    // Solid windbreak back half of each side wall
    g.box(x0, floorTopY + 1, wz0, x1, plateY - 4, wz0 + 22, graniteZY, 'ashlar');
    // Low granite parapet knee-wall continuing toward front post (welcoming open sides!)
    g.box(x0, floorTopY + 1, wz0 + 22, x1, floorTopY + 11, wz1 - 2, graniteZY, 'ashlar');
    g.box(x0 - 1, floorTopY + 11, wz0 + 22, x1 + 1, floorTopY + 12, wz1 - 2, graniteXZ, 'ashlar');
  }

  // Massive Ironthorn dark-pine corner & intermediate posts with forged iron strap shoes
  const posts = [
    [wx0 + 1, wz0 + 2], [wx1 - 1, wz0 + 2],
    [wx0 + 1, wz1],     [wx1 - 1, wz1],
  ];
  for (const [px, pz] of posts) {
    g.box(px - 3, floorTopY + 1, pz - 3, px + 3, floorTopY + 5, pz + 3, forgedIron, 'iron');
    g.box(px - 2, floorTopY + 5, pz - 2, px + 2, plateY + 2, pz + 2, heavyPine, 'timber');
    g.box(px - 3, plateY - 4, pz - 3, px + 3, plateY - 2, pz + 3, forgedIron, 'iron');
  }
  // Heavy longitudinal wall plates & front portal crossbeam tie-beam (generous 2.1m+ headroom!)
  g.box(wx0 - 2, plateY - 1, wz1 - 2, wx1 + 2, plateY + 3, wz1 + 2, heavyPine, 'timber');
  g.box(wx0 - 2, plateY - 1, wz0, wx0 + 3, plateY + 3, wz1 + 2, heavyPine, 'timber');
  g.box(wx1 - 3, plateY - 1, wz0, wx1 + 2, plateY + 3, wz1 + 2, heavyPine, 'timber');
  // Diagonal heavy pine knee braces framing the grand welcoming front entrance opening
  drawLine6(g, wx0 + 2, plateY - 13, wz1, wx0 + 14, plateY, wz1, heavyPine, 'timber', 1.35);
  drawLine6(g, wx1 - 2, plateY - 13, wz1, wx1 - 14, plateY, wz1, heavyPine, 'timber', 1.35);
  drawLine6(g, wx0 + 1, plateY - 12, wz0 + 22, wx0 + 1, plateY, wz0 + 34, heavyPine, 'timber', 1.2);
  drawLine6(g, wx1 - 1, plateY - 12, wz0 + 22, wx1 - 1, plateY, wz0 + 34, heavyPine, 'timber', 1.2);

  // Small pine evergreen wreath/garland mounted above center of front beam
  const grY = plateY + 1;
  for (let a = 0; a < 18; a += 1) {
    const th = (a / 18) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(th) * 4.5, grY + Math.sin(th) * 4.5, wz1 + 3, 1.4, 1.4, 1.2, pineNeedle, 'foliage');
  }
  g.ellipsoid(cx, grY + 4.5, wz1 + 4, 1.5, 1.2, 1.0, agedBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Hooded Granite Fireplace, Flared Chimney Stack (5.20m) & Ember-Log Hearth
  // ---------------------------------------------------------------------------
  const hpZ = wz0 + 5;
  // Broad stepped firebox base hearth slab
  g.box(cx - 16, floorTopY + 1, hpZ - 4, cx + 16, floorTopY + 3, hpZ + 11, graniteXZ, 'ashlar');
  // Thick soot-framed stone firebox jambs flanking open hearth cavity
  g.box(cx - 15, floorTopY + 4, hpZ - 4, cx - 9, 29, hpZ + 8, graniteXY, 'ashlar');
  g.box(cx + 9,  floorTopY + 4, hpZ - 4, cx + 15, 29, hpZ + 8, graniteXY, 'ashlar');
  // Rear dark soot-blackened firebox back wall
  g.box(cx - 9, floorTopY + 4, hpZ - 5, cx + 9, 32, hpZ - 1, roughGranite, 'stone');
  // Clear firebox opening thoroughly
  g.clearBox(cx - 8, floorTopY + 4, hpZ, cx + 8, 28, hpZ + 10);

  // Heavy forged-iron mantel strap bar & corner rivets
  g.box(cx - 17, 29, hpZ + 6, cx + 17, 32, hpZ + 10, forgedIron, 'iron');
  for (const rx of [-14, -6, 6, 14]) {
    g.box(cx + rx, 30, hpZ + 10, cx + rx + 1, 31, hpZ + 11, agedBrass, 'brass');
  }
  // Dramatic sloped projecting stone chimney hood rising cleanly up through gable roof!
  for (let y = 32; y <= 52; y += 1) {
    const t = (y - 32) / 20;
    const hw = Math.round(16 - t * 6);
    const frontZ = Math.round(hpZ + 9 - t * 4);
    g.box(cx - hw, y, hpZ - 9, cx + hw, y, frontZ, graniteXY, y % 4 === 0 ? 'stone' : 'ashlar');
  }
  // Massive external flared granite chimney stack crowning exact y = 103 (5.20m!)
  for (let y = 52; y <= 96; y += 1) {
    const t = (y - 52) / 44;
    const hw = Math.round(10 - t * 2);
    const hdBack = hpZ - 10;
    const hdFront = hpZ + 3;
    g.box(cx - hw, y, hdBack, cx + hw, y, hdFront, y < 74 ? roughGranite : graniteXY, y % 5 === 0 ? 'stone' : 'ashlar');
    // Molded projecting chimney belt collar
    if (y === 94 || y === 95) {
      g.box(cx - hw - 1, y, hdBack - 1, cx + hw + 1, y, hdFront + 1, graniteXZ, 'ashlar');
    }
  }
  // Chimney smoke throat clear recess + 4 corner rain-cap piers + slate cap + iron spark cage (5.20m!)
  const chMidZ = hpZ - 3;
  g.clearBox(cx - 5, 93, chMidZ - 3, cx + 5, 96, chMidZ + 3);
  for (const [ox, oz] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) {
    g.box(cx + ox - 1, 96, chMidZ + oz - 1, cx + ox + 1, 100, chMidZ + oz + 1, roughGranite, 'stone');
  }
  // Flue slate rain-cap slab (y = 100..101) + wrought-iron spark vane crowning exact y = 103
  g.box(cx - 9, 100, chMidZ - 6, cx + 9, 101, chMidZ + 6, graniteXZ, 'ashlar');
  g.box(cx - 1, 102, chMidZ - 1, cx + 1, 103, chMidZ + 1, forgedIron, 'iron');
  // Light dusting of wind-blown snow on leeward rear edge of chimney cap
  g.box(cx - 8, 102, chMidZ - 5, cx + 8, 102, chMidZ - 1, snowBank, 'snow');

  // Glowing Amber Ember-Log Hearth inside firebox!
  // Forged iron andirons anchored squarely on hearth floor (y = 12)
  for (const ox of [-4, 4]) {
    g.box(cx + ox, floorTopY + 4, hpZ + 1, cx + ox, floorTopY + 7, hpZ + 7, forgedIron, 'iron');
    g.box(cx + ox, floorTopY + 7, hpZ + 6, cx + ox, floorTopY + 9, hpZ + 7, forgedIron, 'iron');
  }
  // Glowing ember bed coals (2+ vox thick so LOD1 radiates warmth!)
  g.ellipsoid(cx, floorTopY + 5, hpZ + 3, 6.2, 1.8, 4.0, emberGlow, 'emissive_rune');
  // Crossed charred pine hearth logs showing bright glowing ends
  drawLine6(g, cx - 6, floorTopY + 6, hpZ + 2, cx + 6, floorTopY + 9, hpZ + 4, heavyPine, 'timber', 1.4);
  drawLine6(g, cx + 6, floorTopY + 6, hpZ + 2, cx - 5, floorTopY + 9, hpZ + 5, heavyPine, 'timber', 1.4);
  // Warm cut endgrain butt faces visible on outer ends of hearth logs
  g.box(cx - 7, floorTopY + 5, hpZ + 1, cx - 6, floorTopY + 7, hpZ + 3, cutEndgrain, 'endgrain');
  g.box(cx + 6, floorTopY + 5, hpZ + 1, cx + 7, floorTopY + 7, hpZ + 3, cutEndgrain, 'endgrain');
  // Leaping layered amber-gold hearth flame tongues
  g.sculptTaperedSpine([
    { x: cx, y: floorTopY + 7, z: hpZ + 3, rx: 3.6, ry: 2.0, rz: 2.5 },
    { x: cx - 1, y: floorTopY + 11, z: hpZ + 3, rx: 2.4, ry: 1.8, rz: 1.8 },
    { x: cx + 1, y: floorTopY + 15, z: hpZ + 3, rx: 1.2, ry: 1.4, rz: 1.2 },
  ], { matKey: 'emissive_rune', colorFn: emberGlow, stepsPerSeg: 6 });

  // ---------------------------------------------------------------------------
  // 4. Stacked Cut-Endgrain Firewood Bay (West Interior Wall, -X)
  // ---------------------------------------------------------------------------
  const bayX0 = wx0 + 5;
  const bayX1 = wx0 + 18;
  const bayZ0 = wz0 + 6;
  const bayZ1 = wz0 + 21;
  // Timber firewood rack frame anchored solidly onto stone floor & back wall
  g.box(bayX0, floorTopY + 1, bayZ0, bayX1, floorTopY + 2, bayZ1, heavyPine, 'timber');
  g.box(bayX1 - 1, floorTopY + 1, bayZ0, bayX1, 31, bayZ0 + 1, heavyPine, 'timber');
  g.box(bayX1 - 1, floorTopY + 1, bayZ1 - 1, bayX1, 31, bayZ1, heavyPine, 'timber');
  // Staggered stacked cylindrical split logs showing bright cut-endgrain faces toward +Z/+X!
  for (let row = 0; row < 5; row += 1) {
    const ly = floorTopY + 4 + row * 3;
    const count = row % 2 === 0 ? 3 : 2;
    for (let li = 0; li < count; li += 1) {
      const lx = bayX0 + 2 + li * 4 + (row % 2 === 0 ? 0 : 2);
      // Bark log body extending along Z (touching row below cleanly!)
      g.box(lx, ly - 2, bayZ0 + 1, lx + 2, ly + 1, bayZ1 - 1, heavyPine, 'timber');
      // Rich concentric warm honey cut-endgrain face exposed right at front of rack (+Z)!
      g.box(lx, ly - 2, bayZ1 - 1, lx + 2, ly + 1, bayZ1, cutEndgrain, 'endgrain');
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Timber Pilgrim Resting Bench (East Interior Side, +X)
  // ---------------------------------------------------------------------------
  const bnX0 = wx1 - 19;
  const bnX1 = wx1 - 8;
  const bnZ0 = wz0 + 10;
  const bnZ1 = wz1 - 4;
  // Thick dark-pine slab bench seat (topY = floorTopY + 9 = 17 -> 0.85m!)
  g.box(bnX0, floorTopY + 7, bnZ0, bnX1, floorTopY + 9, bnZ1, benchPine, 'timber');
  // Splayed mortised trestle legs grounded solidly on shelter slate floor
  for (const lz of [bnZ0 + 2, bnZ1 - 2]) {
    g.box(bnX0 + 1, floorTopY + 1, lz - 1, bnX0 + 3, floorTopY + 7, lz + 1, heavyPine, 'timber');
    g.box(bnX1 - 3, floorTopY + 1, lz - 1, bnX1 - 1, floorTopY + 7, lz + 1, heavyPine, 'timber');
    g.box(bnX0 + 1, floorTopY + 3, lz, bnX1 - 1, floorTopY + 4, lz, heavyPine, 'timber');
  }
  // Low forged-iron stretcher bar between front & rear trestle legs
  g.box(Math.round((bnX0 + bnX1) * 0.5), floorTopY + 3, bnZ0 + 2, Math.round((bnX0 + bnX1) * 0.5) + 1, floorTopY + 4, bnZ1 - 2, forgedIron, 'iron');

  // ---------------------------------------------------------------------------
  // 6. Steep Snow-Laden Ironthorn Gable Roof & Exposed Timber Rafters
  // ---------------------------------------------------------------------------
  const roofBaseY = plateY - 4; // 46
  const roofPeakY = 93;         // 4.70m steep gable ridge!
  const roofRise = roofPeakY - roofBaseY;
  const roofSpanX = 50;         // Wide alpine eaves overhanging shelter past x=cx±42
  const rz0 = wz0 - 6;
  const rz1 = wz1 + 10;

  // Rear gable granite stone tympanum closing -Z tightly around flared chimney
  for (let y = plateY; y <= roofPeakY - 2; y += 1) {
    const t = clamp((y - roofBaseY) / roofRise, 0, 1);
    const hw = Math.max(0, Math.round(roofSpanX * (1 - t)) - 6);
    g.box(cx - hw, y, wz0, cx + hw, y, wz0 + 3, graniteXY, 'ashlar');
  }
  // Front gable exposed heavy timber kingpost & diagonal collar truss (open soaring porch feel!)
  g.box(cx - 2, plateY + 2, wz1 - 1, cx + 2, roofPeakY - 4, wz1 + 1, heavyPine, 'timber');
  drawLine6(g, cx - 26, plateY + 2, wz1, cx, plateY + 28, wz1, heavyPine, 'timber', 1.3);
  drawLine6(g, cx + 26, plateY + 2, wz1, cx, plateY + 28, wz1, heavyPine, 'timber', 1.3);
  // Recessed dark timber vertical plank gable screen behind kingpost
  for (let y = plateY + 2; y <= roofPeakY - 3; y += 1) {
    const t = clamp((y - roofBaseY) / roofRise, 0, 1);
    const hw = Math.max(0, Math.round(roofSpanX * (1 - t)) - 7);
    if (hw > 1) {
      g.box(cx - hw, y, wz1 - 3, cx + hw, y, wz1 - 2, heavyPine, 'timber');
    }
  }

  // Sweeping steep slate slopes crowned with thick wind-packed snow blankets & overhang drip lip!
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / roofRise;
    const hw = Math.max(0, Math.round(roofSpanX * (1 - t)));
    const xL = cx - hw;
    const xR = cx + hw;
    for (let z = rz0; z <= rz1; z += 1) {
      const isBarge = z <= rz0 + 1 || z >= rz1 - 1;
      const isRafter = (z % 9 === 0);
      if (isBarge || (isRafter && y <= roofBaseY + 9)) {
        g.box(xL, y - 2, z, Math.min(xL + 2, xR), y - 1, z, heavyPine, 'timber');
        g.box(Math.max(xR - 2, xL), y - 2, z, xR, y - 1, z, heavyPine, 'timber');
      }
      // Dark mountain slate course underneath snow
      g.box(xL, y, z, Math.min(xL + 3, xR), y, z, slateRoof, 'tile');
      g.box(Math.max(xR - 3, xL), y, z, xR, y, z, slateRoof, 'tile');
      // Natural gravity-accumulated roof snow blanket with irregular slate eaves & warm chimney halo
      const distChimneyL = Math.hypot(xL - cx, z - (wz0 + 2));
      const distChimneyR = Math.hypot(xR - cx, z - (wz0 + 2));
      const eaveJitterL = hash2(Math.floor(z / 4), 1, 479) * 3.5 + hash2(Math.floor(z / 2), 2, 487) * 1.5;
      const eaveJitterR = hash2(Math.floor(z / 4), 3, 479) * 3.5 + hash2(Math.floor(z / 2), 4, 487) * 1.5;
      const inEaveSlateL = y < roofBaseY + eaveJitterL;
      const inEaveSlateR = y < roofBaseY + eaveJitterR;
      const nearChimneyMeltL = distChimneyL < 9.5 + hash2(z, y, 491) * 2.0;
      const nearChimneyMeltR = distChimneyR < 9.5 + hash2(z, y, 499) * 2.0;
      const snowThickL = y > roofPeakY - 12 ? 3 : (hash2(Math.floor(z / 3), Math.floor(y / 5), 503) > 0.55 ? 3 : 2);
      const snowThickR = y > roofPeakY - 12 ? 3 : (hash2(Math.floor(z / 3), Math.floor(y / 5), 509) > 0.55 ? 3 : 2);
      if (!inEaveSlateL && !nearChimneyMeltL) {
        g.box(xL, y + 1, z, Math.min(xL + 2, xR), y + snowThickL, z, snowBank, 'snow');
      }
      if (!inEaveSlateR && !nearChimneyMeltR) {
        g.box(Math.max(xR - 2, xL), y + 1, z, xR, y + snowThickR, z, snowBank, 'snow');
      }
    }
    if (hw <= 2) {
      g.box(cx - 2, y, rz0, cx + 2, y + 2, rz1, heavyPine, 'timber');
      g.box(cx - 2, y + 3, rz0, cx + 2, y + 4, rz1, snowBank, 'snow');
    }
  }
  // Exposed timber bargeboards edging snow-heavy front & rear eaves
  drawBeam6(g, cx - 48, roofBaseY, rz1, cx, roofPeakY - 1, rz1, heavyPine, 'timber', 1, 1, 1);
  drawBeam6(g, cx + 48, roofBaseY, rz1, cx, roofPeakY - 1, rz1, heavyPine, 'timber', 1, 1, 1);
  drawBeam6(g, cx - 48, roofBaseY, rz0, cx, roofPeakY - 1, rz0, heavyPine, 'timber', 1, 1, 1);
  drawBeam6(g, cx + 48, roofBaseY, rz0, cx, roofPeakY - 1, rz0, heavyPine, 'timber', 1, 1, 1);

  // ---------------------------------------------------------------------------
  // 7. Hanging Bronze Pass-Bell Under Front-Right Porch Bracket
  // ---------------------------------------------------------------------------
  const blX = wx1 - 11;
  const blZ = wz1 + 2;
  // Forged iron scroll bracket projecting cleanly off front crossbeam
  g.box(blX - 1, plateY - 2, blZ - 3, blX + 1, plateY + 1, blZ + 4, forgedIron, 'iron');
  drawLine6(g, blX, plateY - 6, blZ - 1, blX, plateY - 1, blZ + 3, forgedIron, 'iron', 0.85);
  // Solid iron suspension pin tying bracket directly into headstock & bell crown
  g.box(blX - 1, plateY - 4, blZ + 1, blX + 1, plateY, blZ + 3, forgedIron, 'iron');
  // Timber headstock + turned flared aged brass mountain pass-bell
  g.box(blX - 3, plateY - 3, blZ + 2, blX + 3, plateY - 2, blZ + 3, heavyPine, 'timber');
  for (let dy = 0; dy <= 9; dy += 1) {
    const t = dy / 9; // 0 = mouth, 9 = crown
    const rOuter = t < 0.25 ? 4.2 - t * 3.2 : 3.4 - (t - 0.25) * 2.1;
    const rInner = t > 0.7 ? 0 : Math.max(0, rOuter - 1.55);
    const by = plateY - 12 + dy;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter || d < rInner) continue;
        g.set(blX + dx, by, blZ + 2 + dz, shadeColorHex(agedBrass(blX + dx, by, blZ + 2 + dz), t < 0.15 ? 1.15 : 0.98), 'brass');
      }
    }
  }
  // Iron clapper & pull cord reaching traveler hand height (2-vox thick, anchored into bell beam!)
  drawLine6(g, blX, plateY - 4, blZ + 2, blX, plateY - 14, blZ + 2, forgedIron, 'iron', 0.7);
  drawLine6(g, blX + 1, plateY - 2, blZ + 2, blX + 4, plateY - 2, blZ + 2, forgedIron, 'iron', 0.7);
  drawBeam6(g, blX + 4, plateY - 2, blZ + 2, blX + 4, floorTopY + 19, blZ + 2, forgedIron, 'iron', 1, 0, 1);
  g.box(blX + 3, floorTopY + 16, blZ + 1, blX + 5, floorTopY + 19, blZ + 3, agedBrass, 'brass');
  g.clear(blX + 4, floorTopY + 17, blZ + 2);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_step`,
      minX: -1.4,
      maxX: 1.4,
      minZ: 1.35,
      maxZ: 1.75,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_shelter_floor`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.15,
      maxZ: 1.35,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_resting_bench_seat`,
      minX: 0.95,
      maxX: 1.55,
      minZ: -0.9,
      maxZ: 1.0,
      topY: 0.85,
      bottomY: 0.45,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishShrineHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.10,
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
  name: '铁棘高山炉火朝圣庇护所',
  nameEn: 'Alpine Hearthfire Pilgrim Shelter',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
