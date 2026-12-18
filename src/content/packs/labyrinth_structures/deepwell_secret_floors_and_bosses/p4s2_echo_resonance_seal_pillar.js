/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_echo_resonance_seal_pillar.js
 * Phase 4 (Wave P4B33) -> Variant B Unified 0.0625m Upgrade:
 * `c9_dws_str_echo_resonance_seal_pillar` (回声共鸣封柱 / Echo-Resonance Hollow Seal Pillar Pavilion).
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

export const entryId = 'c9_dws_str_echo_resonance_seal_pillar';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_str_echo_resonance_seal_pillar',
    name: '回声共鸣封柱',
    nameEn: 'Echo-Resonance Hollow Seal Pillar',
    lore: '镇守隐藏阶梯口的空心多孔青灰音石方柱，以战锤或号角激发同频低鸣便能震落内部石销降下封门。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_echo_seal_pillar',
    tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'acoustic_seal', 'resonance_pillar']),
});

const VS = 0.0625;
const GRID_W = 168;
const GRID_H = 178;
const GRID_D = 168;

// Exact occupied footprint envelope: X = 16..149 (8.375m), Z = 16..149 (8.375m)
const ENV_X0 = 16;
const ENV_X1 = 149;
const ENV_Z0 = 16;
const ENV_Z1 = 149;
const BODY_X0 = 32;
const BODY_X1 = 133;
const BODY_Z0 = 32;
const BODY_Z1 = 133;
const GRADE = 0;
const FLOOR1 = 6;
const PLATE = 74;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 83.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 83.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LOWER_RING_NODE = 'echo_lower_resonator_ring';
const UPPER_RING_NODE = 'echo_upper_seal_ring';
const CROWN_ROTOR_NODE = 'echo_crown_tuning_rotor';

const PALETTE = Object.freeze({
    basaltDark: 0x262933,
    basaltMid: 0x3b404f,
    basaltLight: 0x586073,
    basaltJoint: 0x1d2029,
    slateDark: 0x6c758a,
    slatePale: 0x8d96ab,
    slateIvory: 0xbac2d4,
    indigoSlateDeep: 0x20253e,
    indigoSlateDark: 0x2a2f4d,
    indigoSlateMid: 0x3e4670,
    indigoSlateLight: 0x545f94,
    bronzeDark: 0x69502a,
    bronzeWarm: 0x997538,
    bronzeBright: 0xc99f4c,
    runeTeal: 0x3b7d8c,
    clothIndigo: 0x2f3b6e,
    clothViolet: 0x574182,
    lampEchoCyan: 0x6ce8ff,
    lampEchoViolet: 0x9b82ff,
    lampGold: 0xffd27a,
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
    shortName: 'echo_resonance_seal_pillar',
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
        x: wx(82.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((35 * VS).toFixed(4)),
        heightMeters: Number((45 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'echo_resonance_seal_gallery',
            name: '回声共鸣封柱回廊',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(BODY_X0 + 6),
                maxX: wx(BODY_X1 - 6),
                minZ: wz(BODY_Z0 + 6),
                maxZ: wz(BODY_Z1 - 6),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_echo_seal_pillar',
    interactionSockets: Object.freeze([
        makeSocket('sock_echo_portal', '南侧回声石拱正门', [wx(82.5), wy(FLOOR1), wz(144)], [wx(82.5), wy(FLOOR1), wz(133)], [wx(82.5), wy(FLOOR1), wz(120)]),
        makeSocket('sock_resonance_altar', '中轴青铜敲击共鸣祭台', [wx(82.5), wy(FLOOR1), wz(117)], [wx(82.5), wy(19), wz(107)], [wx(82.5), wy(FLOOR1), wz(122)]),
        makeSocket('sock_west_wave_pool', '西侧声波共鸣水池', [wx(22), wy(FLOOR1), wz(82.5)], [wx(27), wy(9), wz(82.5)], [wx(21), wy(FLOOR1), wz(86)]),
        makeSocket('sock_east_wave_pool', '东侧声波共鸣水池', [wx(142), wy(FLOOR1), wz(82.5)], [wx(138), wy(9), wz(82.5)], [wx(144), wy(FLOOR1), wz(86)]),
        makeSocket('sock_meditation_bench', '北廊音石静听长凳', [wx(82.5), wy(FLOOR1), wz(54)], [wx(82.5), wy(13), wz(46)], [wx(82.5), wy(FLOOR1), wz(58)]),
        makeSocket('sock_lower_ring', '下层青铜共鸣音环', [wx(82.5), wy(FLOOR1), wz(109)], [wx(82.5), wy(40), wz(82.5)], [wx(82.5), wy(FLOOR1), wz(114)], LOWER_RING_NODE),
        makeSocket('sock_upper_ring', '上层玄青悬浮符印环', [wx(82.5), wy(FLOOR1), wz(109)], [wx(82.5), wy(58), wz(82.5)], [wx(82.5), wy(FLOOR1), wz(114)], UPPER_RING_NODE),
        makeSocket('sock_crown_rotor', '穹顶音叉谐振转轮', [wx(82.5), wy(FLOOR1), wz(109)], [wx(82.5), wy(149), wz(82.5)], [wx(82.5), wy(FLOOR1), wz(114)], CROWN_ROTOR_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LOWER_RING_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(82.5), wy(40), wz(82.5)]),
    }),
    Object.freeze({
        node: UPPER_RING_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: -0.82,
        pivot: Object.freeze([wx(82.5), wy(58), wz(82.5)]),
    }),
    Object.freeze({
        node: CROWN_ROTOR_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.42,
        speed: 1.35,
        pivot: Object.freeze([wx(82.5), wy(150), wz(82.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_echo_portal',
            kind: 'door',
            socket: 'sock_echo_portal',
            at: Object.freeze([wx(82.5), wy(26), wz(133)]),
        }),
        Object.freeze({
            id: 'station_resonance_altar',
            kind: 'station',
            domain: 'arcane',
            socket: 'sock_resonance_altar',
            at: Object.freeze([wx(82.5), wy(19), wz(107)]),
        }),
        Object.freeze({
            id: 'water_west_resonance_pool',
            kind: 'water',
            socket: 'sock_west_wave_pool',
            at: Object.freeze([wx(24), wy(7), wz(82.5)]),
        }),
        Object.freeze({
            id: 'water_east_resonance_pool',
            kind: 'water',
            socket: 'sock_east_wave_pool',
            at: Object.freeze([wx(141), wy(7), wz(82.5)]),
        }),
        Object.freeze({
            id: 'seat_meditation_bench',
            kind: 'seat',
            socket: 'sock_meditation_bench',
            at: Object.freeze([wx(82.5), wy(13), wz(46)]),
        }),
        Object.freeze({
            id: 'control_lower_ring',
            kind: 'control',
            socket: 'sock_lower_ring',
            node: LOWER_RING_NODE,
            at: Object.freeze([wx(82.5), wy(40), wz(82.5)]),
        }),
        Object.freeze({
            id: 'control_upper_ring',
            kind: 'control',
            socket: 'sock_upper_ring',
            node: UPPER_RING_NODE,
            at: Object.freeze([wx(82.5), wy(58), wz(82.5)]),
        }),
        Object.freeze({
            id: 'control_crown_rotor',
            kind: 'control',
            socket: 'sock_crown_rotor',
            node: CROWN_ROTOR_NODE,
            at: Object.freeze([wx(82.5), wy(150), wz(82.5)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // -Z Rear arched acoustic windows
    Object.freeze({ position: Object.freeze([wx(59), wy(40), wz(34.5)]), size: Object.freeze([1.0, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ce8ff, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(106), wy(40), wz(34.5)]), size: Object.freeze([1.0, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ce8ff, opacity: 0.44 }),
    // -X & +X Side acoustic reflector windows
    Object.freeze({ position: Object.freeze([wx(34.5), wy(40), wz(82.5)]), size: Object.freeze([1.6, 1.8]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9b82ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(130.5), wy(40), wz(82.5)]), size: Object.freeze([1.6, 1.8]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9b82ff, opacity: 0.42 }),
    // Upper oculus lantern clerestory panes (all 4 sides)
    Object.freeze({ position: Object.freeze([wx(82.5), wy(117), wz(106.5)]), size: Object.freeze([1.1, 0.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ce8ff, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(82.5), wy(117), wz(58.5)]), size: Object.freeze([1.1, 0.9]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ce8ff, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(58.5), wy(117), wz(82.5)]), size: Object.freeze([1.1, 0.9]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9b82ff, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(106.5), wy(117), wz(82.5)]), size: Object.freeze([1.1, 0.9]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9b82ff, opacity: 0.5 }),
]);

export const clothParts = Object.freeze([
    // +Z Front flanking acoustic silk banners
    Object.freeze({ position: Object.freeze([wx(53), wy(50), wz(135.5)]), size: Object.freeze([0.75, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.clothIndigo, pin: 'top', amplitude: 0.07, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([wx(112), wy(50), wz(135.5)]), size: Object.freeze([0.75, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.clothIndigo, pin: 'top', amplitude: 0.07, phase: 1.5 }),
    // -Z Rear acoustic silk banners
    Object.freeze({ position: Object.freeze([wx(82.5), wy(51), wz(29.8)]), size: Object.freeze([0.9, 1.8]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.clothViolet, pin: 'top', amplitude: 0.07, phase: 2.3 }),
    // -X & +X Side acoustic resonance curtains
    Object.freeze({ position: Object.freeze([wx(29.8), wy(53), wz(54)]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: PALETTE.clothViolet, pin: 'top', amplitude: 0.06, phase: 0.9 }),
    Object.freeze({ position: Object.freeze([wx(135.0), wy(53), wz(54)]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: PALETTE.clothViolet, pin: 'top', amplitude: 0.06, phase: 2.9 }),
    Object.freeze({ position: Object.freeze([wx(135.0), wy(53), wz(110)]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: PALETTE.clothIndigo, pin: 'top', amplitude: 0.06, phase: 3.4 }),
]);



function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function basaltTone(x, y, z) {
    const course = (y % 6) === 0;
    const joint = ((x + (Math.floor(y / 6) & 1) * 5 + z) % 11) === 0;
    if (course || joint) return PALETTE.basaltJoint;
    const n = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3));
    if (n < 0.30) return PALETTE.basaltDark;
    if (n < 0.62) return PALETTE.basaltMid;
    if (n < 0.85) return PALETTE.basaltLight;
    return PALETTE.slateDark;
}

const _PAINTER_CACHE = new Map();
function getPainter(surface, hex) {
    const key = `${surface}:${hex}`;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    return fn;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = 'default') {
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof colorOrFn === 'function';
    const isEmissive = matKey === 'emissive_glow' || matKey === 'emissive_rune';
    const staticPainter = (!isFn && !isEmissive) ? getPainter(surface, colorOrFn) : null;
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                if (isEmissive) {
                    const hex = isFn ? colorOrFn(x, y, z) : colorOrFn;
                    g.set(x, y, z, hex, matKey);
                } else if (staticPainter) {
                    g.set(x, y, z, staticPainter(x, y, z), matKey);
                } else {
                    const baseHex = colorOrFn(x, y, z);
                    g.set(x, y, z, getPainter(surface, baseHex)(x, y, z), matKey);
                }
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

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
    const slatePalePaint = getPainter('ashlar', PALETTE.slatePale);
    const slateIvoryPaint = getPainter('ashlar', PALETTE.slateIvory);
    const basaltDarkPaint = getPainter('ashlar', PALETTE.basaltDark);
    const bronzeBrightPaint = getPainter('metal', PALETTE.bronzeBright);

    // 1. Multi-Tier Stepped Basalt Plinth (exact envelope X=16..149, Z=16..149, y=0..2)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 2, ENV_Z1, 'ashlar', basaltTone, 'default');
    // Raised pavilion floor terrace (X=29..136, Z=29..136, y=3..5)
    paintBox(g, 29, 3, 29, 136, 5, 136, 'ashlar', (x, y, z) => {
        if (y === 5 && ((x === 82 || x === 83 || z === 82 || z === 83) || (Math.abs(x - 82.5) + Math.abs(z - 82.5) < 32 && ((x + z) % 6) === 0))) {
            return PALETTE.slatePale;
        }
        return basaltTone(x, y, z);
    }, 'default');

    // Ceremonial +Z and -Z stepped approaches
    paintBox(g, 64, 3, 137, 101, 3, 146, 'ashlar', basaltTone, 'default');
    paintBox(g, 67, 4, 136, 98, 5, 141, 'ashlar', PALETTE.slatePale, 'default');
    paintBox(g, 70, 3, 19, 95, 3, 28, 'ashlar', basaltTone, 'default');

    // 2. Flanking Dry-Carved Acoustic Wave-Resonance Pools (West X=18..30, East X=135..147, Z=53..112, ZERO baked water)
    for (const [px0, px1] of [[18, 30], [135, 147]]) {
        paintBox(g, px0, 3, 53, px1, 8, 112, 'ashlar', (x, y, z) => (y >= 7 ? PALETTE.slatePale : basaltTone(x, y, z)), 'default');
        clearBox(g, px0 + 3, 3, 56, px1 - 3, 8, 109);
    }

    // Four diagonal corner chime steles grounded on plinth corners (y=3..32)
    const steles = [
        [21, 142], [142, 142], [21, 21], [142, 21],
    ];
    for (const [sx, sz] of steles) {
        paintBox(g, sx - 3, 3, sz - 3, sx + 3, 10, sz + 3, 'ashlar', PALETTE.basaltDark, 'default');
        paintBox(g, sx - 2, 11, sz - 2, sx + 2, 26, sz + 2, 'ashlar', PALETTE.slatePale, 'default');
        paintBox(g, sx - 1, 20, sz - 1, sx + 1, 23, sz + 1, 'plaster', PALETTE.lampEchoCyan, 'emissive_rune');
        paintBox(g, sx - 2, 27, sz - 2, sx + 2, 29, sz + 2, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // 3. Four-Face Fluted Acoustic Reflector Pavilion Walls (BODY = 32..133, y = 6..73)
    paintBox(g, BODY_X0, FLOOR1, BODY_Z0, BODY_X1, 69, BODY_Z1, 'ashlar', (x, y, z) => {
        if (y === 26 || y === 54) return PALETTE.slatePale;
        return basaltTone(x, y, z);
    }, 'default');
    // Bronze cornice & eave band (y=70..73)
    paintBox(g, BODY_X0 - 2, 70, BODY_Z0 - 2, BODY_X1 + 2, 72, BODY_Z1 + 2, 'metal', PALETTE.bronzeDark, 'forged_metal');
    paintBox(g, BODY_X0 - 2, 73, BODY_Z0 - 2, BODY_X1 + 2, 73, BODY_Z1 + 2, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // Hollow main pavilion interior gallery (y=6..73)
    clearBox(g, BODY_X0 + 6, FLOOR1, BODY_Z0 + 6, BODY_X1 - 6, 73, BODY_Z1 - 6);

    // 4 Corner Stepped Basalt & Bronze Buttress Piers
    const corners = [
        [29, 40, 125, 136],
        [125, 136, 125, 136],
        [29, 40, 29, 40],
        [125, 136, 29, 40],
    ];
    for (const [bx0, bx1, bz0, bz1] of corners) {
        paintBox(g, bx0, FLOOR1, bz0, bx1, 70, bz1, 'ashlar', basaltTone, 'default');
        paintBox(g, bx0 - 1, 24, bz0 - 1, bx1 + 1, 26, bz1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, bx0 - 1, 52, bz0 - 1, bx1 + 1, 54, bz1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // 4. ArchitecturalRelief Pilasters & Portal/Window Arches (6.25cm precision)
    const frontStamp = wallFrame(g, 'front', BODY_Z1);
    steppedPier(frontStamp, { center: 60, base: FLOOR1, spring: 56, half: 3, stone: slatePalePaint, trim: basaltDarkPaint });
    steppedPier(frontStamp, { center: 105, base: FLOOR1, spring: 56, half: 3, stone: slatePalePaint, trim: basaltDarkPaint });
    archRing(frontStamp, { center: 82, spring: 36, radius: 19, thickness: 3, depth: 4, stone: slateIvoryPaint, joint: bronzeBrightPaint, key: 'default' });

    const rearStamp = wallFrame(g, 'rear', BODY_Z0);
    steppedPier(rearStamp, { center: 46, base: FLOOR1, spring: 66, half: 2, stone: slatePalePaint, trim: basaltDarkPaint });
    steppedPier(rearStamp, { center: 119, base: FLOOR1, spring: 66, half: 2, stone: slatePalePaint, trim: basaltDarkPaint });
    archRing(rearStamp, { center: 59, spring: 48, radius: 9, thickness: 2, depth: 3, stone: slatePalePaint, joint: bronzeBrightPaint, key: 'default' });
    archRing(rearStamp, { center: 106, spring: 48, radius: 9, thickness: 2, depth: 3, stone: slatePalePaint, joint: bronzeBrightPaint, key: 'default' });

    const leftStamp = wallFrame(g, 'left', BODY_X0);
    const rightStamp = wallFrame(g, 'right', BODY_X1);
    for (const st of [leftStamp, rightStamp]) {
        steppedPier(st, { center: 65, base: FLOOR1, spring: 66, half: 2, stone: slatePalePaint, trim: basaltDarkPaint });
        steppedPier(st, { center: 100, base: FLOOR1, spring: 66, half: 2, stone: slatePalePaint, trim: basaltDarkPaint });
        archRing(st, { center: 82, spring: 48, radius: 13, thickness: 2, depth: 3, stone: slatePalePaint, joint: bronzeBrightPaint, key: 'default' });
    }

    // 5. +Z Grand Arched Ceremonial Portal (x=66..99, y=6..52, z=126..136)
    clearBox(g, 66, FLOOR1, 126, 99, 36, 136);
    for (let y = 37; y <= 53; y++) {
        const dy = y - 36;
        const span = Math.floor(Math.sqrt(Math.max(0, 17 * 17 - dy * dy)));
        if (span > 0) {
            clearBox(g, 83 - span, y, 126, 82 + span, y, 136);
        }
    }
    // Portal flanking bronze sconces with glowing cyan resonance crystals
    for (const lx of [58, 103]) {
        paintBox(g, lx, 26, 133, lx + 3, 29, 137, 'metal', PALETTE.bronzeDark, 'forged_metal');
        paintBox(g, lx, 30, 134, lx + 3, 34, 137, 'plaster', PALETTE.lampEchoCyan, 'emissive_glow');
        paintBox(g, lx, 35, 134, lx + 3, 37, 137, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // 6. Rear (-Z) & Side (-X/+X) Arched Acoustic Windows + Water Spouts + Banner Crossbars
    for (const [wx0, wx1] of [[51, 67], [98, 114]]) {
        clearBox(g, wx0, 29, 31, wx1, 51, 38);
        paintBox(g, wx0 - 2, 26, 30, wx1 + 2, 28, 34, 'ashlar', PALETTE.slatePale, 'default');
        paintBox(g, wx0 - 2, 52, 30, wx1 + 2, 54, 34, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }
    clearBox(g, 31, 27, 70, 38, 53, 94);
    paintBox(g, 30, 24, 68, 34, 26, 96, 'ashlar', PALETTE.slatePale, 'default');
    paintBox(g, 30, 54, 68, 34, 56, 96, 'metal', PALETTE.bronzeBright, 'forged_metal');
    clearBox(g, 127, 27, 70, 134, 53, 94);
    paintBox(g, 131, 24, 68, 135, 26, 96, 'ashlar', PALETTE.slatePale, 'default');
    paintBox(g, 131, 54, 68, 135, 56, 96, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // Bronze water spouts on West & East walls feeding the flanking resonance pools
    paintBox(g, 26, 24, 80, 32, 27, 85, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 133, 24, 80, 139, 27, 85, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // Banner crossbars on +Z, -Z, -X, +X
    paintBox(g, 46, 62, 133, 59, 64, 136, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 106, 62, 133, 118, 64, 136, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 75, 64, 29, 90, 66, 32, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 29, 64, 48, 32, 66, 61, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 133, 64, 48, 136, 66, 61, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 133, 64, 104, 136, 66, 117, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // 7. Central Openwork Hollow Echo-Resonance Seal Pillar (X=74..91, Z=74..91, y=6..109)
    paintBox(g, 67, FLOOR1, 67, 98, 10, 98, 'ashlar', PALETTE.basaltDark, 'default');
    paintBox(g, 70, 11, 70, 95, 12, 95, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 74, 13, 74, 91, 109, 91, 'ashlar', (x, y, z) => ((y % 12 === 0) ? PALETTE.slateIvory : PALETTE.basaltMid), 'default');
    clearBox(g, 78, 14, 78, 87, 107, 87);
    for (const dy of [32, 58, 83]) {
        paintBox(g, 78, dy, 78, 87, dy + 2, 87, 'ashlar', PALETTE.basaltDark, 'default');
    }
    // Acoustic resonance sound-ports on all 4 pillar faces
    for (const py of [19, 45, 70]) {
        clearBox(g, 80, py, 74, 85, py + 10, 91);
        clearBox(g, 74, py, 80, 91, py + 10, 85);
    }
    // Glowing cyan-violet harmonic rune crystal column inside the hollow pillar
    paintBox(g, 80, 13, 80, 85, 31, 85, 'plaster', PALETTE.lampEchoCyan, 'emissive_rune');
    paintBox(g, 80, 35, 80, 85, 57, 85, 'plaster', PALETTE.lampEchoViolet, 'emissive_rune');
    paintBox(g, 80, 61, 80, 85, 82, 85, 'plaster', PALETTE.lampEchoCyan, 'emissive_glow');

    // Interior Ceremonial Resonance Altar
    paintBox(g, 75, FLOOR1, 104, 90, 16, 112, 'ashlar', PALETTE.basaltDark, 'default');
    paintBox(g, 74, 17, 102, 91, 18, 114, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 80, 19, 107, 85, 21, 109, 'plaster', PALETTE.lampEchoCyan, 'emissive_glow');

    // Interior North Meditation Bench
    paintBox(g, 70, FLOOR1, 43, 75, 11, 50, 'ashlar', PALETTE.basaltDark, 'default');
    paintBox(g, 90, FLOOR1, 43, 95, 11, 50, 'ashlar', PALETTE.basaltDark, 'default');
    paintBox(g, 69, 12, 43, 96, 13, 50, 'ashlar', PALETTE.slatePale, 'default');

    // 8. Multi-Tier Stepped Indigo-Slate Canopy Roof & Clerestory Oculus Lantern (y=74..170)
    // Eaves bronze corbel dentils around pavilion cornice
    for (let d = BODY_X0 + 4; d <= BODY_X1 - 4; d += 10) {
        paintBox(g, d, 68, BODY_Z1 + 1, d + 2, 69, BODY_Z1 + 2, 'metal', PALETTE.bronzeWarm, 'forged_metal');
        paintBox(g, d, 68, BODY_Z0 - 2, d + 2, 69, BODY_Z0 - 1, 'metal', PALETTE.bronzeWarm, 'forged_metal');
        paintBox(g, BODY_X0 - 2, 68, d, BODY_X0 - 1, 69, d + 2, 'metal', PALETTE.bronzeWarm, 'forged_metal');
        paintBox(g, BODY_X1 + 1, 68, d, BODY_X1 + 2, 69, d + 2, 'metal', PALETTE.bronzeWarm, 'forged_metal');
    }
    // Stepped pyramid/hip dome roof (y=74..108, 12 tiers x 3v rise)
    for (let s = 0; s < 12; s++) {
        const y0 = 74 + s * 3;
        const inset = s * 3;
        const x0 = 30 + inset;
        const x1 = 135 - inset;
        const z0 = 30 + inset;
        const z1 = 135 - inset;
        if (x0 >= x1 || z0 >= z1) break;
        paintBox(g, x0, y0, z0, x1, y0 + 2, z1, 'tile', (px, py, pz) => {
            if (px <= x0 + 1 || px >= x1 - 1 || pz <= z0 + 1 || pz >= z1 - 1) return (s % 2 === 0) ? PALETTE.indigoSlateLight : PALETTE.indigoSlateMid;
            return (s % 2 === 0) ? PALETTE.indigoSlateDark : PALETTE.indigoSlateDeep;
        }, 'default');
        // Bronze cardinal roof ribs
        paintBox(g, 81, y0, z0, 84, y0 + 2, z0 + 2, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, 81, y0, z1 - 2, 84, y0 + 2, z1, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, x0, y0, 81, x0 + 2, y0 + 2, 84, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, x1 - 2, y0, 81, x1, y0 + 2, 84, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // Upper Clerestory Oculus Drum (x=58..107, z=58..107, y=109..127)
    paintBox(g, 58, 109, 58, 107, 127, 107, 'ashlar', basaltTone, 'default');
    clearBox(g, 64, 111, 64, 101, 124, 101);
    // 4 Clerestory window openings
    clearBox(g, 74, 112, 101, 91, 122, 107);
    clearBox(g, 74, 112, 58, 91, 122, 64);
    clearBox(g, 58, 112, 74, 64, 122, 91);
    clearBox(g, 101, 112, 74, 107, 122, 91);
    // Central glowing violet-cyan resonance lantern core
    paintBox(g, 78, 109, 78, 87, 121, 87, 'plaster', PALETTE.lampEchoViolet, 'emissive_glow');

    // Upper Crown Tier & Monumental Bronze Tuning-Fork Spire (y=128..171)
    for (let s = 0; s < 5; s++) {
        const y0 = 128 + s * 3;
        const inset = s * 5;
        paintBox(g, 56 + inset, y0, 56 + inset, 109 - inset, y0 + 2, 109 - inset, 'tile', (s & 1) === 0 ? PALETTE.indigoSlateMid : PALETTE.indigoSlateDark, 'default');
    }
    // Bronze tuning-fork pedestal & twin prongs (y=142..171)
    paintBox(g, 75, 142, 75, 90, 146, 90, 'metal', PALETTE.bronzeDark, 'forged_metal');
    paintBox(g, 72, 147, 80, 93, 149, 85, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 72, 150, 80, 76, 171, 85, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 89, 150, 80, 93, 171, 85, 'metal', PALETTE.bronzeBright, 'forged_metal');
    // Central pedestal stem supporting CROWN_ROTOR_NODE
    paintBox(g, 81, 147, 81, 84, 151, 84, 'metal', PALETTE.bronzeDark, 'forged_metal');

    return g;
}

function buildResonatorRingGrid(radius, thickness, baseHex, glowHex) {
    const dim = (radius + 3) * 2;
    const g = new VoxelCraftGrid(dim, 6, dim, { voxelSizeMeters: VS });
    const c = (dim - 1) * 0.5;
    for (let z = 0; z < dim; z++) {
        for (let x = 0; x < dim; x++) {
            const r = Math.hypot(x - c, z - c);
            if (r >= radius - thickness && r <= radius + 0.5) {
                const isCardinal = Math.abs(x - c) <= 1.8 || Math.abs(z - c) <= 1.8;
                if (isCardinal) {
                    paintBox(g, x, 1, z, x, 4, z, 'plaster', glowHex, 'emissive_rune');
                } else {
                    paintBox(g, x, 1, z, x, 4, z, 'metal', baseHex, 'forged_metal');
                }
            }
        }
    }
    return g;
}

function buildCrownRotorGrid() {
    const g = new VoxelCraftGrid(13, 13, 13, { voxelSizeMeters: VS });
    paintBox(g, 3, 3, 3, 9, 9, 9, 'plaster', PALETTE.lampEchoCyan, 'emissive_glow');
    paintBox(g, 1, 5, 5, 11, 7, 7, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 5, 5, 1, 7, 7, 11, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 5, 1, 5, 7, 11, 7, 'metal', PALETTE.bronzeDark, 'forged_metal');
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.72,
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
    id: "west_resonance_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 729,
    spillRimY: 0.65,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_resonance_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.6563,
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
        id: "west_resonance_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.6563,
          y: 0.8,
          z: -1.5563,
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
    id: "east_resonance_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 729,
    spillRimY: 0.65,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_resonance_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.6563,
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
        id: "east_resonance_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.6563,
          y: 0.8,
          z: -1.5563,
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
    id: "west_resonance_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.6563,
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

    const g = buildBaseGrid();
    const lowerRingGrid = buildResonatorRingGrid(18, 3.2, PALETTE.bronzeBright, PALETTE.lampEchoCyan);
    const upperRingGrid = buildResonatorRingGrid(16, 3.2, PALETTE.indigoSlateMid, PALETTE.lampEchoViolet);
    const crownRotorGrid = buildCrownRotorGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lowerRingGrid, LOWER_RING_NODE);
    effectiveCtx?.inspectGrid?.(upperRingGrid, UPPER_RING_NODE);
    effectiveCtx?.inspectGrid?.(crownRotorGrid, CROWN_ROTOR_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.76,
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

    // Pivot-centered kinetic attachments (ZERO double offset)
    attachKineticChild(handle, LOWER_RING_NODE, lowerRingGrid, [wx(82.5), wy(40), wz(82.5)], +(3.0 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, UPPER_RING_NODE, upperRingGrid, [wx(82.5), wy(58), wz(82.5)], +(3.0 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, CROWN_ROTOR_NODE, crownRotorGrid, [wx(82.5), wy(150), wz(82.5)], +(6.5 * VS).toFixed(5), lodLevel);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.375,10.75,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.35,"hz":3.35,"floorY":0,"ceiling":9.1375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
