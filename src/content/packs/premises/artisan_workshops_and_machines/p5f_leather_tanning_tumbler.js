/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_leather_tanning_tumbler.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c11_artisan_workshops_and_machines`:
 * `c11_mch_leather_tanning_tumbler` (皮革鞣制转桶 / Iron-Hooped Rotary Leather Tanning Drum).
 *
 * Pure deterministic hard-voxel workshop machine (zero fluid/cloth/hybrid flora channels):
 * - Grounded impermeable bluestone catch-trough base (`groundOffsetY = 0`) with brass center
 *   drain grate, heavy mortised oak A-frame twin bearing trestles with bolted iron journal caps,
 *   and a right-side drive-shaft pedestal.
 * - Adjacent iron-hooped oak-bark tannin vat brimming with sculpted bark chips, a low oak
 *   draping horse piled with folded russet and saddle-brown cured hides, and an overhead iron
 *   workshop lantern gallows plus A-frame inspection lamp (`emissive_glow` `>= 2x2x2` visible
 *   from front, back, and side night angles, with 4 storm-glass `glassPanes`).
 * - Three separable pivot-centered kinetic sub-meshes (`position: {x, y, z}` object, zero
 *   double-offset, `mode: 'rotate'`, `axis: [1, 0, 0]`): massive iron-hooped staved oak rotary
 *   tanning drum with bolted inspection hatch and bull gear ring, meshing iron drive pinion gear,
 *   and spoked cast-iron operator crank flywheel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_leather_tanning_tumbler';

const VS = 0.025; // 40 voxels/m (~2.10m wide x 1.85m tall workshop tanning drum)
const W = 92; // 2.30m
const H = 80; // 2.00m
const D = 60; // 1.50m

const MID_X = 46;
const MID_Z = 30;
const CX = 46;
const CZ = 30;

const DRUM_X = 42;
const DRUM_Y = 43;
const DRUM_Z = 30;

const DRUM_NODE = 'tanning_oak_drum';
const PINION_NODE = 'pinion_drive_gear';
const WHEEL_NODE = 'crank_flywheel';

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
    id: 'sock_tanning_operator',
    role: 'station',
    label: '装入生牛皮与栎树皮单宁并操作皮革鞣制转桶',
    approachLocal: Object.freeze({ position: staticPos(DRUM_X, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(DRUM_X, DRUM_Y, 44) }),
    exitLocal: Object.freeze({ position: staticPos(DRUM_X, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_drive_handwheel',
    role: 'control',
    label: '摇动右侧铸铁传动手轮驱动大齿圈与橡木转桶',
    approachLocal: Object.freeze({ position: staticPos(84, 0, 42) }),
    contactLocal: Object.freeze({ position: staticPos(75, 26, 42) }),
    exitLocal: Object.freeze({ position: staticPos(88, 0, 44) }),
  }),
  Object.freeze({
    id: 'sock_hide_drape_surface',
    role: 'surface',
    label: '在左侧晾皮木架摊放或取走熟制皮革',
    approachLocal: Object.freeze({ position: staticPos(13, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(13, 21, 40) }),
    exitLocal: Object.freeze({ position: staticPos(10, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_tannin_bark_vat',
    role: 'storage',
    label: '从鞣剂树皮木桶取放栎树皮碎与鞣革原料',
    approachLocal: Object.freeze({ position: staticPos(13, 0, 6) }),
    contactLocal: Object.freeze({ position: staticPos(13, 24, 20) }),
    exitLocal: Object.freeze({ position: staticPos(10, 0, 4) }),
  }),
  Object.freeze({
    id: 'sock_workshop_lamp',
    role: 'light',
    label: '点亮或熄灭鞣革工坊暖光悬灯与检视提灯',
    approachLocal: Object.freeze({ position: staticPos(72, 0, 8) }),
    contactLocal: Object.freeze({ position: staticPos(72, 56, 24) }),
    exitLocal: Object.freeze({ position: staticPos(76, 0, 4) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'textile_print_woodcraft',
  variantId: 'p5f_leather_tanning_tumbler',
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({
    kind: 'tannin_bark_and_hide_vat',
    slots: 8,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DRUM_NODE,
    node: DRUM_NODE,
    label: '铁箍拼板橡木大转桶与外端大齿圈',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.45,
    phase: 0.0,
    pivot: staticVec3(DRUM_X, DRUM_Y, DRUM_Z),
  }),
  Object.freeze({
    id: PINION_NODE,
    node: PINION_NODE,
    label: '右侧啮合铸铁小齿轮传动轴',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: -1.35,
    phase: 0.2,
    pivot: staticVec3(61, 26, 42),
  }),
  Object.freeze({
    id: WHEEL_NODE,
    node: WHEEL_NODE,
    label: '右侧辐条铸铁摇柄驱动手轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: -1.35,
    phase: 0.2,
    pivot: staticVec3(75, 26, 42),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_tanning_station',
      kind: 'station',
      domain: 'tanning',
      socket: 'sock_tanning_operator',
      node: DRUM_NODE,
      at: staticVec3(DRUM_X, DRUM_Y, DRUM_Z),
    }),
    Object.freeze({
      id: 'port_drive_handwheel',
      kind: 'control',
      socket: 'sock_drive_handwheel',
      node: WHEEL_NODE,
      at: staticVec3(75, 26, 42),
    }),
    Object.freeze({
      id: 'port_hide_drape_surface',
      kind: 'surface',
      socket: 'sock_hide_drape_surface',
      at: staticVec3(13, 21, 40),
      accepts: Object.freeze(['burlap_sack', 'horn', 'bowl', 'apothecary_jar', 'herb_bundle']),
      clearanceM: Object.freeze([0.46, 0.28, 0.42]),
    }),
    Object.freeze({
      id: 'port_tannin_bark_vat',
      kind: 'storage',
      socket: 'sock_tannin_bark_vat',
      at: staticVec3(13, 24, 20),
      slots: 8,
      accepts: Object.freeze(['oak_bark', 'tannin_powder', 'raw_hide', 'salt_bag']),
    }),
    Object.freeze({
      id: 'port_workshop_lamp',
      kind: 'light',
      socket: 'sock_workshop_lamp',
      at: staticVec3(72, 56, 24),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '皮革鞣制转桶',
  nameEn: 'Iron-Hooped Rotary Leather Tanning Drum',
  category: 'furnishing',
  familyId: 'textile_print_woodcraft',
  variantId: 'p5f_leather_tanning_tumbler',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  stoneDark: paint('ashlar', 0x454c54),
  stoneMid: paint('ashlar', 0x646e78),
  stoneLight: paint('ashlar', 0x8b95a1),
  oakDark: paint('timber', 0x472f1d),
  oakMid: paint('timber', 0x6e4b2d),
  oakWarm: paint('timber', 0x91653d),
  oakLight: paint('timber', 0xb28454),
  barkChip: paint('timber', 0x5c3621),
  ironDark: paint('metal', 0x22262c),
  ironMid: paint('metal', 0x3e454f),
  steelBright: paint('metal', 0x76808c),
  brassGold: paint('metal', 0xd4a442),
  copperTrim: paint('metal', 0xad6238),
  hideRusset: paint('fur', 0x8a4524),
  hideSaddle: paint('fur', 0xaa6235),
  hideRawTan: paint('fur', 0xc99a64),
  lampAmber: paint('glaze', 0xffae36),
  lampCore: paint('glaze', 0xfff1a8),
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

function setCell(g, x, y, z, color, mat = null) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = evalColor(color, ix, iy, iz);
  if (mat) {
    g.set(ix, iy, iz, col, mat);
  } else {
    g.set(ix, iy, iz, col);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, color, mat = null) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (mat) {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  } else {
    g.box(ax, ay, az, bx, by, bz, color);
  }
}

function buildTumblerFrameGeometry(g) {
  // 1. Grounded Impermeable Bluestone Catch-Trough Base (y = 0..9, zero detached voxels)
  fillBox(g, 6, 0, 8, 84, 3, 52, P.stoneDark, 'stone');
  fillBox(g, 7, 3, 9, 83, 3, 51, P.stoneMid, 'ashlar');
  // Raised dressed-bluestone catch-basin curbing around the central drip channel (x = 19..65, z = 11..49)
  fillBox(g, 19, 4, 11, 65, 9, 49, P.stoneMid, 'ashlar');
  fillBox(g, 19, 9, 11, 65, 9, 49, P.stoneLight, 'ashlar');
  // Dry-carved interior stone drip basin (pure solid stone floor at y = 3, zero fluid channels)
  g.clearBox(23, 4, 15, 61, 10, 45);
  // Brass center drainage grate inlaid into stone catch-trough floor
  fillBox(g, 39, 3, 27, 45, 3, 33, P.brassGold, 'brass');
  fillBox(g, 40, 3, 28, 44, 3, 32, P.ironDark, 'iron');
  setCell(g, 42, 3, 30, P.brassGold, 'brass');

  // 2. Heavy Hardwood A-Frame Twin Bearing Trestles (Left x = 21..25, Right x = 59..63)
  for (const ax of [21, 59]) {
    // Base sill beam seated firmly on stone curb
    fillBox(g, ax, 8, 12, ax + 4, 12, 48, P.oakDark, 'timber');
    // Slanted front & rear A-frame legs rising from y = 12 to journal bearing at y = 42
    for (let y = 12; y <= 42; y++) {
      const t = (y - 12) / 30;
      const zFront = Math.round(45 - t * 14);
      const zRear = Math.round(15 + t * 14);
      fillBox(g, ax, y, zFront - 2, ax + 4, y, zFront + 1, y % 5 === 0 ? P.oakDark : P.oakMid, 'timber');
      fillBox(g, ax, y, zRear - 1, ax + 4, y, zRear + 2, y % 5 === 0 ? P.oakDark : P.oakMid, 'timber');
    }
    // Horizontal mid-height cross-tie beam
    fillBox(g, ax, 22, 20, ax + 4, 26, 40, P.oakWarm, 'timber');
    // Heavy bolted cast-iron journal bearing block & brass grease cup (y = 40..46, z = 27..33)
    fillBox(g, ax - 1, 40, 27, ax + 5, 45, 33, P.ironDark, 'iron');
    fillBox(g, ax, 41, 28, ax + 4, 44, 32, P.ironMid, 'forged_metal');
    fillBox(g, ax + 1, 46, 29, ax + 3, 47, 31, P.brassGold, 'brass');
  }
  // Longitudinal tie-beams linking left and right A-frame bases along front & rear curbs
  fillBox(g, 23, 10, 12, 61, 13, 15, P.oakDark, 'timber');
  fillBox(g, 23, 10, 45, 61, 13, 48, P.oakDark, 'timber');

  // 3. Right-Side Cast-Iron Pinion & Handwheel Drive Pedestal (x = 64..75, z = 38..46, y = 4..29)
  fillBox(g, 65, 4, 37, 74, 8, 47, P.stoneLight, 'ashlar');
  fillBox(g, 66, 9, 39, 73, 24, 45, P.oakDark, 'timber');
  fillBox(g, 65, 24, 39, 74, 28, 45, P.ironDark, 'iron');
  // Horizontal iron drive axle stub spanning from pinion (x = 61) to handwheel (x = 75)
  fillBox(g, 60, 25, 41, 76, 27, 43, P.steelBright, 'forged_metal');

  // 4. Left-Rear Staved Oak-Bark Tannin Vat (x = 8..18, z = 12..24, y = 4..24)
  fillBox(g, 8, 4, 12, 18, 22, 24, P.oakWarm, 'timber');
  // Chamfer corners of barrel
  g.clearBox(8, 4, 12, 8, 22, 12);
  g.clearBox(18, 4, 12, 18, 22, 12);
  g.clearBox(8, 4, 24, 8, 22, 24);
  g.clearBox(18, 4, 24, 18, 22, 24);
  // Iron barrel hoops
  fillBox(g, 8, 8, 13, 18, 9, 23, P.ironDark, 'iron');
  fillBox(g, 8, 19, 13, 18, 20, 23, P.ironDark, 'iron');
  // Mound of sculpted oak-bark tannin chips filling top of vat
  fillBox(g, 10, 22, 14, 16, 24, 22, P.barkChip, 'timber');
  fillBox(g, 11, 24, 15, 15, 25, 21, P.copperTrim, 'brass');

  // 5. Left-Front Oak Leather-Draping Rack & Folded Cured Hides (x = 8..18, z = 30..49, y = 4..20)
  fillBox(g, 9, 4, 31, 11, 16, 33, P.oakDark, 'timber');
  fillBox(g, 9, 4, 46, 11, 16, 48, P.oakDark, 'timber');
  fillBox(g, 15, 4, 31, 17, 16, 33, P.oakDark, 'timber');
  fillBox(g, 15, 4, 46, 17, 16, 48, P.oakDark, 'timber');
  fillBox(g, 8, 16, 30, 18, 17, 49, P.oakMid, 'timber');
  // Pure hard-voxel neatly folded cured hides stacked on the draping horse
  fillBox(g, 9, 18, 32, 17, 19, 47, P.hideRusset, 'fur');
  fillBox(g, 10, 20, 34, 16, 21, 45, P.hideSaddle, 'fur');
  fillBox(g, 11, 22, 36, 15, 22, 43, P.hideRawTan, 'fur');

  // 6. Workshop Night-Illumination Fixtures (visible from Front, Back, AND Side/Night)
  // Fixture A: Right-rear iron & oak lantern gallows post arching forward with suspended work lantern
  fillBox(g, 76, 4, 12, 81, 8, 17, P.stoneLight, 'ashlar');
  fillBox(g, 77, 9, 13, 80, 66, 16, P.oakDark, 'timber');
  fillBox(g, 76, 22, 12, 81, 24, 17, P.ironDark, 'iron');
  fillBox(g, 76, 48, 12, 81, 50, 17, P.ironDark, 'iron');
  // Horizontal iron gallows jib arm reaching to (72, 65, 24)
  fillBox(g, 71, 64, 14, 80, 66, 16, P.ironDark, 'iron');
  fillBox(g, 71, 64, 15, 73, 66, 25, P.ironDark, 'iron');
  // Diagonal iron brace strut
  for (let i = 0; i <= 7; i++) {
    fillBox(g, 72, 57 + i, 16 + i, 73, 58 + i, 17 + i, P.ironMid, 'forged_metal');
  }
  // Suspended brass-and-iron workshop work lantern at (72, 53..63, 24)
  fillBox(g, 71, 62, 23, 73, 64, 25, P.brassGold, 'brass');
  fillBox(g, 69, 60, 21, 75, 61, 27, P.ironDark, 'iron');
  for (const [lx, lz] of [[69, 21], [75, 21], [69, 27], [75, 27]]) {
    fillBox(g, lx, 54, lz, lx, 59, lz, P.ironMid, 'forged_metal');
  }
  fillBox(g, 69, 52, 21, 75, 53, 27, P.brassGold, 'brass');
  // Flush-connected 3x4x3 emissive_glow core inside overhead lantern
  fillBox(g, 71, 54, 23, 73, 58, 25, P.lampAmber, 'emissive_glow');
  fillBox(g, 71, 55, 23, 73, 57, 25, P.lampCore, 'emissive_glow');

  // Fixture B: Left A-frame top inspection lamp perched above left bearing cap (x = 21..25, y = 47..54, z = 28..32)
  fillBox(g, 21, 47, 28, 25, 48, 32, P.ironDark, 'iron');
  for (const [lx, lz] of [[21, 28], [25, 28], [21, 32], [25, 32]]) {
    fillBox(g, lx, 49, lz, lx, 52, lz, P.ironMid, 'forged_metal');
  }
  fillBox(g, 21, 53, 28, 25, 54, 32, P.brassGold, 'brass');
  fillBox(g, 22, 49, 29, 24, 52, 31, P.lampAmber, 'emissive_glow');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.64,
    metalness: 0.44,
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

function buildTanningDrumGrid() {
  // Massive horizontal staved-oak tanning tumbler drum (length 38 along X, radius 16 in YZ)
  // Includes forged-iron barrel hoops, bolted +Z inspection hatch, axle stubs, and +X bull gear ring!
  const sg = new VoxelCraftGrid(42, 38, 38, { voxelSizeMeters: VS });
  const cy = 18.5;
  const cz = 18.5;

  // Central iron axle extending through both A-frame bearings (x = 0..41)
  fillBox(sg, 0, 17, 17, 41, 20, 20, P.steelBright, 'forged_metal');

  // Main staved oak barrel cylinder (x = 4..35)
  for (let x = 4; x <= 35; x++) {
    const isEndHead = x === 4 || x === 35;
    const isHoop = x === 6 || x === 14 || x === 25 || x === 33;
    const rMax = isHoop ? 16.5 : 15.6;
    for (let y = 1; y < 37; y++) {
      for (let z = 1; z < 37; z++) {
        const d = Math.hypot(y - cy, z - cz);
        if (isEndHead && d <= 15.2) {
          const isStaveSeam = Math.abs(y - cy) % 4 < 0.7;
          setCell(sg, x, y, z, isStaveSeam ? P.oakDark : P.oakMid, 'timber');
        } else if (!isEndHead && d >= 13.0 && d <= rMax) {
          if (isHoop && d >= 15.2) {
            setCell(sg, x, y, z, P.ironDark, 'iron');
          } else {
            const ang = Math.atan2(y - cy, z - cz);
            const staveIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
            setCell(sg, x, y, z, staveIdx % 2 === 0 ? P.oakWarm : P.oakLight, 'timber');
          }
        }
      }
    }
  }

  // Bolted inspection hatch door on +Z side of barrel (x = 15..24, y = 14..23, z = 34..36)
  fillBox(sg, 15, 14, 34, 24, 23, 35, P.ironDark, 'iron');
  fillBox(sg, 16, 15, 34, 23, 22, 35, P.oakDark, 'timber');
  fillBox(sg, 15, 18, 35, 24, 19, 36, P.ironMid, 'forged_metal');
  setCell(sg, 16, 18, 36, P.brassGold, 'brass');
  setCell(sg, 23, 18, 36, P.brassGold, 'brass');

  // Large toothed cast-iron bull gear ring mounted on +X end (x = 36..38, radius 18)
  for (let y = 0; y < 38; y++) {
    for (let z = 0; z < 38; z++) {
      const d = Math.hypot(y - cy, z - cz);
      const ang = Math.atan2(y - cy, z - cz);
      const tooth = Math.sin(ang * 18) > 0.2;
      if (d >= 14.2 && d <= (tooth ? 18.2 : 16.4)) {
        fillBox(sg, 36, y, z, 38, y, z, d > 16.4 ? P.steelBright : P.ironDark, d > 16.4 ? 'forged_metal' : 'iron');
      } else if (d < 14.2 && (Math.abs(y - cy) <= 1.2 || Math.abs(z - cz) <= 1.2)) {
        fillBox(sg, 37, y, z, 37, y, z, P.ironMid, 'forged_metal');
      }
    }
  }
  return sg;
}

function buildPinionGearGrid() {
  // Small meshing forged-iron pinion gear (radius 6)
  const sg = new VoxelCraftGrid(4, 14, 14, { voxelSizeMeters: VS });
  const c = 6.5;
  for (let y = 0; y < 14; y++) {
    for (let z = 0; z < 14; z++) {
      const d = Math.hypot(y - c, z - c);
      const ang = Math.atan2(y - c, z - c);
      const tooth = Math.sin(ang * 10) > 0.15;
      if (d <= (tooth ? 6.4 : 5.0)) {
        const col = d <= 2.0 ? P.brassGold : d > 5.0 ? P.steelBright : P.ironDark;
        const mat = d <= 2.0 ? 'brass' : d > 5.0 ? 'forged_metal' : 'iron';
        fillBox(sg, 0, y, z, 3, y, z, col, mat);
      }
    }
  }
  return sg;
}

function buildCrankFlywheelGrid() {
  // Spoked cast-iron handwheel with turned oak crank handle
  const sg = new VoxelCraftGrid(6, 18, 18, { voxelSizeMeters: VS });
  const c = 8.5;
  for (let y = 0; y < 18; y++) {
    for (let z = 0; z < 18; z++) {
      const d = Math.hypot(y - c, z - c);
      if ((d >= 6.4 && d <= 8.4) || d <= 2.4 || (d < 6.8 && (Math.abs(y - c) <= 1.0 || Math.abs(z - c) <= 1.0))) {
        fillBox(sg, 0, y, z, 2, y, z, d <= 2.4 ? P.brassGold : P.ironDark, d <= 2.4 ? 'brass' : 'iron');
      }
    }
  }
  // Turned oak operator crank handle projecting outward (+X)
  fillBox(sg, 2, 15, 8, 5, 16, 9, P.oakWarm, 'timber');
  setCell(sg, 5, 15, 8, P.brassGold, 'brass');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildTumblerFrameGeometry(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 storm-glass panes on the suspended overhead workshop lantern (72, 54..59, 24)
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'workshop_lantern_glass_front',
      position: Object.freeze([toX(72), toY(56.5), toZ(27.2)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'workshop_lantern_glass_rear',
      position: Object.freeze([toX(72), toY(56.5), toZ(20.8)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'workshop_lantern_glass_west',
      position: Object.freeze([toX(68.8), toY(56.5), toZ(24)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'workshop_lantern_glass_east',
      position: Object.freeze([toX(75.2), toY(56.5), toZ(24)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.36,
    }),
  ]);

  const pivotDrumObj = { x: toX(DRUM_X), y: toY(DRUM_Y), z: toZ(DRUM_Z) };
  const pivotPinionObj = { x: toX(61), y: toY(26), z: toZ(42) };
  const pivotWheelObj = { x: toX(75), y: toY(26), z: toZ(42) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([pivotDrumObj.x, pivotDrumObj.y, pivotDrumObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([pivotPinionObj.x, pivotPinionObj.y, pivotPinionObj.z]) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze([pivotWheelObj.x, pivotWheelObj.y, pivotWheelObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.38,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const drumNode = buildKineticSubNode(DRUM_NODE, buildTanningDrumGrid(), pivotDrumObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'center',
  });
  const pinionNode = buildKineticSubNode(PINION_NODE, buildPinionGearGrid(), pivotPinionObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'center',
  });
  const wheelNode = buildKineticSubNode(WHEEL_NODE, buildCrankFlywheelGrid(), pivotWheelObj, lodLevel, {
    alignX: 'left',
    alignY: 'center',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    drumNode,
    pinionNode,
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
