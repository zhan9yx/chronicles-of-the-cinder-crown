/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/p5p_bamboo_crabpot_stack.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c10_coastal_saltmarsh_and_reefs`:
 * `c10_cst_bamboo_crabpot_stack` (竹编蟹笼堆 / Tidal Saltmarsh Stacked Bamboo Crab-Pot Traps).
 *
 * Pure deterministic hard-voxel coastal harbor prop (woven bamboo lattice traps, hemp binding
 * ropes, painted wooden marker buoys, salt-crusted pallet, dark-green sea-kelp clumps, scarlet
 * crab, seashells, and moisture-proof glass fishing lantern are all sculpted in pure solid hard
 * micro-voxels):
 * - Grounded salt-crusted driftwood timber pallet (`groundOffsetY = 0`) scattered with dried
 *   sea-salt patches, solid dark-green kelp fronds, and pearlescent seashells.
 * - Three stacked dome-arched woven bamboo crab-pot traps featuring open criss-cross yellow-brown
 *   bamboo lattice ribs, recessed inward-tapering funnel entrances, waxed hemp lashings, and a
 *   vivid scarlet large-clawed sea crab resting with seashells inside the front-left cage.
 * - Tilted weathered timber dock stake braced beside the stack, supporting a four-pane warm
 *   moisture-proof glass fishing lantern (`glassPanes: 4`, `emissive_glow` 4x5x4 flame core
 *   visible 360 degrees at night).
 * - Separable pivot-centered kinetic sub-mesh (`buoy_marker_cluster`, `mode: 'wind'`,
 *   `axis: [1, 0, 0]`, `position: {x, y, z}`, zero double-offset) swaying a hanging string of
 *   red-and-white painted wooden marker buoys in the harbor breeze.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_bamboo_crabpot_stack';

const VS = 0.02; // 50 voxels/m (~1.42m wide x 1.54m tall x 0.90m deep)
const W = 78; // 1.56m
const H = 82; // 1.64m
const D = 62; // 1.24m

// Nominal occupied center: x in [8, 72] -> 40.0; z in [10, 50] -> 30.0
const CX = 40;
const CZ = 30;
const PALLET_Y = 5;

const BUOY_NODE = 'buoy_marker_cluster';
const BUOY_PIVOT = Object.freeze([70, 72, 30]);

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
    id: 'sock_crabpot_catch_check',
    role: 'storage',
    label: '检查竹编蟹笼漏斗入口收取鲜红海蟹与海贝渔获',
    approachLocal: Object.freeze({ position: staticPos(32, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(32, 18, 44) }),
    exitLocal: Object.freeze({ position: staticPos(32, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_buoy_string_sway',
    role: 'control',
    label: '整理斜插木桩上随海风轻晃的红白涂漆木浮漂串与浸蜡麻绳',
    approachLocal: Object.freeze({ position: staticPos(68, 0, 50) }),
    contactLocal: Object.freeze({ position: staticPos(68, 58, 34) }),
    exitLocal: Object.freeze({ position: staticPos(68, 0, 54) }),
  }),
  Object.freeze({
    id: 'sock_fishing_lantern_light',
    role: 'light',
    label: '点亮木桩旁暖光防潮玻璃渔灯照亮盐沼潮汐码头蟹笼堆',
    approachLocal: Object.freeze({ position: staticPos(60, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(60, 64, 34) }),
    exitLocal: Object.freeze({ position: staticPos(60, 0, 56) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'coastal_saltmarsh_and_reefs',
  variantId: 'p5p_bamboo_crabpot_stack',
  functionalSlotType: 'storage_chest',
  surfaceTopY: r4(PALLET_Y * VS),
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'coastal_crabpot_catch',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BUOY_NODE,
    node: BUOY_NODE,
    label: '木桩外侧悬垂红白涂漆木浮漂串',
    mode: 'wind',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.16,
    speed: 1.55,
    phase: 0.25,
    pivot: staticVec3(BUOY_PIVOT[0], BUOY_PIVOT[1], BUOY_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_crabpot_storage',
      kind: 'storage',
      socket: 'sock_crabpot_catch_check',
      slots: 6,
      accepts: Object.freeze(['crab', 'shellfish', 'bait', 'rope', 'buoy']),
      at: staticVec3(32, 16, 30),
    }),
    Object.freeze({
      id: 'port_crabpot_display',
      kind: 'display',
      socket: 'sock_crabpot_catch_check',
      clearanceM: Object.freeze([0.84, 0.72, 0.72]),
      accepts: Object.freeze(['crab', 'shellfish', 'buoy', 'trap']),
      at: staticVec3(32, 22, 30),
    }),
    Object.freeze({
      id: 'port_buoy_wind_control',
      kind: 'control',
      socket: 'sock_buoy_string_sway',
      node: BUOY_NODE,
      at: staticVec3(BUOY_PIVOT[0], BUOY_PIVOT[1], BUOY_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_fishing_lantern_light',
      kind: 'light',
      socket: 'sock_fishing_lantern_light',
      at: staticVec3(58, 63, 30),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '竹编蟹笼堆',
  nameEn: 'Tidal Saltmarsh Stacked Bamboo Crab-Pot Traps',
  category: 'prop',
  familyId: 'coastal_saltmarsh_and_reefs',
  variantId: 'p5p_bamboo_crabpot_stack',
  functionalSlotType: 'storage_chest',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Deterministic surface paint palette (evaluated at exact voxel coordinates)
const evalColor = (painter, x, y, z) => (typeof painter === 'function' ? painter(x, y, z) : painter);

const P = Object.freeze({
  driftwoodDark: paint('timber', 0x4c4239),
  driftwoodMid: paint('timber', 0x6b5d4f),
  driftwoodLight: paint('timber', 0x8a7a68),
  saltCrust: paint('plaster', 0xe5e2d8),
  kelpDark: paint('thatch', 0x26472c),
  kelpOlive: paint('thatch', 0x3b6338),
  bambooDark: paint('thatch', 0x8a642e),
  bambooMid: paint('thatch', 0xb88b44),
  bambooBright: paint('thatch', 0xd4a95d),
  bambooRim: paint('timber', 0x734f24),
  ropeHemp: paint('thatch', 0x9e8458),
  ropeDark: paint('thatch', 0x78603c),
  buoyRed: paint('glaze', 0xc92c2c),
  buoyWhite: paint('plaster', 0xf0eadc),
  crabScarlet: paint('glaze', 0xd93026),
  crabClaw: paint('glaze', 0xf24a38),
  crabDark: paint('glaze', 0x8f1c18),
  crabEye: paint('ashlar', 0x16181c),
  shellCream: paint('plaster', 0xede0cc),
  shellPink: paint('glaze', 0xdca094),
  ironDark: paint('metal', 0x2d3238),
  brassWeathered: paint('metal', 0x9c7b38),
  brassBright: paint('metal', 0xd6b156),
  copperOxide: paint('metal', 0x4b786c),
  lampWarm: paint('glaze', 0xffc65c),
  lampCore: paint('glaze', 0xfff3c9),
});

function setV(g, x, y, z, painter, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const c = evalColor(painter, ix, iy, iz);
  if (mat) {
    g.set(ix, iy, iz, c, mat);
  } else {
    g.set(ix, iy, iz, c);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, painter, mat) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        setV(g, x, y, z, painter, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.get(x, y, z) !== 0) {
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
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return { minX, maxX, minY, maxY, minZ, maxZ, cx, cz };
}

function buildSaltCrustedPallet(g) {
  // Three sturdy driftwood runner skids resting flush on y = 0..2
  for (const rz of [12, 29, 46]) {
    fillBox(g, 8, 0, rz, 60, 2, rz + 3, P.driftwoodDark, 'timber');
  }
  // Top deck planks (y = 3..4) with weathered gaps
  for (let px = 8; px <= 58; px += 5) {
    fillBox(g, px, 3, 10, px + 3, 4, 50, px % 2 === 0 ? P.driftwoodMid : P.driftwoodLight, 'timber');
    // Iron pallet nail heads along runners
    setV(g, px + 1, 4, 13, P.ironDark, 'metal');
    setV(g, px + 1, 4, 30, P.ironDark, 'metal');
    setV(g, px + 1, 4, 47, P.ironDark, 'metal');
  }

  // Dried white sea-salt crust patches along pallet edges
  fillBox(g, 10, 5, 45, 16, 5, 49, P.saltCrust, 'plaster');
  fillBox(g, 36, 5, 46, 43, 5, 49, P.saltCrust, 'plaster');
  fillBox(g, 52, 5, 12, 58, 5, 16, P.saltCrust, 'plaster');

  // Solid dark-green sea-kelp clumps draped over front & side pallet planks
  fillBox(g, 11, 4, 47, 17, 5, 50, P.kelpDark, 'thatch');
  fillBox(g, 12, 2, 50, 15, 4, 51, P.kelpOlive, 'thatch');
  fillBox(g, 48, 4, 45, 55, 5, 49, P.kelpOlive, 'thatch');
  fillBox(g, 50, 2, 49, 53, 4, 50, P.kelpDark, 'thatch');
  fillBox(g, 8, 4, 15, 11, 5, 22, P.kelpDark, 'thatch');

  // Scattered coastal seashells resting solidly on the pallet deck
  fillBox(g, 14, 5, 43, 16, 6, 45, P.shellCream, 'plaster');
  setV(g, 15, 6, 44, P.shellPink, 'glaze');
  fillBox(g, 40, 5, 44, 42, 6, 46, P.shellPink, 'glaze');
  fillBox(g, 54, 5, 42, 56, 6, 44, P.shellCream, 'plaster');
}

function buildWovenBambooCrabPot(g, cx, baseY, cz, rx, ry, rz, opts = {}) {
  const { withCrab = false, funnelSide = 'front', withBuoy = false } = opts;

  // 1) Solid woven bamboo base floor & perimeter hoop (y = baseY..baseY+1)
  fillBox(g, cx - rx, baseY, cz - rz, cx + rx, baseY + 1, cz + rz, P.bambooRim, 'timber');
  // Subtle bamboo floor slats
  for (let x = cx - rx + 1; x <= cx + rx - 1; x++) {
    for (let z = cz - rz + 1; z <= cz + rz - 1; z++) {
      const col = (x + z) % 2 === 0 ? P.bambooDark : P.bambooMid;
      setV(g, x, baseY + 1, z, col, 'thatch');
    }
  }

  // 2) Dome-arched open-work woven bamboo lattice shell (criss-cross vertical ribs & horizontal hoops)
  for (let dy = 2; dy <= ry; dy++) {
    const t = dy / ry;
    // Arch profile: full width up to half height, then curving inward to dome top
    const archScale = t < 0.45 ? 1.0 : Math.sqrt(Math.max(0.08, 1 - Math.pow((t - 0.45) / 0.58, 2)));
    const curRx = Math.max(2, Math.round(rx * archScale));
    const curRz = Math.max(2, Math.round(rz * archScale));
    const y = baseY + dy;
    const isHoop = dy % 3 === 0 || dy === ry || dy === ry - 1;

    for (let z = cz - curRz; z <= cz + curRz; z++) {
      for (let x = cx - curRx; x <= cx + curRx; x++) {
        const onEdgeX = Math.abs(x - cx) === curRx;
        const onEdgeZ = Math.abs(z - cz) === curRz;
        const onRoof = dy >= ry - 1;
        if (!onEdgeX && !onEdgeZ && !onRoof) continue;

        const isRibX = (x - cx) % 3 === 0;
        const isRibZ = (z - cz) % 3 === 0;
        if (isHoop || (onEdgeZ && isRibX) || (onEdgeX && isRibZ) || (onRoof && (isRibX || isRibZ))) {
          const isCross = isHoop && (isRibX || isRibZ);
          const col = isCross ? P.bambooBright : (x + y + z) % 2 === 0 ? P.bambooMid : P.bambooDark;
          setV(g, x, y, z, col, 'thatch');
        }
      }
    }
  }

  // Top center bamboo carry handle arch
  fillBox(g, cx - 3, baseY + ry + 1, cz, cx + 3, baseY + ry + 1, cz, P.ropeHemp, 'fabric');
  setV(g, cx - 3, baseY + ry, cz, P.ropeDark, 'fabric');
  setV(g, cx + 3, baseY + ry, cz, P.ropeDark, 'fabric');

  // 3) Funnel-shaped crab entrance mouth (漏斗形入口)
  const fy = baseY + 5;
  if (funnelSide === 'front') {
    // Clear entrance window on +Z wall and build inward-tapering bamboo funnel
    clearBox(g, cx - 3, fy - 2, cz + rz - 1, cx + 3, fy + 2, cz + rz + 1);
    for (let step = 0; step <= 4; step++) {
      const fz = cz + rz - step;
      const rad = Math.max(1, 3 - Math.floor(step * 0.5));
      for (let dx = -rad; dx <= rad; dx++) {
        setV(g, cx + dx, fy + rad, fz, P.bambooRim, 'timber');
        setV(g, cx + dx, fy - rad, fz, P.bambooRim, 'timber');
      }
      for (let dy = -rad; dy <= rad; dy++) {
        setV(g, cx - rad, fy + dy, fz, P.bambooDark, 'thatch');
        setV(g, cx + rad, fy + dy, fz, P.bambooDark, 'thatch');
      }
    }
  } else {
    // Side entrance on +X wall
    clearBox(g, cx + rx - 1, fy - 2, cz - 3, cx + rx + 1, fy + 2, cz + 3);
    for (let step = 0; step <= 4; step++) {
      const fx = cx + rx - step;
      const rad = Math.max(1, 3 - Math.floor(step * 0.5));
      for (let dz = -rad; dz <= rad; dz++) {
        setV(g, fx, fy + rad, cz + dz, P.bambooRim, 'timber');
        setV(g, fx, fy - rad, cz + dz, P.bambooRim, 'timber');
      }
      for (let dy = -rad; dy <= rad; dy++) {
        setV(g, fx, fy + dy, cz - rad, P.bambooDark, 'thatch');
        setV(g, fx, fy + dy, cz + rad, P.bambooDark, 'thatch');
      }
    }
  }

  // 4) Waxed hemp binding rope straps wrapping around the trap waist
  for (let x = cx - rx; x <= cx + rx; x++) {
    setV(g, x, baseY + 2, cz - rz, P.ropeHemp, 'fabric');
    setV(g, x, baseY + 2, cz + rz, P.ropeHemp, 'fabric');
  }

  // 5) Optional Red-and-White Painted Wooden Buoy lashed to side
  if (withBuoy) {
    const bx = cx + rx + 1;
    fillBox(g, bx, baseY + 2, cz - 2, bx + 3, baseY + 5, cz + 2, P.buoyRed, 'glaze');
    fillBox(g, bx, baseY + 4, cz - 2, bx + 3, baseY + 5, cz + 2, P.buoyWhite, 'plaster');
    fillBox(g, bx - 1, baseY + 3, cz, bx, baseY + 3, cz, P.ropeHemp, 'fabric');
  }

  // 6) Vivid Scarlet Large-Clawed Sea Crab & Seashells inside the hollow cage!
  if (withCrab) {
    const cy = baseY + 2;
    // Broad scarlet carapace (6w x 3h x 5d)
    fillBox(g, cx - 3, cy + 1, cz - 2, cx + 3, cy + 3, cz + 2, P.crabScarlet, 'glaze');
    fillBox(g, cx - 2, cy + 3, cz - 1, cx + 2, cy + 3, cz + 1, P.crabDark, 'glaze');
    // Twin dark stalked eyes facing front (+Z)
    setV(g, cx - 1, cy + 4, cz + 2, P.crabEye, 'glaze');
    setV(g, cx + 1, cy + 4, cz + 2, P.crabEye, 'glaze');
    // Oversized raised bright-red pincer claws extending forward (+Z)
    fillBox(g, cx - 5, cy + 1, cz + 2, cx - 3, cy + 3, cz + 5, P.crabClaw, 'glaze');
    setV(g, cx - 4, cy + 2, cz + 6, P.crabClaw, 'glaze');
    fillBox(g, cx + 3, cy + 1, cz + 2, cx + 5, cy + 3, cz + 5, P.crabClaw, 'glaze');
    setV(g, cx + 4, cy + 2, cz + 6, P.crabClaw, 'glaze');
    // Six grounded crab legs anchored to cage floor (y = cy)
    for (const lz of [-2, 0, 2]) {
      fillBox(g, cx - 6, cy, cz + lz, cx - 4, cy + 1, cz + lz, P.crabDark, 'glaze');
      fillBox(g, cx + 4, cy, cz + lz, cx + 6, cy + 1, cz + lz, P.crabDark, 'glaze');
    }
    // Pearlescent seashells resting on the floor beside the crab
    fillBox(g, cx - 7, cy, cz - 6, cx - 5, cy + 1, cz - 4, P.shellCream, 'plaster');
    fillBox(g, cx + 5, cy, cz - 5, cx + 7, cy + 1, cz - 3, P.shellPink, 'glaze');
  }
}

function buildTiltedStakeAndFishingLantern(g) {
  // Grounded timber stake base chock anchored flush at y = 0 and bridged to pallet
  fillBox(g, 58, 0, 27, 65, 4, 33, P.driftwoodDark, 'timber');
  // Tilted weathered dockside timber stake rising from (62, 0, 30) up to (67, 75, 30)
  for (let y = 0; y <= 75; y++) {
    const sx = Math.round(62 + (y / 75) * 5);
    fillBox(g, sx - 1, y, 29, sx + 1, y, 31, y % 5 === 0 ? P.driftwoodLight : P.driftwoodMid, 'timber');
    // Hemp rope wraps at lower brace & upper cross-arm
    if (y >= 10 && y <= 14) {
      fillBox(g, sx - 2, y, 28, sx + 2, y, 32, P.ropeHemp, 'fabric');
    }
  }
  // Notched cross-arm at top of stake (x: 56..71, y: 72..74, z: 29..31)
  fillBox(g, 56, 72, 29, 71, 74, 31, P.driftwoodDark, 'timber');
  fillBox(g, 65, 71, 28, 68, 75, 32, P.ropeHemp, 'fabric'); // lashed cross-joint

  // Warm Moisture-Proof Brass & Glass Fishing Lantern suspended at inner tip (x = 58, y = 56..72, z = 30)
  const lx = 58;
  const lz = 30;
  // Brass suspension chain down from cross-arm (y = 69..72)
  fillBox(g, lx, 69, lz, lx, 72, lz, P.brassBright, 'metal');
  // Patinated copper & brass storm hood (y = 66..68)
  fillBox(g, lx - 3, 66, lz - 3, lx + 3, 67, lz + 3, P.copperOxide, 'metal');
  fillBox(g, lx - 2, 68, lz - 2, lx + 2, 68, lz + 2, P.brassBright, 'metal');
  // Four corner iron/brass moisture-guard cage bars (y = 59..65)
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      fillBox(g, lx + dx, 59, lz + dz, lx + dx, 65, lz + dz, P.brassWeathered, 'metal');
    }
  }
  // Luminous warm harbor fishing lantern flame core (emissive_glow, 4x5x4 >= 2x2x2, visible 360 deg)
  fillBox(g, lx - 2, 60, lz - 2, lx + 2, 64, lz + 2, P.lampWarm, 'emissive_glow');
  fillBox(g, lx - 1, 61, lz - 1, lx + 1, 63, lz + 1, P.lampCore, 'emissive_glow');
  // Brass oil reservoir font & storm base ring (y = 56..59)
  fillBox(g, lx - 3, 58, lz - 3, lx + 3, 59, lz + 3, P.brassWeathered, 'metal');
  fillBox(g, lx - 2, 56, lz - 2, lx + 2, 57, lz + 2, P.ironDark, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.62,
    metalness: 0.14,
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
      pos[i] = r4(pos[i] - ox);
      pos[i + 1] = r4(pos[i + 1] - oy);
      pos[i + 2] = r4(pos[i + 2] - oz);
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

function buildBuoyMarkerClusterGrid() {
  // Hanging string of two red-and-white painted wooden buoys swaying from outer stake tip
  const sg = new VoxelCraftGrid(8, 22, 8, { voxelSizeMeters: VS });
  const cx = 3;
  const cz = 3;
  // Hemp cord from top pivot down through buoys
  fillBox(sg, cx, 1, cz, cx + 1, 21, cz + 1, P.ropeHemp, 'fabric');
  // Upper red-and-white wooden barrel buoy (y = 11..16)
  fillBox(sg, 1, 11, 1, 6, 13, 6, P.buoyRed, 'glaze');
  fillBox(sg, 1, 14, 1, 6, 16, 6, P.buoyWhite, 'plaster');
  // Lower smaller white-and-red wooden marker float (y = 3..7)
  fillBox(sg, 2, 3, 2, 5, 5, 5, P.buoyWhite, 'plaster');
  fillBox(sg, 2, 6, 2, 5, 7, 5, P.buoyRed, 'glaze');
  // Bottom knot tassel
  fillBox(sg, cx, 0, cz, cx + 1, 2, cz + 1, P.ropeDark, 'fabric');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildSaltCrustedPallet(g);

  // Trap 1: Bottom-Left Hero Woven Crab Pot with vivid scarlet sea crab inside
  buildWovenBambooCrabPot(g, 22, 5, 31, 11, 17, 12, { withCrab: true, funnelSide: 'front', withBuoy: false });
  // Trap 2: Bottom-Right Woven Crab Pot with side funnel & lashed red-white buoy
  buildWovenBambooCrabPot(g, 46, 5, 29, 10, 16, 11, { withCrab: false, funnelSide: 'side', withBuoy: true });
  // Trap 3: Upper Stacked Crab Pot resting solidly atop Traps 1 & 2
  buildWovenBambooCrabPot(g, 33, 22, 29, 11, 16, 11, { withCrab: false, funnelSide: 'front', withBuoy: true });
  // Coiled hemp mooring line resting solidly on top of Trap 3
  fillBox(g, 29, 39, 26, 37, 40, 32, P.ropeHemp, 'fabric');
  clearBox(g, 31, 39, 28, 35, 40, 30);

  buildTiltedStakeAndFishingLantern(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 translucent storm-glass panes enclosing all 4 faces of the moisture-proof fishing lantern
  const lanternY = toY(62);
  const paneW = r4(5.4 * VS);
  const paneH = r4(6.4 * VS);
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'fishing_lantern_glass_front',
      position: Object.freeze([toX(58), lanternY, toZ(33.1)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'fishing_lantern_glass_back',
      position: Object.freeze([toX(58), lanternY, toZ(26.9)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'fishing_lantern_glass_left',
      position: Object.freeze([toX(54.9), lanternY, toZ(30)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'fishing_lantern_glass_right',
      position: Object.freeze([toX(61.1), lanternY, toZ(30)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
  ]);

  const buoyPivotObj = {
    x: toX(BUOY_PIVOT[0]),
    y: toY(BUOY_PIVOT[1]),
    z: toZ(BUOY_PIVOT[2]),
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: Object.freeze([buoyPivotObj.x, buoyPivotObj.y, buoyPivotObj.z]),
    }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.14,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const buoyNode = buildKineticSubNode(BUOY_NODE, buildBuoyMarkerClusterGrid(), buoyPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    buoyNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === BUOY_NODE) return buoyNode;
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
