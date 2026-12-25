/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_twinarm_iron_lamppost.js
 * Phase 5 (Wave P5B04) Pure Hard-Voxel Mastercraft Furnishing Module:
 * `c10_urb_twinarm_iron_lamppost` (双臂铸铁灯杆 / Twin-Arm Cast-Iron Lamppost).
 * Pack: `pack_c10_urban_streets_lanterns_and_clutter`.
 *
 * Pure deterministic hard-voxel streetlamp composition:
 * - Grounded two-tier octagonal carved bluestone plinth flush on y = 0 (`groundOffsetY = 0`)
 *   carrying a bolted fluted cast-iron column pedestal and tapered fluted lamp shaft with
 *   bronze molding rings, a street-ward numeral plaque, and a mid-height lamplighter's
 *   maintenance crossbar with turned brass knobs.
 * - Symmetrical twin S-curved wrought-iron scrollwork arms with inner spiral volutes supporting
 *   two hexagonal brass-and-verdigris capped glass palace lanterns (`glassPanes = 8`), each
 *   housing a physically anchored `4x5x4` warm-amber `emissive_glow` oil-flame mantle core
 *   for crisp 360-degree night visibility.
 * - Crowned with a pivot-centered rotating wrought-iron & brass directional weathervane finial
 *   (`kineticParts`, `mode: 'wind'`, `position: { x, y, z }`, `isBone: true`, `localMinY === 0`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_twinarm_iron_lamppost';

const VS = 0.025; // 40 voxels/m micro-voxel wrought-iron & brass detail
const W = 72; // 1.80m
const H = 140; // 3.50m
const D = 32; // 0.80m

const CX = 36;
const CZ = 16;
const LEFT_LANTERN_X = 14;
const RIGHT_LANTERN_X = 58;
const VANE_NODE = 'lamppost_crown_weathervane';

const r3 = (n) => Number(n.toFixed(3));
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

const PAL = Object.freeze({
  stoneDeep: 0x343c46,
  stoneMid: 0x525c68,
  stoneLight: 0x737f8c,
  stoneTrim: 0x8f9aa6,
  ironDeep: 0x1b1f26,
  ironDark: 0x282e38,
  ironMid: 0x3f4754,
  ironHighlight: 0x5d6776,
  bronzeDark: 0x7f581d,
  brassGold: 0xdca83c,
  brassBright: 0xf1ca68,
  verdigrisCap: 0x2c665d,
  plaqueCream: 0xd8ceb8,
  lampFlame: 0xffcf64,
  lampCore: 0xffe89c,
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_lamppost_light_control',
    role: 'light',
    label: '点亮或拨旺双臂铸铁街灯油芯',
    approachLocal: Object.freeze({ position: staticPos(CX, 0, CZ + 18) }),
    contactLocal: Object.freeze({ position: staticPos(CX, 48, CZ + 4) }),
    exitLocal: Object.freeze({ position: staticPos(CX, 0, CZ + 22) }),
  }),
  Object.freeze({
    id: 'sock_lamppost_ward_plaque',
    role: 'text',
    label: '查看铸铁灯柱街区编号铭牌',
    approachLocal: Object.freeze({ position: staticPos(CX, 0, CZ + 16) }),
    contactLocal: Object.freeze({ position: staticPos(CX, 52, CZ + 4) }),
    exitLocal: Object.freeze({ position: staticPos(CX, 0, CZ + 20) }),
  }),
  Object.freeze({
    id: 'sock_lamppost_weathervane',
    role: 'control',
    label: '观察灯柱顶端黄铜风标指向',
    approachLocal: Object.freeze({ position: staticPos(CX, 0, CZ + 18) }),
    contactLocal: Object.freeze({ position: staticPos(CX, 122, CZ) }),
    exitLocal: Object.freeze({ position: staticPos(CX, 0, CZ + 22) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'c10_family_street_lanterns_awnings',
  variantId: 'p5f_twinarm_iron_lamppost',
  functionalSlotType: 'lighting',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '灯杆顶端黄铜风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.42,
    speed: 0.55,
    phase: 0.3,
    pivot: staticVec3(CX, 122, CZ),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_streetlamp_light',
      kind: 'light',
      socket: 'sock_lamppost_light_control',
      at: staticVec3(CX, 102, CZ),
    }),
    Object.freeze({
      id: 'port_ward_plaque_text',
      kind: 'text',
      socket: 'sock_lamppost_ward_plaque',
      at: staticVec3(CX, 52, CZ + 4),
    }),
    Object.freeze({
      id: 'port_weathervane_control',
      kind: 'control',
      socket: 'sock_lamppost_weathervane',
      node: VANE_NODE,
      at: staticVec3(CX, 122, CZ),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '双臂铸铁灯杆',
  nameEn: 'Twin-Arm Cast-Iron Lamppost',
  lore: '八角青石底座承托黑漆铸铁棱纹立柱，中段设点灯人踏脚横杠，顶端铁艺卷草双臂对称悬垂两盏黄铜顶盖六角玻璃宫灯，入夜映亮街口四方。',
  category: 'furnishing',
  functionalSlotType: 'lighting',
  polityId: 'kingdom_morningstar',
  familyId: 'c10_family_street_lanterns_awnings',
  variantId: 'p5f_twinarm_iron_lamppost',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  footprintW: 2,
  footprintD: 1,
  lightRadiusM: 8.5,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) & 255;
}

function setCell(g, x, y, z, col, mat = 'iron') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  if (ix < 0 || ix >= gx || iy < 0 || iy >= gy || iz < 0 || iz >= gz) return;
  g.set(ix, iy, iz, col, mat);
}

function stampOctagonLayer(g, cx, y, cz, radius, colFn, matFn) {
  const rCeil = Math.ceil(radius);
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      if (oct <= radius) {
        const px = cx + dx;
        const pz = cz + dz;
        const mat = typeof matFn === 'function' ? matFn(px, y, pz, dx, dz, oct) : (matFn || 'iron');
        setCell(g, px, y, pz, colFn(px, y, pz, dx, dz, oct), mat);
      }
    }
  }
}

function stampCurve(g, pts, r, col, mat = 'forged_metal') {
  const ri = Math.ceil(r);
  const r2 = r * r + 0.18;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const pz = z0 + (z1 - z0) * t;
      for (let dy = -ri; dy <= ri; dy += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          for (let dx = -ri; dx <= ri; dx += 1) {
            if (dx * dx + dy * dy + dz * dz <= r2) {
              setCell(g, px + dx, py + dy, pz + dz, col, mat);
            }
          }
        }
      }
    }
  }
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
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
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.55,
    metalness: 0.62,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    const mk = (typeof buf.materialKey === 'string' && buf.materialKey) ? buf.materialKey : name;
    buf.materialKey = mk;
    buf.name = mk;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: { x: pivot[0], y: pivot[1], z: pivot[2] },
    pivot: { x: pivot[0], y: pivot[1], z: pivot[2] },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const C_STONE_DEEP = paint('ashlar', PAL.stoneDeep);
  const C_STONE_MID = paint('ashlar', PAL.stoneMid);
  const C_STONE_LIGHT = paint('ashlar', PAL.stoneLight);
  const C_STONE_TRIM = paint('ashlar', PAL.stoneTrim);
  const C_IRON_DEEP = paint('metal', PAL.ironDeep);
  const C_IRON_DARK = paint('metal', PAL.ironDark);
  const C_IRON_MID = paint('metal', PAL.ironMid);
  const C_IRON_HI = paint('metal', PAL.ironHighlight);
  const C_BRONZE_DARK = paint('metal', PAL.bronzeDark);
  const C_BRASS_GOLD = paint('metal', PAL.brassGold);
  const C_BRASS_BRIGHT = paint('metal', PAL.brassBright);
  const C_VERDIGRIS = paint('tile', PAL.verdigrisCap);
  const C_PLAQUE = paint('plaster', PAL.plaqueCream);

  // =========================================================================
  // 1. TWO-TIER OCTAGONAL CARVED BLUESTONE PLINTH (y = 0..8, flush on y = 0)
  // =========================================================================
  for (let y = 0; y <= 8; y += 1) {
    const r = y <= 4 ? 11.2 : y <= 7 ? 9.4 : 8.4;
    stampOctagonLayer(g, CX, y, CZ, r, (px, py, pz, dx, dz, oct) => {
      if (py === 0) return C_STONE_DEEP;
      if (py === 4 || py === 8) return oct >= r - 1.2 ? C_STONE_TRIM : C_STONE_LIGHT;
      const h = hash3(Math.floor(px / 2), py, Math.floor(pz / 2));
      return h < 80 ? C_STONE_DEEP : h < 185 ? C_STONE_MID : C_STONE_LIGHT;
    }, 'ashlar');
  }

  // =========================================================================
  // 2. FLUTED CAST-IRON COLUMN PEDESTAL & TAPERED SHAFT (y = 9..122)
  // =========================================================================
  // Bolted octagonal cast-iron pedestal base (y = 9..26) with fluted ribs & bronze collar
  for (let y = 9; y <= 26; y += 1) {
    const t = (y - 9) / 17;
    const baseR = y <= 11 ? 7.4 : y <= 13 ? 6.4 : 6.0 - t * 1.4;
    stampOctagonLayer(g, CX, y, CZ, baseR, (px, py, pz, dx, dz, oct) => {
      if (py === 10 && oct >= baseR - 1.1 && (Math.abs(dx) === Math.abs(dz) || dx === 0 || dz === 0)) {
        return C_BRASS_GOLD; // anchor bolts
      }
      if (py === 12 || py === 25 || py === 26) return C_BRONZE_DARK;
      const isFlute = (Math.abs(dx) === 0 || Math.abs(dz) === 0 || Math.abs(dx) === Math.abs(dz));
      return isFlute ? C_IRON_MID : C_IRON_DEEP;
    }, (px, py, pz, dx, dz, oct) => {
      if (py === 10 && oct >= baseR - 1.1 && (Math.abs(dx) === Math.abs(dz) || dx === 0 || dz === 0)) {
        return 'brass';
      }
      if (py === 12 || py === 25 || py === 26) return 'brass';
      return 'forged_metal';
    });
  }

  // Tapered fluted main cast-iron column (y = 27..106)
  for (let y = 27; y <= 106; y += 1) {
    const t = (y - 27) / 79;
    let r = 4.3 - t * 1.65;
    // Turned decorative molding rings at y=34, y=68, y=98, y=104
    const isRing = (y >= 33 && y <= 35) || (y >= 67 && y <= 69) || (y >= 97 && y <= 99) || (y >= 104 && y <= 106);
    if (isRing) r += 1.05;
    stampOctagonLayer(g, CX, y, CZ, r, (px, py, pz, dx, dz) => {
      if (py === 34 || py === 68 || py === 98 || py === 105) return C_BRASS_GOLD;
      if (isRing) return C_BRONZE_DARK;
      const flute = (dx === 0 || dz === 0);
      return flute ? C_IRON_MID : C_IRON_DARK;
    }, () => (isRing ? 'brass' : 'iron'));
  }

  // Street-ward numeral plaque riveted to +Z and -Z column faces (y = 48..57)
  g.box(CX - 3, 48, CZ + 3, CX + 3, 57, CZ + 5, C_BRONZE_DARK, 'brass');
  g.box(CX - 2, 49, CZ + 5, CX + 2, 56, CZ + 5, C_PLAQUE, 'glaze');
  g.box(CX - 1, 51, CZ + 5, CX + 1, 54, CZ + 5, C_IRON_DEEP, 'iron');
  g.box(CX - 3, 48, CZ - 5, CX + 3, 57, CZ - 3, C_BRONZE_DARK, 'brass');
  g.box(CX - 2, 49, CZ - 5, CX + 2, 56, CZ - 5, C_PLAQUE, 'glaze');

  // Mid-height lamplighter's maintenance ladder crossbar (y = 74..76, x = 23..49)
  g.box(25, 74, CZ - 1, 47, 76, CZ + 1, C_IRON_DARK, 'forged_metal');
  g.box(24, 73, CZ - 1, 25, 77, CZ + 1, C_BRASS_GOLD, 'brass');
  g.box(47, 73, CZ - 1, 48, 77, CZ + 1, C_BRASS_GOLD, 'brass');
  g.box(22, 74, CZ, 23, 76, CZ, C_BRASS_BRIGHT, 'brass');
  g.box(49, 74, CZ, 50, 76, CZ, C_BRASS_BRIGHT, 'brass');

  // Crown finial spire rising from y = 107..122 (weathervane mounts on top at y = 122)
  for (let y = 107; y <= 122; y += 1) {
    const r = y <= 112 ? 3.2 - (y - 107) * 0.25 : y <= 116 ? 2.1 : 1.4;
    stampOctagonLayer(g, CX, y, CZ, r, (px, py) =>
      py === 112 || py === 116 || py === 121 ? C_BRASS_GOLD : C_IRON_DARK,
      (px, py) => (py === 112 || py === 116 || py === 121 ? 'brass' : 'forged_metal'));
  }

  // =========================================================================
  // 3. TWIN SYMMETRICAL WROUGHT-IRON SCROLLWORK ARMS (x = 14..58, y = 96..118)
  // =========================================================================
  for (const dir of [-1, 1]) {
    // Upper sweeping gooseneck main arm from column (CX, 104) arcing up to (CX + dir*12, 117) and dropping to lantern hook (CX + dir*22, 114)
    const mainArmPts = [
      [CX + dir * 2, 104, CZ],
      [CX + dir * 7, 111, CZ],
      [CX + dir * 13, 116, CZ],
      [CX + dir * 18, 116, CZ],
      [CX + dir * 22, 113, CZ],
    ];
    stampCurve(g, mainArmPts, 1.35, C_IRON_DEEP, 'forged_metal');
    // Lower scrollwork support strut & inner spiral volute
    const scrollPts = [
      [CX + dir * 3, 94, CZ],
      [CX + dir * 8, 99, CZ],
      [CX + dir * 13, 105, CZ],
      [CX + dir * 18, 111, CZ],
      [CX + dir * 21, 113, CZ],
    ];
    stampCurve(g, scrollPts, 1.0, C_IRON_MID, 'forged_metal');
    // Decorative brass volute rosette in the crook of each arm
    const rx = CX + dir * 10;
    g.box(rx - 1, 104, CZ - 1, rx + 1, 107, CZ + 1, C_BRONZE_DARK, 'brass');
    g.box(rx, 105, CZ - 1, rx, 106, CZ + 1, C_BRASS_GOLD, 'brass');
  }

  // =========================================================================
  // 4. TWIN HEXAGONAL BRASS-CAPPED GLASS PALACE LANTERNS (LEFT x=14, RIGHT x=58)
  // =========================================================================
  for (const lx of [LEFT_LANTERN_X, RIGHT_LANTERN_X]) {
    // Suspension hook & upper stepped hexagonal brass/verdigris pagoda hood (y = 107..114)
    g.box(lx - 1, 112, CZ - 1, lx + 1, 114, CZ + 1, C_BRASS_GOLD, 'brass');
    for (let y = 107; y <= 112; y += 1) {
      const r = 6.4 - (y - 107) * 0.9;
      stampOctagonLayer(g, lx, y, CZ, r, (px, py, pz, dx, dz, oct) => {
        if (py === 107) return oct >= r - 1.2 ? C_BRASS_GOLD : C_BRONZE_DARK;
        return py % 2 === 0 ? C_VERDIGRIS : C_BRONZE_DARK;
      }, 'brass');
    }

    // Lower tapered hexagonal brass & iron lantern bowl + drop finial (y = 89..95)
    for (let y = 89; y <= 95; y += 1) {
      const r = y <= 90 ? 1.5 : y <= 92 ? 3.2 : y <= 94 ? 4.8 : 5.8;
      stampOctagonLayer(g, lx, y, CZ, r, (px, py) =>
        py === 89 || py === 95 ? C_BRASS_GOLD : C_IRON_DARK,
        (px, py) => (py === 89 || py === 95 ? 'brass' : 'iron'));
    }

    // Hollow lantern glass chamber (y = 96..106) with 4 slender bronze corner mullions
    for (const [mx, mz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      g.box(lx + mx, 95, CZ + mz, lx + mx, 107, CZ + mz, C_BRONZE_DARK, 'brass');
    }
    // Central brass burner pedestal anchored to bowl floor (y = 96..97)
    g.box(lx - 1, 96, CZ - 1, lx + 1, 97, CZ + 1, C_BRASS_GOLD, 'brass');

    // Bright 4x6x4 emissive_glow oil-flame mantle core inside each lantern (360-deg visibility!)
    g.box(lx - 2, 98, CZ - 2, lx + 1, 103, CZ + 1, PAL.lampFlame, 'emissive_lamp');
    g.box(lx - 1, 99, CZ - 1, lx, 102, CZ, PAL.lampCore, 'emissive_lamp');
  }

  // Mandatory pre-AO grid inspection
  ctx?.inspectGrid?.(g, 'root');

  // Align glass panes & weathervane pivot strictly to occupied bounding box midpoint
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 8 real glass panes (4 faces per palace lantern, positive 2-tuple size & 3-tuple rotation)
  const glassPanes = [];
  for (const [side, lx] of [['left', LEFT_LANTERN_X], ['right', RIGHT_LANTERN_X]]) {
    const paneW = r3(7.6 * VS);
    const paneH = r3(11.0 * VS);
    const cy = wy(101);
    glassPanes.push(
      { id: `${side}_lantern_glass_front`, position: [wx(lx), cy, wz(CZ + 4.0)], size: [paneW, paneH], rotation: [0, 0, 0], tint: 0xffe4a8, opacity: 0.36 },
      { id: `${side}_lantern_glass_rear`, position: [wx(lx), cy, wz(CZ - 4.0)], size: [paneW, paneH], rotation: [0, 0, 0], tint: 0xffe4a8, opacity: 0.36 },
      { id: `${side}_lantern_glass_west`, position: [wx(lx - 4.0), cy, wz(CZ)], size: [paneW, paneH], rotation: [0, Math.PI * 0.5, 0], tint: 0xffe4a8, opacity: 0.36 },
      { id: `${side}_lantern_glass_east`, position: [wx(lx + 4.0), cy, wz(CZ)], size: [paneW, paneH], rotation: [0, Math.PI * 0.5, 0], tint: 0xffe4a8, opacity: 0.36 },
    );
  }

  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(CX), wy(122), wz(CZ)],
    },
  ];

  const handle = finish(id, g, { ...ctx, lodLevel, inspectGrid: undefined }, {
    roughness: 0.52,
    metalness: 0.58,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  // Pivot-centered wrought-iron & brass directional weathervane finial (`20x12x6`, localMinY === 0)
  const vaneGrid = new VoxelCraftGrid(20, 12, 6, { voxelSizeMeters: VS });
  // Vertical spindle socket at center (x = 9..10, z = 2..3, y = 0..10)
  vaneGrid.box(9, 0, 2, 10, 10, 3, C_IRON_DEEP, 'forged_metal');
  vaneGrid.box(8, 2, 2, 11, 3, 3, C_BRASS_GOLD, 'brass');
  // Horizontal arrow shaft (x = 1..18, y = 6..7, z = 2..3)
  vaneGrid.box(1, 6, 2, 18, 7, 3, C_BRASS_GOLD, 'brass');
  // Arrowhead pointer on right (x = 15..19)
  vaneGrid.box(15, 5, 2, 17, 8, 3, C_BRASS_BRIGHT, 'brass');
  vaneGrid.box(18, 6, 2, 19, 7, 3, C_BRASS_BRIGHT, 'brass');
  // Ornate wrought-iron tail fin on left (x = 0..5, y = 4..10)
  vaneGrid.box(1, 4, 2, 5, 9, 3, C_IRON_MID, 'forged_metal');
  vaneGrid.box(0, 5, 2, 2, 8, 3, C_BRONZE_DARK, 'brass');
  // Top spire bead
  vaneGrid.box(9, 10, 2, 10, 11, 3, C_BRASS_BRIGHT, 'brass');

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    resolvedKineticParts[0].pivot,
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    vaneNode,
  ];

  return handle;
}

export const buildVisual = build;
export default build;
