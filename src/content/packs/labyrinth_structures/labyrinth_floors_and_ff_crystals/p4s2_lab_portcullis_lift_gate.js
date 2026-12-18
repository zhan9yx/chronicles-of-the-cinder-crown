/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_portcullis_lift_gate.js
 * Unified Variant B (VS = 0.0625m) Building Upgrade:
 * `c6_lab_portcullis_lift_gate` (铁栅升降闸 / Counterweight Iron Portcullis Gate).
 * Pack: `pack_c6_labyrinth_floors_and_ff_crystals`.
 *
 * Independent upgrade module (in-place S = 1.6 micro-voxel refinement with `paint()` and
 * `ArchitecturalRelief`: `wallFrame`, `steppedPier`, `archRing`). Zero side effects at module top-level.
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

export const entryId = 'c6_lab_portcullis_lift_gate';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    ownerNum: 617,
    id: 'c6_lab_portcullis_lift_gate',
    name: '铁栅升降闸',
    nameEn: 'Counterweight Iron Portcullis Gate',
    lore: '石砌券洞上方暗藏配重石箱与黄铜止逆棘轮，扳动侧壁铁柄可升起尖齿黑铁闸门，卡死插销能阻断追兵合围。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_portcullis_gate',
    tags: Object.freeze(['labyrinth', 'portcullis', 'lift_gate', 'ratchet_winch']),
});

const VS = 0.0625;
const GRID_W = 196;
const GRID_H = 142;
const GRID_D = 148;

// Exact occupied footprint envelope: X = 13..181 (169 vox = 10.5625m), Z = 10..136 (127 vox = 7.9375m)
const ENV_X0 = 13;
const ENV_X1 = 181;
const ENV_Z0 = 10;
const ENV_Z1 = 136;
const BODY_X0 = 19;
const BODY_X1 = 174;
const BODY_Z0 = 29;
const BODY_Z1 = 118;
const GRADE = 0;
const FLOOR1 = 8;
const PLATE = 86;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 97.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 73.5

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const GRATE_NODE = 'portcullis_iron_grate';
const RATCHET_NODE = 'portcullis_ratchet_wheel';
const BELL_NODE = 'portcullis_alarm_bell';

const PALETTE = Object.freeze({
    basaltDeep: 0x24262c,
    stoneDark: 0x353942,
    stoneMid: 0x4c525d,
    stoneWarm: 0x605a52,
    stoneLight: 0x737983,
    stoneTrim: 0x878c94,
    stoneMoss: 0x3b4d3a,
    ironDark: 0x1e2127,
    ironMid: 0x363c46,
    ironRivet: 0x5f6774,
    bronzeGear: 0xc29540,
    bronzeDark: 0x845e24,
    timberDark: 0x3b2819,
    timberMid: 0x5e412a,
    slateDark: 0x28313c,
    slateEdge: 0x3f4c5c,
    bannerCrimson: 0x8f2824,
    bannerGold: 0xd9a63b,
    lampAlarm: 0xffb347,
    brazierFire: 0xff8c2b,
    runeCyan: 0x52e0ff,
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
    shortName: 'lab_portcullis_lift_gate',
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
        x: wx(97),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((38 * VS).toFixed(4)),
        heightMeters: Number((42 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'central_carriageway',
            name: '中央券洞通道',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(74),
                maxX: wx(120),
                minZ: wz(BODY_Z0),
                maxZ: wz(BODY_Z1),
            }),
        }),
        Object.freeze({
            id: 'west_winch_guardroom',
            name: '西侧绞盘值班室',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(29),
                maxX: wx(62),
                minZ: wz(38),
                maxZ: wz(109),
            }),
        }),
        Object.freeze({
            id: 'east_counterweight_armory',
            name: '东侧配重军械室',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(131),
                maxX: wx(165),
                minZ: wz(38),
                maxZ: wz(109),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_portcullis_gate',
    storageProfile: Object.freeze({
        kind: 'garrison_armory_chest',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_gate_south', '南侧券洞主闸门通道', [wx(97), wy(FLOOR1), wz(128)], [wx(97), wy(FLOOR1), wz(118)], [wx(97), wy(FLOOR1), wz(99)]),
        makeSocket('sock_gate_north', '北侧券洞后闸门通道', [wx(97), wy(FLOOR1), wz(16)], [wx(97), wy(FLOOR1), wz(29)], [wx(97), wy(FLOOR1), wz(48)]),
        makeSocket('sock_portcullis_grate', '黑铁尖齿升降闸扇', [wx(97), wy(FLOOR1), wz(86)], [wx(97), wy(29), wz(74)], [wx(97), wy(FLOOR1), wz(93)], GRATE_NODE),
        makeSocket('sock_winch_lever', '西哨所绞盘止逆铁柄', [wx(45), wy(FLOOR1), wz(83)], [wx(38), wy(22), wz(74)], [wx(46), wy(FLOOR1), wz(90)], RATCHET_NODE),
        makeSocket('sock_guard_bench', '西哨所值班木凳', [wx(45), wy(FLOOR1), wz(54)], [wx(37), wy(14), wz(48)], [wx(46), wy(FLOOR1), wz(58)]),
        makeSocket('sock_garrison_chest', '东哨所守备军械箱', [wx(146), wy(FLOOR1), wz(83)], [wx(154), wy(18), wz(74)], [wx(144), wy(FLOOR1), wz(90)]),
        makeSocket('sock_alarm_bell', '前檐青铜警钟', [wx(97), wy(FLOOR1), wz(122)], [wx(97), wy(90), wz(114)], [wx(97), wy(FLOOR1), wz(126)], BELL_NODE),
        makeSocket('sock_culvert_sump', '东侧暗渠石槽蓄水池', [wx(158), wy(FLOOR1), wz(134)], [wx(158), wy(10), wz(130)], [wx(158), wy(FLOOR1), wz(136)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: GRATE_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 2.1,
        speed: 0.65,
        pivot: Object.freeze([wx(97), wy(6), wz(74)]),
    }),
    Object.freeze({
        node: RATCHET_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(97), wy(99), wz(74)]),
    }),
    Object.freeze({
        node: BELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.18,
        speed: 1.35,
        pivot: Object.freeze([wx(97), wy(104), wz(114)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_gate_south',
            kind: 'door',
            socket: 'sock_gate_south',
            at: Object.freeze([wx(97), wy(32), wz(118)]),
        }),
        Object.freeze({
            id: 'door_gate_north',
            kind: 'door',
            socket: 'sock_gate_north',
            at: Object.freeze([wx(97), wy(32), wz(29)]),
        }),
        Object.freeze({
            id: 'control_portcullis_grate',
            kind: 'control',
            socket: 'sock_portcullis_grate',
            node: GRATE_NODE,
            at: Object.freeze([wx(97), wy(29), wz(74)]),
        }),
        Object.freeze({
            id: 'control_winch_ratchet',
            kind: 'control',
            socket: 'sock_winch_lever',
            node: RATCHET_NODE,
            at: Object.freeze([wx(38), wy(22), wz(74)]),
        }),
        Object.freeze({
            id: 'seat_west_guard_bench',
            kind: 'seat',
            socket: 'sock_guard_bench',
            at: Object.freeze([wx(37), wy(14), wz(48)]),
        }),
        Object.freeze({
            id: 'storage_garrison_armory',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['weapon', 'armor', 'key', 'supply']),
            socket: 'sock_garrison_chest',
            at: Object.freeze([wx(154), wy(18), wz(74)]),
        }),
        Object.freeze({
            id: 'control_alarm_bell',
            kind: 'control',
            socket: 'sock_alarm_bell',
            node: BELL_NODE,
            at: Object.freeze([wx(97), wy(90), wz(114)]),
        }),
        Object.freeze({
            id: 'water_culvert_sump',
            kind: 'water',
            socket: 'sock_culvert_sump',
            at: Object.freeze([wx(158), wy(8), wz(128)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(45.5), wy(32), wz(117)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(148), wy(32), wz(117)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(45.5), wy(64), wz(117)]), size: Object.freeze([0.6, 0.95]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(148), wy(64), wz(117)]), size: Object.freeze([0.6, 0.95]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(45.5), wy(64), wz(30)]), size: Object.freeze([0.6, 0.95]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(148), wy(64), wz(30)]), size: Object.freeze([0.6, 0.95]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(21), wy(32), wz(74)]), size: Object.freeze([0.75, 1.1]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(173), wy(32), wz(74)]), size: Object.freeze([0.75, 1.1]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(77), wy(102), wz(101)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4c87a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(117), wy(102), wz(101)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4c87a, opacity: 0.48 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(59), wy(69), wz(120)]), size: Object.freeze([0.95, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 0.0 }),
    Object.freeze({ position: Object.freeze([wx(134), wy(69), wz(120)]), size: Object.freeze([0.95, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([wx(59), wy(69), wz(27)]), size: Object.freeze([0.95, 2.1]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([wx(134), wy(69), wz(27)]), size: Object.freeze([0.95, 2.1]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 3.1 }),
]);



function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

// Course-scaled ashlar tone (clean greedy meshing at 6.25cm with paint() micro-texture)
function stoneTone(x, y, z, allowMoss = false) {
    const course = Math.floor(y / 5);
    const brickX = Math.floor((x + (course & 1) * 5) / 10);
    const brickZ = Math.floor((z + (course & 1) * 5) / 10);
    const h = hash3(brickX, course, brickZ);
    if (allowMoss && y <= 24 && h < 42) return PALETTE.stoneMoss;
    if (allowMoss && y <= 24 && h < 66) return 0x465942;
    if (h < 36) return PALETTE.basaltDeep;
    if (h < 68) return 0x2d3038;
    if (h < 102) return PALETTE.stoneDark;
    if (h < 134) return 0x404550;
    if (h < 166) return PALETTE.stoneMid;
    if (h < 194) return 0x565553;
    if (h < 218) return PALETTE.stoneWarm;
    if (h < 238) return 0x696d75;
    return PALETTE.stoneLight;
}

const _PAINTER_CACHE = new Map();
function samplePaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    return fn(x, y, z);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                const rawHex = fn ? fn(x, y, z) : colorOrFn;
                const val = (surface === 'emissive_glow' || surface === 'emissive_rune')
                    ? rawHex
                    : samplePaint(surface, rawHex, x, y, z);
                g.set(x, y, z, val, matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

function buildPortcullisGrateGrid() {
    const sx = 45;
    const sy = 48;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    for (let i = 0; i < 6; i++) {
        const bx = 2 + i * 8;
        paintBox(sub, bx, 5, 2, bx + 2, sy - 1, 3, 'metal', PALETTE.ironDark, 'metal');
        paintBox(sub, bx, 0, 2, bx + 2, 4, 3, 'metal', PALETTE.ironRivet, 'metal');
    }
    for (const by of [6, 18, 29, 40, 45]) {
        paintBox(sub, 0, by, 0, sx - 1, by + 2, sz - 1, 'metal', PALETTE.ironMid, 'metal');
    }
    for (let x = 3; x <= sx - 4; x += 8) {
        for (const by of [6, 18, 29, 40]) {
            sub.set(x, by, 0, samplePaint('metal', PALETTE.ironRivet, x, by, 0), 'metal');
            sub.set(x, by, sz - 1, samplePaint('metal', PALETTE.ironRivet, x, by, sz - 1), 'metal');
        }
    }
    paintBox(sub, 18, 22, 0, 26, 30, sz - 1, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(sub, 19, 24, 0, 25, 29, sz - 1, 'metal', PALETTE.bronzeDark, 'metal');
    return sub;
}

function buildRatchetWheelGrid() {
    const sx = 13;
    const sy = 22;
    const sz = 22;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 0, 10, 10, sx - 1, 12, 12, 'metal', PALETTE.ironDark, 'metal');
    const cy = 10.5;
    const cz = 10.5;
    for (let y = 0; y < sy; y++) {
        for (let z = 0; z < sz; z++) {
            const dy = y - cy;
            const dz = z - cz;
            const r = Math.hypot(dy, dz);
            if (r <= 9.8 && r >= 6.0) {
                paintBox(sub, 1, y, z, 3, y, z, 'metal', PALETTE.bronzeGear, 'metal');
                paintBox(sub, 9, y, z, 11, y, z, 'metal', PALETTE.bronzeGear, 'metal');
            }
            if (r <= 6.2) {
                paintBox(sub, 3, y, z, 9, y, z, 'timber', PALETTE.timberMid, 'timber');
            }
        }
    }
    for (let k = 0; k < 8; k++) {
        const ang = (k * Math.PI) / 4;
        const ty = Math.round(cy + Math.sin(ang) * 9.8);
        const tz = Math.round(cz + Math.cos(ang) * 9.8);
        if (ty >= 0 && ty < sy && tz >= 0 && tz < sz) {
            sub.set(2, ty, tz, samplePaint('metal', PALETTE.bronzeDark, 2, ty, tz), 'metal');
            sub.set(10, ty, tz, samplePaint('metal', PALETTE.bronzeDark, 10, ty, tz), 'metal');
        }
    }
    return sub;
}

function buildAlarmBellGrid() {
    const sx = 13;
    const sy = 16;
    const sz = 13;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 5, 11, 5, 7, 15, 7, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 3, 6, 3, 9, 11, 9, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(sub, 2, 2, 2, 10, 5, 10, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(sub, 0, 0, 0, 12, 2, 12, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(sub, 5, 0, 5, 7, 3, 7, 'metal', PALETTE.ironRivet, 'metal');
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.56,
        metalness: 0.54,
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

    const stoneDarkFn = paint('ashlar', PALETTE.stoneDark);
    const stoneTrimFn = paint('ashlar', PALETTE.stoneTrim);
    const stoneWarmFn = paint('ashlar', PALETTE.stoneWarm);
    const basaltFn = paint('ashlar', PALETTE.basaltDeep);
    const ironMidFn = paint('metal', PALETTE.ironMid);

    // 1. Grounded foundation plinth (y = 0..7, X = 13..181, Z = 19..125) with basalt curb & mossed ashlar
    paintBox(g, ENV_X0, 0, 19, ENV_X1, 7, 125, 'ashlar', (x, y, z) => {
        if (y <= 2) return PALETTE.basaltDeep;
        if (y === 7 && (x === ENV_X0 || x === ENV_X1 || z === 19 || z === 125)) return PALETTE.stoneTrim;
        return stoneTone(x, y, z, true);
    }, 'ashlar');
    // North (-Z, z = 10..19) & South (+Z, z = 125..131) approach stone slabs
    paintBox(g, 67, 0, ENV_Z0, 126, 5, 19, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 67, 0, 125, 126, 5, 131, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'ashlar');
    // Central cobblestone carriageway paving with wheel ruts & portcullis drop-slot
    paintBox(g, 74, 7, 19, 120, 7, 125, 'ashlar', (x, y, z) =>
        (x === 83 || x === 84 || x === 85 || x === 109 || x === 110 || x === 111) ? PALETTE.basaltDeep : stoneTone(x, y, z, false),
        'ashlar',
    );
    clearBox(g, 75, 6, 72, 118, 7, 75);
    paintBox(g, 75, 5, 72, 118, 5, 75, 'metal', PALETTE.ironDark, 'metal');

    // 2. Twin Guardhouse Bastions + Central Vaulted Arch Block (y = 8..86)
    paintBox(g, BODY_X0, FLOOR1, BODY_Z0, BODY_X1, PLATE, BODY_Z1, 'ashlar', (x, y, z) => {
        if (y === FLOOR1 || y === FLOOR1 + 1) return PALETTE.basaltDeep;
        if (y === 19 || y === 48 || y === 78) return PALETTE.stoneTrim;
        if (y >= PLATE - 1) return PALETTE.stoneDark;
        return stoneTone(x, y, z, y < 29);
    }, 'ashlar');

    // ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) across all 4 bastion facades
    const frontStamp = wallFrame(g, 'front', BODY_Z1);
    const rearStamp = wallFrame(g, 'rear', BODY_Z0);
    const leftStamp = wallFrame(g, 'left', BODY_X0);
    const rightStamp = wallFrame(g, 'right', BODY_X1);

    for (const stamp of [leftStamp, rightStamp]) {
        stamp(BODY_Z0 + 2, FLOOR1, 0, BODY_Z1 - 2, 18, 2, stoneDarkFn);
        stamp(BODY_Z0 + 2, 18, 0, BODY_Z1 - 2, 19, 2, stoneTrimFn);
        for (const pz of [40, 58, 86, 104]) {
            steppedPier(stamp, { center: pz, base: FLOOR1, spring: 80, half: 2, stone: stoneDarkFn, trim: stoneTrimFn });
        }
    }
    for (const stamp of [frontStamp, rearStamp]) {
        stamp(BODY_X0 + 2, FLOOR1, 0, 70, 18, 2, stoneDarkFn);
        stamp(123, FLOOR1, 0, BODY_X1 - 2, 18, 2, stoneDarkFn);
        for (const px of [30, 58, 134, 162]) {
            steppedPier(stamp, { center: px, base: 19, spring: 80, half: 2, stone: stoneWarmFn, trim: stoneTrimFn });
        }
    }

    // Horizontal forged-iron / bronze tie-bands wrapping all 4 walls
    for (const bandY of [21, 50, 77]) {
        const col = bandY === 50 ? PALETTE.bronzeDark : PALETTE.ironDark;
        paintBox(g, BODY_X0 - 1, bandY, BODY_Z0 - 1, BODY_X0 - 1, bandY + 1, BODY_Z1 + 1, 'metal', col, 'metal');
        paintBox(g, BODY_X1 + 1, bandY, BODY_Z0 - 1, BODY_X1 + 1, bandY + 1, BODY_Z1 + 1, 'metal', col, 'metal');
        paintBox(g, BODY_X0 - 1, bandY, BODY_Z1 + 1, 70, bandY + 1, BODY_Z1 + 1, 'metal', col, 'metal');
        paintBox(g, 123, bandY, BODY_Z1 + 1, BODY_X1 + 1, bandY + 1, BODY_Z1 + 1, 'metal', col, 'metal');
        paintBox(g, BODY_X0 - 1, bandY, BODY_Z0 - 1, 70, bandY + 1, BODY_Z0 - 1, 'metal', col, 'metal');
        paintBox(g, 123, bandY, BODY_Z0 - 1, BODY_X1 + 1, bandY + 1, BODY_Z0 - 1, 'metal', col, 'metal');
    }

    // Bronze heraldic shield bosses flanking upper front & rear arch spandrels
    for (const sx of [66, 125]) {
        paintBox(g, sx, 61, BODY_Z1 + 1, sx + 3, 67, BODY_Z1 + 2, 'metal', PALETTE.bronzeDark, 'metal');
        paintBox(g, sx + 1, 62, BODY_Z1 + 2, sx + 2, 66, BODY_Z1 + 2, 'metal', PALETTE.bronzeGear, 'metal');
        paintBox(g, sx, 61, BODY_Z0 - 2, sx + 3, 67, BODY_Z0 - 1, 'metal', PALETTE.bronzeDark, 'metal');
        paintBox(g, sx + 1, 62, BODY_Z0 - 2, sx + 2, 66, BODY_Z0 - 2, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 3. Carve central vaulted carriageway (x = 74..120, z = BODY_Z0..BODY_Z1, y = 8..70)
    const archCx = 97.0;
    const archCy = 46.0;
    const archR = 24.0;
    for (let x = 74; x <= 120; x++) {
        for (let y = FLOOR1; y <= 72; y++) {
            const inside = y <= archCy || Math.hypot(x - archCx, y - archCy) <= archR;
            if (inside) {
                for (let z = BODY_Z0 - 2; z <= BODY_Z1 + 2; z++) {
                    g.clear(x, y, z);
                }
            }
        }
    }

    // Recessed portcullis vertical guide channels in carriageway walls & vault slot
    paintBox(g, 72, FLOOR1, 70, 73, 70, 77, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 121, FLOOR1, 70, 122, 70, 77, 'metal', PALETTE.ironDark, 'metal');
    clearBox(g, 74, 48, 72, 120, PLATE, 75);

    // Monumental arch voussoir rings via ArchitecturalRelief `archRing` on Front (+Z) & Rear (-Z)
    archRing(frontStamp, {
        center: 97,
        spring: 46,
        radius: 24,
        thickness: 5,
        depth: 3,
        stone: stoneTrimFn,
        joint: basaltFn,
        key: ironMidFn,
    });
    archRing(rearStamp, {
        center: 97,
        spring: 46,
        radius: 24,
        thickness: 5,
        depth: 3,
        stone: stoneTrimFn,
        joint: basaltFn,
        key: ironMidFn,
    });

    // Front & rear arch keystone rune locks (emissive_rune, anchored into bronze-trimmed header)
    paintBox(g, 93, 72, BODY_Z1, 101, 80, BODY_Z1 + 3, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(g, 94, 74, BODY_Z1 + 2, 100, 77, BODY_Z1 + 3, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');
    paintBox(g, 93, 72, BODY_Z0 - 3, 101, 80, BODY_Z0, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(g, 94, 74, BODY_Z0 - 3, 100, 77, BODY_Z0 - 2, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');

    // Interior vaulted carriageway twin wall sconces
    for (const cz of [45, 102]) {
        paintBox(g, 74, 30, cz, 75, 32, cz + 3, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, 74, 33, cz, 75, 37, cz + 2, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
        paintBox(g, 118, 30, cz, 120, 32, cz + 3, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, 118, 33, cz, 120, 37, cz + 2, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
    }

    // 4. Hollow walkable bastion guardrooms (West: winch room; East: counterweight armory)
    clearBox(g, 29, FLOOR1, 38, 62, 43, 109);
    clearBox(g, 131, FLOOR1, 38, 165, 43, 109);
    clearBox(g, 64, FLOOR1, 62, 72, 37, 85);
    clearBox(g, 122, FLOOR1, 62, 130, 37, 85);
    clearBox(g, 38, FLOOR1, 27, 54, 37, 37);
    paintBox(g, 64, 38, 61, 72, 40, 86, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 122, 38, 61, 130, 40, 86, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 37, 38, 27, 56, 40, 37, 'timber', PALETTE.timberDark, 'timber');

    // Interior furnishings (West: winch lever console + guard bench; East: counterweight stone box + armory chest)
    paintBox(g, 32, FLOOR1, 67, 42, 18, 80, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 34, 19, 70, 38, 29, 77, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(g, 40, 18, 72, 42, 30, 74, 'metal', PALETTE.ironRivet, 'metal');
    paintBox(g, 32, FLOOR1, 43, 40, 14, 54, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 150, FLOOR1, 66, 162, 19, 82, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 150, 19, 66, 162, 21, 82, 'metal', PALETTE.ironRivet, 'metal');
    paintBox(g, 154, 16, 70, 158, 18, 77, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(g, 141, FLOOR1, 42, 157, 35, 54, 'ashlar', PALETTE.stoneDark, 'ashlar');
    paintBox(g, 141, 19, 42, 157, 22, 54, 'metal', PALETTE.ironMid, 'metal');

    // 5. Window embrasures (matching 8 bastion glassPanes) with framed sills, headers & iron mullions
    for (const cx of [45, 147]) {
        clearBox(g, cx - 4, 24, 112, cx + 5, 40, 120);
        paintBox(g, cx - 5, 22, 116, cx + 6, 23, 121, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 5, 41, 116, cx + 6, 42, 121, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 5, 24, 117, cx - 5, 40, 120, 'ashlar', PALETTE.basaltDeep, 'ashlar');
        paintBox(g, cx + 6, 24, 117, cx + 6, 40, 120, 'ashlar', PALETTE.basaltDeep, 'ashlar');
        paintBox(g, cx, 24, 118, cx + 1, 40, 118, 'metal', PALETTE.ironDark, 'metal');

        clearBox(g, cx - 4, 58, 112, cx + 5, 70, 120);
        paintBox(g, cx - 5, 56, 116, cx + 6, 57, 121, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 5, 71, 116, cx + 6, 72, 121, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        clearBox(g, cx - 4, 58, 27, cx + 5, 70, 35);
        paintBox(g, cx - 5, 56, 26, cx + 6, 57, 31, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 5, 71, 26, cx + 6, 72, 31, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    }
    // West & East bastion side windows with carved stone surrounds & iron grilles
    clearBox(g, 16, 24, 69, 26, 40, 78);
    paintBox(g, 16, 22, 67, 20, 23, 80, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 16, 41, 67, 20, 42, 80, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 18, 24, 73, 18, 40, 74, 'metal', PALETTE.ironDark, 'metal');

    clearBox(g, 168, 24, 69, 178, 40, 78);
    paintBox(g, 174, 22, 67, 178, 23, 80, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 174, 41, 67, 178, 42, 80, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 176, 24, 73, 176, 40, 74, 'metal', PALETTE.ironDark, 'metal');

    // Upper side-wall glowing rune ward slits
    paintBox(g, 16, 58, 69, 20, 70, 78, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    paintBox(g, 16, 59, 70, 18, 69, 77, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(g, 16, 61, 72, 18, 67, 75, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');

    paintBox(g, 174, 58, 69, 178, 70, 78, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    paintBox(g, 176, 59, 70, 178, 69, 77, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(g, 176, 61, 72, 178, 67, 75, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');

    // 6. Corner Stepped Buttresses (all 4 corners + flanking arch piers, grounded to plinth)
    const buttressBoxes = [
        [ENV_X0, 21, 117, 123],
        [173, ENV_X1, 117, 123],
        [ENV_X0, 21, 24, 30],
        [173, ENV_X1, 24, 30],
        [64, 70, 118, 123],
        [123, 130, 118, 123],
        [64, 70, 24, 29],
        [123, 130, 24, 29],
    ];
    for (const [bx0, bx1, bz0, bz1] of buttressBoxes) {
        paintBox(g, bx0, FLOOR1, bz0, bx1, 45, bz1, 'ashlar', (x, y, z) =>
            (y === 19 || y === 32) ? PALETTE.basaltDeep : stoneTone(x, y, z, y < 26), 'ashlar');
        paintBox(g, bx0, 46, bz0, bx1, 48, bz1, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, bx0 + 2, 49, bz0, bx1 - 2, 77, bz1, 'ashlar', (x, y, z) => stoneTone(x, y, z, false), 'ashlar');
        paintBox(g, bx0 + 2, 78, bz0, bx1 - 2, 80, bz1, 'metal', PALETTE.ironMid, 'metal');
    }

    // 7. Corbelled Machicolations (y = 81..86) & Parapet Battlements / Crenellations (y = 88..99)
    for (let x = 22; x <= 171; x += 6) {
        paintBox(g, x, 81, 120, x + 2, 85, 122, 'ashlar', PALETTE.basaltDeep, 'ashlar');
        paintBox(g, x, 81, 25, x + 2, 85, 27, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    }
    for (let z = 32; z <= 114; z += 6) {
        paintBox(g, 16, 81, z, 18, 85, z + 2, 'ashlar', PALETTE.basaltDeep, 'ashlar');
        paintBox(g, 176, 81, z, 178, 85, z + 2, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    }
    paintBox(g, 16, 86, 25, 178, 88, 122, 'ashlar', (x, y, z) =>
        y === 88 ? PALETTE.stoneTrim : PALETTE.basaltDeep, 'ashlar');
    for (let x = 19; x <= 174; x++) {
        const isMerlon = ((x - 19) % 13) < 8;
        const topY = isMerlon ? 99 : 93;
        paintBox(g, x, 89, 117, x, topY, 120, 'ashlar', (px, py, pz) =>
            py === topY ? PALETTE.basaltDeep : py === topY - 1 ? PALETTE.stoneTrim : stoneTone(px, py, pz, false), 'ashlar');
        paintBox(g, x, 89, 27, x, topY, 30, 'ashlar', (px, py, pz) =>
            py === topY ? PALETTE.basaltDeep : py === topY - 1 ? PALETTE.stoneTrim : stoneTone(px, py, pz, false), 'ashlar');
    }
    for (let z = 30; z <= 117; z++) {
        const isMerlon = ((z - 30) % 13) < 8;
        const topY = isMerlon ? 99 : 93;
        paintBox(g, 18, 89, z, 21, topY, z, 'ashlar', (px, py, pz) =>
            py === topY ? PALETTE.basaltDeep : py === topY - 1 ? PALETTE.stoneTrim : stoneTone(px, py, pz, false), 'ashlar');
        paintBox(g, 173, 89, z, 176, topY, z, 'ashlar', (px, py, pz) =>
            py === topY ? PALETTE.basaltDeep : py === topY - 1 ? PALETTE.stoneTrim : stoneTone(px, py, pz, false), 'ashlar');
    }

    // Four Corner Battlement Fire Braziers
    const cornerBraziers = [
        [18, 99, 115],
        [171, 99, 115],
        [18, 99, 27],
        [171, 99, 27],
    ];
    for (const [bx, by, bz] of cornerBraziers) {
        paintBox(g, bx, by, bz, bx + 5, by + 2, bz + 5, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, bx, by + 3, bz, bx + 5, by + 3, bz + 5, 'metal', PALETTE.bronzeDark, 'metal');
        paintBox(g, bx + 1, by + 3, bz + 1, bx + 4, by + 6, bz + 4, 'emissive_glow', PALETTE.brazierFire, 'emissive_glow');
        paintBox(g, bx, by + 4, bz, bx, by + 5, bz, 'metal', PALETTE.ironMid, 'metal');
        paintBox(g, bx + 5, by + 4, bz, bx + 5, by + 5, bz, 'metal', PALETTE.ironMid, 'metal');
        paintBox(g, bx, by + 4, bz + 5, bx, by + 5, bz + 5, 'metal', PALETTE.ironMid, 'metal');
        paintBox(g, bx + 5, by + 4, bz + 5, bx + 5, by + 5, bz + 5, 'metal', PALETTE.ironMid, 'metal');
    }

    // 8. Overhead Counterweight Winch Gantry House (x = 54..139, z = 45..102, y = 88..115)
    paintBox(g, 54, 88, 45, 139, 115, 102, 'ashlar', (x, y, z) => {
        if (x <= 56 || x >= 137 || z === 45 || z === 102) {
            return stoneTone(x, y, z, false);
        }
        return PALETTE.stoneDark;
    }, 'ashlar');
    clearBox(g, 61, 90, 51, 133, 112, 96);
    for (const bx of [54, 74, 96, 118, 139]) {
        paintBox(g, bx, 88, 102, bx + 1, 115, 104, 'timber', PALETTE.timberDark, 'timber');
        paintBox(g, bx, 88, 43, bx + 1, 115, 45, 'timber', PALETTE.timberDark, 'timber');
    }
    for (const bz of [45, 64, 83, 102]) {
        paintBox(g, 52, 88, bz, 54, 115, bz + 1, 'timber', PALETTE.timberDark, 'timber');
        paintBox(g, 139, 88, bz, 141, 115, bz + 1, 'timber', PALETTE.timberDark, 'timber');
    }
    paintBox(g, 54, 99, 104, 139, 101, 104, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 54, 99, 43, 139, 101, 43, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 52, 99, 45, 52, 101, 102, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 141, 99, 45, 141, 101, 102, 'timber', PALETTE.timberMid, 'timber');
    clearBox(g, 70, 98, 97, 83, 107, 104);
    clearBox(g, 110, 98, 97, 123, 107, 104);

    // Winch gantry East & West side watch lanterns
    paintBox(g, 49, 98, 70, 53, 100, 77, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 49, 101, 72, 51, 104, 75, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
    paintBox(g, 49, 105, 72, 53, 106, 75, 'metal', PALETTE.ironRivet, 'metal');

    paintBox(g, 141, 98, 70, 144, 100, 77, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 142, 101, 72, 144, 104, 75, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
    paintBox(g, 141, 105, 72, 144, 106, 75, 'metal', PALETTE.ironRivet, 'metal');

    // Front alarm-bell timber projection bracket
    paintBox(g, 93, 106, 102, 101, 109, 117, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 94, 102, 104, 100, 105, 110, 'timber', PALETTE.timberMid, 'timber');

    // 9. Pitched Dark Slate Gable Roof over Winch Gantry (y = 116..135)
    for (let step = 0; step <= 19; step++) {
        const y = 116 + step;
        const z0 = 42 + Math.round(step * 1.6);
        const z1 = 105 - Math.round(step * 1.6);
        if (z0 > z1) break;
        const x0 = 51;
        const x1 = 142;
        paintBox(g, x0, y, z0, x1, y, z1, 'tile', (px, py, pz) =>
            (pz === z0 || pz === z1 || px === x0 || px === x1) ? PALETTE.slateEdge : ((px + step) % 6 === 0 ? PALETTE.basaltDeep : PALETTE.slateDark),
            'tile',
        );
        if (step < 17) {
            paintBox(g, 54, y, z0 + 1, 56, y, z1 - 1, 'timber', PALETTE.timberMid, 'timber');
            paintBox(g, 137, y, z0 + 1, 139, y, z1 - 1, 'timber', PALETTE.timberMid, 'timber');
        }
    }
    paintBox(g, 51, 136, 72, 142, 137, 75, 'metal', PALETTE.ironDark, 'metal');
    for (const fx of [56, 96, 137]) {
        paintBox(g, fx, 138, 73, fx + 2, 140, 74, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 10. Banner mounting crossbars
    for (const bx of [59, 134]) {
        paintBox(g, bx - 8, 85, 118, bx + 8, 86, 121, 'metal', PALETTE.ironMid, 'metal');
        paintBox(g, bx - 8, 85, 26, bx + 8, 86, 29, 'metal', PALETTE.ironMid, 'metal');
    }

    // 11. Eight Iron-Caged Dungeon Wall Sconces
    const frontRearTorches = [
        [64, 42, 121, 118, 123],
        [130, 42, 121, 118, 123],
        [64, 42, 24, 24, 29],
        [130, 42, 24, 24, 29],
    ];
    for (const [tx, ty, tz, bz0, bz1] of frontRearTorches) {
        paintBox(g, tx, ty - 3, bz0, tx + 3, ty - 1, bz1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, tx, ty, tz, tx + 3, ty + 3, tz + 3, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
        paintBox(g, tx, ty + 4, tz, tx + 3, ty + 5, tz + 3, 'metal', PALETTE.ironRivet, 'metal');
    }
    const sideWallLanterns = [
        [14, 40, 50, 14, 19],
        [14, 40, 94, 14, 19],
        [176, 40, 50, 174, 179],
        [176, 40, 94, 174, 179],
    ];
    for (const [lx, ly, lz, bx0, bx1] of sideWallLanterns) {
        paintBox(g, bx0, ly - 3, lz, bx1, ly - 1, lz + 3, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 3, ly + 3, lz + 3, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
        paintBox(g, lx, ly + 4, lz, lx + 3, ly + 5, lz + 3, 'metal', PALETTE.ironRivet, 'metal');
    }

    // 12. Front-East Dry-Masonry Subterranean Drainage Culvert (z = 120..136, zero baked water voxels)
    paintBox(g, 142, 0, 120, 178, 2, ENV_Z1, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 142, 3, 120, 144, 10, ENV_Z1, 'ashlar', (x, y, z) => y === 10 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 176, 3, 120, 178, 10, ENV_Z1, 'ashlar', (x, y, z) => y === 10 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 142, 3, 134, 178, 10, ENV_Z1, 'ashlar', (x, y, z) => y === 10 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 142, 3, 120, 178, 10, 122, 'ashlar', (x, y, z) => y === 10 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    // Iron-mouthed gargoyle drain spout on east bastion wall
    paintBox(g, 157, 24, 118, 163, 29, 122, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    paintBox(g, 158, 26, 120, 162, 28, 123, 'metal', PALETTE.ironMid, 'metal');

    return g;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "culvert_drain_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 671,
    spillRimY: 0.7,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "culvert_drain_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.9375,
          y: 0.7,
          z: 3.4375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.29,
      }),
      Object.freeze({
        id: "culvert_drain_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.9375,
          y: 0.85,
          z: 3.225,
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
    id: "culvert_drain_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.9375,
      y: 0.95,
      z: 3.4375,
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
    const grateGrid = buildPortcullisGrateGrid();
    const ratchetGrid = buildRatchetWheelGrid();
    const bellGrid = buildAlarmBellGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(grateGrid, GRATE_NODE);
    effectiveCtx?.inspectGrid?.(ratchetGrid, RATCHET_NODE);
    effectiveCtx?.inspectGrid?.(bellGrid, BELL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.84,
        metalness: 0.14,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        clothParts,
        kineticParts,
    });

    attachKineticChild(handle, GRATE_NODE, grateGrid, [wx(97), wy(6), wz(74)], [wx(97), wy(6), wz(74)], lodLevel);
    attachKineticChild(handle, RATCHET_NODE, ratchetGrid, [wx(97), wy(88), wz(74)], [wx(97), wy(99), wz(74)], lodLevel);
    attachKineticChild(handle, BELL_NODE, bellGrid, [wx(97), wy(90), wz(114)], [wx(97), wy(104), wz(114)], lodLevel);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,8.875,8],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.25,"hz":3.2,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
