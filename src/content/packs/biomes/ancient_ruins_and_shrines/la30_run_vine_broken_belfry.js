/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/la30_run_vine_broken_belfry.js
 * LA30 Seat 9 Standalone Architectural Module:
 * `c10_run_vine_broken_belfry` - 藤蔓断钟楼遗迹 (Ivy-Wrapped Collapsed Stone Belfry).
 *
 * First-Age semi-collapsed Gothic stone belfry ruin featuring:
 *  1. Deep solid dark-stone foundation (`GRADE = 16`, `minY = -1.0m`), zero-error LOD0/LOD1
 *     direct buffer Y-shift (`groundOffsetY = 0`), mossy flagstone churchyard terrace, and a
 *     fallen cracked verdigris bronze bell resting on the front-west flagstones.
 *  2. Three-tier weathered limestone & sandstone belfry tower with stepped 4-tier corner
 *     Gothic buttresses, molded stringcourses, recessed blind lancet niches, mullioned stone
 *     windows (`glassPanes`), arched walk-through portals (`2.0m` clear width), and a
 *     dramatically collapsed North-East crown exposing oak rafters & the heavy bell yoke beam
 *     suspending a large verdigris bronze bell (swing metadata in `kineticMetadata`,
 *     `kineticParts = []`).
 *  3. Spiraling multi-tone ivy vines, moss blankets, and gold/violet wildflower clusters
 *     draped across the buttresses, jagged breach rim, and half-intact slate spire roof.
 *  4. West (-X) bell-keeper's ruined stone hearth with sheltered glowing embers and an
 *     uninterrupted hollow vertical through-flue rising to a weathered stone chimney crown
 *     (registered in `facilities.hearths`), paired with an East (+X) dry-masonry tower-base
 *     rainwater catchment stone trough (ZERO baked water voxels; registered in
 *     `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  5. Four weathered crimson-and-slate belfry banners (`clothParts`, all `pin: 'top'`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_vine_broken_belfry';

const VS = 1 / 16;
const DIM_X = 168;
const DIM_Y = 192;
const DIM_Z = 168;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 40;
const B = 124;
const C = 34;
const D = 118;
const MID_X = 82;
const MID_Z = 76;
const FLOOR1 = 21;
const FLOOR2 = 66;
const BELFRY_Y = 110;
const PLATE = 148;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// Dry-masonry tower-base rainwater catchment stone trough beneath East gargoyle spout (ZERO baked water voxels)
// Occupied footprint symmetric X: 18..146 (center 82), Z: 18..146 (center 82)
// Cavity voxel bounds: x = 130..140, y = 20..26, z = 66..86
const RAINWATER_TROUGH_BASIN = Object.freeze({
  id: 'belfry_base_rainwater_trough',
  kind: 'dry_masonry_rainwater_trough',
  floorY: 0.25,
  rimY: 0.625,
  waterLevelY: 0.5,
  centerMeters: Object.freeze([3.3125, 0.4375, -0.375]),
  sizeMeters: Object.freeze([0.625, 0.375, 1.25]),
  boundsMeters: Object.freeze({
    minX: 3.0,
    maxX: 3.625,
    minY: 0.25,
    maxY: 0.625,
    minZ: -1.0,
    maxZ: 0.25,
  }),
  inletMeters: Object.freeze({ x: 2.9375, y: 3.125, z: -0.375, width: 0.25, direction: '+X' }),
  outletMeters: Object.freeze({ x: 3.6875, y: 0.5, z: -0.375, width: 0.1875, direction: '+X' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_bellkeeper_ruined_hearth',
      roomId: 'belfry_nave_vestibule_1f',
      positionMeters: Object.freeze([-3.125, 0.875, -0.375]),
      flueExitMeters: Object.freeze([-3.25, 7.375, -0.375]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'belfry_verdigris_great_bell', kind: 'swinging_bronze_bell', pivotMeters: [0.0, 7.875, -0.375], axis: 'x', amplitudeDeg: 7.5 }),
  Object.freeze({ id: 'belfry_bell_clapper', kind: 'swinging_bell_clapper', pivotMeters: [0.0, 7.625, -0.375], axis: 'x', amplitudeDeg: 11.0 }),
  Object.freeze({ id: 'belfry_keeper_lantern_front', kind: 'swaying_iron_lantern', pivotMeters: [0.0, 3.0, 2.5], axis: 'z', amplitudeDeg: 4.5 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '藤蔓断钟楼遗迹',
  nameEn: 'Ivy-Wrapped Collapsed Stone Belfry',
  lore: '半边坍塌的旧纪元灰岩哥特钟楼被粗壮常春藤与青苔缠裹，断顶豁口内厚重橡木钟梁悬着锈绿古铜巨钟，石缝绽放金黄与紫白野花，西壁留守钟人贯通烟道残壁炉，东侧塔基置干砌雨水石槽。',
  category: 'building',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  massingTopology: 'turret_gable',
  familyId: 'fam_c10_first_age_ruins',
  appearanceSignature: 'collapsed_stone_belfry_verdigris_bell_ivy',
  interactionPurpose: 'explore_ruined_belfry_shelter',
  rarityTier: 2,
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 2.0,
  waterBasin: RAINWATER_TROUGH_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze(['ancient_ruins', 'ruined_belfry', 'verdigris_bell', 'wildflowers', 'ivy_tower']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.8125, 2.75]),
  doorBaseY: 0.3125,
  doorClearanceMeters: Object.freeze({ width: 2.0, height: 2.375 }),
  waterBasins: Object.freeze([RAINWATER_TROUGH_BASIN]),
  facilities: FACILITIES,
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    floor2: FLOOR2,
    plate: PLATE,
    rise: 28,
    doorHalf: 16,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'belfry_nave_vestibule_1f',
      name: '一层守钟人石室与钟索厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -2.25, maxX: 2.25, minY: 0.3125, maxY: 3.125, minZ: -2.625, maxZ: 1.875 }),
      features: Object.freeze(['西墙贯通烟道守钟人残壁炉', '悬垂钟索与古橡木箱', '实心石木登塔楼梯']),
    }),
    Object.freeze({
      id: 'belfry_ringing_chamber_2f',
      name: '二层敲钟阁与断顶钟室',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -2.25, maxX: 2.25, minY: 3.125, maxY: 6.0, minZ: -2.625, maxZ: 1.875 }),
      features: Object.freeze(['尖拱柳叶窗龛', '残断石顶豁口与锈绿古铜巨钟']),
    }),
  ]),
});

function mpaint(kind, base, matKey = kind) {
  const fn = paint(kind, base);
  fn._matKey = matKey;
  return fn;
}

const PAL = Object.freeze({
  flagDark: mpaint('ashlar', 0x6d685f, 'stone'),
  flagLight: mpaint('ashlar', 0x9a9283, 'ashlar'),
  limestone: mpaint('ashlar', 0xb8afa0, 'ashlar'),
  stoneWeathered: mpaint('ashlar', 0x8c8476, 'stone'),
  sandstone: mpaint('ashlar', 0xc6ab84, 'ashlar'),
  slate: mpaint('tile', 0x495664, 'tile'),
  slateDark: mpaint('tile', 0x343e48, 'tile'),
  oak: mpaint('timber', 0x5c3c28, 'timber'),
  oakDark: mpaint('timber', 0x3e2719, 'timber'),
  plank: mpaint('timber', 0x8d623f, 'timber'),
  bronze: mpaint('metal', 0x4b8e7b, 'brass'),
  brass: mpaint('metal', 0xc6983e, 'brass'),
  iron: mpaint('metal', 0x453b38, 'iron'),
  turf: mpaint('plaster', 0x3a6136, 'foliage'),
  mossMid: mpaint('plaster', 0x557f3d, 'foliage'),
  mossLight: mpaint('plaster', 0x76a145, 'foliage'),
  flowerGold: mpaint('plaster', 0xe6be46, 'foliage'),
  flowerViolet: mpaint('plaster', 0x9f7ec8, 'foliage'),
  lanternGlow: 0xffc864,
  emberGlow: 0xff7b28,
});
const SURF = PAL;

function vxToWorld(vx, vy, vz, centerX = 82, centerZ = 82) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function addLancetWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 6 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 6;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.sandstone);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.sandstone);
  const sillZ0 = outDir > 0 ? wallZ - 2 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 2;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.sandstone);
  g.box(x0 - 1, y1, sillZ0, x1 + 1, y1 + 2, sillZ1, PAL.sandstone);
  // Iron mullion bar
  const midU = Math.floor((x0 + x1) * 0.5);
  const mullZ = wallZ - outDir;
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.iron, MAT_METAL);
  g.box(x0 + 2, Math.floor((y0 + y1) * 0.5), mullZ, x1 - 2, Math.floor((y0 + y1) * 0.5), mullZ, PAL.iron, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xc2d0d6,
  });
}

function addLancetWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 6 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 6;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.sandstone);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.sandstone);
  const sillX0 = outDir > 0 ? wallX - 2 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 2;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.sandstone);
  g.box(sillX0, y1, z0 - 1, sillX1, y1 + 2, z1 + 1, PAL.sandstone);
  const midU = Math.floor((z0 + z1) * 0.5);
  const mullX = wallX - outDir;
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.iron, MAT_METAL);
  g.box(mullX, Math.floor((y0 + y1) * 0.5), z0 + 2, mullX, Math.floor((y0 + y1) * 0.5), z1 - 2, PAL.iron, MAT_METAL);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xc2d0d6,
  });
}

function drawBronzeBell(g, cx, topY, cz) {
  // Sculpted flared verdigris-patinated bronze bell suspended from yoke
  g.box(cx - 4, topY - 2, cz - 4, cx + 4, topY, cz + 4, PAL.bronze, MAT_METAL);
  g.box(cx - 6, topY - 8, cz - 6, cx + 6, topY - 3, cz + 6, PAL.bronze, MAT_METAL);
  g.box(cx - 8, topY - 14, cz - 8, cx + 8, topY - 9, cz + 8, PAL.bronze, MAT_METAL);
  g.box(cx - 10, topY - 18, cz - 10, cx + 10, topY - 15, cz + 10, PAL.bronze, MAT_METAL);
  // Hollow bell mouth underneath & brass clapper
  g.clear(cx - 7, topY - 18, cz - 7, cx + 7, topY - 10, cz + 7);
  g.box(cx - 1, topY - 21, cz - 1, cx + 1, topY - 10, cz + 1, PAL.brass, MAT_METAL);
  g.box(cx - 2, topY - 22, cz - 2, cx + 2, topY - 19, cz + 2, PAL.brass, MAT_METAL);
}

function drawIvyTendril(g, x0, y0, z0, dy, dxStep, dzStep, steps) {
  for (let i = 0; i < steps; i += 1) {
    const px = x0 + Math.round(i * dxStep);
    const py = y0 + i * dy;
    const pz = z0 + Math.round(i * dzStep);
    const col = i % 3 === 0 ? PAL.turf : i % 3 === 1 ? PAL.mossMid : PAL.mossLight;
    g.box(px - 1, py, pz - 1, px + 1, py + dy, pz + 1, col);
    if (i % 4 === 2) {
      g.box(px + 1, py + 1, pz, px + 2, py + 2, pz + 1, i % 8 === 2 ? PAL.flowerGold : PAL.flowerViolet);
    }
  }
}

function buildVineBrokenBelfryVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const hexMat = new Map([
    [PAL.lanternGlow, 'emissive_rune'],
    [PAL.emberGlow, 'emissive_rune'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat;
    if (typeof col === 'function' && col._matKey) return col._matKey;
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat = 1) => origSet(x, y, z, col, resolveMat(col, mat));
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP SOLID FOUNDATION & STEPPED MOSSY CHURCHYARD TERRACE
  // =========================================================================
  // Continuous buried stone footing (y = 0..GRADE-1) ensuring minY = -1.0m on slopes
  g.box(18, 0, 18, 146, GRADE - 1, 146, PAL.flagDark);
  g.box(18, GRADE, 18, 146, GRADE + 1, 146, PAL.turf);
  g.box(24, GRADE + 1, 24, 140, GRADE + 2, 140, PAL.mossMid);
  g.box(28, GRADE + 2, 26, 136, GRADE + 4, 136, PAL.flagDark);
  g.box(32, GRADE + 4, 28, 132, FLOOR1, 132, PAL.flagLight);

  // Front (+Z) & Rear (-Z) weathered churchyard approach steps
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 20, GRADE + 2, D + 14 + s * 3, MID_X + 20, FLOOR1 - s * 2, D + 16 + s * 3, PAL.sandstone);
    g.box(MID_X - 18, GRADE + 2, C - 10 - s * 3, MID_X + 18, FLOOR1 - s * 2, C - 8 - s * 3, PAL.sandstone);
  }

  // Fallen cracked verdigris bronze chime bell resting solidly on front-west flagstones
  g.box(A - 12, FLOOR1 + 1, D + 4, A - 2, FLOOR1 + 8, D + 14, PAL.bronze, MAT_METAL);
  g.box(A - 10, FLOOR1 + 9, D + 6, A - 4, FLOOR1 + 11, D + 12, PAL.bronze, MAT_METAL);
  g.box(A - 13, FLOOR1 + 1, D + 12, A - 8, FLOOR1 + 4, D + 16, PAL.mossMid);
  g.box(A - 11, FLOOR1 + 4, D + 13, A - 9, FLOOR1 + 5, D + 15, PAL.flowerGold);

  // =========================================================================
  // 2. THREE-TIER GOTHIC STONE BELFRY SHELL & 4-TIER STEPPED BUTTRESSES
  // =========================================================================
  // Thick ashlar masonry tower walls (wall thickness 6 vx)
  g.box(A, FLOOR1, C, B, PLATE, D, PAL.limestone);
  g.clear(A + 6, FLOOR1 + 1, C + 6, B - 6, PLATE + 2, D - 6);

  // Molded water-table plinth & sandstone stringcourse cornices on all 4 facades
  for (const [yB, hB, col] of [
    [FLOOR1, 5, PAL.stoneWeathered],
    [FLOOR2 - 2, 3, PAL.sandstone],
    [BELFRY_Y - 2, 3, PAL.sandstone],
    [PLATE - 3, 3, PAL.sandstone],
  ]) {
    g.box(A - 2, yB, C - 2, B + 2, yB + hB, C + 1, col);
    g.box(A - 2, yB, D - 1, B + 2, yB + hB, D + 2, col);
    g.box(A - 2, yB, C - 2, A + 1, yB + hB, D + 2, col);
    g.box(B - 1, yB, C - 2, B + 2, yB + hB, D + 2, col);
  }

  // Stepped 4-tier Gothic corner buttresses on all 4 corners (with sandstone dripstones)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx < 0 ? A : B;
      const cz = sz < 0 ? C : D;
      for (let tier = 0; tier < 4; tier += 1) {
        const reach = 8 - tier;
        const yLo = FLOOR1 + tier * 31;
        const maxH = sx > 0 && sz < 0 ? 124 : PLATE;
        const yHi = Math.min(maxH, yLo + 30);
        if (yLo >= yHi) continue;
        g.box(
          Math.min(cx, cx + sx * reach),
          yLo,
          cz - 3,
          Math.max(cx, cx + sx * reach),
          yHi,
          cz + 3,
          PAL.stoneWeathered,
        );
        g.box(
          cx - 3,
          yLo,
          Math.min(cz, cz + sz * reach),
          cx + 3,
          yHi,
          Math.max(cz, cz + sz * reach),
          PAL.stoneWeathered,
        );
        g.box(
          Math.min(cx, cx + sx * reach),
          yHi,
          Math.min(cz, cz + sz * reach),
          Math.max(cx, cx + sx * reach),
          yHi + 1,
          Math.max(cz, cz + sz * reach),
          PAL.sandstone,
        );
      }
    }
  }

  // Engaged central & flanking stepped pilasters on all 4 facades for crisp architectural relief
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 18, B - 18]) {
    steppedPier(frontStamp, { center: bx, base: FLOOR1, spring: PLATE - 4, half: 3, stone: PAL.stoneWeathered, trim: PAL.sandstone });
    steppedPier(rearStamp, { center: bx, base: FLOOR1, spring: PLATE - 4, half: 3, stone: PAL.stoneWeathered, trim: PAL.sandstone });
  }
  for (const bz of [C + 18, D - 18]) {
    steppedPier(leftStamp, { center: bz, base: FLOOR1, spring: PLATE - 4, half: 3, stone: PAL.stoneWeathered, trim: PAL.sandstone });
    steppedPier(rightStamp, { center: bz, base: FLOOR1, spring: PLATE - 4, half: 3, stone: PAL.stoneWeathered, trim: PAL.sandstone });
  }

  // Wide Front (+Z) & Rear (-Z) Arched Gothic Entrance Portals (clear width 2.0m = 32 vx)
  const doorHalf = 16;
  const doorH = 38;
  g.clear(MID_X - doorHalf, FLOOR1 + 1, D - 6, MID_X + doorHalf, FLOOR1 + doorH, D + 3);
  g.clear(MID_X - doorHalf, FLOOR1 + 1, C - 3, MID_X + doorHalf, FLOOR1 + doorH, C + 6);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 13,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.sandstone,
    joint: PAL.stoneWeathered,
    key: PAL.brass,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 13,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.sandstone,
    joint: PAL.stoneWeathered,
    key: PAL.brass,
  });
  // Keeper's warm iron lantern hanging in front archway
  g.box(MID_X, FLOOR1 + doorH - 3, D + 1, MID_X, FLOOR1 + doorH, D + 3, PAL.iron, MAT_METAL);
  g.box(MID_X - 1, FLOOR1 + doorH - 7, D + 1, MID_X + 1, FLOOR1 + doorH - 4, D + 3, PAL.lanternGlow, MAT_LAMP);

  // =========================================================================
  // 3. BELFRY ARCHES, COLLAPSED NE BREACH, OAK YOKE & VERDIGRIS BRONZE BELL
  // =========================================================================
  // Tall open belfry sound-arch openings on all 4 sides (y = BELFRY_Y + 4..PLATE - 8)
  g.clear(MID_X - 12, BELFRY_Y + 4, D - 6, MID_X + 12, PLATE - 8, D + 3);
  g.clear(MID_X - 12, BELFRY_Y + 4, C - 3, MID_X + 12, PLATE - 8, C + 6);
  g.clear(A - 3, BELFRY_Y + 4, MID_Z - 12, A + 6, PLATE - 8, MID_Z + 12);
  g.clear(B - 6, BELFRY_Y + 4, MID_Z - 12, B + 3, PLATE - 8, MID_Z + 12);
  archRing(frontStamp, { center: MID_X, spring: PLATE - 18, radius: 12, thickness: 3, depth: 3, stone: PAL.sandstone, joint: PAL.stoneWeathered, key: PAL.brass });
  archRing(rearStamp, { center: MID_X, spring: PLATE - 18, radius: 12, thickness: 3, depth: 3, stone: PAL.sandstone, joint: PAL.stoneWeathered, key: PAL.brass });
  archRing(leftStamp, { center: MID_Z, spring: PLATE - 18, radius: 12, thickness: 3, depth: 3, stone: PAL.sandstone, joint: PAL.stoneWeathered, key: PAL.brass });
  archRing(rightStamp, { center: MID_Z, spring: PLATE - 18, radius: 12, thickness: 3, depth: 3, stone: PAL.sandstone, joint: PAL.stoneWeathered, key: PAL.brass });

  // Dramatic Collapsed North-East Belfry Crown Breach (staggered ruined masonry teeth)
  g.clear(MID_X + 8, 126, C - 4, B + 6, PLATE + 8, MID_Z - 4);
  g.clear(MID_X + 16, 118, C - 4, B + 6, 127, C + 14);
  g.clear(B - 14, 122, C - 4, B + 6, 129, MID_Z + 6);
  // Jagged ruined stone blocks crowning the breach lip
  g.box(MID_X + 4, 126, C, MID_X + 8, 134, C + 6, PAL.stoneWeathered);
  g.box(B - 6, 122, MID_Z + 4, B, 130, MID_Z + 10, PAL.stoneWeathered);

  // Half-Intact Steep Slate-Shingle Belfry Roof on West/South intact side + broken oak rafters
  for (let step = 0; step <= 26; step += 1) {
    const ry = PLATE + step;
    const x0 = A - 4 + step;
    const x1 = Math.min(B + 4 - step, MID_X + 10);
    const z0 = C - 4 + step;
    const z1 = D + 4 - step;
    if (x0 >= x1 || z0 >= z1) break;
    g.box(x0, ry, z0, x1, ry, z1, step % 3 === 0 ? PAL.slateDark : PAL.slate);
    if (x1 - x0 > 6 && z1 - z0 > 6) {
      g.clear(x0 + 3, ry, z0 + 3, x1 - 2, ry, z1 - 3);
    }
  }
  // Exposed broken oak rafters jutting out toward the collapsed NE side
  for (const rz of [C + 14, MID_Z - 6, MID_Z + 12, D - 14]) {
    g.box(MID_X + 2, PLATE + 6, rz - 1, MID_X + 18, PLATE + 8, rz + 1, PAL.oak);
  }
  // Moss carpet & wildflower tufts crowning the intact slate roof & broken parapet
  g.box(A - 2, PLATE + 1, D - 2, MID_X + 4, PLATE + 3, D + 3, PAL.mossMid);
  g.box(A - 3, PLATE + 2, C + 8, A + 3, PLATE + 4, D - 8, PAL.mossLight);

  // Heavy Oak Bell Yoke Beam & Suspended Verdigris Bronze Great Bell!
  g.box(A + 4, PLATE - 4, MID_Z - 3, B - 4, PLATE, MID_Z + 3, PAL.oakDark);
  g.box(MID_X - 10, PLATE - 8, MID_Z - 2, MID_X + 10, PLATE - 5, MID_Z + 2, PAL.oak);
  g.box(MID_X, PLATE - 10, MID_Z, MID_X, PLATE - 4, MID_Z, PAL.iron, MAT_METAL);
  drawBronzeBell(g, MID_X, PLATE - 10, MID_Z);

  // =========================================================================
  // 4. WEST (-X) BELL-KEEPER'S RUINED HEARTH (TRUE THROUGH-FLUE) & EAST TROUGH
  // =========================================================================
  // West (-X) weathered stone hearth & tall chimney stack (x = 24..A, z = 64..84)
  g.box(24, 0, 64, A + 2, FLOOR1 + 26, 84, PAL.stoneWeathered);
  g.box(23, FLOOR1, 63, A + 2, FLOOR1 + 5, 85, PAL.sandstone);
  g.box(26, FLOOR1 + 27, 66, A, FLOOR2 + 18, 82, PAL.limestone);
  g.box(27, FLOOR2 + 19, 67, 37, 134, 81, PAL.stoneWeathered);
  g.box(26, 133, 66, 38, 135, 82, SURF.sandstone);
  // Sheltered firebox opening inside 1F & glowing embers
  g.clear(29, FLOOR1 + 5, 69, A + 7, FLOOR1 + 19, 79);
  g.box(29, FLOOR1 + 4, 70, 38, FLOOR1 + 6, 78, PAL.emberGlow, MAT_LAMP);
  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from firebox straight to open crown!
  g.clear(29, FLOOR1 + 7, 70, 35, 137, 78);

  // East (+X) Dry-Masonry Tower-Base Rainwater Catch Basin (ZERO baked water voxels!)
  // Outer stone rim: x = 128..142, y = 17..26, z = 64..88
  // Inner empty dry cavity: x = 130..140, y = 20..26, z = 66..86
  g.box(128, GRADE + 1, 64, 142, GRADE + 10, 88, PAL.stoneWeathered);
  g.box(127, GRADE + 9, 63, 143, GRADE + 10, 89, PAL.sandstone);
  g.clear(130, GRADE + 4, 66, 140, GRADE + 12, 86);
  // Carved stone waterspout projecting from East stringcourse above dry basin
  g.box(B + 1, FLOOR2 - 1, MID_Z - 2, B + 8, FLOOR2 + 1, MID_Z + 2, PAL.sandstone);
  g.box(127, GRADE + 10, 85, 132, GRADE + 12, 89, PAL.mossMid);

  // =========================================================================
  // 5. SPIRALING IVY VINES, WILDFLOWERS, LANCET WINDOWS & 4 BANNERS
  // =========================================================================
  // Climbing ivy vines wrapping corners, buttresses & jagged belfry walls
  drawIvyTendril(g, A - 2, FLOOR1 + 4, D + 2, 4, 0.35, 0, 26);
  drawIvyTendril(g, B + 2, FLOOR1 + 4, C - 2, 4, -0.3, 0.2, 24);
  drawIvyTendril(g, A - 2, FLOOR2, C + 12, 4, 0, 0.35, 20);
  drawIvyTendril(g, B + 2, FLOOR1 + 8, D - 10, 4, 0, -0.35, 24);

  // 2F Recessed Mullioned Lancet Windows on all 4 facades (`glassPanes`)
  addLancetWindowZ(g, MID_X - 24, MID_X - 12, FLOOR2 + 10, FLOOR2 + 34, D, 1, glassPanes);
  addLancetWindowZ(g, MID_X + 12, MID_X + 24, FLOOR2 + 10, FLOOR2 + 34, D, 1, glassPanes);
  addLancetWindowZ(g, MID_X - 24, MID_X - 12, FLOOR2 + 10, FLOOR2 + 34, C, -1, glassPanes);
  addLancetWindowZ(g, MID_X + 12, MID_X + 24, FLOOR2 + 10, FLOOR2 + 34, C, -1, glassPanes);
  addLancetWindowX(g, MID_Z - 22, MID_Z - 10, FLOOR2 + 10, FLOOR2 + 34, A, -1, glassPanes);
  addLancetWindowX(g, MID_Z + 10, MID_Z + 22, FLOOR2 + 10, FLOOR2 + 34, A, -1, glassPanes);
  addLancetWindowX(g, MID_Z - 22, MID_Z - 10, FLOOR2 + 10, FLOOR2 + 34, B, 1, glassPanes);
  addLancetWindowX(g, MID_Z + 10, MID_Z + 22, FLOOR2 + 10, FLOOR2 + 34, B, 1, glassPanes);

  // 4 Weathered Belfry Guild Banners (`clothParts`, all `pin: 'top'` strictly!)
  const bannerDefs = [
    { vx: MID_X - 22, vy: FLOOR2 - 12, vz: D + 2.5, w: 0.56, h: 1.45, tint: 0x7c2d2a, ph: 0.4 },
    { vx: MID_X + 22, vy: FLOOR2 - 12, vz: D + 2.5, w: 0.56, h: 1.45, tint: 0x495664, ph: 1.6 },
    { vx: MID_X - 22, vy: FLOOR2 - 12, vz: C - 2.5, w: 0.56, h: 1.45, tint: 0x495664, ph: 2.8 },
    { vx: MID_X + 22, vy: FLOOR2 - 12, vz: C - 2.5, w: 0.56, h: 1.45, tint: 0x7c2d2a, ph: 4.0 },
  ];
  for (const bd of bannerDefs) {
    const [wx, wy, wz] = vxToWorld(bd.vx, bd.vy, bd.vz);
    clothParts.push({
      position: [wx, wy, wz],
      size: [bd.w, bd.h],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.065,
      phase: bd.ph,
    });
  }

  // =========================================================================
  // 6. 2-STORY WALKABLE INTERIOR: RINGING FLOOR, BELL ROPE & SOLID STAIRCASE
  // =========================================================================
  g.box(A + 6, FLOOR2 - 1, C + 6, B - 6, FLOOR2, D - 6, PAL.plank);
  // Stairwell opening on East interior side
  g.clear(B - 20, FLOOR2 - 1, C + 12, B - 7, FLOOR2 + 2, C + 44);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + Math.floor(((i + 1) * (FLOOR2 - FLOOR1)) / 15);
    const sz0 = C + 42 - i * 2;
    g.box(B - 19, FLOOR1 + 1, sz0, B - 7, sy, sz0 + 1, PAL.stoneWeathered);
    g.box(B - 19, sy, sz0, B - 7, sy, sz0 + 1, PAL.plank);
  }
  // Vertical bell-pull rope descending from bell chamber to 1F ringing vestibule
  g.box(MID_X, FLOOR1 + 14, MID_Z, MID_X, BELFRY_Y + 6, MID_Z, PAL.plank);
  // Keeper's weathered oak chest in 1F vestibule
  g.box(A + 10, FLOOR1 + 1, C + 12, A + 24, FLOOR1 + 9, C + 22, PAL.oak);
  g.box(A + 10, FLOOR1 + 5, C + 12, A + 24, FLOOR1 + 6, C + 22, PAL.iron, MAT_METAL);

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildVineBrokenBelfryVoxels();
  ctx.inspectGrid?.(g, 'root');
  const h = finish(id, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = +(h.bounds.min.y + ORIGIN_Y).toFixed(4);
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = KINETIC_METADATA;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8466,"y":0,"z":0.1453},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8466,"y":0,"z":-0.6047},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8466,"y":0,"z":0.1453},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.8466,"y":0,"z":1.1128},"yaw":3.1416},"contactLocal":{"position":{"x":0.8466,"y":0,"z":0.3628},"yaw":3.1416},"exitLocal":{"position":{"x":0.8466,"y":0,"z":1.1128},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.6047,"y":0.85,"z":0.0953},"yaw":3.1416},"contactLocal":{"position":{"x":0.6047,"y":0.85,"z":-0.6047},"yaw":3.1416},"exitLocal":{"position":{"x":0.6047,"y":0.85,"z":0.0953},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.6813},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.8313},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.6813},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8466,0,-0.6047],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.8466,0,0.3628]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.6047,0.85,-0.6047]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.8313]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.8626,11.7375,8.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7157,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.4706,"z":0,"hx":1.5932,"hz":3.0638,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.6332,"z":0,"hx":1.4306,"hz":3.0638,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.674,0,0],[0.9179,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.4706,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.6332,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.7157,"z":0,"hx":1.3481,"hz":3.0638,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.3881,"z":0,"hx":1.6758,"hz":3.0638,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.0416,0,0],[0.5502,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.7157,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.3881,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_run_vine_broken_belfry_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_vine_broken_belfry_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
