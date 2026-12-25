/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_bluestone_low_bollard.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c10_urban_streets_lanterns_and_clutter`:
 * `c10_urb_bluestone_low_bollard` (青石矮灯柱 / Carved Bluestone Lantern Bollard).
 *
 * Pure deterministic hard-voxel street lantern bollard (zero fluid/cloth/hybrid flora channels):
 * - Grounded stepped octagonal bluestone base (`groundOffsetY = 0`) carved with lotus-petal
 *   moldings, subtle damp moss tufts, and a cloud-scroll relief pedestal shaft.
 * - Four-sided pierced firebox lantern chamber with chamfered stone mullions, forged-iron grille
 *   bars, 4 recessed leaded-glass wind panes (`glassPanes`), and a central brass-saucer tallow
 *   candle crowned by a flush-connected `4x5x4` `emissive_glow` flame core visible from all
 *   cardinal and night angles.
 * - Moss-dusted sloped octagonal bluestone roof cap with upturned corner eaves and a hammered
 *   bronze lotus-bud finial.
 * - Two separable pivot-centered kinetic sub-meshes (`position: {x, y, z}` object, zero
 *   double-offset): hinged front bronze wind-shutter latch (`mode: 'actuator', travel: 'rotate'`)
 *   and hinged top copper draft cap (`mode: 'actuator', travel: 'rotate'`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_bluestone_low_bollard';

const VS = 0.02; // 50 voxels/m (strictly within 0.02m furnishing ceiling, human-scale waist-high bollard ~1.12m tall)
const DESIGN_VS = 0.025;
const VSCALE = DESIGN_VS / VS; // 1.25
const sLo = (v) => Math.round(v * VSCALE);
const sHi = (v) => Math.max(sLo(v), Math.round((v + 1) * VSCALE) - 1);

const W = Math.round(36 * VSCALE); // 45 voxels -> 0.90m
const H = Math.round(56 * VSCALE); // 70 voxels -> 1.40m
const D = Math.round(36 * VSCALE); // 45 voxels -> 0.90m

const MID_X = 18;
const MID_Z = 18;
const CX = 18;
const CZ = 18;

const SHUTTER_NODE = 'bollard_wind_shutter';
const CAP_NODE = 'bollard_copper_cap';

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * DESIGN_VS),
    y: r4(vy * DESIGN_VS),
    z: r4((vz - CZ) * DESIGN_VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * DESIGN_VS),
    r4(vy * DESIGN_VS),
    r4((vz - CZ) * DESIGN_VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_bollard_light',
    role: 'light',
    label: '点亮或熄灭青石矮灯柱防风牛油烛芯',
    approachLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 18) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 28, MID_Z + 7) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 22) }),
  }),
  Object.freeze({
    id: 'sock_wind_shutter',
    role: 'control',
    label: '拨开青铜防风火窗小门修剪烛芯',
    approachLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 18) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X - 4, 27, MID_Z + 7) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 22) }),
  }),
  Object.freeze({
    id: 'sock_copper_vent_cap',
    role: 'control',
    label: '掀启顶部红铜排烟风门调节火窗抽风',
    approachLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 18) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 44, MID_Z + 2) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, 0, MID_Z + 22) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'c10_family_street_lanterns_awnings',
  variantId: 'p5f_bluestone_low_bollard',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SHUTTER_NODE,
    node: SHUTTER_NODE,
    label: '正门青铜防风火窗铰接风门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([0, 1.35]),
    speed: 2.2,
    phase: 0.0,
    pivot: staticVec3(MID_X - 4, 27, MID_Z + 7),
  }),
  Object.freeze({
    id: CAP_NODE,
    node: CAP_NODE,
    label: '顶盖红铜排烟风门铜盖',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    range: Object.freeze([0, 0.78]),
    speed: 1.8,
    phase: 0.0,
    pivot: staticVec3(MID_X, 44, MID_Z - 2),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bollard_light',
      kind: 'light',
      socket: 'sock_bollard_light',
      at: staticVec3(MID_X, 28, MID_Z + 7),
    }),
    Object.freeze({
      id: 'port_wind_shutter',
      kind: 'control',
      socket: 'sock_wind_shutter',
      node: SHUTTER_NODE,
      at: staticVec3(MID_X - 4, 27, MID_Z + 7),
    }),
    Object.freeze({
      id: 'port_copper_vent_cap',
      kind: 'control',
      socket: 'sock_copper_vent_cap',
      node: CAP_NODE,
      at: staticVec3(MID_X, 44, MID_Z - 2),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '青石矮灯柱',
  nameEn: 'Carved Bluestone Lantern Bollard',
  category: 'furnishing',
  familyId: 'c10_family_street_lanterns_awnings',
  variantId: 'p5f_bluestone_low_bollard',
  functionalSlotType: 'lighting',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  bluestoneDeep: paint('ashlar', 0x45505e),
  bluestoneMid: paint('ashlar', 0x677485),
  bluestoneLight: paint('ashlar', 0x919ead),
  bluestonePale: paint('ashlar', 0xb6c0cc),
  slateRoof: paint('tile', 0x3b4754),
  mossDeep: paint('plaster', 0x425e35),
  mossLight: paint('plaster', 0x64854a),
  tallowCream: paint('plaster', 0xede5cf),
  ironDark: paint('metal', 0x2a2f36),
  ironMid: paint('metal', 0x4a525e),
  bronzeMid: paint('metal', 0x916c34),
  brassGold: paint('metal', 0xd8aa42),
  copperMid: paint('metal', 0xb0633b),
  copperPatina: paint('metal', 0x4c8277),
  flameAmber: paint('glaze', 0xffb838),
  flameCore: paint('glaze', 0xfff0a8),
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
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  const ax = Math.max(0, sLo(rx));
  const bx = Math.min(g.dimX - 1, sHi(rx));
  const ay = Math.max(0, sLo(ry));
  const by = Math.min(g.dimY - 1, sHi(ry));
  const az = Math.max(0, sLo(rz));
  const bz = Math.min(g.dimZ - 1, sHi(rz));
  for (let iy = ay; iy <= by; iy += 1) {
    for (let iz = az; iz <= bz; iz += 1) {
      for (let ix = ax; ix <= bx; ix += 1) {
        const col = evalColor(color, ix, iy, iz);
        if (mat) {
          g.set(ix, iy, iz, col, mat);
        } else {
          g.set(ix, iy, iz, col);
        }
      }
    }
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, color, mat = null) {
  const ax = Math.max(0, sLo(Math.round(Math.min(x0, x1))));
  const bx = Math.min(g.dimX - 1, sHi(Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, sLo(Math.round(Math.min(y0, y1))));
  const by = Math.min(g.dimY - 1, sHi(Math.round(Math.max(y0, y1))));
  const az = Math.max(0, sLo(Math.round(Math.min(z0, z1))));
  const bz = Math.min(g.dimZ - 1, sHi(Math.round(Math.max(z0, z1))));
  if (ax > bx || ay > by || az > bz) return;
  if (mat) {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  } else {
    g.box(ax, ay, az, bx, by, bz, color);
  }
}

function fillOctagon(g, cx, cz, y0, y1, radius, color, mat = 'ashlar') {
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

function buildBollardGeometry(g) {
  // 1. Grounded Stepped Octagonal Bluestone Plinth (y = 0..7)
  fillOctagon(g, MID_X, MID_Z, 0, 2, 12, P.bluestoneDeep, 'ashlar');
  fillOctagon(g, MID_X, MID_Z, 3, 4, 10, P.bluestoneMid, 'ashlar');
  // Sculpted lotus-petal relief collar (y = 5..6)
  for (let z = MID_Z - 9; z <= MID_Z + 9; z++) {
    const dz = Math.abs(z - MID_Z);
    for (let x = MID_X - 9; x <= MID_X + 9; x++) {
      const dx = Math.abs(x - MID_X);
      if (dx + dz <= 13) {
        const isPetalEdge = (dx + dz) >= 11 && ((x + z) % 2 === 0);
        setCell(g, x, 5, z, isPetalEdge ? P.bluestonePale : P.bluestoneLight, 'ashlar');
        setCell(g, x, 6, z, isPetalEdge ? P.bluestoneLight : P.bluestoneMid, 'ashlar');
      }
    }
  }
  // Damp basal moss accents tucked onto plinth bevel (y = 2..3)
  setCell(g, MID_X - 10, 3, MID_Z - 4, P.mossDeep, 'foliage');
  setCell(g, MID_X - 11, 2, MID_Z - 3, P.mossLight, 'foliage');
  setCell(g, MID_X + 10, 3, MID_Z + 5, P.mossDeep, 'foliage');
  setCell(g, MID_X + 11, 2, MID_Z + 4, P.mossLight, 'foliage');
  setCell(g, MID_X - 5, 3, MID_Z + 10, P.mossDeep, 'foliage');
  // Bronze drainage ring (y = 7)
  fillOctagon(g, MID_X, MID_Z, 7, 7, 8, P.bronzeMid, 'brass');

  // 2. Carved Cloud-Water Relief Pedestal Shaft (y = 8..17)
  fillOctagon(g, MID_X, MID_Z, 8, 17, 7, P.bluestoneMid, 'ashlar');
  for (let y = 9; y <= 16; y++) {
    // Corner pale-bluestone flutes
    for (const sx of [-5, 5]) {
      for (const sz of [-5, 5]) {
        setCell(g, MID_X + sx, y, MID_Z + sz, P.bluestonePale, 'ashlar');
      }
    }
    // Carved cloud-scroll recessed relief on all 4 cardinal faces
    if (y === 11 || y === 14) {
      for (let d = -3; d <= 3; d += 2) {
        setCell(g, MID_X + d, y, MID_Z + 7, P.bluestoneDeep, 'ashlar');
        setCell(g, MID_X + d, y, MID_Z - 7, P.bluestoneDeep, 'ashlar');
        setCell(g, MID_X + 7, y, MID_Z + d, P.bluestoneDeep, 'ashlar');
        setCell(g, MID_X - 7, y, MID_Z + d, P.bluestoneDeep, 'ashlar');
      }
    }
  }

  // 3. Flared Lotus Lantern Tray & Ledge (y = 18..20)
  fillOctagon(g, MID_X, MID_Z, 18, 18, 9, P.bluestoneLight, 'ashlar');
  fillOctagon(g, MID_X, MID_Z, 19, 20, 10, P.bluestonePale, 'ashlar');
  // Upturned corner lotus spurs
  for (const sx of [-9, 9]) {
    for (const sz of [-5, 5]) {
      setCell(g, MID_X + sx, 21, MID_Z + sz, P.bluestoneLight, 'ashlar');
    }
  }
  for (const sx of [-5, 5]) {
    for (const sz of [-9, 9]) {
      setCell(g, MID_X + sx, 21, MID_Z + sz, P.bluestoneLight, 'ashlar');
    }
  }

  // 4. Pierced Four-Sided Firebox Chamber (y = 21..34)
  // Four stout corner mullions supporting roof cap (leaving wide pierced windows on +Z, -Z, +X, -X)
  const mullions = [
    [-6, -6],
    [6, -6],
    [-6, 6],
    [6, 6],
  ];
  for (const [dx, dz] of mullions) {
    fillBox(g, MID_X + dx - 1, 21, MID_Z + dz - 1, MID_X + dx + 1, 34, MID_Z + dz + 1, P.bluestoneLight, 'ashlar');
    setCell(g, MID_X + dx, 22, MID_Z + dz, P.bronzeMid, 'brass');
    setCell(g, MID_X + dx, 33, MID_Z + dz, P.bronzeMid, 'brass');
  }
  // Forged-iron upper & lower window frames + side guard bars on rear/west/east (front +Z has kinetic shutter!)
  fillBox(g, MID_X - 6, 21, MID_Z - 6, MID_X + 6, 21, MID_Z + 6, P.ironDark, 'iron');
  fillBox(g, MID_X - 6, 34, MID_Z - 6, MID_X + 6, 34, MID_Z + 6, P.ironDark, 'iron');
  g.clearBox(sLo(MID_X - 4), sLo(22), sLo(MID_Z - 4), sHi(MID_X + 4), sHi(33), sHi(MID_Z + 4));
  // Vertical iron wind-guard mullions on -Z, -X, +X faces
  fillBox(g, MID_X, 22, MID_Z - 6, MID_X, 33, MID_Z - 6, P.ironMid, 'iron');
  fillBox(g, MID_X - 6, 22, MID_Z, MID_X - 6, 33, MID_Z, P.ironMid, 'iron');
  fillBox(g, MID_X + 6, 22, MID_Z, MID_X + 6, 33, MID_Z, P.ironMid, 'iron');

  // Brass candle saucer + tallow candle + blazing 4x5x4 emissive_rune flame core (zero detached voxels)
  fillBox(g, MID_X - 3, 21, MID_Z - 3, MID_X + 3, 22, MID_Z + 3, P.brassGold, 'brass');
  fillBox(g, MID_X - 2, 23, MID_Z - 2, MID_X + 2, 26, MID_Z + 2, P.tallowCream, 'plaster');
  fillBox(g, MID_X - 2, 27, MID_Z - 2, MID_X + 1, 31, MID_Z + 1, P.flameAmber, 'emissive_rune');
  fillBox(g, MID_X - 1, 28, MID_Z - 1, MID_X + 1, 30, MID_Z + 1, P.flameCore, 'emissive_rune');

  // 5. Moss-Capped Sloped Bluestone Pagoda Roof Cap (y = 35..44)
  fillOctagon(g, MID_X, MID_Z, 35, 36, 12, P.bluestoneMid, 'ashlar');
  // Upturned corner eave tips
  for (const sx of [-11, 11]) {
    for (const sz of [-5, 5]) {
      setCell(g, MID_X + sx, 37, MID_Z + sz, P.bluestoneLight, 'ashlar');
    }
  }
  for (const sx of [-5, 5]) {
    for (const sz of [-11, 11]) {
      setCell(g, MID_X + sx, 37, MID_Z + sz, P.bluestoneLight, 'ashlar');
    }
  }
  // Stepped sloped roof pyramid with sculpted pure-voxel moss patches
  for (let h = 0; h < 8; h++) {
    const y = 37 + h;
    const r = Math.max(4, 11 - h);
    const cut = Math.round(r * 1.42);
    for (let z = MID_Z - r; z <= MID_Z + r; z++) {
      const dz = Math.abs(z - MID_Z);
      for (let x = MID_X - r; x <= MID_X + r; x++) {
        const dx = Math.abs(x - MID_X);
        if (dx + dz <= cut) {
          const isHip = Math.abs(dx - dz) <= 1;
          const isMossPatch = !isHip && ((x < MID_X - 1 && z < MID_Z + 1 && (x + z + h) % 3 === 0) || (x > MID_X + 2 && z < MID_Z - 1 && (x + h) % 2 === 0));
          const col = isHip ? P.bluestonePale : isMossPatch ? (h % 2 === 0 ? P.mossDeep : P.mossLight) : P.slateRoof;
          const mat = isHip ? 'ashlar' : isMossPatch ? 'foliage' : 'tile';
          setCell(g, x, y, z, col, mat);
        }
      }
    }
  }
  // Copper flue vent collar at y = 44 (supports kinetic copper vent cap)
  fillBox(g, MID_X - 3, 44, MID_Z - 3, MID_X + 3, 44, MID_Z + 3, P.copperMid, 'brass');
  fillBox(g, MID_X - 2, 44, MID_Z - 2, MID_X + 2, 44, MID_Z + 2, P.copperPatina, 'brass');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.58,
    metalness: 0.52,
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

function buildWindShutterGrid() {
  // Hinged cast-bronze open-lattice wind-shutter frame (leaves candle visible!)
  const sg = new VoxelCraftGrid(Math.round(9 * VSCALE), Math.round(12 * VSCALE), Math.round(2 * VSCALE), { voxelSizeMeters: VS });
  fillBox(sg, 0, 0, 0, 8, 1, 1, P.bronzeMid, 'brass');
  fillBox(sg, 0, 10, 0, 8, 11, 1, P.bronzeMid, 'brass');
  fillBox(sg, 0, 0, 0, 1, 11, 1, P.ironDark, 'iron');
  fillBox(sg, 7, 0, 0, 8, 11, 1, P.bronzeMid, 'brass');
  // Central thin lattice cross
  fillBox(sg, 4, 2, 0, 4, 9, 1, P.brassGold, 'brass');
  // Small latch pull handle on right stile
  setCell(sg, 8, 6, 1, P.brassGold, 'brass');
  return sg;
}

function buildCopperCapGrid() {
  // Hinged hammered-copper vent cap with lotus-bud finial
  const sg = new VoxelCraftGrid(Math.round(8 * VSCALE), Math.round(6 * VSCALE), Math.round(8 * VSCALE), { voxelSizeMeters: VS });
  fillBox(sg, 0, 0, 0, 7, 1, 7, P.copperMid, 'brass');
  fillBox(sg, 1, 2, 1, 6, 2, 6, P.copperPatina, 'brass');
  fillBox(sg, 2, 3, 2, 5, 3, 5, P.brassGold, 'brass');
  fillBox(sg, 3, 4, 3, 4, 5, 4, P.brassGold, 'brass');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildBollardGeometry(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx * VSCALE - occ.cx) * VS);
  const toY = (vy) => r4((vy * VSCALE - occ.minY) * VS);
  const toZ = (vz) => r4((vz * VSCALE - occ.cz) * VS);

  // 4 leaded-glass wind-shield panes set inside the pierced firebox openings
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'firebox_glass_front',
      position: Object.freeze([toX(MID_X), toY(27.5), toZ(MID_Z + 5.5)]),
      size: Object.freeze([0.2, 0.28]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b6,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'firebox_glass_rear',
      position: Object.freeze([toX(MID_X), toY(27.5), toZ(MID_Z - 5.5)]),
      size: Object.freeze([0.2, 0.28]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b6,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'firebox_glass_west',
      position: Object.freeze([toX(MID_X - 5.5), toY(27.5), toZ(MID_Z)]),
      size: Object.freeze([0.2, 0.28]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xffe8b6,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'firebox_glass_east',
      position: Object.freeze([toX(MID_X + 5.5), toY(27.5), toZ(MID_Z)]),
      size: Object.freeze([0.2, 0.28]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xffe8b6,
      opacity: 0.36,
    }),
  ]);

  const pivotShutterObj = { x: toX(MID_X - 4), y: toY(27.5), z: toZ(MID_Z + 6.8) };
  const pivotCapObj = { x: toX(MID_X), y: toY(44.5), z: toZ(MID_Z - 2.5) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([pivotShutterObj.x, pivotShutterObj.y, pivotShutterObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([pivotCapObj.x, pivotCapObj.y, pivotCapObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.74,
    metalness: 0.32,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const shutterNode = buildKineticSubNode(SHUTTER_NODE, buildWindShutterGrid(), pivotShutterObj, lodLevel, {
    alignX: 'left',
    alignY: 'center',
    alignZ: 'center',
  });
  const capNode = buildKineticSubNode(CAP_NODE, buildCopperCapGrid(), pivotCapObj, lodLevel, {
    alignX: 'center',
    alignY: 'bottom',
    alignZ: 'back',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    shutterNode,
    capNode,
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
