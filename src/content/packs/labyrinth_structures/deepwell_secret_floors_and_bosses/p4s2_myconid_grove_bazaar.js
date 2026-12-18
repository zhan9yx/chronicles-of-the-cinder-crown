/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_myconid_grove_bazaar.js
 * Phase 4 (Wave P4B31) Building Upgrade (Unified Variant B 0.0625m Architectural Relief Upgrade):
 * `c9_dws_enc_myconid_grove_bazaar` (地底菌林小市 / Myconid Grove Underground Bazaar Pavilion).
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

export const entryId = 'c9_dws_enc_myconid_grove_bazaar';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_enc_myconid_grove_bazaar',
    name: '地底菌林小市',
    nameEn: 'Subterranean Spore-Grove Barter Stallhouse',
    lore: '荧光伞菌林缓坡上由条石与硬化菌盖搭起的静谧易物石庐，蕈人药师常在此陈列抗毒干粮与夜光药膏。',
    category: 'building',
    baseClass: 'SubterraneanSparseEnclaveBase',
    buildingRole: 'labyrinth_myconid_bazaar',
    tags: Object.freeze(['labyrinth_structures', 'c9_lost_enclave', 'barter_market', 'spore_grove']),
});

const VS = 0.0625;
const GRID_W = 180;
const GRID_H = 166;
const GRID_D = 180;

// Exact occupied footprint envelope: X = 16..162 (9.1875m), Z = 16..162 (9.1875m)
const ENV_X0 = 16;
const ENV_X1 = 162;
const ENV_Z0 = 16;
const ENV_Z1 = 162;
const BODY_X0 = 35;
const BODY_X1 = 142;
const BODY_Z0 = 35;
const BODY_Z1 = 142;
const GRADE = 0;
const FLOOR1 = 6;
const PLATE = 61;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 89.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 89.5

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SIGN_NODE = 'bazaar_hanging_sign';
const CHIME_NODE = 'bazaar_spore_windchime';
const VANE_NODE = 'bazaar_roof_spore_vane';

const PALETTE = Object.freeze({
    stoneDark: 0x3b4240,
    stoneMid: 0x565f5c,
    stoneWarm: 0x67706c,
    stoneLight: 0x77807c,
    stoneJoint: 0x2e3533,
    mossStone: 0x436149,
    mossBright: 0x587d59,
    fungalWoodDark: 0x4a3630,
    fungalWoodMid: 0x6b4f45,
    fungalPlaster: 0x8f8878,
    fungalPlasterWarm: 0x9b9382,
    fungalStalk: 0xc2b69b,
    gillCream: 0xd9cfa8,
    gillWarm: 0xcfc297,
    capPlum: 0x5c3663,
    capPlumMid: 0x502e57,
    capPlumDark: 0x45274b,
    capTeal: 0x34696e,
    capTealDeep: 0x29565b,
    capTealBright: 0x46888d,
    capSpot: 0x8ad4cf,
    basketWicker: 0xa68353,
    driedCapRed: 0xa64b3c,
    driedCapGold: 0xc99642,
    brassGold: 0xc49c48,
    ironDark: 0x2c3238,
    sporeGlow: 0x8ae8ff,
    violetGlow: 0xc49eff,
    amberGlow: 0xffd07a,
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
    shortName: 'myconid_grove_bazaar',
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
        x: wx(88.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((32 * VS).toFixed(4)),
        heightMeters: Number((40 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'myconid_bazaar_hall',
            name: '地底菌林小市主厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(BODY_X0 + 5),
                maxX: wx(BODY_X1 - 5),
                minZ: wz(BODY_Z0 + 5),
                maxZ: wz(BODY_Z1 - 5),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_myconid_bazaar',
    storageProfile: Object.freeze({
        kind: 'spore_barter_crates',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_bazaar_door', '南侧石拱菌市正门', [wx(88.5), wy(FLOOR1), wz(152)], [wx(88.5), wy(FLOOR1), wz(142)], [wx(88.5), wy(FLOOR1), wz(128)]),
        makeSocket('sock_barter_counter', '蕈人药师易物长台', [wx(88.5), wy(FLOOR1), wz(83)], [wx(88.5), wy(19), wz(69)], [wx(88.5), wy(FLOOR1), wz(88)]),
        makeSocket('sock_dew_basin', '西侧菌丝净水露槽', [wx(24), wy(FLOOR1), wz(122)], [wx(24), wy(10), wz(88.5)], [wx(24), wy(FLOOR1), wz(128)]),
        makeSocket('sock_fungal_stool', '伞菌木凳客座', [wx(72), wy(FLOOR1), wz(94)], [wx(72), wy(13), wz(86)], [wx(72), wy(FLOOR1), wz(99)]),
        makeSocket('sock_supply_crates', '藤编干菌补给箱', [wx(122), wy(FLOOR1), wz(90)], [wx(130), wy(16), wz(90)], [wx(118), wy(FLOOR1), wz(93)]),
        makeSocket('sock_hanging_sign', '门廊夜光菌纹招牌', [wx(115), wy(FLOOR1), wz(152)], [wx(115), wy(43), wz(149)], [wx(115), wy(FLOOR1), wz(155)], SIGN_NODE),
        makeSocket('sock_spore_windchime', '西檐荧光孢子风铃', [wx(62), wy(FLOOR1), wz(152)], [wx(62), wy(48), wz(147)], [wx(62), wy(FLOOR1), wz(155)], CHIME_NODE),
        makeSocket('sock_roof_spore_vane', '菌盖顶风向孢子转轮', [wx(88.5), wy(FLOOR1), wz(152)], [wx(88.5), wy(149), wz(88.5)], [wx(88.5), wy(FLOOR1), wz(155)], VANE_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SIGN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.14,
        speed: 1.3,
        pivot: Object.freeze([wx(115), wy(50), wz(149)]),
    }),
    Object.freeze({
        node: CHIME_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.16,
        speed: 1.15,
        pivot: Object.freeze([wx(62), wy(55), wz(148)]),
    }),
    Object.freeze({
        node: VANE_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.65,
        pivot: Object.freeze([wx(88.5), wy(149.5), wz(88.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_bazaar_main',
            kind: 'door',
            socket: 'sock_bazaar_door',
            at: Object.freeze([wx(88.5), wy(24), wz(142)]),
        }),
        Object.freeze({
            id: 'station_barter_counter',
            kind: 'station',
            domain: 'alchemy',
            socket: 'sock_barter_counter',
            at: Object.freeze([wx(88.5), wy(19), wz(69)]),
        }),
        Object.freeze({
            id: 'water_mycelium_dew_basin',
            kind: 'water',
            socket: 'sock_dew_basin',
            at: Object.freeze([wx(24), wy(9), wz(88.5)]),
        }),
        Object.freeze({
            id: 'seat_fungal_stool',
            kind: 'seat',
            socket: 'sock_fungal_stool',
            at: Object.freeze([wx(72), wy(13), wz(86)]),
        }),
        Object.freeze({
            id: 'storage_spore_crates',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['herb', 'potion', 'food', 'reagent']),
            socket: 'sock_supply_crates',
            at: Object.freeze([wx(130), wy(16), wz(90)]),
        }),
        Object.freeze({
            id: 'control_hanging_sign',
            kind: 'control',
            socket: 'sock_hanging_sign',
            node: SIGN_NODE,
            at: Object.freeze([wx(115), wy(43), wz(149)]),
        }),
        Object.freeze({
            id: 'control_spore_windchime',
            kind: 'control',
            socket: 'sock_spore_windchime',
            node: CHIME_NODE,
            at: Object.freeze([wx(62), wy(48), wz(148)]),
        }),
        Object.freeze({
            id: 'control_roof_spore_vane',
            kind: 'control',
            socket: 'sock_roof_spore_vane',
            node: VANE_NODE,
            at: Object.freeze([wx(88.5), wy(149.5), wz(88.5)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // +Z Front flanking showcase windows
    Object.freeze({ position: Object.freeze([wx(53.5), wy(32), wz(141)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(124), wy(32), wz(141)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    // -Z Rear apothecary windows
    Object.freeze({ position: Object.freeze([wx(58.5), wy(35), wz(37)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8f2, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(119), wy(35), wz(37)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8f2, opacity: 0.44 }),
    // -X West facade windows
    Object.freeze({ position: Object.freeze([wx(37), wy(35), wz(58.5)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(37), wy(35), wz(119)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    // +X East facade windows
    Object.freeze({ position: Object.freeze([wx(141), wy(35), wz(58.5)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(141), wy(35), wz(119)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    // Clerestory cap-drum glowing vents (+Z and -Z)
    Object.freeze({ position: Object.freeze([wx(88.5), wy(112), wz(119)]), size: Object.freeze([1.1, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xc49eff, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(88.5), wy(112), wz(58.5)]), size: Object.freeze([1.1, 0.7]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xc49eff, opacity: 0.5 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(69), wy(46), wz(145)]), size: Object.freeze([0.55, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b7a78, pin: 'top', amplitude: 0.07, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([wx(109), wy(46), wz(145)]), size: Object.freeze([0.55, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b7a78, pin: 'top', amplitude: 0.07, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([wx(53.5), wy(45.5), wz(147)]), size: Object.freeze([1.3, 0.65]), rotation: Object.freeze([-0.35, 0, 0]), tint: 0x4b7f7c, pin: 'top', amplitude: 0.05, phase: 0.6 }),
    Object.freeze({ position: Object.freeze([wx(124), wy(45.5), wz(147)]), size: Object.freeze([1.3, 0.65]), rotation: Object.freeze([-0.35, 0, 0]), tint: 0x6f4b7a, pin: 'top', amplitude: 0.05, phase: 1.9 }),
    Object.freeze({ position: Object.freeze([wx(147), wy(34), wz(88.5)]), size: Object.freeze([1.9, 0.65]), rotation: Object.freeze([-0.35, Math.PI / 2, 0]), tint: 0x6f4b7a, pin: 'top', amplitude: 0.05, phase: 2.5 }),
    Object.freeze({ position: Object.freeze([wx(88.5), wy(48), wz(33)]), size: Object.freeze([0.75, 1.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x4b7f7c, pin: 'top', amplitude: 0.07, phase: 3.1 }),
]);



const _PAINTER_CACHE = new Map();
function getPainter(surface, hex) {
    const key = surface + ':' + hex;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    return fn;
}

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function stoneTone(x, y, z, mossy = false) {
    const course = (y % 6) === 0;
    const joint = ((x + (Math.floor(y / 6) & 1) * 5 + z) % 11) === 0;
    if (course || joint) return PALETTE.stoneJoint;
    const n = hash3(x >> 1, y >> 1, z >> 1);
    if (mossy && n > 0.66) return n > 0.85 ? PALETTE.mossBright : PALETTE.mossStone;
    if (n < 0.28) return PALETTE.stoneDark;
    if (n < 0.56) return PALETTE.stoneMid;
    if (n < 0.80) return PALETTE.stoneWarm;
    return PALETTE.stoneLight;
}

function woodTone(x, y, z) {
    const n = hash3(x >> 1, y >> 1, z >> 1);
    return n > 0.45 ? PALETTE.fungalWoodMid : PALETTE.fungalWoodDark;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = 'default', quant = true) {
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof colorOrFn === 'function';
    const q = quant && matKey !== 'emissive_glow' && matKey !== 'emissive_rune';
    for (let y = iy0; y <= iy1; y++) {
        const sy = q ? (y & ~1) : y;
        for (let z = iz0; z <= iz1; z++) {
            const sz = q ? (z & ~1) : z;
            for (let x = ix0; x <= ix1; x++) {
                const sx = q ? (x & ~1) : x;
                const baseHex = isFn ? colorOrFn(sx, sy, sz) : colorOrFn;
                const col = getPainter(surface, baseHex)(sx, sy, sz);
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

function buildCornerMiniMushroom(g, cx, cz, height) {
    const stalkFn = getPainter('plaster', PALETTE.fungalStalk);
    for (let y = 3; y <= 3 + height; y++) {
        const r = y < 10 ? 3 : 2;
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                if (dx * dx + dz * dz <= r * r + 1) {
                    const col = stalkFn((cx + dx) & ~1, y & ~1, (cz + dz) & ~1);
                    g.set(cx + dx, y, cz + dz, col, 'default');
                }
            }
        }
    }
    const capBaseY = 3 + height;
    paintBox(g, cx - 3, capBaseY - 3, cz - 3, cx + 2, capBaseY - 1, cz + 2, 'plaster', PALETTE.sporeGlow, 'emissive_glow', false);
    for (let dy = 0; dy <= 6; dy++) {
        const r = Math.max(2, Math.round(6.6 * Math.cos((dy / 7.2) * Math.PI * 0.5)));
        const y = capBaseY + dy;
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                const d2 = dx * dx + dz * dz;
                if (d2 <= r * r + 1) {
                    const isSpot = dy >= 2 && dy <= 5 && ((dx + dz * 3) & 3) === 0 && d2 >= (r - 2) * (r - 2);
                    const base = isSpot ? PALETTE.capSpot : (dy < 3 ? PALETTE.capTeal : PALETTE.capPlum);
                    const col = getPainter('tile', base)((cx + dx) & ~1, y & ~1, (cz + dz) & ~1);
                    g.set(cx + dx, y, cz + dz, col, 'default');
                }
            }
        }
    }
}

function buildWickerBasket(g, x0, y0, z0, x1, y1, z1, capHex) {
    paintBox(g, x0, y0, z0, x1, y1 - 1, z1, 'timber', PALETTE.basketWicker, 'default', false);
    paintBox(g, x0 + 1, y1, z0 + 1, x1 - 1, y1, z1 - 1, 'tile', capHex, 'default', false);
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const frontStamp = wallFrame(g, 'front', BODY_Z1);
    const rearStamp = wallFrame(g, 'rear', BODY_Z0);
    const leftStamp = wallFrame(g, 'left', BODY_X0);
    const rightStamp = wallFrame(g, 'right', BODY_X1);

    const pierStone = getPainter('ashlar', PALETTE.stoneLight);
    const pierJoint = getPainter('ashlar', PALETTE.stoneDark);
    const pierBrass = getPainter('metal', PALETTE.brassGold);

    // 1. Mossy Dressed-Stone Plinth (exact envelope X=16..162, Z=16..162, y=0..2)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 2, ENV_Z1, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'default', true);
    // Raised bazaar terrace floor (X=26..152, Z=26..152, y=3..5)
    paintBox(g, 26, 3, 26, 152, 5, 152, 'ashlar', (x, y, z) => {
        if (y === 5 && x >= BODY_X0 && x <= BODY_X1 && z >= BODY_Z0 && z <= BODY_Z1) {
            return ((x + z) & 3) === 0 ? PALETTE.stoneLight : PALETTE.stoneMid;
        }
        return stoneTone(x, y, z, true);
    }, 'default', true);

    // 4-way entry steps on plinth apron
    paintBox(g, 72, 3, 153, 106, 3, 158, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'default', true);
    paintBox(g, 75, 4, 152, 102, 5, 155, 'ashlar', PALETTE.stoneLight, 'default', true);
    paintBox(g, 77, 3, 19, 101, 3, 24, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'default', true);
    paintBox(g, 153, 3, 74, 158, 3, 104, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'default', true);

    // 2. West Flank Dry-Carved Mycelium Dew-Collection Basin (X=18..30, Z=61..117, y=3..10, ZERO baked water)
    paintBox(g, 18, 3, 61, 30, 10, 117, 'ashlar', (x, y, z) => (y === 10 ? PALETTE.stoneLight : stoneTone(x, y, z, true)), 'default', true);
    clearBox(g, 21, 3, 64, 27, 10, 114);

    // 3. Main Bazaar Hall Walls (BODY_X0=35..BODY_X1=142, BODY_Z0=35..BODY_Z1=142, y=6..60)
    paintBox(g, BODY_X0, 6, BODY_Z0, BODY_X1, 29, BODY_Z1, 'ashlar', (x, y, z) => stoneTone(x, y, z, y < 19), 'default', true);
    paintBox(g, BODY_X0 - 2, 30, BODY_Z0 - 2, BODY_X1 + 2, 32, BODY_Z1 + 2, 'timber', woodTone, 'default', true);
    paintBox(g, BODY_X0, 33, BODY_Z0, BODY_X1, 56, BODY_Z1, 'plaster', (x, y, z) => {
        const isPost = (x <= BODY_X0 + 3 || x >= BODY_X1 - 3 || z <= BODY_Z0 + 3 || z >= BODY_Z1 - 3)
            && (((x - BODY_X0) % 18 < 3) || ((z - BODY_Z0) % 18 < 3));
        if (isPost) return PALETTE.fungalWoodMid;
        return ((x + y + z) & 4) === 0 ? PALETTE.fungalPlasterWarm : PALETTE.fungalPlaster;
    }, 'default', true);
    paintBox(g, BODY_X0 - 2, 57, BODY_Z0 - 2, BODY_X1 + 2, 60, BODY_Z1 + 2, 'timber', PALETTE.fungalWoodDark, 'default', true);

    // Hollow main interior hall (y=6..59)
    clearBox(g, BODY_X0 + 5, 6, BODY_Z0 + 5, BODY_X1 - 5, 59, BODY_Z1 - 5);

    // Corner engaged stone buttresses via ArchitecturalRelief steppedPier
    for (const pu of [BODY_X0 + 3, BODY_X1 - 3]) {
        steppedPier(frontStamp, { center: pu, base: FLOOR1, spring: PLATE - 5, half: 3, stone: pierStone, trim: pierBrass });
        steppedPier(rearStamp, { center: pu, base: FLOOR1, spring: PLATE - 5, half: 3, stone: pierStone, trim: pierBrass });
    }
    for (const pu of [BODY_Z0 + 3, BODY_Z1 - 3]) {
        steppedPier(leftStamp, { center: pu, base: FLOOR1, spring: PLATE - 5, half: 3, stone: pierStone, trim: pierBrass });
        steppedPier(rightStamp, { center: pu, base: FLOOR1, spring: PLATE - 5, half: 3, stone: pierStone, trim: pierBrass });
    }

    // 4. +Z Main Arched Entrance Portal (x=74..104, y=6..46, z=138..143) + ArchitecturalRelief archRing
    clearBox(g, 74, 6, 137, 104, 32, 144);
    for (let y = 33; y <= 46; y++) {
        const dy = y - 32;
        const span = Math.floor(Math.sqrt(Math.max(0, 15 * 15 - dy * dy)));
        if (span > 0) {
            clearBox(g, 89 - span, y, 137, 89 + span, y, 144);
        }
    }
    archRing(frontStamp, {
        center: 89,
        spring: 32,
        radius: 15,
        thickness: 3,
        depth: 3,
        stone: pierStone,
        joint: pierJoint,
        key: pierBrass,
    });
    paintBox(g, 69, 6, 142, 72, 34, 145, 'ashlar', (x, y, z) => stoneTone(x, y, z, y < 19), 'default', false);
    paintBox(g, 106, 6, 142, 109, 34, 145, 'ashlar', (x, y, z) => stoneTone(x, y, z, y < 19), 'default', false);

    // 5. Window Openings on All 4 Facades (aligned with glassPanes) + Relief Arch Rings
    // +Z Front flanking barter windows (x=45..62, 115..133, y=22..40)
    for (const [wx0, wx1] of [[45, 62], [115, 133]]) {
        clearBox(g, wx0, 22, 138, wx1, 40, 143);
        paintBox(g, wx0 - 2, 19, 143, wx1 + 2, 21, 149, 'timber', woodTone, 'default', false);
        paintBox(g, wx0, 6, 143, wx0 + 2, 18, 147, 'timber', PALETTE.fungalWoodDark, 'default', false);
        paintBox(g, wx1 - 2, 6, 143, wx1, 18, 147, 'timber', PALETTE.fungalWoodDark, 'default', false);
        paintBox(g, wx0 - 2, 46, 142, wx1 + 2, 48, 149, 'timber', PALETTE.fungalWoodDark, 'default', false);
        archRing(frontStamp, { center: Math.floor((wx0 + wx1) * 0.5), spring: 39, radius: 9, thickness: 2, depth: 2, stone: pierStone, joint: pierJoint, key: pierBrass });
        buildWickerBasket(g, wx0 + 2, 22, 144, wx0 + 6, 26, 147, PALETTE.driedCapRed);
        buildWickerBasket(g, wx1 - 6, 22, 144, wx1 - 2, 26, 147, PALETTE.driedCapGold);
    }

    // -Z Rear apothecary windows (x=50..67, 110..128, y=26..43)
    for (const [wx0, wx1] of [[50, 67], [110, 128]]) {
        clearBox(g, wx0, 26, 35, wx1, 43, 39);
        paintBox(g, wx0 - 2, 23, 33, wx1 + 2, 25, 35, 'ashlar', PALETTE.stoneLight, 'default', false);
        paintBox(g, wx0 - 2, 44, 33, wx1 + 2, 46, 35, 'timber', PALETTE.fungalWoodDark, 'default', false);
        archRing(rearStamp, { center: Math.floor((wx0 + wx1) * 0.5), spring: 43, radius: 9, thickness: 2, depth: 2, stone: pierStone, joint: pierJoint, key: pierBrass });
    }
    paintBox(g, 83, 32, 32, 94, 43, 34, 'ashlar', PALETTE.stoneDark, 'default', false);
    paintBox(g, 86, 35, 32, 91, 40, 34, 'plaster', PALETTE.violetGlow, 'emissive_rune', false);
    paintBox(g, 82, 54, 32, 96, 56, 35, 'timber', PALETTE.fungalWoodDark, 'default', false);
    buildWickerBasket(g, 50, 6, 27, 58, 14, 34, PALETTE.driedCapGold);
    buildWickerBasket(g, 120, 6, 27, 128, 14, 34, PALETTE.driedCapRed);

    // -X West facade windows (z=50..67, 110..128, y=26..43)
    for (const [wz0, wz1] of [[50, 67], [110, 128]]) {
        clearBox(g, 35, 26, wz0, 39, 43, wz1);
        paintBox(g, 33, 23, wz0 - 2, 35, 25, wz1 + 2, 'ashlar', PALETTE.stoneLight, 'default', false);
        paintBox(g, 33, 44, wz0 - 2, 35, 46, wz1 + 2, 'timber', PALETTE.fungalWoodDark, 'default', false);
        archRing(leftStamp, { center: Math.floor((wz0 + wz1) * 0.5), spring: 43, radius: 9, thickness: 2, depth: 2, stone: pierStone, joint: pierJoint, key: pierBrass });
    }
    // West overhanging mushroom-cap dew spout feeding mycelium_dew_basin
    paintBox(g, 27, 32, 86, 35, 35, 91, 'ashlar', PALETTE.stoneMid, 'default', false);
    paintBox(g, 24, 36, 85, 35, 38, 93, 'tile', PALETTE.capTeal, 'default', false);
    paintBox(g, 24, 34, 88, 26, 35, 90, 'plaster', PALETTE.sporeGlow, 'emissive_rune', false);

    // +X East facade windows (z=50..67, 110..128, y=26..43)
    for (const [wz0, wz1] of [[50, 67], [110, 128]]) {
        clearBox(g, 138, 26, wz0, 143, 43, wz1);
        paintBox(g, 142, 23, wz0 - 2, 144, 25, wz1 + 2, 'ashlar', PALETTE.stoneLight, 'default', false);
        paintBox(g, 142, 44, wz0 - 2, 144, 46, wz1 + 2, 'timber', PALETTE.fungalWoodDark, 'default', false);
        archRing(rightStamp, { center: Math.floor((wz0 + wz1) * 0.5), spring: 43, radius: 9, thickness: 2, depth: 2, stone: pierStone, joint: pierJoint, key: pierBrass });
    }
    // East exterior barter stall & awning beam (x=144..150, z=74..104)
    paintBox(g, 144, 18, 74, 150, 19, 104, 'timber', woodTone, 'default', false);
    paintBox(g, 144, 6, 75, 149, 17, 78, 'timber', PALETTE.fungalWoodDark, 'default', false);
    paintBox(g, 144, 6, 99, 149, 17, 102, 'timber', PALETTE.fungalWoodDark, 'default', false);
    paintBox(g, 142, 37, 74, 150, 39, 104, 'timber', PALETTE.fungalWoodDark, 'default', false);
    buildWickerBasket(g, 144, 20, 78, 149, 26, 85, PALETTE.driedCapRed);
    buildWickerBasket(g, 144, 20, 93, 149, 26, 99, PALETTE.driedCapGold);

    // 6. Front Portal Twin Spore Lanterns, Banner Crossbars & Kinetic Mounting Brackets
    for (const lx of [67, 107]) {
        paintBox(g, lx, 34, 142, lx + 3, 35, 147, 'metal', PALETTE.ironDark, 'forged_metal', false);
        paintBox(g, lx, 36, 144, lx + 3, 40, 147, 'plaster', PALETTE.sporeGlow, 'emissive_glow', false);
        paintBox(g, lx, 41, 144, lx + 3, 43, 147, 'tile', PALETTE.capTeal, 'default', false);
        paintBox(g, lx - 2, 54, 142, lx + 5, 56, 146, 'timber', PALETTE.fungalWoodDark, 'default', false);
    }
    // East-front cantilevered sign arm for SIGN_NODE
    paintBox(g, 114, 51, 142, 117, 53, 150, 'timber', PALETTE.fungalWoodDark, 'default', false);
    paintBox(g, 114, 50, 147, 117, 50, 149, 'metal', PALETTE.brassGold, 'forged_metal', false);
    // West-front eave bracket for CHIME_NODE
    paintBox(g, 61, 56, 142, 64, 58, 149, 'timber', PALETTE.fungalWoodDark, 'default', false);
    paintBox(g, 61, 54, 147, 64, 55, 149, 'metal', PALETTE.brassGold, 'forged_metal', false);

    // 7. Four Corner Glowing Mini-Mushroom Cluster Pillars (grounded at plinth corners)
    buildCornerMiniMushroom(g, 24, 154, 29);
    buildCornerMiniMushroom(g, 154, 154, 29);
    buildCornerMiniMushroom(g, 24, 24, 29);
    buildCornerMiniMushroom(g, 154, 24, 29);

    // 8. Giant Multi-Tiered Spotted Mushroom-Cap Dome Roof (y=61..149, strictly inside 18..160)
    const cx = 88.5;
    const cz = 88.5;

    // 8a. Radial Cream Gill Underside Canopy (y=61..70)
    for (let y = 61; y <= 70; y++) {
        const t = (y - 61) / 9;
        const rOuter = 58 + Math.round(12 * Math.sin(t * Math.PI * 0.5)); // 58..70 (stays inside 18..159)
        const rInner = y < 69 ? 48 : 42;
        const rOut2 = rOuter * rOuter;
        const rIn2 = rInner * rInner;
        const sy = y & ~1;
        for (let z = 18; z <= 160; z++) {
            const dz = z - cz;
            const sz = z & ~1;
            for (let x = 18; x <= 160; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dz * dz;
                if (d2 <= rOut2 && d2 >= rIn2) {
                    const ang = Math.atan2(dz, dx);
                    const rib = Math.sin(ang * 20) > 0.2;
                    const base = d2 > (rOuter - 5) * (rOuter - 5)
                        ? PALETTE.capTeal
                        : (rib ? ((y & 2) === 0 ? PALETTE.gillCream : PALETTE.gillWarm) : PALETTE.fungalStalk);
                    const col = getPainter('plaster', base)(x & ~1, sy, sz);
                    g.set(x, y, z, col, 'default');
                }
            }
        }
    }
    // 8 radial bioluminescent spore-nodes under gill eaves
    for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
        const gx = Math.round(cx + Math.cos(ang) * 59);
        const gz = Math.round(cz + Math.sin(ang) * 59);
        paintBox(g, gx, 64, gz, gx + 2, 66, gz + 2, 'plaster', (k & 1) === 0 ? PALETTE.sporeGlow : PALETTE.violetGlow, 'emissive_glow', false);
    }

    // 8b. Primary Spotted Mushroom Cap Dome (y=71..102)
    for (let y = 71; y <= 102; y++) {
        const t = (y - 71) / 31;
        const rOuter = Math.max(32, Math.round(70 * Math.cos(t * Math.PI * 0.36)));
        const rInner = Math.max(26, rOuter - 5);
        const rOut2 = rOuter * rOuter;
        const rIn2 = rInner * rInner;
        const sy = y & ~1;
        for (let z = 18; z <= 160; z++) {
            const dz = z - cz;
            const sz = z & ~1;
            for (let x = 18; x <= 160; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dz * dz;
                if (d2 <= rOut2 && (y >= 80 || d2 >= rIn2)) {
                    const ang = Math.atan2(dz, dx);
                    const spotPhase = Math.sin(ang * 8 + y * 0.25) * Math.cos(y * 0.32);
                    let base;
                    if (y < 79) {
                        base = spotPhase > 0.72 ? PALETTE.capSpot : (y < 75 ? PALETTE.capTealBright : (y < 77 ? PALETTE.capTeal : PALETTE.capTealDeep));
                    } else if (spotPhase > 0.78) {
                        base = PALETTE.capSpot;
                    } else {
                        const m = ((x >> 1) + (y >> 1) + (z >> 1)) % 3;
                        base = m === 0 ? PALETTE.capPlumDark : (m === 1 ? PALETTE.capPlumMid : PALETTE.capPlum);
                    }
                    const col = getPainter('tile', base)(x & ~1, sy, sz);
                    g.set(x, y, z, col, 'default');
                }
            }
        }
    }

    // 8c. Clerestory Fungal-Stalk Cap Drum (y=103..118, r=32)
    for (let y = 103; y <= 118; y++) {
        const sy = y & ~1;
        for (let z = 56; z <= 122; z++) {
            const dz = z - cz;
            const sz = z & ~1;
            for (let x = 56; x <= 122; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dz * dz;
                if (d2 <= 32 * 32 && (y === 103 || d2 >= 26 * 26)) {
                    const col = getPainter('plaster', y === 118 ? PALETTE.gillCream : PALETTE.fungalStalk)(x & ~1, sy, sz);
                    g.set(x, y, z, col, 'default');
                }
            }
        }
    }
    clearBox(g, 80, 105, 114, 98, 115, 122);
    clearBox(g, 80, 105, 56, 98, 115, 64);
    paintBox(g, 86, 105, 86, 91, 112, 91, 'plaster', PALETTE.violetGlow, 'emissive_glow', false);

    // 8d. Upper Crown Mushroom Cap & Brass Finial Pedestal (y=119..149)
    for (let y = 119; y <= 142; y++) {
        const t = (y - 119) / 23;
        const rOuter = Math.max(6, Math.round(40 * Math.cos(t * Math.PI * 0.46)));
        const rOut2 = rOuter * rOuter;
        const sy = y & ~1;
        for (let z = 48; z <= 130; z++) {
            const dz = z - cz;
            const sz = z & ~1;
            for (let x = 48; x <= 130; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dz * dz;
                if (d2 <= rOut2) {
                    const ang = Math.atan2(dz, dx);
                    const isSpot = Math.sin(ang * 6 + y * 0.28) > 0.82 && y >= 124 && y <= 138;
                    const base = isSpot ? PALETTE.capSpot : (y < 124 ? PALETTE.capTeal : PALETTE.capPlum);
                    const col = getPainter('tile', base)(x & ~1, sy, sz);
                    g.set(x, y, z, col, 'default');
                }
            }
        }
    }
    paintBox(g, 85, 142, 85, 93, 146, 93, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 88, 147, 88, 90, 149, 90, 'metal', PALETTE.ironDark, 'forged_metal', false);

    // 9. Interior Bazaar Furnishings (strictly grounded at y = FLOOR1 = 6)
    paintBox(g, 61, 6, 62, 117, 18, 72, 'ashlar', (x, y, z) => stoneTone(x, y, z, false), 'default', false);
    paintBox(g, 59, 19, 61, 118, 20, 74, 'timber', PALETTE.fungalWoodMid, 'default', false);
    paintBox(g, 69, 21, 66, 71, 23, 68, 'plaster', PALETTE.sporeGlow, 'emissive_glow', false);
    paintBox(g, 107, 21, 66, 109, 23, 68, 'plaster', PALETTE.amberGlow, 'emissive_glow', false);
    paintBox(g, 88, 21, 66, 90, 27, 68, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 83, 25, 66, 94, 26, 68, 'metal', PALETTE.brassGold, 'forged_metal', false);

    // Rear apothecary shelving (x=48..130, z=42..46, y=6..32)
    paintBox(g, 48, 6, 42, 130, 32, 46, 'timber', woodTone, 'default', false);
    clearBox(g, 51, 10, 43, 126, 18, 46);
    clearBox(g, 51, 21, 43, 126, 29, 46);
    paintBox(g, 64, 21, 43, 66, 23, 45, 'plaster', PALETTE.violetGlow, 'emissive_rune', false);
    paintBox(g, 112, 21, 43, 114, 23, 45, 'plaster', PALETTE.sporeGlow, 'emissive_rune', false);

    // Three fungal-cap stools in front of counter (grounded y=6..13)
    for (const sx of [72, 88, 106]) {
        paintBox(g, sx - 2, 6, 85, sx + 2, 10, 88, 'plaster', PALETTE.fungalStalk, 'default', false);
        paintBox(g, sx - 3, 11, 83, sx + 3, 13, 90, 'tile', PALETTE.capPlum, 'default', false);
    }

    // Interior east wicker supply crates
    buildWickerBasket(g, 125, 6, 82, 134, 14, 88, PALETTE.driedCapGold);
    buildWickerBasket(g, 125, 6, 91, 134, 14, 98, PALETTE.driedCapRed);

    return g;
}

function buildHangingSignGrid() {
    const g = new VoxelCraftGrid(19, 19, 6, { voxelSizeMeters: VS });
    paintBox(g, 3, 14, 2, 5, 18, 3, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 13, 14, 2, 15, 18, 3, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 2, 2, 2, 16, 13, 3, 'timber', PALETTE.fungalWoodDark, 'default', false);
    paintBox(g, 3, 3, 2, 15, 11, 3, 'ashlar', PALETTE.stoneDark, 'default', false);
    paintBox(g, 6, 5, 2, 12, 10, 3, 'plaster', PALETTE.sporeGlow, 'emissive_rune', false);
    return g;
}

function buildSporeWindchimeGrid() {
    const g = new VoxelCraftGrid(13, 19, 13, { voxelSizeMeters: VS });
    paintBox(g, 5, 14, 5, 7, 18, 7, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 2, 10, 2, 10, 13, 10, 'tile', PALETTE.capTeal, 'default', false);
    paintBox(g, 3, 14, 3, 9, 15, 9, 'tile', PALETTE.capPlum, 'default', false);
    paintBox(g, 5, 3, 5, 7, 9, 7, 'plaster', PALETTE.sporeGlow, 'emissive_glow', false);
    paintBox(g, 2, 3, 5, 2, 9, 7, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 10, 3, 5, 10, 9, 7, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 5, 3, 2, 7, 9, 2, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 5, 3, 10, 7, 9, 10, 'metal', PALETTE.brassGold, 'forged_metal', false);
    return g;
}

function buildRoofSporeVaneGrid() {
    const g = new VoxelCraftGrid(22, 16, 22, { voxelSizeMeters: VS });
    paintBox(g, 10, 2, 10, 11, 13, 11, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 10, 6, 10, 11, 8, 11, 'plaster', PALETTE.violetGlow, 'emissive_rune', false);
    paintBox(g, 2, 6, 10, 8, 10, 11, 'tile', PALETTE.capTealBright, 'default', false);
    paintBox(g, 13, 6, 10, 19, 10, 11, 'tile', PALETTE.capTealBright, 'default', false);
    paintBox(g, 10, 6, 2, 11, 10, 8, 'tile', PALETTE.capPlum, 'default', false);
    paintBox(g, 10, 6, 13, 11, 10, 19, 'tile', PALETTE.capPlum, 'default', false);
    paintBox(g, 2, 5, 10, 3, 11, 11, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 18, 5, 10, 19, 11, 11, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 10, 5, 2, 11, 11, 3, 'metal', PALETTE.brassGold, 'forged_metal', false);
    paintBox(g, 10, 5, 18, 11, 11, 19, 'metal', PALETTE.brassGold, 'forged_metal', false);
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.65,
        metalness: 0.35,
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
    id: "mycelium_dew_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 766,
    spillRimY: 0.7,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "mycelium_dew_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.0625,
          y: 0.7,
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
        id: "mycelium_dew_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.0625,
          y: 0.85,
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
    id: "mycelium_dew_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4.0625,
      y: 0.95,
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

    const g = buildBaseGrid();
    const signGrid = buildHangingSignGrid();
    const chimeGrid = buildSporeWindchimeGrid();
    const vaneGrid = buildRoofSporeVaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(signGrid, SIGN_NODE);
    effectiveCtx?.inspectGrid?.(chimeGrid, CHIME_NODE);
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.82,
        metalness: 0.18,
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
    attachKineticChild(handle, SIGN_NODE, signGrid, [wx(115), wy(50), wz(149)], +(16.5 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, CHIME_NODE, chimeGrid, [wx(62), wy(55), wz(148)], +(16.5 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, VANE_NODE, vaneGrid, [wx(88.5), wy(149.5), wz(88.5)], +(7.5 * VS).toFixed(5), lodLevel);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,9.375,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.7,"hz":3.7,"floorY":0,"ceiling":7.9688}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
