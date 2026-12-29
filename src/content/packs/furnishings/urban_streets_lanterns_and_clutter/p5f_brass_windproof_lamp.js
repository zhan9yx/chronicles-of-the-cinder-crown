/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_brass_windproof_lamp.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c10_urban_streets_lanterns_and_clutter`:
 * `c10_urb_brass_windproof_lamp` (黄铜防风马灯 / Brass-Hooded Corner Storm Lamp).
 *
 * Pure deterministic hard-voxel street storm lantern (zero fluid/cloth/hybrid flora channels):
 * - Grounded chamfered granite curb plinth (`groundOffsetY = 0`) bolted to a stout iron-banded
 *   oak corner post with brass rivet collars and a flared iron lamp cradle.
 * - Octagonal burnished-brass oil reservoir tank with side filler spout, crowned by a wrought-iron
 *   cross-guard protective cage, 4 storm-glass panes (`glassPanes`), and a brass wick burner
 *   supporting a flush-connected `4x6x4` `emissive_glow` flame core clearly visible from front,
 *   back, and side night angles.
 * - Double-tier brass windproof chimney hood with rain-deflector brim, baffled exhaust collar,
 *   and cast-brass top ring eye.
 * - Three separable pivot-centered kinetic sub-meshes (`position: {x, y, z}` object, zero
 *   double-offset): arched brass bail handle (`mode: 'oscillate'`), knurled side oil-wick knob
 *   (`mode: 'rotate'`), and hinged front storm-cage access door (`mode: 'actuator', travel: 'rotate'`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_brass_windproof_lamp';

const VS = 0.025; // 40 voxels/m (~1.55m corner storm lamp post)
const W = 36; // 0.90m
const H = 68; // 1.70m
const D = 36; // 0.90m

const MID_X = 18;
const MID_Z = 18;
const CX = 18;
const CZ = 18;

const BAIL_NODE = 'lamp_bail_handle';
const KNOB_NODE = 'lamp_wick_knob';
const DOOR_NODE = 'lamp_glass_door';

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
    id: 'sock_storm_lamp_light',
    role: 'light',
    label: '点燃或熄灭黄铜防风马灯油灯芯',
    approachLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 18) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 40, MID_Z + 7) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 22) }),
  }),
  Object.freeze({
    id: 'sock_wick_knob',
    role: 'control',
    label: '旋动侧方黄铜油门旋钮调节火焰大小',
    approachLocal: Object.freeze({ position: staticPos(MID_X + 16, 0, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X + 8, 31, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X + 20, 0, MID_Z) }),
  }),
  Object.freeze({
    id: 'sock_lamp_glass_door',
    role: 'control',
    label: '开启正面熟铁防撞格栅玻璃小门添油剪芯',
    approachLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 18) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X - 4, 41, MID_Z + 7) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 22) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'c10_family_street_lanterns_awnings',
  variantId: 'p5f_brass_windproof_lamp',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BAIL_NODE,
    node: BAIL_NODE,
    label: '顶部黄铜弓形防风提梁',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    range: Object.freeze([-0.22, 0.22]),
    speed: 0.9,
    phase: 0.0,
    pivot: staticVec3(MID_X, 52, MID_Z),
  }),
  Object.freeze({
    id: KNOB_NODE,
    node: KNOB_NODE,
    label: '黄铜油壶侧置调火油门旋钮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.4,
    phase: 0.2,
    pivot: staticVec3(MID_X + 8, 31, MID_Z),
  }),
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '正门铰接熟铁防风玻璃门框',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([0, 1.35]),
    speed: 2.2,
    phase: 0.0,
    pivot: staticVec3(MID_X - 4, 41, MID_Z + 7),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_storm_lamp_light',
      kind: 'light',
      socket: 'sock_storm_lamp_light',
      at: staticVec3(MID_X, 40, MID_Z + 7),
    }),
    Object.freeze({
      id: 'port_wick_knob',
      kind: 'control',
      socket: 'sock_wick_knob',
      node: KNOB_NODE,
      at: staticVec3(MID_X + 8, 31, MID_Z),
    }),
    Object.freeze({
      id: 'port_lamp_glass_door',
      kind: 'control',
      socket: 'sock_lamp_glass_door',
      node: DOOR_NODE,
      at: staticVec3(MID_X - 4, 41, MID_Z + 7),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '黄铜防风马灯',
  nameEn: 'Brass-Hooded Corner Storm Lamp',
  category: 'furnishing',
  familyId: 'c10_family_street_lanterns_awnings',
  variantId: 'p5f_brass_windproof_lamp',
  functionalSlotType: 'lighting',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  stoneDark: paint('ashlar', 0x525860),
  stoneMid: paint('ashlar', 0x6f767f),
  stoneLight: paint('ashlar', 0x959ca6),
  oakDark: paint('timber', 0x4d321d),
  oakMid: paint('timber', 0x764f30),
  oakWarm: paint('timber', 0x936640),
  ironDark: paint('metal', 0x22262d),
  ironMid: paint('metal', 0x3f4653),
  brassDeep: paint('metal', 0x986f22),
  brassMid: paint('metal', 0xc89935),
  brassBright: paint('metal', 0xebb94d),
  copperAccent: paint('metal', 0xb6693d),
  flameOuter: paint('glaze', 0xf69628),
  flameCore: paint('glaze', 0xfff3b8),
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

function fillOctagon(g, cx, cz, y0, y1, radius, color, mat = null) {
  const cut = Math.round(radius * 1.42);
  for (let y = y0; y <= y1; y++) {
    for (let z = cz - radius; z <= cz + radius; z++) {
      const dz = Math.abs(z - cz);
      for (let x = cx - radius; x <= cx + radius; x++) {
        const dx = Math.abs(x - cx);
        if (dx + dz <= cut) {
          setCell(g, x, y, z, color, mat);
        }
      }
    }
  }
}

function buildStormLampGeometry(g) {
  // 1. Grounded Chamfered Granite Curb Plinth (y = 0..5)
  fillOctagon(g, MID_X, MID_Z, 0, 2, 10, P.stoneDark, 'ashlar');
  fillOctagon(g, MID_X, MID_Z, 3, 4, 8, P.stoneMid, 'ashlar');
  fillOctagon(g, MID_X, MID_Z, 5, 5, 7, P.stoneLight, 'ashlar');
  // Four wrought-iron post-shoe anchor brackets bolted to stone plinth (y = 4..8)
  for (const [dx, dz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
    fillBox(g, MID_X + dx - 1, 4, MID_Z + dz - 1, MID_X + dx + 1, 8, MID_Z + dz + 1, P.ironDark, 'forged_metal');
    setCell(g, MID_X + dx, 6, MID_Z + dz, P.brassBright, 'brass');
  }

  // 2. Stout Iron-Banded Oak Corner Post (y = 6..25)
  fillOctagon(g, MID_X, MID_Z, 6, 25, 5, P.oakMid, 'timber');
  for (let y = 7; y <= 24; y++) {
    for (const [dx, dz] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) {
      setCell(g, MID_X + dx, y, MID_Z + dz, y % 3 === 0 ? P.oakDark : P.oakWarm, 'timber');
    }
  }
  // Two riveted wrought-iron reinforcement bands around oak post
  for (const bandY of [11, 20]) {
    fillOctagon(g, MID_X, MID_Z, bandY, bandY + 1, 6, P.ironDark, 'forged_metal');
    setCell(g, MID_X + 6, bandY, MID_Z, P.brassBright, 'brass');
    setCell(g, MID_X - 6, bandY, MID_Z, P.brassBright, 'brass');
    setCell(g, MID_X, bandY, MID_Z + 6, P.brassBright, 'brass');
    setCell(g, MID_X, bandY, MID_Z - 6, P.brassBright, 'brass');
  }

  // 3. Flared Iron Lamp Cradle & Brass Oil Reservoir Tank (y = 26..33)
  fillOctagon(g, MID_X, MID_Z, 26, 27, 8, P.ironMid, 'forged_metal');
  fillOctagon(g, MID_X, MID_Z, 28, 28, 8, P.brassDeep, 'brass');
  fillOctagon(g, MID_X, MID_Z, 29, 31, 7, P.brassMid, 'brass');
  fillOctagon(g, MID_X, MID_Z, 32, 33, 6, P.brassBright, 'brass');
  // Side oil-filler neck with cap on -X face (x = 10..11, y = 30..32)
  fillBox(g, MID_X - 8, 30, MID_Z - 1, MID_X - 6, 32, MID_Z + 1, P.brassDeep, 'brass');
  fillBox(g, MID_X - 9, 32, MID_Z - 1, MID_X - 8, 33, MID_Z + 1, P.copperAccent, 'brass');
  // Wick-adjuster shaft on +X face supporting kinetic lamp_wick_knob
  fillBox(g, MID_X + 6, 30, MID_Z - 1, MID_X + 8, 32, MID_Z + 1, P.ironDark, 'forged_metal');

  // 4. Wrought-Iron Cross-Guard Cage & Luminous Storm Flame Chamber (y = 34..48)
  // Lower & upper forged-iron cage rings
  fillOctagon(g, MID_X, MID_Z, 34, 34, 7, P.ironDark, 'forged_metal');
  fillOctagon(g, MID_X, MID_Z, 48, 48, 7, P.ironDark, 'forged_metal');
  g.clearBox(MID_X - 4, 35, MID_Z - 4, MID_X + 4, 47, MID_Z + 4);

  // Four corner wrought-iron vertical cage struts (leaving wide unobstructed +Z/-Z/+X/-X sightlines)
  for (const [dx, dz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) {
    fillBox(g, MID_X + dx, 34, MID_Z + dz, MID_X + dx, 48, MID_Z + dz, P.ironDark, 'forged_metal');
    setCell(g, MID_X + dx, 41, MID_Z + dz, P.brassBright, 'brass');
  }
  // Mid-height wrought-iron cross-guard ring on rear/west/east (front +Z left clear for kinetic door!)
  fillBox(g, MID_X - 6, 41, MID_Z - 6, MID_X + 6, 41, MID_Z - 6, P.ironMid, 'iron');
  fillBox(g, MID_X - 6, 41, MID_Z - 6, MID_X - 6, 41, MID_Z + 6, P.ironMid, 'iron');
  fillBox(g, MID_X + 6, 41, MID_Z - 6, MID_X + 6, 41, MID_Z + 6, P.ironMid, 'iron');
  // Vertical iron wind-guard ribs on rear, west, east
  fillBox(g, MID_X, 34, MID_Z - 6, MID_X, 48, MID_Z - 6, P.ironMid, 'iron');
  fillBox(g, MID_X - 6, 34, MID_Z, MID_X - 6, 48, MID_Z, P.ironMid, 'iron');
  fillBox(g, MID_X + 6, 34, MID_Z, MID_X + 6, 48, MID_Z, P.ironMid, 'iron');

  // Brass wick burner cone + blazing 4x6x4 emissive_rune storm flame (flush-connected, zero detached voxels)
  fillBox(g, MID_X - 3, 34, MID_Z - 3, MID_X + 3, 35, MID_Z + 3, P.brassDeep, 'brass');
  fillBox(g, MID_X - 2, 36, MID_Z - 2, MID_X + 2, 36, MID_Z + 2, P.copperAccent, 'brass');
  fillBox(g, MID_X - 2, 37, MID_Z - 2, MID_X + 1, 42, MID_Z + 1, P.flameOuter, 'emissive_rune');
  fillBox(g, MID_X - 1, 38, MID_Z - 1, MID_X + 1, 41, MID_Z + 1, P.flameCore, 'emissive_rune');

  // 5. Double-Tier Brass Windproof Chimney Hood (y = 49..61)
  // Wide flared lower rain-deflector brim (y = 49..50)
  fillOctagon(g, MID_X, MID_Z, 49, 50, 10, P.brassMid, 'brass');
  fillOctagon(g, MID_X, MID_Z, 50, 50, 9, P.brassBright, 'brass');
  // Perforated hot-air draft collar with dark-iron wind baffles (y = 51..54)
  fillOctagon(g, MID_X, MID_Z, 51, 54, 5, P.brassDeep, 'brass');
  for (let y = 52; y <= 53; y++) {
    for (const [dx, dz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
      setCell(g, MID_X + dx, y, MID_Z + dz, P.ironDark, 'forged_metal');
    }
  }
  // Bail-handle mounting lugs at x = MID_X +- 6, y = 52
  fillBox(g, MID_X - 7, 51, MID_Z - 1, MID_X - 5, 53, MID_Z + 1, P.brassBright, 'brass');
  fillBox(g, MID_X + 5, 51, MID_Z - 1, MID_X + 7, 53, MID_Z + 1, P.brassBright, 'brass');

  // Upper storm rain-cap dome & brass hanging eye (y = 55..61)
  fillOctagon(g, MID_X, MID_Z, 55, 56, 8, P.brassMid, 'brass');
  fillOctagon(g, MID_X, MID_Z, 57, 58, 6, P.brassBright, 'brass');
  fillOctagon(g, MID_X, MID_Z, 59, 59, 4, P.copperAccent, 'brass');
  fillBox(g, MID_X - 1, 60, MID_Z - 1, MID_X + 1, 61, MID_Z + 1, P.brassBright, 'brass');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.45,
    metalness: 0.68,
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

function buildBailHandleGrid() {
  // Arched brass carrying bail handle spanning above the chimney hood
  const sg = new VoxelCraftGrid(18, 14, 2, { voxelSizeMeters: VS });
  // Left & right arms rising from ear pivots
  fillBox(sg, 0, 0, 0, 1, 10, 1, P.brassMid, 'brass');
  fillBox(sg, 16, 0, 0, 17, 10, 1, P.brassMid, 'brass');
  // Curved top handle bar
  fillBox(sg, 1, 10, 0, 3, 12, 1, P.brassBright, 'brass');
  fillBox(sg, 14, 10, 0, 16, 12, 1, P.brassBright, 'brass');
  fillBox(sg, 3, 12, 0, 14, 13, 1, P.brassBright, 'brass');
  // Central oak grip sleeve
  fillBox(sg, 6, 12, 0, 11, 13, 1, P.oakDark, 'timber');
  return sg;
}

function buildWickKnobGrid() {
  // Knurled brass oil-wick regulator thumbwheel
  const sg = new VoxelCraftGrid(3, 6, 6, { voxelSizeMeters: VS });
  fillBox(sg, 0, 2, 2, 1, 3, 3, P.ironDark, 'forged_metal');
  fillBox(sg, 1, 1, 1, 2, 4, 4, P.brassBright, 'brass');
  setCell(sg, 2, 0, 2, P.brassDeep, 'brass');
  setCell(sg, 2, 5, 3, P.brassDeep, 'brass');
  setCell(sg, 2, 2, 0, P.brassDeep, 'brass');
  setCell(sg, 2, 3, 5, P.brassDeep, 'brass');
  return sg;
}

function buildGlassDoorGrid() {
  // Hinged wrought-iron & brass open-frame front access door (leaves flame visible!)
  const sg = new VoxelCraftGrid(11, 13, 2, { voxelSizeMeters: VS });
  fillBox(sg, 0, 0, 0, 10, 1, 1, P.ironDark, 'forged_metal');
  fillBox(sg, 0, 11, 0, 10, 12, 1, P.ironDark, 'forged_metal');
  fillBox(sg, 0, 0, 0, 1, 12, 1, P.ironMid, 'iron');
  fillBox(sg, 9, 0, 0, 10, 12, 1, P.ironMid, 'iron');
  // Thin cross-guard wire
  fillBox(sg, 5, 2, 0, 5, 10, 1, P.brassMid, 'brass');
  fillBox(sg, 2, 6, 0, 8, 6, 1, P.brassMid, 'brass');
  // Brass thumb latch
  setCell(sg, 10, 6, 1, P.brassBright, 'brass');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildStormLampGeometry(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 storm-glass panes enclosing the flame chamber
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'storm_glass_front',
      position: Object.freeze([toX(MID_X), toY(41), toZ(MID_Z + 5.2)]),
      size: Object.freeze([0.2, 0.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0c2,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'storm_glass_rear',
      position: Object.freeze([toX(MID_X), toY(41), toZ(MID_Z - 5.2)]),
      size: Object.freeze([0.2, 0.32]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff0c2,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'storm_glass_west',
      position: Object.freeze([toX(MID_X - 5.2), toY(41), toZ(MID_Z)]),
      size: Object.freeze([0.2, 0.32]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xfff0c2,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'storm_glass_east',
      position: Object.freeze([toX(MID_X + 5.2), toY(41), toZ(MID_Z)]),
      size: Object.freeze([0.2, 0.32]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xfff0c2,
      opacity: 0.34,
    }),
  ]);

  const pivotBailObj = { x: toX(MID_X), y: toY(52), z: toZ(MID_Z) };
  const pivotKnobObj = { x: toX(MID_X + 8.5), y: toY(31), z: toZ(MID_Z) };
  const pivotDoorObj = { x: toX(MID_X - 5), y: toY(41), z: toZ(MID_Z + 6.5) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([pivotBailObj.x, pivotBailObj.y, pivotBailObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([pivotKnobObj.x, pivotKnobObj.y, pivotKnobObj.z]) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze([pivotDoorObj.x, pivotDoorObj.y, pivotDoorObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.55,
    metalness: 0.58,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const bailNode = buildKineticSubNode(BAIL_NODE, buildBailHandleGrid(), pivotBailObj, lodLevel, {
    alignX: 'center',
    alignY: 'bottom',
    alignZ: 'center',
  });
  const knobNode = buildKineticSubNode(KNOB_NODE, buildWickKnobGrid(), pivotKnobObj, lodLevel, {
    alignX: 'left',
    alignY: 'center',
    alignZ: 'center',
  });
  const doorNode = buildKineticSubNode(DOOR_NODE, buildGlassDoorGrid(), pivotDoorObj, lodLevel, {
    alignX: 'left',
    alignY: 'center',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    bailNode,
    knobNode,
    doorNode,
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
