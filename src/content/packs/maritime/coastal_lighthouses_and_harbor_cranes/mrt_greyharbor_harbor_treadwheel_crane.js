/**
 * @file src/content/packs/maritime/coastal_lighthouses_and_harbor_cranes/mrt_greyharbor_harbor_treadwheel_crane.js
 * Wave 18A-2 Harbor Landmark 2/4: `mrt_greyharbor_harbor_treadwheel_crane`
 * (Greyharbor Harbor Treadwheel Crane)
 *
 * Sculpted at VS = 0.05m (20 vox/m), medieval timber treadwheel quay crane house:
 * - Grid dims: 152 x 176 x 128, occupied X = 4..147 (7.20m), Y = 0..171 (8.60m), Z = 4..123 (6.00m).
 * - Heavy stone quay apron with oak plank deck, mooring bollards, coiled ropes, burlap cargo sacks, dry cask.
 * - Unobstructed walkable front pier lane (`x = 12..140, y = 16..59, z = 84..121` = 1.90m wide x 2.20m tall).
 * - Timber swivel crane house with grand cutaway arch revealing the massive spoked wooden treadwheel drum.
 * - Steep shingled turret roof, navy-gold mast pennant, heavy projecting jib arm, iron pulley & tie-stays.
 * - Grounded tethered cargo crate sitting flush on the timber deck (`y = 16`, rawPruned === 0 at LOD0 & LOD1!).
 * - Glowing amber dockside crane post lamp and hanging turret lantern (`emissive_rune`).
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearBoxSafe,
  drawBeam6,
  drawCargoCrate,
  drawDryBarrel,
  drawHangingLantern,
  drawPostLantern,
  drawRopeCoil,
  fillBox,
  fillCylinderY,
  fillCylinderZ,
  fillEllipsoid,
  fillOctagonY,
  finishHarborHandle,
  makeMottledColor,
  makeShingleColor,
  makeTidalCobbleColor,
  makeWeatheredPlankColor,
  pinFootprintBounds,
} from './harbor_helpers.js';

export const entryId = 'mrt_greyharbor_harbor_treadwheel_crane';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const RARITY_TIER = 2;
export const PORT_ROLE = 'harbor_treadwheel_crane';

const DIM_X = 152;
const DIM_Y = 176;
const DIM_Z = 128;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'silk',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '灰港踏轮木制起重机',
  nameEn: 'Greyharbor Harbor Treadwheel Crane',
  lore: '坐落于灰港石砌码头的双踏轮重型木制起重机房，歇山木瓦尖塔顶下伸出铁索斜拉的粗壮吊臂，缆绳紧缚着稳落于橡木甲板上的加固货箱，敞阔前廊码头通道日夜映照着琥珀提灯。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: PORT_ROLE,
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: true,
  hasChimney: false,
  windowStyle: 'open_treadwheel_bay',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_lighthouses_and_harbor_cranes',
    'harbor_crane',
    'treadwheel_crane',
    'cargo_quay',
    'coastal_saltmarsh_harbor',
    'eastmere_lowlands',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'x',
  x0: 12,
  x1: 140,
  y0: 16,
  y1: 59, // 44 vox = 2.20m clear headroom
  z0: 84,
  z1: 121, // 38 vox = 1.90m unobstructed pier lane (>= 1.60m!)
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cask_crane_pitch_tub',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.75, y: 1.15, z: -1.65 }),
    rimY: 1.45,
    capacityLiters: 85,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crane_treadwheel_bay',
    role: 'interact',
    portId: 'treadwheel_drive',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.8, z: 1.45 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.8, z: 0.65 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.8, z: 1.95 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_crane_cargo_pad',
    role: 'interact',
    portId: 'cargo_hoist',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.55, y: 0.8, z: 1.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.55, y: 0.8, z: 0.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.55, y: 0.8, z: 1.95 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'treadwheel_drive', kind: 'control', socket: 'sock_crane_treadwheel_bay', at: Object.freeze([-1.45, 0.8, 0.65]) }),
    Object.freeze({ id: 'cargo_hoist', kind: 'control', socket: 'sock_crane_cargo_pad', at: Object.freeze([2.55, 0.8, 0.2]) }),
  ]),
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_quay_deck`,
    minX: -3.4,
    maxX: 3.4,
    minZ: -2.8,
    maxZ: 2.8,
    topY: 0.8,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_pier_lane`,
    minX: -3.0,
    maxX: 3.2,
    minZ: 1.0,
    maxZ: 2.85,
    topY: 0.8,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_cargo_landing`,
    minX: 1.2,
    maxX: 3.3,
    minZ: -2.4,
    maxZ: 0.9,
    topY: 0.8,
    bottomY: 0.6,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
]);

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATERIAL_KEYS,
  });

  // Grounded medieval timber quay palette
  const quayStoneFn = makeTidalCobbleColor(0x697075, 0x3e5b49, 8, 4311);
  const ashlarCopingFn = paint('ashlar', 0xbab3a5, { plane: 'xz', blockW: 8, blockD: 7, variance: 0.08 });
  const deckOakFn = makeWeatheredPlankColor(0x957452, 3, 20, 'x', 4327, 0.09);
  const wallTimberFn = makeWeatheredPlankColor(0x7c5a3c, 3, 18, 'y', 4339, 0.08);
  const darkOakFn = paint('timber', 0x4b3423, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 });
  const endgrainFn = paint('endgrain', 0xcba672, { variance: 0.08 });
  const shingleFn = makeShingleColor(0x52453b, 0x3b4e54, 3, 5, 4349);
  const ridgeSlateFn = paint('tile', 0x32464f, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const ropeFn = makeMottledColor(0x96794f, 0xc2a472, 4363, 1);
  const sackFabricFn = makeMottledColor(0xc2b08d, 0xa89572, 4373, 1);
  const pennantNavyFn = paint('silk', 0x1e385c, { variance: 0.08 });
  const pennantGoldFn = paint('silk', 0xdca93c, { variance: 0.08 });
  const ironFn = paint('metal', 0x2e343c, { variance: 0.08 });
  const forgedFn = paint('metal', 0x3e424a, { variance: 0.09 });
  const brassFn = paint('metal', 0xcfa03e, { variance: 0.1 });
  const amberGlowFn = (x, y, z) => {
    const p = Math.sin(x * 0.38 + y * 0.35 + z * 0.38) * 0.5 + 0.5;
    return p > 0.65 ? 0xfff3c4 : p > 0.28 ? 0xf7bd54 : 0xd9872b;
  };

  // 1. Stone Quay Apron & Oak Timber Working Deck (`y = 0..15`, topY = 0.80m)
  fillBox(g, 4, 0, 4, 147, 11, 123, quayStoneFn, 'stone');
  pinFootprintBounds(g, 4, 147, 4, 123, 75, 63, quayStoneFn, 'stone');
  // Dressed stone quay coping rim bordering all 4 edges
  fillBox(g, 4, 10, 4, 147, 13, 8, ashlarCopingFn, 'ashlar');
  fillBox(g, 4, 10, 119, 147, 13, 123, ashlarCopingFn, 'ashlar');
  fillBox(g, 4, 10, 4, 8, 13, 123, ashlarCopingFn, 'ashlar');
  fillBox(g, 143, 10, 4, 147, 13, 123, ashlarCopingFn, 'ashlar');
  // Broad oak plank working deck filling stone rim (`x = 9..142, z = 9..118, y = 12..15`)
  fillBox(g, 9, 12, 9, 142, 15, 118, deckOakFn, 'timber');
  // Side stone abutment steps along outer quay corners (outside pier lane clear box!)
  fillBox(g, 9, 12, 119, 142, 15, 123, ashlarCopingFn, 'ashlar');
  // Heavy forged-iron mooring bollards along rear edge (`z = 9..12`)
  for (const bx of [22, 62, 102, 136]) {
    fillCylinderY(g, bx, 12, 16, 25, 2.8, forgedFn, 'forged_metal');
    fillCylinderY(g, bx, 12, 24, 26, 3.6, forgedFn, 'forged_metal');
    drawRopeCoil(g, bx, 16, 12, 4.2, ropeFn);
  }
  // Exposed timber dock fender pilings bolted cleanly along north sea wall
  for (const px of [16, 48, 82, 116, 138]) {
    fillBox(g, px - 2, 0, 4, px + 2, 18, 8, darkOakFn, 'timber');
    fillBox(g, px - 2, 18, 4, px + 2, 19, 8, endgrainFn, 'endgrain');
    fillBox(g, px - 2, 12, 4, px + 2, 13, 8, ironFn, 'iron');
  }

  // 2. Medieval Timber Treadwheel Crane House (`x = 18..75, z = 18..74, y = 16..92`)
  const hx0 = 18;
  const hx1 = 75;
  const hz0 = 18;
  const hz1 = 74;
  // Stone plinth foundation piers grounding the swivel house
  fillBox(g, hx0 - 2, 16, hz0 - 2, hx1 + 2, 23, hz1 + 2, ashlarCopingFn, 'ashlar');
  fillBox(g, hx0, 16, hz0, hx1, 24, hz1, quayStoneFn, 'stone');
  // Heavy structural oak corner columns & mid-belt girts
  for (const px of [hx0, hx1 - 4]) {
    for (const pz of [hz0, hz1 - 4]) {
      fillBox(g, px, 23, pz, px + 4, 92, pz + 4, darkOakFn, 'timber');
      fillBox(g, px - 1, 23, pz - 1, px + 5, 25, pz + 5, ironFn, 'iron');
    }
  }
  // Planked timber crane-house walls enclosing the interior wheel chamber
  fillBox(g, hx0, 24, hz0, hx1, 88, hz1, wallTimberFn, 'timber');
  // Hollow wheel chamber
  clearBoxSafe(g, hx0 + 5, 24, hz0 + 5, hx1 - 5, 84, hz1 - 5);
  // Horizontal framing belt rails & overhanging timber corbel joists at eaves
  for (const ry of [24, 52, 84]) {
    fillBox(g, hx0 - 1, ry, hz0 - 1, hx1 + 1, ry + 3, hz0 + 2, darkOakFn, 'timber');
    fillBox(g, hx0 - 1, ry, hz1 - 2, hx1 + 1, ry + 3, hz1 + 1, darkOakFn, 'timber');
    fillBox(g, hx0 - 1, ry, hz0 - 1, hx0 + 2, ry + 3, hz1 + 1, darkOakFn, 'timber');
    fillBox(g, hx1 - 2, ry, hz0 - 1, hx1 + 1, ry + 3, hz1 + 1, darkOakFn, 'timber');
  }
  // Expose oak joist endgrain pegs underneath turret eaves
  for (let x = hx0 + 2; x <= hx1 - 2; x += 8) {
    fillBox(g, x, 85, hz1 + 1, x + 2, 87, hz1 + 3, endgrainFn, 'endgrain');
    fillBox(g, x, 85, hz0 - 3, x + 2, 87, hz0 - 1, endgrainFn, 'endgrain');
  }
  // Grand cutaway open arches on BOTH South (`z = hz1`) & North (`z = hz0`) faces revealing the massive treadwheel!
  clearBoxSafe(g, hx0 + 10, 25, hz1 - 6, hx1 - 10, 74, hz1 + 3);
  clearBoxSafe(g, hx0 + 10, 25, hz0 - 3, hx1 - 10, 74, hz0 + 6);
  // Diagonal arch knee braces framing the top corners of the cutaway bay
  drawBeam6(g, hx0 + 9, 60, hz1 - 2, hx0 + 19, 75, hz1 - 2, darkOakFn, 'timber', 1, 1, 2);
  drawBeam6(g, hx1 - 11, 60, hz1 - 2, hx1 - 20, 75, hz1 - 2, darkOakFn, 'timber', 1, 1, 2);
  drawBeam6(g, hx0 + 9, 60, hz0 + 1, hx0 + 19, 75, hz0 + 1, darkOakFn, 'timber', 1, 1, 2);
  drawBeam6(g, hx1 - 11, 60, hz0 + 1, hx1 - 20, 75, hz0 + 1, darkOakFn, 'timber', 1, 1, 2);
  // West wall diagonal truss framing & narrow shuttered service window
  drawBeam6(g, hx0, 28, hz0 + 4, hx0, 52, hz1 - 6, darkOakFn, 'timber', 1, 1, 1);
  drawBeam6(g, hx0, 52, hz0 + 4, hx0, 82, hz1 - 6, darkOakFn, 'timber', 1, 1, 1);
  // East wall hoist-slot aperture where the jib beam & counter-brace emerge cleanly
  clearBoxSafe(g, hx1 - 6, 48, 36, hx1 + 3, 82, 56);

  // 3. Massive Authentic Wooden Twin-Spoked Treadwheel Drum (`center = (46.5, 51, 46)`, r = 19!)
  const wcx = 46.5;
  const wcy = 51;
  const wz0 = 30;
  const wz1 = 62;
  // Thick horizontal forged-iron central axle spanning from North support stanchion to South stanchion
  fillCylinderZ(g, wcx, wcy, hz0 + 1, hz1 - 1, 3.0, forgedFn, 'forged_metal');
  // Grounded A-frame bearing pedestals holding axle firmly down to house stone floor `y = 24`
  fillBox(g, 43, 24, hz0 + 1, 50, 53, hz0 + 5, darkOakFn, 'timber');
  fillBox(g, 43, 24, hz1 - 5, 50, 53, hz1 - 1, darkOakFn, 'timber');
  // Heavy outer hollow wooden treadwheel rim cylinder (`r = 19.2`, `innerR = 16.0`)
  fillCylinderZ(g, wcx, wcy, wz0, wz1, 19.2, deckOakFn, 'timber', 16.0);
  // Iron tire bands reinforcing both ends of the wheel
  fillCylinderZ(g, wcx, wcy, wz0, wz0 + 1, 19.8, ironFn, 'iron', 18.0);
  fillCylinderZ(g, wcx, wcy, wz1 - 1, wz1, 19.8, ironFn, 'iron', 18.0);
  // 8 bold radial oak spokes connecting iron axle hub solidly to outer treadwheel rim!
  for (let i = 0; i < 8; i += 1) {
    const a = (i * 45 * Math.PI) / 180;
    const rx = Math.round(wcx + Math.cos(a) * 17.5);
    const ry = Math.round(wcy + Math.sin(a) * 17.5);
    drawBeam6(g, wcx, wcy, wz0 + 1, rx, ry, wz0 + 1, darkOakFn, 'timber', 1, 1, 2);
    drawBeam6(g, wcx, wcy, wz1 - 3, rx, ry, wz1 - 3, darkOakFn, 'timber', 1, 1, 2);
    // Transverse inner tread cleats stepped along rim
    const tx = Math.round(wcx + Math.cos(a) * 15.2);
    const ty = Math.round(wcy + Math.sin(a) * 15.2);
    fillBox(g, tx - 1, ty - 1, wz0 + 2, tx + 1, ty + 1, wz1 - 2, endgrainFn, 'endgrain');
  }
  // Wound hemp drum rope coil wrapped around central axle windlass
  fillCylinderZ(g, wcx, wcy, 41, 51, 5.2, ropeFn, 'thatch', 2.8);

  // 4. Steep Shingled Turret Roof & Navy-Gold Pennant Mast (`y = 86..171`)
  const rcx = 46.5;
  const rcz = 46;
  for (let y = 86; y <= 150; y += 1) {
    const t = (y - 86) / 64;
    const r = Math.max(4, Math.round(41 * (1 - t * 0.88)));
    const isBand = (y % 6 === 0);
    fillOctagonY(g, rcx, rcz, y, y, r, isBand ? ridgeSlateFn : shingleFn, 'tile', Math.max(1, r - 6));
  }
  // Shingled dormered jib-housing collar projecting Eastward around boom emergence (`x = 56..86, y = 86..118`)
  fillBox(g, 56, 86, 36, 84, 110, 56, wallTimberFn, 'timber');
  for (let dx = 0; dx <= 16; dx += 1) {
    const ry = Math.round(122 - dx * 0.65);
    fillBox(g, 54, ry, 34 + dx, 86, ry + 2, 34 + dx + 1, shingleFn, 'tile');
    fillBox(g, 54, ry, 58 - dx, 86, ry + 2, 58 - dx + 1, shingleFn, 'tile');
  }
  fillBox(g, 54, 110, 34, 86, 123, 58, ridgeSlateFn, 'tile');
  clearBoxSafe(g, 58, 90, 40, 86, 108, 52);
  // Central brass & iron mast finial + crisp fluttering navy-gold harbor pennant (`y = 148..171` = 8.60m!)
  fillCylinderY(g, rcx, rcz, 148, 153, 5.2, ridgeSlateFn, 'tile');
  fillCylinderY(g, rcx, rcz, 153, 156, 4.0, brassFn, 'brass');
  fillBox(g, 45, 155, 45, 48, 171, 48, forgedFn, 'forged_metal');
  // Even-odd aligned brass ball crown at y = 170..171
  fillBox(g, 45, 170, 45, 48, 171, 48, brassFn, 'brass');
  // Fluttering wind pennant (2-vox thick, strictly 6-connected to mast)
  fillBox(g, 48, 160, 45, 62, 168, 47, pennantNavyFn, 'silk');
  fillBox(g, 53, 162, 45, 66, 166, 47, pennantGoldFn, 'silk');
  fillBox(g, 66, 163, 45, 70, 165, 47, pennantNavyFn, 'silk');

  // 5. Heavy Projecting Timber Jib Arm, Compression Strut, Iron Stays & Sheave Pulley (`x = 58..131`)
  // Double-cheek oak jib boom sloping sharply upward from swivel house out over cargo pad
  drawBeam6(g, 56, 94, 42, 126, 138, 42, darkOakFn, 'timber', 2, 3, 2);
  drawBeam6(g, 56, 94, 49, 126, 138, 49, darkOakFn, 'timber', 2, 3, 2);
  // Solid cross-tie spacers between twin jib cheeks
  for (let i = 0; i <= 5; i += 1) {
    const t = i / 5;
    const bx = Math.round(58 + t * 66);
    const by = Math.round(95 + t * 42);
    fillBox(g, bx - 1, by, 43, bx + 2, by + 3, 49, endgrainFn, 'endgrain');
    fillBox(g, bx, by + 1, 41, bx + 2, by + 2, 51, ironFn, 'iron');
  }
  // Heavy angled compression under-strut rooted straight back into East crane frame pier (`x = 72, y = 54`)
  drawBeam6(g, 72, 52, 42, 112, 128, 42, darkOakFn, 'timber', 2, 2, 2);
  drawBeam6(g, 72, 52, 49, 112, 128, 49, darkOakFn, 'timber', 2, 2, 2);
  fillBox(g, 70, 50, 41, 76, 56, 52, ironFn, 'iron');
  // Upper forged-iron suspension stay rods anchoring jib tip back into turret collar
  drawBeam6(g, 52, 126, 43, 124, 140, 43, forgedFn, 'forged_metal', 1, 1, 1);
  drawBeam6(g, 52, 126, 49, 124, 140, 49, forgedFn, 'forged_metal', 1, 1, 1);
  // Forged iron sheave pulley wheel housing crowning jib tip (`x = 123..131, y = 133..144`)
  fillBox(g, 122, 134, 41, 131, 143, 51, forgedFn, 'forged_metal');
  fillCylinderZ(g, 126.5, 136, 43, 49, 4.4, ironFn, 'iron');
  fillBox(g, 125, 134, 42, 128, 137, 50, brassFn, 'brass');

  // 6. Continuous Vertical Hoist Cable & Grounded Tethered Cargo Crate (`rawPruned === 0`!)
  // Thick 2x2 hemp hoist rope connecting solidly from jib pulley down into cargo sling ring
  fillBox(g, 126, 44, 45, 127, 136, 46, ropeFn, 'thatch');
  // Forged iron double-sheave lower pulley block & cargo hook
  fillBox(g, 124, 44, 43, 129, 50, 48, forgedFn, 'forged_metal');
  fillBox(g, 125, 41, 44, 128, 44, 47, brassFn, 'brass');
  // 4 splayed 2-vox hemp rope slings hugging crate lid solidly
  drawBeam6(g, 126, 43, 45, 117, 38, 36, ropeFn, 'thatch', 1, 1, 1);
  drawBeam6(g, 126, 43, 45, 136, 38, 36, ropeFn, 'thatch', 1, 1, 1);
  drawBeam6(g, 126, 43, 45, 117, 38, 55, ropeFn, 'thatch', 1, 1, 1);
  drawBeam6(g, 126, 43, 45, 136, 38, 55, ropeFn, 'thatch', 1, 1, 1);
  // Grounded iron-banded timber cargo crate sitting 100% FLUSH on oak deck `y = 16`!
  drawCargoCrate(g, 114, 16, 34, 26, 24, 24, deckOakFn, darkOakFn, ironFn, ropeFn, 'iron');

  // 7. Dockside Cargo Goods (strictly outside pier lane `z = 84..121`!)
  // Dry pitch/grease coopered oak tub beside crane (`initialMass: 0`, ZERO static water!)
  drawDryBarrel(g, 90, 16, 30, 13, 4.8, deckOakFn, ironFn, 'iron', endgrainFn, true);
  drawDryBarrel(g, 102, 16, 24, 12, 4.4, deckOakFn, ironFn, 'iron', endgrainFn, false);
  // Smaller stacked cargo crate & plump tied burlap grain/spice sacks
  drawCargoCrate(g, 82, 16, 48, 16, 14, 16, wallTimberFn, darkOakFn, ironFn, null, 'iron');
  fillEllipsoid(g, 104, 20, 56, 4.6, 4.6, 4.2, sackFabricFn, 'fabric');
  fillCylinderY(g, 104, 56, 16, 17, 3.8, sackFabricFn, 'fabric');
  fillCylinderY(g, 104, 56, 24, 25, 2.0, ropeFn, 'thatch');
  fillEllipsoid(g, 102, 20, 68, 4.2, 4.2, 4.8, sackFabricFn, 'fabric');
  fillCylinderY(g, 102, 68, 16, 17, 3.5, sackFabricFn, 'fabric');
  fillCylinderY(g, 102, 68, 24, 25, 1.8, ropeFn, 'thatch');
  // Thick spare coiled mooring hawser beside quay post
  drawRopeCoil(g, 132, 16, 68, 4.8, ropeFn);

  // 8. Glowing Amber Dockside Crane Lamps (`emissive_rune`, strictly outside `z = 84..121`!)
  drawPostLantern(g, 137, 16, 76, 28, darkOakFn, 'timber', ironFn, 'iron', brassFn, 'brass', amberGlowFn);
  drawHangingLantern(g, 71, 86, 76, 3, ironFn, 'iron', brassFn, amberGlowFn);
  drawHangingLantern(g, 23, 86, 76, 3, ironFn, 'iron', brassFn, amberGlowFn);

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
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
  const handle = finishHarborHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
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
