/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_wood_chopping_block.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c6_isekai_slow_life_homestead`:
 * `c6_home_wood_chopping_block` (劈柴木墩 / Iron-Banded Oak Chopping Stump & Firewood Yard).
 *
 * Pure deterministic hard-voxel woodyard station (zero fluid, fabric, or flora channels;
 * wood chips, furrowed bark, concentric annual rings, split firewood billets, and unsplit oak
 * rounds are all sculpted in pure solid hard micro-voxels):
 * - Grounded compacted-earth, river-gravel, and scattered wood-chip chopping pad (`groundOffsetY = 0`).
 * - Massive old oak chopping stump with flaring root spurs, concentric heartwood/sapwood annual
 *   rings on top, and twin riveted forged-iron anti-split hoops.
 * - Adjacent iron-hooped timber firewood crib neatly stacked with pale-grain split firewood
 *   billets and front unsplit oak log rounds.
 * - Tall timber lantern post with hanging farmhouse wrought-iron storm lantern (`glassPanes: 4`,
 *   `emissive_glow` flame core) plus a left-side low yard lantern for warm front, rear, and side
 *   night illumination.
 * - Two pivot-centered kinetic sub-meshes (`position: {x, y, z}`, zero double-offset):
 *   `splitting_axe` (`mode: 'oscillate'`, embedded chilled-steel axe rocking gently in the stump)
 *   and `sharpening_grindstone` (`mode: 'rotate'`, compact sandstone wheel on a rear-left trestle).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_wood_chopping_block';

const VS = 0.02; // 50 voxels/m (~1.66m wide x 1.40m tall x 0.96m deep)
const W = 90; // 1.80m
const H = 72; // 1.44m
const D = 56; // 1.12m

// Nominal occupied center: x in [4, 86] -> 45.5; z in [4, 51] -> 28.0
const CX = 45.5;
const CZ = 28;
const STUMP_TOP_Y = 32;

const AXE_NODE = 'splitting_axe';
const WHEEL_NODE = 'sharpening_grindstone';

const AXE_PIVOT = Object.freeze([28, STUMP_TOP_Y, 28]);
const WHEEL_PIVOT = Object.freeze([16, 22, 13]);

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
    id: 'sock_chopping_stump_front',
    role: 'station',
    label: '挥动冷钢木柄重斧在老橡树巨墩上劈开原木薪柴',
    approachLocal: Object.freeze({ position: staticPos(28, 0, 58) }),
    contactLocal: Object.freeze({ position: staticPos(28, STUMP_TOP_Y, 40) }),
    exitLocal: Object.freeze({ position: staticPos(28, 0, 62) }),
  }),
  Object.freeze({
    id: 'sock_grindstone_control',
    role: 'control',
    label: '转动旁侧木架砂轮打磨劈柴斧刃保持锋利',
    approachLocal: Object.freeze({ position: staticPos(16, 0, 0) }),
    contactLocal: Object.freeze({ position: staticPos(16, 22, 13) }),
    exitLocal: Object.freeze({ position: staticPos(16, 0, -4) }),
  }),
  Object.freeze({
    id: 'sock_firewood_crib_storage',
    role: 'storage',
    label: '从铁箍原木柴架存取劈好的金黄干柴与未劈圆木段',
    approachLocal: Object.freeze({ position: staticPos(62, 0, 58) }),
    contactLocal: Object.freeze({ position: staticPos(62, 20, 42) }),
    exitLocal: Object.freeze({ position: staticPos(62, 0, 62) }),
  }),
  Object.freeze({
    id: 'sock_woodyard_storm_lantern',
    role: 'light',
    label: '点亮柴架木桩头铁艺防风马灯照亮夜间劈柴坪',
    approachLocal: Object.freeze({ position: staticPos(83, 0, 46) }),
    contactLocal: Object.freeze({ position: staticPos(83, 56, 28) }),
    exitLocal: Object.freeze({ position: staticPos(87, 0, 50) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'isekai_slow_life_homestead',
  variantId: 'p5f_wood_chopping_block',
  functionalSlotType: 'workbench_anvil',
  surfaceTopY: r4(STUMP_TOP_Y * VS),
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'homestead_firewood_crib',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: AXE_NODE,
    node: AXE_NODE,
    label: '斜嵌于橡木墩顶的冷钢木柄重斧',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.08,
    speed: 1.4,
    phase: 0.0,
    pivot: staticVec3(AXE_PIVOT[0], AXE_PIVOT[1], AXE_PIVOT[2]),
  }),
  Object.freeze({
    id: WHEEL_NODE,
    node: WHEEL_NODE,
    label: '木架斧刃打磨砂轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.0,
    phase: 0.25,
    pivot: staticVec3(WHEEL_PIVOT[0], WHEEL_PIVOT[1], WHEEL_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_wood_chopping_station',
      kind: 'station',
      domain: 'woodcutting',
      socket: 'sock_chopping_stump_front',
      node: AXE_NODE,
      at: staticVec3(28, STUMP_TOP_Y, 28),
    }),
    Object.freeze({
      id: 'port_stump_chopping_surface',
      kind: 'surface',
      socket: 'sock_chopping_stump_front',
      at: staticVec3(28, STUMP_TOP_Y, 28),
      clearanceM: Object.freeze([0.44, 0.42, 0.44]),
      accepts: Object.freeze(['oak_log', 'birch_round', 'felling_axe', 'wedge_iron', 'crafting_tool', 'tool', 'rope_coil', 'wooden_bucket']),
    }),
    Object.freeze({
      id: 'port_firewood_crib_storage',
      kind: 'storage',
      socket: 'sock_firewood_crib_storage',
      slots: 6,
      accepts: Object.freeze(['split_firewood', 'oak_log', 'kindling_bundle', 'bark_scrap']),
      at: staticVec3(62, 22, 28),
    }),
    Object.freeze({
      id: 'port_grindstone_control',
      kind: 'control',
      socket: 'sock_grindstone_control',
      node: WHEEL_NODE,
      at: staticVec3(WHEEL_PIVOT[0], WHEEL_PIVOT[1], WHEEL_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_woodyard_lantern_light',
      kind: 'light',
      socket: 'sock_woodyard_storm_lantern',
      at: staticVec3(83, 56, 28),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '劈柴木墩',
  nameEn: 'Iron-Banded Oak Chopping Stump and Firewood Yard',
  category: 'furnishing',
  familyId: 'isekai_slow_life_homestead',
  variantId: 'p5f_wood_chopping_block',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  earthDark: paint('ashlar', 0x4a3b2e),
  gravelMid: paint('ashlar', 0x6e6a64),
  gravelLight: paint('ashlar', 0x918c84),
  sandstone: paint('ashlar', 0xb5a88e),
  barkDark: paint('timber', 0x3b2619),
  barkMid: paint('timber', 0x573925),
  heartwoodDark: paint('timber', 0x7a4e2d),
  sapwoodGold: paint('timber', 0xc79554),
  woodPale: paint('timber', 0xe6c78c),
  cedarRack: paint('timber', 0x6e472b),
  haftAsh: paint('timber', 0xb89060),
  ironDark: paint('metal', 0x262b33),
  ironMid: paint('metal', 0x454e59),
  steelCold: paint('metal', 0xa7b4c2),
  steelEdge: paint('metal', 0xdce6f0),
  brassMid: paint('metal', 0xc49a3c),
  brassBright: paint('metal', 0xe6bf63),
  lampWarm: paint('glaze', 0xffb342),
  lampCore: paint('glaze', 0xffe89e),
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

function buildStaticWoodyard(g, isLod1) {
  // 1. Grounded Compacted-Earth, River-Gravel & Scattered Wood-Chip Pad (y = 0..2)
  fillBox(g, 5, 0, 6, 82, 1, 50, P.earthDark, 'standard');
  for (let z = 7; z <= 49; z++) {
    for (let x = 6; x <= 81; x++) {
      const h = (x * 17 + z * 31) % 23;
      if (h < 5) {
        fillBox(g, x, 1, z, x, 1, z, h < 2 ? P.gravelLight : P.gravelMid, 'standard');
      }
      // Crisp scattered wood chips around chopping stump
      const dStump = Math.hypot(x - 28, z - 28);
      if (!isLod1 && dStump > 13 && dStump < 23 && (x * 13 + z * 7) % 19 === 0) {
        fillBox(g, x, 2, z, x + 1, 2, z, P.woodPale, 'standard');
      }
    }
  }

  // 2. Massive Old Oak Chopping Stump with Flaring Root Spurs & Annual Rings (center x = 28, z = 28, y = 2..32)
  const scx = 28;
  const scz = 28;
  for (let y = 2; y <= STUMP_TOP_Y; y++) {
    const isHoop = y === 12 || y === 13 || y === 26 || y === 27;
    const flare = y < 9 ? (9 - y) * 0.6 : 0;
    for (let z = 12; z <= 44; z++) {
      for (let x = 12; x <= 44; x++) {
        const dx = x - scx;
        const dz = z - scz;
        const ang = Math.atan2(dz, dx);
        const rootBump = y < 10 ? Math.max(0, Math.cos(ang * 5)) * flare : Math.sin(ang * 14) * 0.45;
        const rad = 11.4 + rootBump;
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          if (y === STUMP_TOP_Y) {
            // Crisp concentric annual growth rings on flat end-grain top
            const ring = Math.floor(d * 1.15) % 3;
            const col = d > rad - 1.3 ? P.barkDark : ring === 0 ? P.heartwoodDark : ring === 1 ? P.sapwoodGold : P.woodPale;
            fillBox(g, x, y, z, x, y, z, col, 'standard');
          } else if (isHoop && d >= rad - 1.2) {
            const isRivet = !isLod1 && Math.abs(Math.sin(ang * 4)) > 0.96;
            fillBox(g, x, y, z, x, y, z, isRivet ? P.brassBright : P.ironDark, 'metal');
          } else if (d >= rad - 1.4) {
            fillBox(g, x, y, z, x, y, z, (Math.floor(ang * 6) + y) % 2 === 0 ? P.barkDark : P.barkMid, 'standard');
          } else {
            fillBox(g, x, y, z, x, y, z, P.heartwoodDark, 'standard');
          }
        }
      }
    }
  }
  // Forged iron axe-hanging loop bolted on front-left side of stump
  fillBox(g, 15, 20, 26, 17, 24, 30, P.ironMid, 'metal');

  // 3. Rear-Left Compact Wooden Grindstone Trestle Frame (x = 12..21, y = 2..23, z = 8..18)
  fillBox(g, 11, 2, 8, 13, 23, 10, P.cedarRack, 'standard');
  fillBox(g, 11, 2, 16, 13, 23, 18, P.cedarRack, 'standard');
  fillBox(g, 19, 2, 8, 21, 23, 10, P.cedarRack, 'standard');
  fillBox(g, 19, 2, 16, 21, 23, 18, P.cedarRack, 'standard');
  fillBox(g, 11, 10, 8, 21, 12, 18, P.barkMid, 'standard'); // Cross trestle tray
  fillBox(g, 11, 21, 8, 13, 23, 18, P.ironDark, 'metal'); // Bearing cap left
  fillBox(g, 19, 21, 8, 21, 23, 18, P.ironDark, 'metal'); // Bearing cap right

  // 4. Right Side: Iron-Hooped Timber Firewood Crib & Stacked Split Firewood Billets (x = 46..78, z = 14..40)
  // Crib sill beams lifting firewood off damp ground (y = 2..4)
  fillBox(g, 46, 2, 14, 78, 4, 17, P.cedarRack, 'standard');
  fillBox(g, 46, 2, 37, 78, 4, 40, P.cedarRack, 'standard');
  fillBox(g, 46, 2, 14, 49, 4, 40, P.cedarRack, 'standard');
  fillBox(g, 75, 2, 14, 78, 4, 40, P.cedarRack, 'standard');
  // Four upright crib posts + horizontal iron-banded side braces (y = 5..46)
  for (const [px0, px1] of [
    [46, 48],
    [76, 78],
  ]) {
    fillBox(g, px0, 5, 14, px1, 46, 16, P.cedarRack, 'standard');
    fillBox(g, px0, 5, 38, px1, 46, 40, P.cedarRack, 'standard');
    // Iron hoop straps binding side uprights
    fillBox(g, px0, 15, 14, px1, 17, 40, P.ironDark, 'metal');
    fillBox(g, px0, 34, 14, px1, 36, 40, P.ironDark, 'metal');
  }
  // Sloped rain-shedding cedar roof overhang over firewood crib (y = 44..49, z = 12..42)
  for (let z = 12; z <= 42; z++) {
    const t = (z - 12) / 30;
    const ry = Math.round(48 - t * 4);
    fillBox(g, 45, ry, z, 79, ry + 1, z, z % 4 === 0 ? P.barkDark : P.cedarRack, 'standard');
  }

  // Neatly Stacked Split Golden-White Firewood Billets inside Crib (x = 49..75, y = 5..38, z = 16..38)
  for (let row = 0; row < 6; row++) {
    const by = 5 + row * 5;
    const xStart = 50 + (row % 2);
    for (let bx = xStart; bx <= 72; bx += 5) {
      // Each billet: dark bark bottom/sides, bright pale-cream & golden-yellow split end faces!
      fillBox(g, bx, by, 17, bx + 3, by + 3, 37, P.barkMid, 'standard');
      fillBox(g, bx, by + 2, 17, bx + 3, by + 4, 37, P.sapwoodGold, 'standard');
      fillBox(g, bx + 1, by + 1, 16, bx + 2, by + 3, 17, P.woodPale, 'standard'); // Rear cut end
      fillBox(g, bx + 1, by + 1, 37, bx + 2, by + 3, 38, P.woodPale, 'standard'); // Front cut end
    }
  }

  // Three Unsplit Round Oak Logs resting on front-right gravel pad (x = 48..66, y = 2..13, z = 42..49)
  for (const [lx, ly] of [
    [49, 2],
    [57, 2],
    [53, 8],
  ]) {
    fillBox(g, lx, ly, 42, lx + 6, ly + 5, 49, P.barkDark, 'standard');
    fillBox(g, lx + 1, ly + 1, 42, lx + 5, ly + 4, 49, P.sapwoodGold, 'standard');
    fillBox(g, lx + 2, ly + 2, 42, lx + 4, ly + 3, 49, P.woodPale, 'standard');
  }

  // 5. Tall Timber Lantern Post & Hanging Farmhouse Wrought-Iron Storm Lantern (x = 76..86, y = 46..68, z = 24..31)
  fillBox(g, 76, 46, 26, 78, 67, 29, P.barkMid, 'standard');
  fillBox(g, 77, 64, 27, 85, 66, 28, P.ironDark, 'metal'); // Iron gallows arm
  fillBox(g, 79, 60, 27, 81, 63, 28, P.ironMid, 'metal'); // Diagonal brace
  fillBox(g, 83, 61, 27, 84, 64, 28, P.ironMid, 'metal'); // Hook link
  // Hanging Farmhouse Iron-and-Brass Storm Lantern (x = 80..87, y = 49..62, z = 24..31)
  fillBox(g, 81, 60, 25, 86, 62, 30, P.ironDark, 'metal');
  fillBox(g, 80, 59, 24, 87, 60, 31, P.brassMid, 'metal');
  for (const [dx, dz] of [
    [81, 25],
    [86, 25],
    [81, 30],
    [86, 30],
  ]) {
    fillBox(g, dx, 52, dz, dx, 59, dz, P.brassBright, 'metal');
  }
  // Bright warm-orange flame core (3x5x3 emissive_glow) visible from all 4 sides
  fillBox(g, 82, 53, 26, 85, 58, 29, P.lampWarm, 'emissive_glow');
  fillBox(g, 83, 54, 27, 84, 57, 28, P.lampCore, 'emissive_glow');
  fillBox(g, 80, 49, 24, 87, 52, 31, P.brassDark, 'metal');

  // Left-side Low Yard Lantern Post (x = 7..12, y = 2..38, z = 34..39) for balanced left/front/rear night glow
  fillBox(g, 8, 2, 35, 11, 27, 38, P.barkDark, 'standard');
  fillBox(g, 7, 28, 34, 12, 29, 39, P.ironDark, 'metal');
  fillBox(g, 8, 30, 35, 11, 34, 38, P.lampWarm, 'emissive_glow');
  fillBox(g, 9, 31, 36, 10, 33, 37, P.lampCore, 'emissive_glow');
  fillBox(g, 7, 35, 34, 12, 37, 39, P.brassMid, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.56,
    metalness: 0.48,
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

function buildSplittingAxeGrid() {
  // Heavy chilled-steel splitting axe embedded at an angle in the stump top (6x24x22), pivot at bottom-center bit
  const sg = new VoxelCraftGrid(6, 24, 22, { voxelSizeMeters: VS });
  // Chilled-steel wedge axe head embedded at y = 0..8, z = 8..16
  fillBox(sg, 2, 0, 9, 3, 2, 14, P.steelEdge, 'metal'); // Razor bit
  fillBox(sg, 1, 3, 9, 4, 7, 15, P.steelCold, 'metal'); // Forged cheek
  fillBox(sg, 1, 5, 14, 4, 8, 17, P.ironDark, 'metal'); // Heavy poll
  // Slanted ash-wood axe haft rising diagonally upward & forward (y = 7..23, z = 13 -> 2)
  for (let i = 0; i <= 16; i++) {
    const hy = 7 + i;
    const hz = Math.round(13 - i * 0.65);
    fillBox(sg, 2, hy, hz, 3, hy + 1, hz + 2, i > 13 ? P.barkMid : P.haftAsh, 'standard');
  }
  return sg;
}

function buildGrindstoneWheelGrid() {
  // Compact sandstone sharpening wheel on iron axle (8x12x12) rotating around X
  const sg = new VoxelCraftGrid(8, 12, 12, { voxelSizeMeters: VS });
  const c = 5.5;
  // Iron axle spanning x = 0..7
  fillBox(sg, 0, 5, 5, 7, 6, 6, P.ironDark, 'metal');
  // Cylindrical sandstone wheel (x = 2..5, radius 5.0)
  for (let y = 0; y < 12; y++) {
    for (let z = 0; z < 12; z++) {
      const d = Math.hypot(y - c, z - c);
      if (d <= 5.0) {
        fillBox(sg, 2, y, z, 5, y, z, d <= 1.8 ? P.ironMid : P.sandstone, d <= 1.8 ? 'metal' : 'standard');
      }
    }
  }
  // Mini brass crank handle on -X end
  fillBox(sg, 0, 6, 5, 1, 9, 6, P.brassMid, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticWoodyard(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 storm-glass panes enclosing the hanging farmhouse wrought-iron storm lantern
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'woodyard_lantern_glass_front',
      position: Object.freeze([toX(83.5), toY(55.5), toZ(30.2)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'woodyard_lantern_glass_back',
      position: Object.freeze([toX(83.5), toY(55.5), toZ(24.8)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'woodyard_lantern_glass_left',
      position: Object.freeze([toX(80.8), toY(55.5), toZ(27.5)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'woodyard_lantern_glass_right',
      position: Object.freeze([toX(86.2), toY(55.5), toZ(27.5)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
  ]);

  const axePivotObj = { x: toX(AXE_PIVOT[0]), y: toY(AXE_PIVOT[1]), z: toZ(AXE_PIVOT[2]) };
  const wheelPivotObj = { x: toX(WHEEL_PIVOT[0]), y: toY(WHEEL_PIVOT[1]), z: toZ(WHEEL_PIVOT[2]) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([axePivotObj.x, axePivotObj.y, axePivotObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([wheelPivotObj.x, wheelPivotObj.y, wheelPivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.74,
    metalness: 0.24,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const axeNode = buildKineticSubNode(AXE_NODE, buildSplittingAxeGrid(), axePivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'bottom',
    alignZ: 'center',
  });
  const wheelNode = buildKineticSubNode(WHEEL_NODE, buildGrindstoneWheelGrid(), wheelPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    axeNode,
    wheelNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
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
