/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_counterweight_secret_lift.js
 * Phase 4 (Wave P4B33) -> Variant B Unified 0.0625m Upgrade:
 * `c9_dws_str_counterweight_secret_lift` (古老配重秘梯 / Counterweight Masonry Secret Lift).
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

export const entryId = 'c9_dws_str_counterweight_secret_lift';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_str_counterweight_secret_lift',
    name: '古老配重秘梯',
    nameEn: 'Counterweight Masonry Secret Lift',
    lore: '嵌在双层夹墙内的砂袋石锤配重木踏梯，往铜斗注入两壶暗河水即可令暗梯缓缓下放接通下层回廊。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_counterweight_lift',
    tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'counterweight_lift', 'vertical_bypass']),
});

const VS = 0.0625;
const GRID_W = 180;
const GRID_H = 152;
const GRID_D = 148;

// Exact occupied footprint envelope: X = 13..165 (9.5625m), Z = 13..133 (7.5625m)
const ENV_X0 = 13;
const ENV_X1 = 165;
const ENV_Z0 = 13;
const ENV_Z1 = 133;
const BODY_X0 = 22;
const BODY_X1 = 155;
const BODY_Z0 = 22;
const BODY_Z1 = 122;
const GRADE = 0;
const FLOOR1 = 8;
const PLATE = 102;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 89.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 73.5

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const CAGE_NODE = 'lift_cage_carriage';
const CW_NODE = 'lift_counterweight_block';
const PULLEY_NODE = 'lift_crown_pulley_gear';

const PALETTE = Object.freeze({
    basaltDeep: 0x262930,
    basaltDark: 0x33363d,
    basaltMid: 0x4c515c,
    basaltWarm: 0x5c616c,
    limestoneLight: 0x727885,
    stoneTrim: 0x939aa6,
    stoneIvory: 0xb1b7c2,
    mossDamp: 0x455848,
    ironDark: 0x1f2228,
    ironMid: 0x3a404c,
    ironRivet: 0x616978,
    bronzeGear: 0xc69844,
    bronzeHighlight: 0xdcb360,
    bronzeDark: 0x856025,
    copperHopper: 0xb86d3b,
    timberDark: 0x3e2a1d,
    timberMid: 0x543a27,
    timberDeck: 0x684830,
    slateDark: 0x2c3440,
    slateMid: 0x374150,
    slateEdge: 0x424e5e,
    bannerIndigo: 0x2b3c61,
    lampAmber: 0xffba4d,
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
    shortName: 'counterweight_secret_lift',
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
        x: wx(89),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((42 * VS).toFixed(4)),
        heightMeters: Number((45 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'deepwell_lift_boarding_hall',
            name: '深井配重秘梯登梯厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(32),
                maxX: wx(146),
                minZ: wz(32),
                maxZ: wz(112),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_counterweight_lift',
    storageProfile: Object.freeze({
        kind: 'lift_maintenance_chest',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_lift_door', '南侧升降梯登梯拱门', [wx(89), wy(FLOOR1), wz(130)], [wx(89), wy(FLOOR1), wz(122)], [wx(89), wy(FLOOR1), wz(106)]),
        makeSocket('sock_lift_carriage', '铁木吊笼梯厢甲板', [wx(89), wy(FLOOR1), wz(99)], [wx(89), wy(22), wz(72)], [wx(89), wy(FLOOR1), wz(106)], CAGE_NODE),
        makeSocket('sock_counterweight_block', '西井配重石锤与水斗', [wx(58), wy(FLOOR1), wz(93)], [wx(45), wy(54), wz(72)], [wx(61), wy(FLOOR1), wz(99)], CW_NODE),
        makeSocket('sock_crown_pulley', '顶层黄铜滑轮大齿轮', [wx(89), wy(FLOOR1), wz(96)], [wx(89), wy(120), wz(72)], [wx(89), wy(FLOOR1), wz(102)], PULLEY_NODE),
        makeSocket('sock_brake_console', '东侧青铜棘轮制动操纵台', [wx(122), wy(FLOOR1), wz(80)], [wx(131), wy(21), wz(72)], [wx(118), wy(FLOOR1), wz(86)]),
        makeSocket('sock_operator_stool', '东侧值守木凳', [wx(122), wy(FLOOR1), wz(58)], [wx(131), wy(14), wz(51)], [wx(118), wy(FLOOR1), wz(61)]),
        makeSocket('sock_maintenance_chest', '东侧机修储物箱', [wx(122), wy(FLOOR1), wz(42)], [wx(134), wy(18), wz(38)], [wx(118), wy(FLOOR1), wz(45)]),
        makeSocket('sock_seepage_sump', '东南井底暗河渗水集水池', [wx(144), wy(FLOOR1), wz(125)], [wx(144), wy(10), wz(118)], [wx(144), wy(FLOOR1), wz(128)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: CAGE_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 2.4,
        speed: 0.55,
        pivot: Object.freeze([wx(89), wy(10), wz(72)]),
    }),
    Object.freeze({
        node: CW_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: -2.4,
        speed: 0.55,
        pivot: Object.freeze([wx(45), wy(54), wz(72)]),
    }),
    Object.freeze({
        node: PULLEY_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 0.72,
        pivot: Object.freeze([wx(89), wy(120), wz(72)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_lift_boarding',
            kind: 'door',
            socket: 'sock_lift_door',
            at: Object.freeze([wx(89), wy(29), wz(122)]),
        }),
        Object.freeze({
            id: 'control_lift_carriage',
            kind: 'control',
            socket: 'sock_lift_carriage',
            node: CAGE_NODE,
            at: Object.freeze([wx(89), wy(22), wz(72)]),
        }),
        Object.freeze({
            id: 'control_counterweight_ballast',
            kind: 'control',
            socket: 'sock_counterweight_block',
            node: CW_NODE,
            at: Object.freeze([wx(45), wy(54), wz(72)]),
        }),
        Object.freeze({
            id: 'control_crown_pulley',
            kind: 'control',
            socket: 'sock_crown_pulley',
            node: PULLEY_NODE,
            at: Object.freeze([wx(89), wy(120), wz(72)]),
        }),
        Object.freeze({
            id: 'station_brake_console',
            kind: 'station',
            domain: 'engineering',
            socket: 'sock_brake_console',
            at: Object.freeze([wx(131), wy(21), wz(72)]),
        }),
        Object.freeze({
            id: 'seat_operator_stool',
            kind: 'seat',
            socket: 'sock_operator_stool',
            at: Object.freeze([wx(131), wy(14), wz(51)]),
        }),
        Object.freeze({
            id: 'storage_maintenance_chest',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['gear', 'oil', 'rope', 'tool']),
            socket: 'sock_maintenance_chest',
            at: Object.freeze([wx(134), wy(18), wz(38)]),
        }),
        Object.freeze({
            id: 'water_seepage_sump',
            kind: 'water',
            socket: 'sock_seepage_sump',
            at: Object.freeze([wx(144), wy(8), wz(110)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // South (+Z) upper shaft inspection windows (strictly above portal y = 56)
    Object.freeze({ position: Object.freeze([wx(45), wy(74), wz(120)]), size: Object.freeze([0.85, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(89), wy(77), wz(120)]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(133), wy(74), wz(120)]), size: Object.freeze([0.85, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    // North (-Z) rear depth-gauge shaft windows
    Object.freeze({ position: Object.freeze([wx(58), wy(42), wz(24)]), size: Object.freeze([0.9, 1.3]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(120), wy(42), wz(24)]), size: Object.freeze([0.9, 1.3]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(89), wy(77), wz(24)]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    // West (-X) counterweight viewing slits & East (+X) operator alcove windows
    Object.freeze({ position: Object.freeze([wx(24), wy(45), wz(72)]), size: Object.freeze([0.85, 1.6]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(24), wy(77), wz(72)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(154), wy(42), wz(72)]), size: Object.freeze([0.9, 1.3]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xf4c878, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(154), wy(77), wz(72)]), size: Object.freeze([0.9, 1.2]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(56), wy(66), wz(124)]), size: Object.freeze([0.85, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerIndigo, pin: 'top', amplitude: 0.07, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([wx(122), wy(66), wz(124)]), size: Object.freeze([0.85, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerIndigo, pin: 'top', amplitude: 0.07, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([wx(58), wy(66), wz(20.5)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerIndigo, pin: 'top', amplitude: 0.07, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([wx(120), wy(66), wz(20.5)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerIndigo, pin: 'top', amplitude: 0.07, phase: 3.1 }),
]);



function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function shaftStoneTone(x, y, z, allowMoss = false) {
    const course = Math.floor(y / 5);
    const bx = Math.floor((x + (course & 1) * 4) / 9);
    const bz = Math.floor((z + (course & 1) * 4) / 9);
    const h = hash3(bx, course, bz);
    if (allowMoss && y <= 22 && h < 32) return PALETTE.mossDamp;
    if (h < 50) return PALETTE.basaltDeep;
    if (h < 105) return PALETTE.basaltDark;
    if (h < 175) return PALETTE.basaltMid;
    if (h < 220) return PALETTE.basaltWarm;
    return PALETTE.limestoneLight;
}

const _PAINTER_CACHE = new Map();
const _PAINT_KIND = { stone: 'ashlar', wood: 'timber', slate: 'tile', foliage: 'thatch' };
function samplePaint(surface, hex, x, y, z) {
    if (surface === 'emissive_glow' || surface === 'emissive_rune') return hex;
    const kind = _PAINT_KIND[surface] || surface;
    const key = `${kind}:${hex}`;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(kind, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    return fn(x, y, z);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.set(x, y, z, samplePaint(surface, fn ? fn(x, y, z) : colorOrFn, x, y, z), matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    g.clearBox(x0, y0, z0, x1, y1, z1);
}

function buildLiftCageGrid() {
    const sx = 38;
    const sy = 42;
    const sz = 35;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    // Timber deck floor & iron perimeter chassis
    paintBox(sub, 0, 0, 0, sx - 1, 2, sz - 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 2, 2, 2, sx - 3, 2, sz - 3, 'wood', PALETTE.timberDeck, 'wood');
    // Four iron corner posts + top crosshead yoke
    for (const [px, pz] of [[0, 0], [sx - 3, 0], [0, sz - 3], [sx - 3, sz - 3]]) {
        paintBox(sub, px, 3, pz, px + 2, sy - 1, pz + 2, 'metal', PALETTE.ironMid, 'metal');
    }
    paintBox(sub, 0, sy - 3, 0, sx - 1, sy - 1, 2, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 0, sy - 3, sz - 3, sx - 1, sy - 1, sz - 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 0, sy - 3, 0, 2, sy - 1, sz - 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, sx - 3, sy - 3, 0, sx - 1, sy - 1, sz - 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 0, sy - 3, 14, sx - 1, sy - 1, 20, 'metal', PALETTE.bronzeGear, 'metal');
    // Waist railings on west, east, and rear sides (south +Z open for boarding)
    paintBox(sub, 0, 14, 0, sx - 1, 16, 2, 'metal', PALETTE.ironRivet, 'metal');
    paintBox(sub, 0, 14, 0, 2, 16, sz - 1, 'metal', PALETTE.ironRivet, 'metal');
    paintBox(sub, sx - 3, 14, 0, sx - 1, 16, sz - 1, 'metal', PALETTE.ironRivet, 'metal');
    // Overhead cage lantern core
    paintBox(sub, 16, sy - 8, 14, 21, sy - 4, 20, 'emissive_glow', PALETTE.lampAmber, 'emissive_glow');
    return sub;
}

function buildCounterweightGrid() {
    const sx = 19;
    const sy = 26;
    const sz = 19;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 2, 0, 2, sx - 3, 18, sz - 3, 'stone', PALETTE.basaltDark, 'stone');
    paintBox(sub, 0, 3, 0, sx - 1, 5, sz - 1, 'metal', PALETTE.ironMid, 'metal');
    paintBox(sub, 0, 14, 0, sx - 1, 16, sz - 1, 'metal', PALETTE.ironMid, 'metal');
    // Top copper darkriver water-ballast hopper
    paintBox(sub, 3, 19, 3, sx - 4, 24, sz - 4, 'metal', PALETTE.copperHopper, 'metal');
    paintBox(sub, 6, 22, 6, 12, 25, 12, 'metal', PALETTE.bronzeGear, 'metal');
    return sub;
}

function buildCrownPulleyGrid() {
    const sx = 29;
    const sy = 29;
    const sz = 13;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 14.0;
    for (let x = 0; x < sx; x++) {
        for (let y = 0; y < sy; y++) {
            const dx = x - c;
            const dy = y - c;
            const r = Math.hypot(dx, dy);
            if (r <= 3.8) {
                paintBox(sub, x, y, 0, x, y, sz - 1, 'metal', PALETTE.ironDark, 'metal');
            } else if (r >= 9.6 && r <= 13.0) {
                paintBox(sub, x, y, 1, x, y, 3, 'metal', PALETTE.bronzeGear, 'metal');
                paintBox(sub, x, y, 9, x, y, 11, 'metal', PALETTE.bronzeGear, 'metal');
                paintBox(sub, x, y, 4, x, y, 8, 'metal', PALETTE.bronzeDark, 'metal');
            } else if (r < 9.6 && (Math.abs(dx) < 1.7 || Math.abs(dy) < 1.7)) {
                paintBox(sub, x, y, 3, x, y, 9, 'metal', PALETTE.bronzeGear, 'metal');
            }
        }
    }
    for (let k = 0; k < 12; k++) {
        const ang = (k * Math.PI) / 6;
        const tx = Math.round(c + Math.cos(ang) * 13.3);
        const ty = Math.round(c + Math.sin(ang) * 13.3);
        if (tx >= 0 && tx < sx && ty >= 0 && ty < sy) {
            paintBox(sub, tx, ty, 1, tx, ty, 3, 'metal', PALETTE.bronzeHighlight, 'metal');
            paintBox(sub, tx, ty, 9, tx, ty, 11, 'metal', PALETTE.bronzeHighlight, 'metal');
        }
    }
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.54,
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
    const stoneTrimPaint = paint('ashlar', PALETTE.stoneTrim);
    const stoneIvoryPaint = paint('ashlar', PALETTE.stoneIvory);
    const basaltDarkPaint = paint('ashlar', PALETTE.basaltDark);
    const bronzePaint = paint('metal', PALETTE.bronzeGear);

    // 1. Grounded basalt & limestone landing plinth (y = 0..7, X = 13..165, Z = 19..125)
    paintBox(g, ENV_X0, 0, 19, ENV_X1, 7, 125, 'stone', (x, y, z) =>
        y === 7 && (x <= ENV_X0 + 1 || x >= ENV_X1 - 1 || z <= 20 || z >= 124) ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true),
        'stone',
    );
    // South boarding stairs (z = 125..133) & North buttress apron (z = 13..19)
    paintBox(g, 61, 0, 125, 117, 5, 129, 'stone', (x, y, z) => shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 61, 0, 130, 117, 2, ENV_Z1, 'stone', (x, y, z) => shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 61, 0, ENV_Z0, 117, 5, 19, 'stone', (x, y, z) => shaftStoneTone(x, y, z, true), 'stone');

    // 2. Monumental Twin-Pier Lift Shaft Masonry Shell (X = 22..155, Z = 22..122, Y = 8..102)
    paintBox(g, BODY_X0, 8, BODY_Z0, BODY_X1, PLATE, BODY_Z1, 'stone', (x, y, z) => {
        if (y === 8 || y === 9 || y === 54 || y === 55 || y === 101 || y === 102) return PALETTE.stoneTrim;
        if (y === 32 || y === 77) return PALETTE.basaltDark;
        return shaftStoneTone(x, y, z, y < 22);
    }, 'stone');

    // Hollow walkable boarding hall & full-height lift/counterweight shaft (X = 32..146, Z = 32..112, Y = 8..98)
    clearBox(g, 32, 8, 32, 146, 98, 112);
    // Interior flagstone landing floor (y = 7) with inlaid bronze threshold stripes
    paintBox(g, 32, 7, 32, 146, 7, 112, 'stone', (x, y, z) =>
        ((x + z) % 6) === 0 ? PALETTE.basaltDark : PALETTE.basaltMid,
        'stone',
    );
    paintBox(g, 67, 7, 93, 110, 7, 95, 'metal', PALETTE.bronzeGear, 'metal');

    // 3. ArchitecturalRelief Pilasters & Portal/Window Arches (6.25cm precision)
    const frontStamp = wallFrame(g, 'front', BODY_Z1);
    steppedPier(frontStamp, { center: 62, base: FLOOR1, spring: 60, half: 3, stone: stoneTrimPaint, trim: basaltDarkPaint });
    steppedPier(frontStamp, { center: 116, base: FLOOR1, spring: 60, half: 3, stone: stoneTrimPaint, trim: basaltDarkPaint });
    archRing(frontStamp, { center: 89, spring: 44, radius: 22, thickness: 3, depth: 4, stone: stoneIvoryPaint, joint: bronzePaint, key: 'stone' });

    const rearStamp = wallFrame(g, 'rear', BODY_Z0);
    steppedPier(rearStamp, { center: 44, base: FLOOR1, spring: 96, half: 3, stone: stoneTrimPaint, trim: basaltDarkPaint });
    steppedPier(rearStamp, { center: 134, base: FLOOR1, spring: 96, half: 3, stone: stoneTrimPaint, trim: basaltDarkPaint });
    archRing(rearStamp, { center: 89, spring: 78, radius: 11, thickness: 2, depth: 3, stone: stoneTrimPaint, joint: bronzePaint, key: 'stone' });

    const leftStamp = wallFrame(g, 'left', BODY_X0);
    const rightStamp = wallFrame(g, 'right', BODY_X1);
    for (const st of [leftStamp, rightStamp]) {
        steppedPier(st, { center: 55, base: FLOOR1, spring: 96, half: 2, stone: stoneTrimPaint, trim: basaltDarkPaint });
        steppedPier(st, { center: 89, base: FLOOR1, spring: 96, half: 2, stone: stoneTrimPaint, trim: basaltDarkPaint });
    }

    // 4. Unobstructed South Boarding Portal (+Z, X = 67..110, Y = 8..56, Z = 112..126)
    clearBox(g, 67, 8, 112, 110, 56, 126);
    paintBox(g, 63, 8, 122, 66, 59, 125, 'stone', PALETTE.stoneTrim, 'stone');
    paintBox(g, 111, 8, 122, 114, 59, 125, 'stone', PALETTE.stoneTrim, 'stone');
    paintBox(g, 63, 57, 122, 114, 62, 125, 'stone', PALETTE.stoneTrim, 'stone');
    paintBox(g, 64, 57, 125, 113, 59, 125, 'metal', PALETTE.bronzeGear, 'metal');
    // Floor-indicator rune beacon embedded in portal lintel
    paintBox(g, 86, 59, 123, 91, 61, 125, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');

    // 5. Vertical Bronze Guide Rails & Floor-Indicator Rune Pillars inside shaft
    for (const gx of [61, 115]) {
        paintBox(g, gx, 8, 70, gx + 2, 98, 74, 'metal', PALETTE.bronzeDark, 'metal');
        paintBox(g, gx, 22, 75, gx + 2, 26, 77, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');
        paintBox(g, gx, 61, 75, gx + 2, 64, 77, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');
    }
    // West counterweight vertical iron guide rails
    paintBox(g, 32, 8, 70, 34, 98, 74, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 56, 8, 70, 58, 98, 74, 'metal', PALETTE.ironMid, 'metal');

    // 6. East Operator Alcove Furnishings (lever-brake console, stool, maintenance chest)
    paintBox(g, 126, 8, 66, 139, 21, 78, 'stone', PALETTE.basaltDark, 'stone');
    paintBox(g, 128, 22, 67, 138, 24, 77, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(g, 130, 22, 70, 133, 24, 74, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');
    paintBox(g, 136, 25, 72, 138, 35, 74, 'metal', PALETTE.ironRivet, 'metal');
    // Operator oak stool
    paintBox(g, 128, 8, 48, 134, 14, 54, 'wood', PALETTE.timberDeck, 'wood');
    // 16-slot Maintenance Tool & Ballast Chest
    paintBox(g, 128, 8, 34, 142, 19, 43, 'wood', PALETTE.timberDark, 'wood');
    paintBox(g, 128, 19, 34, 142, 21, 43, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 133, 16, 43, 138, 18, 44, 'metal', PALETTE.bronzeGear, 'metal');

    // 7. Window Embrasures with recessed sills, lintels & iron mullions (matching 10 glassPanes)
    for (const cx of [45, 133]) {
        clearBox(g, cx - 5, 64, 115, cx + 5, 83, 123);
        paintBox(g, cx - 7, 62, 120, cx + 7, 63, 124, 'stone', PALETTE.stoneTrim, 'stone');
        paintBox(g, cx - 7, 84, 120, cx + 7, 85, 124, 'stone', PALETTE.stoneIvory, 'stone');
        paintBox(g, cx, 64, 120, cx, 83, 121, 'metal', PALETTE.ironDark, 'metal');
    }
    clearBox(g, 78, 69, 115, 99, 86, 123);
    paintBox(g, 76, 67, 120, 101, 68, 124, 'stone', PALETTE.stoneTrim, 'stone');
    paintBox(g, 76, 87, 120, 101, 88, 124, 'stone', PALETTE.stoneIvory, 'stone');
    paintBox(g, 89, 69, 120, 89, 86, 121, 'metal', PALETTE.ironDark, 'metal');

    for (const cx of [58, 120]) {
        clearBox(g, cx - 5, 32, 21, cx + 5, 51, 29);
        paintBox(g, cx - 7, 30, 20, cx + 7, 31, 24, 'stone', PALETTE.stoneTrim, 'stone');
        paintBox(g, cx - 7, 52, 20, cx + 7, 53, 24, 'stone', PALETTE.stoneIvory, 'stone');
        paintBox(g, cx, 32, 23, cx, 51, 24, 'metal', PALETTE.ironDark, 'metal');
    }
    clearBox(g, 78, 69, 21, 99, 86, 29);
    paintBox(g, 76, 67, 20, 101, 68, 24, 'stone', PALETTE.stoneTrim, 'stone');
    paintBox(g, 89, 69, 23, 89, 86, 24, 'metal', PALETTE.ironDark, 'metal');

    clearBox(g, 21, 34, 66, 29, 56, 78);
    paintBox(g, 20, 32, 64, 24, 33, 80, 'stone', PALETTE.stoneTrim, 'stone');
    clearBox(g, 21, 67, 66, 29, 86, 78);
    paintBox(g, 20, 65, 64, 24, 66, 80, 'stone', PALETTE.stoneTrim, 'stone');
    clearBox(g, 149, 32, 66, 156, 51, 78);
    paintBox(g, 153, 30, 64, 157, 31, 80, 'stone', PALETTE.stoneTrim, 'stone');
    clearBox(g, 149, 67, 66, 156, 86, 78);
    paintBox(g, 153, 65, 64, 157, 66, 80, 'stone', PALETTE.stoneTrim, 'stone');

    // 8. Corner & Flank Stepped Buttresses (grounded to plinth)
    const buttresses = [
        [16, 24, 117, 125],
        [154, 162, 117, 125],
        [16, 24, 19, 27],
        [154, 162, 19, 27],
        [16, 22, 45, 53],
        [16, 22, 91, 99],
        [155, 162, 45, 53],
        [155, 162, 88, 96],
    ];
    for (const [bx0, bx1, bz0, bz1] of buttresses) {
        paintBox(g, bx0, 8, bz0, bx1, 54, bz1, 'stone', (x, y, z) => shaftStoneTone(x, y, z, y < 22), 'stone');
        paintBox(g, bx0, 55, bz0, bx1, 58, bz1, 'stone', PALETTE.stoneTrim, 'stone');
        paintBox(g, bx0 + 2, 59, bz0 + 2, bx1 - 2, 93, bz1 - 2, 'stone', (x, y, z) => shaftStoneTone(x, y, z, false), 'stone');
        paintBox(g, bx0 + 2, 94, bz0 + 2, bx1 - 2, 96, bz1 - 2, 'stone', PALETTE.stoneIvory, 'stone');
    }

    // 9. Overhead Crown Pulley Gantry House & Stepped Slate Pitch Roof (y = 102..149)
    paintBox(g, 19, 102, 19, 158, 104, 125, 'stone', PALETTE.stoneTrim, 'stone');
    // Corbel dentil frieze under roof deck
    for (let dx = 22; dx <= 154; dx += 8) {
        paintBox(g, dx, 100, 123, dx + 2, 101, 125, 'stone', PALETTE.stoneIvory, 'stone');
        paintBox(g, dx, 100, 19, dx + 2, 101, 21, 'stone', PALETTE.stoneIvory, 'stone');
    }
    // Open crown pulley machine loft (x = 35..142, z = 35..109, y = 105..125)
    paintBox(g, 35, 105, 35, 142, 125, 109, 'stone', (x, y, z) => shaftStoneTone(x, y, z, false), 'stone');
    clearBox(g, 42, 105, 42, 136, 123, 102);
    // Open front & rear pulley arches so the bronze crown gear is visible
    clearBox(g, 67, 105, 102, 110, 122, 109);
    clearBox(g, 67, 105, 35, 110, 122, 42);
    // Heavy timber & iron axle bridge supporting pulley
    paintBox(g, 35, 118, 70, 142, 122, 74, 'metal', PALETTE.ironDark, 'metal');
    for (const tx of [35, 64, 114, 142]) {
        paintBox(g, tx, 105, 107, tx + 2, 125, 109, 'wood', PALETTE.timberDark, 'wood');
        paintBox(g, tx, 105, 35, tx + 2, 125, 37, 'wood', PALETTE.timberDark, 'wood');
    }
    // Stepped dark slate gable roof (y = 126..145, 2-voxel rise per step)
    for (let step = 0; step < 10; step++) {
        const y0 = 126 + step * 2;
        const z0 = 32 + step * 4;
        const z1 = 112 - step * 4;
        if (z0 > z1) break;
        const x0 = 32;
        const x1 = 146;
        paintBox(g, x0, y0, z0, x1, y0 + 1, z1, 'slate', (px, py, pz) =>
            (pz <= z0 + 1 || pz >= z1 - 1 || px <= x0 + 1 || px >= x1 - 1) ? PALETTE.slateEdge : ((step & 1) ? PALETTE.slateMid : PALETTE.slateDark),
            'slate',
        );
    }
    // Eaves timber rafter tails under slate roof overhang
    for (let rx = 36; rx <= 142; rx += 8) {
        paintBox(g, rx, 124, 32, rx + 1, 125, 35, 'wood', PALETTE.timberMid, 'wood');
        paintBox(g, rx, 124, 109, rx + 1, 125, 112, 'wood', PALETTE.timberMid, 'wood');
    }
    paintBox(g, 32, 146, 70, 146, 147, 74, 'metal', PALETTE.ironDark, 'metal');
    for (const fx of [38, 88, 139]) {
        paintBox(g, fx, 148, 71, fx + 2, 149, 73, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 10. Banner Mounting Crossbars (south & north facades)
    for (const bx of [56, 122]) {
        paintBox(g, bx - 6, 80, 122, bx + 6, 82, 125, 'metal', PALETTE.bronzeGear, 'metal');
    }
    for (const bx of [58, 120]) {
        paintBox(g, bx - 6, 80, 19, bx + 6, 82, 22, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 11. Four Wrought-Iron Wall Boarding Lanterns
    const lanterns = [
        [58, 42, 125, 122, 127],
        [117, 42, 125, 122, 127],
        [67, 42, 17, 17, 22],
        [107, 42, 17, 17, 22],
    ];
    for (const [lx, ly, lz, bz0, bz1] of lanterns) {
        paintBox(g, lx, ly - 3, bz0, lx + 3, ly - 1, bz1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 3, ly + 3, lz + 3, 'emissive_glow', PALETTE.lampAmber, 'emissive_glow');
        paintBox(g, lx, ly + 4, lz, lx + 3, ly + 5, lz + 3, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 12. Front-East Dry-Masonry Seepage Sump Basin (x = 126..162, z = 99..122, zero baked water)
    paintBox(g, 126, 0, 99, 162, 2, 122, 'stone', (x, y, z) => shaftStoneTone(x, y, z, true), 'stone');
    clearBox(g, 130, 3, 102, 158, 10, 118);
    paintBox(g, 126, 3, 99, 129, 10, 122, 'stone', (x, y, z) => y >= 9 ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 159, 3, 99, 162, 10, 122, 'stone', (x, y, z) => y >= 9 ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 126, 3, 99, 162, 10, 101, 'stone', (x, y, z) => y >= 9 ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 126, 3, 119, 162, 10, 122, 'stone', (x, y, z) => y >= 9 ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true), 'stone');
    // Bronze ballast overflow spout on east wall
    paintBox(g, 125, 25, 109, 133, 29, 112, 'metal', PALETTE.copperHopper, 'metal');
    paintBox(g, 125, 24, 107, 128, 30, 114, 'metal', PALETTE.bronzeDark, 'metal');

    return g;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "lift_shaft_seepage_sump",
    closedShell: true,
    initialMass: 0,
    capacityL: 1017,
    spillRimY: 0.7,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "lift_shaft_seepage_sump_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.4375,
          y: 0.7,
          z: 2.3125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.44,
      }),
      Object.freeze({
        id: "lift_shaft_seepage_sump_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.4375,
          y: 0.85,
          z: 1.9125,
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
    id: "lift_shaft_seepage_sump_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.4375,
      y: 0.95,
      z: 2.3125,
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
    const cageGrid = buildLiftCageGrid();
    const cwGrid = buildCounterweightGrid();
    const pulleyGrid = buildCrownPulleyGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(cageGrid, CAGE_NODE);
    effectiveCtx?.inspectGrid?.(cwGrid, CW_NODE);
    effectiveCtx?.inspectGrid?.(pulleyGrid, PULLEY_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.82,
        metalness: 0.24,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        clothParts,
        kineticParts,
    });

    attachKineticChild(handle, CAGE_NODE, cageGrid, [wx(89), wy(10), wz(72)], [wx(89), wy(10), wz(72)], lodLevel);
    attachKineticChild(handle, CW_NODE, cwGrid, [wx(45), wy(54), wz(72)], [wx(45), wy(54), wz(72)], lodLevel);
    attachKineticChild(handle, PULLEY_NODE, pulleyGrid, [wx(89), wy(106), wz(72)], [wx(89), wy(120), wz(72)], lodLevel);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,9.375,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.85,"hz":3.05,"floorY":0,"ceiling":7.9688}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
