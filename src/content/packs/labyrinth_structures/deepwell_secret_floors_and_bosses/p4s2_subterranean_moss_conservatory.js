/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_subterranean_moss_conservatory.js
 * Wave U1F17 (Slot 4) Variant B In-Place Mastercraft Upgrade (0.0625m):
 * `c9_dws_enc_subterranean_moss_conservatory` (地下苔藓温龛 / Subterranean Warm-Moss Herbal Conservatory).
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_enc_subterranean_moss_conservatory';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_enc_subterranean_moss_conservatory',
    name: '地下苔藓温龛',
    nameEn: 'Subterranean Warm-Moss Herbal Conservatory',
    lore: '引温润矿泉灌溉的拱顶育苗石庐，石槽内栽培着可止血疗伤的银叶地衣与荧光甜根，供过路探险者采摘。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_moss_conservatory',
    tags: Object.freeze(['labyrinth_structures', 'c9_lost_enclave', 'moss_conservatory', 'herbal_sanctuary']),
});

const VS = 0.0625;
const GRID_W = 198;
const GRID_H = 138;
const GRID_D = 166;

// Exact occupied footprint envelope at 0.0625m (S = 1.6):
// X = 16..181 (166 voxels = 10.375m), Z = 16..149 (134 voxels = 8.375m), Y = 0..137 (138 voxels = 8.625m)
const ENV_X0 = 16;
const ENV_X1 = 181;
const ENV_Z0 = 16;
const ENV_Z1 = 149;
const BODY_X0 = 26;
const BODY_X1 = 171;
const BODY_Z0 = 26;
const BODY_Z1 = 134;
const GRADE = 0;
const FLOOR1 = 8;
const PLATE = 74;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 99.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 83.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const FAN_NODE = 'conservatory_vent_fan';
const SPRINKLER_NODE = 'conservatory_sprinkler_arm';
const SIGN_NODE = 'conservatory_herb_sign';

const PALETTE = Object.freeze({
    stoneDark: 0x424b45,
    stoneMid: 0x5b675d,
    stoneLight: 0x7b887a,
    stoneCap: 0x9aa694,
    mossDark: 0x2e5835,
    mossMid: 0x457d42,
    mossBright: 0x6ba653,
    silverLichen: 0xa4c4b2,
    loamSoil: 0x3d3024,
    ironDark: 0x252c2f,
    ironMid: 0x3b454a,
    bronzePatina: 0x497465,
    bronzeTrim: 0xb5914c,
    timberDark: 0x4a3424,
    timberBench: 0x6b4c35,
    terracotta: 0xa85b3b,
    linenShade: 0xd9d4c1,
    bannerSage: 0x3d6e54,
    lampWarm: 0xffc864,
    sporeGlow: 0x6dffb8,
});

function makeSocket(id, label, approach, contact, exit, part = null) {
    const base = {
        id,
        label,
        approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
    };
    if (part) base.part = part;
    return Object.freeze(base);
}

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
    id: entryId,
    shortName: 'subterranean_moss_conservatory',
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: Object.freeze([BODY_X0, BODY_X1, BODY_Z0, BODY_Z1]),
    minY: 0,
});

export const facadePlan = Object.freeze({
    a: BODY_X0,
    b: BODY_X1,
    c: BODY_Z0,
    d: BODY_Z1,
    grade: GRADE,
    plate: PLATE,
    voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([Number(((PLATE - FLOOR1) * VS).toFixed(4))]),
    door: Object.freeze({
        x: wx(98.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((32 * VS).toFixed(4)),
        heightMeters: Number((45 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'warm_moss_conservatory_hall',
            name: '地下矿泉苔藓育苗主厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(32),
                maxX: wx(165),
                minZ: wz(32),
                maxZ: wz(125),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_moss_conservatory',
    storageProfile: Object.freeze({
        kind: 'herbalist_seed_chest',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_conservatory_door', '南侧铸铁拱门温室入口', [wx(98.5), wy(FLOOR1), wz(144)], [wx(98.5), wy(FLOOR1), wz(134)], [wx(98.5), wy(FLOOR1), wz(115)]),
        makeSocket('sock_vent_fan', '穹顶青铜换气扇', [wx(98.5), wy(FLOOR1), wz(106)], [wx(98.5), wy(114), wz(83)], [wx(98.5), wy(FLOOR1), wz(112)], FAN_NODE),
        makeSocket('sock_sprinkler_arm', '矿泉喷泉双臂旋转雾化器', [wx(98.5), wy(FLOOR1), wz(102)], [wx(98.5), wy(30), wz(84)], [wx(98.5), wy(FLOOR1), wz(109)], SPRINKLER_NODE),
        makeSocket('sock_herb_sign', '门廊悬垂银叶草药铭牌', [wx(70), wy(FLOOR1), wz(144)], [wx(70), wy(40), wz(139)], [wx(70), wy(FLOOR1), wz(147)], SIGN_NODE),
        makeSocket('sock_potting_bench', '北侧草药育苗分株台', [wx(80), wy(FLOOR1), wz(51)], [wx(80), wy(19), wz(40)], [wx(80), wy(FLOOR1), wz(58)]),
        makeSocket('sock_garden_bench', '北侧温润石庐歇脚木凳', [wx(102), wy(FLOOR1), wz(51)], [wx(102), wy(14), wz(42)], [wx(102), wy(FLOOR1), wz(56)]),
        makeSocket('sock_herb_chest', '东北草药种子储藏箱', [wx(125), wy(FLOOR1), wz(51)], [wx(125), wy(18), wz(40)], [wx(125), wy(FLOOR1), wz(56)]),
        makeSocket('sock_mineral_fountain', '中央温润矿泉喷泉石池', [wx(98.5), wy(FLOOR1), wz(101)], [wx(98.5), wy(16), wz(96)], [wx(98.5), wy(FLOOR1), wz(107)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: FAN_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.95,
        pivot: Object.freeze([wx(98.5), wy(115), wz(83)]),
    }),
    Object.freeze({
        node: SPRINKLER_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.65,
        pivot: Object.freeze([wx(98.5), wy(34), wz(84)]),
    }),
    Object.freeze({
        node: SIGN_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.16,
        speed: 1.2,
        pivot: Object.freeze([wx(70), wy(53), wz(139)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_conservatory_main',
            kind: 'door',
            socket: 'sock_conservatory_door',
            at: Object.freeze([wx(98.5), wy(29), wz(134)]),
        }),
        Object.freeze({
            id: 'control_vent_fan',
            kind: 'control',
            socket: 'sock_vent_fan',
            node: FAN_NODE,
            at: Object.freeze([wx(98.5), wy(115), wz(83)]),
        }),
        Object.freeze({
            id: 'control_sprinkler_arm',
            kind: 'control',
            socket: 'sock_sprinkler_arm',
            node: SPRINKLER_NODE,
            at: Object.freeze([wx(98.5), wy(34), wz(84)]),
        }),
        Object.freeze({
            id: 'control_herb_sign',
            kind: 'control',
            socket: 'sock_herb_sign',
            node: SIGN_NODE,
            at: Object.freeze([wx(70), wy(40), wz(139)]),
        }),
        Object.freeze({
            id: 'station_herbal_potting_bench',
            kind: 'station',
            domain: 'herbalism',
            socket: 'sock_potting_bench',
            at: Object.freeze([wx(80), wy(19), wz(40)]),
        }),
        Object.freeze({
            id: 'seat_moss_garden_bench',
            kind: 'seat',
            socket: 'sock_garden_bench',
            at: Object.freeze([wx(102), wy(14), wz(42)]),
        }),
        Object.freeze({
            id: 'storage_herb_seed_chest',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['herb', 'seed', 'moss', 'potion']),
            socket: 'sock_herb_chest',
            at: Object.freeze([wx(125), wy(18), wz(40)]),
        }),
        Object.freeze({
            id: 'water_mineral_fountain',
            kind: 'water',
            socket: 'sock_mineral_fountain',
            at: Object.freeze([wx(98.5), wy(16), wz(93)]),
        }),
    ]),
});

// 16 greenhouse glass panes across all 4 glazed facades + upper lantern cupola
export const glassPanes = Object.freeze([
    // South (+Z) glazed bays flanking portal (strictly outside portal x = 83..114)
    Object.freeze({ position: Object.freeze([wx(44), wy(48), wz(133)]), size: Object.freeze([1.4, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(70), wy(48), wz(133)]), size: Object.freeze([1.2, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(127), wy(48), wz(133)]), size: Object.freeze([1.2, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(153), wy(48), wz(133)]), size: Object.freeze([1.4, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    // North (-Z) glazed conservatory bays
    Object.freeze({ position: Object.freeze([wx(47), wy(48), wz(27)]), size: Object.freeze([1.6, 2.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(82), wy(48), wz(27)]), size: Object.freeze([1.6, 2.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(114), wy(48), wz(27)]), size: Object.freeze([1.6, 2.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(150), wy(48), wz(27)]), size: Object.freeze([1.6, 2.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    // West (-X) & East (+X) greenhouse glass walls
    Object.freeze({ position: Object.freeze([wx(27), wy(48), wz(58)]), size: Object.freeze([2.2, 2.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(27), wy(48), wz(106)]), size: Object.freeze([2.2, 2.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(170), wy(48), wz(58)]), size: Object.freeze([2.2, 2.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(170), wy(48), wz(106)]), size: Object.freeze([2.2, 2.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    // Upper lantern cupola clerestory glass panels
    Object.freeze({ position: Object.freeze([wx(98.5), wy(115), wz(104)]), size: Object.freeze([1.8, 0.85]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8f5dc, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(98.5), wy(115), wz(62)]), size: Object.freeze([1.8, 0.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xd8f5dc, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(75), wy(115), wz(83)]), size: Object.freeze([1.6, 0.85]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xd8f5dc, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(122), wy(115), wz(83)]), size: Object.freeze([1.6, 0.85]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xd8f5dc, opacity: 0.44 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(77), wy(58), wz(137)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerSage, pin: 'top', amplitude: 0.07, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([wx(120), wy(58), wz(137)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerSage, pin: 'top', amplitude: 0.07, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([wx(66), wy(56), wz(23.7)]), size: Object.freeze([1.0, 1.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.linenShade, pin: 'top', amplitude: 0.06, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([wx(131), wy(56), wz(23.7)]), size: Object.freeze([1.0, 1.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.linenShade, pin: 'top', amplitude: 0.06, phase: 3.1 }),
]);



function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function mossStoneTone(x, y, z, allowMoss = true) {
    const course = Math.floor(y / 5);
    const bx = Math.floor((x + (course & 1) * 5) / 10);
    const bz = Math.floor((z + (course & 1) * 5) / 10);
    const h = hash3(bx, course, bz);
    if (allowMoss && y <= 26 && h < 44) return h < 19 ? PALETTE.mossDark : PALETTE.mossMid;
    if (h < 95) return PALETTE.stoneDark;
    if (h < 200) return PALETTE.stoneMid;
    return PALETTE.stoneLight;
}

const _PAINTER_CACHE = new Map();
const _PAINT_KIND = { stone: 'ashlar', wood: 'timber', slate: 'tile', foliage: 'thatch' };
function samplePaint(surface, hex, x, y, z, quant = 2) {
    if (surface === 'emissive_glow' || surface === 'emissive_rune') return hex;
    const kind = _PAINT_KIND[surface] || surface;
    const key = `${kind}:${hex}`;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(kind, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    if (quant > 1) {
        return fn(
            Math.floor(x / quant) * quant,
            Math.floor(y / quant) * quant,
            Math.floor(z / quant) * quant
        );
    }
    return fn(x, y, z);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = surface, quant = 2) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    const ax = Math.max(0, Math.min(g.dimX - 1, Math.min(x0, x1)));
    const bx = Math.max(0, Math.min(g.dimX - 1, Math.max(x0, x1)));
    const ay = Math.max(0, Math.min(g.dimY - 1, Math.min(y0, y1)));
    const by = Math.max(0, Math.min(g.dimY - 1, Math.max(y0, y1)));
    const az = Math.max(0, Math.min(g.dimZ - 1, Math.min(z0, z1)));
    const bz = Math.max(0, Math.min(g.dimZ - 1, Math.max(z0, z1)));
    for (let x = ax; x <= bx; x++) {
        for (let y = ay; y <= by; y++) {
            for (let z = az; z <= bz; z++) {
                g.set(x, y, z, samplePaint(surface, fn ? fn(x, y, z) : colorOrFn, x, y, z, quant), matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const ax = Math.max(0, Math.min(g.dimX - 1, Math.min(x0, x1)));
    const bx = Math.max(0, Math.min(g.dimX - 1, Math.max(x0, x1)));
    const ay = Math.max(0, Math.min(g.dimY - 1, Math.min(y0, y1)));
    const by = Math.max(0, Math.min(g.dimY - 1, Math.max(y0, y1)));
    const az = Math.max(0, Math.min(g.dimZ - 1, Math.min(z0, z1)));
    const bz = Math.max(0, Math.min(g.dimZ - 1, Math.max(z0, z1)));
    for (let x = ax; x <= bx; x++) {
        for (let y = ay; y <= by; y++) {
            for (let z = az; z <= bz; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

function buildVentFanGrid() {
    const sx = 22;
    const sy = 10;
    const sz = 22;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 9, 0, 9, 12, 9, 12, 'metal', PALETTE.ironDark, 'metal', 1);
    paintBox(sub, 0, 3, 9, 21, 5, 12, 'metal', PALETTE.bronzeTrim, 'metal', 1);
    paintBox(sub, 9, 3, 0, 12, 5, 21, 'metal', PALETTE.bronzeTrim, 'metal', 1);
    paintBox(sub, 1, 4, 8, 20, 4, 13, 'metal', PALETTE.bronzePatina, 'metal', 1);
    paintBox(sub, 8, 4, 1, 13, 4, 20, 'metal', PALETTE.bronzePatina, 'metal', 1);
    paintBox(sub, 8, 2, 8, 13, 7, 13, 'metal', PALETTE.bronzePatina, 'metal', 1);
    return sub;
}

function buildSprinklerArmGrid() {
    const sx = 22;
    const sy = 8;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 9, 0, 1, 12, 7, 4, 'metal', PALETTE.bronzePatina, 'metal', 1);
    paintBox(sub, 0, 3, 2, 21, 5, 3, 'metal', PALETTE.bronzeTrim, 'metal', 1);
    paintBox(sub, 0, 2, 1, 2, 5, 4, 'metal', PALETTE.ironMid, 'metal', 1);
    paintBox(sub, 19, 2, 1, 21, 5, 4, 'metal', PALETTE.ironMid, 'metal', 1);
    return sub;
}

function buildHerbSignGrid() {
    const sx = 16;
    const sy = 16;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 3, 13, 2, 5, 15, 3, 'metal', PALETTE.ironDark, 'metal', 1);
    paintBox(sub, 10, 13, 2, 12, 15, 3, 'metal', PALETTE.ironDark, 'metal', 1);
    paintBox(sub, 2, 1, 2, 13, 12, 3, 'wood', PALETTE.timberDark, 'wood', 1);
    paintBox(sub, 0, 0, 1, 1, 12, 4, 'metal', PALETTE.bronzePatina, 'metal', 1);
    paintBox(sub, 14, 0, 1, 15, 12, 4, 'metal', PALETTE.bronzePatina, 'metal', 1);
    paintBox(sub, 1, 0, 1, 14, 1, 4, 'metal', PALETTE.bronzeTrim, 'metal', 1);
    paintBox(sub, 1, 11, 1, 14, 12, 4, 'metal', PALETTE.bronzeTrim, 'metal', 1);
    paintBox(sub, 7, 2, 1, 8, 10, 4, 'metal', PALETTE.bronzeTrim, 'metal', 1);
    paintBox(sub, 5, 5, 0, 10, 8, 5, 'foliage', PALETTE.silverLichen, 'foliage', 1);
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.5,
        metalness: 0.58,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        buf.materialKey = nodeName;
        buf.name = nodeName;
    }
    const [px, py, pz] = worldPos;
    const childGroup = {
        isObject3D: true,
        isGroup: true,
        isBone: true,
        type: 'Group',
        name: nodeName,
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([...pivotLocal]),
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(0, 0, 0, 1),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
        userData: Object.freeze({
            kineticNode: nodeName,
            localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
        }),
    };
    if (!Array.isArray(handle.object3D.children)) {
        handle.object3D.children = [];
    }
    handle.object3D.children.push(childGroup);
    handle.object3D.getObjectByName = (name) => {
        if (name === handle.object3D.name) return handle.object3D;
        return handle.object3D.children.find((c) => c && c.name === name) || null;
    };
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
    const stonePaintMid = paint('ashlar', PALETTE.stoneMid);
    const stonePaintCap = paint('ashlar', PALETTE.stoneCap);
    const stonePaintDark = paint('ashlar', PALETTE.stoneDark);
    const metalPaintPatina = paint('metal', PALETTE.bronzePatina);
    const metalPaintIron = paint('metal', PALETTE.ironDark);

    // 1. Grounded mossy ashlar plinth (y = 0..7, X = 16..181, Z = 19..141)
    paintBox(g, ENV_X0, 0, 19, ENV_X1, 7, 141, 'stone', (x, y, z) =>
        y === 7 && (x <= ENV_X0 + 1 || x >= ENV_X1 - 1 || z <= 20 || z >= 140)
            ? PALETTE.stoneCap
            : mossStoneTone(x, y, z, true),
        'stone',
        2,
    );
    // South entry stairs (z = 141..149) & North garden terrace apron (z = 16..19)
    paintBox(g, 77, 0, 141, 120, 5, 145, 'stone', (x, y, z) => mossStoneTone(x, y, z, true), 'stone', 2);
    paintBox(g, 77, 0, 146, 120, 2, ENV_Z1, 'stone', (x, y, z) => mossStoneTone(x, y, z, true), 'stone', 2);
    paintBox(g, 77, 0, ENV_Z0, 120, 5, 19, 'stone', (x, y, z) => mossStoneTone(x, y, z, true), 'stone', 2);
    // Subtle carved plinth weep/drain arches along the outer stone apron
    for (const ax of [36, 62, 135, 161]) {
        clearBox(g, ax - 3, 1, 139, ax + 3, 4, 141);
        clearBox(g, ax - 3, 1, 19, ax + 3, 4, 21);
    }

    // Interior flagstone paving (y = 7)
    paintBox(g, 29, 7, 29, 168, 7, 131, 'stone', (x, y, z) =>
        ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0 ? PALETTE.stoneDark : PALETTE.stoneMid,
        'stone',
        2,
    );

    // 2. Dwarf Ashlar Perimeter Wall (y = 8..26)
    paintBox(g, BODY_X0, FLOOR1, BODY_Z0, BODY_X1, 26, BODY_Z1, 'stone', (x, y, z) =>
        y >= 25 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true),
        'stone',
        2,
    );
    // Hollow conservatory interior down to y = FLOOR1
    clearBox(g, 32, FLOOR1, 32, 165, 26, 128);

    // 3. ArchitecturalRelief wallFrames, steppedPiers & archRings on all 4 facades
    const fFront = wallFrame(g, 'front', BODY_Z1);
    const fRear = wallFrame(g, 'rear', BODY_Z0);
    const fLeft = wallFrame(g, 'left', BODY_X0);
    const fRight = wallFrame(g, 'right', BODY_X1);

    // Molded stone dado plinth band & sill cap along all 4 dwarf walls
    for (const [stamp, u0, u1] of [
        [fFront, BODY_X0, BODY_X1],
        [fRear, BODY_X0, BODY_X1],
        [fLeft, BODY_Z0, BODY_Z1],
        [fRight, BODY_Z0, BODY_Z1],
    ]) {
        stamp(u0, FLOOR1, 1, u1, FLOOR1 + 2, 2, stonePaintDark, 'stone');
        stamp(u0, 24, 1, u1, 26, 3, stonePaintCap, 'stone');
        stamp(u0, 69, 1, u1, 71, 2, metalPaintIron, 'metal');
    }

    // Corner stepped stone piers (solid to plate y = 73) via steppedPier
    for (const px of [BODY_X0 + 2, BODY_X1 - 2]) {
        steppedPier(fFront, { center: px, base: FLOOR1, spring: PLATE - 1, half: 3, stone: stonePaintMid, trim: stonePaintCap });
        steppedPier(fRear, { center: px, base: FLOOR1, spring: PLATE - 1, half: 3, stone: stonePaintMid, trim: stonePaintCap });
    }
    for (const pz of [BODY_Z0 + 2, BODY_Z1 - 2]) {
        steppedPier(fLeft, { center: pz, base: FLOOR1, spring: PLATE - 1, half: 3, stone: stonePaintMid, trim: stonePaintCap });
        steppedPier(fRight, { center: pz, base: FLOOR1, spring: PLATE - 1, half: 3, stone: stonePaintMid, trim: stonePaintCap });
    }
    // Intermediate stepped pilasters along dwarf walls & glazed arcade mullions
    for (const mx of [56, 80, 117, 141]) {
        steppedPier(fFront, { center: mx, base: FLOOR1, spring: 26, half: 2, stone: stonePaintMid, trim: stonePaintCap });
        paintBox(g, mx - 1, 27, 131, mx + 1, 72, 134, 'metal', PALETTE.ironDark, 'metal', 2);
        paintBox(g, mx, 27, 134, mx, 71, 135, 'metal', PALETTE.bronzePatina, 'metal', 2);
    }
    for (const mx of [64, 98, 131]) {
        steppedPier(fRear, { center: mx, base: FLOOR1, spring: 26, half: 2, stone: stonePaintMid, trim: stonePaintCap });
        paintBox(g, mx - 1, 27, 26, mx + 1, 72, 29, 'metal', PALETTE.ironDark, 'metal', 2);
        paintBox(g, mx, 27, 25, mx, 71, 26, 'metal', PALETTE.bronzePatina, 'metal', 2);
    }
    for (const mz of [80, 81]) {
        paintBox(g, 26, 27, mz, 29, 72, mz, 'metal', PALETTE.ironDark, 'metal', 2);
        paintBox(g, 168, 27, mz, 171, 72, mz, 'metal', PALETTE.ironDark, 'metal', 2);
    }
    steppedPier(fLeft, { center: 80, base: FLOOR1, spring: 26, half: 2, stone: stonePaintMid, trim: stonePaintCap });
    steppedPier(fRight, { center: 80, base: FLOOR1, spring: 26, half: 2, stone: stonePaintMid, trim: stonePaintCap });

    // Horizontal iron & patina-bronze transom bars at y = 69..73 around entire perimeter
    paintBox(g, 26, 69, 131, 171, 73, 134, 'metal', PALETTE.ironMid, 'metal', 2);
    paintBox(g, 26, 69, 26, 171, 73, 29, 'metal', PALETTE.ironMid, 'metal', 2);
    paintBox(g, 26, 69, 26, 29, 73, 134, 'metal', PALETTE.ironMid, 'metal', 2);
    paintBox(g, 168, 69, 26, 171, 73, 134, 'metal', PALETTE.ironMid, 'metal', 2);

    // Glazed arcade decorative archRings crowning side & rear greenhouse bays
    for (const cx of [45, 152]) {
        archRing(fFront, { center: cx, spring: 57, radius: 9, thickness: 2, depth: 3, stone: metalPaintPatina, joint: metalPaintIron, key: PALETTE.bronzeTrim });
    }
    for (const cx of [47, 81, 114, 150]) {
        archRing(fRear, { center: cx, spring: 57, radius: 10, thickness: 2, depth: 3, stone: metalPaintPatina, joint: metalPaintIron, key: PALETTE.bronzeTrim });
    }
    for (const cz of [54, 106]) {
        archRing(fLeft, { center: cz, spring: 56, radius: 11, thickness: 2, depth: 3, stone: metalPaintPatina, joint: metalPaintIron, key: PALETTE.bronzeTrim });
        archRing(fRight, { center: cz, spring: 56, radius: 11, thickness: 2, depth: 3, stone: metalPaintPatina, joint: metalPaintIron, key: PALETTE.bronzeTrim });
    }

    // 4. Unobstructed South Main Portal (+Z, x = 83..114, y = 8..53, z = 128..140)
    clearBox(g, 83, FLOOR1, 128, 114, 53, 140);
    paintBox(g, 78, FLOOR1, 134, 82, 56, 138, 'stone', PALETTE.stoneCap, 'stone', 2);
    paintBox(g, 115, FLOOR1, 134, 119, 56, 138, 'stone', PALETTE.stoneCap, 'stone', 2);
    // Grand carved stone & patina-bronze portal archRing
    archRing(fFront, {
        center: 98,
        spring: 40,
        radius: 15,
        thickness: 4,
        depth: 5,
        stone: stonePaintCap,
        joint: stonePaintDark,
        key: PALETTE.bronzePatina,
    });
    paintBox(g, 78, 54, 134, 119, 59, 138, 'metal', PALETTE.bronzePatina, 'metal', 2);
    paintBox(g, 94, 56, 136, 102, 59, 139, 'emissive_rune', PALETTE.sporeGlow, 'emissive_rune', 1);
    // Re-assert completely clear walkable portal opening
    clearBox(g, 83, FLOOR1, 128, 114, 53, 140);

    // Hanging herb-sign wrought-iron bracket (SW of portal, x = 68..78, y = 51..56, z = 134..142)
    paintBox(g, 68, 54, 134, 78, 56, 137, 'metal', PALETTE.ironDark, 'metal', 2);
    paintBox(g, 68, 54, 137, 72, 56, 142, 'metal', PALETTE.ironDark, 'metal', 2);
    paintBox(g, 68, 51, 134, 72, 53, 137, 'metal', PALETTE.bronzeTrim, 'metal', 2);

    // 5. Stepped Ribbed Conservatory Vault & Glazed Cupola Lantern (y = 74..137)
    paintBox(g, 22, PLATE, 22, 175, PLATE + 2, 138, 'metal', PALETTE.bronzePatina, 'metal', 2);
    for (let step = 0; step <= 29; step++) {
        const y = PLATE + 3 + step;
        const ix = Math.floor(step * 1.1);
        const iz = Math.floor(step * 0.9);
        const x0 = 26 + ix;
        const x1 = 171 - ix;
        const z0 = 26 + iz;
        const z1 = 134 - iz;
        if (x0 >= x1 || z0 >= z1) break;
        paintBox(g, x0, y, z0, x1, y, z0 + 2, 'metal', PALETTE.ironDark, 'metal', 4);
        paintBox(g, x0, y, z1 - 2, x1, y, z1, 'metal', PALETTE.ironDark, 'metal', 4);
        paintBox(g, x0, y, z0, x0 + 2, y, z1, 'metal', PALETTE.ironDark, 'metal', 4);
        paintBox(g, x1 - 2, y, z0, x1, y, z1, 'metal', PALETTE.ironDark, 'metal', 4);
        // Patina-bronze cross ribs tying the dome together
        paintBox(g, 97, y, z0, 100, y, z1, 'metal', PALETTE.bronzePatina, 'metal', 4);
        paintBox(g, x0, y, 81, x1, y, 84, 'metal', PALETTE.bronzePatina, 'metal', 4);
    }

    // Central Octagonal-Shouldered Botanical Lantern Cupola (x = 74..123, z = 61..105, y = 106..137)
    paintBox(g, 74, 106, 61, 123, 108, 105, 'metal', PALETTE.bronzePatina, 'metal', 2);
    for (const [cx0, cz0] of [[74, 61], [119, 61], [74, 101], [119, 101]]) {
        paintBox(g, cx0, 109, cz0, cx0 + 4, 122, cz0 + 4, 'metal', PALETTE.ironDark, 'metal', 2);
    }
    // Lantern roof cap & bronze botanical finial (y = 123..137)
    for (let s = 0; s <= 10; s++) {
        const y = 123 + s;
        const x0 = 72 + s * 2;
        const x1 = 125 - s * 2;
        const z0 = 59 + s * 2;
        const z1 = 107 - s * 2;
        if (x0 > x1 || z0 > z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, 'metal', (s & 1) === 0 ? PALETTE.bronzePatina : PALETTE.ironMid, 'metal', 2);
    }
    paintBox(g, 97, 134, 81, 100, 137, 84, 'metal', PALETTE.bronzeTrim, 'metal', 1);

    // 6. Central Dry-Masonry Mineral Spring Fountain Basin (x = 80..117, z = 70..98, zero baked water)
    paintBox(g, 80, FLOOR1, 70, 117, 9, 98, 'stone', (x, y, z) => mossStoneTone(x, y, z, true), 'stone', 2);
    paintBox(g, 80, 10, 70, 82, 16, 98, 'stone', (x, y, z) => y >= 15 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone', 2);
    paintBox(g, 115, 10, 70, 117, 16, 98, 'stone', (x, y, z) => y >= 15 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone', 2);
    paintBox(g, 80, 10, 70, 117, 16, 72, 'stone', (x, y, z) => y >= 15 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone', 2);
    paintBox(g, 80, 10, 96, 117, 16, 98, 'stone', (x, y, z) => y >= 15 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone', 2);
    // Central lotus fountain pedestal + glowing thermal rune core + bronze spouts
    paintBox(g, 94, 10, 80, 103, 23, 88, 'stone', PALETTE.stoneMid, 'stone', 2);
    paintBox(g, 96, 24, 82, 101, 28, 86, 'emissive_rune', PALETTE.sporeGlow, 'emissive_rune', 1);
    paintBox(g, 94, 29, 80, 103, 31, 88, 'metal', PALETTE.bronzePatina, 'metal', 2);
    paintBox(g, 92, 29, 83, 105, 31, 85, 'metal', PALETTE.bronzeTrim, 'metal', 2);

    // 7. West & East Raised Moss & Silver-Leaf Lichen Planter Beds (x = 35..56 & 141..162, z = 38..118)
    for (const [px0, px1] of [[35, 56], [141, 162]]) {
        paintBox(g, px0, FLOOR1, 38, px1, 16, 118, 'stone', (x, y, z) => y >= 15 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone', 2);
        paintBox(g, px0 + 3, 16, 41, px1 - 3, 18, 115, 'wood', PALETTE.loamSoil, 'wood', 2);
        // Lush moss & silver-leaf lichen mounds
        for (let z = 44; z <= 112; z += 11) {
            paintBox(g, px0 + 4, 19, z, px1 - 4, 21, z + 6, 'foliage', (x, y, z2) =>
                ((x + z2) % 3 === 0) ? PALETTE.silverLichen : PALETTE.mossBright,
                'foliage',
                2,
            );
        }
        // Bioluminescent sweetroot glowing clusters (anchored to loam)
        paintBox(g, px0 + 8, 19, 57, px0 + 12, 23, 61, 'emissive_rune', PALETTE.sporeGlow, 'emissive_rune', 1);
        paintBox(g, px0 + 8, 19, 96, px0 + 12, 23, 100, 'emissive_rune', PALETTE.sporeGlow, 'emissive_rune', 1);
        // Sculpted terracotta seedling pots along planter edge
        paintBox(g, px0 + 5, 19, 76, px0 + 9, 23, 80, 'stone', PALETTE.terracotta, 'stone', 2);
        paintBox(g, px0 + 12, 19, 76, px0 + 16, 23, 80, 'stone', PALETTE.terracotta, 'stone', 2);
    }

    // 8. North Herbalist's Potting Workbench, Timber Rest Bench & 16-Slot Seed Chest
    paintBox(g, 69, FLOOR1, 35, 90, 19, 45, 'wood', PALETTE.timberBench, 'wood', 2);
    paintBox(g, 72, 20, 38, 76, 24, 42, 'stone', PALETTE.terracotta, 'stone', 2);
    paintBox(g, 82, 20, 38, 86, 24, 42, 'emissive_glow', PALETTE.lampWarm, 'emissive_glow', 1);
    paintBox(g, 96, FLOOR1, 37, 109, 14, 45, 'wood', PALETTE.timberDark, 'wood', 2);
    paintBox(g, 118, FLOOR1, 35, 133, 19, 46, 'wood', PALETTE.timberDark, 'wood', 2);
    paintBox(g, 118, 19, 35, 133, 21, 46, 'metal', PALETTE.bronzePatina, 'metal', 2);
    paintBox(g, 123, 16, 45, 128, 18, 47, 'metal', PALETTE.bronzeTrim, 'metal', 2);

    // 9. Four Exterior Botanical Wall Lanterns (anchored to stone piers)
    const lanterns = [
        [75, 42, 138, 134, 140],
        [118, 42, 138, 134, 140],
        [62, 42, 21, 21, 26],
        [130, 42, 21, 21, 26],
    ];
    for (const [lx, ly, lz, bz0, bz1] of lanterns) {
        paintBox(g, lx, ly - 3, bz0, lx + 4, ly - 1, bz1, 'metal', PALETTE.ironDark, 'metal', 2);
        paintBox(g, lx, ly, lz, lx + 4, ly + 4, lz + 4, 'emissive_glow', PALETTE.lampWarm, 'emissive_glow', 1);
        paintBox(g, lx, ly + 5, lz, lx + 4, ly + 6, lz + 4, 'metal', PALETTE.bronzeTrim, 'metal', 2);
    }

    // 10. Banner & Linen Shade Mounting Crossbars (anchored to south & north facades)
    for (const bx of [77, 120]) {
        paintBox(g, bx - 6, 70, 134, bx + 6, 72, 138, 'metal', PALETTE.bronzeTrim, 'metal', 2);
    }
    for (const bx of [66, 131]) {
        paintBox(g, bx - 8, 69, 22, bx + 8, 71, 26, 'metal', PALETTE.bronzeTrim, 'metal', 2);
    }

    return g;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "mineral_spring_fountain_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 1375,
    spillRimY: 1.1,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "mineral_spring_fountain_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.1,
          z: 0.0938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.54,
      }),
      Object.freeze({
        id: "mineral_spring_fountain_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 1.25,
          z: -0.4313,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "mineral_spring_fountain_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 1.35,
      z: 0.0938,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const fanGrid = buildVentFanGrid();
    const sprinklerGrid = buildSprinklerArmGrid();
    const signGrid = buildHerbSignGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(fanGrid, FAN_NODE);
    effectiveCtx?.inspectGrid?.(sprinklerGrid, SPRINKLER_NODE);
    effectiveCtx?.inspectGrid?.(signGrid, SIGN_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.28,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        clothParts,
        kineticParts,
    });

    attachKineticChild(handle, FAN_NODE, fanGrid, [wx(98.5), wy(110), wz(83)], [wx(98.5), wy(115), wz(83)], lodLevel);
    attachKineticChild(handle, SPRINKLER_NODE, sprinklerGrid, [wx(98.5), wy(30), wz(84)], [wx(98.5), wy(34), wz(84)], lodLevel);
    attachKineticChild(handle, SIGN_NODE, signGrid, [wx(70), wy(37), wz(139)], [wx(70), wy(53), wz(139)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,8.625,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.15,"hz":3.35,"floorY":0,"ceiling":7.3312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
