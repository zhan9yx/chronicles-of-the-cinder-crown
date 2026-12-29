/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_fork_twinpost_arch.js
 * Skill 15 Mastercraft standalone architecture module for LA19 Roads, Bridges and Waystations:
 * `c10_rdw_fork_twinpost_wood_arch` (三岔木牌坊 / Crossroad Twin-Post Timber Archway).
 *
 * Monumental crossroad twin-post ceremonial timber archway (paifang frontier gate):
 * - Grounded at y = 0 on a walkable flagstone three-way crossroad plaza (`interiorMeta.rooms`)
 *   with embedded compass medallion, carriage wheel tracks, and flanking low stone balustrade wings.
 * - Heavy mortised cedar main columns anchored in stepped carved stone plinths with projecting
 *   drum buttresses (baogushi), diagonal timber brace struts (qiangzhu), and flanking side wing posts.
 * - Multi-tiered carved bracket sets (dougong-inspired corbels), pierced fretwork transoms,
 *   gilded inscribed central archway plaque, and tiered upturned clay-tile eaves roofs with
 *   glazed drip-tiles and dragon-fish ridge finials.
 * - Hanging carved directional road signboards, glowing suspended waystation lanterns, fluttering
 *   silk road banners (`clothParts`), and flanking stone waymarker stelae & lantern piers.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_fork_twinpost_wood_arch';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 192; // 12.00m wide across crossroad archway
const DIM_Y = 144; // 9.00m vertical envelope
const DIM_Z = 112; // 7.00m deep across plaza and flanking wings

const CX = 96;
const CZ = 56;

export const facadePlan = Object.freeze({
  a: 8,
  b: 183,
  c: 8,
  d: 103,
  grade: 5,
  plate: 132,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(60 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_arch_passage',
      name: '牌坊主通道石板广场',
      floor: 1,
      floorYMeters: r3(5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 64, x1: 128, y0: 5, y1: 63, z0: 4, z1: 107 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_fork_plaza',
      name: '西侧三岔指路石坪',
      floor: 1,
      floorYMeters: r3(5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 4, x1: 52, y0: 5, y1: 54, z0: 36, z1: 76 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_fork_plaza',
      name: '东侧三岔灯柱石坪',
      floor: 1,
      floorYMeters: r3(5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 140, x1: 187, y0: 5, y1: 54, z0: 36, z1: 76 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([
    Object.freeze({
      id: 'north_archway_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(60 * VOXEL_SIZE),
      clearHeightMeters: r3(58 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 66, x1: 126, y0: 5, y1: 63, z0: 44, z1: 56 }),
    }),
    Object.freeze({
      id: 'south_archway_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(60 * VOXEL_SIZE),
      clearHeightMeters: r3(58 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 66, x1: 126, y0: 5, y1: 63, z0: 56, z1: 68 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '三岔木牌坊',
  nameZh: '三岔木牌坊',
  nameEn: 'Crossroad Twin-Post Timber Archway',
  lore: '矗立于官道三岔口的双柱重檐木牌坊，下承雕花须弥石座与抱鼓夹杆石，上叠层层斗拱飞檐与鎏金题额，两侧悬刻木指路牌与迎风官道旌旗，辅以石砌护栏、指路碑与青石路灯柱。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3(184 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(140 * VOXEL_SIZE),
  roofStyle: 'tiered_upturned_paifang_eaves',
  massingTopology: 'twin_post_ceremonial_timber_archway',
  signatureFeature: 'dougong_corbels_upturned_eaves_and_hanging_road_signs',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['archway', 'paifang', 'crossroad', 'timber', 'waystation']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

let _activeMatKeyMap = null;
function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  const resolvedMat = mat ?? (_activeMatKeyMap && _activeMatKeyMap.get(color)) ?? 'ashlar';
  g.box(ax, ay, az, bx, by, bz, color, resolvedMat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addStoneDrumPlinth(g, cx, cz, P) {
  // Stepped carved stone sumeru pedestal (y = 5..18)
  clampBox(g, cx - 9, 5, cz - 11, cx + 9, 8, cz + 11, P.plinthDark);
  clampBox(g, cx - 8, 9, cz - 10, cx + 8, 12, cz + 10, P.plinthStone);
  // Recessed lotus waist & projecting upper cap
  clampBox(g, cx - 7, 13, cz - 9, cx + 7, 15, cz + 9, P.carvedStone);
  clampBox(g, cx - 8, 16, cz - 10, cx + 8, 18, cz + 10, P.carvedLight);

  // Projecting front & rear carved stone drum buttresses (baogushi / 抱鼓石)
  for (const s of [-1, 1]) {
    const zNear = cz + s * 6;
    const zFar = cz + s * 20;
    const za = Math.min(zNear, zFar);
    const zb = Math.max(zNear, zFar);
    // Lower pedestal tail
    clampBox(g, cx - 4, 5, za, cx + 4, 12, zb, P.plinthStone);
    clampBox(g, cx - 5, 5, za, cx + 5, 7, zb + (s > 0 ? 1 : -1), P.plinthDark);
    // Upright carved clamping slab
    clampBox(g, cx - 3, 13, Math.min(cz + s * 5, cz + s * 15), cx + 3, 28, Math.max(cz + s * 5, cz + s * 15), P.carvedStone);
    // Sculpted circular stone drum scroll at outer end
    const drumZ = cz + s * 16;
    const drumY = 19;
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dz, dy);
        if (d <= 5.6) {
          clampBox(
            g,
            cx - 3,
            drumY + dy,
            drumZ + dz,
            cx + 3,
            drumY + dy,
            drumZ + dz,
            d >= 4.2 ? P.carvedLight : P.plinthStone
          );
        }
      }
    }
    // Raised bronze boss on both sides of the carved drum
    clampBox(g, cx - 4, drumY - 1, drumZ - 1, cx + 4, drumY + 1, drumZ + 1, P.bronze, 'forged_metal');
    // Small seated stone guardian lion finial atop the drum
    clampBox(g, cx - 2, 25, drumZ - 2, cx + 2, 29, drumZ + 2, P.carvedLight);
    clampBox(g, cx - 1, 30, drumZ - 1, cx + 1, 31, drumZ + 1, P.carvedStone);
  }
}

function addChamferedColumn(g, cx, cz, y0, y1, halfW, P, isMain) {
  // Core timber shaft (octagonal chamfered cross-section)
  clampBox(g, cx - halfW, y0, cz - (halfW - 1), cx + halfW, y1, cz + (halfW - 1), isMain ? P.lacquerRed : P.cedarMain);
  clampBox(g, cx - (halfW - 1), y0, cz - halfW, cx + (halfW - 1), y1, cz + halfW, isMain ? P.lacquerRed : P.cedarMain);
  // Subtle vertical fluting ribs on cardinal faces for crisp shadow relief
  clampBox(g, cx - 1, y0 + 2, cz - halfW, cx + 1, y1 - 2, cz + halfW, isMain ? P.lacquerRedBright : P.cedarWarm);
  clampBox(g, cx - halfW, y0 + 2, cz - 1, cx + halfW, y1 - 2, cz + 1, isMain ? P.lacquerRedBright : P.cedarWarm);

  // Forged iron reinforcing collar hoops with bronze rivet studs
  const bands = isMain ? [22, 38, 56, 72, 90] : [22, 42, 62, 78];
  for (const by of bands) {
    if (by < y0 + 1 || by > y1 - 2) continue;
    clampBox(g, cx - halfW - 1, by, cz - halfW, cx + halfW + 1, by + 1, cz + halfW, P.iron, 'forged_metal');
    clampBox(g, cx - halfW, by, cz - halfW - 1, cx + halfW, by + 1, cz + halfW + 1, P.iron, 'forged_metal');
    for (const sx of [-1, 1]) {
      clampBox(g, cx + sx * (halfW + 1), by, cz, cx + sx * (halfW + 1), by + 1, cz, P.bronzeBright, 'forged_metal');
    }
    for (const sz of [-1, 1]) {
      clampBox(g, cx, by, cz + sz * (halfW + 1), cx, by + 1, cz + sz * (halfW + 1), P.bronzeBright, 'forged_metal');
    }
  }
}

function addDiagonalBraceStrut(g, cx, cz, sideZ, yTop, zFoot, P) {
  // Grounded stone anchor shoe for the timber brace strut (qiangzhu / 戗柱)
  clampBox(g, cx - 4, 5, zFoot - 4, cx + 4, 10, zFoot + 4, P.plinthDark);
  clampBox(g, cx - 3, 11, zFoot - 3, cx + 3, 15, zFoot + 3, P.carvedLight);

  // Sloped timber brace running from (cx, 14, zFoot) up into main column at (cx, yTop, cz + sideZ * 4)
  const yStart = 14;
  const zStart = zFoot;
  const zEnd = cz + sideZ * 4;
  const steps = yTop - yStart;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const y = yStart + i;
    const z = Math.round(zStart + (zEnd - zStart) * t);
    clampBox(g, cx - 2, y, z - 2, cx + 2, y, z + 2, P.cedarDark);
    if (i % 14 === 6) {
      clampBox(g, cx - 3, y, z - 3, cx + 3, y + 1, z + 3, P.iron, 'forged_metal');
    }
  }
  // Horizontal carved mortise tie-bar halfway up linking brace to main column
  const midY = Math.round((yStart + yTop) * 0.54);
  const midZ = Math.round((zStart + zEnd) * 0.5);
  clampBox(g, cx - 2, midY - 1, Math.min(cz, midZ), cx + 2, midY + 2, Math.max(cz, midZ), P.cedarWarm);
  clampBox(g, cx - 3, midY, midZ - 1, cx + 3, midY + 1, midZ + 1, P.bronze, 'forged_metal');
}

function addDougongBracketCluster(g, cx, cz, baseY, tiers, P) {
  // Multi-tiered dougong-inspired corbel cluster stepping outward in both X and Z
  for (let t = 0; t < tiers; t += 1) {
    const y0 = baseY + t * 3;
    const y1 = y0 + 2;
    const spreadX = 3 + t * 2;
    const spreadZ = 4 + t * 3;
    const capColor = t % 2 === 0 ? P.cedarDark : P.lacquerRed;
    // Cross-arms (gong)
    clampBox(g, cx - spreadX, y0, cz - 2, cx + spreadX, y1, cz + 2, capColor);
    clampBox(g, cx - 2, y0, cz - spreadZ, cx + 2, y1, cz + spreadZ, capColor);
    // Bearing blocks (dou) at arm tips
    for (const sx of [-1, 1]) {
      clampBox(g, cx + sx * spreadX - 1, y0 + 1, cz - 2, cx + sx * spreadX + 1, y1 + 1, cz + 2, P.beamOchre);
    }
    for (const sz of [-1, 1]) {
      clampBox(g, cx - 2, y0 + 1, cz + sz * spreadZ - 1, cx + 2, y1 + 1, cz + sz * spreadZ + 1, P.beamGold);
    }
  }
}

function addTieredUpturnedRoof(g, { x0, x1, z0, z1, baseY, rise, ridgeHalfX, P, addFinials = false }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const halfW = (x1 - x0) * 0.5;
  const halfD = (z1 - z0) * 0.5;

  // Coffered timber eave purlins & underside rafters supporting the overhang
  clampBox(g, x0 + 3, baseY - 2, z0 + 3, x1 - 3, baseY, z1 - 3, P.cedarDark);
  for (let rx = x0 + 4; rx <= x1 - 4; rx += 5) {
    clampBox(g, rx, baseY - 2, z0 + 1, rx + 1, baseY - 1, z1 - 1, P.cedarWarm);
  }
  for (let rz = z0 + 4; rz <= z1 - 4; rz += 5) {
    clampBox(g, x0 + 1, baseY - 2, rz, x1 - 1, baseY - 1, rz + 1, P.cedarWarm);
  }

  // Sweeping concave clay-tile roof surface with pronounced upturned corner eaves (feiyan)
  for (let z = z0; z <= z1; z += 3) {
    const zEnd = Math.min(z1, z + 2);
    const vz = Math.abs(z - cz) / Math.max(1, halfD);
    for (let x = x0; x <= x1; x += 3) {
      const xEnd = Math.min(x1, x + 2);
      const dx = Math.abs(x - cx);
      const vx = Math.max(0, (dx - ridgeHalfX) / Math.max(1, halfW - ridgeHalfX));
      const t = Math.max(vx, vz);
      // Concave Chinese roof profile: steeper near ridge, flattening then kicking up at corners
      const concave = Math.pow(Math.max(0, 1 - t), 1.38);
      const cornerFactor = Math.pow(Math.min(1, vx * 1.15), 2.2) * Math.pow(Math.min(1, vz * 1.15), 2.2);
      const eaveKick = Math.round(cornerFactor * 5.2 + Math.pow(t, 4) * 1.6);
      const topY = baseY + Math.round((rise * concave + eaveKick) / 3) * 3;
      const isTileRib = (x - x0) % 12 === 0;
      const isOuterEdge = x <= x0 + 1 || xEnd >= x1 - 1 || z <= z0 + 1 || zEnd >= z1 - 1;
      const isHipRidge = Math.abs(vx - vz) < 0.08 && t > 0.18;

      const roofColor = isOuterEdge
        ? P.eaveGreen
        : isHipRidge
          ? P.tileRidge
          : isTileRib
            ? P.tileDark
            : P.tileMid;

      const thickTop = topY + (isHipRidge ? 1 : 0);
      const thickBot = Math.max(baseY - 1, topY - 2);
      clampBox(g, x, thickBot, z, xEnd, thickTop, zEnd, roofColor);
    }
  }

  // Sculpted main roof ridge beam (zhengji / 正脊)
  const ridgeY = baseY + rise;
  const rx0 = Math.round(cx - ridgeHalfX);
  const rx1 = Math.round(cx + ridgeHalfX);
  clampBox(g, rx0, ridgeY, cz - 2, rx1, ridgeY + 3, cz + 2, P.tileRidge);
  clampBox(g, rx0 + 1, ridgeY + 4, cz - 1, rx1 - 1, ridgeY + 4, cz + 1, P.carvedLight);
  for (let bx = rx0 + 3; bx <= rx1 - 3; bx += 6) {
    clampBox(g, bx, ridgeY + 2, cz - 2, bx + 1, ridgeY + 3, cz + 2, P.eaveGold);
  }

  // Corner upturned eave dragon-scroll tips
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ex = sx < 0 ? x0 : x1;
      const ez = sz < 0 ? z0 : z1;
      clampBox(g, ex - 1, baseY + 5, ez - 1, ex + 1, baseY + 8, ez + 1, P.eaveGold);
      clampBox(g, ex, baseY + 9, ez, ex, baseY + 10, ez, P.bronzeBright, 'forged_metal');
    }
  }

  if (addFinials) {
    // Twin glazed chiwen (dragon-fish) ridge-end finials
    for (const fx of [rx0, rx1]) {
      clampBox(g, fx - 2, ridgeY + 3, cz - 2, fx + 2, ridgeY + 8, cz + 2, P.eaveGold);
      clampBox(g, fx - 1, ridgeY + 9, cz - 1, fx + 1, ridgeY + 11, cz + 1, P.bronzeBright, 'forged_metal');
    }
    // Central flaming pearl crest at exact crown
    clampBox(g, cx - 3, ridgeY + 4, cz - 2, cx + 3, ridgeY + 6, cz + 2, P.eaveGold);
    clampBox(g, cx - 2, ridgeY + 7, cz - 1, cx + 2, ridgeY + 9, cz + 1, P.bronzeBright, 'forged_metal');
    clampBox(g, cx - 1, ridgeY + 10, cz - 1, cx + 1, ridgeY + 12, cz + 1, P.bronzeBright, 'forged_metal');
  }
}

function addWaymarkerStele(g, cx, cz, P) {
  // Grounded carved stone waymarker stele (指路碑) rising y = 5..46
  clampBox(g, cx - 6, 5, cz - 5, cx + 6, 9, cz + 5, P.plinthDark);
  clampBox(g, cx - 5, 10, cz - 4, cx + 5, 13, cz + 4, P.carvedLight);
  // Stele tablet body with recessed inscribed faces
  clampBox(g, cx - 4, 14, cz - 3, cx + 4, 38, cz + 3, P.plinthStone);
  // Corner carved moldings
  for (const sx of [-4, 4]) {
    for (const sz of [-3, 3]) {
      clampBox(g, cx + sx, 14, cz + sz, cx + sx, 38, cz + sz, P.carvedLight);
    }
  }
  // Recessed bronze road-distance inscription plates on all 4 faces
  clampBox(g, cx - 2, 18, cz + 3, cx + 2, 34, cz + 3, P.plaqueBoard);
  clampBox(g, cx - 2, 18, cz - 3, cx + 2, 34, cz - 3, P.plaqueBoard);
  for (let gy = 20; gy <= 32; gy += 3) {
    clampBox(g, cx - 1, gy, cz + 3, cx + 1, gy, cz + 3, P.plaqueGold);
    clampBox(g, cx - 1, gy, cz - 3, cx + 1, gy, cz - 3, P.plaqueGold);
  }
  // Carved stele hip cap & finial
  clampBox(g, cx - 6, 39, cz - 5, cx + 6, 40, cz + 5, P.tileDark);
  clampBox(g, cx - 5, 41, cz - 4, cx + 5, 42, cz + 4, P.carvedLight);
  clampBox(g, cx - 3, 43, cz - 2, cx + 3, 44, cz + 2, P.tileRidge);
  clampBox(g, cx - 1, 45, cz - 1, cx + 1, 46, cz + 1, P.bronze, 'forged_metal');
}

function addStoneLanternPier(g, cx, cz, P, glassSpecs, face) {
  // Grounded carved waystation stone lantern pier (y = 5..44)
  clampBox(g, cx - 5, 5, cz - 5, cx + 5, 8, cz + 5, P.plinthDark);
  clampBox(g, cx - 4, 9, cz - 4, cx + 4, 12, cz + 4, P.carvedStone);
  clampBox(g, cx - 3, 13, cz - 3, cx + 3, 25, cz + 3, P.plinthStone);
  clampBox(g, cx - 4, 18, cz - 4, cx + 4, 19, cz + 4, P.carvedLight);
  // Flared stone lantern tray
  clampBox(g, cx - 5, 26, cz - 5, cx + 5, 28, cz + 5, P.carvedLight);
  // Glowing lantern firebox with forged iron corner mullions
  clampBox(g, cx - 2, 29, cz - 2, cx + 2, 35, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, 29, cz + dz, cx + dx, 35, cz + dz, P.iron, 'forged_metal');
    }
  }
  // Pagoda stone cap & bronze finial
  clampBox(g, cx - 5, 36, cz - 5, cx + 5, 37, cz + 5, P.tileDark);
  clampBox(g, cx - 4, 38, cz - 4, cx + 4, 39, cz + 4, P.tileMid);
  clampBox(g, cx - 2, 40, cz - 2, cx + 2, 41, cz + 2, P.carvedLight);
  clampBox(g, cx - 1, 42, cz - 1, cx + 1, 43, cz + 1, P.bronze, 'forged_metal');
  clampBox(g, cx, 44, cz, cx, 44, cz, P.bronzeBright, 'forged_metal');

  const isSide = face === 'left' || face === 'right';
  glassSpecs.push({
    face,
    plane: isSide ? cx : cz,
    u: isSide ? cz : cx,
    v: 32,
    d: 2.3,
    size: [r3(4 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
    tint: 0xffe49c,
  });
}

function addHangingRoadSignboard(g, x0, x1, yTop, cz, P) {
  // Forged iron suspension chains from tie-beam down to carved directional signboard
  const chainXs = [x0 + 2, x1 - 2];
  for (const cx of chainXs) {
    clampBox(g, cx, yTop - 6, cz, cx, yTop, cz, P.iron, 'forged_metal');
    clampBox(g, cx - 1, yTop - 7, cz - 1, cx + 1, yTop - 6, cz + 1, P.bronze, 'forged_metal');
  }
  // Mini protective eave hood over the hanging road signboard
  const hoodY = yTop - 7;
  clampBox(g, x0 - 1, hoodY, cz - 3, x1 + 1, hoodY + 1, cz + 3, P.cedarDark);
  clampBox(g, x0, hoodY + 2, cz - 2, x1, hoodY + 2, cz + 2, P.tileDark);
  // Carved timber signboard frame & inscribed road-direction panels (front & rear)
  const botY = yTop - 18;
  clampBox(g, x0, botY, cz - 1, x1, hoodY - 1, cz + 1, P.signWood);
  // Molded dark cedar border
  clampBox(g, x0 - 1, botY - 1, cz - 2, x1 + 1, botY, cz + 2, P.cedarDark);
  clampBox(g, x0 - 1, botY, cz - 2, x0, hoodY - 1, cz + 2, P.cedarDark);
  clampBox(g, x1, botY, cz - 2, x1 + 1, hoodY - 1, cz + 2, P.cedarDark);
  // Light parchment/painted glyph inset on both front & rear faces
  clampBox(g, x0 + 2, botY + 2, cz - 1, x1 - 2, hoodY - 3, cz - 1, P.signParchment);
  clampBox(g, x0 + 2, botY + 2, cz + 1, x1 - 2, hoodY - 3, cz + 1, P.signParchment);
  // Painted directional ink strokes & arrow mark
  for (let sx = x0 + 4; sx <= x1 - 4; sx += 3) {
    clampBox(g, sx, botY + 4, cz - 1, sx + 1, hoodY - 5, cz - 1, P.plaqueBoard);
    clampBox(g, sx, botY + 4, cz + 1, sx + 1, hoodY - 5, cz + 1, P.plaqueBoard);
  }
}

function addSuspendedArchLantern(g, cx, cz, yHook, P, glassSpecs) {
  // Forged iron chain & octagonal silk-and-cedar waystation lantern hanging under the arch
  clampBox(g, cx, yHook - 5, cz, cx, yHook, cz, P.iron, 'forged_metal');
  clampBox(g, cx - 3, yHook - 7, cz - 3, cx + 3, yHook - 6, cz + 3, P.lacquerRed);
  clampBox(g, cx - 4, yHook - 8, cz - 4, cx + 4, yHook - 8, cz + 4, P.bronze, 'forged_metal');
  // Warm lantern glow core
  clampBox(g, cx - 2, yHook - 15, cz - 2, cx + 2, yHook - 9, cz + 2, P.lanternGlow, 'emissive_glass');
  // Cedar corner ribs
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, cx + dx, yHook - 15, cz + dz, cx + dx, yHook - 9, cz + dz, P.cedarDark);
    }
  }
  clampBox(g, cx - 3, yHook - 16, cz - 3, cx + 3, yHook - 16, cz + 3, P.bronze, 'forged_metal');
  // Hanging crimson silk tassel
  clampBox(g, cx - 1, yHook - 20, cz - 1, cx + 1, yHook - 17, cz + 1, P.bannerCrimson);

  glassSpecs.push(
    {
      face: 'front',
      plane: cz,
      u: cx,
      v: yHook - 12,
      d: 2.5,
      size: [r3(5 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
      tint: 0xffe090,
    },
    {
      face: 'rear',
      plane: cz,
      u: cx,
      v: yHook - 12,
      d: 2.5,
      size: [r3(5 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
      tint: 0xffe090,
    }
  );
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    foundationDark: coarsePaint('ashlar', 0x4a5057, 32),
    plazaPaver: coarsePaint('ashlar', 0x7c8288, 32),
    plazaBorder: 0x5d646b,
    plazaWheelStone: 0x959ca2,
    plinthStone: coarsePaint('ashlar', 0x727980, 16),
    plinthDark: 0x525960,
    carvedStone: 0x969fa6,
    carvedLight: 0xb3bcc2,
    mossAccent: 0x587152,
    mossLight: 0x6f8a65,
    cedarDark: coarsePaint('timber', 0x482a1c, 16),
    cedarMain: coarsePaint('timber', 0x6b3d26, 16),
    cedarWarm: 0x844f32,
    lacquerRed: coarsePaint('timber', 0x8b2a22, 16),
    lacquerRedBright: 0xa9382d,
    beamOchre: 0x9f6d38,
    beamGold: 0xc99a48,
    plaqueBoard: 0x252931,
    plaqueGold: 0xdcb458,
    signWood: 0x774f32,
    signParchment: 0xcbb892,
    tileDark: coarsePaint('tile', 0x37424d, 16),
    tileMid: coarsePaint('tile', 0x4b5865, 16),
    tileRidge: 0x677582,
    eaveGreen: 0x3d6357,
    eaveGold: 0xc79e4a,
    iron: 0x2e343b,
    bronze: 0xb68a40,
    bronzeBright: 0xd7ae5a,
    lanternGlow: 0xffe296,
    bannerCrimson: 0x9e2c26,
    bannerIndigo: 0x2f5173,
    bannerOchre: 0xc48b35,
  };
  _activeMatKeyMap = new Map([
    [P.foundationDark, 'ashlar'],
    [P.plazaPaver, 'ashlar'],
    [P.plazaBorder, 'ashlar'],
    [P.plazaWheelStone, 'ashlar'],
    [P.plinthStone, 'ashlar'],
    [P.plinthDark, 'ashlar'],
    [P.carvedStone, 'ashlar'],
    [P.carvedLight, 'ashlar'],
    [P.mossAccent, 'foliage'],
    [P.mossLight, 'foliage'],
    [P.cedarDark, 'timber'],
    [P.cedarMain, 'timber'],
    [P.cedarWarm, 'timber'],
    [P.lacquerRed, 'timber'],
    [P.lacquerRedBright, 'timber'],
    [P.beamOchre, 'timber'],
    [P.beamGold, 'timber'],
    [P.plaqueBoard, 'timber'],
    [P.plaqueGold, 'timber'],
    [P.signWood, 'timber'],
    [P.signParchment, 'plaster'],
    [P.tileDark, 'tile'],
    [P.tileMid, 'tile'],
    [P.tileRidge, 'tile'],
    [P.eaveGreen, 'tile'],
    [P.eaveGold, 'tile'],
    [P.iron, 'forged_metal'],
    [P.bronze, 'forged_metal'],
    [P.bronzeBright, 'forged_metal'],
    [P.bannerCrimson, 'silk'],
    [P.bannerIndigo, 'silk'],
    [P.bannerOchre, 'silk'],
  ]);

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED WALKABLE FLAGSTONE CROSSROAD PLAZA (y = 0..4)
  // =========================================================================
  // Grounded stone foundation from y = 0 (occupied x = 4..187, z = 4..107)
  clampBox(g, 4, 0, 4, 187, 2, 107, P.foundationDark);
  // Flagstone paved crossroad plaza surface (y = 3..4)
  clampBox(g, 6, 3, 6, 185, 4, 105, P.plazaPaver);
  // Stepped perimeter stone curb border around plaza
  clampBox(g, 4, 3, 4, 187, 4, 6, P.plazaBorder);
  clampBox(g, 4, 3, 105, 187, 4, 107, P.plazaBorder);
  clampBox(g, 4, 3, 4, 6, 4, 107, P.plazaBorder);
  clampBox(g, 185, 3, 4, 187, 4, 107, P.plazaBorder);

  // Three-way crossroad wheel-track flagstone runners & central stone compass medallion
  clampBox(g, 76, 4, 6, 82, 4, 105, P.plazaWheelStone);
  clampBox(g, 110, 4, 6, 116, 4, 105, P.plazaWheelStone);
  clampBox(g, 6, 4, 44, 185, 4, 49, P.plazaWheelStone);
  clampBox(g, 6, 4, 63, 185, 4, 68, P.plazaWheelStone);
  // Transverse anti-slip stone paver joints across roadway
  for (let z = 10; z <= 102; z += 8) {
    clampBox(g, 68, 4, z, 124, 4, z, P.plazaBorder);
  }
  for (let x = 12; x <= 180; x += 10) {
    clampBox(g, x, 4, 38, x, 4, 74, P.plazaBorder);
  }
  // Carved octagonal stone compass inlay at the exact crossroad center (CX, CZ)
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 10.2 && dist >= 8.2) {
        clampBox(g, CX + dx, 4, CZ + dz, CX + dx, 4, CZ + dz, P.carvedLight);
      } else if (dist <= 3.5) {
        clampBox(g, CX + dx, 4, CZ + dz, CX + dx, 4, CZ + dz, P.bronze, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 2. STEPPED STONE PLINTHS, BALUSTRADE WINGS, STELAE & LANTERN PIERS
  // =========================================================================
  // Twin main column stone plinths & carved stone drums (x = 56 and x = 136, z = 56)
  addStoneDrumPlinth(g, 56, CZ, P);
  addStoneDrumPlinth(g, 136, CZ, P);

  // Outer wing column stepped stone plinths (x = 24 and x = 168, z = 56) with ArchitecturalRelief pier relief
  const _wrapStamp = (st) => (u0, v0, d0, u1, v1, d1, col, key) => st(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar');
  const frontPierFrame = _wrapStamp(wallFrame(g, 'front', CZ));
  const rearPierFrame = _wrapStamp(wallFrame(g, 'rear', CZ));
  for (const wx of [24, 168]) {
    steppedPier(frontPierFrame, { center: wx, base: 5, spring: 19, half: 4, stone: P.plinthStone, trim: P.carvedLight });
    steppedPier(rearPierFrame, { center: wx, base: 5, spring: 19, half: 4, stone: P.plinthStone, trim: P.carvedLight });
    clampBox(g, wx - 7, 5, CZ - 9, wx + 7, 8, CZ + 9, P.plinthDark);
    clampBox(g, wx - 6, 9, CZ - 8, wx + 6, 13, CZ + 8, P.plinthStone);
    clampBox(g, wx - 5, 14, CZ - 7, wx + 5, 16, CZ + 7, P.carvedStone);
    clampBox(g, wx - 6, 17, CZ - 8, wx + 6, 18, CZ + 8, P.carvedLight);
    // Compact carved front/rear drum curbs on side posts
    for (const s of [-1, 1]) {
      clampBox(g, wx - 2, 5, Math.min(CZ + s * 6, CZ + s * 13), wx + 2, 16, Math.max(CZ + s * 6, CZ + s * 13), P.carvedStone);
      clampBox(g, wx - 3, 17, CZ + s * 11 - 1, wx + 3, 19, CZ + s * 11 + 1, P.carvedLight);
    }
  }

  // Flanking low stone balustrade wings framing all four crossroad plaza quadrants
  // Runs along West (x = 8..13) & East (x = 178..183) and returns along North (z = 8..13) & South (z = 98..103)
  for (const [bx0, bx1] of [
    [8, 13],
    [178, 183],
  ]) {
    for (const [za, zb] of [
      [10, 36],
      [76, 102],
    ]) {
      clampBox(g, bx0, 5, za, bx1, 9, zb, P.plinthDark);
      clampBox(g, bx0 - 1, 19, za - 1, bx1 + 1, 21, zb + 1, P.carvedLight);
      for (let z = za; z <= zb; z += 1) {
        const mod = (z - za) % 5;
        if (mod === 0 || mod === 1) {
          clampBox(g, bx0 + 1, 10, z, bx1 - 1, 18, z, P.carvedStone);
        }
      }
      // Terminal carved lotus newel posts at road openings
      for (const nz of [za, zb]) {
        clampBox(g, bx0 - 1, 5, nz - 2, bx1 + 1, 23, nz + 2, P.plinthStone);
        clampBox(g, bx0 - 1, 24, nz - 2, bx1 + 1, 25, nz + 2, P.carvedLight);
        clampBox(g, Math.round((bx0 + bx1) * 0.5) - 1, 26, nz - 1, Math.round((bx0 + bx1) * 0.5) + 1, 28, nz + 1, P.bronze, 'forged_metal');
      }
    }
  }
  // North & South front/rear return stone balustrade wings framing the main archway approach
  for (const [za, zb] of [
    [8, 13],
    [98, 103],
  ]) {
    for (const [xa, xb] of [
      [14, 62],
      [130, 177],
    ]) {
      clampBox(g, xa, 5, za, xb, 9, zb, P.plinthDark);
      clampBox(g, xa - 1, 19, za - 1, xb + 1, 21, zb + 1, P.carvedLight);
      for (let x = xa; x <= xb; x += 1) {
        const mod = (x - xa) % 5;
        if (mod === 0 || mod === 1) {
          clampBox(g, x, 10, za + 1, x, 18, zb - 1, P.carvedStone);
        }
      }
      // Carved stone gate-approach newel posts flanking the carriage lane
      const innerX = xa < CX ? xb : xa;
      clampBox(g, innerX - 2, 5, za - 1, innerX + 2, 24, zb + 1, P.plinthStone);
      clampBox(g, innerX - 3, 25, za - 2, innerX + 3, 26, zb + 2, P.carvedLight);
      clampBox(g, innerX - 1, 27, Math.round((za + zb) * 0.5) - 1, innerX + 1, 29, Math.round((za + zb) * 0.5) + 1, P.bronze, 'forged_metal');
    }
  }

  // Flanking stone waymarker stelae & carved stone lantern piers at the crossroad corners
  addWaymarkerStele(g, 18, 22, P);
  addWaymarkerStele(g, 174, 90, P);
  addStoneLanternPier(g, 18, 90, P, glassSpecs, 'left');
  addStoneLanternPier(g, 174, 22, P, glassSpecs, 'right');
  addStoneLanternPier(g, 42, 14, P, glassSpecs, 'rear');
  addStoneLanternPier(g, 150, 14, P, glassSpecs, 'rear');
  addStoneLanternPier(g, 42, 98, P, glassSpecs, 'front');
  addStoneLanternPier(g, 150, 98, P, glassSpecs, 'front');

  // Subtle moss weathering along lower plinth & balustrade joints
  for (const [mx, mz] of [
    [12, 16],
    [180, 96],
    [52, 42],
    [140, 70],
  ]) {
    clampBox(g, mx - 2, 5, mz - 2, mx + 2, 7, mz + 2, P.mossAccent);
    clampBox(g, mx - 1, 8, mz - 1, mx + 1, 8, mz + 1, P.mossLight);
  }

  // =========================================================================
  // 3. HEAVY MORTISED CEDAR COLUMNS, BRACE STRUTS & ARCHWAY LINTELS
  // =========================================================================
  // Twin monumental main cedar columns (x = 56 and x = 136, y = 19..114)
  addChamferedColumn(g, 56, CZ, 19, 114, 5, P, true);
  addChamferedColumn(g, 136, CZ, 19, 114, 5, P, true);

  // Diagonal timber brace struts (qiangzhu) bracing both main columns front & rear
  addDiagonalBraceStrut(g, 56, CZ, -1, 68, 28, P);
  addDiagonalBraceStrut(g, 56, CZ, 1, 68, 84, P);
  addDiagonalBraceStrut(g, 136, CZ, -1, 68, 28, P);
  addDiagonalBraceStrut(g, 136, CZ, 1, 68, 84, P);

  // Flanking outer side-wing cedar columns (x = 24 and x = 168, y = 19..86)
  addChamferedColumn(g, 24, CZ, 19, 86, 4, P, false);
  addChamferedColumn(g, 168, CZ, 19, 86, 4, P, false);
  // Outer side-wing short diagonal brace struts for rich left/right silhouette
  addDiagonalBraceStrut(g, 24, CZ, -1, 56, 36, P);
  addDiagonalBraceStrut(g, 24, CZ, 1, 56, 76, P);
  addDiagonalBraceStrut(g, 168, CZ, -1, 56, 36, P);
  addDiagonalBraceStrut(g, 168, CZ, 1, 56, 76, P);

  // Central bay lower main tie-beam (da efang, y = 64..71) & upper lintel (y = 83..88)
  clampBox(g, 52, 64, CZ - 4, 140, 71, CZ + 4, P.cedarMain);
  clampBox(g, 54, 65, CZ - 5, 138, 70, CZ + 5, P.lacquerRed);
  clampBox(g, 58, 67, CZ - 5, 134, 68, CZ + 5, P.beamGold);

  clampBox(g, 52, 83, CZ - 4, 140, 88, CZ + 4, P.cedarDark);
  clampBox(g, 56, 85, CZ - 5, 136, 86, CZ + 5, P.beamOchre);

  // Upper crown-story tie-beam between twin main posts (y = 99..105)
  clampBox(g, 54, 99, CZ - 4, 138, 105, CZ + 4, P.lacquerRed);
  clampBox(g, 58, 101, CZ - 5, 134, 103, CZ + 5, P.beamGold);

  // Carved scroll knee-braces (queti / 雀替) under the central bay tie-beam
  for (const [qx, dir] of [
    [62, 1],
    [130, -1],
  ]) {
    for (let s = 0; s < 10; s += 1) {
      const h = Math.max(2, 10 - s);
      const x = qx + dir * s;
      clampBox(g, x, 64 - h, CZ - 2, x, 63, CZ + 2, s % 3 === 0 ? P.beamGold : P.cedarWarm);
    }
  }

  // Pierced timber fretwork lattice transom (huazhao / 花罩) between y = 72..82
  for (let fx = 64; fx <= 128; fx += 6) {
    clampBox(g, fx, 72, CZ - 2, fx + 1, 82, CZ + 2, P.cedarWarm);
    clampBox(g, fx, 76, CZ - 3, fx + 1, 78, CZ + 3, P.beamGold);
  }
  clampBox(g, 62, 76, CZ - 1, 130, 78, CZ + 1, P.beamOchre);

  // Grand Gilded Inscribed Central Archway Plaque (御赐官道牌匾, y = 73..93) on front & rear
  for (const s of [-1, 1]) {
    const zp = CZ + s * 6;
    const zFrame0 = Math.min(CZ + s * 4, zp);
    const zFrame1 = Math.max(CZ + s * 4, zp);
    // Molded gilded cedar outer frame
    clampBox(g, 76, 73, zFrame0, 116, 93, zFrame1, P.cedarDark);
    clampBox(g, 77, 74, zp, 115, 92, zp, P.plaqueGold);
    // Deep ink-black lacquered recessed plaque face
    clampBox(g, 79, 76, zp, 113, 90, zp, P.plaqueBoard);
    // Four bold gilded calligraphic relief glyphs
    for (const gx of [83, 91, 99, 107]) {
      clampBox(g, gx, 79, zp + s, gx + 4, 87, zp + s, P.plaqueGold);
      g.clearBox(gx + 1, 81, zp + s, gx + 3, 82, zp + s);
      g.clearBox(gx + 1, 84, zp + s, gx + 3, 85, zp + s);
    }
  }

  // Side-bay timber tie-beams & pierced fretwork (West x = 24..56, East x = 136..168)
  for (const [sx0, sx1] of [
    [20, 56],
    [136, 172],
  ]) {
    clampBox(g, sx0, 58, CZ - 3, sx1, 64, CZ + 3, P.cedarMain);
    clampBox(g, sx0 + 2, 60, CZ - 4, sx1 - 2, 62, CZ + 4, P.beamOchre);
    clampBox(g, sx0, 74, CZ - 3, sx1, 78, CZ + 3, P.cedarDark);
    for (let fx = sx0 + 6; fx <= sx1 - 6; fx += 6) {
      clampBox(g, fx, 65, CZ - 1, fx + 1, 73, CZ + 1, P.cedarWarm);
      clampBox(g, fx, 68, CZ - 2, fx + 1, 70, CZ + 2, P.beamGold);
    }
    clampBox(g, sx0 + 4, 68, CZ - 1, sx1 - 4, 70, CZ + 1, P.lacquerRed);
  }

  // =========================================================================
  // 4. CARVED BRACKET SETS (DOUGONG-INSPIRED CORBELS)
  // =========================================================================
  // Side-bay lower dougong clusters (y = 78..86)
  for (const dx of [24, 40, 152, 168]) {
    addDougongBracketCluster(g, dx, CZ, 78, 3, P);
  }
  // Middle central eaves dougong clusters (y = 88..96)
  for (const dx of [56, 72, 88, 104, 120, 136]) {
    addDougongBracketCluster(g, dx, CZ, 88, 3, P);
  }
  // Upper crown eaves dougong clusters (y = 104..112)
  for (const dx of [62, 78, 96, 114, 130]) {
    addDougongBracketCluster(g, dx, CZ, 104, 3, P);
  }

  // =========================================================================
  // 5. TIERED UPTURNED CLAY-TILE EAVES ROOFS
  // =========================================================================
  // Lower West & East side-bay upturned eaves roofs (y = 86..102)
  addTieredUpturnedRoof(g, {
    x0: 10,
    x1: 52,
    z0: 32,
    z1: 80,
    baseY: 86,
    rise: 13,
    ridgeHalfX: 11,
    P,
  });
  addTieredUpturnedRoof(g, {
    x0: 140,
    x1: 182,
    z0: 32,
    z1: 80,
    baseY: 86,
    rise: 13,
    ridgeHalfX: 11,
    P,
  });

  // Central middle overhanging eaves skirt bridging the twin main posts (y = 95..106)
  addTieredUpturnedRoof(g, {
    x0: 46,
    x1: 146,
    z0: 28,
    z1: 84,
    baseY: 95,
    rise: 10,
    ridgeHalfX: 34,
    P,
  });

  // Upper central crown pavilion roof with glazed chiwen finials (y = 112..139)
  addTieredUpturnedRoof(g, {
    x0: 52,
    x1: 140,
    z0: 30,
    z1: 82,
    baseY: 112,
    rise: 15,
    ridgeHalfX: 28,
    P,
    addFinials: true,
  });

  // =========================================================================
  // 6. HANGING DIRECTIONAL ROAD SIGNBOARDS, LANTERNS & SILK ROAD BANNERS
  // =========================================================================
  // Hanging carved directional road signboards suspended under West & East side bays
  addHangingRoadSignboard(g, 31, 49, 57, CZ, P);
  addHangingRoadSignboard(g, 143, 161, 57, CZ, P);

  // Projecting carved arrow road signposts mounted on the outer faces of the side columns
  for (const [px, dir] of [
    [19, -1],
    [173, 1],
  ]) {
    const xEnd = px + dir * 10;
    clampBox(g, Math.min(px, xEnd), 44, CZ - 1, Math.max(px, xEnd), 50, CZ + 1, P.signWood);
    clampBox(g, Math.min(px, xEnd), 45, CZ - 2, Math.max(px, xEnd) - dir * 2, 49, CZ + 2, P.signParchment);
    clampBox(g, xEnd + dir, 46, CZ - 1, xEnd + dir * 2, 48, CZ + 1, P.cedarDark);
    clampBox(g, px, 43, CZ - 2, px, 51, CZ + 2, P.iron, 'forged_metal');
  }

  // Twin grand octagonal hanging waystation lanterns beneath the central arch soffit
  addSuspendedArchLantern(g, 69, CZ, 63, P, glassSpecs);
  addSuspendedArchLantern(g, 123, CZ, 63, P, glassSpecs);

  // Forged iron banner arms & fluttering silk road banners (`clothParts`)
  const bannerAnchors = [
    { x: 56, z: 48, rotY: 0, tint: P.bannerCrimson, poleDir: -1 },
    { x: 56, z: 64, rotY: Math.PI, tint: P.bannerCrimson, poleDir: 1 },
    { x: 136, z: 48, rotY: 0, tint: P.bannerIndigo, poleDir: -1 },
    { x: 136, z: 64, rotY: Math.PI, tint: P.bannerIndigo, poleDir: 1 },
    { x: 24, z: 48, rotY: 0, tint: P.bannerOchre, poleDir: -1 },
    { x: 168, z: 64, rotY: Math.PI, tint: P.bannerOchre, poleDir: 1 },
  ];
  for (const ba of bannerAnchors) {
    const zTip = ba.z + ba.poleDir * 6;
    clampBox(g, ba.x - 1, 76, Math.min(ba.z, zTip), ba.x + 1, 77, Math.max(ba.z, zTip), P.iron, 'forged_metal');
    clampBox(g, ba.x - 1, 75, zTip, ba.x + 1, 78, zTip, P.bronzeBright, 'forged_metal');
    clothSpecs.push({
      pos: [ba.x, 62, zTip + ba.poleDir * 0.6],
      size: [0.52, 1.65],
      rotation: [0, ba.rotY, 0],
      tint: ba.tint,
      pin: 'top',
      amplitude: 0.065,
    });
  }

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.73),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_archway_main_passage',
    role: 'pass_through_crossroad_archway',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 2.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: -2.75 }) }),
  }),
  Object.freeze({
    id: 'sock_archway_waymarker',
    role: 'inspect_crossroad_waymarker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0.3125, z: 0.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.3125, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0.3125, z: 0.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([11.5, 6.5]),
  heightM: 8.75,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'archway_main_portal',
      kind: 'door',
      socket: 'sock_archway_main_passage',
      at: Object.freeze([0, 0.3125, 2.75]),
    }),
    Object.freeze({
      id: 'archway_waymarker_clue',
      kind: 'clue',
      socket: 'sock_archway_waymarker',
      at: Object.freeze([-4.0, 0.3125, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9,7],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.3125,3.1875],"yaw":0,"sizeM":[3,3,0.5],"options":["arch_portal"]},{"id":"finish_trim","kind":"wall","at":[0,0.3125,-0.0312],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_arch_passage","floorId":0,"kind":"passage","x":0,"z":-0.03125,"hx":2,"hz":3.21875,"floorY":0.3125,"ceiling":3.625},{"roomId":"west_fork_plaza","floorId":0,"kind":"plaza","x":-3.875,"z":0,"hx":1.875,"hz":1.25,"floorY":0.3125,"ceiling":3.0625},{"roomId":"east_fork_plaza","floorId":0,"kind":"plaza","x":3.875,"z":0,"hx":1.875,"hz":1.25,"floorY":0.3125,"ceiling":3.0625}],"connectors":[{"id":"west_to_central","kind":"door","from":"west_fork_plaza","to":"central_arch_passage","points":[[-2.5,0.3125,0],[-1.5,0.3125,0]]},{"id":"central_to_east","kind":"door","from":"central_arch_passage","to":"east_fork_plaza","points":[[1.5,0.3125,0],[2.5,0.3125,0]]}],"targets":[{"id":"central_target","kind":"room","at":[0,0.3125,-0.03125]},{"id":"west_target","kind":"room","at":[-3.875,0.3125,0]},{"id":"east_target","kind":"room","at":[3.875,0.3125,0]}],"parts":[{"id":"entry_door","roomId":"central_arch_passage"},{"id":"finish_trim","roomId":"central_arch_passage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_arch_passage","floorId":0,"kind":"passage","x":0,"z":-0.03125,"hx":2,"hz":3.21875,"floorY":0.3125,"ceiling":3.625},{"roomId":"west_fork_plaza","floorId":0,"kind":"plaza","x":3.875,"z":0,"hx":1.875,"hz":1.25,"floorY":0.3125,"ceiling":3.0625},{"roomId":"east_fork_plaza","floorId":0,"kind":"plaza","x":-3.875,"z":0,"hx":1.875,"hz":1.25,"floorY":0.3125,"ceiling":3.0625}],"connectors":[{"id":"west_to_central_alt","kind":"door","from":"west_fork_plaza","to":"central_arch_passage","points":[[2.5,0.3125,0],[1.5,0.3125,0]]},{"id":"central_to_east_alt","kind":"door","from":"central_arch_passage","to":"east_fork_plaza","points":[[-1.5,0.3125,0],[-2.5,0.3125,0]]}],"targets":[{"id":"central_target","kind":"room","at":[0,0.3125,-0.0312]},{"id":"west_target","kind":"room","at":[3.875,0.3125,0]},{"id":"east_target","kind":"room","at":[-3.875,0.3125,0]}],"parts":[{"id":"entry_door","roomId":"central_arch_passage"},{"id":"finish_trim","roomId":"central_arch_passage"}]},{"id":"arch_portal","kind":"door","frame":"timber_arch","sizeM":[3,3,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
