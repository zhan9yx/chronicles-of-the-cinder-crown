/**
 * @file src/content/packs/buildings_rural/regional_desert_oasis/reg_des_windcatcher_wellhouse.js
 * Desert & Canyon Regional Landmark 2/3: `reg_des_windcatcher_wellhouse`
 * (Badgir Wind-Catcher Wellhouse / 绿洲风塔井亭)
 *
 * Stepped octagonal oasis wellhouse crowned by a towering Iranian-style badgir wind-catcher
 * cooling shaft (~5.4m x 5.4m x 8.2m tall) sculpted at 0.0625m micro-voxel resolution:
 * - Three-tier stepped octagonal sandstone stylobate with radial joints and drifted sand edges.
 * - Four monumental open pointed horseshoe arches + four diagonal recessed turquoise niches.
 * - Continuous glazed Persian turquoise, cobalt, lapis & saffron-ochre mosaic frieze bands
 *   wrapping both the wellhouse drum and the upper wind-catcher crown.
 * - Tall battered wind-catcher tower with deeply carved vertical intake louver baffles on all
 *   4 faces and rhythmic protruding acacia-timber scaffolding poles (`toron`) with endgrain tips.
 * - Four corner domed terracotta wind-turrets + brass solar finial reaching ~8.25m.
 * - Dry closed-shell carved octagonal wellhead & projecting arched cistern basin lined in
 *   shimmering azure ceramic glaze tiles (`fluidContainers` dryShell: true, zero static water).
 * - Sturdy timber winch A-frame, wound rope drum, spoked brass-sheave overhead pulley wheel,
 *   vertical taut braided leather-bound rope, and hanging staved brass-hooped water bucket.
 * - Clustered lathe-turned terracotta & glazed amphorae, hanging wrought-iron lantern, and
 *   sculpted desert agave planter.
 *
 * Zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_des_windcatcher_wellhouse';

const VS = 0.0625;
const DIM_X = 104;
const DIM_Y = 148;
const DIM_Z = 104;
const CX = 52;
const CZ = 52;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'fur',
  'emissive_rune',
  'foliage',
  'sand',
]);

export const facadePlan = Object.freeze({
  a: 10,
  b: 94,
  c: 10,
  d: 94,
  grade: 9,
  plate: 58,
  towerTopY: 131,
});

export const spec = Object.freeze({
  id: entryId,
  name: '绿洲风塔井亭',
  nameEn: 'Badgir Wind-Catcher Wellhouse',
  lore: '矗立于绿洲水眼之上的八角阶梯井亭与高耸风塔，四面贯通进风百叶并外挑金合欢脚手木杆，嵌饰绿松石与赭石几何釉砖带，内设黄铜滑轮绞盘吊桶与釉面拱形蓄水池。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 2,
  footprintW: 5.4,
  footprintD: 5.4,
  wallHeightM: 3.625,
  totalHeightM: 8.25,
  roofStyle: 'badgir_windcatcher_corner_cupolas',
  massingTopology: 'stepped_octagonal_pavilion_vertical_louver_tower',
  signatureFeature: 'tall_vertical_intake_louvers_and_brass_pulley_winch',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze(['amber_canyon_badlands', 'red_mesa', 'arid_desert']),
  tags: Object.freeze([
    'regional',
    'desert',
    'oasis',
    'windcatcher',
    'badgir',
    'wellhouse',
    'tower',
    'landmark',
  ]),
});

// Pure-data dry closed-shell cistern basin + inner wellhead shaft
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'wellhouse_arched_cistern_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 310,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'cistern_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.0625, z: 0.9375 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.56,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_wellhouse_winch_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: 2.35 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: 1.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: 2.45 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_wellhouse_south_arch',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.15 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.25 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'wellhouse_winch_station', kind: 'station', socket: 'sock_wellhouse_winch_station', at: Object.freeze([0, 0.5625, 1.25]), domain: 'water_draw' }),
    Object.freeze({ id: 'wellhouse_south_arch', kind: 'door', socket: 'sock_wellhouse_south_arch', at: Object.freeze([0, 0, 2.0]) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.0, 4.5]),
  floors: Object.freeze([0.5625]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'octagonal_well_pavilion',
      name: '八角井亭回廊',
      floor: 1,
      floorYMeters: 0.5625,
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'cardinal_open_arches',
      face: 'front',
      floor: 1,
      clearWidthMeters: 1.625,
      clearHeightMeters: 2.125,
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 5.4,
  depthM: 5.4,
  storeyHeightsM: Object.freeze([3.0, 4.5]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze(['freestanding']),
  entranceSockets: Object.freeze(['sock_wellhouse_south_arch']),
  awningClearanceM: 2.4,
});

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function hash2(a, b, seed = 53) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mosaicFriezeColor(u, v) {
  // Crisp Persian turquoise, deep lapis, saffron ochre & ivory chevron diamond band
  const row = v;
  const phase = ((u % 8) + 8) % 8;
  if (row === 0) return 0x1b3d72; // lapis bottom border
  if (row === 1) return (phase & 1) ? 0xdca030 : 0xf0e3c4; // beaded saffron/ivory edge
  const dy = Math.abs(row - 3);
  const dx = Math.abs(phase - 4);
  if (dx + dy === 0) return 0xdca030;
  if (dx + dy === 1) return 0xf2e6c8;
  if (dx + dy <= 2) return 0x20a6ab; // vivid Persian turquoise
  if (dx + dy === 3) return 0x1d4d85; // cobalt ring
  return 0x1b8f99;
}

function basinAzureColor(u, v) {
  const d = Math.hypot(u, v);
  const ring = Math.floor(d) % 3;
  if (ring === 0) return 0x3dc6de;
  if ((u + v) & 1) return 0x1992b3;
  return 0x137191;
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const mudXY = paint('plaster', 0xdcb486, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045 });
  const mudZY = paint('plaster', 0xd1a778, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.045 });
  const sandAshlar = paint('ashlar', 0xcfa067, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.04 });
  const baseStone = paint('ashlar', 0x997959, { plane: 'xz', blockW: 10, blockD: 10, mortar: true, variance: 0.04 });
  const terraBand = paint('tile', 0xb45c3c, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.03 });
  const acacia = paint('timber', 0x623e24, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.03 });

  // 1. Three-tier stepped octagonal sandstone stylobate (y = 0..9, ~5.38m wide!)
  const tiers = [
    { y0: 0, y1: 3, r: 42.5, col: baseStone, mat: 'stone' },
    { y0: 4, y1: 6, r: 38.5, col: (x, y, z) => (octDist(x - CX, z - CZ) > 36 ? 0xd9bc90 : baseStone(x, y, z)), mat: 'ashlar' },
    { y0: 7, y1: 9, r: 34.5, col: (x, y, z) => (octDist(x - CX, z - CZ) > 32 ? 0xe3c79b : paint('ashlar', 0xc9aa7f, { plane: 'xz', blockW: 8, blockD: 8, mortar: true })(x, y, z)), mat: 'ashlar' },
  ];
  for (const tier of tiers) {
    for (let dz = -43; dz <= 43; dz += 1) {
      for (let dx = -43; dx <= 43; dx += 1) {
        if (octDist(dx, dz) <= tier.r) {
          g.box(CX + dx, tier.y0, CZ + dz, CX + dx, tier.y1, CZ + dz, tier.col, tier.mat);
        }
      }
    }
  }
  // Subtle turquoise mosaic compass inlay on octagonal floor deck
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const d = octDist(dx, dz);
      if (d >= 16 && d <= 18) g.set(CX + dx, 9, CZ + dz, ((dx + dz) & 1) ? 0x1ea1a6 : 0xefe2c0, 'glaze');
    }
  }

  // 2. Octagonal Wellhouse Pavilion Walls (y = 10..53, outer octR = 31.5, inner = 25.5)
  for (let y = 10; y <= 53; y += 1) {
    for (let dz = -32; dz <= 32; dz += 1) {
      for (let dx = -32; dx <= 32; dx += 1) {
        const d = octDist(dx, dz);
        if (d > 31.6 || d < 25.2) continue;
        // Highlighted mosaic frieze band wrapping all 8 faces (y = 46..51)
        if (y >= 46 && y <= 51 && d >= 30.2) {
          const perim = Math.round(Math.atan2(dz, dx) * 32);
          g.set(CX + dx, y, CZ + dz, mosaicFriezeColor(perim, y - 46), 'glaze');
          continue;
        }
        // Dressed ashlar lower sockle (y = 10..15)
        if (y <= 15) {
          g.set(CX + dx, y, CZ + dz, sandAshlar(CX + dx, y, CZ + dz), 'ashlar');
          continue;
        }
        // Alternating corner quoins where horizontal face meets 45-degree chamfer
        const isQuoin = Math.abs(Math.abs(dx) - Math.abs(dz)) >= 14 && Math.abs(Math.abs(dx) - Math.abs(dz)) <= 17;
        if (isQuoin && ((Math.floor(y / 5) & 1) || d > 30.8)) {
          g.set(CX + dx, y, CZ + dz, sandAshlar(CX + dx, y, CZ + dz), 'ashlar');
        } else {
          g.set(CX + dx, y, CZ + dz, Math.abs(dx) > Math.abs(dz) ? mudZY(CX + dx, y, CZ + dz) : mudXY(CX + dx, y, CZ + dz), 'plaster');
        }
      }
    }
  }

  // Carve 4 monumental open pointed horseshoe arches on cardinal faces (+Z, -Z, +X, -X)
  for (const [axis, sign] of [['z', 1], ['z', -1], ['x', 1], ['x', -1]]) {
    for (let y = 10; y <= 43; y += 1) {
      for (let u = -15; u <= 15; u += 1) {
        const ySpring = 27;
        const archR = 13;
        const dy = y - (ySpring + 2);
        const pointedDy = dy > 0 ? dy * 0.90 + Math.abs(u) * 0.22 : dy;
        const dist = Math.hypot(u, pointedDy);
        const inOpen = (y < ySpring - 3 && Math.abs(u) <= 11) || (y >= ySpring - 3 && dist <= archR);
        const inVoussoir = y >= ySpring - 3 && dist > archR && dist <= archR + 3.2;

        for (let dep = 23; dep <= 33; dep += 1) {
          const x = axis === 'z' ? CX + u : CX + sign * dep;
          const z = axis === 'z' ? CZ + sign * dep : CZ + u;
          if (inOpen) {
            g.clear(x, y, z);
          } else if (inVoussoir && dep <= 32) {
            const ang = Math.atan2(dy, u);
            const seg = Math.floor(((ang + Math.PI) / Math.PI) * 9);
            const isKey = Math.abs(u) <= 1 && dy > 0;
            g.set(
              x,
              y,
              z,
              isKey ? 0x20a6ab : (seg & 1 ? 0xdcb374 : 0xb85939),
              isKey ? 'glaze' : (seg & 1 ? 'ashlar' : 'tile')
            );
          }
        }
      }
    }
  }

  // Diagonal chamfered corner recessed turquoise niches (all 4 corners!)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    for (let y = 18; y <= 38; y += 1) {
      for (let off = -4; off <= 4; off += 1) {
        const nx = CX + sx * 21 + off;
        const nz = CZ + sz * 21 - sx * sz * off;
        const dist = octDist(nx - CX, nz - CZ);
        if (dist >= 29 && dist <= 31.6) {
          const isBorder = Math.abs(off) === 4 || y === 18 || y === 38;
          if (!isBorder) {
            g.set(nx, y, nz, y > 33 && Math.abs(off) > 2 ? 0xdca030 : 0x1d8f9d, 'glaze');
            // Recessed back wall effect
            const bx = CX + sx * 20 + off;
            const bz = CZ + sz * 20 - sx * sz * off;
            if (Math.abs(off) <= 2 && y >= 21 && y <= 35) g.set(bx, y, bz, 0x18527d, 'glaze');
          } else {
            g.set(nx, y, nz, 0xe6c897, 'ashlar');
          }
        }
      }
    }
  }

  // 3. Vaulted Pavilion Roof Drum, Stepped Cornice, Terracotta Parapet & 4 Corner Cupolas
  for (let y = 52; y <= 58; y += 1) {
    const r = y === 52 ? 32.5 : y === 53 ? 33.8 : y === 54 ? 34.8 : y <= 56 ? 33.6 : 31.8;
    for (let dz = -36; dz <= 36; dz += 1) {
      for (let dx = -36; dx <= 36; dx += 1) {
        const d = octDist(dx, dz);
        if (d <= r) {
          const isOuter = d >= r - 2.4;
          const col = y === 54
            ? terraBand(CX + dx, y, CZ + dz)
            : (isOuter ? (y === 53 ? 0xb45c3c : 0xdfc193) : 0xc49f74);
          g.set(CX + dx, y, CZ + dz, col, y === 54 || (isOuter && y === 53) ? 'tile' : 'ashlar');
        }
      }
    }
  }
  // Stepped terracotta parapet merlons around pavilion roof rim
  for (let dz = -34; dz <= 34; dz += 1) {
    for (let dx = -34; dx <= 34; dx += 1) {
      const d = octDist(dx, dz);
      if (d < 30.2 || d > 32.2) continue;
      const perim = Math.round(Math.atan2(dz, dx) * 32);
      const local = ((perim % 6) + 6) % 6;
      const mh = local >= 1 && local <= 4 ? (local === 2 || local === 3 ? 4 : 2) : 0;
      for (let dy = 0; dy <= mh; dy += 1) {
        g.set(CX + dx, 58 + dy, CZ + dz, dy === mh ? 0xb85e3c : 0xdcb688, dy === mh ? 'tile' : 'plaster');
      }
    }
  }
  // Four chamfered corner mini-cupola wind-turrets framing the badgir base
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const tx = CX + sx * 21;
    const tz = CZ + sz * 21;
    lathe(g, tx, tz, [[57, 5.5], [61, 5.2], [63, 4.8], [67, 3.2], [69, 1.4]], (x, y, z) => (y <= 61 ? 0xdcb688 : (y === 62 ? 0x1ea1a6 : 0xb85d3c)), 'tile');
    // Turquoise collar band around cupola base
    g.ellipsoid(tx, 62, tz, 5.1, 0.7, 5.1, 0x1fa3a8, 'glaze');
    // Tiny brass dome finial
    strand(g, [[tx, 69, tz], [tx, 72, tz]], 0xd9a234, 0, 'brass');
    g.set(tx, 71, tz, 0xe8b642, 'brass');
  }

  // 4. Stepped Transition Collar -> Towering Badgir Wind-Catcher Shaft (y = 58..119)
  for (let y = 58; y <= 65; y += 1) {
    const half = 22 - Math.floor((y - 58) * 0.75);
    g.box(CX - half, y, CZ - half, CX + half, y, CZ + half, (x, yy, z) => (yy % 3 === 0 ? sandAshlar(x, yy, z) : mudXY(x, yy, z)), 'ashlar');
  }

  // Main wind-catcher cooling shaft with deep vertical intake louver baffles on ALL 4 faces!
  for (let y = 66; y <= 118; y += 1) {
    const batter = y > 96 ? 1 : 0; // crisp desert inward taper
    const half = 17 - batter;
    // Solid interior X-shaped diagonal baffle divider channels (cool wind chutes!)
    for (let i = -half + 2; i <= half - 2; i += 1) {
      g.set(CX + i, y, CZ + i, 0x8e6b4a, 'plaster');
      g.set(CX + i, y, CZ - i, 0x8e6b4a, 'plaster');
    }
    // Corner masonry piers (thick structural anchors)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const px0 = CX + (sx < 0 ? -half : half - 3);
        const px1 = CX + (sx < 0 ? -half + 3 : half);
        const pz0 = CZ + (sz < 0 ? -half : half - 3);
        const pz1 = CZ + (sz < 0 ? -half + 3 : half);
        const isQuoin = Math.floor(y / 6) & 1;
        g.box(px0, y, pz0, px1, y, pz1, isQuoin ? sandAshlar : mudXY, isQuoin ? 'ashlar' : 'plaster');
      }
    }
    // Continuous upper crown collar & louver lintel band (solid shell at top & bottom of louvers)
    const isLouverZone = y >= 70 && y <= 111;
    if (!isLouverZone) {
      for (let d = -half; d <= half; d += 1) {
        for (const s of [-1, 1]) {
          // Glazed turquoise-ochre mosaic crown frieze (y = 113..118)
          const isMosaic = y >= 113 && y <= 118;
          const col = isMosaic ? mosaicFriezeColor(d + 20, y - 113) : mudXY(CX + d, y, CZ + s * half);
          const mat = isMosaic ? 'glaze' : 'plaster';
          g.box(CX + d, y, CZ + s * (half - 2), CX + d, y, CZ + s * half, col, mat);
          g.box(CX + s * (half - 2), y, CZ + d, CX + s * half, y, CZ + d, isMosaic ? mosaicFriezeColor(d + 28, y - 113) : mudZY(CX + s * half, y, CZ + d), mat);
        }
      }
    } else {
      // 5 tall vertical intake louver fins recessed cleanly on ALL 4 sides (razorsharp shadow stripes!)
      const fins = [-9, -4.5, 0, 4.5, 9];
      for (const fPos of fins) {
        const fi = Math.round(fPos);
        for (const s of [-1, 1]) {
          // Thin projecting vertical mudbrick fin blades
          g.box(CX + fi, y, CZ + s * (half - 4), CX + fi, y, CZ + s * half, 0xe0bd8e, 'plaster');
          g.box(CX + s * (half - 4), y, CZ + fi, CX + s * half, y, CZ + fi, 0xd8b282, 'plaster');
        }
      }
      // Cross horizontal tie-bars bracing louvers at 3 elevations
      if (y === 83 || y === 97) {
        for (let d = -half + 3; d <= half - 3; d += 1) {
          for (const s of [-1, 1]) {
            g.box(CX + d, y, CZ + s * (half - 2), CX + d, y, CZ + s * (half - 1), 0x623e24, 'timber');
            g.box(CX + s * (half - 2), y, CZ + d, CX + s * (half - 1), y, CZ + d, 0x623e24, 'timber');
          }
        }
      }
      // Inner shadowed backing plates deeper inside (depth = half - 5) for strong contrast
      for (let d = -half + 4; d <= half - 4; d += 1) {
        for (const s of [-1, 1]) {
          g.set(CX + d, y, CZ + s * (half - 6), 0x3b2b20, 'stone');
          g.set(CX + s * (half - 6), y, CZ + d, 0x3b2b20, 'stone');
        }
      }
      // Subtle arched masonry heads crowning each vertical intake louver slot
      if (y === 110 || y === 111) {
        for (const s of [-1, 1]) {
          for (const slotX of [-11, -7, -2, 2, 7, 11]) {
            g.box(CX + slotX - 1, y, CZ + s * (half - 2), CX + slotX + 1, y, CZ + s * half, 0xe0bd8e, 'ashlar');
            g.box(CX + s * (half - 2), y, CZ + slotX - 1, CX + s * half, y, CZ + slotX + 1, 0xd8b282, 'ashlar');
          }
        }
      }
    }
  }

  // Protruding acacia-timber `toron` scaffolding poles on ALL 4 faces of wind-catcher!
  for (const py of [72, 84, 96, 108]) {
    const batter = py > 96 ? 1 : 0;
    const half = 17 - batter;
    const offsets = py % 24 === 0 ? [-14, -7, 7, 14] : [-15, 0, 15];
    for (const off of offsets) {
      for (const s of [-1, 1]) {
        // Z faces
        g.box(CX + off, py, CZ + s * (half - 3), CX + off + 1, py + 1, CZ + s * (half + 5), 0x6b4528, 'timber');
        g.box(CX + off, py, CZ + s * (half + 5), CX + off + 1, py + 1, CZ + s * (half + 5), 0x8d633c, 'timber');
        // X faces
        g.box(CX + s * (half - 3), py, CZ + off, CX + s * (half + 5), py + 1, CZ + off + 1, 0x6b4528, 'timber');
        g.box(CX + s * (half + 5), py, CZ + off, CX + s * (half + 5), py + 1, CZ + off + 1, 0x8d633c, 'timber');
      }
    }
  }

  // 5. Wind-Catcher Projecting Cornice, Stepped Crenellations & Brass Solar Finial (y = 119..131 -> 8.25m!)
  g.box(CX - 18, 119, CZ - 18, CX + 18, 120, CZ + 18, terraBand, 'tile');
  g.box(CX - 19, 121, CZ - 19, CX + 19, 122, CZ + 19, sandAshlar, 'ashlar');
  // Stepped corner pinnacles & crenellated parapet edge
  for (let i = -18; i <= 18; i += 1) {
    const local = ((i + 20) % 6);
    const mh = local >= 1 && local <= 4 ? (local === 2 || local === 3 ? 3 : 2) : 0;
    for (const s of [-1, 1]) {
      for (let dy = 0; dy <= mh; dy += 1) {
        g.set(CX + i, 123 + dy, CZ + s * 18, dy === mh ? 0xb85e3c : 0xe3c393, dy === mh ? 'tile' : 'ashlar');
        g.set(CX + s * 18, 123 + dy, CZ + i, dy === mh ? 0xb85e3c : 0xe3c393, dy === mh ? 'tile' : 'ashlar');
      }
    }
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(CX + sx * 17, 123, CZ + sz * 17, CX + sx * 18, 127, CZ + sz * 18, 0xb85e3c, 'tile');
      g.set(CX + sx * 17, 128, CZ + sz * 17, 0xdca434, 'brass');
    }
  }
  // Low central pyramidal terracotta cap + burnished brass solar-sphere finial
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = 14 - dy * 2;
    g.box(CX - r, 122 + dy, CZ - r, CX + r, 122 + dy, CZ + r, dy & 1 ? 0xa75031 : 0xc26640, 'tile');
  }
  g.box(CX - 2, 127, CZ - 2, CX + 2, 128, CZ + 2, 0xc89632, 'brass');
  g.ellipsoid(CX, 130, CZ, 2.0, 1.8, 2.0, 0xe8b540, 'brass');
  g.set(CX, 131, CZ, 0xf2c85c, 'brass');

  // 6. Central Octagonal Wellhead Curb & Projecting Arched Cistern Basin (DRY hollow shell!)
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const d = octDist(dx, dz);
      if (d <= 10.6 && d >= 7.0) {
        g.box(CX + dx, 10, CZ + dz, CX + dx, 18, CZ + dz, sandAshlar(CX + dx, 14, CZ + dz), 'ashlar');
        g.set(CX + dx, 19, CZ + dz, 0xe5ca9e, 'ashlar');
      } else if (d < 7.0) {
        // Dark deep glazed ceramic well interior ring (0 static water!)
        g.set(CX + dx, 10, CZ + dz, basinAzureColor(dx, dz), 'glaze');
      }
    }
  }
  // Projecting semicircular arched cistern basin on front (+Z) rim of wellhead (hollow dry shell!)
  for (let dz = 8; dz <= 23; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const dist = Math.hypot(dx, (dz - 8) * 0.85);
      if (dist > 11.2) continue;
      if (dist >= 8.2) {
        g.box(CX + dx, 10, CZ + dz, CX + dx, 16, CZ + dz, (dx + dz) % 5 === 0 ? 0x20a6ab : 0xdcb989, (dx + dz) % 5 === 0 ? 'glaze' : 'ashlar');
        g.set(CX + dx, 17, CZ + dz, 0xe6ca9c, 'ashlar');
      } else {
        g.box(CX + dx, 10, CZ + dz, CX + dx, 13, CZ + dz, basinAzureColor(dx, dz - 12), 'glaze');
      }
    }
  }
  // Tiny carved brass overflow gargoyle spout lip from wellhead into cistern basin
  g.box(CX - 1, 16, CZ + 9, CX + 1, 17, CZ + 13, 0xd4a036, 'brass');

  // 7. Sturdy Timber A-Frame Winch, Spoked Brass Pulley Wheel, Coiled Rope & Hanging Bucket
  // Anchor A-frame trestles cleanly to wellhouse floor y = 9..10
  for (const s of [-1, 1]) {
    const wx = CX + s * 11;
    strand(g, [[wx, 10, CZ - 5], [wx, 37, CZ]], 0x5c3c22, 1, 'timber');
    strand(g, [[wx, 10, CZ + 5], [wx, 37, CZ]], 0x5c3c22, 1, 'timber');
    g.box(wx - 1, 10, CZ - 6, wx + 1, 12, CZ + 6, 0x86684c, 'stone'); // stone shoes
    g.box(wx - 1, 24, CZ - 2, wx + 1, 28, CZ + 2, 0x2b3036, 'iron'); // iron bearing strap
  }
  // Top timber lintel beam + winding drum axle
  g.box(CX - 12, 36, CZ - 2, CX + 12, 39, CZ + 2, acacia, 'timber');
  g.box(CX - 13, 26, CZ, CX + 16, 26, CZ, 0x2b3036, 'iron'); // iron axle
  // Hand crank on right side
  strand(g, [[CX + 16, 26, CZ], [CX + 16, 30, CZ], [CX + 20, 30, CZ]], 0x2b3036, 0, 'iron');
  // Coiled leather/hemp rope drum
  for (let x = CX - 6; x <= CX + 6; x += 1) {
    const col = (x & 1) ? 0x8b5b34 : 0xa37144;
    g.ellipsoid(x, 26, CZ, 0.6, 2.2, 2.2, col, 'fur');
  }
  // Overhead burnished brass pulley sheave mounted cleanly below beam
  g.box(CX - 2, 31, CZ - 1, CX + 2, 36, CZ + 1, 0x2b3036, 'iron');
  g.ellipsoid(CX, 32, CZ, 1.4, 3.0, 3.0, 0xdca434, 'brass');
  g.clearBox(CX, 31, CZ - 1, CX, 33, CZ + 1);
  // Taut braided rope descending straight from pulley to hanging bucket
  for (let y = 21; y <= 31; y += 1) {
    g.set(CX, y, CZ + 2, (y & 1) ? 0x8b5b34 : 0xb07c49, 'fur');
  }
  // Hanging staved oak & brass-hooped leather-strapped bucket above wellhead rim
  strand(g, [[CX - 2, 21, CZ + 2], [CX, 22, CZ + 2], [CX + 2, 21, CZ + 2]], 0x7c4e2a, 0, 'fur');
  lathe(g, CX, CZ + 2, [[16, 2.4], [19, 3.0], [21, 3.2]], 0x6c4627, 'timber');
  g.ellipsoid(CX, 17, CZ + 2, 2.7, 0.6, 2.7, 0xd4a036, 'brass');
  g.ellipsoid(CX, 20, CZ + 2, 3.3, 0.6, 3.3, 0xd4a036, 'brass');

  // 8. Hanging Wrought-Iron Oasis Arch Lantern (+Z entrance, grounded solidly into vault at y=46!)
  strand(g, [[CX, 46, CZ + 28], [CX, 35, CZ + 28]], 0x2a2f36, 0, 'iron');
  g.box(CX - 2, 32, CZ + 26, CX + 2, 35, CZ + 30, 0xd09a34, 'brass');
  g.box(CX - 1, 33, CZ + 27, CX + 1, 34, CZ + 29, 0xffca60, 'emissive_rune');
  g.set(CX, 31, CZ + 28, 0xd09a34, 'brass');
  // Clear side brass bars so emissive lantern core glows warmly on all 4 sides
  g.clear(CX - 2, 33, CZ + 28);
  g.clear(CX + 2, 33, CZ + 28);
  g.clear(CX, 33, CZ + 26);
  g.clear(CX, 33, CZ + 30);
  g.clear(CX - 2, 34, CZ + 28);
  g.clear(CX + 2, 34, CZ + 28);
  g.clear(CX, 34, CZ + 26);
  g.clear(CX, 34, CZ + 30);

  // 9. Terracotta Amphora Cluster & Desert Agave Planter on Stepped Apron
  // Front-left amphora cluster (grounded directly on step y = 4 or 7)
  lathe(g, 27, 76, [[7, 2.2], [11, 4.0], [16, 3.6], [19, 1.5], [21, 2.4]], 0xbd603b, 'tile');
  strand(g, [[24, 15, 76], [22, 18, 76], [25, 20, 76]], 0xa54f30, 0, 'tile');
  strand(g, [[30, 15, 76], [32, 18, 76], [29, 20, 76]], 0xa54f30, 0, 'tile');
  lathe(g, 33, 81, [[7, 1.6], [10, 2.8], [13, 2.5], [16, 1.1], [17, 1.7]], 0xc97442, 'tile');
  lathe(g, 21, 80, [[4, 1.8], [7, 2.8], [11, 2.2], [13, 1.0], [14, 1.5]], 0x1ea1a6, 'glaze');
  // Rear-right terracotta oil jugs
  lathe(g, 76, 28, [[7, 1.9], [10, 3.4], [14, 2.8], [17, 1.3], [18, 1.8]], 0xb85838, 'tile');
  lathe(g, 81, 32, [[4, 1.4], [7, 2.3], [10, 1.8], [12, 1.0]], 0xd49642, 'fabric');

  // Front-right sculpted desert agave in sandstone planter box
  g.box(72, 7, 74, 80, 12, 82, 0xd8b98a, 'ashlar');
  g.box(73, 11, 75, 79, 11, 81, 0xbfa070, 'sand');
  for (let b = 0; b < 8; b += 1) {
    const ang = (b / 8) * Math.PI * 2;
    const tx = 76 + Math.round(Math.cos(ang) * 5);
    const tz = 78 + Math.round(Math.sin(ang) * 5);
    strand(g, [[76, 11, 78], [76 + Math.round(Math.cos(ang) * 3), 15, 78 + Math.round(Math.sin(ang) * 3)], [tx, 17 + (b & 1) * 2, tz]], b & 1 ? 0x4b7752 : 0x3b6344, 0, 'foliage');
  }
  strand(g, [[76, 11, 78], [76, 21, 78]], 0x5c8a62, 0, 'foliage');

  // 10. Smooth wind-blown sand drifts hugging octagonal stylobate edges (zero confetti dots)
  const driftAnchors = [
    { cx: CX - 30, cz: CZ + 30, rx: 9, rz: 9, h: 3 },
    { cx: CX + 31, cz: CZ + 29, rx: 8, rz: 8, h: 2 },
    { cx: CX - 29, cz: CZ - 30, rx: 8, rz: 8, h: 2 },
  ];
  for (const dr of driftAnchors) {
    for (let dz = -dr.rz; dz <= dr.rz; dz += 1) {
      for (let dx = -dr.rx; dx <= dr.rx; dx += 1) {
        const d = Math.hypot(dx / dr.rx, dz / dr.rz);
        if (d > 1.0) continue;
        const h = Math.floor((1.0 - d) * dr.h);
        for (let y = 0; y <= h; y += 1) {
          if (!g.get(dr.cx + dx, y, dr.cz + dz)) {
            g.set(dr.cx + dx, y, dr.cz + dz, y === h ? 0xe0bd85 : 0xcfa468, 'sand');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    atomicSpec,
    voxelGrid: g,
    fluidContainers,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    facadePlan,
    frontageSpec,
    interiorMeta,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.object3D.userData.fluidContainers = fluidContainers;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  frontageSpec,
  interiorMeta,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
  buildAtomicBuffers,
});
