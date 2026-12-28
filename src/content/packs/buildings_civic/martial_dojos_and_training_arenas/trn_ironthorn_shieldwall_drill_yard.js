/**
 * @file src/content/packs/buildings_civic/martial_dojos_and_training_arenas/trn_ironthorn_shieldwall_drill_yard.js
 * Ironthorn Shield-Wall Drill Yard (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 5.40m H x 6.60m D -> 152 x 108 x 132 occupied vox):
 * - Snow-rimmed alpine granite & heavy dark-pine northern martial drill court
 * - Open front drill gate (`x = 58..97`, 40 vox = 2.00m clear >= 1.70m)
 * - Overhanging snow-draped weapon-shed eave with 2-vox glistening icicles (`ice`),
 *   exposed purlin endgrain tails, and crossed Nordic dragon-prow ridge finials
 * - Stout padded straw-and-oak striking pells (`thatch` + `fur` belts + `timber` cross-arms)
 * - Racked round viking-style shields with forged domed iron bosses & bearded axes/spears
 * - Heroic glowing iron fire-brazier (`emissive_rune`) plus flanking gate braziers
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawHangingBanner,
  drawHangingLantern,
  drawPedestalBrazier,
  drawRoundShield,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishDojoHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './dojo_helpers.js';

export const entryId = 'trn_ironthorn_shieldwall_drill_yard';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed front drill gate (x = 58..97)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'snow',
  'ice',
  'fur',
  'fabric',
  'iron',
  'brass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawIcicle(g, x, eaveY, z, len, iceFn) {
  fillBox(g, x, eaveY - 2, z, x + 1, eaveY, z + 1, iceFn, 'ice');
  fillBox(g, x, eaveY - len, z, x + 1, eaveY - 3, z + 1, iceFn, 'ice');
}

function drawStrikingPell(g, cx, baseY, cz, woodFn, darkWoodFn, strawFn, furFn, ironFn) {
  // Stout cross-braced oak ground frame seated solidly on drill flags
  fillBox(g, cx - 7, baseY, cz - 2, cx + 7, baseY + 2, cz + 2, darkWoodFn, 'timber');
  fillBox(g, cx - 2, baseY, cz - 7, cx + 2, baseY + 2, cz + 7, darkWoodFn, 'timber');
  // Diagonal oak knee braces anchoring pell post against heavy shield-bash strikes
  drawBeam6(g, cx - 6, baseY + 2, cz, cx - 2, baseY + 11, cz, darkWoodFn, 'timber', 1, 0, 1);
  drawBeam6(g, cx + 5, baseY + 2, cz, cx + 2, baseY + 11, cz, darkWoodFn, 'timber', 1, 0, 1);
  drawBeam6(g, cx, baseY + 2, cz - 6, cx, baseY + 11, cz - 2, darkWoodFn, 'timber', 1, 0, 1);
  drawBeam6(g, cx, baseY + 2, cz + 5, cx, baseY + 11, cz + 2, darkWoodFn, 'timber', 1, 0, 1);
  // Central oak core post (`y = baseY..baseY + 34`)
  fillBox(g, cx - 2, baseY + 2, cz - 2, cx + 2, baseY + 34, cz + 2, woodFn, 'timber');
  // Thick woven straw padding sleeve (`thatch`, `y = baseY + 11..baseY + 28`)
  fillCylinder(g, cx, cz, baseY + 11, baseY + 28, 4.1, strawFn, 'thatch');
  // Three cinched rawhide leather belts (`fur`) + iron rivets
  for (const by of [baseY + 13, baseY + 20, baseY + 26]) {
    fillCylinder(g, cx, cz, by, by + 1, 4.35, furFn, 'fur');
    fillBox(g, cx - 1, by, cz + 4, cx + 1, by + 1, cz + 4, ironFn, 'iron');
  }
  // Horizontal padded strike cross-arm (`timber` + `thatch` guards)
  fillBox(g, cx - 9, baseY + 22, cz - 1, cx + 9, baseY + 25, cz + 1, darkWoodFn, 'timber');
  fillBox(g, cx - 10, baseY + 21, cz - 2, cx - 7, baseY + 26, cz + 2, strawFn, 'thatch');
  fillBox(g, cx + 7, baseY + 21, cz - 2, cx + 10, baseY + 26, cz + 2, strawFn, 'thatch');
  // Iron cap ring crowning pell head
  fillCylinder(g, cx, cz, baseY + 31, baseY + 33, 2.8, ironFn, 'iron');
  fillCylinder(g, cx, cz, baseY + 34, baseY + 35, 2.1, woodFn, 'endgrain');
}

function drawDragonPeakCrest(g, cx, peakY, zWall, woodFn, brassFn) {
  // Twin sturdy Nordic dragon-head beams crossing cleanly over shed rear ridge (`y = 104..107`)
  for (const sgn of [-1, 1]) {
    drawBeam6(g, cx - sgn * 8, peakY - 12, zWall, cx + sgn * 10, peakY + 4, zWall, woodFn, 'timber', 1, 1, 2);
    fillBox(g, cx + sgn * 9, peakY + 2, zWall, cx + sgn * 14, peakY + 5, zWall + 2, woodFn, 'timber');
    fillBox(g, cx + sgn * 11, peakY + 4, zWall - 1, cx + sgn * 13, peakY + 6, zWall + 3, brassFn, 'brass');
  }
  fillBox(g, cx - 4, peakY - 3, zWall - 1, cx + 4, peakY + 2, zWall + 3, brassFn, 'brass');
  fillBox(g, cx - 2, peakY + 2, zWall, cx + 2, 107, zWall + 2, brassFn, 'brass');
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..153 (7.60m), y: 0..107 (5.40m), z: 2..133 (6.60m)
  const g = new VoxelCraftGrid(156, 116, 136, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 153;
  const zMin = 2;
  const zMax = 133;
  const cx = 77.5;
  const cz = 67.5;

  // Frost-ridge granite, charred Nordic pine, snow pillows, icicles, oxblood/slate shields
  const graniteXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x5c636d,
    plane: 'xy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0x353b42,
    variation: 0.08,
    seed: 2203,
  }), y <= 14 ? 0.88 : 1.0);
  const graniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6c737c,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x3e444b,
    variation: 0.08,
    seed: 2207,
  });
  const frostStoneXZ = (x, y, z) => {
    const base = graniteXZ(x, y, z);
    const frost = hash2(x >> 2, z >> 2, 2213);
    return frost > 0.78 ? lerpColorHex(base, 0xcad6e2, 0.35) : base;
  };
  const pineFn = paint('timber', 0x4b3322, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 });
  const pineDarkFn = paint('timber', 0x312116, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const pineRoofFn = paint('timber', 0x3d2a1c, { plane: 'xz', plankW: 4, plankLen: 14, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0x9b744b, { variance: 0.07 });
  const strawFn = paint('thatch', 0xc9a354, { variance: 0.09 });
  const snowFn = (x, y, z) => lerpColorHex(0xdce6f2, 0xf2f7fc, hash3(x >> 2, y >> 1, z >> 2, 2221));
  const iceFn = (x, y, z) => lerpColorHex(0x88c8ec, 0xd4f0ff, hash3(x >> 1, y >> 1, z >> 1, 2237));
  const furFn = paint('fur', 0x5c422c, { variance: 0.09 });
  const oxbloodFn = (x, y, z) => lerpColorHex(0x7c2024, 0xa23034, hash2(x >> 1, y >> 1, 2239));
  const slateCloth = (x, y, z) => lerpColorHex(0x3a4a5e, 0x52657c, hash2(x >> 1, y >> 1, 2243));
  const ivoryCloth = (x, y, z) => lerpColorHex(0xd9d3c4, 0xe8e2d2, hash2(x >> 1, y >> 1, 2251));
  const pineCloth = (x, y, z) => lerpColorHex(0x284e3c, 0x3a6e54, hash2(x >> 1, y >> 1, 2267));
  const ironFn = paint('metal', 0x2d3238, { variance: 0.05 });
  const brassFn = (x, y, z) => lerpColorHex(0xc49430, 0xefcd68, Math.sin(x * 0.29 + y * 0.27 + z * 0.31) * 0.5 + 0.5);
  const glowFn = (x, y, z) => {
    const p = Math.sin(x * 0.37 + y * 0.4 + z * 0.33) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0ba : p > 0.26 ? 0xffae3a : 0xdc6216;
  };

  // ---------------------------------------------------------------------------
  // 1. Granite Flagstone Drill Court, Snow-Rimmed Perimeter & Palisade (y = 0..42)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, graniteXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteXZ, 'stone');
  fillBox(g, 8, 2, 8, 147, 4, 127, frostStoneXZ, 'ashlar');
  // Central swept clear front drill approach (`x = 58..97`, `z = 114..133`)
  fillBox(g, 54, 2, 114, 101, 4, zMax, graniteXZ, 'ashlar');
  fillBox(g, 58, 2, zMax - 3, 97, 3, zMax, graniteXY, 'stone');

  // Thick granite low walls enclosing West, East, and Rear margins
  fillBox(g, 8, 5, 8, 17, 22, 116, graniteXY, 'stone');
  fillBox(g, 138, 5, 8, 147, 22, 116, graniteXY, 'stone');
  fillBox(g, 8, 5, 8, 147, 52, 17, graniteXY, 'stone');
  // Outer battered stone buttresses stabilizing granite court walls
  for (const bz of [18, 52, 86, 110]) {
    fillBox(g, 4, 2, bz - 3, 8, 16, bz + 3, graniteXY, 'stone');
    fillBox(g, 147, 2, bz - 3, 151, 16, bz + 3, graniteXY, 'stone');
  }
  // Vertical heavy dark-pine palisade log stakes capping lateral granite walls (`endgrain` tops!)
  for (let z = 44; z <= 112; z += 6) {
    const h = 34 + (hash2(z, 1, 2269) > 0.5 ? 5 : 0);
    for (const px of [10, 140]) {
      fillBox(g, px, 23, z, px + 4, h, z + 4, pineFn, 'timber');
      fillBox(g, px, h + 1, z, px + 4, h + 1, z + 4, endgrainFn, 'endgrain');
      if (z % 12 === 0) {
        fillEllipsoid(g, px + 2, h + 2, z + 2, 3.0, 1.8, 3.0, snowFn, 'snow');
      }
    }
  }
  // Sculpted snow banks crowning outer granite rims & drifting organically into outer corners
  for (let z = 42; z <= 116; z += 9) {
    fillEllipsoid(g, 7, 23, z, 3.6, 2.5, 5.2, snowFn, 'snow');
    fillEllipsoid(g, 148, 23, z, 3.6, 2.5, 5.2, snowFn, 'snow');
  }
  for (const [sx, sz] of [[18, 116], [137, 116], [19, 102], [136, 102], [10, 127], [145, 127]]) {
    fillEllipsoid(g, sx, 4, sz, 7.5, 3.0, 6.5, snowFn, 'snow');
  }
  // Exposed carved snow pillows along front wall shoulders (clear of gate `x = 58..97`!)
  fillBox(g, 18, 5, 110, 44, 20, 117, graniteXY, 'stone');
  fillBox(g, 111, 5, 110, 137, 20, 117, graniteXY, 'stone');
  for (let x = 20; x <= 42; x += 8) fillEllipsoid(g, x, 21, 113, 5.0, 2.5, 4.2, snowFn, 'snow');
  for (let x = 113; x <= 135; x += 8) fillEllipsoid(g, x, 21, 113, 5.0, 2.5, 4.2, snowFn, 'snow');

  // ---------------------------------------------------------------------------
  // 2. Open Front Nordic Drill Gate Piers & Flanking Braziers (`x = 58..97` Clear!)
  // ---------------------------------------------------------------------------
  for (const [px0, px1, bx] of [[43, 56, 46], [99, 112, 108]]) {
    const midX = Math.round((px0 + px1) * 0.5);
    fillBox(g, px0, 5, 112, px1, 16, 125, graniteXY, 'stone');
    fillBox(g, px0 + 1, 17, 113, px1 - 1, 46, 124, pineFn, 'timber');
    // Iron binding straps around Nordic gate posts
    fillBox(g, px0, 22, 112, px1, 24, 125, ironFn, 'iron');
    fillBox(g, px0, 40, 112, px1, 42, 125, ironFn, 'iron');
    // Stepped snow-draped cap crowning each gate pier
    fillBox(g, px0 - 1, 46, 111, px1 + 1, 49, 126, pineDarkFn, 'timber');
    fillEllipsoid(g, midX, 51, 118, 8.2, 3.0, 8.0, snowFn, 'snow');
    // Painted viking shield mounted on front face of each gate pier
    drawRoundShield(g, midX, 31, 125, 5.6, 'z', 1, oxbloodFn, ivoryCloth, ironFn, ironFn, 'iron');
    // Vertical hanging oxblood clan banner flanking pier side facing inside gate
    drawHangingBanner(g, midX, 42, 111, -1, 3, 18, oxbloodFn, brassFn, ironFn, 'fabric');
    // Glowing iron fire-brazier flanking front approach outside shields
    drawPedestalBrazier(g, bx, 2, 129, 10, graniteXY, 'stone', ironFn, brassFn, glowFn);
  }

  // ---------------------------------------------------------------------------
  // 3. Overhanging Snow-Draped Weapon-Shed Eave & Racked Shields (z = 8..44)
  // ---------------------------------------------------------------------------
  // Raised weapon-shed stone deck (`y = 5..6`, leaving front yard `z >= 48` at `y = 4`!)
  fillBox(g, 14, 5, 16, 141, 6, 36, graniteXZ, 'ashlar');
  // Four stout dark-pine front columns supporting shed eave beam (wide central opening!)
  for (const colX of [16, 52, 100, 136]) {
    fillBox(g, colX - 1, 6, 33, colX + 4, 12, 38, graniteXY, 'stone');
    fillBox(g, colX, 13, 34, colX + 3, 56, 37, pineFn, 'timber');
    fillBox(g, colX - 1, 48, 33, colX + 4, 50, 38, ironFn, 'iron');
    // Knee braces supporting overhanging front eave beam
    drawBeam6(g, colX + 1, 44, 34, colX + 1, 56, 42, pineDarkFn, 'timber', 1, 1, 1);
  }
  // Front longitudinal shed plate & exposed endgrain purlin tails
  fillBox(g, 10, 56, 33, 145, 59, 38, pineDarkFn, 'timber');
  for (const px of [10, 142]) {
    fillBox(g, px, 56, 34, px + 3, 58, 37, endgrainFn, 'endgrain');
  }
  // Steeply sloped heavy Nordic plank roof dropping from rear z = 4 (y = 88) to front z = 44 (y = 56)
  for (let z = 4; z <= 44; z += 1) {
    const t = (z - 4) / 40;
    const ry = Math.round(88 - t * 30);
    fillBox(g, 8, ry, z, 147, ry + 3, z, pineRoofFn, 'timber');
    // Sculpted thick snow pillows clinging organically across roof slope
    const snowThick = Math.round(2 + Math.sin(z * 0.25) * 1.1);
    fillBox(g, 10, ry + 4, z, 145, ry + 4 + snowThick, z, snowFn, 'snow');
    // Timber bargeboard overhang edging both sides
    fillBox(g, 7, ry - 1, z, 9, ry + 4, z, pineDarkFn, 'timber');
    fillBox(g, 146, ry - 1, z, 148, ry + 4, z, pineDarkFn, 'timber');
    // Close left/right triangular gable cheeks cleanly down to rear wall/plate (zero mid-air gap!)
    if (z >= 8 && z <= 37) {
      const botY = Math.min(ry, z <= 17 ? 52 : 56);
      if (ry > botY) {
        fillBox(g, 10, botY, z, 15, ry - 1, z, pineFn, 'timber');
        fillBox(g, 140, botY, z, 145, ry - 1, z, pineFn, 'timber');
      }
    }
  }
  // Close rear upper weapon-shed wall cleanly up to sloped roof ridge (`y = 52..85`)
  fillBox(g, 10, 52, 8, 145, 84, 16, pineFn, 'timber');
  fillBox(g, 8, 52, 8, 147, 55, 17, graniteXY, 'stone');
  // Exterior Nordic rear-wall buttresses, timber bracing & twin guardian shields
  for (const bx of [26, 75, 126]) {
    fillBox(g, bx, 2, 5, bx + 6, 52, 8, graniteXY, 'stone');
    fillBox(g, bx + 1, 52, 6, bx + 5, 82, 8, pineDarkFn, 'timber');
    fillEllipsoid(g, bx + 3, 53, 6, 4.0, 2.0, 2.5, snowFn, 'snow');
  }
  fillBox(g, 12, 68, 7, 143, 71, 8, ironFn, 'iron');
  drawRoundShield(g, 52, 34, 7, 6.2, 'z', -1, oxbloodFn, ivoryCloth, ironFn, brassFn, 'brass');
  drawRoundShield(g, 103, 34, 7, 6.2, 'z', -1, slateCloth, brassFn, ironFn, brassFn, 'brass');
  // Glistening 2-vox rooted icicles hanging along overhanging snow-laden front eave (`y >= 51`)
  for (const [ix, len] of [
    [16, 6], [26, 4], [38, 7], [48, 5], [60, 6], [72, 4],
    [84, 6], [96, 5], [108, 7], [120, 4], [132, 6], [140, 5],
  ]) {
    drawIcicle(g, ix, 57, 43, len, iceFn);
  }
  // Exposed ridge purlin tails across rear roof spine (`z = 4..10`)
  fillBox(g, 12, 86, 6, 143, 91, 11, pineDarkFn, 'timber');
  fillBox(g, 10, 87, 7, 13, 90, 10, endgrainFn, 'endgrain');
  fillBox(g, 142, 87, 7, 145, 90, 10, endgrainFn, 'endgrain');
  // Crossed carved Nordic dragon-prow ridge crest peaking at y = 107 (5.40m!)
  drawDragonPeakCrest(g, 77, 94, 8, pineDarkFn, brassFn);

  // Rear weapon-shed interior rack: **6 Racked Round Viking-Style Shields**
  for (const [rx0, rx1] of [[20, 50], [105, 135]]) {
    fillBox(g, rx0, 7, 20, rx1, 9, 24, pineDarkFn, 'timber');
    fillBox(g, rx0, 22, 18, rx1, 24, 21, pineFn, 'timber');
    fillBox(g, rx0, 7, 18, rx0 + 2, 26, 21, pineDarkFn, 'timber');
    fillBox(g, rx1 - 2, 7, 18, rx1, 26, 21, pineDarkFn, 'timber');
  }
  drawRoundShield(g, 26, 17, 22, 5.4, 'z', 1, oxbloodFn, ivoryCloth, ironFn, ironFn, 'iron');
  drawRoundShield(g, 36, 17, 22, 5.4, 'z', 1, slateCloth, brassFn, ironFn, brassFn, 'brass');
  drawRoundShield(g, 46, 17, 22, 5.4, 'z', 1, pineCloth, ivoryCloth, ironFn, ironFn, 'iron');
  drawRoundShield(g, 111, 17, 22, 5.4, 'z', 1, slateCloth, ivoryCloth, ironFn, ironFn, 'iron');
  drawRoundShield(g, 121, 17, 22, 5.4, 'z', 1, oxbloodFn, brassFn, ironFn, brassFn, 'brass');
  drawRoundShield(g, 131, 17, 22, 5.4, 'z', 1, pineCloth, oxbloodFn, ironFn, ironFn, 'iron');

  // Central shed spear/axe rack & fur-draped bench flanking rear wall
  fillBox(g, 58, 7, 18, 97, 11, 22, pineDarkFn, 'timber');
  fillBox(g, 58, 28, 18, 97, 30, 20, pineFn, 'timber');
  for (let wx = 62; wx <= 92; wx += 6) {
    fillBox(g, wx, 11, 19, wx + 1, 39, 20, pineFn, 'timber');
    fillBox(g, wx - 1, 40, 19, wx + 2, 46, 20, ironFn, 'iron'); // forged iron spearhead
    if (wx % 12 === 2) {
      fillBox(g, wx + 2, 37, 19, wx + 4, 42, 20, ironFn, 'iron'); // bearded axe head
    }
  }
  drawHangingBanner(g, 77, 51, 18, 1, 5, 16, oxbloodFn, brassFn, ironFn, 'fabric');
  // Hanging shed hearth lantern centered overhead (`y >= 54`)
  drawHangingLantern(g, 77, 66, 30, 3, ironFn, 'iron', brassFn, glowFn, 'brass');
  // Fur-draped warriors' timber bench inside West shed alcove
  fillBox(g, 26, 7, 28, 46, 13, 31, pineDarkFn, 'timber');
  fillBox(g, 27, 14, 27, 45, 15, 32, furFn, 'fur');

  // Heroic large glowing iron fire-brazier centered before shed deck (`z = 38..47`, keeps z >= 48 open!)
  fillBox(g, 70, 5, 38, 85, 8, 47, graniteXY, 'stone');
  fillBox(g, 72, 9, 39, 83, 14, 46, ironFn, 'iron');
  fillBox(g, 71, 15, 38, 84, 16, 47, brassFn, 'brass');
  for (const [lx, lz] of [[71, 38], [83, 38], [71, 46], [83, 46]]) {
    fillBox(g, lx, 15, lz, lx + 1, 24, lz + 1, ironFn, 'iron');
  }
  fillBox(g, 73, 16, 40, 82, 22, 45, glowFn, 'emissive_rune');
  fillBox(g, 75, 23, 41, 80, 26, 44, glowFn, 'emissive_rune');
  fillBox(g, 71, 23, 38, 84, 24, 47, ironFn, 'iron');

  // ---------------------------------------------------------------------------
  // 4. Stout Padded Straw-and-Oak Striking Pells & Spare Straw Bales
  // ---------------------------------------------------------------------------
  // West & East flank striking pells (leaving central drill lane x = 58..97 completely clear!)
  drawStrikingPell(g, 34, 5, 80, pineFn, pineDarkFn, strawFn, furFn, ironFn);
  drawStrikingPell(g, 120, 5, 80, pineFn, pineDarkFn, strawFn, furFn, ironFn);
  // Secondary heavy berserker pell (West-rear bay) & stacked straw target bales (East-rear bay)
  drawStrikingPell(g, 38, 5, 56, pineFn, pineDarkFn, strawFn, furFn, ironFn);
  fillBox(g, 110, 5, 50, 127, 13, 60, strawFn, 'thatch');
  fillBox(g, 113, 14, 51, 125, 21, 59, strawFn, 'thatch');
  // Fur lashing straps holding straw bales neatly
  for (const sx of [114, 122]) {
    fillBox(g, sx, 5, 50, sx + 1, 13, 60, furFn, 'fur');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_gate_lane`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.4,
      maxZ: 3.3,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_drill_court`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -1.2,
      maxZ: 2.0,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_weapon_shed_deck`,
      minX: -3.1,
      maxX: 3.1,
      minZ: -2.6,
      maxZ: -1.5,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_apron`,
      minX: -3.6,
      maxX: 3.6,
      minZ: 2.7,
      maxZ: 3.3,
      topY: 0.1,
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
  return finishDojoHandle(entryId, g, ctx, {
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
  name: '铁棘盾墙演练场',
  nameEn: 'Ironthorn Shield-Wall Drill Yard',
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
