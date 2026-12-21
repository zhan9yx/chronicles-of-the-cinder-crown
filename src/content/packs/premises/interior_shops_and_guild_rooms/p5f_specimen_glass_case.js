/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_specimen_glass_case.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c8_interior_shops_and_guild_rooms`:
 * `c8_shop_furn_specimen_glass_case` (标本玻璃柜 / Natural History Glazed Specimen Showcase).
 *
 * Pure deterministic hard-voxel museum vitrine (zero fluid, fabric, or flora channels;
 * blue morpho butterfly frame, ammonite spiral fossil, amethyst crystal cluster, ivory winged-bone
 * specimen, and coral specimen jars are all sculpted in pure solid hard micro-voxels):
 * - Grounded dark-walnut and brass-molded museum credenza base (`groundOffsetY = 0`) with twin
 *   archival drawers and brass ring pulls.
 * - Four-sided brass-mullioned tall glazed showcase (`glassPanes: 4`) housing three crimson-velvet
 *   exhibit tiers: lower ammonite fossil & glowing amethyst cluster, middle framed iridescent blue
 *   morpho butterfly & specimen preservation jars, and top rotating brass turntable.
 * - Built-in overhead museum warm spotlights (`emissive_glow`), internal crystal accents
 *   (`emissive_rune`), and crown brass exhibit nameplate plaques for luminous 360-degree night
 *   visibility.
 * - Separable pivot-centered kinetic sub-mesh (`top_specimen_turntable`, `mode: 'rotate'`,
 *   `axis: [0, 1, 0]`, `position: {x, y, z}`, zero double-offset) rotating the ivory winged-bone
 *   specimen beneath the canopy spotlights.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_specimen_glass_case';

const VS = 0.02; // 50 voxels/m (~1.40m wide x 2.04m tall x 0.76m deep)
const W = 80; // 1.60m
const H = 104; // 2.08m
const D = 48; // 0.96m

// Nominal occupied center: x in [6, 73] -> 40.0; z in [6, 41] -> 24.0
const CX = 40;
const CZ = 24;
const DECK_Y = 32;

const TURNTABLE_NODE = 'top_specimen_turntable';
const TURNTABLE_PIVOT = Object.freeze([39.5, 76, 23.5]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_specimen_case_front',
    role: 'display',
    label: '透过四面博物玻璃高柜近距离观赏蓝闪蝶、菊石化石与紫晶簇',
    approachLocal: Object.freeze({ position: staticPos(40, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(40, 62, 42) }),
    exitLocal: Object.freeze({ position: staticPos(40, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_turntable_control',
    role: 'control',
    label: '拨动顶层黄铜旋转展台盘多角度端详微缩白骨羽翼标本',
    approachLocal: Object.freeze({ position: staticPos(40, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(40, 80, 40) }),
    exitLocal: Object.freeze({ position: staticPos(40, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_specimen_drawer_storage',
    role: 'storage',
    label: '拉开底座双排博物档案抽屉存取备用标本与铭牌卡片',
    approachLocal: Object.freeze({ position: staticPos(40, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(40, 18, 42) }),
    exitLocal: Object.freeze({ position: staticPos(40, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_vitrine_spotlights',
    role: 'light',
    label: '开启柜顶内置博物暖光射灯照亮三层珍奇标本展台',
    approachLocal: Object.freeze({ position: staticPos(40, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(40, 92, 40) }),
    exitLocal: Object.freeze({ position: staticPos(40, 0, 58) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'interior_shops_and_guild_rooms',
  variantId: 'p5f_specimen_glass_case',
  functionalSlotType: 'display_shelf',
  surfaceTopY: r4(DECK_Y * VS),
  storageProfile: Object.freeze({
    slots: 4,
    kind: 'museum_specimen_archive_drawers',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: TURNTABLE_NODE,
    node: TURNTABLE_NODE,
    label: '顶层黄铜旋转展台盘与白骨羽翼标本',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.45,
    phase: 0.0,
    pivot: staticVec3(TURNTABLE_PIVOT[0], TURNTABLE_PIVOT[1], TURNTABLE_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_specimen_vitrine_display',
      kind: 'display',
      socket: 'sock_specimen_case_front',
      clearanceM: Object.freeze([1.12, 1.18, 0.56]),
      accepts: Object.freeze(['butterfly_frame', 'ammonite_fossil', 'crystal_geode', 'bone_specimen', 'relic', 'trophy', 'curio', 'apothecary_jar', 'brass', 'compass']),
      at: staticVec3(40, 62, 24),
    }),
    Object.freeze({
      id: 'port_velvet_deck_surface',
      kind: 'surface',
      socket: 'sock_specimen_case_front',
      at: staticVec3(40, DECK_Y, 24),
      clearanceM: Object.freeze([1.08, 0.4, 0.52]),
      accepts: Object.freeze(['specimen_jar', 'mineral_sample', 'ammonite_fossil', 'curio_relic', 'apothecary_jar', 'relic', 'trophy', 'brass', 'compass', 'ring', 'jar', 'bottle']),
    }),
    Object.freeze({
      id: 'port_archive_drawer_storage',
      kind: 'storage',
      socket: 'sock_specimen_drawer_storage',
      slots: 4,
      accepts: Object.freeze(['specimen_jar', 'brass_plaque', 'field_journal', 'mineral_sample']),
      at: staticVec3(40, 18, 38),
    }),
    Object.freeze({
      id: 'port_turntable_control',
      kind: 'control',
      socket: 'sock_turntable_control',
      node: TURNTABLE_NODE,
      at: staticVec3(TURNTABLE_PIVOT[0], TURNTABLE_PIVOT[1], TURNTABLE_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_vitrine_spotlight',
      kind: 'light',
      socket: 'sock_vitrine_spotlights',
      at: staticVec3(40, 92, 24),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '标本玻璃柜',
  nameEn: 'Natural History Glazed Specimen Showcase',
  category: 'furnishing',
  familyId: 'interior_shops_and_guild_rooms',
  variantId: 'p5f_specimen_glass_case',
  functionalSlotType: 'display_shelf',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  walnutDark: paint('timber', 0x2d1c13),
  walnutMid: paint('timber', 0x472d1e),
  walnutWarm: paint('timber', 0x633f2a),
  mahogany: paint('timber', 0x6e2720),
  velvetCrimson: paint('silk', 0x6e1824),
  velvetDeep: paint('silk', 0x4d1019),
  brassDark: paint('metal', 0x8a6726),
  brassMid: paint('metal', 0xc4983c),
  brassBright: paint('metal', 0xebca6e),
  morphoCyan: paint('glaze', 0x22b8f0),
  morphoBlue: paint('glaze', 0x1a68d4),
  morphoEdge: paint('silk', 0x181f2b),
  fossilOchre: paint('ashlar', 0xc7a468),
  fossilRib: paint('ashlar', 0x8c6d3e),
  basaltMatrix: paint('ashlar', 0x353942),
  amethystDark: paint('glaze', 0x6b2fa0),
  amethystBright: paint('glaze', 0xa85ee6),
  amethystGlow: paint('glaze', 0xd194ff),
  coralOrange: paint('glaze', 0xe06843),
  jarAmber: paint('glaze', 0xd69636),
  jarEmerald: paint('glaze', 0x38a672),
  glassRim: paint('glaze', 0xbde0e6),
  ivoryBone: paint('ashlar', 0xede6d5),
  ivoryShadow: paint('ashlar', 0xcfc4ad),
  lampWarm: paint('glaze', 0xffc059),
  lampCore: paint('glaze', 0xfff0b8),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < minX) {
    return { minX: 0, maxX: gx - 1, minY: 0, maxY: gy - 1, minZ: 0, maxZ: gz - 1, cx: gx / 2, cz: gz / 2 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'standard') {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), mat);
      }
    }
  }
}

function buildStaticSpecimenCase(g, isLod1) {
  // 1. Dark Walnut & Brass-Molded Museum Credenza Base (y = 0..32, x = 6..73, z = 6..41)
  // Grounded stepped walnut plinth & four corner brass foot-shoes (y = 0..4)
  fillBox(g, 6, 0, 6, 73, 3, 41, P.walnutDark, 'standard');
  for (const [fx, fz] of [
    [6, 6],
    [69, 6],
    [6, 37],
    [69, 37],
  ]) {
    fillBox(g, fx, 0, fz, fx + 4, 4, fz + 4, P.brassDark, 'metal');
    fillBox(g, fx + 1, 2, fz + 1, fx + 3, 4, fz + 3, P.brassMid, 'metal');
  }
  // Credenza body (y = 4..29, x = 8..71, z = 8..39)
  fillBox(g, 8, 4, 8, 71, 29, 39, P.walnutMid, 'standard');
  // Brass horizontal molding trims at y = 5 and y = 28
  fillBox(g, 7, 5, 7, 72, 6, 40, P.brassMid, 'metal');
  fillBox(g, 7, 28, 7, 72, 29, 40, P.brassMid, 'metal');
  // Twin front archival specimen drawers (+Z face) with brass ring pulls
  for (const [dx0, dx1] of [
    [12, 37],
    [42, 67],
  ]) {
    fillBox(g, dx0, 10, 39, dx1, 24, 39, P.walnutWarm, 'standard');
    fillBox(g, dx0 + 2, 12, 39, dx1 - 2, 22, 39, P.walnutDark, 'standard');
    fillBox(g, dx0 + 3, 13, 39, dx1 - 3, 21, 39, P.walnutMid, 'standard');
    const mx = Math.floor((dx0 + dx1) / 2);
    fillBox(g, mx - 2, 16, 40, mx + 2, 18, 40, P.brassBright, 'metal');
  }
  // Matching finished rear paneling (-Z face)
  for (const [dx0, dx1] of [
    [12, 37],
    [42, 67],
  ]) {
    fillBox(g, dx0, 10, 8, dx1, 24, 8, P.walnutWarm, 'standard');
    fillBox(g, dx0 + 3, 13, 8, dx1 - 3, 21, 8, P.walnutDark, 'standard');
  }
  // Credenza deck cornice (y = 30..31) & Tier 1 crimson velvet floor (y = 32)
  fillBox(g, 6, 30, 6, 73, 31, 41, P.walnutDark, 'standard');
  fillBox(g, 10, 32, 10, 69, 32, 37, P.velvetCrimson, 'standard');

  // 2. Four-Sided Brass-Mullioned Tall Vitrine Frame (y = 32..95, x = 8..71, z = 8..39)
  for (const [px0, px1] of [
    [8, 10],
    [69, 71],
  ]) {
    for (const [pz0, pz1] of [
      [8, 10],
      [37, 39],
    ]) {
      fillBox(g, px0, 32, pz0, px1, 95, pz1, P.walnutDark, 'standard');
      // Brass corner inlay beading running full height
      fillBox(g, px0 + 1, 33, pz0 + 1, px0 + 1, 94, pz0 + 1, P.brassBright, 'metal');
    }
  }
  // Slender horizontal brass shelf support rails & two velvet-lined interior display shelves
  for (const sy of [53, 74]) {
    // Perimeter brass gallery rails
    fillBox(g, 10, sy, 9, 69, sy + 1, 10, P.brassMid, 'metal');
    fillBox(g, 10, sy, 37, 69, sy + 1, 38, P.brassMid, 'metal');
    fillBox(g, 9, sy, 10, 10, sy + 1, 37, P.brassMid, 'metal');
    fillBox(g, 69, sy, 10, 70, sy + 1, 37, P.brassMid, 'metal');
    // Interior walnut-and-crimson-velvet exhibit shelf slab
    fillBox(g, 11, sy, 11, 68, sy, 36, P.walnutDark, 'standard');
    fillBox(g, 12, sy + 1, 12, 67, sy + 1, 35, P.velvetCrimson, 'standard');
  }

  // 3. Tier 1 Specimens (y = 33..52): Ancient Ammonite Fossil (Left) + Glowing Amethyst Cluster (Right)
  // (a) Ancient Spiral Ammonite Fossil mounted on brass museum easel (x = 17..33, y = 33..49, z = 20..27)
  fillBox(g, 21, 33, 21, 29, 34, 26, P.brassDark, 'metal'); // Easel foot
  fillBox(g, 24, 35, 22, 26, 42, 25, P.brassMid, 'metal'); // Easel stem
  const acx = 25;
  const acy = 42;
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) {
        const ang = Math.atan2(dy, dx);
        const spiral = Math.sin(d * 1.4 - ang * 2.0);
        const col = spiral > 0.25 ? P.fossilOchre : P.fossilRib;
        fillBox(g, acx + dx, acy + dy, 22, acx + dx, acy + dy, 25, col, 'standard');
      }
    }
  }

  // (b) Amethyst Crystal Geode Cluster sprouting from dark basalt matrix (x = 46..63, y = 33..50, z = 17..30)
  fillBox(g, 48, 33, 19, 61, 36, 28, P.basaltMatrix, 'standard');
  fillBox(g, 50, 37, 20, 59, 39, 27, P.basaltMatrix, 'standard');
  // Five faceted amethyst crystal spires
  const spires = [
    [54, 40, 23, 55, 49, 24, P.amethystGlow, 'emissive_rune'],
    [51, 38, 21, 52, 46, 22, P.amethystBright, 'standard'],
    [57, 38, 22, 58, 47, 23, P.amethystBright, 'standard'],
    [52, 38, 25, 53, 45, 26, P.amethystDark, 'standard'],
    [56, 38, 25, 57, 44, 26, P.amethystDark, 'standard'],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col, mat] of spires) {
    fillBox(g, x0, y0, z0, x1, y1, z1, col, mat);
  }

  // 4. Tier 2 Specimens (y = 55..73): Giant Blue Morpho Butterfly Frame (Left) + Specimen Jars (Right)
  // (a) Gilded Mahogany Shadowbox Frame displaying Giant Blue Morpho Butterfly (x = 16..38, y = 55..71, z = 20..26)
  fillBox(g, 19, 55, 21, 35, 56, 25, P.brassDark, 'metal'); // Frame base stand
  fillBox(g, 16, 56, 22, 38, 71, 25, P.mahogany, 'standard');
  fillBox(g, 17, 57, 23, 37, 70, 24, P.velvetDeep, 'standard'); // Dark velvet mounting board
  // Symmetrical Giant Iridescent Blue Morpho Butterfly (visible both front z=25 & rear z=22!)
  for (const bz of [22, 25]) {
    // Dark butterfly body
    fillBox(g, 27, 60, bz, 27, 67, bz, P.morphoEdge, 'standard');
    // Upper forewings (flared left & right)
    for (const dir of [-1, 1]) {
      fillBox(g, 27 + dir * 2, 64, bz, 27 + dir * 8, 69, bz, P.morphoBlue, 'standard');
      fillBox(g, 27 + dir * 3, 65, bz, 27 + dir * 7, 68, bz, P.morphoCyan, 'standard');
      // Lower hindwings
      fillBox(g, 27 + dir * 2, 59, bz, 27 + dir * 6, 63, bz, P.morphoBlue, 'standard');
      fillBox(g, 27 + dir * 3, 60, bz, 27 + dir * 5, 62, bz, P.morphoCyan, 'standard');
    }
  }

  // (b) Paired Specimen Preservation Jars with Coral & Emerald Curio (x = 46..64, y = 55..70, z = 18..29)
  // Jar 1: Amber-fluid jar preserving orange coral branch
  fillBox(g, 46, 55, 19, 53, 56, 26, P.brassDark, 'metal');
  fillBox(g, 47, 57, 20, 52, 66, 25, P.jarAmber, 'standard');
  fillBox(g, 49, 58, 22, 50, 64, 23, P.coralOrange, 'standard');
  fillBox(g, 47, 67, 20, 52, 68, 25, P.brassBright, 'metal');
  // Jar 2: Glowing emerald-essence specimen cylinder (emissive_glow accent)
  fillBox(g, 56, 55, 20, 63, 56, 27, P.brassDark, 'metal');
  fillBox(g, 57, 57, 21, 62, 66, 26, P.jarEmerald, 'standard');
  fillBox(g, 58, 59, 22, 61, 64, 25, P.lampWarm, 'emissive_glow');
  fillBox(g, 57, 67, 21, 62, 68, 26, P.brassBright, 'metal');

  // 5. Museum Canopy Cornice, Overhead Warm Spotlights & Brass Exhibit Nameplate (y = 94..102)
  fillBox(g, 6, 94, 6, 73, 97, 41, P.walnutDark, 'standard');
  fillBox(g, 5, 97, 5, 74, 99, 42, P.walnutMid, 'standard');
  fillBox(g, 7, 99, 7, 72, 100, 40, P.brassMid, 'metal');

  // Built-in Twin Overhead Warm Museum Spotlights recessed under canopy (y = 92..94, emissive_glow)
  for (const [sx0, sx1] of [
    [20, 27],
    [52, 59],
  ]) {
    fillBox(g, sx0 - 1, 93, 19, sx1 + 1, 94, 28, P.brassDark, 'metal');
    fillBox(g, sx0, 91, 21, sx1, 93, 26, P.lampWarm, 'emissive_glow');
    fillBox(g, sx0 + 1, 91, 22, sx1 - 1, 92, 25, P.lampCore, 'emissive_glow');
  }
  // Subtle lower gallery spotlight strip under middle shelf so all 3 tiers glow at night
  if (!isLod1) {
    fillBox(g, 35, 52, 22, 44, 52, 25, P.lampWarm, 'emissive_glow');
  }

  // Crown Engraved Brass Exhibit Nameplate Plaque on front (+Z) & rear (-Z) canopy
  for (const pz of [5, 42]) {
    fillBox(g, 27, 96, pz, 52, 101, pz, P.walnutDark, 'standard');
    fillBox(g, 29, 97, pz, 50, 100, pz, P.brassBright, 'metal');
  }
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.42,
    metalness: 0.62,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildTopTurntableGrid() {
  // Rotating brass-and-velvet museum turntable carrying a miniature ivory winged-bone specimen (22x14x16)
  const sg = new VoxelCraftGrid(22, 14, 16, { voxelSizeMeters: VS });
  const cx = 10.5;
  const cz = 7.5;
  // Circular brass turntable platter with crimson velvet top (y = 0..2)
  for (let z = 1; z < 15; z++) {
    for (let x = 4; x < 18; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 6.2) {
        fillBox(sg, x, 0, z, x, 1, z, d > 5.0 ? P.brassBright : P.brassDark, 'metal');
        fillBox(sg, x, 2, z, x, 2, z, P.velvetCrimson, 'standard');
      }
    }
  }
  // Brass mounting pin rising from center (y = 3..6)
  fillBox(sg, 10, 3, 7, 11, 6, 8, P.brassBright, 'metal');
  // Miniature Ivory Winged-Bone Specimen (spine + outspread skeletal wings, y = 6..13)
  fillBox(sg, 9, 6, 7, 12, 9, 8, P.ivoryBone, 'standard'); // Ribcage/sternum
  fillBox(sg, 10, 10, 7, 11, 12, 9, P.ivoryShadow, 'standard'); // Skull crest
  // Swept left & right skeletal bone wings
  for (const dir of [-1, 1]) {
    fillBox(sg, 10 + dir * 2, 8, 7, 10 + dir * 5, 10, 8, P.ivoryBone, 'standard');
    fillBox(sg, 10 + dir * 5, 9, 7, 10 + dir * 9, 12, 8, P.ivoryBone, 'standard');
    fillBox(sg, 10 + dir * 7, 12, 7, 10 + dir * 10, 13, 8, P.ivoryShadow, 'standard');
  }
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticSpecimenCase(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 full-height beveled vitrine glass panes enclosing all 4 sides of the showcase
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'vitrine_glass_front',
      position: Object.freeze([toX(39.5), toY(63), toZ(38.5)]),
      size: Object.freeze([1.18, 1.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8f2f7,
      opacity: 0.22,
    }),
    Object.freeze({
      id: 'vitrine_glass_back',
      position: Object.freeze([toX(39.5), toY(63), toZ(8.5)]),
      size: Object.freeze([1.18, 1.2]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xd8f2f7,
      opacity: 0.22,
    }),
    Object.freeze({
      id: 'vitrine_glass_left',
      position: Object.freeze([toX(8.5), toY(63), toZ(23.5)]),
      size: Object.freeze([0.56, 1.2]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xd8f2f7,
      opacity: 0.22,
    }),
    Object.freeze({
      id: 'vitrine_glass_right',
      position: Object.freeze([toX(70.5), toY(63), toZ(23.5)]),
      size: Object.freeze([0.56, 1.2]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xd8f2f7,
      opacity: 0.22,
    }),
  ]);

  const turntablePivotObj = { x: toX(TURNTABLE_PIVOT[0]), y: toY(TURNTABLE_PIVOT[1]), z: toZ(TURNTABLE_PIVOT[2]) };
  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([turntablePivotObj.x, turntablePivotObj.y, turntablePivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.48,
    metalness: 0.44,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const turntableNode = buildKineticSubNode(TURNTABLE_NODE, buildTopTurntableGrid(), turntablePivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'bottom',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    turntableNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === TURNTABLE_NODE) return turntableNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
