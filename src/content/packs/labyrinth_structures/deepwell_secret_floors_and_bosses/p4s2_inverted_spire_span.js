/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_inverted_spire_span.js
 * Phase 4 (Wave P4B34) Building Upgrade (Unified Variant B 0.0625m):
 * `c9_dws_str_inverted_spire_span` (倒悬石塔断桥 / Inverted Cavern-Spire Broken Span).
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

export const entryId = 'c9_dws_str_inverted_spire_span';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_str_inverted_spire_span',
    name: '倒悬石塔断桥',
    nameEn: 'Inverted Cavern-Spire Broken Span',
    lore: '深渊巨洞半空伸向倒悬石笋塔尖的残缺石梁墩台，抛射抓钩铁索搭起临时绳桥即可登临悬空密藏室。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_inverted_spire_bridge',
    tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'inverted_spire', 'abyss_bridge']),
});

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625;
const GRID_W = 216;
const GRID_H = 156;
const GRID_D = 149;

// Exact occupied footprint envelope: X = sc(8)..sc(125) (~11.75m), Z = sc(8)..sc(83) (~7.56m)
const ENV_X0 = sc(8);
const ENV_X1 = sc(125);
const ENV_Z0 = sc(8);
const ENV_Z1 = sc(83);
const BODY_X0 = sc(14);
const BODY_X1 = sc(119);
const BODY_Z0 = sc(14);
const BODY_Z1 = sc(76);
const GRADE = 0;
const FLOOR1 = sc(7);
const PLATE = sc(60);
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

const wx = (vx) => Number(((vx * S + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy * S - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz * S + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PENDULUM_NODE = 'spire_resonance_pendulum';
const ASTROLABE_NODE = 'spire_astrolabe_ring';
const WINCH_NODE = 'spire_grapple_winch';

const PALETTE = Object.freeze({
    basaltDeep: 0x20252e,
    basaltDark: 0x313845,
    basaltMid: 0x475060,
    basaltTrim: 0x7a8598,
    basaltMoss: 0x3b4e4c,
    slateDark: 0x222d3d,
    slateLight: 0x384a63,
    slateWeather: 0x4b5e76,
    bronzeDark: 0x5c4429,
    bronzeMid: 0x99733b,
    bronzeBright: 0xd6a64f,
    bronzePatina: 0x3b7d72,
    bronzeAged: 0x735b38,
    starStone: 0xc8ccd4,
    starMarble: 0xdbe0ea,
    indigoBanner: 0x253b63,
    ironDark: 0x1d2129,
    timberDark: 0x3f2c1f,
    timberMid: 0x694832,
    starGlow: 0x52e5ff,
    amberLamp: 0xffc456,
});

// Pre-bound evaluated paint() surface painters (always invoked as fn(x, y, z) -> integer RGB)
const P_BASALT_DEEP = paint('ashlar', PALETTE.basaltDeep);
const P_BASALT_DARK = paint('ashlar', PALETTE.basaltDark);
const P_BASALT_MID = paint('ashlar', PALETTE.basaltMid);
const P_BASALT_TRIM = paint('ashlar', PALETTE.basaltTrim);
const P_BASALT_MOSS = paint('ashlar', PALETTE.basaltMoss);
const P_SLATE_DARK = paint('tile', PALETTE.slateDark);
const P_SLATE_LIGHT = paint('tile', PALETTE.slateLight);
const P_SLATE_WEATHER = paint('tile', PALETTE.slateWeather);
const P_BRONZE_DARK = paint('metal', PALETTE.bronzeDark);
const P_BRONZE_MID = paint('metal', PALETTE.bronzeMid);
const P_BRONZE_BRIGHT = paint('metal', PALETTE.bronzeBright);
const P_BRONZE_AGED = paint('metal', PALETTE.bronzeAged);
const P_PATINA = paint('metal', PALETTE.bronzePatina);
const P_IRON_DARK = paint('metal', PALETTE.ironDark);
const P_TIMBER_DARK = paint('timber', PALETTE.timberDark);
const P_TIMBER_MID = paint('timber', PALETTE.timberMid);
const P_STAR_STONE = paint('plaster', PALETTE.starStone);
const P_STAR_MARBLE = paint('plaster', PALETTE.starMarble);
const P_STAR_GLOW = paint('metal', PALETTE.starGlow);
const P_AMBER_LAMP = paint('metal', PALETTE.amberLamp);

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
    shortName: 'inverted_spire_span',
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
        x: wx(66.5),
        y: wy(7),
        z: wz(76),
        widthMeters: Number((sc(22) * VS).toFixed(4)),
        heightMeters: Number((sc(28) * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'inverted_spire_bridge_gallery',
            name: '倒悬尖塔星仪长廊',
            story: 1,
            floorY: wy(7),
            bounds: Object.freeze({
                minX: wx(20),
                maxX: wx(113),
                minZ: wz(24),
                maxZ: wz(66),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_inverted_spire_bridge',
    storageProfile: Object.freeze({
        kind: 'delver_expedition_chest',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_bridge_south', '南侧尖拱桥头主入口', [wx(66.5), wy(7), wz(81)], [wx(66.5), wy(7), wz(76)], [wx(66.5), wy(7), wz(66)]),
        makeSocket('sock_resonance_pendulum', '倒悬尖塔共鸣摆锤', [wx(66.5), wy(7), wz(58)], [wx(66.5), wy(25), wz(45.5)], [wx(66.5), wy(7), wz(62)], PENDULUM_NODE),
        makeSocket('sock_astrolabe_ring', '倒垂晶尖黄铜星仪环', [wx(66.5), wy(7), wz(58)], [wx(66.5), wy(36), wz(45.5)], [wx(66.5), wy(7), wz(62)], ASTROLABE_NODE),
        makeSocket('sock_grapple_winch', '西塔抓钩铁索绞盘', [wx(32), wy(7), wz(58)], [wx(26), wy(14), wz(58)], [wx(34), wy(7), wz(62)], WINCH_NODE),
        makeSocket('sock_star_lectern', '东塔星象测绘台', [wx(98), wy(7), wz(46)], [wx(105), wy(14), wz(46)], [wx(96), wy(7), wz(50)]),
        makeSocket('sock_delver_bench', '西塔探险者歇脚石凳', [wx(32), wy(7), wz(34)], [wx(26), wy(11), wz(32)], [wx(34), wy(7), wz(38)]),
        makeSocket('sock_expedition_chest', '东塔密藏补给箱', [wx(98), wy(7), wz(28)], [wx(105), wy(13), wz(26)], [wx(96), wy(7), wz(32)]),
        makeSocket('sock_west_chasm_water', '西跨深渊暗河水道', [wx(42), wy(7), wz(78)], [wx(42), wy(6), wz(74)], [wx(42), wy(7), wz(80)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: PENDULUM_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.22,
        speed: 1.15,
        pivot: Object.freeze([wx(66.5), wy(37), wz(45.5)]),
    }),
    Object.freeze({
        node: ASTROLABE_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.65,
        pivot: Object.freeze([wx(66.5), wy(40), wz(45.5)]),
    }),
    Object.freeze({
        node: WINCH_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(26), wy(14), wz(58)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_bridge_south',
            kind: 'door',
            socket: 'sock_bridge_south',
            at: Object.freeze([wx(66.5), wy(20), wz(76)]),
        }),
        Object.freeze({
            id: 'control_resonance_pendulum',
            kind: 'control',
            socket: 'sock_resonance_pendulum',
            node: PENDULUM_NODE,
            at: Object.freeze([wx(66.5), wy(25), wz(45.5)]),
        }),
        Object.freeze({
            id: 'control_astrolabe_ring',
            kind: 'control',
            socket: 'sock_astrolabe_ring',
            node: ASTROLABE_NODE,
            at: Object.freeze([wx(66.5), wy(40), wz(45.5)]),
        }),
        Object.freeze({
            id: 'control_grapple_winch',
            kind: 'control',
            socket: 'sock_grapple_winch',
            node: WINCH_NODE,
            at: Object.freeze([wx(26), wy(14), wz(58)]),
        }),
        Object.freeze({
            id: 'station_star_lectern',
            kind: 'station',
            domain: 'astronomy',
            socket: 'sock_star_lectern',
            at: Object.freeze([wx(105), wy(14), wz(46)]),
        }),
        Object.freeze({
            id: 'seat_delver_bench',
            kind: 'seat',
            socket: 'sock_delver_bench',
            at: Object.freeze([wx(26), wy(11), wz(32)]),
        }),
        Object.freeze({
            id: 'storage_expedition_chest',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['relic', 'rope', 'crystal', 'supply']),
            socket: 'sock_expedition_chest',
            at: Object.freeze([wx(105), wy(13), wz(26)]),
        }),
        Object.freeze({
            id: 'water_west_chasm',
            kind: 'water',
            socket: 'sock_west_chasm_water',
            at: Object.freeze([wx(42), wy(5), wz(70)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(24), wy(32), wz(75)]), size: Object.freeze([0.85, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(42), wy(31), wz(67)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ed4ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(91), wy(31), wz(67)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ed4ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(109), wy(32), wz(75)]), size: Object.freeze([0.85, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(24), wy(32), wz(15)]), size: Object.freeze([0.85, 1.8]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(42), wy(31), wz(23)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ed4ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(91), wy(31), wz(23)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ed4ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(109), wy(32), wz(15)]), size: Object.freeze([0.85, 1.8]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(15), wy(31), wz(45)]), size: Object.freeze([0.9, 1.9]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(15), wy(57), wz(45)]), size: Object.freeze([0.8, 1.3]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffcc70, opacity: 0.50 }),
    Object.freeze({ position: Object.freeze([wx(118), wy(31), wz(45)]), size: Object.freeze([0.9, 1.9]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(118), wy(57), wz(45)]), size: Object.freeze([0.8, 1.3]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffcc70, opacity: 0.50 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(51), wy(44), wz(77.4)]), size: Object.freeze([0.85, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.indigoBanner, pin: 'top', amplitude: 0.08, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([wx(82), wy(44), wz(77.4)]), size: Object.freeze([0.85, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.indigoBanner, pin: 'top', amplitude: 0.08, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([wx(51), wy(44), wz(12.8)]), size: Object.freeze([0.85, 2.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.indigoBanner, pin: 'top', amplitude: 0.08, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([wx(82), wy(44), wz(12.8)]), size: Object.freeze([0.85, 2.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.indigoBanner, pin: 'top', amplitude: 0.08, phase: 3.1 }),
    Object.freeze({ position: Object.freeze([wx(24), wy(58), wz(77.4)]), size: Object.freeze([0.8, 1.75]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bronzePatina, pin: 'top', amplitude: 0.07, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([wx(109), wy(58), wz(77.4)]), size: Object.freeze([0.8, 1.75]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bronzePatina, pin: 'top', amplitude: 0.07, phase: 2.6 }),
]);



function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function deepwellStone(x, y, z) {
    const course = Math.floor(y / 6);
    const bx = Math.floor((x + (course & 1) * 4) / 9);
    const bz = Math.floor((z + (course & 1) * 4) / 9);
    const h = hash3(bx, course, bz);
    if (y < sc(14) && h < 42) return P_BASALT_MOSS(x, y, z);
    if (h < 78) return P_BASALT_DEEP(x, y, z);
    if (h < 185) return P_BASALT_DARK(x, y, z);
    return P_BASALT_MID(x, y, z);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'stone') {
    const fn = typeof painterOrHex === 'function' ? painterOrHex : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.set(x, y, z, fn ? fn(x, y, z) : painterOrHex, matKey);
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

function buildPendulumGrid() {
    const sx = sc(8);
    const sy = sc(12);
    const sz = sc(8);
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, sc(3), sc(6), sc(3), sc(4), sy - 1, sc(4), P_IRON_DARK, 'metal');
    paintBox(sub, sc(2), sc(3), sc(2), sc(5), sc(6), sc(5), P_BRONZE_BRIGHT, 'metal');
    paintBox(sub, sc(1), sc(1), sc(1), sc(6), sc(3), sc(6), P_PATINA, 'metal');
    paintBox(sub, sc(2), 0, sc(2), sc(5), sc(2), sc(5), P_STAR_GLOW, 'emissive_rune');
    return sub;
}

function buildAstrolabeRingGrid() {
    const sx = sc(18);
    const sy = sc(8);
    const sz = sc(18);
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = (sx - 1) * 0.5;
    for (let x = 0; x < sx; x++) {
        for (let z = 0; z < sz; z++) {
            const r = Math.hypot(x - c, z - c);
            if (r >= 6.4 * S && r <= 8.2 * S) {
                paintBox(sub, x, sc(3), z, x, sc(4), z, P_BRONZE_BRIGHT, 'metal');
            }
            if (r >= 4.2 * S && r <= 5.4 * S && (Math.abs(x - c) < 1.2 * S || Math.abs(z - c) < 1.2 * S)) {
                paintBox(sub, x, sc(1), z, x, sc(6), z, P_BRONZE_MID, 'metal');
            }
        }
    }
    paintBox(sub, sc(7), sc(2), sc(7), sc(10), sc(5), sc(10), P_BRONZE_DARK, 'metal');
    return sub;
}

function buildGrappleWinchGrid() {
    const sx = sc(8);
    const sy = sc(10);
    const sz = sc(10);
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 0, sc(4), sc(4), sx - 1, sc(5), sc(5), P_IRON_DARK, 'metal');
    const c = (sy - 1) * 0.5;
    for (let y = 0; y < sy; y++) {
        for (let z = 0; z < sz; z++) {
            const r = Math.hypot(y - c, z - c);
            if (r <= 4.3 * S && r >= 2.6 * S) {
                paintBox(sub, sc(1), y, z, sc(2), y, z, P_BRONZE_BRIGHT, 'metal');
                paintBox(sub, sc(5), y, z, sc(6), y, z, P_BRONZE_BRIGHT, 'metal');
            }
            if (r <= 2.8 * S) {
                paintBox(sub, sc(2), y, z, sc(5), y, z, P_TIMBER_MID, 'wood');
            }
        }
    }
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.48,
        metalness: 0.62,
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

    // =========================================================================
    // 1. GROUNDED ABYSSAL CHASM FLOOR & THREE MEGALITHIC BRIDGE PIERS
    // =========================================================================
    paintBox(g, ENV_X0, 0, sc(12), ENV_X1, sc(1), sc(78), P_BASALT_DEEP, 'stone');

    for (const [px0, px1] of [[8, 34], [50, 83], [99, 125]]) {
        paintBox(g, sc(px0), sc(2), sc(12), sc(px1), sc(5), sc(78), deepwellStone, 'stone');
        paintBox(g, sc(px0), sc(6), sc(12), sc(px1), FLOOR1 - 1, sc(78), P_BASALT_TRIM, 'stone');
    }

    for (const [cx0, cx1] of [[35, 49], [84, 98]]) {
        paintBox(g, sc(cx0), sc(2), sc(12), sc(cx1), FLOOR1 - 1, sc(15), deepwellStone, 'stone');
        paintBox(g, sc(cx0), sc(2), sc(75), sc(cx1), FLOOR1 - 1, sc(78), deepwellStone, 'stone');
        paintBox(g, sc(cx0), FLOOR1 - 1, sc(15), sc(cx1), FLOOR1 - 1, sc(15) + 1, P_PATINA, 'metal');
        paintBox(g, sc(cx0), FLOOR1 - 1, sc(75), sc(cx1), FLOOR1 - 1, sc(75) + 1, P_PATINA, 'metal');
        paintBox(g, sc(cx0), FLOOR1 - 1, sc(22), sc(cx1), FLOOR1 - 1, sc(68), deepwellStone, 'stone');
        paintBox(g, sc(cx0), FLOOR1 - 1, sc(22), sc(cx1), FLOOR1 - 1, sc(23), P_BRONZE_MID, 'metal');
        paintBox(g, sc(cx0), FLOOR1 - 1, sc(67), sc(cx1), FLOOR1 - 1, sc(68), P_BRONZE_MID, 'metal');
    }

    // South (+Z) & North (-Z) bridgehead approach steps
    paintBox(g, sc(52), 0, sc(78), sc(81), sc(5), sc(80), deepwellStone, 'stone');
    paintBox(g, sc(52), 0, sc(80), sc(81), sc(3), sc(82), deepwellStone, 'stone');
    paintBox(g, sc(52), 0, sc(82), sc(81), sc(1), ENV_Z1, P_BASALT_TRIM, 'stone');
    paintBox(g, sc(52), 0, ENV_Z0, sc(81), sc(4), sc(12), deepwellStone, 'stone');
    for (const sx of [52, 80]) {
        paintBox(g, sc(sx), sc(2), sc(78), sc(sx + 1), FLOOR1 - 1, sc(82), P_BASALT_TRIM, 'stone');
        paintBox(g, sc(sx), FLOOR1 - 1, sc(78), sc(sx + 1), FLOOR1, sc(81), P_BRONZE_MID, 'metal');
    }

    // =========================================================================
    // 2. ARCHITECTURAL MASSING: TWIN TOWERS + CENTRAL PAVILION + RECESSED SPANS
    // =========================================================================
    const yTrim1 = sc(36);
    const yTrim2 = sc(60);
    const yTrim3 = sc(74);
    for (const [tx0Orig, tx1Orig] of [[14, 33], [100, 119]]) {
        const tx0 = sc(tx0Orig);
        const tx1 = sc(tx1Orig);
        paintBox(g, tx0, FLOOR1, BODY_Z0, tx1, yTrim3, BODY_Z1, (x, y, z) => {
            if (y <= FLOOR1 + 2 || y === yTrim1 || y === yTrim2 || y >= yTrim3 - 1) return P_BASALT_TRIM(x, y, z);
            if (y === yTrim1 + 1 || y === yTrim2 + 1 || y === yTrim3 - 2) return P_BRONZE_AGED(x, y, z);
            return deepwellStone(x, y, z);
        }, 'stone');
        clearBox(g, tx0 + sc(4), FLOOR1, sc(20), tx1 - sc(4), sc(71), sc(70));
        for (const czOrig of [14, 73]) {
            const cz = sc(czOrig);
            paintBox(g, tx0, yTrim3 + 1, cz, tx0 + sc(3), sc(78), cz + sc(3), P_BASALT_TRIM, 'stone');
            paintBox(g, tx1 - sc(3), yTrim3 + 1, cz, tx1, sc(78), cz + sc(3), P_BASALT_TRIM, 'stone');
            paintBox(g, tx0 + sc(1), sc(79), cz + sc(1), tx0 + sc(2), sc(80), cz + sc(2), P_BRONZE_BRIGHT, 'metal');
            paintBox(g, tx1 - sc(2), sc(79), cz + sc(1), tx1 - sc(1), sc(80), cz + sc(2), P_BRONZE_BRIGHT, 'metal');
        }
        const spireSteps = sc(12);
        for (let s = 0; s <= spireSteps; s++) {
            const y = sc(75) + s;
            const t = s / spireSteps;
            const ix = Math.floor(t * sc(8));
            const iz = Math.floor(t * sc(24));
            const x0 = tx0 + 2 + ix;
            const x1 = tx1 - 2 - ix;
            const z0 = sc(17) + iz;
            const z1 = sc(73) - iz;
            if (x0 > x1 || z0 > z1) break;
            const isPatinaBand = (s % 5 === 0);
            const roofFn = isPatinaBand ? P_PATINA : (s % 3 === 0 ? P_SLATE_WEATHER : (s % 2 === 0 ? P_SLATE_DARK : P_SLATE_LIGHT));
            paintBox(g, x0, y, z0, x1, y, z1, roofFn, isPatinaBand ? 'metal' : 'stone');
        }
        const midX = Math.floor((tx0 + tx1) * 0.5);
        paintBox(g, midX - 2, sc(86), sc(44), midX + 3, sc(87), sc(47), P_PATINA, 'metal');
        paintBox(g, midX - 1, sc(88), sc(45), midX + 2, sc(91), sc(46), P_BRONZE_BRIGHT, 'metal');
    }

    // 2C. Central Inverted-Spire Portal Pavilion
    paintBox(g, sc(50), FLOOR1, BODY_Z0, sc(83), PLATE, BODY_Z1, (x, y, z) => {
        if (y <= FLOOR1 + 2 || y === sc(39) || y >= PLATE - 1) return P_BASALT_TRIM(x, y, z);
        if (y === sc(40) || y === PLATE - 2) return P_BRONZE_MID(x, y, z);
        return deepwellStone(x, y, z);
    }, 'stone');
    clearBox(g, sc(54), FLOOR1, sc(20), sc(79), sc(56), sc(70));

    // 2D. Recessed Openwork Arched Bridge Spans
    for (const [sx0Orig, sx1Orig] of [[34, 49], [84, 99]]) {
        const sx0 = sc(sx0Orig);
        const sx1 = sc(sx1Orig);
        paintBox(g, sx0, FLOOR1, sc(22), sx1, sc(52), sc(68), (x, y, z) => {
            if (y === FLOOR1 || y === sc(16) || y >= sc(51)) return P_BASALT_TRIM(x, y, z);
            if (y === sc(17) || y === sc(50)) return P_PATINA(x, y, z);
            return deepwellStone(x, y, z);
        }, 'stone');
        clearBox(g, sx0 - sc(4), FLOOR1, sc(27), sx1 + sc(4), sc(47), sc(63));
        const midX = Math.floor((sx0 + sx1) * 0.5);
        for (const wz0Orig of [22, 64]) {
            const wz0 = sc(wz0Orig);
            const wz1 = sc(wz0Orig + 4);
            clearBox(g, midX - sc(4), sc(18), wz0, midX + sc(4), sc(38), wz1);
            clearBox(g, midX - sc(2), sc(39), wz0, midX + sc(2), sc(42), wz1);
            paintBox(g, midX - sc(5), sc(17), wz0, midX + sc(5), sc(18), wz1, P_BRONZE_MID, 'metal');
            const jf0 = wz0Orig === 64 ? sc(67) : sc(22);
            const jf1 = wz0Orig === 64 ? sc(68) : sc(23);
            paintBox(g, midX - sc(5), sc(18), jf0, midX - sc(5) + 1, sc(40), jf1, P_BRONZE_DARK, 'metal');
            paintBox(g, midX + sc(5) - 1, sc(18), jf0, midX + sc(5), sc(40), jf1, P_BRONZE_DARK, 'metal');
            const fz = wz0Orig === 64 ? sc(66) : sc(23);
            paintBox(g, midX - 2, sc(41), fz, midX + 2, sc(43), fz + 2, P_BRONZE_BRIGHT, 'metal');
            paintBox(g, midX - 1, sc(37), fz, midX + 1, sc(40), fz + 2, P_STAR_GLOW, 'emissive_rune');
        }
        const spanRoofSteps = sc(7);
        for (let step = 0; step <= spanRoofSteps; step++) {
            const y = sc(53) + step;
            const t = step / spanRoofSteps;
            const z0 = sc(22) + Math.floor(t * sc(14));
            const z1 = sc(68) - Math.floor(t * sc(14));
            if (z0 > z1) break;
            const isTop = step === spanRoofSteps;
            paintBox(g, sx0, y, z0, sx1, y, z1, isTop ? P_BRONZE_BRIGHT : (step % 2 === 0 ? P_SLATE_DARK : P_SLATE_LIGHT), isTop ? 'metal' : 'stone');
        }
        for (let x = sx0; x <= sx1; x++) {
            const t = (x - sx0) / (sx1 - sx0);
            const archY = Math.round(sc(58) + sc(7) * Math.sin(t * Math.PI));
            paintBox(g, x, archY, sc(43), x, archY + sc(2), sc(48), P_BASALT_TRIM, 'stone');
            paintBox(g, x, archY + sc(3), sc(44), x, archY + sc(3) + 1, sc(47), P_BRONZE_MID, 'metal');
            if (x >= midX - 1 && x <= midX + 2) {
                paintBox(g, x, sc(58), sc(44), x, archY, sc(47), P_BRONZE_DARK, 'metal');
            }
        }
    }

    // Interior star-pattern dais floor + central celestial rune core
    paintBox(g, sc(20), FLOOR1 - 1, sc(24), sc(113), FLOOR1 - 1, sc(66), (x, y, z) =>
        ((x + z) & 3) === 0 ? P_BASALT_DEEP(x, y, z) : P_BASALT_MID(x, y, z),
        'stone',
    );
    const daisCX = 66.5 * S;
    const daisCZ = 45.5 * S;
    for (let x = sc(57); x <= sc(76); x++) {
        for (let z = sc(36); z <= sc(55); z++) {
            const r = Math.hypot(x - daisCX, z - daisCZ);
            if (r >= 6.8 * S && r <= 9.0 * S) {
                g.set(x, FLOOR1 - 1, z, P_STAR_STONE(x, FLOOR1 - 1, z), 'stone');
            } else if (r >= 4.2 * S && r <= 5.4 * S) {
                g.set(x, FLOOR1 - 1, z, P_BRONZE_BRIGHT(x, FLOOR1 - 1, z), 'metal');
            }
        }
    }
    paintBox(g, sc(65), sc(5), sc(44), sc(68), FLOOR1 - 1, sc(47), P_STAR_GLOW, 'emissive_rune');

    // =========================================================================
    // 3. ARCHITECTURAL RELIEF (6.25cm) + GOTHIC PORTALS
    // =========================================================================
    const front = wallFrame(g, 'front', BODY_Z1);
    const rear = wallFrame(g, 'rear', BODY_Z0);
    const left = wallFrame(g, 'left', BODY_X0);
    const right = wallFrame(g, 'right', BODY_X1);

    // Molded plinth, belt courses & cornice dentils on Twin Towers & Central Pavilion
    for (const [st, u0, u1] of [
        [front, sc(16), sc(31)],
        [front, sc(102), sc(117)],
        [rear, sc(16), sc(31)],
        [rear, sc(102), sc(117)],
        [left, BODY_Z0 + 6, BODY_Z1 - 6],
        [right, BODY_Z0 + 6, BODY_Z1 - 6],
    ]) {
        st(u0, FLOOR1 + 2, 1, u1, FLOOR1 + 5, 1, P_BASALT_TRIM);
        st(u0, sc(36), 1, u1, sc(37), 2, P_BRONZE_AGED);
        st(u0, sc(59), 1, u1, sc(60), 2, P_BASALT_TRIM);
        for (let u = u0 + 2; u <= u1 - 2; u += 6) {
            st(u, sc(72), 1, u + 2, sc(73), 2, P_STAR_MARBLE);
        }
    }
    steppedPier(front, { center: sc(52), base: FLOOR1, spring: sc(42), half: 3, stone: P_BASALT_TRIM, trim: P_BRONZE_AGED });
    steppedPier(front, { center: sc(81), base: FLOOR1, spring: sc(42), half: 3, stone: P_BASALT_TRIM, trim: P_BRONZE_AGED });
    steppedPier(rear, { center: sc(52), base: FLOOR1, spring: sc(42), half: 3, stone: P_BASALT_TRIM, trim: P_BRONZE_AGED });
    steppedPier(rear, { center: sc(81), base: FLOOR1, spring: sc(42), half: 3, stone: P_BASALT_TRIM, trim: P_BRONZE_AGED });

    // Portal Gothic Arch Rings via ArchitecturalRelief
    archRing(front, {
        center: sc(66.5),
        spring: sc(24),
        radius: sc(11),
        thickness: 4,
        depth: 3,
        stone: P_BASALT_TRIM,
        joint: P_BRONZE_DARK,
        key: P_BRONZE_BRIGHT,
    });
    archRing(rear, {
        center: sc(66.5),
        spring: sc(24),
        radius: sc(11),
        thickness: 4,
        depth: 3,
        stone: P_BASALT_TRIM,
        joint: P_BRONZE_DARK,
        key: P_BRONZE_BRIGHT,
    });

    // Unobstructed South (+Z) & North (-Z) Gothic Portals
    clearBox(g, sc(56), FLOOR1, sc(70), sc(77), sc(35), sc(78));
    clearBox(g, sc(56), FLOOR1, sc(12), sc(77), sc(35), sc(20));
    for (const pzOrig of [76, 13]) {
        const pz = sc(pzOrig);
        paintBox(g, sc(53), FLOOR1, pz, sc(55), sc(39), pz + 2, P_BASALT_TRIM, 'stone');
        paintBox(g, sc(78), FLOOR1, pz, sc(80), sc(39), pz + 2, P_BASALT_TRIM, 'stone');
        paintBox(g, sc(53), sc(36), pz, sc(80), sc(40), pz + 2, P_BASALT_TRIM, 'stone');
        paintBox(g, sc(54), sc(36), pz, sc(79), sc(37), pz + 2, P_BRONZE_BRIGHT, 'metal');
        const gableSteps = sc(6);
        for (let s = 0; s <= gableSteps; s++) {
            const inset = Math.round((s / gableSteps) * sc(12));
            paintBox(g, sc(56) + inset, sc(41) + s, pz, sc(77) - inset, sc(41) + s, pz + 2, s === gableSteps ? P_BRONZE_BRIGHT : P_PATINA, 'metal');
        }
        paintBox(g, sc(65), sc(37), pz, sc(68), sc(39), pz + 2, P_STAR_GLOW, 'emissive_rune');
    }

    // =========================================================================
    // 4. DRAMATIC INVERTED STALACTITE-BRONZE SPIRE PENDANT
    // =========================================================================
    const spireDrop = sc(17);
    for (let dy = 0; dy <= spireDrop; dy++) {
        const y = sc(57) - dy;
        const rad = Math.max(3, Math.round(sc(7) - dy * 0.32));
        const isRing = (dy % 6 === 0);
        paintBox(
            g, sc(66) - rad, y, sc(45) - rad, sc(67) + rad, y, sc(46) + rad,
            isRing ? P_BRONZE_BRIGHT : deepwellStone,
            isRing ? 'metal' : 'stone',
        );
    }
    paintBox(g, sc(65), sc(37), sc(44), sc(68), sc(41), sc(47), P_STAR_GLOW, 'emissive_rune');

    // =========================================================================
    // 5. INTERIOR BRIDGEHEAD FURNISHINGS
    // =========================================================================
    paintBox(g, sc(22), FLOOR1, sc(54), sc(30), sc(13), sc(62), P_BASALT_DEEP, 'stone');
    paintBox(g, sc(22), FLOOR1, sc(29), sc(29), sc(11), sc(35), P_BASALT_TRIM, 'stone');
    paintBox(g, sc(102), FLOOR1, sc(42), sc(109), sc(14), sc(50), P_TIMBER_MID, 'wood');
    paintBox(g, sc(104), sc(15), sc(45), sc(107), sc(16), sc(47), P_BRONZE_BRIGHT, 'metal');
    paintBox(g, sc(101), FLOOR1, sc(23), sc(110), sc(14), sc(30), P_TIMBER_DARK, 'wood');
    paintBox(g, sc(101), sc(14), sc(23), sc(110), sc(15), sc(30), P_PATINA, 'metal');
    paintBox(g, sc(104), sc(12), sc(30), sc(107), sc(13), sc(30) + 1, P_BRONZE_BRIGHT, 'metal');

    // =========================================================================
    // 6. TOWER WINDOW EMBRASURES & BRIGHT SIDE-FACADE LIGHTING
    // =========================================================================
    for (const cxOrig of [24, 109]) {
        const cx = sc(cxOrig);
        clearBox(g, cx - sc(3), sc(24), sc(72), cx + sc(3), sc(40), BODY_Z1);
        paintBox(g, cx - sc(4), sc(23), sc(75), cx + sc(4), sc(23) + 1, sc(77), P_BRONZE_MID, 'metal');
        paintBox(g, cx - sc(1), sc(41), sc(75), cx + sc(1), sc(43), sc(77), P_STAR_GLOW, 'emissive_rune');
        clearBox(g, cx - sc(3), sc(24), BODY_Z0, cx + sc(3), sc(40), sc(18));
        paintBox(g, cx - sc(4), sc(23), sc(13), cx + sc(4), sc(23) + 1, sc(15), P_BRONZE_MID, 'metal');
        paintBox(g, cx - sc(1), sc(41), sc(13), cx + sc(1), sc(43), sc(15), P_STAR_GLOW, 'emissive_rune');
    }

    for (const isEast of [false, true]) {
        const wx0 = isEast ? sc(115) : BODY_X0;
        const wx1 = isEast ? BODY_X1 : sc(18);
        const outX = isEast ? BODY_X1 : sc(13);
        const bracketX0 = isEast ? BODY_X1 : sc(12);
        const bracketX1 = isEast ? sc(121) : BODY_X0;

        clearBox(g, wx0, sc(22), sc(41), wx1, sc(40), sc(49));
        clearBox(g, wx0, sc(51), sc(41), wx1, sc(63), sc(49));
        paintBox(g, bracketX0, sc(21), sc(40), bracketX1, sc(22), sc(50), P_BRONZE_MID, 'metal');
        paintBox(g, bracketX0, sc(50), sc(40), bracketX1, sc(51), sc(50), P_BRONZE_MID, 'metal');
        paintBox(g, outX, sc(41), sc(44), outX + 2, sc(43), sc(47), P_STAR_GLOW, 'emissive_rune');

        const coreX = isEast ? sc(116) : sc(16);
        paintBox(g, coreX, sc(51), sc(44), coreX + 2, sc(52), sc(46), P_IRON_DARK, 'metal');
        paintBox(g, coreX, sc(53), sc(43), coreX + 2, sc(59), sc(47), P_AMBER_LAMP, 'emissive_glow');
        paintBox(g, coreX, sc(60), sc(44), coreX + 2, sc(63), sc(46), P_IRON_DARK, 'metal');

        paintBox(g, bracketX0, sc(64), sc(43), bracketX1, sc(64) + 1, sc(48), P_IRON_DARK, 'metal');
        paintBox(g, bracketX0, sc(65), sc(44), bracketX1, sc(67), sc(47), P_AMBER_LAMP, 'emissive_glow');
        paintBox(g, bracketX0, sc(68), sc(43), bracketX1, sc(69), sc(48), P_BRONZE_BRIGHT, 'metal');

        for (const rzOrig of [26, 62]) {
            const rz = sc(rzOrig);
            const rz1 = sc(rzOrig + 2);
            paintBox(g, bracketX0, sc(16), rz, bracketX1, sc(18), rz1, P_BRONZE_DARK, 'metal');
            paintBox(g, bracketX0, sc(19), rz, bracketX1, sc(27), rz1, P_STAR_GLOW, 'emissive_rune');
            paintBox(g, bracketX0, sc(28), rz, bracketX1, sc(30), rz1, P_BRONZE_BRIGHT, 'metal');

            paintBox(g, bracketX0, sc(42), rz, bracketX1, sc(44), rz1, P_BRONZE_DARK, 'metal');
            paintBox(g, bracketX0, sc(45), rz, bracketX1, sc(51), rz1, P_STAR_GLOW, 'emissive_rune');
            paintBox(g, bracketX0, sc(52), rz, bracketX1, sc(54), rz1, P_BRONZE_BRIGHT, 'metal');
        }
    }

    // =========================================================================
    // 7. CENTRAL GOTHIC VAULTED ROOF & HIGH 4-WAY LANTERN SPIRE
    // =========================================================================
    const vaultSteps = sc(11);
    for (let step = 0; step <= vaultSteps; step++) {
        const y = sc(61) + step;
        const t = step / vaultSteps;
        const z0 = sc(16) + Math.floor(t * sc(22));
        const z1 = sc(74) - Math.floor(t * sc(22));
        if (z0 > z1) break;
        const isPat = (step % 5 === 0);
        paintBox(
            g, sc(50), y, z0, sc(83), y, z1,
            isPat ? P_PATINA : (step % 3 === 0 ? P_SLATE_WEATHER : (step % 2 === 0 ? P_SLATE_DARK : P_SLATE_LIGHT)),
            isPat ? 'metal' : 'stone',
        );
    }

    paintBox(g, sc(56), sc(70), sc(35), sc(77), sc(82), sc(56), deepwellStone, 'stone');
    paintBox(g, sc(56), sc(70), sc(35), sc(77), sc(71), sc(56), P_BRONZE_MID, 'metal');
    paintBox(g, sc(56), sc(81), sc(35), sc(77), sc(82), sc(56), P_BRONZE_BRIGHT, 'metal');
    clearBox(g, sc(60), sc(72), sc(39), sc(73), sc(80), sc(52));
    clearBox(g, sc(62), sc(72), sc(52), sc(71), sc(80), sc(56));
    clearBox(g, sc(62), sc(72), sc(35), sc(71), sc(80), sc(39));
    clearBox(g, sc(56), sc(72), sc(41), sc(60), sc(80), sc(50));
    clearBox(g, sc(73), sc(72), sc(41), sc(77), sc(80), sc(50));
    paintBox(g, sc(64), sc(71), sc(43), sc(69), sc(76), sc(48), P_AMBER_LAMP, 'emissive_glow');
    paintBox(g, sc(64), sc(77), sc(43), sc(69), sc(80), sc(48), P_STAR_GLOW, 'emissive_rune');
    for (const [fxOrig, fzOrig] of [[56, 35], [76, 35], [56, 55], [76, 55]]) {
        const fx = sc(fxOrig);
        const fz = sc(fzOrig);
        paintBox(g, fx, sc(83), fz, fx + 2, sc(85), fz + 2, P_STAR_GLOW, 'emissive_rune');
        paintBox(g, fx, sc(86), fz, fx + 2, sc(86) + 1, fz + 2, P_BRONZE_BRIGHT, 'metal');
    }

    const pinnacleSteps = sc(9);
    for (let s = 0; s <= pinnacleSteps; s++) {
        const y = sc(83) + s;
        const inset = Math.round((s / pinnacleSteps) * sc(9));
        const x0 = sc(56) + inset;
        const x1 = sc(77) - inset;
        const z0 = sc(35) + inset;
        const z1 = sc(56) - inset;
        if (x0 > x1 || z0 > z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, (s & 1) === 0 ? P_PATINA : P_BRONZE_MID, 'metal');
    }
    paintBox(g, sc(65), sc(92), sc(44), sc(68), sc(93), sc(47), P_STAR_GLOW, 'emissive_rune');
    paintBox(g, sc(66), sc(94), sc(45), sc(67), sc(95), sc(46), P_BRONZE_BRIGHT, 'metal');

    // =========================================================================
    // 8. STEPPED EXTERIOR BUTTRESSES & BALUSTRADE BEACON LAMPS
    // =========================================================================
    const buttresses = [
        [10, 14, 72, 77],
        [119, 123, 72, 77],
        [10, 14, 13, 18],
        [119, 123, 13, 18],
        [49, 53, 75, 78],
        [80, 84, 75, 78],
        [49, 53, 12, 15],
        [80, 84, 12, 15],
    ];
    for (const [bx0, bx1, bz0, bz1] of buttresses) {
        paintBox(g, sc(bx0), FLOOR1, sc(bz0), sc(bx1), sc(32), sc(bz1), deepwellStone, 'stone');
        paintBox(g, sc(bx0), sc(33), sc(bz0), sc(bx1), sc(34), sc(bz1), P_BRONZE_MID, 'metal');
        paintBox(g, sc(bx0 + 1), sc(35), sc(bz0), sc(bx1 - 1), sc(56), sc(bz1), deepwellStone, 'stone');
        paintBox(g, sc(bx0 + 1), sc(57), sc(bz0), sc(bx1 - 1), sc(58), sc(bz1), P_PATINA, 'metal');
    }

    const lamps = [
        [50, 26, 78, 76, 79],
        [81, 26, 78, 76, 79],
        [50, 26, 11, 11, 14],
        [81, 26, 11, 11, 14],
    ];
    for (const [lx, ly, lz, bz0, bz1] of lamps) {
        paintBox(g, sc(lx), sc(ly - 2), sc(bz0), sc(lx + 2), sc(ly - 1), sc(bz1), P_IRON_DARK, 'metal');
        paintBox(g, sc(lx), sc(ly), sc(lz), sc(lx + 2), sc(ly + 2), sc(lz + 2), P_AMBER_LAMP, 'emissive_glow');
        paintBox(g, sc(lx), sc(ly + 3), sc(lz), sc(lx + 2), sc(ly + 3) + 1, sc(lz + 2), P_BRONZE_BRIGHT, 'metal');
    }

    // 9. Banner Mounting Crossbars
    for (const bx of [51, 82]) {
        paintBox(g, sc(bx - 4), sc(54), BODY_Z1, sc(bx + 4), sc(55), sc(78), P_BRONZE_BRIGHT, 'metal');
        paintBox(g, sc(bx - 4), sc(54), sc(12), sc(bx + 4), sc(55), BODY_Z0, P_BRONZE_BRIGHT, 'metal');
    }
    for (const bx of [24, 109]) {
        paintBox(g, sc(bx - 4), sc(67), BODY_Z1, sc(bx + 4), sc(68), sc(78), P_PATINA, 'metal');
    }

    // 10. Twin Chasm Pier Water Spouts
    paintBox(g, sc(33), FLOOR1, sc(70), sc(35), sc(15), sc(72), P_BASALT_DEEP, 'stone');
    paintBox(g, sc(33), sc(13), sc(70), sc(36), sc(15), sc(72), P_PATINA, 'metal');
    paintBox(g, sc(98), FLOOR1, sc(70), sc(100), sc(15), sc(72), P_BASALT_DEEP, 'stone');
    paintBox(g, sc(97), sc(13), sc(70), sc(100), sc(15), sc(72), P_PATINA, 'metal');

    return g;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_chasm_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 3983,
    spillRimY: 0.65,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_chasm_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.4562,
          y: 0.65,
          z: -0.0625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.6,
      }),
      Object.freeze({
        id: "west_chasm_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.4562,
          y: 0.8,
          z: -2.8625,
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
  Object.freeze({
    id: "east_chasm_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 3983,
    spillRimY: 0.65,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_chasm_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.4438,
          y: 0.65,
          z: -0.0625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.6,
      }),
      Object.freeze({
        id: "east_chasm_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.4438,
          y: 0.8,
          z: -2.8625,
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
    id: "west_chasm_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.4562,
      y: 0.9,
      z: -0.0625,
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
    const pendulumGrid = buildPendulumGrid();
    const astrolabeGrid = buildAstrolabeRingGrid();
    const winchGrid = buildGrappleWinchGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(pendulumGrid, PENDULUM_NODE);
    effectiveCtx?.inspectGrid?.(astrolabeGrid, ASTROLABE_NODE);
    effectiveCtx?.inspectGrid?.(winchGrid, WINCH_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.3,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        clothParts,
        kineticParts,
    });

    attachKineticChild(handle, PENDULUM_NODE, pendulumGrid, [wx(66.5), wy(25), wz(45.5)], [wx(66.5), wy(37), wz(45.5)], lodLevel);
    attachKineticChild(handle, ASTROLABE_NODE, astrolabeGrid, [wx(66.5), wy(36), wz(45.5)], [wx(66.5), wy(40), wz(45.5)], lodLevel);
    attachKineticChild(handle, WINCH_NODE, winchGrid, [wx(26), wy(14), wz(58)], [wx(26), wy(19), wz(58)], lodLevel);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,9.625,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.75,"hz":3.05,"floorY":0,"ceiling":8.1813}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
