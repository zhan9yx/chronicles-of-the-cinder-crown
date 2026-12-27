/**
 * @file src/content/packs/maritime/coastal_sea_gates_and_cliff_harbors/mar_ironthorn_fjord_longship_boathouse.js
 * Wave 16A-1 Coastal Landmark 4/4: `mar_ironthorn_fjord_longship_boathouse`
 * (Ironthorn Fjord Longship Boathouse)
 *
 * Sculpted at VS = 0.0625m (16 vox/m), snow-mantled Norse/Ironthorn boathouse along Z:
 * - Grid dims: 128 x 120 x 152 (8.00m W x 7.50m H x 9.50m D, even-odd aligned for 0.00% LOD drift).
 * - Massive granite boulder plinth walls grounded cleanly at `y = 0`, framing an honest completely
 *   dry unobstructed timber slipway launch-ramp (`x = 40..87` = 3.00m clear width, `y = 4..48` = 2.81m
 *   clear vertical headroom — well above `>= 1.80m`!) with parallel oak skids & iron keel rollers.
 * - Steep-pitched stave-built northern timber hall heavily mantled in wind-drifted alpine snow
 *   (`snow`) over dark pine-slate shingles (`tile`), exposed log-end corners (`endgrain`), and
 *   crossed ridge bargeboards rising into towering carved dragon-head gable prows front & rear!
 * - Alternating painted round Ironthorn shields (crimson/ivory, fjord-blue/brass, pine-green/iron)
 *   mounted solidly along both eaves & gable cheek frames.
 * - Dockside mooring windlass, coiled hemp launch cables (`thatch`), spare oar-racks, dry oak pitch
 *   casks, iron-strapped cargo crate, and glowing amber hearth-lantern (`emissive_rune`) mounted over
 *   the front gabled slipway arch plus louvered ridge hearth smoke-lantern.
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  buildCargoCrate,
  buildDryBarrel,
  buildLanternCage,
  buildMooringBollard,
  buildRopeCoil,
  clearBoxSafe,
  drawLine6,
  drawTaperedBeam6,
  fillBox,
  fillCylinderY,
  fillCylinderZ,
  finishLandmarkHandle,
  hash2,
  makeMottledColor,
  makePlankColor,
  makeWeatheredAshlarColor,
} from './landmark_helpers.js';

export const entryId = 'mar_ironthorn_fjord_longship_boathouse';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';

const DIM_X = 128;
const DIM_Y = 120;
const DIM_Z = 152;
const CX = 63.5;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'snow',
  'iron',
  'brass',
  'thatch',
  'fabric',
  'silk',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '铁棘峡湾雪顶长船艇库',
  nameEn: 'Ironthorn Fjord Longship Boathouse',
  lore: '矗立在冰风峡湾花岗岩基座上的陡坡雪顶原木长船艇库，宽阔的干燥橡木滑道配以铁铸龙骨滚轮，前后交叉山墙高昂龙首雕饰，檐下成排彩绘圆盾、盘卷麻缆与温暖琥珀炉火提灯在风雪中格外醒目。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'fjord_longship_boathouse',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: true,
  windowStyle: 'open_slipway_and_louvered_hearth',
  biomeIds: Object.freeze(['alpine_frost_ridge']),
  tags: Object.freeze([
    'coastal_sea_gates_and_cliff_harbors',
    'boathouse',
    'fjord',
    'longship_slipway',
    'snow_roof',
    'dragon_prow',
    'round_shields',
    'alpine_frost_ridge',
    'white_horn_range',
    'snow_divide',
    'marches_ironthorn',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 42,
  x1: 85, // 44 vox = 2.75m unobstructed slipway width (>= 1.80m!)
  y0: 6,
  y1: 47, // 42 vox = 2.625m unobstructed slipway headroom above keel rollers!
  z0: 0,
  z1: DIM_Z - 1,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ironthorn_slipway_launch',
    role: 'enter',
    portId: 'dry_slipway_ramp',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 4.95 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: -4.95 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_ironthorn_hawser_winch',
    role: 'interact',
    portId: 'launch_hawser_winch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.35, z: 3.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.35, z: 3.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.35, z: 4.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_ironthorn_hearth_lantern',
    role: 'interact',
    portId: 'hearth_signal_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 4.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.45, z: 3.9 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 4.8 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'dry_slipway_ramp', kind: 'control', socket: 'sock_ironthorn_slipway_launch', at: Object.freeze([0, 0.35, 0]) }),
    Object.freeze({ id: 'launch_hawser_winch', kind: 'control', socket: 'sock_ironthorn_hawser_winch', at: Object.freeze([-2.2, 0.35, 3.4]) }),
    Object.freeze({ id: 'hearth_signal_lantern', kind: 'clue', socket: 'sock_ironthorn_hearth_lantern', at: Object.freeze([0, 3.45, 3.9]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_slipway_floor`,
    minX: -1.5,
    maxX: 1.5,
    minZ: -4.6,
    maxZ: 4.6,
    topY: 0.3125,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber_plank',
  }),
  Object.freeze({
    id: `span_${entryId}_west_apron`,
    minX: -3.75,
    maxX: -2.0,
    minZ: -4.2,
    maxZ: 4.2,
    topY: 0.3125,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_granite',
  }),
  Object.freeze({
    id: `span_${entryId}_east_apron`,
    minX: 2.0,
    maxX: 3.75,
    minZ: -4.2,
    maxZ: 4.2,
    topY: 0.3125,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_granite',
  }),
]);

function drawDragonProw(g, cx, yBase, zBase, dirZ, timberFn, brassFn, ironFn) {
  // Dramatic rising S-curve dragon neck + flared snout + lower jaw + spiral dorsal crest + brass eye
  const pts = [
    [cx, yBase, zBase],
    [cx, yBase + 6, zBase + dirZ * 5],
    [cx, yBase + 13, zBase + dirZ * 10],
    [cx, yBase + 20, zBase + dirZ * 11],
    [cx, yBase + 24, zBase + dirZ * 14],
  ];
  for (let i = 0; i < pts.length - 1; i += 1) {
    drawTaperedBeam6(g, pts[i], pts[i + 1], 2.2 - i * 0.25, 1.9 - i * 0.2, timberFn, 'timber');
  }
  // Flared dragon snout facing outward (+dirZ)
  drawTaperedBeam6(g, [cx, yBase + 23, zBase + dirZ * 13], [cx, yBase + 23, zBase + dirZ * 21], 1.85, 1.2, timberFn, 'timber');
  // Open lower jaw angling slightly downward
  drawTaperedBeam6(g, [cx, yBase + 20, zBase + dirZ * 12], [cx, yBase + 17, zBase + dirZ * 18], 1.25, 0.95, timberFn, 'timber');
  // Brass fang studs & fierce eye rivets
  fillBox(g, Math.floor(cx) - 1, yBase + 21, zBase + dirZ * 19, Math.floor(cx) + 1, yBase + 22, zBase + dirZ * 19, brassFn, 'brass');
  fillBox(g, Math.floor(cx) - 2, yBase + 23, zBase + dirZ * 15, Math.floor(cx) + 2, yBase + 24, zBase + dirZ * 16, brassFn, 'brass');
  // Ridged curling dorsal horn-crest spikes
  drawLine6(g, cx, yBase + 24, zBase + dirZ * 12, cx, yBase + 29, zBase + dirZ * 7, ironFn, 'iron', 1.0);
  drawLine6(g, cx, yBase + 19, zBase + dirZ * 9, cx, yBase + 22, zBase + dirZ * 5, brassFn, 'brass', 0.9);
  drawLine6(g, cx, yBase + 13, zBase + dirZ * 8, cx, yBase + 16, zBase + dirZ * 4, ironFn, 'iron', 0.9);
}

function drawRoundShieldX(g, wallX, outSign, cy, cz, radius, colAFn, colBFn, brassFn, ironFn) {
  const ir = Math.ceil(radius);
  const r2 = radius * radius + 0.35;
  const sx = wallX + outSign;
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d2 = dy * dy + dz * dz;
      if (d2 > r2) continue;
      // Outer iron rim ring
      if (d2 > (radius - 1.15) * (radius - 1.15)) {
        g.set(sx, cy + dy, cz + dz, ironFn(sx, cy + dy, cz + dz), 'iron');
        g.set(wallX, cy + dy, cz + dz, ironFn(wallX, cy + dy, cz + dz), 'iron');
      } else {
        // Bold quartered Norse heraldry pattern
        const q = (dy >= 0) ^ (dz >= 0);
        g.set(sx, cy + dy, cz + dz, q ? colAFn(sx, cy + dy, cz + dz) : colBFn(sx, cy + dy, cz + dz), q ? 'silk' : 'fabric');
        g.set(wallX, cy + dy, cz + dz, q ? colAFn(wallX, cy + dy, cz + dz) : colBFn(wallX, cy + dy, cz + dz), q ? 'silk' : 'fabric');
      }
    }
  }
  // Proud central brass shield boss (umbo)
  fillBox(g, sx + outSign, cy - 1, cz - 1, sx + outSign, cy + 1, cz + 1, brassFn, 'brass');
  fillBox(g, sx, cy - 1, cz - 1, sx, cy + 1, cz + 1, brassFn, 'brass');
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE });

  const graniteFn = makeWeatheredAshlarColor(0x6e757d, 0x3b4047, 14, 5, 11, 31);
  const darkStoneFn = makeMottledColor(0x3f454d, 0x565e68, 43, 2);
  const pineLogFn = makePlankColor(0x523724, 4, 22, 'z', 59, 0.09);
  const oakDeckFn = makePlankColor(0x735235, 3, 20, 'z', 73, 0.08);
  const darkBeamFn = paint('timber', 0x3c2718, { variance: 0.1 });
  const endgrainFn = paint('endgrain', 0x705136, { variance: 0.11 });
  const shingleFn = paint('tile', 0x2b313a, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.11 });
  const snowFn = (x, y, z) => shadeColorHex(0xe0e8f0, 0.94 + hash2(x >> 2, z >> 2, 101) * 0.08);
  const ironFn = paint('metal', 0x292f36, { variance: 0.1 });
  const brassFn = paint('metal', 0xc99c3c, { variance: 0.1 });
  const ropeFn = paint('thatch', 0x9c8256, { variance: 0.11 });
  const crimsonFn = paint('silk', 0x9e2a2b, { variance: 0.09 });
  const ivoryFn = paint('silk', 0xdcd5c5, { variance: 0.07 });
  const fjordBlueFn = paint('silk', 0x264b75, { variance: 0.09 });
  const pineGreenFn = paint('silk', 0x345943, { variance: 0.09 });
  const amberGlowFn = makeMottledColor(0xffb443, 0xffe48c, 137, 1);

  // 1. Massive Granite Boulder Foundation Plinth & Full Dry Footprint (0..127 x 0..151 even-odd!)
  fillBox(g, 0, 0, 0, DIM_X - 1, 2, DIM_Z - 1, darkStoneFn, 'stone');
  fillBox(g, 4, 3, 2, 123, 4, 149, graniteFn, 'ashlar');
  // Thick flanking stone sill walls supporting stave timber hall (x = 12..34, x = 93..115)
  fillBox(g, 12, 5, 18, 34, 14, 133, graniteFn, 'ashlar');
  fillBox(g, 93, 5, 18, 115, 14, 133, graniteFn, 'ashlar');
  // Front & rear boulder corner piers grounding snow-drifts cleanly
  for (const [px, pz] of [[10, 16], [108, 16], [10, 126], [108, 126]]) {
    fillBox(g, px, 5, pz, px + 9, 17, pz + 9, darkStoneFn, 'stone');
  }

  // 2. Dry Timber Slipway Launch-Ramp (x = 36..91 -> completely dry, unobstructed corridor!)
  // Continuous horizontal plank bed at y = 4, plus low keel runners at y = 5 spaced cleanly
  fillBox(g, 36, 3, 0, 91, 4, DIM_Z - 1, oakDeckFn, 'timber');
  // Crosswise transverse launch sleepers + twin parallel iron-shod keel rollers along entire ramp!
  for (let sz = 4; sz <= 147; sz += 9) {
    fillBox(g, 36, 4, sz, 91, 4, sz + 2, darkBeamFn, 'timber');
  }
  for (const rx of [52, 75]) {
    fillBox(g, rx - 1, 5, 2, rx + 1, 5, 149, darkBeamFn, 'timber');
    for (let sz = 10; sz <= 142; sz += 18) {
      fillBox(g, rx - 2, 5, sz, rx + 2, 5, sz + 2, ironFn, 'iron');
    }
  }

  // 3. Stave-Built Northern Timber Hall Walls (y = 15..49)
  // Thick timber side walls with vertical stave pilasters & projecting notched log corners!
  for (const wx of [14, 101]) {
    fillBox(g, wx, 15, 20, wx + 12, 48, 131, pineLogFn, 'timber');
  }
  // Projecting interlocking log-end buttress joints along side wall exteriors
  for (let bz = 20; bz <= 130; bz += 18) {
    for (let by = 18; by <= 44; by += 8) {
      fillBox(g, 11, by, bz, 15, by + 2, bz + 3, endgrainFn, 'endgrain');
      fillBox(g, 112, by, bz, 116, by + 2, bz + 3, endgrainFn, 'endgrain');
    }
    // Iron strap clamps
    fillBox(g, 13, 15, bz + 1, 14, 48, bz + 2, ironFn, 'iron');
    fillBox(g, 113, 15, bz + 1, 114, 48, bz + 2, ironFn, 'iron');
  }
  // Front (+Z = 131) & Rear (-Z = 20) massive timber stave portal arches framing slipway
  fillBox(g, 14, 15, 18, 113, 52, 26, pineLogFn, 'timber');
  fillBox(g, 14, 15, 125, 113, 52, 133, pineLogFn, 'timber');
  // Hollow out wide unobstructed interior boathouse nave & front/rear portal arches!
  // Keeps x = 35..92 completely clear (well wider than passageCheck x = 42..85!)
  clearBoxSafe(g, 35, 5, 14, 92, 50, 138);
  // Heavy braced timber corner haunches at upper arch shoulders (strictly above y = 49!)
  for (const pz of [20, 130]) {
    drawTaperedBeam6(g, [34, 44, pz], [46, 54, pz], 2.1, 1.8, darkBeamFn, 'timber');
    drawTaperedBeam6(g, [93, 44, pz], [81, 54, pz], 2.1, 1.8, darkBeamFn, 'timber');
    fillBox(g, 34, 51, pz - 3, 93, 55, pz + 3, darkBeamFn, 'timber');
    // Iron corner gusset plates
    fillBox(g, 35, 51, pz - 4, 42, 55, pz + 4, ironFn, 'iron');
    fillBox(g, 85, 51, pz - 4, 92, 55, pz + 4, ironFn, 'iron');
  }

  // Interior timber cross-tie collar trusses (strictly above y = 55!)
  for (let tz = 38; tz <= 114; tz += 19) {
    fillBox(g, 24, 56, tz - 1, 103, 58, tz + 1, darkBeamFn, 'timber');
    drawLine6(g, 26, 46, tz, 40, 56, tz, darkBeamFn, 'timber', 1.1);
    drawLine6(g, 101, 46, tz, 87, 56, tz, darkBeamFn, 'timber', 1.1);
  }
  // Recessed interior warm hearth wall-sconce brackets flanking front slipway posts
  for (const sx of [32, 95]) {
    fillBox(g, sx - 1, 24, 134, sx + 1, 26, 139, ironFn, 'iron');
    buildLanternCage(g, sx, 27, 138, {
      coreH: 4,
      radius: 2,
      brassFn,
      ironFn,
      glowFn: amberGlowFn,
    });
  }

  // 4. Steep-Pitched Snow-Mantled A-Frame Timber Shingled Roof (y = 46..93)
  const roofZ0 = 12;
  const roofZ1 = 139;
  for (let step = 0; step <= 48; step += 1) {
    const y = 44 + step;
    const inset = Math.round(step * 1.12);
    const lx = 4 + inset;
    const rx = 123 - inset;
    if (lx > rx - 1) break;

    // Front & rear recessed vertical stave gable triangles
    if (lx + 3 < rx - 3 && step >= 6) {
      fillBox(g, lx + 3, y, 22, rx - 3, y, 24, pineLogFn, 'timber');
      fillBox(g, lx + 3, y, 127, rx - 3, y, 129, pineLogFn, 'timber');
    }
    // 3-vox-thick dark pine-slate shingled roof slopes extending past both gables!
    for (let z = roofZ0; z <= roofZ1; z += 1) {
      const isBarge = z <= roofZ0 + 2 || z >= roofZ1 - 2;
      fillBox(g, lx, y, z, Math.min(rx, lx + 3), y, z, isBarge ? darkBeamFn : shingleFn, isBarge ? 'timber' : 'tile');
      fillBox(g, Math.max(lx, rx - 3), y, z, rx, y, z, isBarge ? darkBeamFn : shingleFn, isBarge ? 'timber' : 'tile');
    }
    // Soft wind-drifted alpine SNOW mantle breaking up step lines with gentle 2D snow swells!
    if (step >= 3 && lx + 1 <= rx - 1) {
      for (let z = roofZ0 + 2; z <= roofZ1 - 2; z += 1) {
        const swell = Math.sin(z * 0.095 + step * 0.11) + Math.cos(z * 0.055 - step * 0.08) * 0.6;
        // Exposed dark pine-slate eave scallops along lower 4 rows for crisp alpine contrast
        const eaveEdge = 4 + Math.round(swell * 1.4);
        if (step < eaveEdge) continue;
        const driftH = swell > 0.45 ? 3 : 2;
        fillBox(g, lx, y + 1, z, Math.min(rx, lx + 2), y + driftH, z, snowFn, 'snow');
        fillBox(g, Math.max(lx, rx - 2), y + 1, z, rx, y + driftH, z, snowFn, 'snow');
      }
    }
  }
  // Massive continuous carved ridge beam crowning A-frame peak (y = 92..95)
  fillBox(g, 61, 91, 8, 66, 94, 143, darkBeamFn, 'timber');
  fillBox(g, 61, 95, 16, 66, 96, 135, snowFn, 'snow');

  // Steep gable snow eave drips & hanging decorative iron brackets
  for (let z = 14; z <= 137; z += 14) {
    fillBox(g, 2, 43, z, 4, 46, z + 5, snowFn, 'snow');
    fillBox(g, 123, 43, z, 125, 46, z + 5, snowFn, 'snow');
  }

  // 5. Towering Carved Dragon-Head Gable Prows crowning Front (+Z) & Rear (-Z) peaks!
  // Reaches cleanly to y = 119 (odd maxY = 119 -> exact even-odd bounds!)
  drawDragonProw(g, CX, 90, 132, 1, darkBeamFn, brassFn, ironFn);
  drawDragonProw(g, CX, 90, 19, -1, darkBeamFn, brassFn, ironFn);
  // Clamp upper crest tip cleanly inside DIM_Y - 1 = 119 odd parity
  fillBox(g, 62, 118, 138, 65, 119, 140, ironFn, 'iron');
  fillBox(g, 62, 118, 11, 65, 119, 13, ironFn, 'iron');

  // Louvered central hearth smoke-hood & warm ember glow on roof ridge!
  fillBox(g, 58, 86, 68, 69, 98, 83, darkBeamFn, 'timber');
  clearBoxSafe(g, 60, 91, 70, 67, 96, 81);
  fillBox(g, 61, 91, 71, 66, 96, 80, amberGlowFn, 'emissive_rune');
  // Louvered side slats letting amber glow shine through
  for (const lz of [72, 75, 79]) {
    fillBox(g, 58, 92, lz, 69, 93, lz, ironFn, 'iron');
  }
  fillBox(g, 56, 98, 66, 71, 100, 85, shingleFn, 'tile');
  fillBox(g, 57, 101, 67, 70, 102, 84, snowFn, 'snow');

  // 6. Hanging Painted Round Shields Along Both Eaves & Front Gable Cheeks!
  const shieldPalettes = [
    [crimsonFn, ivoryFn],
    [fjordBlueFn, ivoryFn],
    [pineGreenFn, brassFn],
  ];
  const shieldZs = [34, 54, 74, 94, 114];
  shieldZs.forEach((sz, idx) => {
    const [cA, cB] = shieldPalettes[idx % shieldPalettes.length];
    drawRoundShieldX(g, 13, -1, 34, sz, 6.2, cA, cB, brassFn, ironFn);
    drawRoundShieldX(g, 114, 1, 34, sz, 6.2, cA, cB, brassFn, ironFn);
  });
  // Pair of bold heraldic gable shields mounted symmetrically above front slipway arch
  for (const [gx, pIdx] of [[50, 0], [77, 1]]) {
    const [cA, cB] = shieldPalettes[pIdx];
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 26) continue;
        const mKey = d2 > 16 ? 'iron' : ((dx >= 0) ^ (dy >= 0) ? 'silk' : 'fabric');
        const col = d2 > 16 ? ironFn : ((dx >= 0) ^ (dy >= 0) ? cA : cB);
        fillBox(g, gx + dx, 66 + dy, 130, gx + dx, 66 + dy, 131, col, mKey);
      }
    }
    fillBox(g, gx - 1, 65, 132, gx + 1, 67, 132, brassFn, 'brass');
  }

  // 7. Glowing Amber Hearth-Lantern Hanging Over Front Gable Arch (strictly y >= 50!)
  drawLine6(g, CX, 70, 129, CX, 66, 139, ironFn, 'iron', 1.15);
  drawLine6(g, CX, 62, 129, CX, 64, 136, ironFn, 'iron', 0.95);
  buildLanternCage(g, Math.round(CX), 53, 139, {
    coreH: 6,
    radius: 3,
    brassFn,
    ironFn,
    glowFn: amberGlowFn,
  });

  // 8. Coiled Hemp Launch Cables, Mooring Bollards, Winch & Dry Oak Casks on Exterior Aprons!
  // Front-left heavy capstan winch & coiled launch cables (`thatch`)
  buildMooringBollard(g, 24, 5, 141, 8, 2.3, ironFn, 'iron', brassFn, 'brass', ropeFn);
  buildMooringBollard(g, 103, 5, 141, 8, 2.3, ironFn, 'iron', brassFn, 'brass', ropeFn);
  buildRopeCoil(g, 14, 5, 138, 3.6, ropeFn);
  buildRopeCoil(g, 20, 5, 145, 2.8, ropeFn);
  // Front-right dry oak pitch casks, cargo crate & extra hawser coil
  buildDryBarrel(g, 113, 5, 139, 7, 2.6, oakDeckFn, ironFn);
  buildDryBarrel(g, 119, 5, 137, 6, 2.3, pineLogFn, ironFn);
  buildCargoCrate(g, 109, 5, 6, 8, 6, 8, oakDeckFn, ironFn);
  buildRopeCoil(g, 18, 5, 8, 3.4, ropeFn);
  // Rear corner snow drifts banking softly against granite foundation piers
  fillBox(g, 4, 3, 2, 12, 7, 16, snowFn, 'snow');
  fillBox(g, 115, 3, 2, 123, 7, 16, snowFn, 'snow');
  // Exterior spare carved oak longship oar rack leaning against West plinth
  for (const oz of [48, 58, 68]) {
    drawLine6(g, 6, 4, oz, 12, 22, oz + 2, oakDeckFn, 'timber', 0.9);
  }
  fillBox(g, 10, 16, 46, 13, 18, 72, ironFn, 'iron');

  // Spare interior dry coiled cable anchored cleanly against inner wall outside x = 42..85
  fillCylinderZ(g, 30, 8, 60, 68, 2.4, ropeFn, 'thatch');

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const handle = finishLandmarkHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
  });
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.passageCheck = passageCheck;
  handle.buildAtomicBuffers = (innerCtx = ctx) => buildAtomicBuffers(innerCtx);
  return handle;
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  return buildVisual(ctx);
}

export default Object.freeze({
  entryId,
  spec,
  MATERIAL_KEYS,
  interactionSockets,
  atomicSpec,
  passageCheck,
  fluidContainers,
  fluidSources,
  SURFACE_SPANS,
  buildGrid,
  build,
  buildVisual,
  buildAtomicBuffers,
});
