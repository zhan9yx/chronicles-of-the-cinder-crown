/**
 * @file src/content/packs/buildings_rural/regional_mining_logging_and_quarry_works/wrk_alpine_granite_quarry_derrick.js
 * Alpine Granite Quarry Derrick (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 7.20m H x 5.20m D -> 136 x 144 x 104 vox occupied):
 * - Three-tier stepped snowy alpine granite quarry terrace with split cliff faces & iron feather wedges
 * - Braced frost-darkened pine and forged-iron swiveling derrick crane anchored on a slew turntable ring
 * - Twin stiff-leg backstays braced cleanly onto ballasted deadman piers + topping-lift stay cable
 * - Suspended carved pale-granite ashlar monolith cradled in 4 taut 6-connected iron sling straps
 * - Steep snow-blanketed slate chisel shed with hanging icicles, workbench & glowing amber storm lantern
 * - Dressed mason-block staging cluster, timber rollers & dry iron-strapped quench trough (ZERO water!)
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
  drawBollardLantern,
  drawDryTrough,
  drawHangingLantern,
  drawHoistChain6,
  fillBox,
  fillCylinder,
  fillCylinderX,
  fillEllipsoid,
  finishWorksiteHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './worksite_helpers.js';

export const entryId = 'wrk_alpine_granite_quarry_derrick';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox wide unobstructed mason-yard approach lane

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'snow',
  'ice',
  'timber',
  'endgrain',
  'tile',
  'forged_metal',
  'iron',
  'brass',
  'fabric',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_chisel_quench_dry',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.05, y: 0.9, z: -1.65 }),
    rimY: 1.1,
    capacityLiters: 185,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function buildGrid() {
  // Occupied target bounds: X = 4..139 (136 = 6.80m), Y = 0..143 (144 = 7.20m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(144, 150, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 107;
  const cx = 72;
  const cz = 56;

  // Cause-driven alpine dark granite, carved pale ashlar, snow, icicles & ironthorn painters
  const darkGranite = (x, y, z) => {
    const band = Math.sin(y * 0.25 + x * 0.06) * 0.5 + 0.5;
    return shadeColorHex(lerpColorHex(0x4f565f, 0x737c87, band), 0.9 + hash3(x >> 1, y >> 1, z >> 1, 701) * 0.14);
  };
  const paleAshlarXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2c7cc,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x7f868e,
    variation: 0.07,
    seed: 709,
  });
  const paleAshlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbac0c7,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x787f87,
    variation: 0.07,
    seed: 719,
  });
  const snowFn = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 727);
    return h > 0.65 ? 0xf2f6fa : h > 0.28 ? 0xe1e8f0 : 0xd0dae6;
  };
  const iceFn = (x, y, z) => lerpColorHex(0x90c4e0, 0xd8f0fa, hash3(x >> 1, y >> 1, z >> 1, 733));
  const pineTimber = paint('timber', 0x4f3828, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const warmTimber = paint('timber', 0x6b4b33, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.07 });
  const endTimber = paint('endgrain', 0x9c7246, { variance: 0.08 });
  const slateTile = paint('tile', 0x3a434c, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 });
  const forgedFn = paint('metal', 0x282b30, { variance: 0.05 });
  const ironFn = paint('metal', 0x434952, { variance: 0.06 });
  const ironBright = (x, y, z) => shadeColorHex(ironFn(x, y, z), 1.2);
  const brassFn = (x, y, z) => lerpColorHex(0xb88928, 0xf2cf68, Math.sin(x * 0.25 + y * 0.3 + z * 0.25) * 0.5 + 0.5);
  const pennantFn = (x, y, z) => {
    const band = (y % 8 < 4) ? 0x8f2424 : 0x6d1919;
    return paint('silk', band, x, y, z, { variance: 0.05 });
  };
  const glowFn = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.35 + z * 0.35) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff1b0 : p > 0.3 ? 0xffba42 : 0xe07c1c;
  };

  // ---------------------------------------------------------------------------
  // 1. Three-Tier Stepped Snowy Alpine Granite Quarry Terrace (y = 0..51)
  // ---------------------------------------------------------------------------
  // Lower working yard (y = 0..13)
  fillBox(g, 10, 0, 10, 134, 10, 102, darkGranite, 'stone');
  fillBox(g, 12, 11, 12, 132, 13, 100, paleAshlarXZ, 'ashlar');
  fillBox(g, 10, 11, 10, 134, 13, 11, darkGranite, 'stone');
  fillBox(g, 10, 11, 101, 134, 13, 102, darkGranite, 'stone');
  fillBox(g, 10, 11, 12, 11, 13, 100, darkGranite, 'stone');
  fillBox(g, 133, 11, 12, 134, 13, 100, darkGranite, 'stone');

  // Grounded cardinal footprint pads blended seamlessly inside exact X=4..139, Z=4..107 bounds
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, darkGranite, 'stone');
  fillBox(g, xMin, 0, cz - 8, 11, 3, cz + 7, snowFn, 'snow');
  fillEllipsoid(g, xMin + 5, 2, cz, 5, 3, 7, darkGranite, 'stone');
  fillBox(g, 133, 0, cz - 8, xMax, 3, cz + 7, snowFn, 'snow');
  fillEllipsoid(g, xMax - 5, 2, cz, 5, 3, 7, darkGranite, 'stone');
  fillBox(g, cx - 10, 0, zMin, cx + 9, 3, 11, paleAshlarXZ, 'ashlar');
  fillBox(g, cx - 10, 0, 101, cx + 9, 3, zMax, snowFn, 'snow');
  fillEllipsoid(g, cx, 2, zMax - 5, 9, 3, 5, darkGranite, 'stone');

  // Middle cut quarry bench (y = 14..31) anchoring derrick crane turntable
  fillBox(g, 12, 14, 48, 92, 31, 100, darkGranite, 'stone');
  fillBox(g, 14, 30, 50, 90, 31, 98, paleAshlarXZ, 'ashlar');
  // Stepped quarry access stairs ascending lower yard to middle bench
  for (let s = 0; s < 5; s += 1) {
    fillBox(g, 60, 14 + s * 3, 38 + s * 2, 78, 16 + s * 3, 47, paleAshlarXZ, 'ashlar');
  }
  // Carved retaining buttress ribs flanking middle bench split face
  for (const bx of [48, 86]) {
    fillBox(g, bx, 14, 45, bx + 4, 30, 48, paleAshlarXY, 'ashlar');
  }
  // Clean split-granite face on East edge showing iron splitting wedges hammered in line
  fillBox(g, 90, 14, 52, 93, 29, 78, paleAshlarXY, 'ashlar');
  for (let wz = 56; wz <= 74; wz += 6) {
    fillBox(g, 93, 20, wz, 96, 25, wz + 1, ironBright, 'iron');
    fillBox(g, 92, 15, wz, 92, 29, wz + 1, darkGranite, 'stone');
  }
  // Upper North-West cliff crown ledge (y = 32..51) blanketed in snow & frost
  fillBox(g, 12, 32, 68, 52, 48, 100, darkGranite, 'stone');
  fillBox(g, 12, 49, 68, 52, 51, 100, snowFn, 'snow');
  // Dramatic stepped alpine cliff buttresses & fractured strata ribs on rear +Z and West -X faces
  for (let bx = 16; bx <= 84; bx += 14) {
    const hMax = bx < 52 ? 46 : 29;
    fillBox(g, bx, 14, 100, bx + 6, hMax, 102, darkGranite, 'stone');
    fillBox(g, bx + 1, 14, 102, bx + 5, Math.min(26, hMax - 6), 103, paleAshlarXY, 'ashlar');
    fillBox(g, bx, hMax + 1, 100, bx + 6, hMax + 2, 102, snowFn, 'snow');
  }
  // Stepped masonry shelf & frost ledges running along rear cliff face
  fillBox(g, 12, 22, 99, 92, 24, 102, paleAshlarXZ, 'ashlar');
  fillBox(g, 14, 25, 100, 90, 25, 102, snowFn, 'snow');
  fillBox(g, 12, 36, 99, 52, 38, 102, paleAshlarXZ, 'ashlar');
  fillBox(g, 14, 39, 100, 50, 39, 102, snowFn, 'snow');
  // West -X fractured granite quarry strata ledges breaking silhouette
  for (const lz of [52, 70, 86]) {
    fillBox(g, 9, 14, lz, 12, lz > 68 ? 44 : 28, lz + 9, darkGranite, 'stone');
    fillBox(g, 10, lz > 68 ? 45 : 29, lz, 12, lz > 68 ? 46 : 30, lz + 9, snowFn, 'snow');
  }
  // Stepped lower terrace retaining buttresses & drainage curb grooves for deep stone AO
  for (let x = 22; x <= 122; x += 12) {
    fillBox(g, x, 1, 102, x + 4, 12, 103, paleAshlarXY, 'ashlar');
    fillBox(g, x, 1, 9, x + 4, 12, 10, paleAshlarXY, 'ashlar');
  }
  for (let z = 18; z <= 92; z += 12) {
    fillBox(g, 133, 1, z, 135, 12, z + 4, paleAshlarXY, 'ashlar');
    fillBox(g, 9, 1, z, 11, 12, z + 4, paleAshlarXY, 'ashlar');
  }
  // Carved recessed flagstone meltwater drainage rills across broad working deck
  for (let z = 14; z <= 42; z += 8) {
    g.clearBox(46, 13, z, 126, 13, z);
  }
  for (let x = 48; x <= 126; x += 10) {
    g.clearBox(x, 13, 14, x, 13, 42);
  }
  // Stepped masonry drainage joints across middle derrick bench
  for (let x = 18; x <= 86; x += 10) {
    g.clearBox(x, 31, 52, x, 31, 96);
  }
  for (let z = 54; z <= 94; z += 10) {
    g.clearBox(16, 31, z, 88, 31, z);
  }
  // Timber safety guardrail posts bordering snow ledge dropoff
  for (let rx = 14; rx <= 44; rx += 10) {
    fillBox(g, rx, 51, 69, rx + 1, 60, 70, pineTimber, 'timber');
  }
  fillBox(g, 14, 59, 69, 44, 60, 70, pineTimber, 'timber');
  fillEllipsoid(g, 26, 51, 86, 12, 4, 9, snowFn, 'snow');
  // Frost ice lip hanging off upper cliff face (2-vox thick bases for LOD1 survival!)
  for (const ix of [18, 28, 38, 46]) {
    fillBox(g, ix, 43, 66, ix + 1, 49, 68, iceFn, 'ice');
    fillBox(g, ix, 39, 67, ix + 1, 43, 68, iceFn, 'ice');
  }
  // Snow drifts resting on yard corners and terrace ledges
  fillEllipsoid(g, 16, 14, 94, 8, 3, 6, snowFn, 'snow');
  fillEllipsoid(g, 126, 14, 92, 10, 4, 8, snowFn, 'snow');
  fillEllipsoid(g, 128, 14, 28, 6, 3, 7, snowFn, 'snow');

  // Front South apron approach steps (unobstructed!)
  fillBox(g, cx - 12, 0, zMin + 1, cx + 11, 5, 11, paleAshlarXZ, 'ashlar');
  fillBox(g, cx - 10, 6, 8, cx + 9, 10, 11, paleAshlarXZ, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Monumental Swiveling Timber-and-Iron Derrick Crane (y = 32..143)
  // ---------------------------------------------------------------------------
  const mastX = 58;
  const mastZ = 62;
  // Forged-iron circular slew turntable ring anchored firmly atop middle bench
  fillCylinder(g, mastX, mastZ, 32, 34, 10.5, paleAshlarXZ, 'ashlar');
  fillCylinder(g, mastX, mastZ, 35, 38, 9.2, forgedFn, 'forged_metal');
  fillCylinder(g, mastX, mastZ, 39, 41, 6.2, ironFn, 'iron');
  fillCylinder(g, mastX, mastZ, 41, 42, 4.4, brassFn, 'brass');

  // Vertical king-post mast rising to y = 139, crowned with brass finial reaching y = 143!
  fillBox(g, mastX - 2, 38, mastZ - 2, mastX + 3, 136, mastZ + 3, pineTimber, 'timber');
  for (const by of [54, 76, 98, 120, 132]) {
    fillBox(g, mastX - 3, by, mastZ - 3, mastX + 4, by + 3, mastZ + 4, forgedFn, 'forged_metal');
  }
  // Crown bearing spider plate & brass finial peaking at y = 143 (even-odd aligned!)
  fillBox(g, mastX - 4, 134, mastZ - 4, mastX + 5, 139, mastZ + 5, forgedFn, 'forged_metal');
  fillBox(g, mastX - 2, 140, mastZ - 2, mastX + 1, 143, mastZ + 1, brassFn, 'brass');

  // Crimson Ironthorn heraldic pennant pinned solidly on mast collar (y = 122..133)
  fillBox(g, mastX - 18, 124, mastZ, mastX - 3, 132, mastZ + 1, pennantFn, 'fabric');
  fillBox(g, mastX - 20, 126, mastZ, mastX - 18, 130, mastZ + 1, pennantFn, 'fabric');

  // Two heavy stiff-leg diagonal backstays braced onto stone deadman piers
  // West backstay -> Upper snow ledge pier
  fillBox(g, 16, 48, 78, 28, 56, 90, paleAshlarXY, 'ashlar');
  fillBox(g, 18, 57, 80, 26, 59, 88, forgedFn, 'forged_metal');
  drawBeam6(g, mastX - 1, 132, mastZ, 21, 56, 83, pineTimber, 'timber', 3, 2, 3);
  // North-East backstay -> Middle bench deadman pier
  fillBox(g, 80, 30, 84, 92, 40, 96, paleAshlarXY, 'ashlar');
  fillBox(g, 82, 41, 86, 90, 43, 94, forgedFn, 'forged_metal');
  drawBeam6(g, mastX + 1, 132, mastZ + 1, 85, 40, 89, pineTimber, 'timber', 3, 2, 3);

  // Lower mast winch drum, geared collar & spoked hand-crank flywheel
  fillCylinderX(g, mastX + 4, mastX + 16, 48, mastZ + 1, 4.2, forgedFn, 'forged_metal');
  fillBox(g, mastX + 3, 44, mastZ - 2, mastX + 6, 52, mastZ + 4, ironFn, 'iron');
  fillBox(g, mastX + 12, 44, mastZ - 2, mastX + 15, 52, mastZ + 4, brassFn, 'brass');
  fillCylinderX(g, mastX + 15, mastX + 19, 48, mastZ + 1, 7.5, ironFn, 'iron', 5.8);
  fillBox(g, mastX + 16, 41, mastZ, mastX + 18, 55, mastZ + 2, ironBright, 'iron');
  fillBox(g, mastX + 16, 47, mastZ - 6, mastX + 18, 49, mastZ + 8, ironBright, 'iron');

  // Sweeping angled jib boom rising East-South-East out over the staging pad
  const tipX = 110;
  const tipY = 108;
  const tipZ = 32;
  drawBeam6(g, mastX + 2, 44, mastZ - 2, tipX, tipY, tipZ, pineTimber, 'timber', 3, 3, 3);
  // Forged collar straps reinforcing the boom
  for (const t of [0.25, 0.55, 0.85, 0.99]) {
    const sx = Math.round(mastX + 2 + (tipX - mastX - 2) * t);
    const sy = Math.round(44 + (tipY - 44) * t);
    const sz = Math.round(mastZ - 2 + (tipZ - mastZ + 2) * t);
    fillBox(g, sx - 1, sy - 1, sz - 1, sx + 4, sy + 4, sz + 4, forgedFn, 'forged_metal');
  }
  // Taut 6-connected iron topping-lift stay cable from mast head to boom tip
  drawBeam6(g, mastX + 1, 134, mastZ, tipX + 1, tipY + 2, tipZ + 1, ironBright, 'iron', 1, 1, 1);

  // Boom-tip brass pulley block housing
  fillBox(g, tipX - 1, tipY - 4, tipZ - 1, tipX + 4, tipY + 2, tipZ + 4, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Hoist Chain, 4 Iron Sling Straps & Suspended Carved Granite Monolith
  // ---------------------------------------------------------------------------
  // Taut vertical hoist chain descending cleanly from boom tip pulley
  drawHoistChain6(g, tipX, 64, tipY - 2, tipZ, ironFn, ironBright);
  // Forged spreader hook shackle block
  fillBox(g, tipX - 2, 62, tipZ - 2, tipX + 3, 66, tipZ + 3, forgedFn, 'forged_metal');
  fillBox(g, tipX - 1, 61, tipZ - 1, tipX + 2, 62, tipZ + 2, brassFn, 'brass');

  // Carved pale-granite ashlar monolith hovering cleanly above landing skids!
  const mx0 = 100;
  const mx1 = 122;
  const my0 = 32;
  const my1 = 48;
  const mz0 = 22;
  const mz1 = 44;
  fillBox(g, mx0, my0, mz0, mx1, my1, mz1, paleAshlarXY, 'ashlar');
  // Recessed chisel bevel margin around top & bottom monolith faces
  fillBox(g, mx0 + 2, my1 + 1, mz0 + 2, mx1 - 2, my1 + 1, mz1 - 2, paleAshlarXZ, 'ashlar');
  fillBox(g, mx0 + 2, my0 - 1, mz0 + 2, mx1 - 2, my0 - 1, mz1 - 2, paleAshlarXZ, 'ashlar');
  // Four taut 6-connected iron sling straps running down from spreader shackle around monolith corners
  for (const [cxOff, czOff] of [[mx0 - 1, mz0 - 1], [mx1, mz0 - 1], [mx0 - 1, mz1], [mx1, mz1]]) {
    drawBeam6(g, tipX, 63, tipZ, cxOff, my1, czOff, ironBright, 'iron', 1, 1, 1);
    fillBox(g, cxOff, my0 - 2, czOff, cxOff + 1, my1 + 1, czOff + 1, ironBright, 'iron');
  }
  // Underside cross-cradle sling bars uniting straps beneath carved monolith
  fillBox(g, mx0 - 1, my0 - 2, mz0 - 1, mx1 + 1, my0 - 1, mz0, ironBright, 'iron');
  fillBox(g, mx0 - 1, my0 - 2, mz1, mx1 + 1, my0 - 1, mz1 + 1, ironBright, 'iron');
  fillBox(g, mx0 - 1, my0 - 2, mz0, mx0, my0 - 1, mz1, ironBright, 'iron');
  fillBox(g, mx1, my0 - 2, mz0, mx1 + 1, my0 - 1, mz1, ironBright, 'iron');

  // Timber landing skids grounded on East yard directly beneath monolith
  fillBox(g, 99, 14, 24, 123, 18, 28, pineTimber, 'timber');
  fillBox(g, 99, 14, 38, 123, 18, 42, pineTimber, 'timber');
  fillBox(g, 99, 15, 24, 99, 17, 28, endTimber, 'endgrain');
  fillBox(g, 123, 15, 38, 123, 17, 42, endTimber, 'endgrain');

  // ---------------------------------------------------------------------------
  // 4. Snow-Blanketed Alpine Mason Chisel Shed (x = 14..44, z = 18..48)
  // ---------------------------------------------------------------------------
  // Rough granite back & West walls + open front timber bays
  fillBox(g, 14, 14, 42, 44, 42, 46, darkGranite, 'stone');
  fillBox(g, 14, 14, 20, 18, 42, 42, darkGranite, 'stone');
  fillBox(g, 41, 14, 20, 44, 42, 23, pineTimber, 'timber');
  fillBox(g, 15, 14, 19, 18, 42, 22, pineTimber, 'timber');
  fillBox(g, 15, 40, 19, 44, 43, 22, pineTimber, 'timber');
  // Steep pitched dark-slate roof blanketed cleanly in thick snow & hanging icicles
  for (let z = 16; z <= 50; z += 1) {
    const dist = Math.abs(z - 33);
    const ry = 58 - Math.round(dist * 0.92);
    fillBox(g, 12, ry - 2, z, 46, ry - 1, z, pineTimber, 'timber');
    fillBox(g, 12, ry, z, 46, ry + 1, z, slateTile, 'tile');
    fillBox(g, 13, ry + 2, z, 45, ry + 3, z, snowFn, 'snow');
  }
  // Hanging icicles along front South eaves (2-vox thick bases!)
  for (const ix of [16, 24, 32, 40]) {
    fillBox(g, ix, 38, 16, ix + 1, 42, 17, iceFn, 'ice');
    fillBox(g, ix, 35, 16, ix + 1, 38, 17, iceFn, 'ice');
  }
  // Exposed interior tie-beam & rafter joists supporting hanging storm lantern
  fillBox(g, 28, 40, 20, 31, 42, 44, pineTimber, 'timber');
  fillBox(g, 18, 40, 31, 41, 42, 34, pineTimber, 'timber');
  // Diagonal timber knee braces kept high to preserve clear chisel-shed doorway height
  drawBeam6(g, 17, 35, 20, 22, 40, 20, pineTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 41, 35, 20, 36, 40, 20, pineTimber, 'timber', 1, 1, 1);
  // Chisel workbench, tool rack & hanging warm amber storm-lantern inside shed
  fillBox(g, 20, 14, 30, 38, 22, 39, warmTimber, 'timber');
  fillBox(g, 24, 23, 33, 28, 25, 36, ironBright, 'iron');
  fillBox(g, 32, 23, 33, 34, 26, 35, brassFn, 'brass');
  // Lean-to vertical crowbar & pickaxe rack along back granite wall
  fillBox(g, 20, 28, 41, 38, 30, 42, pineTimber, 'timber');
  for (const tx of [22, 26, 30, 34]) {
    fillBox(g, tx, 23, 41, tx + 1, 36, 41, ironBright, 'iron');
  }
  drawHangingLantern(g, 29, 41, 27, 2, ironFn, 'iron', brassFn, glowFn);
  // Alternating pale granite corner quoins along chisel shed masonry flanks
  for (let y = 16; y <= 38; y += 6) {
    fillBox(g, 13, y, 42, 14, y + 3, 46, paleAshlarXY, 'ashlar');
    fillBox(g, 44, y, 42, 45, y + 3, 46, paleAshlarXY, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 5. Dressed Mason Blocks, Dry Quench Trough & Rim Beacon Lantern Post
  // ---------------------------------------------------------------------------
  // Dry iron-strapped quench-stone trough (ZERO water!)
  drawDryTrough(g, 62, 14, 18, 82, 27, 8, pineTimber, ironFn);
  // Stacked dressed granite ashlar lintels & half-fluted column drum
  fillBox(g, 48, 14, 16, 58, 20, 26, paleAshlarXY, 'ashlar');
  fillBox(g, 49, 21, 17, 57, 26, 25, paleAshlarXY, 'ashlar');
  fillCylinder(g, 89, 20, 14, 26, 4.2, paleAshlarXY, 'ashlar');
  // Timber log rollers underneath staged ashlar block & stacked quarry rubble blocks
  fillCylinderX(g, 50, 56, 15, 29, 1.5, endTimber, 'endgrain');
  // Extra dressed mason plinth blocks with crisp chisel grooves
  fillBox(g, 92, 14, 14, 110, 18, 18, paleAshlarXY, 'ashlar');
  fillBox(g, 96, 19, 14, 108, 22, 17, paleAshlarXY, 'ashlar');
  fillBox(g, 116, 14, 48, 130, 20, 62, paleAshlarXY, 'ashlar');
  fillBox(g, 118, 21, 50, 128, 25, 60, darkGranite, 'stone');
  fillBox(g, 118, 26, 52, 126, 27, 58, snowFn, 'snow');
  // Low stone retaining stair curb bordering lower working pad & wood tool crate
  for (let x = 16; x <= 54; x += 6) {
    fillBox(g, x, 14, 11, x + 3, 17, 13, paleAshlarXY, 'ashlar');
  }
  // Quarry iron-strapped wooden tool crate resting beside East staging pad
  fillBox(g, 118, 14, 68, 130, 23, 80, pineTimber, 'timber');
  g.clearBox(120, 20, 70, 128, 24, 78);
  for (const [ox, oz] of [[117, 67], [129, 67], [117, 79], [129, 79]]) {
    fillBox(g, ox, 14, oz, ox + 1, 23, oz + 1, ironFn, 'iron');
  }
  // Stacked snow-dusted cut slate shingle tiles beside crate
  for (let s = 0; s < 4; s += 1) {
    fillBox(g, 102, 14 + s * 2, 72 + s, 114, 15 + s * 2, 84 - s, slateTile, 'tile');
  }

  // Quarry rim beacon safety-lantern post guarding East staging pad
  drawBollardLantern(g, 128, 14, 18, 26, pineTimber, 'timber', ironFn, brassFn, glowFn);

  // Warm frost-marker lamp on upper cliff edge
  drawBollardLantern(g, 46, 52, 74, 18, pineTimber, 'timber', ironFn, brassFn, glowFn);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_lower_staging_yard`,
      minX: -2.9,
      maxX: 2.9,
      minZ: -2.15,
      maxZ: -0.3,
      topY: 0.7,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_middle_derrick_bench`,
      minX: -2.8,
      maxX: 0.85,
      minZ: -0.25,
      maxZ: 2.05,
      topY: 1.6,
      bottomY: 0.7,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_snow_ledge`,
      minX: -2.9,
      maxX: -1.0,
      minZ: 0.7,
      maxZ: 2.15,
      topY: 2.6,
      bottomY: 1.6,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'snow',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishWorksiteHandle(entryId, g, ctx, {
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
  name: '高山花岗岩采石吊机',
  nameEn: 'Alpine Granite Quarry Derrick',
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
