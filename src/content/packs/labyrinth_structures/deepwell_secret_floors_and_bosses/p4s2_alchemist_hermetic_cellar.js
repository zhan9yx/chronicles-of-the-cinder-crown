/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_alchemist_hermetic_cellar.js
 * Phase 4 (Wave P4B29) Building Upgrade (Unified Variant B 0.0625m Architectural Relief Upgrade):
 * `c9_dws_enc_alchemist_hermetic_cellar` (古炼金密封窖 / Ancient Alchemist Hermetic Stone Cellar).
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

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_alchemist_hermetic_cellar';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_enc_alchemist_hermetic_cellar',
    name: '古炼金密封窖',
    nameEn: 'Ancient Alchemist Hermetic Stone Cellar',
    lore: '铅条封缝的恒温半地下炼金储藏石窖，石台整齐码放未开封的青玉药瓶与蒸馏铜釜，空气全无腐败霉味。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_alchemist_cellar',
    tags: Object.freeze(['labyrinth_structures', 'c9_lost_enclave', 'alchemist_cellar', 'hermetic_vault']),
});

const VS = 0.0625;
const GRID_W = 196;
const GRID_H = 138;
const GRID_D = 166;

// Exact occupied footprint envelope: X = 16..178 (10.1875m), Z = 16..149 (8.375m)
const ENV_X0 = 16;
const ENV_X1 = 178;
const ENV_Z0 = 16;
const ENV_Z1 = 149;
const BODY_X0 = 26;
const BODY_X1 = 162;
const BODY_Z0 = 26;
const BODY_Z1 = 134;
const GRADE = 0;
const FLOOR1 = 8;
const PLATE = 74;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 97.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 83.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const WHEEL_NODE = 'cellar_hermetic_hatch_wheel';
const ORRERY_NODE = 'cellar_alembic_orrery';
const SIGN_NODE = 'cellar_apothecary_sign';

const PALETTE = Object.freeze({
    basaltDeep: 0x20252f,
    stoneSlate: 0x272e3a,
    stoneDark: 0x2e3542,
    stoneCool: 0x394252,
    stoneMid: 0x434c5c,
    stoneWarm: 0x505968,
    stoneLight: 0x5c677a,
    stoneTrim: 0x7c8799,
    leadSeam: 0x181c24,
    mossDeep: 0x2c4a3a,
    mossDamp: 0x3f664d,
    domeSlate: 0x232d3f,
    domeMid: 0x303d54,
    domeEdge: 0x455570,
    ironDark: 0x1b2028,
    ironMid: 0x343c4a,
    copperDark: 0x995026,
    copperBright: 0xc9733b,
    copperPatina: 0x3b7d73,
    copperPatinaLt: 0x539c8e,
    brassGold: 0xd8a94a,
    timberDark: 0x3a261b,
    timberMid: 0x5c3e2c,
    curtainPlum: 0x562b5c,
    chartIndigo: 0x2a3660,
    potionEmerald: 0x34e095,
    potionRuby: 0xeb4666,
    lampAmber: 0xffc04d,
    runeCyan: 0x4de2ff,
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
    shortName: 'alchemist_hermetic_cellar',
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
        x: wx(93.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((29 * VS).toFixed(4)),
        heightMeters: Number((42 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'hermetic_alembic_vault',
            name: '铅封恒温炼金主窖室',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(35),
                maxX: wx(152),
                minZ: wz(35),
                maxZ: wz(125),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_alchemist_cellar',
    storageProfile: Object.freeze({
        kind: 'hermetic_elixir_vault',
        slots: 18,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_cellar_door', '南侧青铜铆接密封拱门', [wx(93.5), wy(FLOOR1), wz(144)], [wx(93.5), wy(FLOOR1), wz(134)], [wx(93.5), wy(FLOOR1), wz(118)]),
        makeSocket('sock_hermetic_wheel', '门侧黄铜气密手轮', [wx(70), wy(FLOOR1), wz(142)], [wx(70), wy(29), wz(136)], [wx(70), wy(FLOOR1), wz(146)], WHEEL_NODE),
        makeSocket('sock_alembic_furnace', '西北蒸馏铜釜炼金炉', [wx(74), wy(FLOOR1), wz(61)], [wx(61), wy(22), wz(54)], [wx(77), wy(FLOOR1), wz(67)]),
        makeSocket('sock_alembic_orrery', '中央悬垂炼金浑仪环', [wx(93.5), wy(FLOOR1), wz(96)], [wx(93.5), wy(32), wz(83)], [wx(93.5), wy(FLOOR1), wz(102)], ORRERY_NODE),
        makeSocket('sock_alchemist_stool', '东北炼金书案木凳', [wx(122), wy(FLOOR1), wz(64)], [wx(130), wy(14), wz(56)], [wx(118), wy(FLOOR1), wz(67)]),
        makeSocket('sock_elixir_chest', '东侧铅封药剂储藏箱', [wx(125), wy(FLOOR1), wz(99)], [wx(138), wy(18), wz(99)], [wx(122), wy(FLOOR1), wz(102)]),
        makeSocket('sock_apothecary_sign', '前檐悬垂炼金釜铭牌', [wx(122), wy(FLOOR1), wz(144)], [wx(122), wy(40), wz(139)], [wx(122), wy(FLOOR1), wz(147)], SIGN_NODE),
        makeSocket('sock_condenser_trough', '东侧冷凝石槽蓄水池', [wx(171), wy(FLOOR1), wz(109)], [wx(171), wy(10), wz(102)], [wx(171), wy(FLOOR1), wz(112)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 0.48,
        pivot: Object.freeze([wx(70), wy(30), wz(136)]),
    }),
    Object.freeze({
        node: ORRERY_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.72,
        pivot: Object.freeze([wx(93.5), wy(50), wz(83)]),
    }),
    Object.freeze({
        node: SIGN_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.16,
        speed: 1.25,
        pivot: Object.freeze([wx(122), wy(53), wz(139)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_cellar_main',
            kind: 'door',
            socket: 'sock_cellar_door',
            at: Object.freeze([wx(93.5), wy(29), wz(134)]),
        }),
        Object.freeze({
            id: 'control_hermetic_wheel',
            kind: 'control',
            socket: 'sock_hermetic_wheel',
            node: WHEEL_NODE,
            at: Object.freeze([wx(70), wy(30), wz(136)]),
        }),
        Object.freeze({
            id: 'control_alembic_orrery',
            kind: 'control',
            socket: 'sock_alembic_orrery',
            node: ORRERY_NODE,
            at: Object.freeze([wx(93.5), wy(50), wz(83)]),
        }),
        Object.freeze({
            id: 'control_apothecary_sign',
            kind: 'control',
            socket: 'sock_apothecary_sign',
            node: SIGN_NODE,
            at: Object.freeze([wx(122), wy(40), wz(139)]),
        }),
        Object.freeze({
            id: 'station_alembic_furnace',
            kind: 'station',
            domain: 'alchemy',
            socket: 'sock_alembic_furnace',
            at: Object.freeze([wx(61), wy(22), wz(54)]),
        }),
        Object.freeze({
            id: 'seat_alchemist_stool',
            kind: 'seat',
            socket: 'sock_alchemist_stool',
            at: Object.freeze([wx(130), wy(14), wz(56)]),
        }),
        Object.freeze({
            id: 'storage_hermetic_elixir_vault',
            kind: 'storage',
            slots: 18,
            accepts: Object.freeze(['potion', 'reagent', 'herb', 'crystal']),
            socket: 'sock_elixir_chest',
            at: Object.freeze([wx(138), wy(18), wz(99)]),
        }),
        Object.freeze({
            id: 'water_condenser_trough',
            kind: 'water',
            socket: 'sock_condenser_trough',
            at: Object.freeze([wx(171), wy(8), wz(82)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(50.5), wy(34), wz(133)]), size: Object.freeze([0.85, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0x72c8a4, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(136.5), wy(34), wz(133)]), size: Object.freeze([0.85, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0x72c8a4, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(61.5), wy(35), wz(27)]), size: Object.freeze([0.9, 1.1]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(125.5), wy(35), wz(27)]), size: Object.freeze([0.9, 1.1]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(27), wy(35), wz(83)]), size: Object.freeze([0.9, 1.15]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x72c8a4, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(160), wy(42), wz(83)]), size: Object.freeze([0.85, 1.0]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x72c8a4, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(93.5), wy(115), wz(98)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(93.5), wy(115), wz(62)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd27a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(112), wy(115), wz(80)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd27a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(75), wy(115), wz(80)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd27a, opacity: 0.5 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(72), wy(56), wz(137)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.curtainPlum, pin: 'top', amplitude: 0.07, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([wx(115), wy(56), wz(137)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.curtainPlum, pin: 'top', amplitude: 0.07, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([wx(77), wy(54), wz(23.5)]), size: Object.freeze([0.85, 1.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.chartIndigo, pin: 'top', amplitude: 0.07, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([wx(110), wy(54), wz(23.5)]), size: Object.freeze([0.85, 1.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.chartIndigo, pin: 'top', amplitude: 0.07, phase: 3.1 }),
]);



function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function cellarStoneTone(x, y, z, allowMoss = false) {
    const course = Math.floor(y / 5);
    const shift = (course & 1) * 5;
    const brickX = Math.floor((x + shift) / 10);
    const brickZ = Math.floor((z + shift) / 10);
    const h = hash3(brickX, course, brickZ);
    const jointY = (y % 5) === 0;
    const jointX = ((x + shift) % 10) === 0;
    const jointZ = ((z + shift) % 10) === 0;
    if (allowMoss && y <= 26 && h < 44) {
        return h < 22 ? PALETTE.mossDeep : PALETTE.mossDamp;
    }
    if (jointY && (h & 3) === 0) return PALETTE.basaltDeep;
    if ((jointX || jointZ) && (h & 7) === 1) return PALETTE.basaltDeep;
    if (h < 38) return PALETTE.basaltDeep;
    if (h < 76) return PALETTE.stoneSlate;
    if (h < 118) return PALETTE.stoneDark;
    if (h < 160) return PALETTE.stoneCool;
    if (h < 200) return PALETTE.stoneMid;
    if (h < 230) return PALETTE.stoneWarm;
    return PALETTE.stoneLight;
}

const _PAINTER_CACHE = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = surface + ':' + hex;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    return fn(x, y, z);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    const quant = (surface === 'ashlar' || surface === 'tile') && matKey !== 'emissive_glow' && matKey !== 'emissive_rune';
    const ix0 = Math.max(0, Math.min(x0, x1));
    const ix1 = Math.min(g.dimX - 1, Math.max(x0, x1));
    const iy0 = Math.max(0, Math.min(y0, y1));
    const iy1 = Math.min(g.dimY - 1, Math.max(y0, y1));
    const iz0 = Math.max(0, Math.min(z0, z1));
    const iz1 = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let x = ix0; x <= ix1; x++) {
        const sx = quant ? (x & ~1) : x;
        for (let y = iy0; y <= iy1; y++) {
            const sy = quant ? (y & ~1) : y;
            for (let z = iz0; z <= iz1; z++) {
                const sz = quant ? (z & ~1) : z;
                g.set(x, y, z, evalPaint(surface, fn ? fn(sx, sy, sz) : colorOrFn, sx, sy, sz), matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    g.clearBox(
        Math.max(0, Math.min(x0, x1)),
        Math.max(0, Math.min(y0, y1)),
        Math.max(0, Math.min(z0, z1)),
        Math.min(g.dimX - 1, Math.max(x0, x1)),
        Math.min(g.dimY - 1, Math.max(y0, y1)),
        Math.min(g.dimZ - 1, Math.max(z0, z1)),
    );
}

function buildHatchWheelGrid() {
    const sx = 19;
    const sy = 19;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 9.0;
    for (let x = 0; x < sx; x++) {
        for (let y = 0; y < sy; y++) {
            const dx = x - c;
            const dy = y - c;
            const r = Math.hypot(dx, dy);
            if (r <= 2.9) {
                paintBox(sub, x, y, 0, x, y, 5, 'metal', PALETTE.ironDark, 'metal');
            } else if (r >= 6.4 && r <= 8.9) {
                paintBox(sub, x, y, 1, x, y, 4, 'metal', PALETTE.brassGold, 'metal');
            } else if (r < 6.4 && (Math.abs(dx) < 1.3 || Math.abs(dy) < 1.3)) {
                paintBox(sub, x, y, 2, x, y, 3, 'metal', PALETTE.copperBright, 'metal');
            }
        }
    }
    return sub;
}

function buildOrreryGrid() {
    const sx = 26;
    const sy = 16;
    const sz = 26;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const cx = 12.5;
    const cz = 12.5;
    paintBox(sub, 11, 0, 11, 14, 15, 14, 'metal', PALETTE.brassGold, 'metal');
    for (let x = 0; x < sx; x++) {
        for (let z = 0; z < sz; z++) {
            const r = Math.hypot(x - cx, z - cz);
            if (r >= 8.8 && r <= 11.5) {
                paintBox(sub, x, 6, z, x, 9, z, 'metal', PALETTE.copperBright, 'metal');
            }
            if (r <= 8.8 && (Math.abs(x - cx) < 1.4 || Math.abs(z - cz) < 1.4)) {
                paintBox(sub, x, 6, z, x, 9, z, 'metal', PALETTE.brassGold, 'metal');
            }
        }
    }
    paintBox(sub, 10, 5, 10, 15, 10, 15, 'tile', PALETTE.potionEmerald, 'emissive_rune');
    return sub;
}

function buildApothecarySignGrid() {
    const sx = 16;
    const sy = 16;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 3, 13, 2, 5, 15, 3, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 10, 13, 2, 12, 15, 3, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 2, 0, 2, 13, 12, 3, 'timber', PALETTE.timberDark, 'timber');
    paintBox(sub, 0, 0, 2, 1, 12, 3, 'metal', PALETTE.ironMid, 'metal');
    paintBox(sub, 14, 0, 2, 15, 12, 3, 'metal', PALETTE.ironMid, 'metal');
    paintBox(sub, 5, 2, 1, 10, 7, 4, 'metal', PALETTE.copperBright, 'metal');
    paintBox(sub, 6, 8, 1, 9, 10, 4, 'metal', PALETTE.brassGold, 'metal');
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

    const frontStamp = wallFrame(g, 'front', BODY_Z1);
    const rearStamp = wallFrame(g, 'rear', BODY_Z0);
    const leftStamp = wallFrame(g, 'left', BODY_X0);
    const rightStamp = wallFrame(g, 'right', BODY_X1);

    const trimPaint = paint('ashlar', PALETTE.stoneTrim);
    const darkPaint = paint('ashlar', PALETTE.basaltDeep);
    const brassPaint = paint('metal', PALETTE.brassGold);
    const patinaPaint = paint('metal', PALETTE.copperPatina);

    // 1. Grounded lead-sealed basalt ashlar plinth (y = 0..7, X = 16..168, Z = 19..141)
    paintBox(g, 16, 0, 19, 168, 7, 141, 'ashlar', (x, y, z) => {
        if (y === 7 && (x === 16 || x === 168 || z === 19 || z === 141)) return PALETTE.stoneTrim;
        if (y === 3 && (x === 16 || x === 168 || z === 19 || z === 141)) return PALETTE.leadSeam;
        if (y === 0) return PALETTE.basaltDeep;
        return cellarStoneTone(x, y, z, true);
    }, 'ashlar');
    // South entry stairs & landing (z = 141..149) + North rear apron (z = 16..19)
    paintBox(g, 74, 0, 141, 114, 5, 146, 'ashlar', (x, y, z) => (y === 5 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 74, 0, 146, 114, 2, 149, 'ashlar', (x, y, z) => (y === 2 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 74, 0, 16, 114, 5, 19, 'ashlar', (x, y, z) => (y === 5 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    // Flanking carved stone stair cheek walls with brass cap rivets
    for (const sx of [72, 115]) {
        paintBox(g, sx, 0, 141, sx + 1, 8, 147, 'ashlar', PALETTE.stoneDark, 'ashlar');
        paintBox(g, sx, 9, 141, sx + 1, 10, 147, 'metal', PALETTE.copperPatina, 'metal');
    }

    // 2. Main Hermetic Cellar Masonry Walls (X = 26..162, Z = 26..134, Y = 8..73)
    paintBox(g, BODY_X0, 8, BODY_Z0, BODY_X1, 73, BODY_Z1, 'ashlar', (x, y, z) => {
        if (y === 8 || y === 9) return PALETTE.basaltDeep;
        if (y === 11 || y === 42 || y === 71 || y === 73) return PALETTE.stoneTrim;
        if (y === 26 || y === 58) return PALETTE.leadSeam;
        return cellarStoneTone(x, y, z, y < 26);
    }, 'ashlar');

    // Horizontal projecting stone belt-course & riveted lead/copper frieze bands around all 4 facades
    paintBox(g, BODY_X0 - 2, 11, BODY_Z0 - 2, BODY_X1 + 2, 13, BODY_Z1 + 2, 'ashlar', (x, y, z) =>
        (x <= BODY_X0 - 1 || x >= BODY_X1 + 1 || z <= BODY_Z0 - 1 || z >= BODY_Z1 + 1) ? PALETTE.stoneDark : PALETTE.stoneMid,
        'ashlar',
    );
    // Copper-patina & iron lead-seal horizontal piping band at y = 58..59 on all 4 exterior faces
    for (let x = BODY_X0; x <= BODY_X1; x++) {
        const tone = (x % 9 === 0) ? PALETTE.brassGold : PALETTE.copperPatina;
        g.set(x, 58, BODY_Z1 + 1, evalPaint('metal', tone, x, 58, BODY_Z1 + 1), 'metal');
        g.set(x, 58, BODY_Z0 - 1, evalPaint('metal', tone, x, 58, BODY_Z0 - 1), 'metal');
    }
    for (let z = BODY_Z0; z <= BODY_Z1; z++) {
        const tone = (z % 9 === 0) ? PALETTE.brassGold : PALETTE.copperPatina;
        g.set(BODY_X0 - 1, 58, z, evalPaint('metal', tone, BODY_X0 - 1, 58, z), 'metal');
        g.set(BODY_X1 + 1, 58, z, evalPaint('metal', tone, BODY_X1 + 1, 58, z), 'metal');
    }
    // Carved stone corbel dentils right beneath the eaves (y = 69..72) on all 4 sides
    for (let x = BODY_X0 + 3; x <= BODY_X1 - 3; x += 6) {
        paintBox(g, x, 69, BODY_Z1 + 1, x + 2, 72, BODY_Z1 + 2, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, x, 69, BODY_Z0 - 2, x + 2, 72, BODY_Z0 - 1, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    }
    for (let z = BODY_Z0 + 3; z <= BODY_Z1 - 3; z += 6) {
        paintBox(g, BODY_X0 - 2, 69, z, BODY_X0 - 1, 72, z + 2, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, BODY_X1 + 1, 69, z, BODY_X1 + 2, 72, z + 2, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    }

    // Hollow walkable interior vault (X = 35..152, Z = 35..125, Y = 8..67)
    clearBox(g, 35, 8, 35, 152, 67, 125);

    // Interior floor paving + inlaid brass transmutation ring + glowing rune core
    paintBox(g, 35, 7, 35, 152, 7, 125, 'ashlar', (x, y, z) =>
        ((x + z) & 3) === 0 ? PALETTE.basaltDeep : PALETTE.stoneMid,
        'ashlar',
    );
    for (let x = 78; x <= 109; x++) {
        for (let z = 69; z <= 99; z++) {
            const r = Math.hypot(x - 93.5, z - 84);
            if (r >= 12.0 && r <= 14.8) {
                g.set(x, 7, z, evalPaint('metal', PALETTE.brassGold, x, 7, z), 'metal');
            }
        }
    }
    paintBox(g, 91, 7, 81, 96, 8, 86, 'tile', PALETTE.runeCyan, 'emissive_rune');

    // 3. Unobstructed South Main Portal (X = 80..107, Y = 8..51, Z = 125..136) + ArchitecturalRelief archRing
    clearBox(g, 80, 8, 125, 107, 51, 136);
    paintBox(g, 75, 8, 135, 79, 54, 137, 'ashlar', (x, y, z) => (y % 6 === 0 ? PALETTE.stoneDark : PALETTE.stoneTrim), 'ashlar');
    paintBox(g, 108, 8, 135, 112, 54, 137, 'ashlar', (x, y, z) => (y % 6 === 0 ? PALETTE.stoneDark : PALETTE.stoneTrim), 'ashlar');
    paintBox(g, 75, 53, 135, 112, 57, 137, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 77, 53, 137, 110, 54, 137, 'metal', PALETTE.copperPatina, 'metal');
    paintBox(g, 77, 56, 137, 110, 56, 137, 'metal', PALETTE.brassGold, 'metal');
    archRing(frontStamp, {
        center: 94,
        spring: 51,
        radius: 14,
        thickness: 3,
        depth: 3,
        stone: trimPaint,
        joint: darkPaint,
        key: brassPaint,
    });
    // Emerald transmutation keystone over portal
    paintBox(g, 91, 54, 136, 96, 58, 138, 'tile', PALETTE.potionEmerald, 'emissive_rune');
    // Hermetic handwheel mounting pier (west of portal at x = 69..72, y = 26..35, z = 134..136)
    paintBox(g, 69, 26, 134, 72, 35, 136, 'metal', PALETTE.ironMid, 'metal');

    // 4. Interior Alchemy Furnishings (grounded to y = 8 floor)
    // 4a. Northwest Copper Alembic Furnace & Firebox (x = 38..66, z = 38..64)
    paintBox(g, 38, 8, 38, 66, 22, 64, 'ashlar', (x, y, z) => cellarStoneTone(x, y, z, false), 'ashlar');
    paintBox(g, 53, 11, 61, 58, 16, 64, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 43, 23, 43, 61, 37, 59, 'metal', (x, y, z) => (y >= 34 ? PALETTE.copperPatina : PALETTE.copperBright), 'metal');
    paintBox(g, 48, 38, 48, 56, 46, 54, 'metal', PALETTE.brassGold, 'metal');
    // Overhead copper vapor condenser pipe running from alembic to east wall
    paintBox(g, 53, 46, 51, 55, 54, 53, 'metal', PALETTE.copperBright, 'metal');
    paintBox(g, 53, 53, 51, 152, 55, 53, 'metal', PALETTE.copperPatina, 'metal');
    paintBox(g, 150, 27, 51, 152, 53, 82, 'metal', PALETTE.copperPatina, 'metal');

    // 4b. West Stone Apothecary Shelf & Glowing Elixir Flasks (x = 37..50, z = 86..117)
    paintBox(g, 37, 8, 86, 50, 19, 117, 'ashlar', PALETTE.stoneMid, 'ashlar');
    paintBox(g, 37, 19, 86, 50, 20, 117, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 40, 21, 91, 44, 24, 95, 'tile', PALETTE.potionEmerald, 'emissive_rune');
    paintBox(g, 40, 21, 105, 44, 24, 109, 'tile', PALETTE.potionRuby, 'emissive_glow');

    // 4c. East Hermetic Lead-Lined Elixir Vault Chest & Reagent Rack (x = 134..150, z = 83..115)
    paintBox(g, 134, 8, 93, 149, 19, 106, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 134, 19, 93, 149, 21, 106, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 138, 16, 98, 141, 18, 101, 'metal', PALETTE.brassGold, 'metal');
    // Illuminated interior potion vitrine behind East window so night glow radiates outward
    paintBox(g, 150, 8, 75, 152, 32, 91, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 150, 33, 78, 153, 40, 88, 'tile', PALETTE.potionEmerald, 'emissive_rune');

    // 4d. Northeast Alchemist's Study Desk & Stool (x = 123..147, z = 38..59)
    paintBox(g, 131, 8, 38, 147, 19, 51, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 126, 8, 54, 133, 14, 61, 'timber', PALETTE.timberDark, 'timber');

    // 5. Arched Stone-Framed Window Embrasures on all 4 facades (matching 6 lower glassPanes)
    // South windows (cx = 50, 136)
    for (const cx of [50, 136]) {
        clearBox(g, cx - 5, 26, 128, cx + 6, 42, 135);
        paintBox(g, cx - 6, 24, 133, cx + 7, 25, 137, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 6, 43, 133, cx + 7, 45, 137, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 6, 26, 135, cx - 6, 42, 136, 'ashlar', PALETTE.stoneLight, 'ashlar');
        paintBox(g, cx + 7, 26, 135, cx + 7, 42, 136, 'ashlar', PALETTE.stoneLight, 'ashlar');
        archRing(frontStamp, { center: cx, spring: 42, radius: 7, thickness: 2, depth: 2, stone: trimPaint, joint: darkPaint, key: brassPaint });
        paintBox(g, cx - 2, 27, 126, cx + 2, 32, 128, 'tile', PALETTE.potionEmerald, 'emissive_rune');
    }
    // North windows (cx = 61, 125)
    for (const cx of [61, 125]) {
        clearBox(g, cx - 5, 27, 25, cx + 6, 43, 32);
        paintBox(g, cx - 6, 25, 23, cx + 7, 26, 27, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 6, 44, 23, cx + 7, 46, 27, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 6, 27, 24, cx - 6, 43, 25, 'ashlar', PALETTE.stoneLight, 'ashlar');
        paintBox(g, cx + 7, 27, 24, cx + 7, 43, 25, 'ashlar', PALETTE.stoneLight, 'ashlar');
        archRing(rearStamp, { center: cx, spring: 43, radius: 7, thickness: 2, depth: 2, stone: trimPaint, joint: darkPaint, key: brassPaint });
    }
    // West window (z = 77..90, y = 27..43)
    clearBox(g, 25, 27, 77, 32, 43, 90);
    paintBox(g, 23, 25, 75, 26, 26, 91, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 23, 44, 75, 26, 46, 91, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 24, 27, 75, 25, 43, 76, 'ashlar', PALETTE.stoneLight, 'ashlar');
    paintBox(g, 24, 27, 90, 25, 43, 91, 'ashlar', PALETTE.stoneLight, 'ashlar');
    archRing(leftStamp, { center: 83, spring: 43, radius: 7, thickness: 2, depth: 2, stone: trimPaint, joint: darkPaint, key: brassPaint });
    // East window (z = 77..90, y = 34..48)
    clearBox(g, 155, 34, 77, 162, 48, 90);
    paintBox(g, 161, 32, 75, 164, 33, 91, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 161, 49, 75, 164, 51, 91, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 162, 34, 75, 163, 48, 76, 'ashlar', PALETTE.stoneLight, 'ashlar');
    paintBox(g, 162, 34, 90, 163, 48, 91, 'ashlar', PALETTE.stoneLight, 'ashlar');
    archRing(rightStamp, { center: 83, spring: 48, radius: 7, thickness: 2, depth: 2, stone: trimPaint, joint: darkPaint, key: brassPaint });

    // 6. Corner & Side Stepped Ashlar Buttresses via ArchitecturalRelief steppedPier + Bronze Caps
    for (const pu of [BODY_X0 + 3, BODY_X1 - 3]) {
        steppedPier(frontStamp, { center: pu, base: FLOOR1, spring: PLATE - 6, half: 3, stone: trimPaint, trim: patinaPaint });
        steppedPier(rearStamp, { center: pu, base: FLOOR1, spring: PLATE - 6, half: 3, stone: trimPaint, trim: patinaPaint });
    }
    for (const pu of [BODY_Z0 + 3, 62, 104, BODY_Z1 - 3]) {
        steppedPier(leftStamp, { center: pu, base: FLOOR1, spring: PLATE - 6, half: 3, stone: trimPaint, trim: patinaPaint });
        steppedPier(rightStamp, { center: pu, base: FLOOR1, spring: PLATE - 6, half: 3, stone: trimPaint, trim: patinaPaint });
    }

    // 6b. Exterior Copper Distillation Pipes & Pressure Tank on East & West Flanks
    for (const pz of [69, 96]) {
        paintBox(g, 163, 11, pz, 165, 58, pz + 2, 'metal', (x, y, z) =>
            (y % 12 === 0) ? PALETTE.brassGold : PALETTE.copperBright,
            'metal',
        );
        paintBox(g, 161, 16, pz, 163, 18, pz + 2, 'metal', PALETTE.ironMid, 'metal');
        paintBox(g, 161, 54, pz, 163, 56, pz + 2, 'metal', PALETTE.ironMid, 'metal');
    }
    paintBox(g, 163, 26, 69, 165, 29, 98, 'metal', (x, y, z) =>
        (z % 9 === 0) ? PALETTE.copperPatinaLt : PALETTE.copperDark,
        'metal',
    );
    // West flank copper alembic pressure boiler tank on grounded stone cradle (x = 19..24, z = 38..50)
    paintBox(g, 19, 8, 38, 24, 14, 50, 'ashlar', (x, y, z) => cellarStoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 19, 15, 38, 24, 37, 50, 'metal', (x, y, z) => {
        if (y === 15 || y === 37) return PALETTE.ironDark;
        if (y === 26 || y === 27) return PALETTE.brassGold;
        return PALETTE.copperBright;
    }, 'metal');
    paintBox(g, 19, 21, 42, 21, 24, 45, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 21, 38, 43, 24, 67, 45, 'metal', PALETTE.copperPatina, 'metal');

    // 7. Cornice & Stepped Slate Barrel-Dome Roof (y = 74..107)
    paintBox(g, 22, 74, 22, 165, 76, 138, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 22, 77, 22, 165, 77, 138, 'metal', (x, y, z) =>
        ((x + z) % 8 === 0) ? PALETTE.brassGold : PALETTE.copperPatina,
        'metal',
    );
    for (let step = 0; step <= 29; step++) {
        const y = 78 + step;
        const insetX = Math.floor(step * 1.12);
        const insetZ = Math.floor(step * 0.92);
        const x0 = 26 + insetX;
        const x1 = 162 - insetX;
        const z0 = 26 + insetZ;
        const z1 = 134 - insetZ;
        if (x0 >= x1 || z0 >= z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, 'tile', (px, py, pz) => {
            if (px <= x0 + 1 || px >= x1 - 1 || pz <= z0 + 1 || pz >= z1 - 1) return PALETTE.domeEdge;
            return ((px + pz + step) & 3) === 0 ? PALETTE.domeMid : PALETTE.domeSlate;
        }, 'tile');
        paintBox(g, 93, y, z0, 95, y, z0, 'metal', (step & 1) === 0 ? PALETTE.copperPatinaLt : PALETTE.brassGold, 'metal');
        paintBox(g, 93, y, z1, 95, y, z1, 'metal', (step & 1) === 0 ? PALETTE.copperPatinaLt : PALETTE.brassGold, 'metal');
        paintBox(g, x0, y, 79, x0, y, 81, 'metal', (step & 1) === 0 ? PALETTE.copperPatinaLt : PALETTE.brassGold, 'metal');
        paintBox(g, x1, y, 79, x1, y, 81, 'metal', (step & 1) === 0 ? PALETTE.copperPatinaLt : PALETTE.brassGold, 'metal');
        g.set(x0, y, z0, evalPaint('metal', PALETTE.copperBright, x0, y, z0), 'metal');
        g.set(x1, y, z0, evalPaint('metal', PALETTE.copperBright, x1, y, z0), 'metal');
        g.set(x0, y, z1, evalPaint('metal', PALETTE.copperBright, x0, y, z1), 'metal');
        g.set(x1, y, z1, evalPaint('metal', PALETTE.copperBright, x1, y, z1), 'metal');
    }

    // 8. Central Hermetic Brass-and-Copper Cupola Lantern (x = 74..114, z = 61..99, y = 107..136)
    paintBox(g, 74, 107, 61, 114, 122, 99, 'ashlar', (x, y, z) => {
        if (y === 107 || y === 122) return PALETTE.stoneTrim;
        return cellarStoneTone(x, y, z, false);
    }, 'ashlar');
    for (const [cx, cz] of [[74, 61], [112, 61], [74, 97], [112, 97]]) {
        paintBox(g, cx, 108, cz, cx + 2, 121, cz + 2, 'metal', PALETTE.copperPatina, 'metal');
    }
    clearBox(g, 80, 109, 67, 107, 119, 93);
    clearBox(g, 86, 110, 93, 101, 119, 99);
    clearBox(g, 86, 110, 61, 101, 119, 67);
    clearBox(g, 107, 110, 74, 114, 119, 86);
    clearBox(g, 74, 110, 74, 80, 119, 86);
    paintBox(g, 90, 109, 75, 98, 116, 83, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 91, 117, 77, 96, 119, 82, 'tile', PALETTE.runeCyan, 'emissive_rune');
    for (let s = 0; s <= 11; s++) {
        const y = 123 + s;
        const x0 = 72 + s * 2;
        const x1 = 115 - s * 2;
        const z0 = 59 + s * 2;
        const z1 = 101 - s * 2;
        if (x0 > x1 || z0 > z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, 'metal', () =>
            (s & 1) === 0 ? PALETTE.copperPatina : PALETTE.copperBright,
            'metal',
        );
    }
    paintBox(g, 93, 133, 78, 95, 136, 80, 'metal', PALETTE.brassGold, 'metal');

    // 9. Northwest Stone-and-Copper Alchemy Chimney Stack (x = 38..53, z = 38..53, y = 74..128)
    paintBox(g, 38, 74, 38, 53, 122, 53, 'ashlar', (x, y, z) => {
        if (y === 90 || y === 106) return PALETTE.leadSeam;
        return cellarStoneTone(x, y, z, false);
    }, 'ashlar');
    paintBox(g, 37, 98, 37, 54, 100, 54, 'metal', PALETTE.copperBright, 'metal');
    paintBox(g, 37, 114, 37, 54, 116, 54, 'metal', PALETTE.copperPatina, 'metal');
    paintBox(g, 42, 118, 38, 50, 120, 53, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 38, 118, 42, 53, 120, 50, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 37, 122, 37, 54, 125, 54, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 42, 126, 42, 50, 128, 50, 'metal', PALETTE.copperPatinaLt, 'metal');

    // 10. Exterior Hanging Sign Bracket (SE front wall at x = 120..123, y = 54..58, z = 134..142)
    paintBox(g, 120, 54, 134, 123, 58, 142, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 120, 51, 136, 123, 53, 138, 'metal', PALETTE.brassGold, 'metal');

    // 11. Banner Mounting Crossbars (anchored to south & north facades)
    for (const bx of [72, 115]) {
        paintBox(g, bx - 6, 70, 134, bx + 6, 72, 138, 'metal', PALETTE.brassGold, 'metal');
    }
    for (const bx of [77, 110]) {
        paintBox(g, bx - 6, 69, 22, bx + 6, 71, 26, 'metal', PALETTE.brassGold, 'metal');
    }

    // 12. Eight Exterior Brass-Caged Alchemist Wall Lanterns on ALL 4 Facades
    const snLanterns = [
        [69, 45, 137, 134, 140],
        [115, 45, 137, 134, 140],
        [74, 45, 21, 21, 26],
        [110, 45, 21, 21, 26],
    ];
    for (const [lx, ly, lz, bz0, bz1] of snLanterns) {
        paintBox(g, lx, ly - 3, bz0, lx + 3, ly - 1, bz1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 3, ly + 3, lz + 3, 'tile', PALETTE.lampAmber, 'emissive_glow');
        paintBox(g, lx, ly + 4, lz, lx + 3, ly + 5, lz + 3, 'metal', PALETTE.brassGold, 'metal');
    }
    const ewLanterns = [
        [163, 45, 59, 162, 166],
        [163, 45, 101, 162, 166],
        [21, 45, 67, 21, 26],
        [21, 45, 94, 21, 26],
    ];
    for (const [lx, ly, lz, bx0, bx1] of ewLanterns) {
        paintBox(g, bx0, ly - 3, lz, bx1, ly - 1, lz + 3, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 3, ly + 3, lz + 3, 'tile', PALETTE.lampAmber, 'emissive_glow');
        paintBox(g, lx, ly + 4, lz, lx + 3, ly + 5, lz + 3, 'metal', PALETTE.brassGold, 'metal');
    }

    // 13. East Flank Dry-Masonry Condenser Cooling Trough (x = 163..178, z = 58..106, zero baked water)
    paintBox(g, 163, 0, 58, 178, 2, 106, 'ashlar', (x, y, z) => cellarStoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 163, 3, 58, 165, 10, 106, 'ashlar', (x, y, z) => (y === 10 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 176, 3, 58, 178, 10, 106, 'ashlar', (x, y, z) => (y === 10 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 163, 3, 58, 178, 10, 60, 'ashlar', (x, y, z) => (y === 10 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 163, 3, 104, 178, 10, 106, 'ashlar', (x, y, z) => (y === 10 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    for (const tz of [58, 104]) {
        paintBox(g, 176, 11, tz, 178, 13, tz + 2, 'tile', PALETTE.runeCyan, 'emissive_rune');
        paintBox(g, 176, 14, tz, 178, 15, tz + 2, 'metal', PALETTE.brassGold, 'metal');
    }
    paintBox(g, 162, 26, 80, 166, 29, 83, 'metal', PALETTE.copperBright, 'metal');
    paintBox(g, 162, 24, 78, 164, 30, 85, 'metal', PALETTE.copperPatina, 'metal');
    paintBox(g, 162, 30, 78, 165, 32, 85, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 163, 32, 80, 165, 35, 83, 'tile', PALETTE.potionEmerald, 'emissive_rune');

    return g;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "condenser_cooling_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 799,
    spillRimY: 0.7,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "condenser_cooling_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.5625,
          y: 0.7,
          z: -0.0625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: "condenser_cooling_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.5625,
          y: 0.85,
          z: -1.2438,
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
    id: "condenser_cooling_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.5625,
      y: 0.95,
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
    const wheelGrid = buildHatchWheelGrid();
    const orreryGrid = buildOrreryGrid();
    const signGrid = buildApothecarySignGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(wheelGrid, WHEEL_NODE);
    effectiveCtx?.inspectGrid?.(orreryGrid, ORRERY_NODE);
    effectiveCtx?.inspectGrid?.(signGrid, SIGN_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.8,
        metalness: 0.22,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        clothParts,
        kineticParts,
    });

    attachKineticChild(handle, WHEEL_NODE, wheelGrid, [wx(70), wy(21), wz(136)], [wx(70), wy(30), wz(136)], lodLevel);
    attachKineticChild(handle, ORRERY_NODE, orreryGrid, [wx(93.5), wy(42), wz(83)], [wx(93.5), wy(50), wz(83)], lodLevel);
    attachKineticChild(handle, SIGN_NODE, signGrid, [wx(122), wy(37), wz(139)], [wx(122), wy(53), wz(139)], lodLevel);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,8.625,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.1,"hz":3.35,"floorY":0,"ceiling":7.3312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
