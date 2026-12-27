/**
 * @file src/content/packs/buildings_rural/regional_steppe_nomad/reg_stp_horse_archery_corral.js
 * Steppe Nomad Regional Landmark 2/4: `reg_stp_horse_archery_corral`
 * (Horse Archery Paddock Corral / 草原骑射柳编马栏)
 *
 * Curved steppe timber-and-willow-wattle horse paddock (~7.8m x 5.6m x 2.8m tall)
 * sculpted at 0.05m micro-voxel precision:
 * - Compacted riding-track earth apron ringed by dry golden steppe grass tufts.
 * - Oval bent-willow wattle hurdle fence laced between gnarled larch posts with
 *   rawhide lashings, capped with split-timber rails and a tall open +Z entry
 *   gate portal with swung-open gate leaves and hanging painted shield medallion.
 * - Northwest woven felt shade lean-to on lashed larch rafters with crimson-cobalt
 *   embroidered border trim and stacked golden fodder bales tucked underneath.
 * - Lashed A-frame leather saddle rack holding a high-cantle steppe wooden saddle,
 *   crimson woven saddle blanket, brass pommel studs, and dangling iron stirrups.
 * - Dry hollowed-log and iron-hooped horse water trough (`fluidContainers`
 *   closedShell: true, dryShell: true, initialMass: 0, zero static water voxels).
 * - Ring of three angled coiled-straw horse-archery target bosses on lashed birch
 *   tripod stands with concentric painted bullseye rings and fletched arrows.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_stp_horse_archery_corral';

const VS = 0.05;
const DIM_X = 166;
const DIM_Y = 64;
const DIM_Z = 122;
const CX = 83;
const CZ = 60;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'fabric',
  'silk',
  'fur',
  'foliage',
  'soil',
  'brass',
  'iron',
  'glaze',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '草原骑射柳编马栏',
  nameEn: 'Horse Archery Paddock Corral',
  lore: '弧形柳编木栏围合的草原骑射驯马场，北隅搭毛毡遮阳偏棚与革带鞍架，内置干涸铁箍原木饮水槽，东侧环列彩绘草编箭靶与羽箭三角架。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 1,
  footprintW: 7.55,
  footprintD: 5.4,
  wallHeightM: 1.65,
  totalHeightM: 2.75,
  roofStyle: 'felt_shade_leanto_open_corral',
  massingTopology: 'curved_wattle_enclosure_leanto_archery_ring',
  signatureFeature: 'willow_wattle_paddock_saddle_rack_and_archery_target_tripods',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'steppe_grassland',
    'windscar_prairie',
    'wind_grassland',
    'windward_meadows',
  ]),
  tags: Object.freeze([
    'regional',
    'steppe',
    'nomad',
    'corral',
    'paddock',
    'archery',
    'stable',
    'landmark',
    'buildings_rural',
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_corral_water',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.7, y: 0.45, z: -1.35 }),
    rimY: 0.65,
    capacityLiters: 180,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_corral_gate',
    role: 'door_entry',
    position: Object.freeze({ x: 0, y: 0, z: 2.55 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_corral_trough',
    role: 'water_basin',
    position: Object.freeze({ x: 0.7, y: 0.65, z: -1.35 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 7.75,
  depthM: 5.55,
  storeyHeightsM: Object.freeze([2.75]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_corral_gate', offsetM: Object.freeze([0, 0, 2.55]), widthM: 1.7, heightM: 2.3 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-3.875, -2.775]),
    Object.freeze([3.875, -2.775]),
    Object.freeze([3.875, 2.775]),
    Object.freeze([-3.875, 2.775]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'wattle_fence', materialKey: 'thatch' }),
    Object.freeze({ zone: 'posts', materialKey: 'timber' }),
    Object.freeze({ zone: 'shade_felt', materialKey: 'fabric' }),
    Object.freeze({ zone: 'trough', materialKey: 'timber' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'sock_corral_trough', kind: 'trough', offsetM: Object.freeze([0.7, 0.65, -1.35]) }),
  ]),
  awningClearanceM: 1.75,
});

function hash2(x, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.7));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.15) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    if (r <= 0.55) {
      if (g.inBounds(cx, cy, cz)) g.set(cx, cy, cz, evalCol(colFn, cx, cy, cz), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.12 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  return {
    soil: paint('plaster', 0x6b5842, { plane: 'xz', variance: 0.12 }),
    soilTrack: paint('plaster', 0x564532, { plane: 'xz', variance: 0.10 }),
    grassDry: paint('thatch', 0x9b8d4e, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.11 }),
    grassOlive: paint('fur', 0x6a703f, { variance: 0.12 }),
    stone: paint('ashlar', 0x7a766d, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.11 }),
    larch: paint('timber', 0x6c4c30, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.10 }),
    larchDark: paint('timber', 0x4c3420, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    birch: paint('timber', 0xd5cab6, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb68b5a, { variance: 0.09 }),
    willow: paint('thatch', 0x8e6b43, { plane: 'xy', courseH: 2, blockW: 5, variance: 0.11 }),
    willowLight: paint('thatch', 0xa98452, { plane: 'xy', courseH: 2, blockW: 5, variance: 0.10 }),
    straw: paint('thatch', 0xc9a857, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.10 }),
    strawDark: paint('thatch', 0x9d7f3b, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.10 }),
    rawhide: paint('thatch', 0x8a6d45, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    feltOat: paint('plaster', 0xd6c6a8, { plane: 'xz', variance: 0.08 }),
    feltCrimson: paint('silk', 0x8e2422, { variance: 0.08 }),
    feltCobalt: paint('silk', 0x264d88, { variance: 0.08 }),
    feltSaffron: paint('silk', 0xd2972c, { variance: 0.08 }),
    leather: paint('plaster', 0x5c3620, { plane: 'xy', variance: 0.09 }),
    leatherDark: paint('plaster', 0x3b2214, { plane: 'xy', variance: 0.08 }),
    iron: paint('metal', 0x41464e, { variance: 0.08 }),
    brass: paint('metal', 0xc4973c, { variance: 0.08 }),
    terracotta: paint('glaze', 0x9d5336, { variance: 0.10 }),
    horsehair: paint('fur', 0xdad0be, { variance: 0.09 }),
    targetCream: paint('plaster', 0xe2d8c2, { plane: 'xy', variance: 0.05 }),
  };
}

/** Build a coiled-straw archery target boss mounted on a lashed birch tripod stand. */
function buildArcheryTarget(g, tx, tz, yawRad, pal) {
  const cos = Math.cos(yawRad);
  const sin = Math.sin(yawRad);
  const bossY = 23;
  const bossR = 9.5;
  const toWorld = (lx, ly, lz) => [
    tx + lx * cos - lz * sin,
    ly,
    tz + lx * sin + lz * cos,
  ];

  // 3 lashed birch tripod legs solidly grounded at y = 0
  const apex = toWorld(0, bossY + 13, -3.5);
  const legBases = [
    toWorld(-9, 0, 5.5),
    toWorld(9, 0, 5.5),
    toWorld(0, 0, -13),
  ];
  for (const base of legBases) {
    drawBeam(g, base, apex, 1.0, 0.85, pal.birch, 'timber');
  }
  // Horizontal wooden easel crossbar supporting bottom rim of straw target boss
  drawBeam(g, toWorld(-9, bossY - 9.5, 2.5), toWorld(9, bossY - 9.5, 2.5), 0.9, 0.9, pal.larch, 'timber');
  // Rope lashings at tripod apex
  drawBeam(g, toWorld(-2, bossY + 11.5, -3.5), toWorld(2, bossY + 11.5, -3.5), 1.3, 1.3, pal.rawhide, 'thatch');

  // Coiled straw boss slightly tilted back against rear tripod leg
  for (let ly = -Math.ceil(bossR); ly <= Math.ceil(bossR); ly += 1) {
    for (let lx = -Math.ceil(bossR); lx <= Math.ceil(bossR); lx += 1) {
      const r = Math.hypot(lx, ly);
      if (r > bossR + 0.15) continue;
      // Tilt plane backward by ~2 voxels from bottom to top
      const tiltZ = -ly * 0.16;
      for (let dz = -2; dz <= 2; dz += 1) {
        const [wx, wy, wz] = toWorld(lx, bossY + ly, dz + 0.5 + tiltZ);
        if (dz === 2) {
          // Concentric painted rings facing +Z local
          let col = pal.targetCream;
          let mat = 'fabric';
          if (r <= 2.1) { col = pal.feltSaffron; mat = 'silk'; }
          else if (r <= 4.3) { col = pal.feltCrimson; mat = 'silk'; }
          else if (r <= 6.7) { col = pal.feltCobalt; mat = 'silk'; }
          else if (r >= bossR - 1.2) { col = pal.rawhide; mat = 'thatch'; }
          g.set(Math.round(wx), Math.round(wy), Math.round(wz), col(Math.round(wx), Math.round(wy), Math.round(wz)), mat);
        } else {
          // Woven coiled golden straw body + rope outer rim binding
          const isRim = r >= bossR - 1.1;
          const col = isRim ? pal.rawhide : ((Math.round(r) & 1) === 0 ? pal.straw : pal.strawDark);
          g.set(Math.round(wx), Math.round(wy), Math.round(wz), col(Math.round(wx), Math.round(wy), Math.round(wz)), 'thatch');
        }
      }
    }
  }

  // Two tiny fletched steppe arrows embedded squarely in the straw target face
  const arrows = [
    { lx: -1.0, ly: 0.6, dx: -1.5, dy: 2.0 },
    { lx: 2.8, ly: -2.2, dx: 1.5, dy: 1.8 },
  ];
  for (const ar of arrows) {
    const pStart = toWorld(ar.lx, bossY + ar.ly, 2.0);
    const pEnd = toWorld(ar.lx + ar.dx, bossY + ar.ly + ar.dy, 10.5);
    drawBeam(g, pStart, pEnd, 0.45, 0.45, pal.larch, 'timber');
    // Silk arrow fletching vanes at tail
    const pFl = toWorld(ar.lx + ar.dx * 0.85, bossY + ar.ly + ar.dy * 0.85, 9.2);
    g.set(Math.round(pFl[0]), Math.round(pFl[1]) + 1, Math.round(pFl[2]), pal.feltCrimson(0, 0, 0), 'silk');
    g.set(Math.round(pEnd[0]), Math.round(pEnd[1]), Math.round(pEnd[2]), pal.horsehair(0, 0, 0), 'silk');
  }
}

/** Build a lashed A-frame timber saddle rack draped with a steppe saddle and stirrups. */
function buildSaddleRack(g, sx, sz, pal) {
  // Grounded A-frame legs (y = 0..17)
  for (const ox of [-9, 9]) {
    drawBeam(g, [sx + ox, 0, sz - 6], [sx + ox, 17, sz], 1.1, 1.0, pal.larchDark, 'timber');
    drawBeam(g, [sx + ox, 0, sz + 6], [sx + ox, 17, sz], 1.1, 1.0, pal.larchDark, 'timber');
    drawBeam(g, [sx + ox, 7, sz - 4], [sx + ox, 7, sz + 4], 0.8, 0.8, pal.larch, 'timber');
    // Rawhide lashings at apex
    drawBeam(g, [sx + ox - 1, 16, sz - 1], [sx + ox + 1, 16, sz + 1], 1.1, 1.1, pal.rawhide, 'thatch');
  }
  // Horizontal ridge beam & lower plank shelf
  drawBeam(g, [sx - 12, 17, sz], [sx + 12, 17, sz], 1.35, 1.35, pal.larch, 'timber');
  g.box(sx - 9, 8, sz - 3, sx + 9, 8, sz + 3, pal.larch, 'timber');

  // Woven crimson-and-ochre saddle blanket draped cleanly over ridge beam
  for (let dx = -7; dx <= 7; dx += 1) {
    const isTrim = Math.abs(dx) >= 6;
    for (let dy = 0; dy <= 7; dy += 1) {
      const zOff = dy < 3 ? 2 : dy < 5 ? 3 : 4;
      const col = isTrim || dy === 7 ? pal.feltSaffron : (Math.abs(dx) + dy) % 4 === 0 ? pal.feltCobalt : pal.feltCrimson;
      const mat = isTrim || dy === 7 ? 'silk' : 'fabric';
      g.set(sx + dx, 18 - dy, sz - zOff, col(sx + dx, 18 - dy, sz - zOff), mat);
      g.set(sx + dx, 18 - dy, sz + zOff, col(sx + dx, 18 - dy, sz + zOff), mat);
    }
    g.box(sx + dx, 18, sz - 2, sx + dx, 19, sz + 2, isTrim ? pal.feltSaffron : pal.feltCrimson, 'fabric');
  }

  // High-cantle oiled leather steppe saddle seated on blanket
  g.box(sx - 4, 20, sz - 2, sx + 4, 20, sz + 2, pal.leather, 'fur');
  // High curved front pommel & rear cantle bows
  for (const [ox, h] of [[-5, 25], [5, 24]]) {
    g.box(sx + ox, 19, sz - 4, sx + ox + (ox < 0 ? 1 : 0), h, sz + 4, pal.leatherDark, 'fur');
    g.box(sx + ox, h, sz - 2, sx + ox + (ox < 0 ? 1 : 0), h + 1, sz + 2, pal.brass, 'brass');
  }
  // Dangling stirrup straps + iron stirrup rings on both sides
  for (const szSide of [-1, 1]) {
    const zSt = sz + szSide * 5;
    drawBeam(g, [sx, 18, sz + szSide * 3], [sx, 11, zSt], 0.55, 0.55, pal.leatherDark, 'fur');
    g.box(sx - 1, 10, zSt, sx + 1, 10, zSt, pal.iron, 'iron');
    g.box(sx - 1, 8, zSt, sx - 1, 10, zSt, pal.iron, 'iron');
    g.box(sx + 1, 8, zSt, sx + 1, 10, zSt, pal.iron, 'iron');
    g.box(sx - 1, 8, zSt, sx + 1, 8, zSt, pal.iron, 'iron');
  }
}

/** Build a hollowed-out DRY carved-log water trough with iron end bands. */
function buildDryWaterTrough(g, tx, tz, pal) {
  // Grounded stone & timber cross-chocks
  for (const ox of [-10, 10]) {
    g.box(tx + ox - 1, 0, tz - 5, tx + ox + 1, 3, tz + 5, pal.larchDark, 'timber');
    g.box(tx + ox - 2, 0, tz - 6, tx + ox + 2, 1, tz + 6, pal.stone, 'stone');
  }
  // Solid bottom & rounded outer log walls (y = 3..13)
  g.box(tx - 13, 3, tz - 6, tx + 13, 13, tz + 6, pal.larch, 'timber');
  // Hollow out dry interior basin (y = 6..13) so it is a true dry closed shell!
  g.clearBox(tx - 11, 6, tz - 4, tx + 11, 13, tz + 4);
  // Dark damp-seasoned interior floor planks
  g.box(tx - 11, 5, tz - 4, tx + 11, 5, tz + 4, pal.larchDark, 'timber');
  // Endgrain log cut faces
  g.box(tx - 13, 5, tz - 4, tx - 13, 11, tz + 4, pal.endgrain, 'endgrain');
  g.box(tx + 13, 5, tz - 4, tx + 13, 11, tz + 4, pal.endgrain, 'endgrain');
  // Forged iron reinforcing straps wrapping both ends & center
  for (const ox of [-12, 0, 12]) {
    g.box(tx + ox, 3, tz - 6, tx + ox, 13, tz - 6, pal.iron, 'iron');
    g.box(tx + ox, 3, tz + 6, tx + ox, 13, tz + 6, pal.iron, 'iron');
    g.box(tx + ox, 3, tz - 6, tx + ox, 3, tz + 6, pal.iron, 'iron');
  }
  // Grounded steppe clay water amphora beside the trough
  const ax = tx + 18;
  const az = tz - 2;
  for (let y = 0; y <= 11; y += 1) {
    const r = y < 2 ? 2.4 : y < 6 ? 3.5 : y < 9 ? 2.6 : 1.5;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= r) g.set(ax + dx, y, az + dz, pal.terracotta(ax + dx, y, az + dz), 'glaze');
      }
    }
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  const RX = 71;
  const RZ = 49;

  // 1. Compacted oval riding-track ground apron & golden steppe grass perimeter
  for (let dz = -55; dz <= 55; dz += 1) {
    for (let dx = -77; dx <= 77; dx += 1) {
      const nd = Math.hypot(dx / (RX + 3), dz / (RZ + 3));
      const warp = Math.sin(dx * 0.14 + dz * 0.11) * 0.04;
      if (nd + warp > 1.01) continue;
      const px = CX + dx;
      const pz = CZ + dz;
      const h = hash2(dx >> 1, dz >> 1, 17);
      if (nd < 0.86) {
        // Organic warped trampled inner riding ring path (no hard oval sticker seam)
        const trackWarp = Math.sin(dx * 0.21 - dz * 0.19) * 0.09 + (h - 0.5) * 0.12;
        const isTrack = (nd + trackWarp) > 0.34 && (nd + trackWarp) < 0.79;
        g.set(px, 0, pz, isTrack ? pal.soilTrack(px, 0, pz) : pal.soil(px, 0, pz), 'soil');
        if (isTrack && h > 0.90) g.set(px, 0, pz, pal.stone(px, 0, pz), 'stone');
      } else {
        g.set(px, 0, pz, h > 0.45 ? pal.grassDry(px, 0, pz) : pal.grassOlive(px, 0, pz), 'foliage');
        if (h > 0.84) {
          g.set(px, 1, pz, pal.grassDry(px, 1, pz), 'foliage');
          if (h > 0.93) g.set(px, 2, pz, pal.grassDry(px, 2, pz), 'foliage');
        }
      }
    }
  }

  // 2. Curved timber-and-willow-wattle paddock fence (skip +Z entry gate arc)
  const postCount = 26;
  const postPts = [];
  for (let i = 0; i < postCount; i += 1) {
    const a = (i / postCount) * Math.PI * 2;
    const deg = (a * 180) / Math.PI;
    // Wide open entry gate gap around +Z (deg ~ 90)
    const isGateGap = Math.abs(deg - 90) < 17;
    const px = Math.round(CX + Math.cos(a) * RX);
    const pz = Math.round(CZ + Math.sin(a) * RZ);
    postPts.push({ a, deg, x: px, z: pz, isGateGap });
  }

  // Draw vertical posts & woven horizontal willow wattle panels between adjacent posts
  for (let i = 0; i < postCount; i += 1) {
    const cur = postPts[i];
    const nxt = postPts[(i + 1) % postCount];
    if (cur.isGateGap && nxt.isGateGap) continue;
    // Determine lean-to rear section (tall posts supporting the NW shade roof)
    const isLeanToRear = cur.deg >= 198 && cur.deg <= 265;
    const postH = isLeanToRear ? 52 : 29 + (i % 3);

    if (!cur.isGateGap) {
      drawBeam(g, [cur.x, 0, cur.z], [cur.x, postH, cur.z], 1.65, 1.4, pal.larchDark, 'timber');
      // Endgrain cut top
      g.box(cur.x - 1, postH, cur.z - 1, cur.x + 1, postH, cur.z + 1, pal.endgrain, 'endgrain');
      // Rawhide top lashing
      drawBeam(g, [cur.x - 2, 23, cur.z], [cur.x + 2, 23, cur.z], 0.65, 0.65, pal.rawhide, 'thatch');
    }

    if (cur.isGateGap || nxt.isGateGap) continue;

    // Intermediate willow upright stakes for woven hurdle basketry relief
    for (let st = 1; st <= 2; st += 1) {
      const t = st / 3;
      const sx = Math.round(cur.x + (nxt.x - cur.x) * t);
      const sz = Math.round(cur.z + (nxt.z - cur.z) * t);
      drawBeam(g, [sx, 0, sz], [sx, 24, sz], 0.75, 0.65, pal.larch, 'timber');
    }

    // 7 woven horizontal bent-willow wattle courses alternating in/out depth
    const nxDir = Math.cos((cur.a + nxt.a) * 0.5);
    const nzDir = Math.sin((cur.a + nxt.a) * 0.5);
    for (let course = 0; course < 7; course += 1) {
      const wy = 4 + course * 3;
      const wOff = (course & 1) === 0 ? 0.9 : -0.9;
      const col = (course & 1) === 0 ? pal.willow : pal.willowLight;
      drawBeam(
        g,
        [cur.x + nxDir * wOff, wy, cur.z + nzDir * wOff],
        [nxt.x + nxDir * wOff, wy, nxt.z + nzDir * wOff],
        0.7,
        0.7,
        col,
        'thatch'
      );
    }
    // Heavier split-timber top rail cap
    drawBeam(g, [cur.x, 26, cur.z], [nxt.x, 26, nxt.z], 1.15, 1.15, pal.larch, 'timber');
  }

  // 3. Tall open +Z entry gate portal & swung-open timber hurdle leaves
  const gX = 18;
  const gZ = CZ + RZ - 2;
  for (const s of [-1, 1]) {
    drawBeam(g, [CX + s * gX, 0, gZ], [CX + s * gX, 46, gZ], 2.2, 1.9, pal.larchDark, 'timber');
    g.box(CX + s * gX - 2, 46, gZ - 2, CX + s * gX + 2, 47, gZ + 2, pal.brassDark, 'brass');
    // Swung-open wooden hurdle gate leaf angling outward slightly for welcoming clear entry
    const leafTipX = CX + s * (gX + 4);
    const leafTipZ = gZ - 14;
    for (const ry of [6, 13, 20]) {
      drawBeam(g, [CX + s * gX, ry, gZ], [leafTipX, ry, leafTipZ], 0.85, 0.85, pal.willowLight, 'timber');
    }
    drawBeam(g, [leafTipX, 4, leafTipZ], [leafTipX, 23, leafTipZ], 0.95, 0.95, pal.larch, 'timber');
    drawBeam(g, [CX + s * gX, 6, gZ], [leafTipX, 20, leafTipZ], 0.7, 0.7, pal.larch, 'timber');
    // Iron strap hinges
    g.box(CX + s * gX - 1, 7, gZ + 2, CX + s * gX + 1, 8, gZ + 2, pal.iron, 'iron');
    g.box(CX + s * gX - 1, 19, gZ + 2, CX + s * gX + 1, 20, gZ + 2, pal.iron, 'iron');
  }
  // Overhead double portal lintel crossbar & central steppe shield medallion
  drawBeam(g, [CX - gX - 5, 42, gZ], [CX + gX + 5, 42, gZ], 1.7, 1.7, pal.larchDark, 'timber');
  drawBeam(g, [CX - gX - 3, 45, gZ], [CX + gX + 3, 45, gZ], 1.1, 1.1, pal.larch, 'timber');
  // Painted round hide shield medallion & dangling horsehair charms
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 4.3) {
        const col = r < 1.6 ? pal.brass : r < 3.0 ? pal.feltCrimson : pal.feltCobalt;
        const mat = r < 1.6 ? 'brass' : 'silk';
        g.set(CX + dx, 43 + dy, gZ + 2, col(CX + dx, 43 + dy, gZ + 2), mat);
      }
    }
  }
  for (const s of [-1, 1]) {
    drawBeam(g, [CX + s * 10, 41, gZ], [CX + s * 10, 34, gZ], 0.65, 0.55, pal.horsehair, 'fur');
  }

  // 4. Northwest woven felt shade lean-to nestled strictly inside the curved fence arc
  const ltX0 = CX - 44;
  const ltX1 = CX - 6;
  const ltZ1 = CZ - 16;
  // Compute exact curved fence Z for each X so ZERO rear posts poke outside the oval fence!
  const fenceZNorth = (wx) => {
    const u = Math.min(0.95, Math.abs(wx - CX) / RX);
    return Math.round(CZ - RZ * Math.sqrt(Math.max(0, 1 - u * u)));
  };
  // Rear & front support posts grounded cleanly at y = 0
  for (const px of [ltX0 + 3, Math.round((ltX0 + ltX1) * 0.5), ltX1 - 2]) {
    const rzPost = fenceZNorth(px) + 3;
    drawBeam(g, [px, 0, ltZ1], [px, 34, ltZ1], 1.5, 1.35, pal.larchDark, 'timber');
    drawBeam(g, [px, 0, rzPost], [px, 53, rzPost], 1.55, 1.35, pal.larchDark, 'timber');
    drawBeam(g, [px, 52, rzPost - 1], [px, 33, ltZ1 + 3], 1.2, 1.1, pal.larch, 'timber');
  }
  // Intermediate rafters following curved rear wall
  for (let rx = ltX0 + 8; rx <= ltX1 - 6; rx += 8) {
    const rzRear = fenceZNorth(rx) + 3;
    drawBeam(g, [rx, 52, rzRear], [rx, 33, ltZ1 + 3], 0.85, 0.85, pal.larch, 'timber');
  }
  // Front header beam & rear curved eave tie-beam
  drawBeam(g, [ltX0, 33, ltZ1], [ltX1, 33, ltZ1], 1.3, 1.3, pal.larchDark, 'timber');
  // Thick woven oatmeal steppe felt shade canopy hugging the curved rear fence cleanly
  for (let x = ltX0 - 1; x <= ltX1 + 2; x += 1) {
    const rzEdge = fenceZNorth(x) + 1;
    const zSpan = Math.max(10, (ltZ1 + 4) - rzEdge);
    for (let z = rzEdge; z <= ltZ1 + 4; z += 1) {
      const t = (z - rzEdge) / zSpan;
      const yRoof = Math.round(54 - t * 20);
      const isEdge = z >= ltZ1 + 2 || x <= ltX0 || x >= ltX1 || z <= rzEdge + 1;
      const isCobalt = z === ltZ1 + 1 || x === ltX0 + 1 || x === ltX1 - 1;
      const col = isEdge ? pal.feltCrimson : isCobalt ? pal.feltCobalt : pal.feltOat;
      const mat = isEdge || isCobalt ? 'silk' : 'fabric';
      g.set(x, yRoof, z, col(x, yRoof, z), mat);
      g.set(x, yRoof - 1, z, pal.feltOat(x, yRoof - 1, z), 'fabric');
      if (z === ltZ1 + 4 && Math.abs(x) % 4 < 3) {
        g.set(x, yRoof - 2, z, pal.feltSaffron(x, yRoof - 2, z), 'silk');
      }
    }
  }
  // Rolled golden straw fodder bales stacked under rear lean-to shelter
  const baleZ = fenceZNorth(ltX0 + 12) + 10;
  for (let bx = ltX0 + 4; bx <= ltX0 + 18; bx += 7) {
    for (let dy = 0; dy <= 7; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.hypot(dy - 3.5, dz) <= 4.1) {
          g.box(bx, dy, baleZ + dz, bx + 5, dy, baleZ + dz, pal.straw, 'thatch');
        }
      }
    }
    g.box(bx + 1, 0, baleZ - 4, bx + 1, 7, baleZ + 4, pal.rawhide, 'thatch');
    g.box(bx + 4, 0, baleZ - 4, bx + 4, 7, baleZ + 4, pal.rawhide, 'thatch');
  }

  // 5. Lashed leather saddle rack (under/beside front of lean-to)
  buildSaddleRack(g, CX - 30, CZ - 24, pal);

  // 6. Dry hollowed-log & iron-hooped water trough + clay amphora
  buildDryWaterTrough(g, CX + 14, CZ - 27, pal);

  // 7. Ring of 3 painted straw horse-archery target bosses on birch tripod stands
  buildArcheryTarget(g, CX + 42, CZ - 10, -Math.PI * 0.48, pal);
  buildArcheryTarget(g, CX + 42, CZ + 18, -Math.PI * 0.68, pal);
  buildArcheryTarget(g, CX - 40, CZ + 19, Math.PI * 0.66, pal);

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
    voxelGrid: g,
    fluidContainers,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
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
  frontageSpec,
  interactionSockets,
  fluidContainers,
  build,
  buildVisual,
  buildAtomicBuffers,
});
