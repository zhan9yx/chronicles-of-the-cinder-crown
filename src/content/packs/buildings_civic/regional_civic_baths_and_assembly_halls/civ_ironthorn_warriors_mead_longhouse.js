/**
 * @file src/content/packs/buildings_civic/regional_civic_baths_and_assembly_halls/civ_ironthorn_warriors_mead_longhouse.js
 * Ironthorn Warriors' Mead Longhouse (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 6.80m H x 6.20m D -> 152 x 136 x 124 vox occupied):
 * - Dramatic steep-pitched Nordic triple-aisled stave & timber war-hall with drifted snow
 *   pillows, weathered wood-shake roof tiles, and 2-vox rooted glistening eave icicles (`ice`)
 * - Bold front AND rear crossed carved dragon-prow gable finials with brass eye studs,
 *   open horned jaws & bronze spine crests crowning exact 6.80m peak
 * - Massive battered alpine granite buttresses bracing side walls between tall glowing
 *   hearth-hall lancet windows (`emissive_rune`)
 * - Iron-studded arch doorway (unobstructed 1.60m clear width x 2.05m clear height)
 *   flanked by hanging circular horned warrior shields & glowing twin iron fire-braziers
 * - Raised central ridge smoke-louver chimney lantern & warm long-hearth interior tables
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawPedestalBrazier,
  drawWallBanner,
  drawWindowX,
  fillBox,
  finishCivicHallHandle,
  hash2,
  makeToneNoise,
  pinFootprintBounds,
} from './civic_hall_helpers.js';

export const entryId = 'civ_ironthorn_warriors_mead_longhouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed iron-studded arch doorway (x = 62..93)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'snow',
  'ice',
  'iron',
  'brass',
  'fur',
  'fabric',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

/**
 * Circular warrior round shield with quartered crimson/slate face, iron rim, domed boss,
 * and optional sweeping pale ivory horns projecting from the rim.
 */
function drawHornedShield(g, cx, cy, zWall, dir, radius, redFn, slateFn, ironFn, brassFn, hornFn, withHorns = true) {
  const zBack = zWall + dir;
  const zRim = zWall + dir * 2;
  const r2 = radius * radius + 0.4;
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const dist = Math.sqrt(d2);
      const px = Math.round(cx + dx);
      const py = Math.round(cy + dy);
      if (dist >= radius - 1.35) {
        g.set(px, py, zBack, ironFn(px, py, zBack), 'iron');
        g.set(px, py, zRim, ironFn(px, py, zRim), 'iron');
      } else if (dist <= 2.3) {
        g.set(px, py, zBack, brassFn(px, py, zBack), 'brass');
        g.set(px, py, zRim, ironFn(px, py, zRim), 'iron');
      } else {
        const isRed = (dx >= 0 && dy >= 0) || (dx < 0 && dy < 0);
        g.set(px, py, zBack, isRed ? redFn(px, py, zBack) : slateFn(px, py, zBack), 'fabric');
      }
    }
  }
  if (withHorns) {
    // Sweeping 6-connected ivory battle horns arcing outward & upward
    drawBeam6(g, cx - radius, cy + 1, zBack, cx - radius - 4, cy + 5, zBack, hornFn, 'ashlar', 1, 1, 1);
    drawBeam6(g, cx - radius - 4, cy + 5, zBack, cx - radius - 3, cy + 8, zBack, hornFn, 'ashlar', 1, 1, 1);
    drawBeam6(g, cx + radius - 1, cy + 1, zBack, cx + radius + 3, cy + 5, zBack, hornFn, 'ashlar', 1, 1, 1);
    drawBeam6(g, cx + radius + 3, cy + 5, zBack, cx + radius + 2, cy + 8, zBack, hornFn, 'ashlar', 1, 1, 1);
  }
}

/**
 * Dramatic crossed carved Nordic dragon-prow gable finials crossing above ridge peak.
 * Minimum 2-vox thick 6-connected timbers survive LOD1 pooling identically.
 */
function drawCrossedDragonProw(g, cx, zGable, dirZ, peakY, timberFn, darkTimberFn, brassFn, endgrainFn) {
  // Base crossing rafters climbing from roof slope into peak intersection
  const z0 = dirZ > 0 ? zGable - 2 : zGable;
  const z1 = dirZ > 0 ? zGable + 1 : zGable + 3;
  // Left sloping bargeboard crossing upward to RIGHT dragon head
  drawBeam6(g, cx - 28, peakY - 30, z0, cx + 12, peakY + 14, z0, timberFn, 'timber', 2, 2, 2);
  // Right sloping bargeboard crossing upward to LEFT dragon head
  drawBeam6(g, cx + 26, peakY - 30, z0, cx - 14, peakY + 14, z0, timberFn, 'timber', 2, 2, 2);
  // Central brass dragon-knot collar clamping crossed bargeboards
  fillBox(g, cx - 4, peakY - 4, z0 - 1, cx + 5, peakY + 3, z1 + 1, brassFn, 'brass');
  // Carved timber ridge beam tail projecting forward beneath knot (`endgrain`)
  fillBox(g, cx - 2, peakY - 12, z0, cx + 3, peakY - 6, zGable + dirZ * 4, darkTimberFn, 'timber');
  fillBox(g, cx - 2, peakY - 12, zGable + dirZ * 5, cx + 3, peakY - 6, zGable + dirZ * 5, endgrainFn, 'endgrain');

  // Sculpted LEFT & RIGHT Nordic dragon heads curving outward near peak y = 135
  for (const sgn of [-1, 1]) {
    const neckX = cx + sgn * 13;
    const headX = cx + sgn * 22;
    const headY = peakY + 17;
    // Neck curve up and outward
    drawBeam6(g, neckX - (sgn > 0 ? 1 : 1), peakY + 12, z0, headX, headY, z0, timberFn, 'timber', 2, 2, 2);
    // Upper snout & open lower jaw framing carved mouth gap
    drawBeam6(g, headX, headY + 2, z0, headX + sgn * 7, headY + 3, z0, darkTimberFn, 'timber', 1, 2, 2);
    drawBeam6(g, headX, headY - 2, z0, headX + sgn * 6, headY - 4, z0, darkTimberFn, 'timber', 1, 1, 2);
    // Swept-back crest horn reaching exact peak y = 135 (spanY=1 stamps py and py+1 -> 6.80m!)
    drawBeam6(g, headX - sgn * 2, headY + 3, z0, headX - sgn * 6, Math.min(134, headY + 7), z0, brassFn, 'brass', 1, 1, 2);
    // Glowing brass dragon eye studs on both lateral sides
    fillBox(g, headX + sgn * 1, headY + 2, z0 - 1, headX + sgn * 2, headY + 3, z0 + 3, brassFn, 'brass');
    // Jagged brass tongue/fang ridge inside jaws
    fillBox(g, headX + sgn * 4, headY, z0, headX + sgn * 5, headY + 2, z0 + 2, brassFn, 'brass');
  }
}

/**
 * 2-vox rooted glistening alpine icicle pendant attached firmly beneath snow-drifted eave.
 */
function drawIcicle(g, x, eaveY, z, len, iceFn) {
  fillBox(g, x, eaveY - 2, z, x + 1, eaveY, z + 1, iceFn, 'ice');
  if (len >= 5) {
    fillBox(g, x, eaveY - 4, z, x + 1, eaveY - 3, z + 1, iceFn, 'ice');
    fillBox(g, x, eaveY - len, z, x, eaveY - 5, z + 1, iceFn, 'ice');
  } else {
    fillBox(g, x, eaveY - len, z, x + 1, eaveY - 3, z + 1, iceFn, 'ice');
  }
}

/**
 * Battered sloping alpine granite buttress pier capped with drifted snow pillow.
 */
function drawStoneButtress(g, bx, bz, signX, baseY, topY, graniteFn, ashlarFn, snowFn) {
  for (let y = baseY; y <= topY; y += 1) {
    const t = (y - baseY) / Math.max(1, topY - baseY);
    const depth = Math.round(9 * (1 - t * 0.55));
    const x0 = signX < 0 ? bx - depth : bx;
    const x1 = signX < 0 ? bx : bx + depth;
    fillBox(g, x0, y, bz - 3, x1, y, bz + 3, y % 5 === 0 ? ashlarFn : graniteFn, y % 5 === 0 ? 'ashlar' : 'stone');
  }
  // Thick drifted snow pillow capping shoulder slope
  const capX0 = signX < 0 ? bx - 7 : bx;
  const capX1 = signX < 0 ? bx : bx + 7;
  fillBox(g, capX0, topY + 1, bz - 3, capX1, topY + 3, bz + 3, snowFn, 'snow');
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..153 (7.60m), y: 0..135 (6.80m), z: 2..125 (6.20m)
  const g = new VoxelCraftGrid(156, 140, 128, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 77.5;
  const czMid = 56.5;

  // Ironthorn alpine northern palette (ALL canonical paint() presets!)
  const graniteXY = paint('ashlar', 0x565c66, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.1 });
  const graniteZY = paint('ashlar', 0x4f5660, { plane: 'zy', courseH: 5, blockW: 11, variance: 0.1 });
  const graniteXZ = paint('ashlar', 0x5d646e, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.08 });
  const ashlarFn = paint('ashlar', 0x8a9199, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.07 });
  const hornIvoryFn = paint('plaster', 0xe2dac7, { plane: 'xy', variance: 0.06 });
  const darkSpruceFn = paint('timber', 0x4b301f, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.09 });
  const darkSpruceZY = paint('timber', 0x472d1d, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.09 });
  const dragonTimberFn = paint('timber', 0x352014, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0x7c5033, { variance: 0.09 });
  const shingleFn = paint('tile', 0x363b42, { plane: 'zy', courseH: 4, blockW: 7, variance: 0.09 });
  const shingleTopFn = paint('tile', 0x3f454e, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.09 });
  const snowFn = makeToneNoise(0xe4ecf4, 0xcad8e6, 223, 2);
  const iceFn = makeToneNoise(0x9bd7eb, 0xc8eef9, 251, 1);
  const ironFn = paint('metal', 0x2a2e35, { variance: 0.08 });
  const brassFn = paint('metal', 0xcfa042, { variance: 0.09 });
  const furFn = paint('fur', 0x6b5644, { variance: 0.1 });
  const crimsonFn = paint('silk', 0x8a2224, { variance: 0.08 });
  const slateBannerFn = paint('silk', 0x2d3f54, { variance: 0.08 });
  const glowFn = (x, y, z) => lerpColorHex(0xff9c2e, 0xffdf80, hash2(x >> 1, y + z, 281));

  // 1. Snow-Drifted Alpine Granite Foundation Terrace (minY === 0)
  fillBox(g, 8, 0, 10, 147, 5, 118, graniteXZ, 'stone');
  // Continuous low granite footing apron flush to exact even-odd bounds x:2..153, z:2..125
  fillBox(g, 2, 0, 46, 7, 1, 80, graniteXY, 'stone');
  fillBox(g, 148, 0, 46, 153, 1, 80, graniteXY, 'stone');
  fillBox(g, 56, 0, 2, 99, 1, 9, graniteXY, 'stone');
  fillBox(g, 56, 0, 119, 99, 1, 125, graniteXY, 'stone');
  pinFootprintBounds(g, 2, 153, 2, 125, cx, 63.5, graniteXY, 'stone');
  // Smooth continuous snowbanks pooling organically along outer terrace edges
  for (let z = 11; z <= 117; z += 1) {
    for (let x = 9; x <= 146; x += 1) {
      const edgeDist = Math.min(x - 9, 146 - x, z - 11, 117 - z);
      const wave = 4.2 + Math.sin(x * 0.17 + z * 0.13) * 1.4;
      if (edgeDist < wave) {
        fillBox(g, x, 5, z, x, edgeDist < 2.2 ? 6 : 5, z, snowFn, 'snow');
      }
    }
  }
  // Raised granite foundation plinth under triple-aisled longhouse (y = 0..13)
  fillBox(g, 18, 0, 16, 137, 13, 98, graniteXY, 'stone');
  fillBox(g, 18, 12, 16, 137, 14, 98, ashlarFn, 'ashlar');
  // Front entry porch foundation apron (y = 0..5)
  fillBox(g, 48, 0, 98, 107, 5, 118, graniteXZ, 'stone');
  fillBox(g, 58, 0, 119, 97, 3, 122, ashlarFn, 'ashlar');

  // 2. Triple-Aisled Nordic Stave Walls (Central Nave + Low Side Aisles)
  // Low side aisle outer walls (x = 20..36 & 119..135, z = 20..94, y = 14..42)
  fillBox(g, 20, 14, 20, 135, 42, 94, darkSpruceZY, 'timber');
  fillBox(g, 20, 14, 20, 135, 42, 24, darkSpruceFn, 'timber');
  fillBox(g, 20, 14, 90, 135, 42, 94, darkSpruceFn, 'timber');
  // Soaring central nave walls (x = 36..119, z = 16..96, y = 14..58)
  fillBox(g, 36, 14, 16, 119, 58, 96, darkSpruceFn, 'timber');
  fillBox(g, 36, 14, 16, 41, 58, 96, darkSpruceZY, 'timber');
  fillBox(g, 114, 14, 16, 119, 58, 96, darkSpruceZY, 'timber');

  // Notched projecting cabin log ends (`endgrain`) at all nave/aisle corners
  for (let y = 18; y <= 40; y += 6) {
    fillBox(g, 16, y, 20, 20, y + 3, 23, darkSpruceFn, 'timber');
    fillBox(g, 15, y, 20, 15, y + 3, 23, endgrainFn, 'endgrain');
    fillBox(g, 135, y, 20, 139, y + 3, 23, darkSpruceFn, 'timber');
    fillBox(g, 140, y, 20, 140, y + 3, 23, endgrainFn, 'endgrain');
    fillBox(g, 16, y, 91, 20, y + 3, 94, darkSpruceFn, 'timber');
    fillBox(g, 15, y, 91, 15, y + 3, 94, endgrainFn, 'endgrain');
    fillBox(g, 135, y, 91, 139, y + 3, 94, darkSpruceFn, 'timber');
    fillBox(g, 140, y, 91, 140, y + 3, 94, endgrainFn, 'endgrain');
  }

  // Hollow roaring longhouse interior (floor at y = 5!)
  g.clearBox(43, 6, 25, 112, 54, 88);
  fillBox(g, 43, 5, 25, 112, 5, 88, graniteXZ, 'stone');
  // Central roaring dry stone long-hearth pit visible through open portal!
  fillBox(g, 66, 6, 44, 89, 9, 72, graniteXY, 'stone');
  g.clearBox(70, 7, 48, 85, 10, 68);
  fillBox(g, 70, 7, 48, 85, 8, 68, glowFn, 'emissive_rune');
  fillBox(g, 74, 9, 54, 81, 10, 62, glowFn, 'emissive_rune');
  // Flanking oak mead-tables & fur-draped warrior benches
  for (const tx of [48, 98]) {
    fillBox(g, tx, 6, 36, tx + 9, 13, 76, darkSpruceZY, 'timber');
    fillBox(g, tx + 1, 14, 38, tx + 8, 15, 74, furFn, 'fur');
  }

  // Massive battered alpine granite buttress piers bracing both long side walls!
  for (const bz of [30, 56, 82]) {
    drawStoneButtress(g, 19, bz, -1, 0, 38, graniteZY, ashlarFn, snowFn);
    drawStoneButtress(g, 136, bz, 1, 0, 38, graniteZY, ashlarFn, snowFn);
  }

  // Warm glowing tall hearth-hall windows (`emissive_rune` behind iron lattice!)
  const hallWinOpts = {
    frameFn: darkSpruceZY,
    sillFn: ashlarFn,
    glowFn,
    sillMat: 'ashlar',
    frameMat: 'timber',
    arched: true,
    depth: 3,
    trimCol: ironFn,
    trimMat: 'iron',
    useGlass: false,
  };
  for (const [wz0, wz1] of [[38, 48], [64, 74]]) {
    drawWindowX(g, wz0, wz1, 18, 36, 20, -1, hallWinOpts);
    drawWindowX(g, wz0, wz1, 18, 36, 135, 1, hallWinOpts);
  }

  // Side aisle lean-to snow-drifted roofs sloping cleanly up to nave clerestory (y = 39..57)
  for (let i = 0; i <= 18; i += 1) {
    const y = 39 + i;
    const xL = 14 + i;
    const xR = 141 - i;
    fillBox(g, xL, y, 16, xL + 4, y + 1, 98, shingleTopFn, 'tile');
    fillBox(g, xR - 4, y, 16, xR, y + 1, 98, shingleTopFn, 'tile');
    // Smooth wind-carved scalloped snow blankets leaving cohesive dark shingle eaves visible
    for (let z = 16; z <= 98; z += 1) {
      const driftWave = Math.sin(z * 0.16 + 0.6) * 1.8 + Math.cos(z * 0.08) * 1.2;
      const inSnow = i >= 3 + Math.round(driftWave * 0.8) && i <= 17;
      const isEavePillow = i <= 1 && Math.sin(z * 0.22) > -0.2;
      if (inSnow || isEavePillow) {
        const depth = i > 11 || isEavePillow ? 3 : 2;
        fillBox(g, xL, y + 2, z, xL + 2, y + depth, z, snowFn, 'snow');
        fillBox(g, xR - 2, y + 2, z, xR, y + depth, z, snowFn, 'snow');
      }
    }
  }
  // Sparkling 2-vox rooted icicles hanging dramatically beneath side aisle eaves
  for (let z = 20; z <= 94; z += 10) {
    const len = 4 + Math.floor(hash2(14, z, 91) * 5);
    drawIcicle(g, 14, 38, z, len, iceFn);
    drawIcicle(g, 140, 38, z, len, iceFn);
  }

  // 3. Dramatic Steep-Pitched Nave Gable Roof (running Z = 12..100, peak y = 104!)
  const eaveY = 50;
  const ridgeY = 104;
  const eaveHalfX = 46; // spans x = 31..123
  for (let dy = 0; dy <= ridgeY - eaveY; dy += 1) {
    const t = dy / (ridgeY - eaveY);
    // Subtle concave Nordic Viking ship-hull flare near eaves!
    const hw = Math.round(eaveHalfX * Math.pow(1 - t, 0.85));
    const y = eaveY + dy;
    const xL = Math.round(cx - hw);
    const xR = Math.round(cx + hw);
    // Roof left & right timber/shingle shells (4 vox thick!)
    fillBox(g, xL, y, 12, xL + 4, y, 100, shingleFn, 'tile');
    fillBox(g, xR - 4, y, 12, xR, y, 100, shingleFn, 'tile');
    // Recessed carved timber gable triangles front & back (keep inside roof overhang!)
    if (hw > 5) {
      fillBox(g, xL + 5, y, 16, xR - 5, y, 19, darkSpruceFn, 'timber');
      fillBox(g, xL + 5, y, 93, xR - 5, y, 96, darkSpruceFn, 'timber');
    }
    // Smooth cohesive wind-swept snow blanket (unbroken upper drifts + scalloped lower troughs)
    for (let z = 12; z <= 100; z += 1) {
      const waveL = 0.28 + Math.sin(z * 0.14 + 0.5) * 0.14 + Math.cos(z * 0.07) * 0.08;
      const waveR = 0.30 + Math.cos(z * 0.13) * 0.14 + Math.sin(z * 0.065) * 0.08;
      const thickL = t > 0.58 || t < 0.06 ? 3 : 2;
      if (t >= waveL || t <= 0.07) {
        fillBox(g, xL - 1, y + 1, z, xL + 2, y + thickL, z, snowFn, 'snow');
      }
      if (t >= waveR || t <= 0.07) {
        fillBox(g, xR - 2, y + 1, z, xR + 1, y + thickL, z, snowFn, 'snow');
      }
    }
  }
  // Solid iron-strapped ridge beam capped with thick snow crest
  fillBox(g, Math.floor(cx) - 2, ridgeY, 12, Math.floor(cx) + 3, ridgeY + 3, 100, dragonTimberFn, 'timber');
  fillBox(g, Math.floor(cx) - 2, ridgeY + 4, 16, Math.floor(cx) + 3, ridgeY + 5, 96, snowFn, 'snow');
  // Eave hanging icicle clusters along main nave gable overhangs (front/rear + sides)
  for (let z = 18; z <= 94; z += 12) {
    drawIcicle(g, Math.round(cx - eaveHalfX), eaveY - 1, z, 5, iceFn);
    drawIcicle(g, Math.round(cx + eaveHalfX - 1), eaveY - 1, z, 5, iceFn);
  }

  // Tall glowing gable attic lancet windows (clear recess first so LOD0 shines brightly!)
  fillBox(g, 71, 60, 93, 84, 80, 97, dragonTimberFn, 'timber');
  g.clearBox(73, 62, 94, 82, 78, 98);
  fillBox(g, 73, 62, 95, 82, 78, 95, glowFn, 'emissive_rune');
  fillBox(g, 77, 62, 97, 78, 78, 97, ironFn, 'iron');
  fillBox(g, 73, 70, 97, 82, 71, 97, ironFn, 'iron');

  fillBox(g, 71, 60, 15, 84, 80, 19, dragonTimberFn, 'timber');
  g.clearBox(73, 62, 14, 82, 78, 18);
  fillBox(g, 73, 62, 17, 82, 78, 17, glowFn, 'emissive_rune');
  fillBox(g, 77, 62, 15, 78, 78, 15, ironFn, 'iron');
  fillBox(g, 73, 70, 15, 82, 71, 15, ironFn, 'iron');

  // 4. Crossed Carved Dragon-Prow Gable Finials (FRONT +Z & REAR -Z, peak exact y = 135!)
  drawCrossedDragonProw(g, Math.floor(cx), 100, 1, 110, darkSpruceFn, dragonTimberFn, brassFn, endgrainFn);
  drawCrossedDragonProw(g, Math.floor(cx), 12, -1, 110, darkSpruceFn, dragonTimberFn, brassFn, endgrainFn);

  // 5. Raised Central Ridge Smoke-Louver Chimney Lantern (y = 98..122!)
  fillBox(g, 66, 94, 42, 89, 108, 70, darkSpruceZY, 'timber');
  g.clearBox(68, 107, 45, 87, 114, 67);
  // Warm glowing hearth-firelight drifting through louver vents
  fillBox(g, 70, 107, 47, 85, 113, 65, glowFn, 'emissive_rune');
  // Iron cross-braced corner louver posts
  for (const [lx, lz] of [[66, 42], [87, 42], [66, 68], [87, 68]]) {
    fillBox(g, lx, 107, lz, lx + 2, 115, lz + 2, dragonTimberFn, 'timber');
  }
  for (let z = 49; z <= 61; z += 6) {
    fillBox(g, 66, 107, z, 67, 114, z + 1, ironFn, 'iron');
    fillBox(g, 88, 107, z, 89, 114, z + 1, ironFn, 'iron');
  }
  // Steep snow-capped smoke-louver mini-gable roof
  for (let dy = 0; dy <= 10; dy += 1) {
    const hw = 14 - Math.round(dy * 1.15);
    fillBox(g, Math.round(cx - hw), 115 + dy, 39, Math.round(cx + hw), 115 + dy, 73, shingleFn, 'tile');
    if (dy % 2 === 0 && hw > 1) {
      fillBox(g, Math.round(cx - hw), 116 + dy, 40, Math.round(cx + hw), 116 + dy, 72, snowFn, 'snow');
    }
  }
  fillBox(g, Math.floor(cx) - 1, 125, 38, Math.floor(cx) + 2, 127, 74, brassFn, 'brass');

  // 6. Iron-Studded Front Entry Porch, Arch Doorway (1.60m clear!), Horned Shields & Fire-Braziers
  // Projecting steep-gabled timber entry porch framing portal
  fillBox(g, 48, 6, 94, 107, 48, 110, darkSpruceFn, 'timber');
  // Clear unobstructed iron-studded arch doorway (x = 62..93 -> 32 vox = 1.60m, y = 6..46 -> 2.05m!)
  g.clearBox(62, 6, 82, 93, 46, 120);
  // Heavy stone arch voussoirs & iron studwork framing portal
  fillBox(g, 58, 6, 92, 61, 44, 112, graniteXY, 'stone');
  fillBox(g, 94, 6, 92, 97, 44, 112, graniteXY, 'stone');
  for (let x = 58; x <= 97; x += 1) {
    const dx = x - cx;
    if (Math.abs(dx) <= 19) {
      const archY = Math.round(42 + Math.sqrt(Math.max(0, 19 * 19 - dx * dx)) * 0.42);
      fillBox(g, x, archY, 107, x, archY + 4, 112, x % 4 === 0 ? ironFn : ashlarFn, x % 4 === 0 ? 'iron' : 'ashlar');
    }
  }
  // Open iron-studded oak double doors swung inward flush against reveals (outside x=62..93!)
  fillBox(g, 59, 6, 83, 61, 44, 95, dragonTimberFn, 'timber');
  fillBox(g, 94, 6, 83, 96, 44, 95, dragonTimberFn, 'timber');
  for (let y = 12; y <= 40; y += 8) {
    fillBox(g, 59, y, 84, 61, y + 1, 94, ironFn, 'iron');
    fillBox(g, 94, y, 84, 96, y + 1, 94, ironFn, 'iron');
  }
  // Snow-dusted mini porch gable roof over entry
  for (let dy = 0; dy <= 11; dy += 1) {
    const hw = 32 - Math.round(dy * 2.1);
    fillBox(g, Math.round(cx - hw), 49 + dy, 96, Math.round(cx + hw), 49 + dy, 114, shingleFn, 'tile');
    if (hw > 3) {
      fillBox(g, Math.round(cx - hw), 50 + dy, 97, Math.round(cx + hw), 51 + dy, 113, snowFn, 'snow');
    }
  }
  // Brass porch crest horn finial
  fillBox(g, Math.floor(cx) - 2, 60, 110, Math.floor(cx) + 3, 64, 114, brassFn, 'brass');

  // HANGING HORNED WARRIOR SHIELDS flanking the iron-studded arch doorway!
  drawHornedShield(g, 50, 30, 110, 1, 6, crimsonFn, slateBannerFn, ironFn, brassFn, hornIvoryFn, true);
  drawHornedShield(g, 105, 30, 110, 1, 6, crimsonFn, slateBannerFn, ironFn, brassFn, hornIvoryFn, true);
  // Additional round Viking shield row lining front gable cheek fascia & rear wall
  drawHornedShield(g, 50, 30, 16, -1, 6, crimsonFn, slateBannerFn, ironFn, brassFn, hornIvoryFn, false);
  drawHornedShield(g, 105, 30, 16, -1, 6, crimsonFn, slateBannerFn, ironFn, brassFn, hornIvoryFn, false);

  // Twin Ironthorn war banners flanking porch outer corners
  drawWallBanner(g, 38, 44, 96, 1, 3, 18, crimsonFn, brassFn, ironFn, 'fabric');
  drawWallBanner(g, 117, 44, 96, 1, 3, 18, slateBannerFn, brassFn, ironFn, 'fabric');

  // Twin glowing open iron fire-braziers on stone pedestals flanking entrance stairs
  drawPedestalBrazier(g, 43, 6, 114, 10, graniteXY, 'stone', ironFn, brassFn, glowFn, false);
  drawPedestalBrazier(g, 111, 6, 114, 10, graniteXY, 'stone', ironFn, brassFn, glowFn, false);

  // Rear monumental stone chimney buttress warming interior hearth
  fillBox(g, 68, 6, 8, 87, 46, 17, graniteXY, 'stone');
  fillBox(g, 67, 46, 7, 88, 48, 18, snowFn, 'snow');
  fillBox(g, 71, 49, 10, 84, 53, 15, ashlarFn, 'ashlar');
  // Stacked firewood rack against rear-left stone foundation
  for (let row = 0; row < 3; row += 1) {
    fillBox(g, 46, 6 + row * 4, 10, 64, 9 + row * 4, 16, darkSpruceFn, 'timber');
    for (let x = 48; x <= 62; x += 4) {
      fillBox(g, x, 6 + row * 4, 9, x + 2, 8 + row * 4, 9, endgrainFn, 'endgrain');
    }
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_snow_terrace`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -2.75,
      maxZ: 2.75,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_porch`,
      minX: -1.45,
      maxX: 1.45,
      minZ: 1.65,
      maxZ: 2.7,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_mead_hall_floor`,
      minX: -1.75,
      maxX: 1.75,
      minZ: -1.85,
      maxZ: 1.25,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCivicHallHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '铁棘战士蜜酒长屋',
  nameEn: "Ironthorn Warriors' Mead Longhouse",
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
