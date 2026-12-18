/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_stalactite_curtain_arch.js
 * Unified Variant B (0.0625m) Building Upgrade:
 * `c9_dws_str_stalactite_curtain_arch` (钟乳石帘秘拱 / Stalactite Curtain Arch Pavilion).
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

export const entryId = 'c9_dws_str_stalactite_curtain_arch';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_str_stalactite_curtain_arch',
    name: '钟乳石帘秘拱',
    nameEn: 'Stalactite Drapery Hidden Archway',
    lore: '密集钙化钟乳石柱交错遮掩的天然溶洞矮拱，敲碎两根中空薄壁石笋即可容小队弯腰钻入晶窟侧厅。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_stalactite_arch',
    tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'karst_arch', 'hidden_alcove']),
});

const VS = 0.0625; // 16 voxels/m (scaled from 0.1m by S=1.6)
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(112); // 179
const GRID_H = sc(102); // 163
const GRID_D = sc(96);  // 154

// Exact occupied footprint envelope: X = 16..162 (~9.19m), Z = 16..136 (~7.56m)
const ENV_X0 = sc(10); // 16
const ENV_X1 = sc(101); // 162
const ENV_Z0 = sc(10); // 16
const ENV_Z1 = sc(85); // 136
const BODY_X0 = sc(22); // 35
const BODY_X1 = sc(89); // 142
const BODY_Z0 = sc(20); // 32
const BODY_Z1 = sc(75); // 120
const GRADE = 0;
const FLOOR1 = sc(4); // 6
const PLATE = sc(44); // 70
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const CHANDELIER_NODE = 'curtain_crystal_chandelier';
const LANTERN_NODE = 'curtain_front_lantern_west';
const SPINNER_NODE = 'curtain_ridge_wind_spinner';

const PALETTE = Object.freeze({
    karstDark: 0x5c574d,
    karstMid: 0x827b6d,
    karstLight: 0xa8a08f,
    karstCream: 0xc9c0ad,
    karstJoint: 0x454139,
    dripStone: 0xb5aa94,
    mossAccent: 0x4b6953,
    bronzeDark: 0x5e4731,
    bronzeMid: 0x8f6e44,
    bronzeBright: 0xc49c52,
    ironDark: 0x2b2f36,
    ironMid: 0x424852,
    slateCap: 0x434a54,
    slateLight: 0x5d6673,
    drapeTeal: 0x3b6e6c,
    drapeOchre: 0x8c6b3e,
    crystalGlow: 0x9de6f5,
    amberLamp: 0xffbf59,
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
    shortName: 'stalactite_curtain_arch',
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
        x: wx(sc(55.5)),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((sc(22) * VS).toFixed(4)),
        heightMeters: Number((sc(26) * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'stalactite_curtain_gallery',
            name: '钟乳石帘穹廊厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(BODY_X0 + sc(4)),
                maxX: wx(BODY_X1 - sc(4)),
                minZ: wz(BODY_Z0 + sc(4)),
                maxZ: wz(BODY_Z1 - sc(4)),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_stalactite_arch',
    storageProfile: Object.freeze({
        kind: 'karst_expedition_chest',
        slots: 14,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_curtain_portal', '南侧钟乳石帘秘拱门', [wx(sc(55.5)), wy(FLOOR1), wz(sc(82))], [wx(sc(55.5)), wy(FLOOR1), wz(BODY_Z1)], [wx(sc(55.5)), wy(FLOOR1), wz(sc(66))]),
        makeSocket('sock_survey_table', '厅内勘探石案', [wx(sc(55.5)), wy(FLOOR1), wz(sc(44))], [wx(sc(55.5)), wy(sc(11)), wz(sc(35))], [wx(sc(55.5)), wy(FLOOR1), wz(sc(47))]),
        makeSocket('sock_drip_basin', '西侧石灰岩接水滴池', [wx(sc(14)), wy(FLOOR1), wz(sc(47.5))], [wx(sc(16)), wy(sc(5.5)), wz(sc(47.5))], [wx(sc(13)), wy(FLOOR1), wz(sc(50))]),
        makeSocket('sock_alcove_bench', '东龛溶岩歇脚石凳', [wx(sc(74)), wy(FLOOR1), wz(sc(47.5))], [wx(sc(79)), wy(sc(8)), wz(sc(47.5))], [wx(sc(72)), wy(FLOOR1), wz(sc(49))]),
        makeSocket('sock_expedition_chest', '西龛铁箍探险补给箱', [wx(sc(36)), wy(FLOOR1), wz(sc(47.5))], [wx(sc(31)), wy(sc(9)), wz(sc(47.5))], [wx(sc(38)), wy(FLOOR1), wz(sc(49))]),
        makeSocket('sock_crystal_chandelier', '穹顶悬垂钟乳晶灯', [wx(sc(55.5)), wy(FLOOR1), wz(sc(54))], [wx(sc(55.5)), wy(sc(33)), wz(sc(47.5))], [wx(sc(55.5)), wy(FLOOR1), wz(sc(57))], CHANDELIER_NODE),
        makeSocket('sock_front_lantern', '前檐青铜晶石风灯', [wx(sc(36)), wy(FLOOR1), wz(sc(81))], [wx(sc(36)), wy(sc(28)), wz(sc(78.5))], [wx(sc(36)), wy(FLOOR1), wz(sc(83))], LANTERN_NODE),
        makeSocket('sock_ridge_spinner', '屋脊洞风测速转轮', [wx(sc(55.5)), wy(FLOOR1), wz(sc(81))], [wx(sc(55.5)), wy(sc(91)), wz(sc(47.5))], [wx(sc(55.5)), wy(FLOOR1), wz(sc(83))], SPINNER_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: CHANDELIER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.14,
        speed: 1.05,
        pivot: Object.freeze([wx(sc(55.5)), wy(sc(41)), wz(sc(47.5))]),
    }),
    Object.freeze({
        node: LANTERN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.16,
        speed: 1.25,
        pivot: Object.freeze([wx(sc(36)), wy(sc(33.5)), wz(sc(78.5))]),
    }),
    Object.freeze({
        node: SPINNER_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.7,
        pivot: Object.freeze([wx(sc(55.5)), wy(sc(91.5)), wz(sc(47.5))]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_curtain_portal',
            kind: 'door',
            socket: 'sock_curtain_portal',
            at: Object.freeze([wx(sc(55.5)), wy(sc(15)), wz(BODY_Z1)]),
        }),
        Object.freeze({
            id: 'station_survey_table',
            kind: 'station',
            domain: 'cartography',
            socket: 'sock_survey_table',
            at: Object.freeze([wx(sc(55.5)), wy(sc(11)), wz(sc(35))]),
        }),
        Object.freeze({
            id: 'water_karst_drip_basin',
            kind: 'water',
            socket: 'sock_drip_basin',
            at: Object.freeze([wx(sc(15)), wy(sc(4.5)), wz(sc(47.5))]),
        }),
        Object.freeze({
            id: 'seat_alcove_bench',
            kind: 'seat',
            socket: 'sock_alcove_bench',
            at: Object.freeze([wx(sc(79)), wy(sc(8)), wz(sc(47.5))]),
        }),
        Object.freeze({
            id: 'storage_expedition_chest',
            kind: 'storage',
            slots: 14,
            accepts: Object.freeze(['crystal', 'tool', 'map', 'ration']),
            socket: 'sock_expedition_chest',
            at: Object.freeze([wx(sc(31)), wy(sc(9)), wz(sc(47.5))]),
        }),
        Object.freeze({
            id: 'control_crystal_chandelier',
            kind: 'control',
            socket: 'sock_crystal_chandelier',
            node: CHANDELIER_NODE,
            at: Object.freeze([wx(sc(55.5)), wy(sc(33)), wz(sc(47.5))]),
        }),
        Object.freeze({
            id: 'control_front_lantern',
            kind: 'control',
            socket: 'sock_front_lantern',
            node: LANTERN_NODE,
            at: Object.freeze([wx(sc(36)), wy(sc(28)), wz(sc(78.5))]),
        }),
        Object.freeze({
            id: 'control_ridge_spinner',
            kind: 'control',
            socket: 'sock_ridge_spinner',
            node: SPINNER_NODE,
            at: Object.freeze([wx(sc(55.5)), wy(sc(91.5)), wz(sc(47.5))]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // +Z Front flanking iron-mullioned windows
    Object.freeze({ position: Object.freeze([wx(sc(32.5)), wy(sc(20)), wz(sc(73.5))]), size: Object.freeze([1.1, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9de6f5, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(sc(78.5)), wy(sc(20)), wz(sc(73.5))]), size: Object.freeze([1.1, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9de6f5, opacity: 0.44 }),
    // -Z Rear arched windows
    Object.freeze({ position: Object.freeze([wx(sc(36.5)), wy(sc(22)), wz(sc(21.5))]), size: Object.freeze([1.1, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd28a, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(sc(74.5)), wy(sc(22)), wz(sc(21.5))]), size: Object.freeze([1.1, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd28a, opacity: 0.44 }),
    // -X & +X Side gallery windows
    Object.freeze({ position: Object.freeze([wx(sc(23.5)), wy(sc(22)), wz(sc(47.5))]), size: Object.freeze([1.5, 1.2]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9de6f5, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(sc(87.5)), wy(sc(22)), wz(sc(47.5))]), size: Object.freeze([1.5, 1.2]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9de6f5, opacity: 0.44 }),
    // Upper clerestory monitor windows (all 4 sides)
    Object.freeze({ position: Object.freeze([wx(sc(55.5)), wy(sc(70)), wz(sc(60.5))]), size: Object.freeze([1.4, 0.75]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd28a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(sc(55.5)), wy(sc(70)), wz(sc(34.5))]), size: Object.freeze([1.4, 0.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd28a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(sc(38.5)), wy(sc(70)), wz(sc(47.5))]), size: Object.freeze([1.1, 0.75]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9de6f5, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(sc(72.5)), wy(sc(70)), wz(sc(47.5))]), size: Object.freeze([1.1, 0.75]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9de6f5, opacity: 0.5 }),
]);

export const clothParts = Object.freeze([
    // +Z Front flanking moisture-proof expedition drapes
    Object.freeze({ position: Object.freeze([wx(sc(42.5)), wy(sc(30)), wz(sc(76.6))]), size: Object.freeze([0.65, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.drapeTeal, pin: 'top', amplitude: 0.07, phase: 0.3 }),
    Object.freeze({ position: Object.freeze([wx(sc(68.5)), wy(sc(30)), wz(sc(76.6))]), size: Object.freeze([0.65, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.drapeTeal, pin: 'top', amplitude: 0.07, phase: 1.7 }),
    // -Z Rear banner
    Object.freeze({ position: Object.freeze([wx(sc(55.5)), wy(sc(31)), wz(sc(18.6))]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.drapeOchre, pin: 'top', amplitude: 0.07, phase: 2.4 }),
    // +X East side expedition flags
    Object.freeze({ position: Object.freeze([wx(sc(90.6)), wy(sc(30)), wz(sc(32))]), size: Object.freeze([0.65, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: PALETTE.drapeOchre, pin: 'top', amplitude: 0.06, phase: 1.1 }),
    Object.freeze({ position: Object.freeze([wx(sc(90.6)), wy(sc(30)), wz(sc(63))]), size: Object.freeze([0.65, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: PALETTE.drapeTeal, pin: 'top', amplitude: 0.06, phase: 2.9 }),
    // -X West eave drape
    Object.freeze({ position: Object.freeze([wx(sc(20.4)), wy(sc(31)), wz(sc(32))]), size: Object.freeze([0.65, 1.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: PALETTE.drapeTeal, pin: 'top', amplitude: 0.06, phase: 0.8 }),
]);



const PAINT_CACHE = new Map();
function getPainter(surface, hex) {
    const k = `${surface}:${hex}`;
    let fn = PAINT_CACHE.get(k);
    if (!fn) {
        fn = paint(surface, hex);
        PAINT_CACHE.set(k, fn);
    }
    return fn;
}

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function karstTone(x, y, z, mossy = false) {
    const course = (y % 6) === 0;
    const joint = ((x + (Math.floor(y / 6) & 1) * 5 + z) % 11) === 0;
    if (course || joint) return PALETTE.karstJoint;
    const n = hash3(x, y, z);
    if (mossy && n > 0.72) return PALETTE.mossAccent;
    if (n < 0.3) return PALETTE.karstDark;
    if (n > 0.75) return PALETTE.karstCream;
    if (n > 0.5) return PALETTE.karstLight;
    return PALETTE.karstMid;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = 'default') {
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof colorOrFn === 'function';
    const staticPainter = isFn ? null : getPainter(surface, colorOrFn);
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                const col = isFn
                    ? getPainter(surface, colorOrFn(x, y, z))(x, y, z)
                    : staticPainter(x, y, z);
                g.set(x, y, z, col, matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    g.clearBox(
        Math.max(0, Math.floor(Math.min(x0, x1))),
        Math.max(0, Math.floor(Math.min(y0, y1))),
        Math.max(0, Math.floor(Math.min(z0, z1))),
        Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1))),
        Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1))),
        Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1))),
    );
}

function buildStalagmitePillar(g, cx, cz, height) {
    const baseY = sc(2);
    const ring1 = sc(8);
    const ring2 = sc(15);
    for (let y = baseY; y <= baseY + height; y++) {
        const t = (y - baseY) / height;
        const r = t < 0.35 ? 3 : (t < 0.78 ? 2 : 1);
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                if (dx * dx + dz * dz <= r * r + 1) {
                    const isRing = (y >= ring1 && y <= ring1 + 1) || (y >= ring2 && y <= ring2 + 1);
                    const base = isRing ? PALETTE.bronzeBright : (t > 0.65 ? PALETTE.karstCream : PALETTE.dripStone);
                    const col = getPainter(isRing ? 'metal' : 'ashlar', base)(cx + dx, y, cz + dz);
                    g.set(cx + dx, y, cz + dz, col, isRing ? 'forged_metal' : 'default');
                }
            }
        }
    }
}

function buildHangingStalactite(g, cx, topY, cz, len) {
    for (let dy = 0; dy < len; dy++) {
        const y = topY - dy;
        const r = dy < Math.floor(len * 0.45) ? 2 : (dy < Math.floor(len * 0.8) ? 1 : 0);
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                if (dx * dx + dz * dz <= r * r) {
                    const col = getPainter('ashlar', dy > len - 4 ? PALETTE.karstCream : PALETTE.dripStone)(cx + dx, y, cz + dz);
                    g.set(cx + dx, y, cz + dz, col, 'default');
                }
            }
        }
    }
}

function buildBaseGrid(isLod1) {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const karstCreamFn = getPainter('ashlar', PALETTE.karstCream);
    const karstLightFn = getPainter('ashlar', PALETTE.karstLight);
    const karstJointFn = getPainter('ashlar', PALETTE.karstJoint);
    const bronzeBrightFn = getPainter('metal', PALETTE.bronzeBright);
    const bronzeMidFn = getPainter('metal', PALETTE.bronzeMid);

    // 1. Grounded Travertine & Karst Limestone Plinth (exact envelope)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, sc(1) + 1, ENV_Z1, 'ashlar', (x, y, z) => karstTone(x, y, z, true), 'default');
    // Raised gallery terrace floor
    paintBox(g, sc(18), sc(2), sc(16), sc(93), FLOOR1 - 1, sc(79), 'ashlar', (x, y, z) => {
        if (y === FLOOR1 - 1 && x >= BODY_X0 && x <= BODY_X1 && z >= BODY_Z0 && z <= BODY_Z1) {
            return ((x + z) & 3) === 0 ? PALETTE.karstCream : PALETTE.karstLight;
        }
        return karstTone(x, y, z, true);
    }, 'default');

    // 4-way entry steps
    paintBox(g, sc(43), sc(2), sc(80), sc(68), sc(3), sc(83), 'ashlar', (x, y, z) => karstTone(x, y, z, true), 'default');
    paintBox(g, sc(45), sc(4), sc(79), sc(66), FLOOR1 - 1, sc(81), 'ashlar', PALETTE.karstCream, 'default');
    paintBox(g, sc(46), sc(2), sc(12), sc(65), sc(3), sc(15), 'ashlar', (x, y, z) => karstTone(x, y, z, true), 'default');
    paintBox(g, sc(94), sc(2), sc(39), sc(98), sc(3), sc(56), 'ashlar', (x, y, z) => karstTone(x, y, z, true), 'default');

    // 2. West Flank Dry-Carved Limestone Drip-Catch Basin (ZERO baked water)
    paintBox(g, sc(11), sc(2), sc(30), sc(19), sc(5), sc(65), 'ashlar', (x, y, z) => (y >= sc(5) - 1 ? PALETTE.karstCream : karstTone(x, y, z, true)), 'default');
    clearBox(g, sc(13), sc(2), sc(32), sc(17), sc(5), sc(63));

    // 4 Corner Stalagmite Guard Pillars on plinth corners
    buildStalagmitePillar(g, sc(14), sc(81), sc(20));
    buildStalagmitePillar(g, sc(97), sc(81), sc(20));
    buildStalagmitePillar(g, sc(14), sc(14), sc(20));
    buildStalagmitePillar(g, sc(97), sc(14), sc(20));

    // 3. Main Karst Limestone Gallery Pavilion Walls
    paintBox(g, BODY_X0, FLOOR1, BODY_Z0, BODY_X1, PLATE - 3, BODY_Z1, 'ashlar', (x, y, z) => karstTone(x, y, z, y < sc(14)), 'default');
    // Horizontal bronze reinforcement hoops
    paintBox(g, BODY_X0 - 1, sc(18), BODY_Z0 - 1, BODY_X1 + 1, sc(19), BODY_Z1 + 1, 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, BODY_X0 - 1, sc(35), BODY_Z0 - 1, BODY_X1 + 1, sc(36), BODY_Z1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
    // Vault cornice eave plate
    paintBox(g, BODY_X0 - 3, PLATE - 2, BODY_Z0 - 3, BODY_X1 + 3, PLATE, BODY_Z1 + 3, 'ashlar', PALETTE.karstCream, 'default');

    // Hollow main walkable vaulted gallery interior
    clearBox(g, BODY_X0 + sc(4), FLOOR1, BODY_Z0 + sc(4), BODY_X1 - sc(4), PLATE, BODY_Z1 - sc(4));

    // 4 Corner Engaged Karst Buttresses with Bronze Bands
    const corners = [
        [sc(20), sc(26), sc(71), sc(77)],
        [sc(85), sc(91), sc(71), sc(77)],
        [sc(20), sc(26), sc(18), sc(24)],
        [sc(85), sc(91), sc(18), sc(24)],
    ];
    for (const [bx0, bx1, bz0, bz1] of corners) {
        paintBox(g, bx0, FLOOR1, bz0, bx1, PLATE - 2, bz1, 'ashlar', (x, y, z) => karstTone(x, y, z, y < sc(16)), 'default');
        paintBox(g, bx0 - 1, sc(18), bz0 - 1, bx1 + 1, sc(19), bz1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, bx0 - 1, sc(35), bz0 - 1, bx1 + 1, sc(36), bz1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // 4. +Z Main Karst Stalactite-Curtain Arched Portal + ArchitecturalRelief
    clearBox(g, sc(45), FLOOR1, sc(71), sc(66), sc(20), sc(77));
    const archR = sc(11);
    const archCenterX = sc(55.5);
    const archSpringY = sc(20);
    for (let y = archSpringY + 1; y <= archSpringY + archR + 1; y++) {
        const dy = y - archSpringY;
        const span = Math.floor(Math.sqrt(Math.max(0, archR * archR - dy * dy)));
        if (span > 0) {
            clearBox(g, archCenterX - span, y, sc(71), archCenterX + span, y, sc(77));
        }
    }
    const frontStamp = wallFrame(g, 'front', BODY_Z1);
    archRing(frontStamp, {
        center: archCenterX,
        spring: archSpringY,
        radius: archR,
        thickness: 4,
        depth: 3,
        stone: karstCreamFn,
        joint: karstJointFn,
        key: bronzeBrightFn,
    });
    if (!isLod1) {
        steppedPier(frontStamp, { center: sc(43), base: FLOOR1, spring: PLATE - 3, half: 3, stone: karstLightFn, trim: bronzeBrightFn });
        steppedPier(frontStamp, { center: sc(68), base: FLOOR1, spring: PLATE - 3, half: 3, stone: karstLightFn, trim: bronzeBrightFn });
        frontStamp(BODY_X0, PLATE - 5, 0, BODY_X1, PLATE - 3, 2, karstCreamFn);

        const rearStamp = wallFrame(g, 'rear', BODY_Z0);
        steppedPier(rearStamp, { center: sc(46), base: FLOOR1, spring: PLATE - 3, half: 2, stone: karstLightFn, trim: bronzeMidFn });
        steppedPier(rearStamp, { center: sc(65), base: FLOOR1, spring: PLATE - 3, half: 2, stone: karstLightFn, trim: bronzeMidFn });
        archRing(rearStamp, { center: sc(36.5), spring: sc(25), radius: sc(5.5), thickness: 2, depth: 2, stone: karstCreamFn, joint: karstJointFn, key: bronzeBrightFn });
        archRing(rearStamp, { center: sc(74.5), spring: sc(25), radius: sc(5.5), thickness: 2, depth: 2, stone: karstCreamFn, joint: karstJointFn, key: bronzeBrightFn });

        const leftStamp = wallFrame(g, 'left', BODY_X0);
        steppedPier(leftStamp, { center: sc(35), base: FLOOR1, spring: PLATE - 3, half: 2, stone: karstLightFn, trim: bronzeMidFn });
        steppedPier(leftStamp, { center: sc(60), base: FLOOR1, spring: PLATE - 3, half: 2, stone: karstLightFn, trim: bronzeMidFn });
        archRing(leftStamp, { center: sc(47.5), spring: sc(25), radius: sc(7.5), thickness: 2, depth: 2, stone: karstCreamFn, joint: karstJointFn, key: bronzeBrightFn });

        const rightStamp = wallFrame(g, 'right', BODY_X1);
        steppedPier(rightStamp, { center: sc(35), base: FLOOR1, spring: PLATE - 3, half: 2, stone: karstLightFn, trim: bronzeMidFn });
        steppedPier(rightStamp, { center: sc(60), base: FLOOR1, spring: PLATE - 3, half: 2, stone: karstLightFn, trim: bronzeMidFn });
        archRing(rightStamp, { center: sc(47.5), spring: sc(25), radius: sc(7.5), thickness: 2, depth: 2, stone: karstCreamFn, joint: karstJointFn, key: bronzeBrightFn });
    }

    // Signature Hanging Stalactite Curtain Teeth along the +Z front eave & upper portal arch
    const frontTeeth = [
        [sc(27), PLATE - 2, sc(77), sc(9)], [sc(33), PLATE - 2, sc(77), sc(7)], [sc(40), PLATE - 2, sc(77), sc(10)],
        [sc(48), PLATE - 2, sc(77), sc(8)], [sc(55), PLATE - 2, sc(77), sc(10)], [sc(63), PLATE - 2, sc(77), sc(8)],
        [sc(71), PLATE - 2, sc(77), sc(10)], [sc(78), PLATE - 2, sc(77), sc(7)], [sc(84), PLATE - 2, sc(77), sc(9)],
    ];
    for (const [tx, ty, tz, tlen] of frontTeeth) {
        buildHangingStalactite(g, tx, ty, tz, tlen);
    }
    // Flanking bronze-caged crystal wall sconces on +Z portal
    for (const lx of [sc(41), sc(68)]) {
        paintBox(g, lx, sc(16), BODY_Z1, lx + 3, sc(17), BODY_Z1 + 4, 'metal', PALETTE.bronzeDark, 'forged_metal');
        paintBox(g, lx, sc(18), BODY_Z1 + 1, lx + 3, sc(20), BODY_Z1 + 4, 'plaster', PALETTE.crystalGlow, 'emissive_glow');
        paintBox(g, lx, sc(21), BODY_Z1 + 1, lx + 3, sc(22), BODY_Z1 + 4, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // Front-west cantilevered bronze lantern arm for LANTERN_NODE
    paintBox(g, sc(35), sc(34), BODY_Z1, sc(37), sc(35), sc(79), 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, sc(35), sc(33), sc(78), sc(37), sc(33), sc(79), 'metal', PALETTE.bronzeBright, 'forged_metal');

    // 5. Window Openings on All 4 Facades (aligned with glassPanes)
    for (const [wx0, wx1] of [[sc(27), sc(38)], [sc(73), sc(84)]]) {
        clearBox(g, wx0, sc(14), sc(72), wx1, sc(26), BODY_Z1);
        paintBox(g, wx0 - 1, sc(13), BODY_Z1, wx1 + 1, sc(13) + 1, BODY_Z1 + 2, 'ashlar', PALETTE.karstCream, 'default');
        paintBox(g, wx0 - 1, sc(27), BODY_Z1, wx1 + 1, sc(27) + 1, BODY_Z1 + 2, 'metal', PALETTE.bronzeBright, 'forged_metal');
        if (!isLod1) {
            const midW = Math.round((wx0 + wx1) * 0.5);
            paintBox(g, midW, sc(14), BODY_Z1 - 2, midW + 1, sc(26), BODY_Z1 - 1, 'metal', PALETTE.ironMid, 'forged_metal');
        }
    }
    for (const [wx0, wx1] of [[sc(31), sc(42)], [sc(69), sc(80)]]) {
        clearBox(g, wx0, sc(16), BODY_Z0, wx1, sc(28), sc(23));
        paintBox(g, wx0 - 1, sc(15), BODY_Z0 - 2, wx1 + 1, sc(15) + 1, BODY_Z0 + 1, 'ashlar', PALETTE.karstCream, 'default');
        paintBox(g, wx0 - 1, sc(29), BODY_Z0 - 2, wx1 + 1, sc(29) + 1, BODY_Z0 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
        if (!isLod1) {
            const midW = Math.round((wx0 + wx1) * 0.5);
            paintBox(g, midW, sc(16), BODY_Z0 + 1, midW + 1, sc(28), BODY_Z0 + 2, 'metal', PALETTE.ironMid, 'forged_metal');
        }
    }
    // Rear central bronze-framed cyan crystal prism niche
    paintBox(g, sc(52), sc(18), sc(18), sc(59), sc(25), BODY_Z0, 'metal', PALETTE.bronzeDark, 'forged_metal');
    paintBox(g, sc(54), sc(20), sc(18), sc(57), sc(23), sc(19), 'plaster', PALETTE.crystalGlow, 'emissive_rune');
    // Rear hanging stalactite curtain eaves
    for (const tx of [sc(28), sc(38), sc(49), sc(62), sc(73), sc(83)]) {
        buildHangingStalactite(g, tx, PLATE - 2, sc(18), sc(8));
    }

    // -X West & +X East gallery windows
    clearBox(g, BODY_X0, sc(16), sc(40), sc(25), sc(28), sc(55));
    paintBox(g, BODY_X0 - 2, sc(15), sc(39), BODY_X0 + 1, sc(15) + 1, sc(56), 'ashlar', PALETTE.karstCream, 'default');
    clearBox(g, sc(86), sc(16), sc(40), BODY_X1, sc(28), sc(55));
    paintBox(g, BODY_X1 - 1, sc(15), sc(39), BODY_X1 + 2, sc(15) + 1, sc(56), 'ashlar', PALETTE.karstCream, 'default');
    if (!isLod1) {
        paintBox(g, BODY_X0 + 1, sc(16), sc(47), BODY_X0 + 2, sc(28), sc(48), 'metal', PALETTE.ironMid, 'forged_metal');
        paintBox(g, BODY_X1 - 2, sc(16), sc(47), BODY_X1 - 1, sc(28), sc(48), 'metal', PALETTE.ironMid, 'forged_metal');
    }

    // West overhanging natural stalactite drip-spouts feeding karst_drip_catch_basin
    for (const sz of [sc(41), sc(54)]) {
        paintBox(g, sc(15), sc(36), sz - 3, BODY_X0, sc(41), sz + 3, 'ashlar', PALETTE.dripStone, 'default');
        buildHangingStalactite(g, sc(16), sc(36), sz, sc(9));
    }
    // East overhanging karst stalactite eaves
    for (const sz of [sc(28), sc(41), sc(54), sc(67)]) {
        buildHangingStalactite(g, sc(91), PLATE - 2, sz, sc(8));
    }

    // Banner crossbars on all 4 facades
    paintBox(g, sc(39), sc(37), BODY_Z1, sc(46), sc(38), sc(77), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, sc(65), sc(37), BODY_Z1, sc(72), sc(38), sc(77), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, sc(51), sc(38), sc(18), sc(60), sc(39), BODY_Z0, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, BODY_X1, sc(37), sc(29), sc(91), sc(38), sc(35), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, BODY_X1, sc(37), sc(60), sc(91), sc(38), sc(66), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, sc(20), sc(38), sc(29), BODY_X0, sc(39), sc(35), 'metal', PALETTE.bronzeBright, 'forged_metal');

    // 6. Stepped Slate & Karst Vault Roof + Clerestory Monitor + Stalagmite Ridge Crest
    for (let s = 0; s < 10; s++) {
        const y0 = PLATE + sc(s * 2);
        const y1 = PLATE + sc((s + 1) * 2) - 1;
        const insetX = sc(s * 2);
        const insetZ = sc(s * 1.5);
        const x0 = sc(20) + insetX;
        const x1 = sc(91) - insetX;
        const z0 = sc(18) + insetZ;
        const z1 = sc(77) - insetZ;
        if (x0 >= x1 || z0 >= z1) break;
        paintBox(g, x0, y0, z0, x1, y1, z1, 'tile', (px, py, pz) => {
            if (px <= x0 + 1 || px >= x1 - 1 || pz <= z0 + 1 || pz >= z1 - 1) return PALETTE.slateLight;
            return PALETTE.slateCap;
        }, 'default');
        for (const rx of [sc(39), sc(55), sc(72)]) {
            if (rx >= x0 && rx <= x1) {
                paintBox(g, rx, y0, z0, rx + 2, y1, z0 + 2, 'metal', PALETTE.bronzeBright, 'forged_metal');
                paintBox(g, rx, y0, z1 - 2, rx + 2, y1, z1, 'metal', PALETTE.bronzeBright, 'forged_metal');
            }
        }
    }

    // Upper Clerestory Monitor
    paintBox(g, sc(38), sc(64), sc(34), sc(73), sc(75), sc(61), 'ashlar', (x, y, z) => karstTone(x, y, z, false), 'default');
    clearBox(g, sc(42), sc(65), sc(38), sc(69), sc(73), sc(57));
    clearBox(g, sc(48), sc(66), sc(57), sc(63), sc(73), sc(61));
    clearBox(g, sc(48), sc(66), sc(34), sc(63), sc(73), sc(38));
    clearBox(g, sc(38), sc(66), sc(42), sc(42), sc(73), sc(53));
    clearBox(g, sc(69), sc(66), sc(42), sc(73), sc(73), sc(53));
    paintBox(g, sc(54), sc(65), sc(46), sc(57), sc(71), sc(49), 'plaster', PALETTE.amberLamp, 'emissive_glow');

    // Stepped Slate Monitor Cap & Karst Limestone Spire Ridge
    for (let s = 0; s < 5; s++) {
        const y0 = sc(76 + s * 2);
        const y1 = sc(76 + (s + 1) * 2) - 1;
        const insetX = sc(s * 3);
        const insetZ = sc(s * 2);
        paintBox(g, sc(37) + insetX, y0, sc(33) + insetZ, sc(74) - insetX, y1, sc(62) - insetZ, 'tile', (s & 1) === 0 ? PALETTE.slateLight : PALETTE.slateCap, 'default');
    }
    paintBox(g, sc(45), sc(85), sc(46), sc(48), sc(91), sc(49), 'ashlar', PALETTE.karstCream, 'default');
    paintBox(g, sc(63), sc(85), sc(46), sc(66), sc(91), sc(49), 'ashlar', PALETTE.karstCream, 'default');
    paintBox(g, sc(52), sc(86), sc(44), sc(59), sc(89), sc(51), 'metal', PALETTE.bronzeDark, 'forged_metal');
    paintBox(g, sc(55), sc(90), sc(47), sc(56), sc(91), sc(48), 'metal', PALETTE.bronzeBright, 'forged_metal');

    // 7. Interior Walkable Gallery Furnishings (strictly grounded at y = FLOOR1)
    paintBox(g, sc(48), FLOOR1, sc(33), sc(51), sc(9), sc(37), 'ashlar', PALETTE.karstDark, 'default');
    paintBox(g, sc(60), FLOOR1, sc(33), sc(63), sc(9), sc(37), 'ashlar', PALETTE.karstDark, 'default');
    paintBox(g, sc(47), sc(10), sc(32), sc(64), sc(10) + 1, sc(38), 'ashlar', PALETTE.karstCream, 'default');
    paintBox(g, sc(55), sc(11) + 1, sc(34), sc(56) + 1, sc(12) + 1, sc(35) + 1, 'plaster', PALETTE.amberLamp, 'emissive_glow');

    paintBox(g, sc(77), FLOOR1, sc(42), sc(81), sc(7), sc(44), 'ashlar', PALETTE.karstDark, 'default');
    paintBox(g, sc(77), FLOOR1, sc(51), sc(81), sc(7), sc(53), 'ashlar', PALETTE.karstDark, 'default');
    paintBox(g, sc(76), sc(8), sc(41), sc(82), sc(8) + 1, sc(54), 'ashlar', PALETTE.karstCream, 'default');

    paintBox(g, sc(28), FLOOR1, sc(43), sc(34), sc(9), sc(52), 'timber', PALETTE.bronzeDark, 'default');
    paintBox(g, sc(28), sc(6), sc(43), sc(34), sc(6) + 1, sc(52), 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, sc(28), sc(9), sc(43), sc(34), sc(9) + 1, sc(52), 'metal', PALETTE.bronzeBright, 'forged_metal');

    // Interior ceiling hanging boss for CHANDELIER_NODE
    paintBox(g, sc(54), sc(41), sc(46), sc(57), PLATE, sc(49), 'metal', PALETTE.bronzeDark, 'forged_metal');

    return g;
}

function buildChandelierGrid() {
    const g = new VoxelCraftGrid(sc(12), sc(12), sc(12), { voxelSizeMeters: VS });
    paintBox(g, sc(5), sc(5), sc(5), sc(6), sc(11), sc(6), 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, sc(2), sc(4), sc(2), sc(9), sc(5), sc(9), 'metal', PALETTE.bronzeBright, 'forged_metal');
    clearBox(g, sc(4), sc(4), sc(4), sc(7), sc(5), sc(7));
    paintBox(g, sc(2), sc(1), sc(5), sc(3), sc(3), sc(6), 'plaster', PALETTE.crystalGlow, 'emissive_glow');
    paintBox(g, sc(8), sc(1), sc(5), sc(9), sc(3), sc(6), 'plaster', PALETTE.crystalGlow, 'emissive_glow');
    paintBox(g, sc(5), sc(1), sc(2), sc(6), sc(3), sc(3), 'plaster', PALETTE.amberLamp, 'emissive_glow');
    paintBox(g, sc(5), sc(1), sc(8), sc(6), sc(3), sc(9), 'plaster', PALETTE.amberLamp, 'emissive_glow');
    return g;
}

function buildFrontLanternGrid() {
    const g = new VoxelCraftGrid(sc(6), sc(10), sc(6), { voxelSizeMeters: VS });
    paintBox(g, sc(2), sc(7), sc(2), sc(3), sc(9), sc(3), 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, sc(1), sc(5), sc(1), sc(4), sc(6), sc(4), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, sc(2), sc(2), sc(2), sc(3), sc(4), sc(3), 'plaster', PALETTE.amberLamp, 'emissive_glow');
    paintBox(g, sc(1), sc(1), sc(1), sc(4), sc(1) + 1, sc(4), 'metal', PALETTE.bronzeDark, 'forged_metal');
    return g;
}

function buildRidgeSpinnerGrid() {
    const g = new VoxelCraftGrid(sc(14), sc(10), sc(14), { voxelSizeMeters: VS });
    paintBox(g, sc(6), sc(1), sc(6), sc(7), sc(8), sc(7), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, sc(6), sc(4), sc(6), sc(7), sc(5), sc(7), 'plaster', PALETTE.crystalGlow, 'emissive_rune');
    paintBox(g, sc(1), sc(4), sc(6), sc(5), sc(5), sc(7), 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, sc(8), sc(4), sc(6), sc(12), sc(5), sc(7), 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, sc(6), sc(4), sc(1), sc(7), sc(5), sc(5), 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, sc(6), sc(4), sc(8), sc(7), sc(5), sc(12), 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, sc(1), sc(3), sc(6), sc(2), sc(6), sc(7), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, sc(11), sc(3), sc(6), sc(12), sc(6), sc(7), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, sc(6), sc(3), sc(1), sc(7), sc(6), sc(2), 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, sc(6), sc(3), sc(11), sc(7), sc(6), sc(12), 'metal', PALETTE.bronzeBright, 'forged_metal');
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.45,
        metalness: 0.68,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 1; i < pos.length; i += 3) {
                pos[i] -= pivotLocalY;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y - pivotLocalY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y - pivotLocalY).toFixed(5);
        }
        const key = buf.materialKey || nodeName;
        buf.materialKey = key;
        buf.name = key;
    }
    const [px, py, pz] = worldPivot;
    const childGroup = {
        isObject3D: true,
        isGroup: true,
        isBone: true,
        type: 'Group',
        name: nodeName,
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([px, py, pz]),
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(0, 0, 0, 1),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
    };
    parentHandle.object3D.children = parentHandle.object3D.children || [];
    parentHandle.object3D.children.push(childGroup);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "karst_drip_catch_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 689,
    spillRimY: 0.65,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "karst_drip_catch_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.0625,
          y: 0.65,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.19,
      }),
      Object.freeze({
        id: "karst_drip_catch_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.0625,
          y: 0.8,
          z: -1.4625,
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
    id: "karst_drip_catch_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4.0625,
      y: 0.9,
      z: 0,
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

    const g = buildBaseGrid(lodLevel >= 1);
    const chandelierGrid = buildChandelierGrid();
    const lanternGrid = buildFrontLanternGrid();
    const spinnerGrid = buildRidgeSpinnerGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(chandelierGrid, CHANDELIER_NODE);
    effectiveCtx?.inspectGrid?.(lanternGrid, LANTERN_NODE);
    effectiveCtx?.inspectGrid?.(spinnerGrid, SPINNER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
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

    // Pivot-centered kinetic attachments (ZERO double offset)
    attachKineticChild(handle, CHANDELIER_NODE, chandelierGrid, [wx(sc(55.5)), wy(sc(41)), wz(sc(47.5))], +(sc(10.5) * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, LANTERN_NODE, lanternGrid, [wx(sc(36)), wy(sc(33.5)), wz(sc(78.5))], +(sc(8.5) * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, SPINNER_NODE, spinnerGrid, [wx(sc(55.5)), wy(sc(91.5)), wz(sc(47.5))], +(sc(4.5) * VS).toFixed(5), lodLevel);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,9.25,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.7,"hz":3.05,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
