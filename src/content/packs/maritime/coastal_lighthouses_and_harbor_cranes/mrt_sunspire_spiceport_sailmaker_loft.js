/**
 * @file src/content/packs/maritime/coastal_lighthouses_and_harbor_cranes/mrt_sunspire_spiceport_sailmaker_loft.js
 * Wave 18A-2 Harbor Landmark 3/4: `mrt_sunspire_spiceport_sailmaker_loft`
 * (Sunspire Spiceport Sailmaker Loft)
 *
 * Sculpted at VS = 0.05m (20 vox/m), sunlit ochre-stone & turquoise-trim spice-port sail workshop:
 * - Grid dims: 152 x 144 x 128, occupied X = 4..147 (7.20m), Y = 0..139 (7.00m), Z = 4..123 (6.00m).
 * - Wide ablaq-striped arched breezeway spanning full depth (`x = 56..95` = 2.00m wide, `y = 8..47` = 2.00m tall).
 * - West ground arcade housing cedar racks stacked with bold rolled striped lateen canvas sails (`fabric`/`silk`).
 * - East ground arcade holding coiled hemp rigging barrels (`initialMass: 0`, ZERO static water) & cutting bench.
 * - Upper loft balcony with mashrabiya latticework, striped lateen awning canopies, crenellated merlon parapet.
 * - Octagonal badgir wind-catcher cupola with turquoise-glazed ribbed dome & brass crescent finial.
 * - Glowing brass crescent harbor lamps flanking both arch portals and high under the vault (`emissive_rune`).
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearBoxSafe,
  drawBeam6,
  drawDryBarrel,
  drawRopeCoil,
  fillBox,
  fillCylinderY,
  fillCylinderZ,
  fillEllipsoid,
  fillOctagonY,
  finishHarborHandle,
  hash3,
  lerpColorHex,
  makeMottledColor,
  makeWeatheredPlankColor,
  pinFootprintBounds,
} from './harbor_helpers.js';

export const entryId = 'mrt_sunspire_spiceport_sailmaker_loft';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'sunspire_sultanate';
export const RARITY_TIER = 2;
export const PORT_ROLE = 'spiceport_sailmaker_loft';

const DIM_X = 152;
const DIM_Y = 144;
const DIM_Z = 128;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'glaze',
  'thatch',
  'fabric',
  'silk',
  'brass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '日冕香料港帆匠工坊阁楼',
  nameEn: 'Sunspire Spiceport Sailmaker Loft',
  lore: '沐浴海风的赭石与松石釉彩香料港帆匠阁楼，前后贯通的条纹拱门风廊两侧陈列着成卷的彩色条纹三角帆与盘满麻索的香柏木桶，黄铜新月海港灯在露台与穹顶下倾洒暖金辉光。',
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
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'mashrabiya_horseshoe_arch',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_lighthouses_and_harbor_cranes',
    'sailmaker_loft',
    'spiceport',
    'lateen_sails',
    'coastal_saltmarsh_harbor',
    'eastmere_lowlands',
    'sunspire_sultanate',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 56,
  x1: 95, // 40 vox = 2.00m unobstructed arched breezeway (>= 1.60m!)
  y0: 8,
  y1: 47, // 40 vox = 2.00m unobstructed headroom
  z0: 4,
  z1: 123,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'barrel_sailmaker_dye_vat',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.25, y: 0.75, z: -0.3 }),
    rimY: 1.05,
    capacityLiters: 95,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sailmaker_sail_rack',
    role: 'interact',
    portId: 'sail_rack',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.65, y: 0.4, z: 1.65 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.65, y: 0.4, z: 0.45 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.65, y: 0.4, z: 1.85 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_sailmaker_rigging_bench',
    role: 'interact',
    portId: 'rigging_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.4, z: 1.65 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.4, z: 0.45 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.4, z: 1.85 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'sail_rack', kind: 'control', socket: 'sock_sailmaker_sail_rack', at: Object.freeze([-1.65, 0.4, 0.45]) }),
    Object.freeze({ id: 'rigging_bench', kind: 'control', socket: 'sock_sailmaker_rigging_bench', at: Object.freeze([1.85, 0.4, 0.45]) }),
  ]),
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_courtyard_terrace`,
    minX: -3.4,
    maxX: 3.4,
    minZ: -2.8,
    maxZ: 2.8,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_arched_breezeway`,
    minX: -1.0,
    maxX: 1.0,
    minZ: -2.95,
    maxZ: 2.95,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_upper_loft_floor`,
    minX: -3.0,
    maxX: 3.0,
    minZ: -2.1,
    maxZ: 2.1,
    topY: 2.85,
    bottomY: 2.7,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
]);

function drawBrassCrescentLamp(g, lx, by, lz, wallZ, outDir, brassFn, glowFn) {
  // Horizontal projecting brass wall bracket rooted straight into solid wallZ
  const z0 = Math.min(wallZ, lz);
  const z1 = Math.max(wallZ, lz);
  fillBox(g, lx - 1, by + 11, z0, lx + 1, by + 13, z1, brassFn, 'brass');
  drawBeam6(g, lx, by + 4, wallZ, lx, by + 11, lz - outDir * 2, brassFn, 'brass', 1, 1, 1);
  // Hanging stem
  fillBox(g, lx - 1, by + 8, lz - 1, lx + 1, by + 11, lz + 1, brassFn, 'brass');
  // Ornate brass saucer base & domed top cap
  fillBox(g, lx - 3, by + 7, lz - 3, lx + 3, by + 8, lz + 3, brassFn, 'brass');
  fillBox(g, lx - 3, by - 1, lz - 3, lx + 3, by, lz + 3, brassFn, 'brass');
  // Corner thin brass cage ribs
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, lx + ox, by + 1, lz + oz, lx + ox, by + 6, lz + oz, brassFn, 'brass');
  }
  // 4x6x4 even-aligned honey-gold luminous core (guaranteed LOD1 survival!)
  const gx = (lx & 1) === 0 ? lx - 1 : lx;
  const gz = (lz & 1) === 0 ? lz - 1 : lz;
  fillBox(g, gx - 1, by + 1, gz - 1, gx + 2, by + 6, gz + 2, glowFn, 'emissive_rune');
  // Sculpted brass crescent crown atop lamp hood
  fillBox(g, lx - 3, by + 13, lz, lx + 3, by + 14, lz + 1, brassFn, 'brass');
  fillBox(g, lx - 4, by + 14, lz, lx - 2, by + 17, lz + 1, brassFn, 'brass');
  fillBox(g, lx + 2, by + 14, lz, lx + 4, by + 17, lz + 1, brassFn, 'brass');
}

function drawStripedLateenRollZ(g, cx, cy, z0, z1, radius, stripeA, stripeB, twineFn) {
  const ir = Math.ceil(radius + 0.5);
  const r2 = radius * radius + 0.35;
  for (let z = z0; z <= z1; z += 1) {
    const isTwine = z === z0 + 4 || z === z1 - 4 || z === Math.round((z0 + z1) * 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dy * dy > r2) continue;
        const stripe = Math.floor((dx + dy + z * 0.35 + 64) / 3) & 1;
        const isSpiralEnd = (z === z0 || z === z1) && (Math.hypot(dx, dy) < radius * 0.55);
        const col = isTwine ? twineFn : (isSpiralEnd ? stripeB : (stripe ? stripeA : stripeB));
        const mat = isTwine ? 'thatch' : 'fabric';
        g.set(Math.round(cx + dx), Math.round(cy + dy), z, typeof col === 'function' ? col(cx + dx, cy + dy, z) : col, mat);
      }
    }
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATERIAL_KEYS,
  });

  // Sunlit ochre-limestone, warm sandstone plaster, turquoise glazed ceramic, cedar, saffron/indigo striped canvas & brass
  const footingStoneFn = paint('ashlar', 0xb69569, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 });
  const ochreAshlarFn = paint('ashlar', 0xdcb478, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.07 });
  const ivoryAshlarFn = paint('ashlar', 0xf0e0be, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.06 });
  const plasterWarmFn = paint('plaster', 0xebd0a2, { plane: 'xy', variance: 0.05 });
  const cedarFn = makeWeatheredPlankColor(0x885634, 3, 20, 'x', 4621, 0.08);
  const darkCedarFn = paint('timber', 0x563420, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xd1a36e, { variance: 0.08 });
  const terracottaTileFn = paint('tile', 0xc26a45, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const turquoiseGlazeFn = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 4637);
    const wave = Math.sin(x * 0.4 + z * 0.4 + y * 0.35) * 0.5 + 0.5;
    return lerpColorHex(0x168087, 0x45c8be, wave * 0.55 + h * 0.45);
  };
  const ropeFn = makeMottledColor(0x9a7d52, 0xc9ab76, 4651, 1);
  const canvasIvoryFn = paint('silk', 0xf0e6ce, { variance: 0.06 });
  const canvasIndigoFn = paint('silk', 0x24406e, { variance: 0.08 });
  const canvasSaffronFn = paint('silk', 0xdba02c, { variance: 0.08 });
  const canvasCrimsonFn = paint('silk', 0xb64234, { variance: 0.08 });
  const awningTurqFn = paint('silk', 0x269294, { variance: 0.08 });
  const brassFn = paint('metal', 0xd8a83e, { variance: 0.1 });
  const honeyGlowFn = (x, y, z) => {
    const p = Math.sin(x * 0.38 + y * 0.32 + z * 0.38) * 0.5 + 0.5;
    return p > 0.65 ? 0xfff4c6 : p > 0.28 ? 0xf7be4f : 0xde8724;
  };

  // 1. Sun-Baked Ochre Terrace Plinth & Turquoise Ceramic Rim (`y = 0..7`, topY = 0.40m)
  fillBox(g, 4, 0, 4, 147, 5, 123, footingStoneFn, 'stone');
  pinFootprintBounds(g, 4, 147, 4, 123, 75, 63, footingStoneFn, 'stone');
  // Dressed terrace paving & recessed breezeway limestone runner
  fillBox(g, 6, 4, 6, 145, 7, 121, ivoryAshlarFn, 'ashlar');
  fillBox(g, 56, 6, 4, 95, 7, 123, footingStoneFn, 'ashlar');
  // Turquoise-glazed ceramic apron frieze accent along terrace edge
  fillBox(g, 4, 6, 4, 147, 7, 6, turquoiseGlazeFn, 'glaze');
  fillBox(g, 4, 6, 121, 147, 7, 123, turquoiseGlazeFn, 'glaze');
  fillBox(g, 4, 6, 4, 6, 7, 123, turquoiseGlazeFn, 'glaze');
  fillBox(g, 145, 6, 4, 147, 7, 123, turquoiseGlazeFn, 'glaze');
  fillBox(g, 56, 6, 4, 95, 7, 123, footingStoneFn, 'ashlar');

  // 2. Ground-Storey Arcaded Sandstone Shell & Wide Ablaq Arched Breezeway (`y = 8..55`)
  const bx0 = 12;
  const bx1 = 139;
  const bz0 = 18;
  const bz1 = 109;
  fillBox(g, bx0, 8, bz0, bx1, 55, bz1, ochreAshlarFn, 'ashlar');
  // Hollow out central breezeway (`x = 56..95` = 2.00m wide, `y = 8..47` = 2.00m tall!)
  // plus open ground-floor workshop wings on West (`18..49`) & East (`102..133`)
  clearBoxSafe(g, 56, 8, 4, 95, 47, 123);
  clearBoxSafe(g, 18, 8, bz0 + 6, 50, 48, bz1 + 2);
  clearBoxSafe(g, 101, 8, bz0 + 6, 133, 48, bz1 + 2);
  // Wide outer arched wing sightline bays facing West & East so breeze flows through!
  clearBoxSafe(g, bx0 - 2, 14, 34, bx0 + 8, 46, 92);
  clearBoxSafe(g, bx1 - 8, 14, 34, bx1 + 2, 46, 92);
  // Sculpted horseshoe/ablak alternating ochre & ivory voussoirs around South & North central arches
  for (const az of [bz0, bz1 - 3]) {
    for (let x = 50; x <= 101; x += 6) {
      const isAlt = (Math.floor((x - 50) / 6) & 1) === 0;
      fillBox(g, x, 48, az - 1, x + 5, 53, az + 4, isAlt ? ivoryAshlarFn : ochreAshlarFn, 'ashlar');
    }
    // Turquoise ceramic spandrel inlay band above arch lintel
    fillBox(g, bx0, 52, az === bz0 ? bz0 - 1 : bz1, bx1, 55, az === bz0 ? bz0 : bz1 + 1, turquoiseGlazeFn, 'glaze');
    // Heavy flanking masonry corner piers with alternating ivory quoins
    for (const px of [bx0, 50, 96, bx1 - 5]) {
      for (let y = 8; y <= 52; y += 8) {
        const alt = (Math.floor(y / 8) & 1) === 0;
        fillBox(g, px, y, az - 1, px + 5, y + 6, az + 4, alt ? ivoryAshlarFn : ochreAshlarFn, 'ashlar');
      }
    }
    // Wing arcade timber lintel headers
    fillBox(g, 16, 47, az, 52, 51, az + 3, darkCedarFn, 'timber');
    fillBox(g, 99, 47, az, 135, 51, az + 3, darkCedarFn, 'timber');
  }
  // Curved diagonal masonry arch haunches framing outer breezeway corners strictly above y = 48!
  for (const az of [bz0, bz1 - 2]) {
    drawBeam6(g, 52, 48, az, 62, 52, az, ivoryAshlarFn, 'ashlar', 2, 1, 2);
    drawBeam6(g, 98, 48, az, 89, 52, az, ivoryAshlarFn, 'ashlar', 2, 1, 2);
  }
  // Terracotta tiled vaulted ceiling coffers inside breezeway above headroom (`y = 48..55`)
  fillBox(g, 54, 48, bz0, 97, 50, bz1, terracottaTileFn, 'tile');
  for (let rz = bz0 + 6; rz <= bz1 - 6; rz += 14) {
    fillBox(g, 54, 48, rz, 97, 49, rz + 3, darkCedarFn, 'timber');
  }

  // 3. West Arcade: Cedar Sail-Storage Rack & Stacked Rolled Striped Lateen Canvas Sails (`x = 18..48`)
  // Heavy twin vertical cedar A-rack frames grounded flush on terrace `y = 8`
  for (const rx of [22, 45]) {
    fillBox(g, rx, 8, 32, rx + 2, 44, 35, darkCedarFn, 'timber');
    fillBox(g, rx, 8, 86, rx + 2, 44, 89, darkCedarFn, 'timber');
    fillBox(g, rx, 16, 32, rx + 2, 18, 89, cedarFn, 'timber');
    fillBox(g, rx, 30, 32, rx + 2, 32, 89, cedarFn, 'timber');
    fillBox(g, rx, 42, 32, rx + 2, 44, 89, cedarFn, 'timber');
  }
  // Full-width cedar transverse support bars carrying BOTH sail columns solidly (`rawPruned === 0`)
  for (const sz of [32, 59, 86]) {
    fillBox(g, 22, 16, sz, 47, 19, sz + 3, darkCedarFn, 'timber');
    fillBox(g, 22, 30, sz, 47, 33, sz + 3, darkCedarFn, 'timber');
    fillBox(g, 22, 42, sz, 47, 44, sz + 3, darkCedarFn, 'timber');
  }
  // Two tiers of bold rolled striped lateen canvas sails (`z = 28..98` protruding toward front viewer!)
  drawStripedLateenRollZ(g, 28, 23, 28, 96, 4.4, canvasIndigoFn, canvasIvoryFn, ropeFn);
  drawStripedLateenRollZ(g, 39, 23, 28, 98, 4.4, canvasCrimsonFn, canvasIvoryFn, ropeFn);
  drawStripedLateenRollZ(g, 28, 37, 28, 94, 4.2, canvasSaffronFn, canvasIvoryFn, ropeFn);
  drawStripedLateenRollZ(g, 39, 37, 28, 92, 4.2, awningTurqFn, canvasIvoryFn, ropeFn);
  // Extra vertical standing sail bolt leaning securely beside outer West archway
  fillCylinderY(g, 24, 102, 8, 36, 3.8, canvasSaffronFn, 'fabric');
  fillCylinderY(g, 24, 102, 15, 16, 4.1, ropeFn, 'thatch');
  fillCylinderY(g, 24, 102, 28, 29, 4.1, ropeFn, 'thatch');

  // 4. East Arcade: Coiled Hemp Rigging Barrels & Cedar Sail-Cutting Bench (`x = 102..133`)
  // Three open-top dry brass-hooped cedar rigging barrels (`ZERO static water!`)
  drawDryBarrel(g, 120, 8, 58, 13, 5.2, cedarFn, brassFn, 'brass', endgrainFn, true);
  drawRopeCoil(g, 120, 17, 58, 3.8, ropeFn);
  drawDryBarrel(g, 114, 8, 76, 12, 4.8, cedarFn, brassFn, 'brass', endgrainFn, true);
  drawRopeCoil(g, 114, 16, 76, 3.4, ropeFn);
  drawDryBarrel(g, 126, 8, 96, 12, 4.6, cedarFn, brassFn, 'brass', endgrainFn, false);
  // Tall coiled hemp rope stack on deck
  drawRopeCoil(g, 110, 8, 96, 4.8, ropeFn);
  // Long cedar sail-cutting workbench bearing an unrolled striped saffron canvas bolt
  fillBox(g, 106, 8, 28, 109, 22, 31, darkCedarFn, 'timber');
  fillBox(g, 126, 8, 28, 129, 22, 31, darkCedarFn, 'timber');
  fillBox(g, 106, 8, 44, 109, 22, 47, darkCedarFn, 'timber');
  fillBox(g, 126, 8, 44, 129, 22, 47, darkCedarFn, 'timber');
  fillBox(g, 104, 22, 26, 131, 24, 49, cedarFn, 'timber');
  fillBox(g, 108, 25, 29, 127, 26, 46, canvasIvoryFn, 'fabric');
  fillBox(g, 113, 25, 29, 119, 26, 46, awningTurqFn, 'silk');

  // 5. Projecting Cedar Corbels & Ground-Floor Striped Lateen Canvas Awnings
  for (let x = bx0 + 2; x <= bx1 - 2; x += 8) {
    fillBox(g, x, 54, bz1, x + 2, 56, bz1 + 5, endgrainFn, 'endgrain');
    fillBox(g, x, 54, bz0 - 5, x + 2, 56, bz0, endgrainFn, 'endgrain');
  }
  // Dramatic sloped striped sun-sail awnings flanking South breezeway (`x = 14..50` and `101..137`)
  const drawStripedAwning = (ax0, ax1, zWall, dirZ) => {
    for (let dz = 0; dz <= 11; dz += 1) {
      const ay = Math.round(51 - dz * 0.48);
      const az = zWall + dirZ * dz;
      for (let x = ax0; x <= ax1; x += 1) {
        const stripe = Math.floor((x - ax0) / 5) & 1;
        g.set(x, ay, az, (stripe ? canvasSaffronFn : canvasIvoryFn)(x, ay, az), 'silk');
        g.set(x, ay + 1, az, (stripe ? canvasSaffronFn : canvasIvoryFn)(x, ay + 1, az), 'silk');
      }
    }
    // Cedar outrigger poles anchoring awning corners solidly into wing piers
    fillBox(g, ax0 + 1, 45, zWall, ax0 + 2, 51, zWall + dirZ * 11, darkCedarFn, 'timber');
    fillBox(g, ax1 - 2, 45, zWall, ax1 - 1, 51, zWall + dirZ * 11, darkCedarFn, 'timber');
    // Outer brass trim bar pinning awning edge
    fillBox(g, ax0, 46, zWall + dirZ * 11, ax1, 47, zWall + dirZ * 12, brassFn, 'brass');
  };
  drawStripedAwning(14, 49, bz1, 1);
  drawStripedAwning(102, 137, bz1, 1);

  // 6. Upper Sailmaker Loft Storey (`y = 56..101`) with Mashrabiya Lattice Balconies
  fillBox(g, bx0, 56, bz0, bx1, 57, bz1, cedarFn, 'timber');
  fillBox(g, bx0 + 4, 58, bz0 + 4, bx1 - 4, 98, bz1 - 4, plasterWarmFn, 'plaster');
  clearBoxSafe(g, bx0 + 9, 58, bz0 + 9, bx1 - 9, 95, bz1 - 9);
  // Corner ochre ashlar pilaster framing
  for (const px of [bx0 + 3, bx1 - 7]) {
    for (const pz of [bz0 + 3, bz1 - 7]) {
      fillBox(g, px, 58, pz, px + 4, 100, pz + 4, ochreAshlarFn, 'ashlar');
    }
  }
  // Open upper loft window bays filled with even-aligned warm cedar mashrabiya latticework (survives LOD1 symmetrically!)
  const drawMashrabiyaWindowZ = (wx0, wx1, wz, outDir) => {
    const zGlow0 = Math.min(wz - outDir * 2, wz - outDir);
    const zGlow1 = Math.max(wz - outDir * 2, wz - outDir);
    const zLat0 = Math.min(wz, wz + outDir);
    const zLat1 = Math.max(wz, wz + outDir);
    clearBoxSafe(g, wx0, 64, wz - 3, wx1, 87, wz + 3);
    fillBox(g, wx0, 64, zGlow0, wx1, 87, zGlow1, honeyGlowFn, 'emissive_rune');
    // Outer frame + even-aligned 2-vox cedar lattice leaving crisp 4-vox glowing apertures at LOD0 & LOD1
    fillBox(g, wx0 - 1, 64, zLat0, wx0 + 1, 87, zLat1, darkCedarFn, 'timber');
    fillBox(g, wx1 - 1, 64, zLat0, wx1 + 1, 87, zLat1, darkCedarFn, 'timber');
    for (let x = wx0 + 6; x <= wx1 - 4; x += 6) {
      fillBox(g, x, 64, zLat0, x + 1, 87, zLat1, darkCedarFn, 'timber');
    }
    for (let y = 64; y <= 86; y += 6) {
      fillBox(g, wx0, y, zLat0, wx1, y + 1, zLat1, darkCedarFn, 'timber');
    }
    fillBox(g, wx0, 86, zLat0, wx1, 87, zLat1, darkCedarFn, 'timber');
    // Turquoise ceramic pointed arch hood & projecting sill (anchored inward into solid wall for both +/- outDir)
    fillBox(g, wx0 - 2, 62, wz - outDir * 2, wx1 + 2, 63, wz + outDir * 3, ivoryAshlarFn, 'ashlar');
    fillBox(g, wx0 - 1, 88, wz - outDir * 2, wx1 + 1, 91, wz + outDir * 2, turquoiseGlazeFn, 'glaze');
  };
  const drawMashrabiyaWindowX = (wz0, wz1, wx, outDir) => {
    const xGlow0 = Math.min(wx - outDir * 2, wx - outDir);
    const xGlow1 = Math.max(wx - outDir * 2, wx - outDir);
    const xLat0 = Math.min(wx, wx + outDir);
    const xLat1 = Math.max(wx, wx + outDir);
    clearBoxSafe(g, wx - 3, 64, wz0, wx + 3, 87, wz1);
    fillBox(g, xGlow0, 64, wz0, xGlow1, 87, wz1, honeyGlowFn, 'emissive_rune');
    fillBox(g, xLat0, 64, wz0 - 1, xLat1, 87, wz0 + 1, darkCedarFn, 'timber');
    fillBox(g, xLat0, 64, wz1 - 1, xLat1, 87, wz1 + 1, darkCedarFn, 'timber');
    for (let z = wz0 + 6; z <= wz1 - 4; z += 6) {
      fillBox(g, xLat0, 64, z, xLat1, 87, z + 1, darkCedarFn, 'timber');
    }
    for (let y = 64; y <= 86; y += 6) {
      fillBox(g, xLat0, y, wz0, xLat1, y + 1, wz1, darkCedarFn, 'timber');
    }
    fillBox(g, xLat0, 86, wz0, xLat1, 87, wz1, darkCedarFn, 'timber');
    fillBox(g, wx - outDir * 2, 62, wz0 - 2, wx + outDir * 3, 63, wz1 + 2, ivoryAshlarFn, 'ashlar');
    fillBox(g, wx - outDir * 2, 88, wz0 - 1, wx + outDir * 2, 91, wz1 + 1, turquoiseGlazeFn, 'glaze');
  };
  // Even-aligned apertures so LOD1 (2x2x2) keeps all three front & rear windows glowing symmetrically
  drawMashrabiyaWindowZ(28, 47, bz1 - 4, 1);
  drawMashrabiyaWindowZ(64, 87, bz1 - 4, 1);
  drawMashrabiyaWindowZ(104, 123, bz1 - 4, 1);
  drawMashrabiyaWindowZ(28, 47, bz0 + 4, -1);
  drawMashrabiyaWindowZ(64, 87, bz0 + 4, -1);
  drawMashrabiyaWindowZ(104, 123, bz0 + 4, -1);
  // Matching East & West upper loft mashrabiya windows eliminating blank side walls
  drawMashrabiyaWindowX(42, 61, bx1 - 4, 1);
  drawMashrabiyaWindowX(66, 85, bx1 - 4, 1);
  drawMashrabiyaWindowX(42, 61, bx0 + 4, -1);
  drawMashrabiyaWindowX(66, 85, bx0 + 4, -1);
  // Shaded cantilevered timber upper balcony balustrade wrapping South front (`z = 109..114`)
  fillBox(g, 20, 56, bz1, 131, 58, bz1 + 5, cedarFn, 'timber');
  fillBox(g, 20, 67, bz1 + 4, 131, 69, bz1 + 6, darkCedarFn, 'timber');
  for (let x = 22; x <= 129; x += 7) {
    fillBox(g, x, 58, bz1 + 4, x + 1, 67, bz1 + 5, darkCedarFn, 'timber');
  }
  // Draped hanging striped sail cloth banner on balcony front center
  fillBox(g, 66, 56, bz1 + 6, 85, 68, bz1 + 7, awningTurqFn, 'silk');
  fillBox(g, 72, 56, bz1 + 6, 79, 68, bz1 + 7, canvasSaffronFn, 'silk');

  // 7. Flat Terraced Roof, Turquoise Parapet Cornice & Crenellated Sunspire Merlons (`y = 97..111`)
  fillBox(g, bx0 + 2, 97, bz0 + 2, bx1 - 2, 100, bz1 - 2, terracottaTileFn, 'tile');
  // Turquoise glazed roof cornice band
  fillBox(g, bx0 + 1, 98, bz0 + 1, bx1 - 1, 101, bz0 + 3, turquoiseGlazeFn, 'glaze');
  fillBox(g, bx0 + 1, 98, bz1 - 3, bx1 - 1, 101, bz1 - 1, turquoiseGlazeFn, 'glaze');
  fillBox(g, bx0 + 1, 98, bz0 + 1, bx0 + 3, 101, bz1 - 1, turquoiseGlazeFn, 'glaze');
  fillBox(g, bx1 - 3, 98, bz0 + 1, bx1 - 1, 101, bz1 - 1, turquoiseGlazeFn, 'glaze');
  // Stepped Sultanate crenellated merlons around all 4 parapet sides
  for (let x = bx0 + 2; x <= bx1 - 6; x += 12) {
    for (const pz of [bz0 + 2, bz1 - 4]) {
      fillBox(g, x, 102, pz, x + 6, 106, pz + 2, ivoryAshlarFn, 'ashlar');
      fillBox(g, x + 1, 107, pz, x + 5, 110, pz + 2, ivoryAshlarFn, 'ashlar');
      fillBox(g, x + 2, 110, pz, x + 4, 111, pz + 2, brassFn, 'brass');
    }
  }
  for (let z = bz0 + 12; z <= bz1 - 16; z += 12) {
    for (const px of [bx0 + 2, bx1 - 4]) {
      fillBox(g, px, 102, z, px + 2, 106, z + 6, ivoryAshlarFn, 'ashlar');
      fillBox(g, px, 107, z + 1, px + 2, 110, z + 5, ivoryAshlarFn, 'ashlar');
      fillBox(g, px, 110, z + 2, px + 2, 111, z + 4, brassFn, 'brass');
    }
  }

  // 8. Octagonal Badgir Cupola Dome & Brass Crescent Harbor Finial (`y = 100..139`, 7.00m!)
  const dcx = 75.5;
  const dcz = 63.5;
  fillOctagonY(g, dcx, dcz, 100, 112, 22, plasterWarmFn, 'plaster', 16);
  fillOctagonY(g, dcx, dcz, 112, 114, 24, brassFn, 'brass', 16);
  // Four arched clerestory wind-catcher glow vents
  for (const [vx, vz] of [[dcx, dcz + 19], [dcx, dcz - 19], [dcx - 19, dcz], [dcx + 19, dcz]]) {
    fillBox(g, Math.round(vx) - 4, 104, Math.round(vz) - 4, Math.round(vx) + 4, 109, Math.round(vz) + 4, honeyGlowFn, 'emissive_rune');
  }
  // Turquoise-glazed ribbed onion cupola dome
  for (let y = 114; y <= 130; y += 1) {
    const t = (y - 114) / 16;
    const r = Math.max(4, Math.round(21.5 * Math.cos(t * Math.PI * 0.46) + Math.sin(t * Math.PI) * 1.4));
    fillOctagonY(g, dcx, dcz, y, y, r, turquoiseGlazeFn, 'glaze');
    for (let i = 0; i < 8; i += 1) {
      const a = (i * 45 * Math.PI) / 180;
      const rx = Math.round(dcx + Math.cos(a) * r);
      const rz = Math.round(dcz + Math.sin(a) * r);
      fillBox(g, rx - 1, y, rz - 1, rx + 1, y, rz + 1, brassFn, 'brass');
    }
  }
  // Grounded brass spire & crescent harbor finial capped strictly at even-odd `y = 138..139`
  fillCylinderY(g, dcx, dcz, 130, 133, 3.8, brassFn, 'brass');
  fillBox(g, 74, 133, 62, 77, 139, 65, brassFn, 'brass');
  // Crescent horns framing spire apex (`y = 135..139`, 2-vox thick!)
  fillBox(g, 70, 135, 63, 81, 136, 64, brassFn, 'brass');
  fillBox(g, 69, 136, 63, 71, 139, 64, brassFn, 'brass');
  fillBox(g, 80, 136, 63, 82, 139, 64, brassFn, 'brass');

  // 9. Glowing Brass Crescent Harbor Lamps (strictly outside clear breezeway `x = 56..95, y = 8..47`!)
  drawBrassCrescentLamp(g, 48, 28, 114, bz1, 1, brassFn, honeyGlowFn);
  drawBrassCrescentLamp(g, 103, 28, 114, bz1, 1, brassFn, honeyGlowFn);
  drawBrassCrescentLamp(g, 48, 28, 13, bz0, -1, brassFn, honeyGlowFn);
  drawBrassCrescentLamp(g, 103, 28, 13, bz0, -1, brassFn, honeyGlowFn);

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
