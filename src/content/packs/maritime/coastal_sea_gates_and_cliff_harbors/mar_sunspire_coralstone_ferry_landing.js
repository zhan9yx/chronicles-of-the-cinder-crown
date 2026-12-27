/**
 * @file src/content/packs/maritime/coastal_sea_gates_and_cliff_harbors/mar_sunspire_coralstone_ferry_landing.js
 * Wave 16A-1 Coastal Landmark 3/4: `mar_sunspire_coralstone_ferry_landing`
 * (Sunspire Coralstone Ferry Landing)
 *
 * Sculpted at VS = 0.0625m (16 vox/m), open Sunspire embarking pavilion & quay:
 * - Grid dims: 144 x 104 x 84 (9.00m W x 6.50m H x 5.25m D, even-odd aligned for 0.00% LOD drift).
 * - Broad stepped pale-sandstone & blush coral-stone ferry quay rising cleanly from `y = 0`, trimmed
 *   with glazed turquoise/lapis geometric ceramic mosaic friezes and inlaid brass compass medallion.
 * - Open four-way Sultanate horseshoe-arch embarking pavilion (`>= 2.75m` clear X/Z archways and
 *   `>= 2.625m` clear interior headroom — well above `>= 1.60m`!) crowned by pierced crenellated
 *   parapets, stepped terracotta cornice, ribbed turquoise-glazed melon dome, and brass crescent spire.
 * - Winged scalloped turquoise-and-gold striped sailcloth arches shading the flanking quay terraces,
 *   supported on gilded cedar colonnade poles with tensioned hemp guy-ropes.
 * - Brass-capped coral-stone mooring bollards with coiled hemp hawsers, clustered glazed spice
 *   amphorae on woven rush mats, bound saffron-silk cargo bales, and glowing pierced brass lanterns
 *   (`emissive_rune`) suspended under arches and atop flanking beacon standards.
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  buildArchVoussoirsZ,
  buildLanternCage,
  buildMooringBollard,
  buildRopeCoil,
  buildSpiceAmphora,
  carveArchPassageX,
  carveArchPassageZ,
  clearBoxSafe,
  drawCatenary6,
  drawLine6,
  fillBox,
  fillCylinderY,
  fillEllipsoid,
  finishLandmarkHandle,
  makeMottledColor,
  makePlankColor,
  makeWeatheredAshlarColor,
} from './landmark_helpers.js';

export const entryId = 'mar_sunspire_coralstone_ferry_landing';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';

const DIM_X = 144;
const DIM_Y = 104;
const DIM_Z = 84;
const CX = 71.5;
const CZ = 41.5;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'silk',
  'thatch',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '日尖珊瑚石渡口栈亭',
  nameEn: 'Sunspire Coralstone Ferry Landing',
  lore: '层叠铺就的浅砂岩与淡粉珊瑚石南境渡口栈桥，松石蓝与金黄条纹扇贝帆布天幕遮蔽两侧阶梯，中央四向马蹄拱登船亭缀满琉璃陶釉饰带、香料双耳罐、铜顶系缆桩与镂空黄铜灯笼。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'coastal_ferry_landing',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'horseshoe_arch_arcade',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'amber_canyon_badlands']),
  tags: Object.freeze([
    'coastal_sea_gates_and_cliff_harbors',
    'ferry_landing',
    'coralstone',
    'pavilion',
    'sailcloth_awning',
    'spice_amphorae',
    'coastal_saltmarsh_harbor',
    'amber_canyon_badlands',
    'coastal_harbor',
    'red_mesa',
    'sunspire_sultanate',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 53,
  x1: 90, // 38 vox = 2.375m unobstructed width (>= 1.60m!)
  y0: 7,
  y1: 43, // 37 vox = 2.3125m unobstructed shoulder headroom (>= 1.60m!)
  z0: 14,
  z1: 70,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sunspire_ferry_embark',
    role: 'enter',
    portId: 'embarking_pavilion',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 2.65 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: -2.65 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_sunspire_amphora_stall',
    role: 'interact',
    portId: 'spice_amphora_lot',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.75, y: 0.45, z: 0.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.75, y: 0.45, z: 0.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.75, y: 0.45, z: 0.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_sunspire_mooring_bollard',
    role: 'interact',
    portId: 'ferry_mooring_line',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.65, y: 0.45, z: 1.9 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.65, y: 0.45, z: 2.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.65, y: 0.45, z: 1.6 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'embarking_pavilion', kind: 'control', socket: 'sock_sunspire_ferry_embark', at: Object.freeze([0, 0.45, 0]) }),
    Object.freeze({ id: 'spice_amphora_lot', kind: 'clue', socket: 'sock_sunspire_amphora_stall', at: Object.freeze([-2.75, 0.45, 0]) }),
    Object.freeze({ id: 'ferry_mooring_line', kind: 'control', socket: 'sock_sunspire_mooring_bollard', at: Object.freeze([2.65, 0.45, 2.2]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_quay_lower_apron`,
    minX: -4.2,
    maxX: 4.2,
    minZ: -2.4,
    maxZ: 2.4,
    topY: 0.125,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_sandstone',
  }),
  Object.freeze({
    id: `span_${entryId}_pavilion_floor`,
    minX: -2.2,
    maxX: 2.2,
    minZ: -1.8,
    maxZ: 1.8,
    topY: 0.4375,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_coralstone',
  }),
  Object.freeze({
    id: `span_${entryId}_west_wing_deck`,
    minX: -4.1,
    maxX: -1.9,
    minZ: -1.5,
    maxZ: 1.5,
    topY: 0.4375,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_coralstone',
  }),
  Object.freeze({
    id: `span_${entryId}_east_wing_deck`,
    minX: 1.9,
    maxX: 4.1,
    minZ: -1.5,
    maxZ: 1.5,
    topY: 0.4375,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_coralstone',
  }),
]);

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE });

  const sandstoneFn = makeWeatheredAshlarColor(0xdfd0b4, 0xa89274, 9, 5, 11, 29);
  const coralBaseFn = paint('ashlar', 0xd69f8c, { courseH: 4, blockW: 9, variance: 0.1 });
  const coralStoneFn = makeMottledColor(0xc98b78, 0xdfb1a0, 53, 2);
  const darkBaseFn = paint('ashlar', 0x9b8870, { courseH: 4, blockW: 10, variance: 0.12 });
  const terracottaFn = paint('tile', 0xb85e42, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.11 });
  const turquoiseGlazeFn = paint('glaze', 0x1d8e98, { variance: 0.1 });
  const lapisGlazeFn = paint('glaze', 0x205288, { variance: 0.1 });
  const domeGlazeFn = (x, y, z) => {
    const ang = Math.atan2(z - CZ, x - CX);
    const rib = Math.cos(ang * 12) > 0.55;
    const band = (y % 6 === 0);
    if (band) return 0xd4a438;
    return shadeColorHex(rib ? 0x167b86 : 0x22a2ad, 0.96 + (Math.sin(y * 0.4) * 0.04));
  };
  const cedarTimberFn = makePlankColor(0x7c5334, 3, 18, 'x', 37, 0.08);
  const brassFn = paint('metal', 0xd4a438, { variance: 0.1 });
  const ironFn = paint('metal', 0x3b3d42, { variance: 0.1 });
  const ropeFn = paint('thatch', 0xb39460, { variance: 0.1 });
  const sailStripeFn = (x, y, z) => {
    const stripe = Math.floor(x / 5) % 2 === 0;
    const col = stripe ? 0x208d96 : 0xe4d7bc;
    return shadeColorHex(col, 0.95 + Math.sin(z * 0.25) * 0.05);
  };
  const goldSilkFn = paint('silk', 0xd8a638, { variance: 0.08 });
  const saffronSilkFn = paint('silk', 0xc95532, { variance: 0.08 });
  const glassFn = makeMottledColor(0xc5e4eb, 0xe2f2f5, 97, 1);
  const lanternGlowFn = makeMottledColor(0xffc95c, 0xfff0aa, 127, 1);

  // 1. Stepped pale-sandstone & coral-stone ferry quay base (0..143 x 0..83 even-odd!)
  fillBox(g, 0, 0, 0, DIM_X - 1, 2, DIM_Z - 1, darkBaseFn, 'stone');
  // Broad ceremonial middle quay terrace stepped inward along front (+Z) & rear (-Z)
  fillBox(g, 2, 3, 4, 141, 4, 79, coralBaseFn, 'stone');
  fillBox(g, 4, 5, 8, 139, 6, 75, sandstoneFn, 'ashlar');
  // Glazed turquoise ceramic mosaic border frieze hugging upper quay perimeter!
  fillBox(g, 4, 6, 8, 139, 6, 10, turquoiseGlazeFn, 'glaze');
  fillBox(g, 4, 6, 73, 139, 6, 75, turquoiseGlazeFn, 'glaze');
  fillBox(g, 4, 6, 8, 6, 6, 75, lapisGlazeFn, 'glaze');
  fillBox(g, 137, 6, 8, 139, 6, 75, lapisGlazeFn, 'glaze');
  // Broad central flush embarking steps descending gently at front (+Z) & rear (-Z)
  fillBox(g, 48, 3, 76, 95, 4, 83, coralStoneFn, 'stone');
  fillBox(g, 48, 5, 72, 95, 6, 77, sandstoneFn, 'ashlar');
  fillBox(g, 48, 3, 0, 95, 4, 7, coralStoneFn, 'stone');
  fillBox(g, 48, 5, 6, 95, 6, 11, sandstoneFn, 'ashlar');
  // Flush inlaid brass compass rose medallion at center of embarking pavilion deck (y = 6)
  fillCylinderY(g, CX, CZ, 6, 6, 10.5, lapisGlazeFn, 'glaze');
  fillCylinderY(g, CX, CZ, 6, 6, 7.5, brassFn, 'brass', 6.2);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    drawLine6(g, CX, 6, CZ, CX + Math.cos(a) * 9, 6, CZ + Math.sin(a) * 9, brassFn, 'brass', 0.45);
  }
  fillCylinderY(g, CX, CZ, 6, 6, 2.2, brassFn, 'brass');
  // Timber ferry-lip bumper beams bolted along front edge (y = 1..3)
  fillBox(g, 8, 1, 82, 44, 3, 83, cedarTimberFn, 'timber');
  fillBox(g, 99, 1, 82, 135, 3, 83, cedarTimberFn, 'timber');

  // 2. Central Open Four-Way Coralstone Embarking Pavilion (x = 42..101, z = 14..69)
  const pX0 = 42;
  const pX1 = 101;
  const pZ0 = 14;
  const pZ1 = 69;
  // Four sturdy chamfered corner masonry piers with blush-coral base plinths & brass capitals
  const pierXs = [[pX0, pX0 + 8], [pX1 - 8, pX1]];
  const pierZs = [[pZ0, pZ0 + 8], [pZ1 - 8, pZ1]];
  for (const [x0, x1] of pierXs) {
    for (const [z0, z1] of pierZs) {
      fillBox(g, x0 - 1, 7, z0 - 1, x1 + 1, 14, z1 + 1, coralBaseFn, 'stone');
      fillBox(g, x0, 15, z0, x1, 56, z1, sandstoneFn, 'ashlar');
      // Inlaid turquoise glaze vertical corner bands
      fillBox(g, x0 + 2, 18, z0, x1 - 2, 52, z0, turquoiseGlazeFn, 'glaze');
      fillBox(g, x0 + 2, 18, z1, x1 - 2, 52, z1, turquoiseGlazeFn, 'glaze');
      // Brass & carved coral capital necking
      fillBox(g, x0 - 1, 51, z0 - 1, x1 + 1, 53, z1 + 1, brassFn, 'brass');
      fillBox(g, x0 - 1, 54, z0 - 1, x1 + 1, 57, z1 + 1, coralBaseFn, 'stone');
    }
  }
  // Upper entablature masonry ring enclosing horseshoe arch spandrels (y = 40..63)
  fillBox(g, pX0, 40, pZ0, pX1, 63, pZ1, sandstoneFn, 'ashlar');
  // Hollow out wide interior chamber strictly clear from y = 7..62
  clearBoxSafe(g, pX0 + 9, 7, pZ0 + 9, pX1 - 9, 62, pZ1 - 9);
  // Carve wide unobstructed four-way horseshoe arches along Z and X!
  carveArchPassageZ(g, CX, 7, 37, 21, 20, pZ0 - 2, pZ1 + 2);
  carveArchPassageX(g, CZ, 7, 37, 19, 18, pX0 - 2, pX1 + 2);
  // Smooth continuous coral-and-lapis horseshoe arch voussoirs on front (+Z) & rear (-Z)
  for (let i = 0; i <= 32; i += 1) {
    const a = (i / 32) * Math.PI;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const isKey = Math.abs(i - 16) <= 1;
    const thick = isKey ? 3.8 : 2.8;
    const colFn = isKey ? brassFn : (Math.floor(i / 2) % 2 === 0 ? coralBaseFn : lapisGlazeFn);
    const matKey = isKey ? 'brass' : (Math.floor(i / 2) % 2 === 0 ? 'stone' : 'glaze');
    for (let t = 0; t <= thick; t += 0.65) {
      const px = Math.round(CX + ux * (21.5 + t));
      const py = Math.round(37 + uy * (20.5 + t));
      fillBox(g, px - 1, py - 1, pZ0 - 1, px + 1, py + 1, pZ0 + 1, colFn, matKey);
      fillBox(g, px - 1, py - 1, pZ1 - 1, px + 1, py + 1, pZ1 + 1, colFn, matKey);
    }
  }

  // Decorative Sultanate cornice frieze, glazed mosaic band & stepped merlons (y = 63..71)
  fillBox(g, pX0 - 2, 62, pZ0 - 2, pX1 + 2, 64, pZ1 + 2, coralBaseFn, 'stone');
  fillBox(g, pX0 - 1, 65, pZ0 - 1, pX1 + 1, 66, pZ1 + 1, turquoiseGlazeFn, 'glaze');
  fillBox(g, pX0 - 2, 67, pZ0 - 2, pX1 + 2, 68, pZ1 + 2, terracottaFn, 'tile');
  // Stepped geometric battlement crestings around pavilion roofline
  for (let mx = pX0 - 2; mx <= pX1; mx += 7) {
    fillBox(g, mx, 69, pZ0 - 2, Math.min(pX1 + 2, mx + 4), 71, pZ0, sandstoneFn, 'ashlar');
    fillBox(g, mx + 1, 72, pZ0 - 2, Math.min(pX1 + 2, mx + 3), 73, pZ0, coralBaseFn, 'stone');
    fillBox(g, mx, 69, pZ1, Math.min(pX1 + 2, mx + 4), 71, pZ1 + 2, sandstoneFn, 'ashlar');
    fillBox(g, mx + 1, 72, pZ1, Math.min(pX1 + 2, mx + 3), 73, pZ1 + 2, coralBaseFn, 'stone');
  }
  for (let mz = pZ0 + 5; mz <= pZ1 - 6; mz += 7) {
    fillBox(g, pX0 - 2, 69, mz, pX0, 71, mz + 4, sandstoneFn, 'ashlar');
    fillBox(g, pX0 - 2, 72, mz + 1, pX0, 73, mz + 3, coralBaseFn, 'stone');
    fillBox(g, pX1, 69, mz, pX1 + 2, 71, mz + 4, sandstoneFn, 'ashlar');
    fillBox(g, pX1, 72, mz + 1, pX1 + 2, 73, mz + 3, coralBaseFn, 'stone');
  }

  // Stepped octagon drum & ribbed turquoise-glazed melon dome + brass crescent finial (y = 69..103 odd!)
  fillCylinderY(g, CX, CZ, 68, 72, 22, sandstoneFn, 'ashlar');
  fillCylinderY(g, CX, CZ, 72, 74, 22.8, brassFn, 'brass');
  // Hollow drum interior ceiling underside + warm arch clerestory ribs
  for (let dy = 0; dy <= 18; dy += 1) {
    const t = dy / 18;
    const rad = Math.max(1.5, 21.5 * Math.cos(t * Math.PI * 0.49) * (1 + 0.08 * Math.sin(t * Math.PI)));
    fillCylinderY(g, CX, CZ, 74 + dy, 74 + dy, rad, domeGlazeFn, 'glaze');
  }
  // Ornate brass dome spire & crescent moon crowning at y = 103 (odd maxY = 103!)
  fillCylinderY(g, CX, CZ, 92, 94, 3.2, brassFn, 'brass');
  fillBox(g, Math.floor(CX), 94, Math.floor(CZ), Math.floor(CX) + 1, 102, Math.floor(CZ) + 1, brassFn, 'brass');
  fillEllipsoid(g, CX, 97, CZ, 2.2, 2.2, 2.2, brassFn, 'brass');
  // Crescent finial facing Z
  fillBox(g, Math.floor(CX) - 2, 100, Math.floor(CZ), Math.floor(CX) + 3, 101, Math.floor(CZ) + 1, brassFn, 'brass');
  fillBox(g, Math.floor(CX) - 3, 101, Math.floor(CZ), Math.floor(CX) - 2, 103, Math.floor(CZ) + 1, brassFn, 'brass');
  fillBox(g, Math.floor(CX) + 3, 101, Math.floor(CZ), Math.floor(CX) + 4, 103, Math.floor(CZ) + 1, brassFn, 'brass');

  // Four corner pavilion mini-turret pinnacles crowning pier corners
  for (const [x0, x1] of pierXs) {
    for (const [z0, z1] of pierZs) {
      const pcx = (x0 + x1) * 0.5;
      const pcz = (z0 + z1) * 0.5;
      fillCylinderY(g, pcx, pcz, 68, 74, 3.8, coralBaseFn, 'stone');
      fillCylinderY(g, pcx, pcz, 74, 78, 3.2, turquoiseGlazeFn, 'glaze');
      fillBox(g, Math.round(pcx), 78, Math.round(pcz), Math.round(pcx) + 1, 82, Math.round(pcz) + 1, brassFn, 'brass');
    }
  }

  // 3. Flanking Scalloped Turquoise-and-Gold Striped Sailcloth Arch Canopies (West & East Wings!)
  for (const wing of [
    { xIn: 42, xOut: 8, side: -1 },
    { xIn: 101, xOut: 135, side: 1 },
  ]) {
    const xLo = Math.min(wing.xIn, wing.xOut);
    const xHi = Math.max(wing.xIn, wing.xOut);
    // Outer gilded cedar colonnade poles standing at wing edges
    for (const pz of [16, 41, 66]) {
      fillBox(g, wing.xOut - 1, 7, pz - 1, wing.xOut + 1, 10, pz + 1, coralBaseFn, 'stone');
      fillBox(g, wing.xOut - 1, 10, pz - 1, wing.xOut + 1, 36, pz + 1, cedarTimberFn, 'timber');
      fillBox(g, wing.xOut - 2, 34, pz - 2, wing.xOut + 2, 36, pz + 2, brassFn, 'brass');
      fillBox(g, wing.xOut - 1, 37, pz - 1, wing.xOut + 1, 41, pz + 1, brassFn, 'brass');
      // Tensioned hemp guy-ropes anchoring pole tops down to quay corners
      if (pz !== 41) {
        drawLine6(g, wing.xOut, 36, pz, wing.xOut + wing.side * 4, 5, pz + (pz < 40 ? -6 : 6), ropeFn, 'thatch', 0.9);
      }
    }
    // Cross-beams uniting outer poles
    fillBox(g, wing.xOut, 35, 16, wing.xOut + 1, 36, 66, cedarTimberFn, 'timber');

    // Vaulted scalloped turquoise-and-gold striped sailcloth awning arching from pavilion wall to outer poles!
    for (let z = 14; z <= 68; z += 1) {
      const scallopWave = Math.sin(((z - 14) / 27) * Math.PI * 2);
      const valanceDip = (z === 14 || z === 15 || z === 67 || z === 68) ? 3 : 0;
      for (let x = xLo; x <= xHi; x += 1) {
        const u = Math.abs(x - wing.xIn) / Math.max(1, Math.abs(wing.xOut - wing.xIn));
        const archLift = Math.sin(u * Math.PI) * 9.5;
        const slopeDrop = u * 9.5;
        const sy = Math.round(45 - slopeDrop + archLift + scallopWave * 1.15);
        // 2-voxel thick connected awning shell so LOD1 stays zero-hole solid!
        fillBox(g, x, sy - 1, z, x, sy, z, sailStripeFn, 'fabric');
        if (valanceDip > 0 || x === xLo || x === xHi) {
          fillBox(g, x, sy - 4 - Math.round(Math.abs(scallopWave) * 2.2), z, x, sy - 1, z,
            (Math.floor(x / 3) % 2 === 0 ? goldSilkFn : saffronSilkFn), 'silk');
        }
      }
    }
    // Terracotta-tiled low curb bench along rear wing edge
    fillBox(g, xLo + 4, 7, 14, xHi - 4, 11, 20, coralBaseFn, 'stone');
    fillBox(g, xLo + 5, 12, 15, xHi - 5, 12, 19, saffronSilkFn, 'silk');
  }

  // 4. Mooring Bollards, Glazed Spice Amphorae & Silk Cargo (outside central passage!)
  for (const [bx, bz] of [[18, 74], [36, 74], [107, 74], [125, 74], [18, 9], [125, 9]]) {
    buildMooringBollard(g, bx, 5, bz, 8, 2.2, coralStoneFn, 'stone', brassFn, 'brass', ropeFn);
  }
  // West wing spice amphorae cluster on woven rush mat (`thatch`)
  fillBox(g, 14, 7, 30, 38, 7, 54, ropeFn, 'thatch');
  buildSpiceAmphora(g, 20, 8, 36, terracottaFn, goldSilkFn, 'glaze');
  buildSpiceAmphora(g, 27, 8, 34, turquoiseGlazeFn, brassFn, 'glaze');
  buildSpiceAmphora(g, 33, 8, 38, lapisGlazeFn, brassFn, 'glaze');
  buildSpiceAmphora(g, 24, 8, 45, terracottaFn, turquoiseGlazeFn, 'glaze');
  buildRopeCoil(g, 19, 8, 51, 3.0, ropeFn);

  // East wing bound saffron & turquoise silk trade cargo bales + grounded woven rush mat!
  fillBox(g, 105, 7, 30, 129, 7, 58, ropeFn, 'thatch');
  fillBox(g, 108, 8, 32, 120, 15, 42, saffronSilkFn, 'silk');
  fillBox(g, 108, 11, 32, 120, 12, 42, ropeFn, 'thatch');
  fillBox(g, 112, 16, 34, 121, 21, 41, goldSilkFn, 'silk');
  buildSpiceAmphora(g, 124, 8, 48, turquoiseGlazeFn, brassFn, 'glaze');
  buildSpiceAmphora(g, 116, 8, 52, terracottaFn, brassFn, 'glaze');
  buildRopeCoil(g, 108, 8, 54, 2.8, ropeFn);

  // 5. Glowing Pierced Brass Lanterns (4 under arch soffits + 2 front quay beacon standards!)
  // Two suspended center-edge arch lanterns hanging strictly above y = 49 (passageCheck.y1 = 48!)
  for (const lz of [22, 61]) {
    drawLine6(g, CX, 60, lz, CX, 56, lz, ironFn, 'iron', 0.9);
    buildLanternCage(g, Math.round(CX), 49, lz, {
      coreH: 4,
      radius: 2,
      brassFn,
      ironFn: brassFn,
      frameMat: 'brass',
      glassFn,
      glowFn: lanternGlowFn,
    });
  }
  // Two tall pierced-brass beacon standards flanking the front quay embarkation steps
  for (const sx of [46, 97]) {
    fillBox(g, sx - 2, 7, 74, sx + 2, 11, 78, coralBaseFn, 'stone');
    fillBox(g, sx - 1, 12, 75, sx + 1, 33, 77, brassFn, 'brass');
    fillBox(g, sx - 2, 22, 74, sx + 2, 23, 78, lapisGlazeFn, 'glaze');
    buildLanternCage(g, sx, 34, 76, {
      coreH: 5,
      radius: 3,
      brassFn,
      ironFn,
      glassFn,
      glowFn: lanternGlowFn,
    });
  }
  // Twin hanging wing lanterns securely chained straight up into the curved sailcloth canopy (y = 45!)
  for (const lx of [19, 124]) {
    drawLine6(g, lx, 47, 60, lx, 33, 60, ironFn, 'iron', 0.95);
    buildLanternCage(g, lx, 26, 60, {
      coreH: 4,
      radius: 2,
      brassFn,
      ironFn: brassFn,
      frameMat: 'brass',
      glassFn,
      glowFn: lanternGlowFn,
    });
  }

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
