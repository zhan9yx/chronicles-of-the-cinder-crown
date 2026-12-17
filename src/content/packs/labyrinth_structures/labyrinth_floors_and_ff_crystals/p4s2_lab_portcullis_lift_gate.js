/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_portcullis_lift_gate.js
 * Phase 4 (Wave P4B25) Building Upgrade:
 * `c6_lab_portcullis_lift_gate` (铁栅升降闸 / Counterweight Iron Portcullis Gate).
 * Pack: `pack_c6_labyrinth_floors_and_ff_crystals`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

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

const VS = 0.1;
const GRID_W = 122;
const GRID_H = 88;
const GRID_D = 92;

// Exact occupied footprint envelope: X = 8..113 (10.6m), Z = 6..85 (8.0m)
const ENV_X0 = 8;
const ENV_X1 = 113;
const ENV_Z0 = 6;
const ENV_Z1 = 85;
const BODY_X0 = 12;
const BODY_X1 = 109;
const BODY_Z0 = 18;
const BODY_Z1 = 74;
const GRADE = 0;
const FLOOR1 = 5;
const PLATE = 54;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 61.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 46.0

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
        x: wx(60.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((24 * VS).toFixed(4)),
        heightMeters: Number((26 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'central_carriageway',
            name: '中央券洞通道',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(46),
                maxX: wx(75),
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
                minX: wx(18),
                maxX: wx(39),
                minZ: wz(24),
                maxZ: wz(68),
            }),
        }),
        Object.freeze({
            id: 'east_counterweight_armory',
            name: '东侧配重军械室',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(82),
                maxX: wx(103),
                minZ: wz(24),
                maxZ: wz(68),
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
        makeSocket('sock_gate_south', '南侧券洞主闸门通道', [wx(60.5), wy(FLOOR1), wz(80)], [wx(60.5), wy(FLOOR1), wz(74)], [wx(60.5), wy(FLOOR1), wz(62)]),
        makeSocket('sock_gate_north', '北侧券洞后闸门通道', [wx(60.5), wy(FLOOR1), wz(10)], [wx(60.5), wy(FLOOR1), wz(18)], [wx(60.5), wy(FLOOR1), wz(30)]),
        makeSocket('sock_portcullis_grate', '黑铁尖齿升降闸扇', [wx(60.5), wy(FLOOR1), wz(54)], [wx(60.5), wy(18), wz(46)], [wx(60.5), wy(FLOOR1), wz(58)], GRATE_NODE),
        makeSocket('sock_winch_lever', '西哨所绞盘止逆铁柄', [wx(28), wy(FLOOR1), wz(52)], [wx(24), wy(14), wz(46)], [wx(29), wy(FLOOR1), wz(56)], RATCHET_NODE),
        makeSocket('sock_guard_bench', '西哨所值班木凳', [wx(28), wy(FLOOR1), wz(34)], [wx(23), wy(9), wz(30)], [wx(29), wy(FLOOR1), wz(36)]),
        makeSocket('sock_garrison_chest', '东哨所守备军械箱', [wx(91), wy(FLOOR1), wz(52)], [wx(96), wy(11), wz(46)], [wx(90), wy(FLOOR1), wz(56)]),
        makeSocket('sock_alarm_bell', '前檐青铜警钟', [wx(60.5), wy(FLOOR1), wz(76)], [wx(60.5), wy(56), wz(71)], [wx(60.5), wy(FLOOR1), wz(79)], BELL_NODE),
        makeSocket('sock_culvert_sump', '东侧暗渠石槽蓄水池', [wx(99), wy(FLOOR1), wz(84)], [wx(99), wy(6), wz(81)], [wx(99), wy(FLOOR1), wz(85)]),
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
        pivot: Object.freeze([wx(60.5), wy(4), wz(46)]),
    }),
    Object.freeze({
        node: RATCHET_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(60.5), wy(62), wz(46)]),
    }),
    Object.freeze({
        node: BELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.18,
        speed: 1.35,
        pivot: Object.freeze([wx(60.5), wy(65), wz(71)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_gate_south',
            kind: 'door',
            socket: 'sock_gate_south',
            at: Object.freeze([wx(60.5), wy(20), wz(74)]),
        }),
        Object.freeze({
            id: 'door_gate_north',
            kind: 'door',
            socket: 'sock_gate_north',
            at: Object.freeze([wx(60.5), wy(20), wz(18)]),
        }),
        Object.freeze({
            id: 'control_portcullis_grate',
            kind: 'control',
            socket: 'sock_portcullis_grate',
            node: GRATE_NODE,
            at: Object.freeze([wx(60.5), wy(18), wz(46)]),
        }),
        Object.freeze({
            id: 'control_winch_ratchet',
            kind: 'control',
            socket: 'sock_winch_lever',
            node: RATCHET_NODE,
            at: Object.freeze([wx(24), wy(14), wz(46)]),
        }),
        Object.freeze({
            id: 'seat_west_guard_bench',
            kind: 'seat',
            socket: 'sock_guard_bench',
            at: Object.freeze([wx(23), wy(9), wz(30)]),
        }),
        Object.freeze({
            id: 'storage_garrison_armory',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['weapon', 'armor', 'key', 'supply']),
            socket: 'sock_garrison_chest',
            at: Object.freeze([wx(96), wy(11), wz(46)]),
        }),
        Object.freeze({
            id: 'control_alarm_bell',
            kind: 'control',
            socket: 'sock_alarm_bell',
            node: BELL_NODE,
            at: Object.freeze([wx(60.5), wy(56), wz(71)]),
        }),
        Object.freeze({
            id: 'water_culvert_sump',
            kind: 'water',
            socket: 'sock_culvert_sump',
            at: Object.freeze([wx(99), wy(5), wz(80)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(28.5), wy(20), wz(73)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(92.5), wy(20), wz(73)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(28.5), wy(40), wz(73)]), size: Object.freeze([0.6, 0.95]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(92.5), wy(40), wz(73)]), size: Object.freeze([0.6, 0.95]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(28.5), wy(40), wz(19)]), size: Object.freeze([0.6, 0.95]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(92.5), wy(40), wz(19)]), size: Object.freeze([0.6, 0.95]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(13), wy(20), wz(46)]), size: Object.freeze([0.75, 1.1]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(108), wy(20), wz(46)]), size: Object.freeze([0.75, 1.1]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9ec0d4, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(48), wy(64), wz(63)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4c87a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(73), wy(64), wz(63)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4c87a, opacity: 0.48 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(37), wy(43), wz(75.2)]), size: Object.freeze([0.95, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 0.0 }),
    Object.freeze({ position: Object.freeze([wx(84), wy(43), wz(75.2)]), size: Object.freeze([0.95, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([wx(37), wy(43), wz(16.8)]), size: Object.freeze([0.95, 2.1]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([wx(84), wy(43), wz(16.8)]), size: Object.freeze([0.95, 2.1]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 3.1 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'culvert_drain_pool',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(91) - 0.05).toFixed(4)), Number((wz(77) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(109) + 0.05).toFixed(4)), Number((wz(77) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(109) + 0.05).toFixed(4)), Number((wz(83) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(91) - 0.05).toFixed(4)), Number((wz(83) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.48,
            rimY: 0.7,
            waveM: 0.03,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'gargoyle_culvert_seep',
            kind: 'pour',
            source: Object.freeze([wx(100), 1.65, wz(75)]),
            receiver: 'culvert_drain_pool',
            landingXZ: Object.freeze([wx(100), wz(80)]),
            widthM: 0.16,
        }),
    ]),
});

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function stoneTone(x, y, z, allowMoss = false) {
    const course = Math.floor(y / 3);
    const isMortarRow = y % 3 === 0;
    const brickX = Math.floor((x + (course & 1) * 3) / 6);
    const brickZ = Math.floor((z + (course & 1) * 3) / 6);
    const h = hash3(brickX, course, brickZ);
    const micro = hash3(x, y, z);
    if (allowMoss && y <= 15 && h < 48) return PALETTE.stoneMoss;
    if (isMortarRow && micro < 120) return PALETTE.basaltDeep;
    if (h < 54) return PALETTE.basaltDeep;
    if (h < 124) return PALETTE.stoneDark;
    if (h < 184) return PALETTE.stoneMid;
    if (h < 224) return PALETTE.stoneWarm;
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
    const sx = 28;
    const sy = 30;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    for (let i = 0; i < 6; i++) {
        const bx = 1 + i * 5;
        paintBox(sub, bx, 3, 1, bx + 1, sy - 1, 2, 'metal', PALETTE.ironDark, 'metal');
        paintBox(sub, bx, 0, 1, bx + 1, 2, 2, 'metal', PALETTE.ironRivet, 'metal');
    }
    for (const by of [4, 11, 18, 25, 28]) {
        paintBox(sub, 0, by, 0, sx - 1, by + 1, 3, 'metal', PALETTE.ironMid, 'metal');
    }
    for (let x = 2; x <= sx - 3; x += 5) {
        for (const by of [4, 11, 18, 25]) {
            sub.set(x, by, 0, samplePaint('metal', PALETTE.ironRivet, x, by, 0), 'metal');
            sub.set(x, by, 3, samplePaint('metal', PALETTE.ironRivet, x, by, 3), 'metal');
        }
    }
    paintBox(sub, 11, 14, 0, 16, 19, 3, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(sub, 12, 15, 0, 15, 18, 3, 'metal', PALETTE.bronzeDark, 'metal');
    return sub;
}

function buildRatchetWheelGrid() {
    const sx = 8;
    const sy = 14;
    const sz = 14;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 0, 6, 6, sx - 1, 7, 7, 'metal', PALETTE.ironDark, 'metal');
    const cy = 6.5;
    const cz = 6.5;
    for (let y = 0; y < sy; y++) {
        for (let z = 0; z < sz; z++) {
            const dy = y - cy;
            const dz = z - cz;
            const r = Math.hypot(dy, dz);
            if (r <= 6.2 && r >= 3.8) {
                paintBox(sub, 1, y, z, 2, y, z, 'metal', PALETTE.bronzeGear, 'metal');
                paintBox(sub, 5, y, z, 6, y, z, 'metal', PALETTE.bronzeGear, 'metal');
            }
            if (r <= 4.0) {
                paintBox(sub, 2, y, z, 5, y, z, 'timber', PALETTE.timberMid, 'timber');
            }
        }
    }
    for (let k = 0; k < 8; k++) {
        const ang = (k * Math.PI) / 4;
        const ty = Math.round(cy + Math.sin(ang) * 6.2);
        const tz = Math.round(cz + Math.cos(ang) * 6.2);
        if (ty >= 0 && ty < sy && tz >= 0 && tz < sz) {
            sub.set(1, ty, tz, samplePaint('metal', PALETTE.bronzeDark, 1, ty, tz), 'metal');
            sub.set(6, ty, tz, samplePaint('metal', PALETTE.bronzeDark, 6, ty, tz), 'metal');
        }
    }
    return sub;
}

function buildAlarmBellGrid() {
    const sx = 8;
    const sy = 10;
    const sz = 8;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 3, 7, 3, 4, 9, 4, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 2, 4, 2, 5, 7, 5, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(sub, 1, 1, 1, 6, 3, 6, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(sub, 0, 0, 0, 7, 1, 7, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(sub, 3, 0, 3, 4, 2, 4, 'metal', PALETTE.ironRivet, 'metal');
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

    // 1. Grounded foundation plinth (y = 0..4, X = 8..113, Z = 12..78) with basalt curb & mossed ashlar
    paintBox(g, 8, 0, 12, 113, 4, 78, 'ashlar', (x, y, z) => {
        if (y === 0 || y === 1) return PALETTE.basaltDeep;
        if (y === 4 && (x === 8 || x === 113 || z === 12 || z === 78)) return PALETTE.stoneTrim;
        return stoneTone(x, y, z, true);
    }, 'ashlar');
    // North (-Z, z = 6..12) & South (+Z, z = 78..82) approach stone slabs
    paintBox(g, 42, 0, 6, 79, 3, 12, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 42, 0, 78, 79, 3, 82, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'ashlar');
    // Central cobblestone carriageway paving with wheel ruts & portcullis drop-slot
    paintBox(g, 46, 4, 12, 75, 4, 78, 'ashlar', (x, y, z) =>
        (x === 52 || x === 53 || x === 68 || x === 69) ? PALETTE.basaltDeep : stoneTone(x, y, z, false),
        'ashlar',
    );
    clearBox(g, 47, 4, 45, 74, 4, 47);
    paintBox(g, 47, 3, 45, 74, 3, 47, 'metal', PALETTE.ironDark, 'metal');

    // 2. Twin Guardhouse Bastions + Central Vaulted Arch Block (y = 5..54) with deep weathered ashlar courses
    paintBox(g, 12, 5, 18, 109, 54, 74, 'ashlar', (x, y, z) => {
        if (y === 5 || y === 6) return PALETTE.basaltDeep;
        if (y === 12 || y === 30 || y === 49) return PALETTE.stoneTrim;
        if (y === 53 || y === 54) return PALETTE.stoneDark;
        return stoneTone(x, y, z, y < 18);
    }, 'ashlar');

    // Rusticated basalt base dado stepping 1 voxel proud on all 4 facades (y = 5..11)
    paintBox(g, 11, 5, 19, 11, 11, 73, 'ashlar', (x, y, z) => y === 11 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 110, 5, 19, 110, 11, 73, 'ashlar', (x, y, z) => y === 11 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 13, 5, 75, 44, 11, 75, 'ashlar', (x, y, z) => y === 11 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 77, 5, 75, 108, 11, 75, 'ashlar', (x, y, z) => y === 11 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 13, 5, 17, 44, 11, 17, 'ashlar', (x, y, z) => y === 11 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 77, 5, 17, 108, 11, 17, 'ashlar', (x, y, z) => y === 11 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');

    // Horizontal stone stringcourses & riveted forged-iron / bronze tie-bands wrapping all 4 walls
    for (const bandY of [13, 31, 48]) {
        const col = bandY === 31 ? PALETTE.bronzeDark : PALETTE.ironDark;
        paintBox(g, 11, bandY, 17, 11, bandY, 75, 'metal', col, 'metal');
        paintBox(g, 110, bandY, 17, 110, bandY, 75, 'metal', col, 'metal');
        paintBox(g, 11, bandY, 75, 44, bandY, 75, 'metal', col, 'metal');
        paintBox(g, 77, bandY, 75, 110, bandY, 75, 'metal', col, 'metal');
        paintBox(g, 11, bandY, 17, 44, bandY, 17, 'metal', col, 'metal');
        paintBox(g, 77, bandY, 17, 110, bandY, 17, 'metal', col, 'metal');
    }

    // Side-wall vertical stone pilasters & iron rivet bosses (West x=10..11, East x=110..111)
    for (const pz of [25, 36, 54, 65]) {
        paintBox(g, 10, 5, pz, 11, 50, pz + 2, 'ashlar', (x, y, z) =>
            (y === 12 || y === 30 || y === 50) ? PALETTE.stoneTrim : stoneTone(x, y, z, y < 16), 'ashlar');
        paintBox(g, 110, 5, pz, 111, 50, pz + 2, 'ashlar', (x, y, z) =>
            (y === 12 || y === 30 || y === 50) ? PALETTE.stoneTrim : stoneTone(x, y, z, y < 16), 'ashlar');
        // Bronze/iron pilaster clamping rings
        for (const ry of [18, 36, 46]) {
            paintBox(g, 10, ry, pz, 10, ry + 1, pz + 2, 'metal', PALETTE.ironMid, 'metal');
            paintBox(g, 111, ry, pz, 111, ry + 1, pz + 2, 'metal', PALETTE.ironMid, 'metal');
        }
    }

    // Front & rear mid-bastion vertical pilasters & recessed decorative relief panels
    for (const px of [19, 36, 84, 101]) {
        paintBox(g, px, 12, 75, px + 1, 50, 75, 'ashlar', (x, y, z) => stoneTone(x, y, z, false), 'ashlar');
        paintBox(g, px, 12, 17, px + 1, 50, 17, 'ashlar', (x, y, z) => stoneTone(x, y, z, false), 'ashlar');
    }
    // Bronze heraldic shield bosses flanking upper front & rear arch spandrels
    for (const sx of [41, 78]) {
        paintBox(g, sx, 38, 75, sx + 2, 42, 76, 'metal', PALETTE.bronzeDark, 'metal');
        paintBox(g, sx + 1, 39, 76, sx + 1, 41, 76, 'metal', PALETTE.bronzeGear, 'metal');
        paintBox(g, sx, 38, 16, sx + 2, 42, 17, 'metal', PALETTE.bronzeDark, 'metal');
        paintBox(g, sx + 1, 39, 16, sx + 1, 41, 16, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 3. Carve central vaulted carriageway (x = 46..75, z = 18..74, y = 5..44)
    const archCx = 60.5;
    const archCy = 29.0;
    const archR = 15.0;
    for (let x = 46; x <= 75; x++) {
        for (let y = 5; y <= 45; y++) {
            const inside = y <= archCy || Math.hypot(x - archCx, y - archCy) <= archR;
            if (inside) {
                for (let z = 17; z <= 75; z++) {
                    g.clear(x, y, z);
                }
            }
        }
    }

    // Recessed portcullis vertical guide channels in carriageway walls & vault slot
    paintBox(g, 45, 5, 44, 45, 44, 48, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 76, 5, 44, 76, 44, 48, 'metal', PALETTE.ironDark, 'metal');
    clearBox(g, 46, 30, 45, 75, 54, 47);
    // Arch voussoir rings on front (+Z) and rear (-Z) facades with alternating dark/warm/trim stones
    for (let x = 43; x <= 78; x++) {
        for (let y = 28; y <= 47; y++) {
            const d = Math.hypot(x - archCx, y - archCy);
            if (d >= archR - 0.2 && d <= archR + 2.8) {
                const seg = Math.floor((Math.atan2(y - archCy, x - archCx) + Math.PI) * 5);
                const col = seg % 3 === 0 ? PALETTE.stoneTrim : seg % 3 === 1 ? PALETTE.stoneDark : PALETTE.stoneWarm;
                g.set(x, y, 75, samplePaint('ashlar', col, x, y, 75), 'ashlar');
                g.set(x, y, 17, samplePaint('ashlar', col, x, y, 17), 'ashlar');
                if (d >= archR + 1.8) {
                    g.set(x, y, 76, samplePaint('metal', PALETTE.ironMid, x, y, 76), 'metal');
                    g.set(x, y, 16, samplePaint('metal', PALETTE.ironMid, x, y, 16), 'metal');
                }
            }
        }
    }
    // Front & rear arch keystone rune locks (emissive_rune 4x3x2, anchored into bronze-trimmed header)
    paintBox(g, 58, 45, 74, 63, 50, 76, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(g, 59, 46, 75, 62, 48, 76, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');
    paintBox(g, 58, 45, 16, 63, 50, 18, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(g, 59, 46, 16, 62, 48, 17, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');

    // Interior vaulted carriageway twin wall sconces (glowing through arch from front/rear)
    for (const cz of [28, 64]) {
        paintBox(g, 46, 19, cz, 47, 20, cz + 2, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, 46, 21, cz, 47, 23, cz + 1, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
        paintBox(g, 74, 19, cz, 75, 20, cz + 2, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, 74, 21, cz, 75, 23, cz + 1, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
    }

    // 4. Hollow walkable bastion guardrooms (West: winch room; East: counterweight armory)
    clearBox(g, 18, 5, 24, 39, 27, 68);
    clearBox(g, 82, 5, 24, 103, 27, 68);
    clearBox(g, 40, 5, 39, 45, 23, 53);
    clearBox(g, 76, 5, 39, 81, 23, 53);
    clearBox(g, 24, 5, 17, 34, 23, 23);
    paintBox(g, 40, 24, 38, 45, 25, 54, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 76, 24, 38, 81, 25, 54, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 23, 24, 17, 35, 25, 23, 'timber', PALETTE.timberDark, 'timber');

    // Interior furnishings (West: winch lever console + guard bench; East: counterweight stone box + armory chest)
    paintBox(g, 20, 5, 42, 26, 11, 50, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 21, 12, 44, 24, 18, 48, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(g, 25, 11, 45, 26, 19, 46, 'metal', PALETTE.ironRivet, 'metal');
    paintBox(g, 20, 5, 27, 25, 9, 34, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 94, 5, 41, 101, 12, 51, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 94, 12, 41, 101, 13, 51, 'metal', PALETTE.ironRivet, 'metal');
    paintBox(g, 96, 10, 44, 99, 11, 48, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(g, 88, 5, 26, 98, 22, 34, 'ashlar', PALETTE.stoneDark, 'ashlar');
    paintBox(g, 88, 12, 26, 98, 14, 34, 'metal', PALETTE.ironMid, 'metal');

    // 5. Window embrasures (matching 8 bastion glassPanes) with framed sills, headers & iron mullions
    for (const cx of [28, 92]) {
        clearBox(g, cx - 2, 15, 70, cx + 3, 25, 75);
        paintBox(g, cx - 3, 14, 73, cx + 4, 14, 76, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 3, 26, 73, cx + 4, 26, 76, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 3, 15, 74, cx - 3, 25, 75, 'ashlar', PALETTE.basaltDeep, 'ashlar');
        paintBox(g, cx + 4, 15, 74, cx + 4, 25, 75, 'ashlar', PALETTE.basaltDeep, 'ashlar');
        paintBox(g, cx, 15, 74, cx + 1, 25, 74, 'metal', PALETTE.ironDark, 'metal');

        clearBox(g, cx - 2, 36, 70, cx + 3, 44, 75);
        paintBox(g, cx - 3, 35, 73, cx + 4, 35, 76, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 3, 45, 73, cx + 4, 45, 76, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        clearBox(g, cx - 2, 36, 17, cx + 3, 44, 22);
        paintBox(g, cx - 3, 35, 16, cx + 4, 35, 19, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 3, 45, 16, cx + 4, 45, 19, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    }
    // West & East bastion side windows with carved stone surrounds & iron grilles
    clearBox(g, 10, 15, 43, 16, 25, 49);
    paintBox(g, 10, 14, 42, 12, 14, 50, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 10, 26, 42, 12, 26, 50, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 11, 15, 46, 11, 25, 46, 'metal', PALETTE.ironDark, 'metal');

    clearBox(g, 105, 15, 43, 111, 25, 49);
    paintBox(g, 109, 14, 42, 111, 14, 50, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 109, 26, 42, 111, 26, 50, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 110, 15, 46, 110, 25, 46, 'metal', PALETTE.ironDark, 'metal');

    // Upper side-wall glowing rune ward slits (East x=109..110 & West x=11..12, y=37..43, z=44..48)
    paintBox(g, 10, 36, 43, 12, 44, 49, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    paintBox(g, 10, 37, 44, 11, 43, 48, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(g, 10, 38, 45, 11, 42, 47, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune'); // 2x5x3

    paintBox(g, 109, 36, 43, 111, 44, 49, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    paintBox(g, 110, 37, 44, 111, 43, 48, 'metal', PALETTE.bronzeDark, 'metal');
    paintBox(g, 110, 38, 45, 111, 42, 47, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune'); // 2x5x3

    // 6. Corner Stepped Buttresses (all 4 corners + flanking arch piers, grounded to plinth)
    const buttressBoxes = [
        [8, 13, 73, 77],
        [108, 113, 73, 77],
        [8, 13, 15, 19],
        [108, 113, 15, 19],
        [40, 44, 74, 77],
        [77, 81, 74, 77],
        [40, 44, 15, 18],
        [77, 81, 15, 18],
    ];
    for (const [bx0, bx1, bz0, bz1] of buttressBoxes) {
        paintBox(g, bx0, 5, bz0, bx1, 28, bz1, 'ashlar', (x, y, z) =>
            (y === 12 || y === 20) ? PALETTE.basaltDeep : stoneTone(x, y, z, y < 16), 'ashlar');
        paintBox(g, bx0, 29, bz0, bx1, 30, bz1, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, bx0 + 1, 31, bz0, bx1 - 1, 48, bz1, 'ashlar', (x, y, z) => stoneTone(x, y, z, false), 'ashlar');
        paintBox(g, bx0 + 1, 49, bz0, bx1 - 1, 50, bz1, 'metal', PALETTE.ironMid, 'metal');
    }

    // 7. Corbelled Machicolations (y = 51..54) & Parapet Battlements / Crenellations (y = 55..62)
    for (let x = 14; x <= 107; x += 4) {
        paintBox(g, x, 51, 75, x + 1, 53, 76, 'ashlar', PALETTE.basaltDeep, 'ashlar');
        paintBox(g, x, 51, 16, x + 1, 53, 17, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    }
    for (let z = 20; z <= 71; z += 4) {
        paintBox(g, 10, 51, z, 11, 53, z + 1, 'ashlar', PALETTE.basaltDeep, 'ashlar');
        paintBox(g, 110, 51, z, 111, 53, z + 1, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    }
    paintBox(g, 10, 54, 16, 111, 55, 76, 'ashlar', (x, y, z) =>
        y === 55 ? PALETTE.stoneTrim : PALETTE.basaltDeep, 'ashlar');
    for (let x = 12; x <= 109; x++) {
        const isMerlon = ((x - 12) % 8) < 5;
        const topY = isMerlon ? 62 : 58;
        paintBox(g, x, 56, 73, x, topY, 75, 'ashlar', (px, py, pz) =>
            py === topY ? PALETTE.basaltDeep : py === topY - 1 ? PALETTE.stoneTrim : stoneTone(px, py, pz, false), 'ashlar');
        paintBox(g, x, 56, 17, x, topY, 19, 'ashlar', (px, py, pz) =>
            py === topY ? PALETTE.basaltDeep : py === topY - 1 ? PALETTE.stoneTrim : stoneTone(px, py, pz, false), 'ashlar');
    }
    for (let z = 19; z <= 73; z++) {
        const isMerlon = ((z - 19) % 8) < 5;
        const topY = isMerlon ? 62 : 58;
        paintBox(g, 11, 56, z, 13, topY, z, 'ashlar', (px, py, pz) =>
            py === topY ? PALETTE.basaltDeep : py === topY - 1 ? PALETTE.stoneTrim : stoneTone(px, py, pz, false), 'ashlar');
        paintBox(g, 108, 56, z, 110, topY, z, 'ashlar', (px, py, pz) =>
            py === topY ? PALETTE.basaltDeep : py === topY - 1 ? PALETTE.stoneTrim : stoneTone(px, py, pz, false), 'ashlar');
    }

    // Four Corner Battlement Fire Braziers (visible from Front, Rear, AND East/West Side Night views!)
    const cornerBraziers = [
        [11, 62, 72],
        [107, 62, 72],
        [11, 62, 17],
        [107, 62, 17],
    ];
    for (const [bx, by, bz] of cornerBraziers) {
        paintBox(g, bx, by, bz, bx + 3, by + 1, bz + 3, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, bx, by + 2, bz, bx + 3, by + 2, bz + 3, 'metal', PALETTE.bronzeDark, 'metal');
        paintBox(g, bx + 1, by + 2, bz + 1, bx + 2, by + 4, bz + 2, 'emissive_glow', PALETTE.brazierFire, 'emissive_glow'); // 2x3x2 core
        // Corner iron cage posts
        g.set(bx, by + 3, bz, samplePaint('metal', PALETTE.ironMid, bx, by + 3, bz), 'metal');
        g.set(bx + 3, by + 3, bz, samplePaint('metal', PALETTE.ironMid, bx + 3, by + 3, bz), 'metal');
        g.set(bx, by + 3, bz + 3, samplePaint('metal', PALETTE.ironMid, bx, by + 3, bz + 3), 'metal');
        g.set(bx + 3, by + 3, bz + 3, samplePaint('metal', PALETTE.ironMid, bx + 3, by + 3, bz + 3), 'metal');
    }

    // 8. Overhead Counterweight Winch Gantry House (x = 34..87, z = 28..64, y = 55..72)
    paintBox(g, 34, 55, 28, 87, 72, 64, 'ashlar', (x, y, z) => {
        if (x === 34 || x === 35 || x === 86 || x === 87 || z === 28 || z === 64) {
            return stoneTone(x, y, z, false);
        }
        return PALETTE.stoneDark;
    }, 'ashlar');
    clearBox(g, 38, 56, 32, 83, 70, 60);
    for (const bx of [34, 46, 60, 74, 87]) {
        paintBox(g, bx, 55, 64, bx, 72, 65, 'timber', PALETTE.timberDark, 'timber');
        paintBox(g, bx, 55, 27, bx, 72, 28, 'timber', PALETTE.timberDark, 'timber');
    }
    for (const bz of [28, 40, 52, 64]) {
        paintBox(g, 33, 55, bz, 34, 72, bz, 'timber', PALETTE.timberDark, 'timber');
        paintBox(g, 87, 55, bz, 88, 72, bz, 'timber', PALETTE.timberDark, 'timber');
    }
    paintBox(g, 34, 62, 65, 87, 63, 65, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 34, 62, 27, 87, 63, 27, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 33, 62, 28, 33, 63, 64, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 88, 62, 28, 88, 63, 64, 'timber', PALETTE.timberMid, 'timber');
    clearBox(g, 44, 61, 61, 52, 67, 65);
    clearBox(g, 69, 61, 61, 77, 67, 65);
    // Winch gantry East & West side watch lanterns (emissive_glow 2x3x3, visible from side night view)
    paintBox(g, 31, 61, 44, 33, 62, 48, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 31, 63, 45, 32, 65, 47, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
    paintBox(g, 31, 66, 45, 33, 66, 47, 'metal', PALETTE.ironRivet, 'metal');

    paintBox(g, 88, 61, 44, 90, 62, 48, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 89, 63, 45, 90, 65, 47, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
    paintBox(g, 88, 66, 45, 90, 66, 47, 'metal', PALETTE.ironRivet, 'metal');

    // Front alarm-bell timber projection bracket (z = 64..73, y = 66..68)
    paintBox(g, 58, 66, 64, 63, 68, 73, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 59, 64, 65, 62, 65, 69, 'timber', PALETTE.timberMid, 'timber');

    // 9. Pitched Dark Slate Gable Roof over Winch Gantry (y = 73..84, stepped 1 voxel per layer)
    for (let step = 0; step <= 11; step++) {
        const y = 73 + step;
        const z0 = 26 + step;
        const z1 = 66 - step;
        if (z0 > z1) break;
        const x0 = 32;
        const x1 = 89;
        paintBox(g, x0, y, z0, x1, y, z1, 'tile', (px, py, pz) =>
            (pz === z0 || pz === z1 || px === x0 || px === x1) ? PALETTE.slateEdge : ((px + step) % 4 === 0 ? PALETTE.basaltDeep : PALETTE.slateDark),
            'tile',
        );
        if (step < 10) {
            paintBox(g, 34, y, z0 + 1, 35, y, z1 - 1, 'timber', PALETTE.timberMid, 'timber');
            paintBox(g, 86, y, z0 + 1, 87, y, z1 - 1, 'timber', PALETTE.timberMid, 'timber');
        }
    }
    paintBox(g, 32, 85, 45, 89, 85, 47, 'metal', PALETTE.ironDark, 'metal');
    for (const fx of [35, 60, 86]) {
        paintBox(g, fx, 86, 46, fx + 1, 87, 46, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 10. Banner mounting crossbars (anchored to stone facades at z = 74..76 and z = 16..18)
    for (const bx of [37, 84]) {
        paintBox(g, bx - 5, 53, 74, bx + 5, 54, 76, 'metal', PALETTE.ironMid, 'metal');
        paintBox(g, bx - 5, 53, 16, bx + 5, 54, 18, 'metal', PALETTE.ironMid, 'metal');
    }

    // 11. Eight Iron-Caged Dungeon Wall Sconces (4 Front/Rear + 4 East/West Side, emissive_glow 3x3x3)
    const frontRearTorches = [
        [40, 26, 76, 74, 77],
        [81, 26, 76, 74, 77],
        [40, 26, 15, 15, 18],
        [81, 26, 15, 15, 18],
    ];
    for (const [tx, ty, tz, bz0, bz1] of frontRearTorches) {
        paintBox(g, tx, ty - 2, bz0, tx + 2, ty - 1, bz1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, tx, ty, tz, tx + 2, ty + 2, tz + 2, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
        paintBox(g, tx, ty + 3, tz, tx + 2, ty + 3, tz + 2, 'metal', PALETTE.ironRivet, 'metal');
    }
    // Four East & West exterior stone-bracketed lanterns (strictly within ENV_X0=8..ENV_X1=113)
    const sideWallLanterns = [
        [9, 25, 31, 9, 12],
        [9, 25, 59, 9, 12],
        [110, 25, 31, 109, 112],
        [110, 25, 59, 109, 112],
    ];
    for (const [lx, ly, lz, bx0, bx1] of sideWallLanterns) {
        paintBox(g, bx0, ly - 2, lz, bx1, ly - 1, lz + 2, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 2, ly + 2, lz + 2, 'emissive_glow', PALETTE.lampAlarm, 'emissive_glow');
        paintBox(g, lx, ly + 3, lz, lx + 2, ly + 3, lz + 2, 'metal', PALETTE.ironRivet, 'metal');
    }

    // 12. Front-East Dry-Masonry Subterranean Drainage Culvert (z = 75..85, zero baked water voxels)
    paintBox(g, 89, 0, 75, 111, 1, 85, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 89, 2, 75, 90, 6, 85, 'ashlar', (x, y, z) => y === 6 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 110, 2, 75, 111, 6, 85, 'ashlar', (x, y, z) => y === 6 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 89, 2, 84, 111, 6, 85, 'ashlar', (x, y, z) => y === 6 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 89, 2, 75, 111, 6, 76, 'ashlar', (x, y, z) => y === 6 ? PALETTE.stoneTrim : stoneTone(x, y, z, true), 'ashlar');
    // Iron-mouthed gargoyle drain spout on east bastion wall (z = 74..77, y = 15..18)
    paintBox(g, 98, 15, 74, 102, 18, 76, 'ashlar', PALETTE.basaltDeep, 'ashlar');
    paintBox(g, 99, 16, 75, 101, 17, 77, 'metal', PALETTE.ironMid, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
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
        waterLayout,
        kineticParts,
    });

    attachKineticChild(handle, GRATE_NODE, grateGrid, [wx(60.5), wy(4), wz(46)], [wx(60.5), wy(4), wz(46)], lodLevel);
    attachKineticChild(handle, RATCHET_NODE, ratchetGrid, [wx(60.5), wy(55), wz(46)], [wx(60.5), wy(62), wz(46)], lodLevel);
    attachKineticChild(handle, BELL_NODE, bellGrid, [wx(60.5), wy(56), wz(71)], [wx(60.5), wy(65), wz(71)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
