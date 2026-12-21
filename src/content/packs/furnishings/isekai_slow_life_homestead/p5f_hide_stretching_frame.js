/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_hide_stretching_frame.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c6_isekai_slow_life_homestead`:
 * `c6_home_hide_stretching_frame` (绷皮木框架 / Rough-Timber A-Frame Hide Stretching Rack).
 *
 * Pure deterministic hard-voxel leatherworking rig (zero fluid, fabric, or flora channels;
 * taut deer hide, radial hemp lacing ropes, fleshing knife, stone mortar, and salt-ash bucket
 * are all sculpted in pure solid hard micro-voxels):
 * - Grounded rough-timber A-frame stretching rack (`groundOffsetY = 0`) with triangular rear
 *   stabilizing braces, front knee struts, forged-iron corner brackets, and lower oak tool shelf.
 * - Taut double-sided warm-brown wild deer hide with pale scalloped fur border laced cleanly to
 *   brass inner-frame rings via 16 continuous radial hemp ropes.
 * - Grounded iron-hooped oak salt-ash tannin bucket, carved granite tanning mortar with pestle,
 *   and a two-handled crescent fleshing knife resting on the lower beam shelf.
 * - Top-beam hanging artisan storm lantern (`glassPanes: 4`, `emissive_glow` flame core) plus a
 *   rear-left upright sconce for vivid front, rear, and side night illumination.
 * - Separable pivot-centered kinetic sub-mesh (`rope_tension_winch_crank`, `mode: 'rotate'`,
 *   `axis: [1, 0, 0]`, `position: {x, y, z}`, zero double-offset).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_hide_stretching_frame';

const VS = 0.02; // 50 voxels/m (~1.62m wide x 1.84m tall x 0.80m deep)
const W = 92; // 1.84m
const H = 96; // 1.92m
const D = 52; // 1.04m

// Nominal occupied center: x in [10, 88] -> 49.5; z in [6, 45] -> 26.0
const CX = 49.5;
const CZ = 26;
const SHELF_TOP_Y = 16;

const WINCH_NODE = 'rope_tension_winch_crank';
const WINCH_PIVOT = Object.freeze([79, 44, 25.5]);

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
    id: 'sock_hide_frame_front',
    role: 'station',
    label: '手持双柄月牙刮皮刀在绷皮木框前刮脂揉制野鹿皮张',
    approachLocal: Object.freeze({ position: staticPos(46, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(46, 48, 34) }),
    exitLocal: Object.freeze({ position: staticPos(46, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_winch_crank_control',
    role: 'control',
    label: '摇动侧柱拉绳绞盘手柄收紧四周麻绳拉索',
    approachLocal: Object.freeze({ position: staticPos(84, 0, 38) }),
    contactLocal: Object.freeze({ position: staticPos(79, 44, 26) }),
    exitLocal: Object.freeze({ position: staticPos(88, 0, 42) }),
  }),
  Object.freeze({
    id: 'sock_tannin_bucket_storage',
    role: 'storage',
    label: '从橡木盐灰桶与石臼中取用鞣革盐灰与皮料工具',
    approachLocal: Object.freeze({ position: staticPos(63, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(63, 18, 38) }),
    exitLocal: Object.freeze({ position: staticPos(63, 0, 56) }),
  }),
  Object.freeze({
    id: 'sock_artisan_storm_lantern',
    role: 'light',
    label: '点亮顶梁侧挂匠人暖光防风马灯照亮鞣革工位',
    approachLocal: Object.freeze({ position: staticPos(84, 0, 42) }),
    contactLocal: Object.freeze({ position: staticPos(84, 74, 26) }),
    exitLocal: Object.freeze({ position: staticPos(88, 0, 46) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'isekai_slow_life_homestead',
  variantId: 'p5f_hide_stretching_frame',
  functionalSlotType: 'workbench_anvil',
  surfaceTopY: r4(SHELF_TOP_Y * VS),
  storageProfile: Object.freeze({
    slots: 4,
    kind: 'leathercraft_tannin_rack',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: WINCH_NODE,
    node: WINCH_NODE,
    label: '侧柱麻绳张紧绞盘与摇臂手柄',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.85,
    phase: 0.0,
    pivot: staticVec3(WINCH_PIVOT[0], WINCH_PIVOT[1], WINCH_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_leathercraft_station',
      kind: 'station',
      domain: 'leathercraft',
      socket: 'sock_hide_frame_front',
      node: WINCH_NODE,
      at: staticVec3(46, 48, 26),
    }),
    Object.freeze({
      id: 'port_stretched_hide_display',
      kind: 'display',
      socket: 'sock_hide_frame_front',
      clearanceM: Object.freeze([0.96, 1.12, 0.16]),
      accepts: Object.freeze(['deer_hide', 'boar_pelt', 'cured_leather', 'wolf_pelt', 'hunting_blade', 'crafting_tool', 'tool']),
      at: staticVec3(46, 51, 26),
    }),
    Object.freeze({
      id: 'port_tool_shelf_surface',
      kind: 'surface',
      socket: 'sock_hide_frame_front',
      at: staticVec3(46, SHELF_TOP_Y, 26),
      clearanceM: Object.freeze([0.92, 0.24, 0.28]),
      accepts: Object.freeze(['fleshing_knife', 'tannin_jar', 'salt_bowl', 'bone_awl', 'apothecary_jar', 'tailor_shears', 'bowl', 'rope_coil', 'crafting_tool', 'tool']),
    }),
    Object.freeze({
      id: 'port_tannin_supply_storage',
      kind: 'storage',
      socket: 'sock_tannin_bucket_storage',
      slots: 4,
      accepts: Object.freeze(['salt_ash', 'oak_bark', 'raw_hide', 'fleshing_knife']),
      at: staticVec3(63, 14, 35),
    }),
    Object.freeze({
      id: 'port_winch_tension_control',
      kind: 'control',
      socket: 'sock_winch_crank_control',
      node: WINCH_NODE,
      at: staticVec3(WINCH_PIVOT[0], WINCH_PIVOT[1], WINCH_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_artisan_lantern_light',
      kind: 'light',
      socket: 'sock_artisan_storm_lantern',
      at: staticVec3(84, 74, 26),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '绷皮木框架',
  nameEn: 'Rough-Timber A-Frame Hide Stretching Rack',
  category: 'furnishing',
  familyId: 'isekai_slow_life_homestead',
  variantId: 'p5f_hide_stretching_frame',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  stoneDark: paint('ashlar', 0x4f565e),
  stoneMid: paint('ashlar', 0x737b85),
  stoneLight: paint('ashlar', 0x9aa2ab),
  pineDark: paint('timber', 0x523620),
  pineMid: paint('timber', 0x7a5232),
  pineWarm: paint('timber', 0x9c6b42),
  oakHoney: paint('timber', 0xb3824c),
  ironDark: paint('metal', 0x292e36),
  ironMid: paint('metal', 0x49515c),
  steelBright: paint('metal', 0xb8c4d0),
  brassMid: paint('metal', 0xc49a3c),
  brassBright: paint('metal', 0xe6bf63),
  hideDark: paint('fur', 0x6e4326),
  hideMid: paint('fur', 0x996038),
  hideWarm: paint('fur', 0xb87948),
  hideSpine: paint('fur', 0x57331b),
  furCream: paint('fur', 0xdcc7a4),
  furPale: paint('fur', 0xede0c8),
  hempRope: paint('thatch', 0xc7ad7d),
  ashPale: paint('plaster', 0xd6d2c7),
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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function drawRopeLine(g, x0, y0, z0, x1, y1, z1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rx = Math.round(x0 + (x1 - x0) * t);
    const ry = Math.round(y0 + (y1 - y0) * t);
    const rz = Math.round(z0 + (z1 - z0) * t);
    fillBox(g, rx, ry, rz, rx, ry, rz + 1, P.hempRope, 'standard');
  }
}

function buildStaticHideFrame(g, isLod1) {
  // 1. Grounded Cobblestone Footing & Heavy Rough-Timber A-Frame Skids (y = 0..5)
  fillBox(g, 10, 0, 6, 80, 1, 45, P.stoneDark, 'standard');
  // Left & right grounded timber skids
  for (const [sx0, sx1] of [
    [12, 17],
    [74, 79],
  ]) {
    fillBox(g, sx0, 1, 7, sx1, 4, 44, P.pineDark, 'standard');
    fillBox(g, sx0 + 1, 4, 8, sx1 - 1, 4, 43, P.pineMid, 'standard');
  }

  // 2. Vertical Pine Frame Uprights, Cross-Beams & Triangular A-Frame Diagonal Braces
  // Twin vertical uprights (x = 13..16 and x = 75..78, y = 5..90, z = 24..27)
  fillBox(g, 13, 5, 24, 16, 90, 27, P.pineMid, 'standard');
  fillBox(g, 75, 5, 24, 78, 90, 27, P.pineMid, 'standard');
  // Lower horizontal frame beam (y = 14..18) & broad honey-oak tool shelf (y = 13..15, z = 19..33)
  fillBox(g, 11, 14, 24, 80, 18, 27, P.pineDark, 'standard');
  fillBox(g, 16, 13, 19, 75, 15, 33, P.oakHoney, 'standard');
  // Upper horizontal frame beam with right-side lantern overhang (x = 10..87, y = 84..88, z = 24..27)
  fillBox(g, 10, 84, 24, 87, 88, 27, P.pineWarm, 'standard');
  // Forged-iron L-brackets bolting the 4 corners of the stretching frame
  for (const [bx, by] of [
    [13, 14],
    [75, 14],
    [13, 84],
    [75, 84],
  ]) {
    fillBox(g, bx, by, 23, bx + 3, by + 4, 28, P.ironDark, 'metal');
    if (!isLod1) {
      fillBox(g, bx + 1, by + 2, 28, bx + 2, by + 2, 28, P.brassMid, 'metal');
      fillBox(g, bx + 1, by + 2, 23, bx + 2, by + 2, 23, P.brassMid, 'metal');
    }
  }

  // Triangular rear A-frame stabilizing braces (z = 9 -> 24, y = 5 -> 68) & front knee struts (z = 41 -> 27, y = 5 -> 28)
  for (const [bx0, bx1] of [
    [13, 16],
    [75, 78],
  ]) {
    for (let y = 5; y <= 68; y++) {
      const t = (y - 5) / 63;
      const bz = Math.round(9 + t * 15);
      fillBox(g, bx0, y, bz, bx1, y, bz + 2, P.pineDark, 'standard');
    }
    for (let y = 5; y <= 28; y++) {
      const t = (y - 5) / 23;
      const fz = Math.round(41 - t * 14);
      fillBox(g, bx0, y, fz, bx1, y, fz + 2, P.pineDark, 'standard');
    }
  }
  // Rear cross-brace tie beam connecting both rear A-frame legs (y = 22..25, z = 13..15)
  fillBox(g, 16, 22, 13, 75, 25, 15, P.pineMid, 'standard');

  // 3. Taut Double-Sided Wild Deer Hide & 16 Continuous Radial Hemp Lacing Ropes (y = 24..78, x = 22..69)
  // Compute organic deer hide silhouette (broad shoulders, pinched waist, flared hindquarters, 4 limb tabs)
  const hideCenterX = 45.5;
  const hideCenterY = 51;
  for (let y = 24; y <= 78; y++) {
    const ny = (y - hideCenterY) / 27; // -1..+1
    // Base organic hourglass half-width + corner limb projections near ny = +/-0.72
    let halfW = 16.5 + Math.cos(ny * Math.PI) * 2.5 - Math.exp(-ny * ny * 10) * 3.5;
    if (Math.abs(Math.abs(ny) - 0.72) < 0.22) {
      halfW += 4.5 * Math.cos(((Math.abs(ny) - 0.72) / 0.22) * Math.PI * 0.5);
    }
    if (Math.abs(ny) > 0.88) {
      halfW *= 0.45; // Neck / tail tab
    }
    const maxDx = Math.max(2, Math.round(halfW));
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      const gx = Math.round(hideCenterX + dx);
      const edgeDist = maxDx - Math.abs(dx);
      const isBorder = edgeDist <= 1 || y <= 26 || y >= 76;
      const isSpine = Math.abs(dx) <= 2 && Math.abs(ny) < 0.82;
      // Front face (z = 26): scraped warm suede with dorsal ridge and pale fur trim
      const frontCol = isBorder
        ? (dx + y) % 2 === 0
          ? P.furCream
          : P.furPale
        : isSpine
          ? P.hideSpine
          : (gx + y) % 5 === 0
            ? P.hideMid
            : P.hideWarm;
      // Back face (z = 25): richer dark raw-pelt fur side with pale cream fur border
      const backCol = isBorder
        ? P.furCream
        : isSpine
          ? P.hideSpine
          : (gx * 3 + y) % 4 === 0
            ? P.hideDark
            : P.hideMid;
      fillBox(g, gx, y, 26, gx, y, 26, frontCol, 'standard');
      fillBox(g, gx, y, 25, gx, y, 25, backCol, 'standard');
    }
  }

  // 16 Radial Hemp Lacing Ropes connecting brass inner-frame rings to deer hide eyelets
  const ropeLinks = [
    // Top edge (4 ropes)
    [28, 84, 30, 74],
    [40, 84, 42, 76],
    [51, 84, 49, 76],
    [63, 84, 61, 74],
    // Bottom edge (4 ropes)
    [28, 18, 30, 28],
    [40, 18, 42, 26],
    [51, 18, 49, 26],
    [63, 18, 61, 28],
    // Left upright (4 ropes)
    [16, 74, 25, 70],
    [16, 60, 29, 58],
    [16, 44, 29, 45],
    [16, 30, 25, 32],
    // Right upright (4 ropes)
    [75, 74, 66, 70],
    [75, 60, 62, 58],
    [75, 44, 62, 45],
    [75, 30, 66, 32],
  ];
  for (const [x0, y0, x1, y1] of ropeLinks) {
    // Brass ring anchored on inner wood frame
    fillBox(g, x0, y0, 25, x0, y0, 26, P.brassBright, 'metal');
    drawRopeLine(g, x0, y0, 25, x1, y1, 25);
  }

  // 4. Leathercraft Props: Stone Tanning Mortar, Two-Handled Crescent Fleshing Knife & Oak Salt-Ash Bucket
  // (a) Carved Granite Tanning Mortar & Wooden Pestle on left tool shelf (x = 20..29, y = 16..23, z = 21..30)
  fillBox(g, 21, 16, 22, 28, 17, 29, P.stoneDark, 'standard');
  fillBox(g, 20, 18, 21, 29, 22, 30, P.stoneMid, 'standard');
  clearBox(g, 22, 20, 23, 27, 22, 28);
  fillBox(g, 22, 19, 23, 27, 20, 28, P.ashPale, 'standard'); // Lime-ash tanning paste inside mortar
  fillBox(g, 24, 20, 25, 25, 25, 26, P.pineWarm, 'standard'); // Wooden pestle

  // (b) Two-Handled Crescent Fleshing/Scraping Knife on center lower shelf (x = 36..55, y = 16..20, z = 27..32)
  fillBox(g, 36, 16, 29, 39, 18, 31, P.pineDark, 'standard'); // Left oak handle
  fillBox(g, 52, 16, 29, 55, 18, 31, P.pineDark, 'standard'); // Right oak handle
  fillBox(g, 40, 16, 29, 51, 17, 30, P.steelBright, 'metal'); // Curved steel crescent blade
  fillBox(g, 42, 16, 31, 49, 17, 31, P.steelBright, 'metal');

  // (c) Grounded Iron-Hooped Oak Salt-Ash Tannin Bucket (x = 58..69, y = 0..21, z = 31..42)
  for (let y = 1; y <= 19; y++) {
    const isHoop = y === 5 || y === 15;
    for (let z = 31; z <= 42; z++) {
      for (let x = 58; x <= 69; x++) {
        const d = Math.hypot(x - 63.5, z - 36.5);
        if (d <= 5.4 && (y <= 3 || d >= 3.8)) {
          const col = isHoop ? P.ironDark : (x + z) % 2 === 0 ? P.oakHoney : P.pineWarm;
          fillBox(g, x, y, z, x, y, z, col, isHoop ? 'metal' : 'standard');
        }
      }
    }
  }
  // Brimming pale salt-ash & tannin powder mound inside bucket (y = 14..21)
  for (let z = 33; z <= 40; z++) {
    for (let x = 60; x <= 67; x++) {
      const d = Math.hypot(x - 63.5, z - 36.5);
      if (d <= 4.0) {
        const mh = Math.round(21 - d * 0.65);
        fillBox(g, x, 14, z, x, mh, z, P.ashPale, 'standard');
      }
    }
  }

  // 5. Top-Beam Hanging Artisan Storm Lantern (x = 80..88, y = 66..84, z = 22..29) + Rear-Left Sconce
  fillBox(g, 83, 81, 25, 85, 84, 26, P.ironDark, 'metal'); // Hanging hook from extended top beam
  fillBox(g, 81, 78, 23, 87, 80, 28, P.ironDark, 'metal'); // Storm cap
  fillBox(g, 80, 77, 22, 88, 78, 29, P.brassMid, 'metal'); // Cap brim
  for (const [lx, lz] of [
    [81, 23],
    [87, 23],
    [81, 28],
    [87, 28],
  ]) {
    fillBox(g, lx, 70, lz, lx, 77, lz, P.brassBright, 'metal');
  }
  // Bright warm-orange lantern flame core (3x5x3 emissive_glow) visible from all 4 sides
  fillBox(g, 83, 71, 24, 85, 76, 27, P.lampWarm, 'emissive_glow');
  fillBox(g, 84, 72, 25, 84, 75, 26, P.lampCore, 'emissive_glow');
  // Brass oil reservoir base
  fillBox(g, 80, 67, 22, 88, 70, 29, P.brassDark, 'metal');

  // Rear-left upright artisan warm sconce (x = 9..12, y = 73..82, z = 22..27) for balanced left/rear glow
  fillBox(g, 10, 73, 23, 12, 75, 26, P.ironDark, 'metal');
  fillBox(g, 10, 76, 24, 12, 79, 25, P.lampWarm, 'emissive_glow');
  fillBox(g, 9, 80, 23, 12, 82, 26, P.brassMid, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.45,
    metalness: 0.72,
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

function buildWinchCrankGrid() {
  // Side-mounted rope-tensioning iron winch drum & crank handle (10x16x16) rotating around X
  const sg = new VoxelCraftGrid(10, 16, 16, { voxelSizeMeters: VS });
  const c = 7.5;
  // Iron axle & hemp-wound winch drum (x = 0..4)
  fillBox(sg, 0, 6, 6, 6, 9, 9, P.ironDark, 'metal');
  for (let y = 4; y < 12; y++) {
    for (let z = 4; z < 12; z++) {
      const d = Math.hypot(y - c, z - c);
      if (d <= 3.6) {
        fillBox(sg, 1, y, z, 4, y, z, d > 2.6 ? P.hempRope : P.brassMid, d > 2.6 ? 'standard' : 'metal');
      }
    }
  }
  // Ratchet brass flange wheel (x = 5)
  for (let y = 2; y < 14; y++) {
    for (let z = 2; z < 14; z++) {
      const d = Math.hypot(y - c, z - c);
      if (d <= 5.2 && d >= 3.2) {
        fillBox(sg, 5, y, z, 5, y, z, P.brassBright, 'metal');
      }
    }
  }
  // Crank arm & wooden grip handle projecting +X (x = 6..9)
  fillBox(sg, 6, 7, 7, 7, 14, 8, P.ironMid, 'metal');
  fillBox(sg, 7, 13, 7, 9, 14, 8, P.oakHoney, 'standard');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticHideFrame(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 storm-glass panes enclosing the hanging artisan storm lantern
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'artisan_lantern_glass_front',
      position: Object.freeze([toX(84), toY(73.5), toZ(28.2)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'artisan_lantern_glass_back',
      position: Object.freeze([toX(84), toY(73.5), toZ(22.8)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'artisan_lantern_glass_left',
      position: Object.freeze([toX(81.2), toY(73.5), toZ(25.5)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'artisan_lantern_glass_right',
      position: Object.freeze([toX(86.8), toY(73.5), toZ(25.5)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
  ]);

  const winchPivotObj = { x: toX(WINCH_PIVOT[0]), y: toY(WINCH_PIVOT[1]), z: toZ(WINCH_PIVOT[2]) };
  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([winchPivotObj.x, winchPivotObj.y, winchPivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.24,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const winchNode = buildKineticSubNode(WINCH_NODE, buildWinchCrankGrid(), winchPivotObj, lodLevel, {
    alignX: 'left',
    alignY: 'center',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    winchNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === WINCH_NODE) return winchNode;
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
