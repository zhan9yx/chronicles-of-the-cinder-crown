/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la22_homeb_gnome_cogwheel_horology.js
 * LA22 Seat 5 Standalone Architectural Module:
 * `c7_homeb_gnome_cogwheel_horology` - 侏儒齿轮钟表工坊 (Gnome Cogwheel Horology Shop).
 *
 * Two-and-a-half-story brass-and-copper clockwork horology workshop featuring:
 *  1. Solid stone plinth & cobblestone apron (`GRADE = 14`, `minY = -0.875m`), stepped
 *     buttresses (`steppedPier`), quoined corners, and copper-trimmed timber framing.
 *  2. Front (+Z) giant rotating brass cogwheel main dial (`cogwheel_main_dial`), built as
 *     a dedicated separable voxel sub-mesh mounted as a named child node on `object3D`
 *     with exact pivot alignment and registered in `kineticParts` (resolves baseline
 *     `Missing movable child cogwheel_main_dial`), flanked by interlocking bronze pinions,
 *     warm-lit display bays (`glassPanes`), and teal-gold striped awnings (`clothParts`).
 *  3. Rooftop glazed observation dome (`glassPanes`) crowned by an open chiming bronze
 *     bell spire with finial above the patinated verdigris copper gable roof.
 *  4. West (-X) brass-smelting precision furnace with glowing crucible embers and an
 *     uninterrupted hollow vertical through-flue chimney rising straight to the open crown,
 *     paired with a covered bellows/coal bin and exterior gear bench.
 *  5. East (+X) exposed interlocking external drive-gear train & winding crank porch;
 *     Rear (-Z) arched service doorway, copper rain hood, and clock-weight shafts;
 *     connected 2-story interior with solid oak staircase to the 2F calibration loft.
 */

import {
  finish,
  grid,
  lockRoof,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';
// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c7_homeb_gnome_cogwheel_horology';

const VS = 1 / 16;
const DIM_X = 200;
const DIM_Y = 216;
const DIM_Z = 176;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 34;
const B = 166;
const C = 32;
const D = 124;
const MID_X = 100;
const FLOOR1 = GRADE + 4;
const FLOOR2 = GRADE + 50;
const PLATE = GRADE + 96;
const RISE = 40;
const RIDGE_Y = PLATE + RISE;

// Main rotating brass cogwheel dial center in voxel coordinates
const DIAL_VX = MID_X;
const DIAL_VY = PLATE + 15;
const DIAL_VZ = D + 3;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// Exact world pivot of cogwheel_main_dial (footprint symmetric X: 16..184 -> center 100.5, Z: 20..144 -> center 82.5)
const DIAL_PIVOT_WORLD = Object.freeze([
  Number(((DIAL_VX - 100) * VS).toFixed(4)),
  Number(((DIAL_VY - GRADE) * VS).toFixed(4)),
  Number(((DIAL_VZ - 82) * VS).toFixed(4)),
]);

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'cogwheel_main_dial',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: DIAL_PIVOT_WORLD,
    speed: 0.42,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '侏儒齿轮钟表工坊',
  nameEn: 'Gnome Cogwheel Horology Shop',
  lore: '铜铁黄铜机械风的两层半精巧侏儒钟表工坊，正面山墙镶嵌可旋转巨型黄铜齿轮主表盘与外露联动齿组，屋顶立有玻璃观察穹顶与报时铜钟尖塔，西翼设贯通烟道熔铜精密炉台，屋内满是清脆擒纵滴答声。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  homelandGroup: 'gnome_clockwork',
  premisesCategory: 'smithy_workshop',
  weeklyRentGp: 68,
  landlordNpcId: 'npc_gnome_horology_tinker',
  polityId: 'neutral_clockwork_relic_expedition',
  stories: 2,
  doorClearWidthM: 1.5,
  kineticParts: KINETIC_PARTS,
  tags: Object.freeze(['homeland', 'gnome_clockwork', 'horology', 'workshop', 'leasable']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([2.875, 2.875]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 1.5, height: 2.25 }),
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
    rise: RISE,
    doorHalf: 11,
    doorH: 35,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'gnome_escapement_workshop_1f',
      name: '一层擒纵齿轮装配间与熔铜炉台',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.8125, maxX: 3.8125, minY: 0.25, maxY: 3.0, minZ: -2.8125, maxZ: 2.3125 }),
      features: Object.freeze(['西墙贯通烟道熔铜精密小炉', '黄铜车床与齿轮装配工作台', '临街发条陈列橱窗', '实心橡木楼梯']),
    }),
    Object.freeze({
      id: 'astrolabe_calibration_loft_2f',
      name: '二层星盘校时阁楼与穹顶观察室',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -3.8125, maxX: 3.8125, minY: 3.125, maxY: 5.875, minZ: -2.8125, maxZ: 2.3125 }),
      features: Object.freeze(['星盘与摆钟校准台', '主表盘后端传动轴箱', '通往玻璃观察穹顶的采光井']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x3c404a),
  plinth: paint('ashlar', 0x4f545e),
  quoin: paint('ashlar', 0x7d8491),
  cobble: paint('tile', 0x676d77),
  plaster: paint('plaster', 0xe3d8c4),
  plasterWarm: paint('plaster', 0xc7baa3),
  oak: paint('timber', 0x573d29),
  oakDark: paint('timber', 0x3b2819),
  plank: paint('timber', 0xad9372),
  plankDark: paint('timber', 0x856e52),
  patinaRoof: paint('tile', 0x3c5956),
  patinaDark: paint('tile', 0x2d4542),
  shutterTeal: paint('timber', 0x385766),
  awningTeal: paint('silk', 0x336173),
  awningGold: paint('silk', 0xf0d596),
  iron: paint('metal', 0x2e323b),
  brass: paint('metal', 0xebc052),
  copper: paint('metal', 0xb8763d),
  emberGlow: 0xff842b,
  lanternGlow: 0xffcc52,
});

function vxToWorld(vx, vy, vz, centerX = 100, centerZ = 82) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function addCorniceBand(g, x0, x1, z0, z1, y, h, proj, col) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + h - 1, z0, col);
  g.box(x0 - proj, y, z1, x1 + proj, y + h - 1, z1 + proj, col);
  g.box(x0 - proj, y, z0, x0, y + h - 1, z1, col);
  g.box(x1, y, z0, x1 + proj, y + h - 1, z1, col);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col);
  }
}

function addLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.brass, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.iron, MAT_METAL);
}

function addClockGearZ(g, cx, cy, z0, z1, radius, teeth, col, mat = MAT_METAL) {
  for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
    for (let dx = -radius - 2; dx <= radius + 2; dx += 1) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.cos(ang * teeth) > 0.36 ? 2 : 0;
      const inRim = r >= radius - 2.6 && r <= radius + tooth;
      const inHub = r <= 2.6;
      const inSpoke = r < radius - 1.5 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (inRim || inHub || inSpoke) {
        g.box(cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, col, mat);
      }
    }
  }
}

function addClockGearX(g, x0, x1, cy, cz, radius, teeth, col, mat = MAT_METAL) {
  for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
    for (let dz = -radius - 2; dz <= radius + 2; dz += 1) {
      const r = Math.hypot(dz, dy);
      const ang = Math.atan2(dy, dz);
      const tooth = Math.cos(ang * teeth) > 0.36 ? 2 : 0;
      const inRim = r >= radius - 2.4 && r <= radius + tooth;
      const inHub = r <= 2.4;
      const inSpoke = r < radius - 1.5 && (Math.abs(dz) <= 1 || Math.abs(dy) <= 1);
      if (inRim || inHub || inSpoke) {
        g.box(x0, cy + dy, cz + dz, x1, cy + dy, cz + dz, col, mat);
      }
    }
  }
}

function addHorologyWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.oak);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.oak);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.oak);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.quoin);
  // Sloped copper rain hood above window
  const hoodZ0 = outDir > 0 ? wallZ : wallZ - 5;
  const hoodZ1 = outDir > 0 ? wallZ + 5 : wallZ;
  g.box(x0 - 3, y1 + 1, hoodZ0, x1 + 3, y1 + 3, hoodZ1, PAL.copper, MAT_METAL);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutterTeal);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutterTeal);
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.brass, MAT_METAL);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.brass, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0x86c9de,
  });
}

function addHorologyWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.oak);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.oak);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.oak);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.quoin);
  const hoodX0 = outDir > 0 ? wallX : wallX - 5;
  const hoodX1 = outDir > 0 ? wallX + 5 : wallX;
  g.box(hoodX0, y1 + 1, z0 - 3, hoodX1, y1 + 3, z1 + 3, PAL.copper, MAT_METAL);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, PAL.shutterTeal);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, PAL.shutterTeal);
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.brass, MAT_METAL);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.brass, MAT_METAL);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0x86c9de,
  });
}

function buildCogwheelMainDialGrid() {
  // Dedicated movable child grid centered at (18, 18, 3) for clean Z-axis rotation
  const dg = grid(37, 37, 7, VS);
  addClockGearZ(dg, 18, 18, 2, 4, 14, 12, PAL.brass, MAT_METAL);
  // Hour & minute clock hands + copper hub boss on front face
  dg.box(17, 18, 5, 19, 28, 5, PAL.iron, MAT_METAL);
  dg.box(18, 17, 5, 25, 19, 5, PAL.copper, MAT_METAL);
  dg.box(16, 16, 4, 20, 20, 6, PAL.copper, MAT_METAL);
  return dg;
}

function buildGnomeHorologyVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const horoMatMap = new Map([
    [PAL.stoneDeep, 'ashlar'],
    [PAL.plinth, 'ashlar'],
    [PAL.quoin, 'ashlar'],
    [PAL.cobble, 'stone'],
    [PAL.plaster, 'plaster'],
    [PAL.plasterWarm, 'plaster'],
    [PAL.oak, 'timber'],
    [PAL.oakDark, 'timber'],
    [PAL.plank, 'timber'],
    [PAL.plankDark, 'timber'],
    [PAL.patinaRoof, 'tile'],
    [PAL.patinaDark, 'tile'],
    [PAL.shutterTeal, 'timber'],
    [PAL.awningTeal, 'fabric'],
    [PAL.awningGold, 'fabric'],
    [PAL.iron, 'iron'],
    [PAL.brass, 'brass'],
    [PAL.copper, 'brass'],
    [PAL.emberGlow, 'emissive_rune'],
    [PAL.lanternGlow, 'emissive_rune'],
  ]);
  const _origHoroBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => {
    const rawMat = mat ?? horoMatMap.get(col) ?? 'ashlar';
    return _origHoroBox(x0, y0, z0, x1, y1, z1, col, rawMat === 'emissive_lamp' ? 'emissive_rune' : rawMat);
  };
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SYMMETRIC SOLID STONE FOUNDATION SKIRT & COBBLESTONE STREET APRON
  // =========================================================================
  // Symmetric X: 16..184 (center = 100), Z: 20..144 (center = 82)
  g.box(16, 0, 20, 184, GRADE - 1, 144, PAL.stoneDeep);
  g.box(18, GRADE, 22, 182, GRADE + 2, 142, PAL.cobble);
  g.box(A - 2, GRADE + 3, C - 2, B + 2, FLOOR1 - 1, D + 4, PAL.plinth);
  g.box(A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, PAL.plankDark);
  // Front entry threshold steps
  g.box(MID_X - 16, GRADE + 3, D + 4, MID_X + 16, GRADE + 4, D + 10, PAL.quoin);
  g.box(MID_X - 13, GRADE + 2, D + 10, MID_X + 13, GRADE + 3, D + 14, PAL.quoin);

  // =========================================================================
  // 2. TWO-STORY CLOCKWORK STONE-AND-TIMBER SHELL + SOLID OAK STAIRCASE
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 14, D, PAL.plinth);
  g.box(A, FLOOR1 + 15, C, B, PLATE, D, PAL.plaster);
  addCorniceBand(g, A, B, C, D, FLOOR1 + 14, 2, 2, PAL.quoin);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 3, 2, PAL.oak);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, PAL.copper);

  // Hollow 1F Workshop & 2F Calibration Loft
  g.clear(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 3, D - 5);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, PAL.plank);
  g.clear(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D - 5);

  // Solid 16-step oak staircase in rear-east corner (1F -> 2F)
  g.clear(B - 24, FLOOR2 - 2, C + 8, B - 6, FLOOR2 + 1, C + 52);
  for (let s = 0; s < 15; s += 1) {
    const sy = FLOOR1 + s * 3;
    const sz1 = C + 50 - s * 3;
    const sz0 = Math.max(C + 6, sz1 - 3);
    g.box(B - 22, FLOOR1, sz0, B - 6, sy + 2, sz1, PAL.oak);
    g.box(B - 23, sy + 2, sz0, B - 6, sy + 2, sz1, PAL.plank);
  }
  g.box(B - 25, FLOOR2 + 1, C + 8, B - 24, FLOOR2 + 14, C + 52, PAL.oakDark);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, PAL.quoin);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, PAL.quoin);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, PAL.quoin);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, PAL.quoin);

  for (const bx of [A + 8, MID_X - 20, MID_X + 20, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }

  // =========================================================================
  // 3. FRONT (+Z) ARCHED DOORWAY, DISPLAY BAYS, AWNING & CLOCKWORK GABLE MOUNT
  // =========================================================================
  g.clear(MID_X - 11, FLOOR1, D - 6, MID_X + 11, FLOOR1 + 35, D + 2);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 24, radius: 11, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.plinth, key: PAL.brass });
  addLantern(g, MID_X, FLOOR1 + 29, D + 5);

  // Projecting Horology Display Bay Windows flanking front door
  for (const [wx0, wx1] of [[A + 12, MID_X - 24], [MID_X + 24, B - 12]]) {
    g.clear(wx0 + 1, FLOOR1 + 11, D - 5, wx1 - 1, FLOOR1 + 35, D + 2);
    g.box(wx0 - 2, FLOOR1 + 2, D, wx1 + 2, FLOOR1 + 10, D + 5, PAL.oak);
    g.box(wx0 - 3, FLOOR1 + 10, D, wx1 + 3, FLOOR1 + 11, D + 6, PAL.brass, MAT_METAL);
    g.box(wx0 - 2, FLOOR1 + 35, D, wx1 + 2, FLOOR1 + 37, D + 5, PAL.copper, MAT_METAL);
    g.box(wx0 - 1, FLOOR1 + 11, D + 1, wx0 + 1, FLOOR1 + 35, D + 4, PAL.oakDark);
    g.box(wx1 - 1, FLOOR1 + 11, D + 1, wx1 + 1, FLOOR1 + 35, D + 4, PAL.oakDark);
    // Interior golden brass clockwork display pieces & warm glow
    g.box(wx0 + 2, FLOOR1 + 12, D - 5, wx1 - 2, FLOOR1 + 14, D + 1, PAL.plank);
    addClockGearZ(g, Math.floor((wx0 + wx1) * 0.5), FLOOR1 + 22, D - 3, D - 2, 5, 8, PAL.brass, MAT_METAL);
    g.box(wx0 + 3, FLOOR1 + 33, D - 2, wx1 - 3, FLOOR1 + 34, D - 1, PAL.lanternGlow, MAT_LAMP);
    const [px, py, pz] = vxToWorld((wx0 + wx1) * 0.5, FLOOR1 + 23, D + 3.5);
    glassPanes.push({
      position: [px, py, pz],
      size: [Number(((wx1 - wx0 - 2) * VS).toFixed(4)), Number((23 * VS).toFixed(4))],
      rotation: [0, 0, 0],
      tint: 0x86c9de,
    });
  }

  // Front Teal-and-Gold Striped Shop Awning + clothParts valances
  for (let dz = 0; dz <= 16; dz += 1) {
    const ay = FLOOR2 - 1 - Math.floor((dz * 7) / 16);
    for (let sx = A + 8; sx <= B - 8; sx += 8) {
      const col = Math.floor((sx - A) / 8) % 2 === 0 ? PAL.awningTeal : PAL.awningGold;
      g.box(sx, ay, D + dz, Math.min(sx + 7, B - 8), ay + 1, D + dz, col);
    }
  }
  for (const bx of [A + 10, MID_X - 22, MID_X + 22, B - 10]) {
    for (let k = 0; k < 8; k += 1) {
      g.box(bx - 1, FLOOR2 - 12 + k, D + 1 + k, bx + 1, FLOOR2 - 11 + k, D + 2 + k, PAL.iron, MAT_METAL);
    }
  }
  for (const [cx, tint, ph] of [
    [A + 28, 0x336173, 0.2],
    [MID_X, 0xf0d596, 0.8],
    [B - 28, 0x336173, 1.4],
  ]) {
    const [wx, wy, wz] = vxToWorld(cx, FLOOR2 - 11.5, D + 16.5);
    clothParts.push({
      position: [wx, wy, wz],
      size: [2.2, 0.46],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.05,
      phase: ph,
    });
  }
  // Vertical Clockwork Guild Banner on Front-East 2F corner
  g.box(B - 8, PLATE - 10, D + 1, B - 2, PLATE - 9, D + 6, PAL.brass, MAT_METAL);
  g.box(B - 8, PLATE - 11, D + 5, B - 2, PLATE - 10, D + 6, PAL.brass, MAT_METAL);
  {
    const [wx, wy, wz] = vxToWorld(B - 5, PLATE - 21, D + 6.0);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.62, 1.45],
      rotation: [0, 0, 0],
      tint: 0x336173,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.0,
    });
  }

  // =========================================================================
  // 4. WEST (-X) BRASS-SMELTING FURNACE, TRUE HOLLOW FLUE & BELLOWS SHED
  // =========================================================================
  g.box(A - 14, GRADE + 3, 56, A + 8, FLOOR2 + 4, 88, PAL.plinth);
  g.box(A - 12, FLOOR2 + 5, 62, A + 2, 170, 82, PAL.plinth);
  for (const cy of [FLOOR1 + 14, FLOOR2 + 4, PLATE - 4, RIDGE_Y - 2, 162]) {
    g.box(A - 15, cy, 55, A + 3, cy + 2, 89, cy > FLOOR2 + 10 ? PAL.copper : PAL.quoin, cy > FLOOR2 + 10 ? MAT_METAL : undefined);
  }
  // Corbelled chimney crown & iron spark cap (y = 170..176)
  g.box(A - 14, 170, 60, A + 4, 173, 84, PAL.quoin);
  g.box(A - 13, 174, 61, A + 3, 176, 83, PAL.iron, MAT_METAL);
  // Carve smelting furnace mouth into 1F workshop & TRUE UNINTERRUPTED HOLLOW FLUE straight to sky!
  g.clear(A - 8, FLOOR1 + 8, 66, A + 9, FLOOR1 + 26, 78);
  g.clear(A - 9, FLOOR1 + 16, 68, A - 2, 180, 76);
  g.box(A - 7, FLOOR1 + 6, 67, A + 4, FLOOR1 + 9, 77, PAL.emberGlow, MAT_LAMP);

  // North-West copper-roofed bellows & coal bin (x = A-14..A, z = C+4..54)
  g.box(A - 14, GRADE + 3, C + 4, A - 12, FLOOR1 + 24, C + 6, PAL.iron, MAT_METAL);
  g.box(A - 14, GRADE + 3, 52, A - 12, FLOOR1 + 24, 54, PAL.iron, MAT_METAL);
  g.box(A - 12, FLOOR1, C + 7, A - 2, FLOOR1 + 14, 51, PAL.stoneDeep);
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR1 + 32 - Math.floor((dx * 7) / 14);
    g.box(A - dx, cy, C + 2, A - dx, cy + 1, 55, dx % 3 === 0 ? PAL.patinaDark : PAL.patinaRoof);
  }
  // South-West exterior gear-calibration bench & copper rain awning (z = 90..D-6)
  g.box(A - 10, GRADE + 3, 92, A - 1, FLOOR1 + 10, D - 8, PAL.oak);
  g.box(A - 11, FLOOR1 + 11, 91, A - 1, FLOOR1 + 12, D - 7, PAL.brass, MAT_METAL);
  for (let dx = 0; dx <= 12; dx += 1) {
    const cy = FLOOR1 + 34 - Math.floor((dx * 6) / 12);
    g.box(A - dx, cy, 90, A - dx, cy + 1, D - 5, dx % 3 === 0 ? PAL.patinaDark : PAL.patinaRoof);
  }
  addLantern(g, A - 6, FLOOR1 + 36, 104);
  for (let tz = C + 6; tz <= D - 6; tz += 8) {
    g.box(A - 4, PLATE - 4, tz - 1, A - 1, PLATE - 2, tz + 1, PAL.oakDark);
  }

  // =========================================================================
  // 5. EAST (+X) EXPOSED INTERLOCKING GEAR TRAIN & WINDING CRANK PORCH
  // =========================================================================
  g.box(B + 1, GRADE + 3, 58, B + 14, FLOOR1 + 2, 98, PAL.plinth);
  g.box(B + 1, FLOOR1 + 2, 58, B + 14, FLOOR1 + 3, 98, PAL.quoin);
  // Exposed meshing brass & copper drive gears mounted along East (+X) facade
  addClockGearX(g, B + 1, B + 4, FLOOR1 + 28, 72, 11, 10, PAL.brass, MAT_METAL);
  addClockGearX(g, B + 2, B + 5, FLOOR1 + 19, 88, 7, 8, PAL.copper, MAT_METAL);
  addClockGearX(g, B + 1, B + 4, FLOOR2 + 22, 78, 9, 10, PAL.brass, MAT_METAL);
  // Copper lean-to rain hood over East drive-gear porch
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dx * 6) / 14);
    g.box(B + dx, cy, 56, B + dx, cy + 1, 100, dx % 3 === 0 ? PAL.patinaDark : PAL.patinaRoof);
  }
  for (const bz of [58, 98]) {
    g.box(B + 11, FLOOR1 + 3, bz - 1, B + 13, FLOOR2 - 9, bz + 1, PAL.iron, MAT_METAL);
  }
  addLantern(g, B + 7, FLOOR2 - 14, 78);

  // =========================================================================
  // 6. REAR (-Z) ARCHED SERVICE DOORWAY, COPPER AWNING & CLOCK-WEIGHT SHAFTS
  // =========================================================================
  g.clear(MID_X - 9, FLOOR1, C - 2, MID_X + 9, FLOOR1 + 32, C + 5);
  g.box(MID_X - 9, FLOOR1, C + 2, MID_X + 9, FLOOR1 + 32, C + 3, PAL.oakDark);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 23, radius: 9, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.plinth, key: PAL.brass });
  for (let dz = 0; dz <= 12; dz += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dz * 6) / 12);
    g.box(MID_X - 18, cy, C - dz, MID_X + 18, cy + 1, C - dz, dz % 3 === 0 ? PAL.patinaDark : PAL.patinaRoof);
  }
  for (const bx of [MID_X - 16, MID_X + 16]) {
    for (let k = 0; k < 8; k += 1) {
      g.box(bx - 1, FLOOR2 - 16 + k, C - 1 - k, bx + 1, FLOOR2 - 15 + k, C - k, PAL.iron, MAT_METAL);
    }
  }
  // Rear copper scrap barrels & clock-weight vertical iron housings
  for (const bx of [A + 20, B - 20]) {
    g.box(bx - 4, GRADE + 3, C - 9, bx + 4, GRADE + 16, C - 2, PAL.plankDark);
    g.box(bx - 4, GRADE + 7, C - 10, bx + 4, GRADE + 8, C - 2, PAL.brass, MAT_METAL);
    g.box(bx - 4, GRADE + 13, C - 10, bx + 4, GRADE + 14, C - 2, PAL.brass, MAT_METAL);
  }
  addLantern(g, MID_X - 20, FLOOR1 + 34, C - 5);
  addLantern(g, MID_X + 20, FLOOR1 + 34, C - 5);

  // =========================================================================
  // 7. VERDIGRIS COPPER GABLE ROOF, FRONT CLOCKWORK DIAL MOUNT & BELL DOME SPIRE
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: false,
    cover: PAL.patinaRoof,
    wall: PAL.plaster,
    over: 6,
  });
  // Brass ridge cresting along roof spine
  g.box(A - 4, RIDGE_Y + 1, 77, B + 4, RIDGE_Y + 3, 79, PAL.brass, MAT_METAL);
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 4, C - 5, rx + 1, PLATE - 2, C - 1, PAL.oakDark);
    g.box(rx - 1, PLATE - 4, D + 1, rx + 1, PLATE - 2, D + 5, PAL.oakDark);
  }

  // Front (+Z) Gable Main Clock Bezel Recess (behind rotating `cogwheel_main_dial`) + Interlocking Static Pinions
  g.box(DIAL_VX - 13, DIAL_VY - 13, D - 1, DIAL_VX + 13, DIAL_VY + 13, D + 1, PAL.iron, MAT_METAL);
  g.box(DIAL_VX - 10, DIAL_VY - 10, D, DIAL_VX + 10, DIAL_VY + 10, D + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(DIAL_VX - 2, DIAL_VY - 2, D, DIAL_VX + 2, DIAL_VY + 2, D + 2, PAL.copper, MAT_METAL);
  // Flanking static interlocking copper & brass pinion gears on front gable
  addClockGearZ(g, DIAL_VX - 21, DIAL_VY - 7, D + 1, D + 3, 8, 8, PAL.copper, MAT_METAL);
  addClockGearZ(g, DIAL_VX + 21, DIAL_VY - 7, D + 1, D + 3, 8, 8, PAL.brass, MAT_METAL);
  // Vertical brass pendulum bob & track suspended below main dial
  g.box(DIAL_VX - 1, PLATE - 18, D + 1, DIAL_VX + 1, DIAL_VY - 12, D + 2, PAL.brass, MAT_METAL);
  g.box(DIAL_VX - 4, PLATE - 24, D + 1, DIAL_VX + 4, PLATE - 16, D + 3, PAL.copper, MAT_METAL);

  // Rooftop Glazed Observation Dome & Chiming Bronze Bell Spire (MID_X, z = 64..92)
  const DOME_X0 = MID_X - 14;
  const DOME_X1 = MID_X + 14;
  const DOME_Z0 = 64;
  const DOME_Z1 = 92;
  const DOME_Y0 = RIDGE_Y - 2;
  const DOME_Y1 = RIDGE_Y + 20;
  g.box(DOME_X0, DOME_Y0, DOME_Z0, DOME_X1, DOME_Y1, DOME_Z1, PAL.iron, MAT_METAL);
  g.clear(DOME_X0 + 3, DOME_Y0 + 2, DOME_Z0 + 3, DOME_X1 - 3, DOME_Y1 - 2, DOME_Z1 - 3);
  addHorologyWindowZ(g, MID_X - 8, MID_X + 8, DOME_Y0 + 4, DOME_Y1 - 3, DOME_Z1, 1, glassPanes);
  addHorologyWindowZ(g, MID_X - 8, MID_X + 8, DOME_Y0 + 4, DOME_Y1 - 3, DOME_Z0, -1, glassPanes);
  addHorologyWindowX(g, 70, 86, DOME_Y0 + 4, DOME_Y1 - 3, DOME_X0, -1, glassPanes);
  addHorologyWindowX(g, 70, 86, DOME_Y0 + 4, DOME_Y1 - 3, DOME_X1, 1, glassPanes);
  // Stepped verdigris dome cupola + open chiming bronze bell turret spire
  lockRoof(g, {
    x0: DOME_X0,
    x1: DOME_X1,
    z0: DOME_Z0,
    z1: DOME_Z1,
    plate: DOME_Y1,
    rise: 12,
    hip: true,
    cover: PAL.patinaDark,
    wall: PAL.copper,
    over: 3,
  });
  // Open 4-post belfry housing hanging bronze chiming bell (y = DOME_Y1+10..DOME_Y1+26)
  const BEL_Y0 = DOME_Y1 + 10;
  for (const [px, pz] of [[MID_X - 5, 73], [MID_X + 5, 73], [MID_X - 5, 83], [MID_X + 5, 83]]) {
    g.box(px, BEL_Y0, pz, px + 1, BEL_Y0 + 12, pz + 1, PAL.iron, MAT_METAL);
  }
  g.box(MID_X - 3, BEL_Y0 + 3, 75, MID_X + 3, BEL_Y0 + 9, 81, PAL.brass, MAT_METAL);
  g.box(MID_X - 6, BEL_Y0 + 12, 72, MID_X + 6, BEL_Y0 + 14, 84, PAL.copper, MAT_METAL);
  g.box(MID_X - 1, BEL_Y0 + 15, 77, MID_X + 1, BEL_Y0 + 25, 79, PAL.brass, MAT_METAL);

  // =========================================================================
  // 8. RECESSED GLAZED WINDOWS ON ALL 4 FACADES (glassPanes) & INTERIOR PROPS
  // =========================================================================
  // Front (+Z) 2F windows flanking pendulum track
  addHorologyWindowZ(g, A + 16, A + 32, FLOOR2 + 10, FLOOR2 + 30, D, 1, glassPanes);
  addHorologyWindowZ(g, B - 32, B - 16, FLOOR2 + 10, FLOOR2 + 30, D, 1, glassPanes);
  // Rear (-Z) 1F & 2F balanced windows
  addHorologyWindowZ(g, A + 16, A + 32, FLOOR1 + 14, FLOOR1 + 33, C, -1, glassPanes);
  addHorologyWindowZ(g, B - 32, B - 16, FLOOR1 + 14, FLOOR1 + 33, C, -1, glassPanes);
  addHorologyWindowZ(g, A + 16, A + 32, FLOOR2 + 10, FLOOR2 + 30, C, -1, glassPanes);
  addHorologyWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 30, C, -1, glassPanes);
  addHorologyWindowZ(g, B - 32, B - 16, FLOOR2 + 10, FLOOR2 + 30, C, -1, glassPanes);
  // West (-X) 2F windows flanking smelting chimney
  addHorologyWindowX(g, C + 10, C + 24, FLOOR2 + 10, FLOOR2 + 30, A, -1, glassPanes);
  addHorologyWindowX(g, D - 24, D - 10, FLOOR2 + 10, FLOOR2 + 30, A, -1, glassPanes);
  // East (+X) 1F & 2F windows flanking external drive-gear porch
  addHorologyWindowX(g, C + 10, C + 24, FLOOR1 + 14, FLOOR1 + 33, B, 1, glassPanes);
  addHorologyWindowX(g, D - 24, D - 10, FLOOR1 + 14, FLOOR1 + 33, B, 1, glassPanes);
  addHorologyWindowX(g, C + 10, C + 24, FLOOR2 + 10, FLOOR2 + 30, B, 1, glassPanes);
  addHorologyWindowX(g, D - 24, D - 10, FLOOR2 + 10, FLOOR2 + 30, B, 1, glassPanes);

  // 1F Interior Precision Horology Lathe Bench & Brass Gear Rack
  g.box(A + 20, FLOOR1, C + 18, A + 56, FLOOR1 + 13, C + 34, PAL.oak);
  g.box(A + 19, FLOOR1 + 14, C + 17, A + 57, FLOOR1 + 15, C + 35, PAL.plank);
  g.box(A + 26, FLOOR1 + 16, C + 22, A + 48, FLOOR1 + 21, C + 30, PAL.brass, MAT_METAL);
  // 2F Interior Astrolabe Calibration Table
  g.box(MID_X - 16, FLOOR2 + 1, 68, MID_X + 16, FLOOR2 + 14, 90, PAL.oak);
  g.box(MID_X - 8, FLOOR2 + 15, 74, MID_X + 8, FLOOR2 + 24, 84, PAL.brass, MAT_METAL);

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildGnomeHorologyVoxels();
  const dialGrid = buildCogwheelMainDialGrid();
  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(dialGrid, 'cogwheel_main_dial');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: KINETIC_PARTS,
  });

  // Shift main building buffers directly by ORIGIN_Y so bufMinY === bounds.min.y === -0.875m
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  // Build & attach the separable rotating `cogwheel_main_dial` child node centered at DIAL_PIVOT_WORLD
  const dialHandle = buildCraftAssetHandle('cogwheel_main_dial', dialGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = DIAL_PIVOT_WORLD;
  const dialGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: 'cogwheel_main_dial',
    position: new Vector3(px, py, pz),
    quaternion: new Quaternion(),
    buffers: dialHandle.object3D.buffers,
    bounds: dialHandle.bounds,
    children: dialHandle.object3D.children,
    userData: {
      kineticNode: 'cogwheel_main_dial',
      pivot: DIAL_PIVOT_WORLD,
    },
    updateMatrix() {},
  };
  h.object3D.children.push(dialGroup);
  if (typeof h.object3D.getObjectByName !== 'function') {
    h.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }
  const baseDispose = h.dispose.bind(h);
  h.dispose = () => {
    dialHandle.dispose();
    baseDispose();
  };

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.6563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1091,"y":0,"z":0.1641},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1091,"y":0,"z":-0.5859},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1091,"y":0,"z":0.1641},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1091,"y":0,"z":-0.0031},"yaw":3.1416},"contactLocal":{"position":{"x":1.1091,"y":0,"z":-0.7031},"yaw":3.1416},"exitLocal":{"position":{"x":1.1091,"y":0,"z":-0.0031},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.7563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1091,0,-0.5859],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1091,0,-0.7031],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3626,13.675,8.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2477,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9266,"z":0,"hx":2.0872,"hz":2.9688,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1272,"z":0,"hx":1.8866,"hz":2.9688,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.883,0,0],[1.1839,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9266,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1272,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2477,"z":0,"hx":1.7661,"hz":2.9688,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":2.2078,"hz":2.9688,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3647,0,0],[0.7022,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2477,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8061,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
