/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_subterranean_moss_conservatory.js
 * Phase 4 (Wave P4B31) Building Upgrade:
 * `c9_dws_enc_subterranean_moss_conservatory` (地下苔藓温龛 / Subterranean Warm-Moss Herbal Conservatory).
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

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

const VS = 0.1;
const GRID_W = 124;
const GRID_H = 86;
const GRID_D = 104;

// Exact occupied footprint envelope: X = 10..113 (10.4m), Z = 10..93 (8.4m)
const ENV_X0 = 10;
const ENV_X1 = 113;
const ENV_Z0 = 10;
const ENV_Z1 = 93;
const BODY_X0 = 16;
const BODY_X1 = 107;
const BODY_Z0 = 16;
const BODY_Z1 = 84;
const GRADE = 0;
const FLOOR1 = 5;
const PLATE = 46;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 62.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 52.0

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
        x: wx(61.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((20 * VS).toFixed(4)),
        heightMeters: Number((28 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'warm_moss_conservatory_hall',
            name: '地下矿泉苔藓育苗主厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(20),
                maxX: wx(103),
                minZ: wz(20),
                maxZ: wz(78),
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
        makeSocket('sock_conservatory_door', '南侧铸铁拱门温室入口', [wx(61.5), wy(FLOOR1), wz(90)], [wx(61.5), wy(FLOOR1), wz(84)], [wx(61.5), wy(FLOOR1), wz(72)]),
        makeSocket('sock_vent_fan', '穹顶青铜换气扇', [wx(61.5), wy(FLOOR1), wz(66)], [wx(61.5), wy(71), wz(52)], [wx(61.5), wy(FLOOR1), wz(70)], FAN_NODE),
        makeSocket('sock_sprinkler_arm', '矿泉喷泉双臂旋转雾化器', [wx(61.5), wy(FLOOR1), wz(64)], [wx(61.5), wy(19), wz(52.5)], [wx(61.5), wy(FLOOR1), wz(68)], SPRINKLER_NODE),
        makeSocket('sock_herb_sign', '门廊悬垂银叶草药铭牌', [wx(44), wy(FLOOR1), wz(90)], [wx(44), wy(25), wz(87)], [wx(44), wy(FLOOR1), wz(92)], SIGN_NODE),
        makeSocket('sock_potting_bench', '北侧草药育苗分株台', [wx(50), wy(FLOOR1), wz(32)], [wx(50), wy(12), wz(25)], [wx(50), wy(FLOOR1), wz(36)]),
        makeSocket('sock_garden_bench', '北侧温润石庐歇脚木凳', [wx(64), wy(FLOOR1), wz(32)], [wx(64), wy(9), wz(26)], [wx(64), wy(FLOOR1), wz(35)]),
        makeSocket('sock_herb_chest', '东北草药种子储藏箱', [wx(78), wy(FLOOR1), wz(32)], [wx(78), wy(11), wz(25)], [wx(78), wy(FLOOR1), wz(35)]),
        makeSocket('sock_mineral_fountain', '中央温润矿泉喷泉石池', [wx(61.5), wy(FLOOR1), wz(63)], [wx(61.5), wy(10), wz(60)], [wx(61.5), wy(FLOOR1), wz(67)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: FAN_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.95,
        pivot: Object.freeze([wx(61.5), wy(72), wz(52)]),
    }),
    Object.freeze({
        node: SPRINKLER_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.65,
        pivot: Object.freeze([wx(61.5), wy(21), wz(52.5)]),
    }),
    Object.freeze({
        node: SIGN_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.16,
        speed: 1.2,
        pivot: Object.freeze([wx(44), wy(33), wz(87)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_conservatory_main',
            kind: 'door',
            socket: 'sock_conservatory_door',
            at: Object.freeze([wx(61.5), wy(18), wz(84)]),
        }),
        Object.freeze({
            id: 'control_vent_fan',
            kind: 'control',
            socket: 'sock_vent_fan',
            node: FAN_NODE,
            at: Object.freeze([wx(61.5), wy(72), wz(52)]),
        }),
        Object.freeze({
            id: 'control_sprinkler_arm',
            kind: 'control',
            socket: 'sock_sprinkler_arm',
            node: SPRINKLER_NODE,
            at: Object.freeze([wx(61.5), wy(21), wz(52.5)]),
        }),
        Object.freeze({
            id: 'control_herb_sign',
            kind: 'control',
            socket: 'sock_herb_sign',
            node: SIGN_NODE,
            at: Object.freeze([wx(44), wy(25), wz(87)]),
        }),
        Object.freeze({
            id: 'station_herbal_potting_bench',
            kind: 'station',
            domain: 'herbalism',
            socket: 'sock_potting_bench',
            at: Object.freeze([wx(50), wy(12), wz(25)]),
        }),
        Object.freeze({
            id: 'seat_moss_garden_bench',
            kind: 'seat',
            socket: 'sock_garden_bench',
            at: Object.freeze([wx(64), wy(9), wz(26)]),
        }),
        Object.freeze({
            id: 'storage_herb_seed_chest',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['herb', 'seed', 'moss', 'potion']),
            socket: 'sock_herb_chest',
            at: Object.freeze([wx(78), wy(11), wz(25)]),
        }),
        Object.freeze({
            id: 'water_mineral_fountain',
            kind: 'water',
            socket: 'sock_mineral_fountain',
            at: Object.freeze([wx(61.5), wy(10), wz(58)]),
        }),
    ]),
});

// 16 greenhouse glass panes across all 4 glazed facades + upper lantern cupola
export const glassPanes = Object.freeze([
    // South (+Z) glazed bays flanking portal (strictly outside portal x = 52..71)
    Object.freeze({ position: Object.freeze([wx(27.5), wy(30), wz(83)]), size: Object.freeze([1.4, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(43.5), wy(30), wz(83)]), size: Object.freeze([1.2, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(79.5), wy(30), wz(83)]), size: Object.freeze([1.2, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(95.5), wy(30), wz(83)]), size: Object.freeze([1.4, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    // North (-Z) glazed conservatory bays
    Object.freeze({ position: Object.freeze([wx(29.5), wy(30), wz(17)]), size: Object.freeze([1.6, 2.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(51.5), wy(30), wz(17)]), size: Object.freeze([1.6, 2.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(71.5), wy(30), wz(17)]), size: Object.freeze([1.6, 2.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(93.5), wy(30), wz(17)]), size: Object.freeze([1.6, 2.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    // West (-X) & East (+X) greenhouse glass walls
    Object.freeze({ position: Object.freeze([wx(17), wy(30), wz(36)]), size: Object.freeze([2.2, 2.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(17), wy(30), wz(66)]), size: Object.freeze([2.2, 2.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(106), wy(30), wz(36)]), size: Object.freeze([2.2, 2.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([wx(106), wy(30), wz(66)]), size: Object.freeze([2.2, 2.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xb6e8d4, opacity: 0.38 }),
    // Upper lantern cupola clerestory glass panels
    Object.freeze({ position: Object.freeze([wx(61.5), wy(72), wz(65)]), size: Object.freeze([1.8, 0.85]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8f5dc, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(61.5), wy(72), wz(39)]), size: Object.freeze([1.8, 0.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xd8f5dc, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(47), wy(72), wz(52)]), size: Object.freeze([1.6, 0.85]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xd8f5dc, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(76), wy(72), wz(52)]), size: Object.freeze([1.6, 0.85]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xd8f5dc, opacity: 0.44 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(48), wy(36), wz(85.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerSage, pin: 'top', amplitude: 0.07, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([wx(75), wy(36), wz(85.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerSage, pin: 'top', amplitude: 0.07, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([wx(41), wy(35), wz(14.8)]), size: Object.freeze([1.0, 1.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.linenShade, pin: 'top', amplitude: 0.06, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([wx(82), wy(35), wz(14.8)]), size: Object.freeze([1.0, 1.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.linenShade, pin: 'top', amplitude: 0.06, phase: 3.1 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'mineral_spring_fountain_pool',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(52) - 0.05).toFixed(4)), Number((wz(46) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(71) + 0.05).toFixed(4)), Number((wz(46) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(71) + 0.05).toFixed(4)), Number((wz(59) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(52) - 0.05).toFixed(4)), Number((wz(59) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.6,
            levelY: 0.88,
            rimY: 1.1,
            waveM: 0.025,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'fountain_spout_west',
            kind: 'pour',
            source: Object.freeze([wx(59), 1.85, wz(52.5)]),
            receiver: 'mineral_spring_fountain_pool',
            landingXZ: Object.freeze([wx(56), wz(52.5)]),
            widthM: 0.12,
        }),
        Object.freeze({
            id: 'fountain_spout_east',
            kind: 'pour',
            source: Object.freeze([wx(64), 1.85, wz(52.5)]),
            receiver: 'mineral_spring_fountain_pool',
            landingXZ: Object.freeze([wx(67), wz(52.5)]),
            widthM: 0.12,
        }),
    ]),
});

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function mossStoneTone(x, y, z, allowMoss = true) {
    const course = Math.floor(y / 3);
    const bx = Math.floor((x + (course & 1) * 3) / 6);
    const bz = Math.floor((z + (course & 1) * 3) / 6);
    const h = hash3(bx, course, bz);
    if (allowMoss && y <= 16 && h < 42) return h < 18 ? PALETTE.mossDark : PALETTE.mossMid;
    if (h < 95) return PALETTE.stoneDark;
    if (h < 200) return PALETTE.stoneMid;
    return PALETTE.stoneLight;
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
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

function buildVentFanGrid() {
    const sx = 14;
    const sy = 6;
    const sz = 14;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 6, 0, 6, 7, 5, 7, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 0, 2, 6, 13, 3, 7, 'metal', PALETTE.bronzeTrim, 'metal');
    paintBox(sub, 6, 2, 0, 7, 3, 13, 'metal', PALETTE.bronzeTrim, 'metal');
    paintBox(sub, 5, 1, 5, 8, 4, 8, 'metal', PALETTE.bronzePatina, 'metal');
    return sub;
}

function buildSprinklerArmGrid() {
    const sx = 14;
    const sy = 5;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 6, 0, 1, 7, 4, 2, 'metal', PALETTE.bronzePatina, 'metal');
    paintBox(sub, 0, 2, 1, 13, 3, 2, 'metal', PALETTE.bronzeTrim, 'metal');
    paintBox(sub, 0, 1, 1, 1, 3, 2, 'metal', PALETTE.ironMid, 'metal');
    paintBox(sub, 12, 1, 1, 13, 3, 2, 'metal', PALETTE.ironMid, 'metal');
    return sub;
}

function buildHerbSignGrid() {
    const sx = 10;
    const sy = 10;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 2, 8, 1, 3, 9, 2, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 6, 8, 1, 7, 9, 2, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 1, 0, 1, 8, 7, 2, 'wood', PALETTE.timberDark, 'wood');
    paintBox(sub, 0, 0, 1, 0, 7, 2, 'metal', PALETTE.bronzePatina, 'metal');
    paintBox(sub, 9, 0, 1, 9, 7, 2, 'metal', PALETTE.bronzePatina, 'metal');
    paintBox(sub, 4, 1, 0, 5, 6, 3, 'metal', PALETTE.bronzeTrim, 'metal');
    paintBox(sub, 3, 3, 0, 6, 5, 3, 'foliage', PALETTE.silverLichen, 'foliage');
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

    // 1. Grounded mossy ashlar plinth (y = 0..4, X = 10..113, Z = 12..88)
    paintBox(g, 10, 0, 12, 113, 4, 88, 'stone', (x, y, z) =>
        y === 4 && (x === 10 || x === 113 || z === 12 || z === 88) ? PALETTE.stoneCap : mossStoneTone(x, y, z, true),
        'stone',
    );
    // South entry stairs (z = 88..93) & North garden terrace apron (z = 10..12)
    paintBox(g, 48, 0, 88, 75, 3, 91, 'stone', (x, y, z) => mossStoneTone(x, y, z, true), 'stone');
    paintBox(g, 48, 0, 91, 75, 1, 93, 'stone', (x, y, z) => mossStoneTone(x, y, z, true), 'stone');
    paintBox(g, 48, 0, 10, 75, 3, 12, 'stone', (x, y, z) => mossStoneTone(x, y, z, true), 'stone');

    // Interior flagstone paving (y = 4)
    paintBox(g, 18, 4, 18, 105, 4, 82, 'stone', (x, y, z) =>
        ((x + z) & 3) === 0 ? PALETTE.stoneDark : PALETTE.stoneMid,
        'stone',
    );

    // 2. Dwarf Ashlar Perimeter Wall (y = 5..16) + Corner/Bay Stone Piers
    paintBox(g, BODY_X0, 5, BODY_Z0, BODY_X1, 16, BODY_Z1, 'stone', (x, y, z) =>
        y === 16 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true),
        'stone',
    );
    // Hollow conservatory interior down to y = 5
    clearBox(g, 20, 5, 20, 103, 16, 80);

    // 3. Wrought-Iron & Patina-Bronze Glazed Arcade Columns & Top Plate (y = 17..45)
    // Perimeter stone corner piers (solid to plate y = 45)
    const cornerPiers = [
        [14, 19, 80, 85],
        [104, 109, 80, 85],
        [14, 19, 15, 20],
        [104, 109, 15, 20],
    ];
    for (const [x0, x1, z0, z1] of cornerPiers) {
        paintBox(g, x0, 5, z0, x1, 45, z1, 'stone', (x, y, z) =>
            (y === 16 || y === 32 || y === 45) ? PALETTE.stoneCap : mossStoneTone(x, y, z, y < 18),
            'stone',
        );
    }

    // Iron mullions along South (+Z, z = 82..84) and North (-Z, z = 16..18)
    for (const mx of [35, 50, 73, 88]) {
        paintBox(g, mx, 17, 82, mx + 1, 45, 84, 'metal', PALETTE.ironDark, 'metal');
    }
    for (const mx of [40, 61, 82]) {
        paintBox(g, mx, 17, 16, mx + 1, 45, 18, 'metal', PALETTE.ironDark, 'metal');
    }
    // Iron mullions along West (-X, x = 16..18) and East (+X, x = 105..107)
    for (const mz of [50, 51]) {
        paintBox(g, 16, 17, mz, 18, 45, mz, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, 105, 17, mz, 107, 45, mz, 'metal', PALETTE.ironDark, 'metal');
    }
    // Horizontal iron transom bars at y = 43..45 around entire perimeter
    paintBox(g, 16, 43, 82, 107, 45, 84, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 16, 43, 16, 107, 45, 18, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 16, 43, 16, 18, 45, 84, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 105, 43, 16, 107, 45, 84, 'metal', PALETTE.ironMid, 'metal');

    // 4. Unobstructed South Main Portal (+Z, x = 52..71, y = 5..33, z = 80..86)
    clearBox(g, 52, 5, 80, 71, 33, 86);
    paintBox(g, 49, 5, 84, 51, 35, 86, 'stone', PALETTE.stoneCap, 'stone');
    paintBox(g, 72, 5, 84, 74, 35, 86, 'stone', PALETTE.stoneCap, 'stone');
    paintBox(g, 49, 34, 84, 74, 37, 86, 'metal', PALETTE.bronzePatina, 'metal');
    paintBox(g, 59, 35, 85, 64, 37, 86, 'emissive_rune', PALETTE.sporeGlow, 'emissive_rune');
    // Hanging herb-sign wrought-iron bracket (SW of portal, x = 43..45, y = 34..35, z = 84..89)
    paintBox(g, 43, 34, 84, 49, 35, 86, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 43, 34, 86, 45, 35, 89, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 43, 32, 84, 45, 33, 86, 'metal', PALETTE.bronzeTrim, 'metal');

    // 5. Stepped Ribbed Conservatory Vault & Glazed Cupola Lantern (y = 46..85)
    paintBox(g, 14, 46, 14, 109, 47, 86, 'metal', PALETTE.bronzePatina, 'metal');
    for (let step = 0; step <= 18; step++) {
        const y = 48 + step;
        const ix = Math.floor(step * 1.1);
        const iz = Math.floor(step * 0.9);
        const x0 = 16 + ix;
        const x1 = 107 - ix;
        const z0 = 16 + iz;
        const z1 = 84 - iz;
        if (x0 >= x1 || z0 >= z1) break;
        // Solid perimeter iron frame + structural ribs
        paintBox(g, x0, y, z0, x1, y, z0 + 1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, x0, y, z1 - 1, x1, y, z1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, x0, y, z0, x0 + 1, y, z1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, x1 - 1, y, z0, x1, y, z1, 'metal', PALETTE.ironDark, 'metal');
        // Patina-bronze cross ribs tying the dome together
        paintBox(g, 61, y, z0, 62, y, z1, 'metal', PALETTE.bronzePatina, 'metal');
        paintBox(g, x0, y, 51, x1, y, 52, 'metal', PALETTE.bronzePatina, 'metal');
    }

    // Central Octagonal-Shouldered Botanical Lantern Cupola (x = 46..77, z = 38..66, y = 66..85)
    paintBox(g, 46, 66, 38, 77, 67, 66, 'metal', PALETTE.bronzePatina, 'metal');
    for (const [cx0, cz0] of [[46, 38], [75, 38], [46, 64], [75, 64]]) {
        paintBox(g, cx0, 68, cz0, cx0 + 2, 76, cz0 + 2, 'metal', PALETTE.ironDark, 'metal');
    }
    // Lantern roof cap & bronze botanical finial (y = 77..85)
    for (let s = 0; s <= 6; s++) {
        const y = 77 + s;
        const x0 = 45 + s * 2;
        const x1 = 78 - s * 2;
        const z0 = 37 + s * 2;
        const z1 = 67 - s * 2;
        if (x0 > x1 || z0 > z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, 'metal', (s & 1) === 0 ? PALETTE.bronzePatina : PALETTE.ironMid, 'metal');
    }
    paintBox(g, 61, 83, 51, 62, 85, 52, 'metal', PALETTE.bronzeTrim, 'metal');

    // 6. Central Dry-Masonry Mineral Spring Fountain Basin (x = 50..73, z = 44..61, zero baked water)
    paintBox(g, 50, 5, 44, 73, 5, 61, 'stone', (x, y, z) => mossStoneTone(x, y, z, true), 'stone');
    paintBox(g, 50, 6, 44, 51, 10, 61, 'stone', (x, y, z) => y === 10 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone');
    paintBox(g, 72, 6, 44, 73, 10, 61, 'stone', (x, y, z) => y === 10 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone');
    paintBox(g, 50, 6, 44, 73, 10, 45, 'stone', (x, y, z) => y === 10 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone');
    paintBox(g, 50, 6, 60, 73, 10, 61, 'stone', (x, y, z) => y === 10 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone');
    // Central lotus fountain pedestal + glowing thermal rune core (emissive_rune 4x3x4) + bronze spouts
    paintBox(g, 59, 6, 50, 64, 14, 55, 'stone', PALETTE.stoneMid, 'stone');
    paintBox(g, 60, 15, 51, 63, 17, 54, 'emissive_rune', PALETTE.sporeGlow, 'emissive_rune');
    paintBox(g, 59, 18, 50, 64, 19, 55, 'metal', PALETTE.bronzePatina, 'metal');
    paintBox(g, 58, 18, 52, 65, 19, 53, 'metal', PALETTE.bronzeTrim, 'metal');

    // 7. West & East Raised Moss & Silver-Leaf Lichen Planter Beds (x = 22..35 & 88..101, z = 24..74)
    for (const [px0, px1] of [[22, 35], [88, 101]]) {
        paintBox(g, px0, 5, 24, px1, 10, 74, 'stone', (x, y, z) => y === 10 ? PALETTE.stoneCap : mossStoneTone(x, y, z, true), 'stone');
        paintBox(g, px0 + 2, 10, 26, px1 - 2, 11, 72, 'wood', PALETTE.loamSoil, 'wood');
        // Lush moss & silver-leaf lichen mounds
        for (let z = 28; z <= 70; z += 7) {
            paintBox(g, px0 + 3, 12, z, px1 - 3, 13, z + 4, 'foliage', (x, y, z2) =>
                ((x + z2) % 3 === 0) ? PALETTE.silverLichen : PALETTE.mossBright,
                'foliage',
            );
        }
        // Bioluminescent sweetroot glowing clusters (emissive_rune 3x3x3, anchored to loam)
        paintBox(g, px0 + 5, 12, 36, px0 + 7, 14, 38, 'emissive_rune', PALETTE.sporeGlow, 'emissive_rune');
        paintBox(g, px0 + 5, 12, 60, px0 + 7, 14, 62, 'emissive_rune', PALETTE.sporeGlow, 'emissive_rune');
        // Terracotta seedling pots along planter edge
        paintBox(g, px0 + 3, 12, 48, px0 + 5, 14, 50, 'stone', PALETTE.terracotta, 'stone');
        paintBox(g, px0 + 8, 12, 48, px0 + 10, 14, 50, 'stone', PALETTE.terracotta, 'stone');
    }

    // 8. North Herbalist's Potting Workbench, Timber Rest Bench & 16-Slot Seed Chest
    paintBox(g, 43, 5, 22, 56, 12, 28, 'wood', PALETTE.timberBench, 'wood');
    paintBox(g, 45, 13, 24, 47, 15, 26, 'stone', PALETTE.terracotta, 'stone');
    paintBox(g, 51, 13, 24, 53, 15, 26, 'emissive_glow', PALETTE.lampWarm, 'emissive_glow');
    paintBox(g, 60, 5, 23, 68, 9, 28, 'wood', PALETTE.timberDark, 'wood');
    paintBox(g, 74, 5, 22, 83, 12, 29, 'wood', PALETTE.timberDark, 'wood');
    paintBox(g, 74, 12, 22, 83, 13, 29, 'metal', PALETTE.bronzePatina, 'metal');
    paintBox(g, 77, 10, 28, 80, 11, 29, 'metal', PALETTE.bronzeTrim, 'metal');

    // 9. Four Exterior Botanical Wall Lanterns (emissive_glow 3x3x3, anchored to stone piers)
    const lanterns = [
        [47, 26, 86, 84, 87],
        [74, 26, 86, 84, 87],
        [39, 26, 13, 13, 16],
        [81, 26, 13, 13, 16],
    ];
    for (const [lx, ly, lz, bz0, bz1] of lanterns) {
        paintBox(g, lx, ly - 2, bz0, lx + 2, ly - 1, bz1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 2, ly + 2, lz + 2, 'emissive_glow', PALETTE.lampWarm, 'emissive_glow');
        paintBox(g, lx, ly + 3, lz, lx + 2, ly + 3, lz + 2, 'metal', PALETTE.bronzeTrim, 'metal');
    }

    // 10. Banner & Linen Shade Mounting Crossbars (anchored to south & north facades)
    for (const bx of [48, 75]) {
        paintBox(g, bx - 4, 44, 84, bx + 4, 45, 86, 'metal', PALETTE.bronzeTrim, 'metal');
    }
    for (const bx of [41, 82]) {
        paintBox(g, bx - 5, 43, 14, bx + 5, 44, 16, 'metal', PALETTE.bronzeTrim, 'metal');
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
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
        waterLayout,
        kineticParts,
    });

    attachKineticChild(handle, FAN_NODE, fanGrid, [wx(61.5), wy(69), wz(52)], [wx(61.5), wy(72), wz(52)], lodLevel);
    attachKineticChild(handle, SPRINKLER_NODE, sprinklerGrid, [wx(61.5), wy(19), wz(52.5)], [wx(61.5), wy(21), wz(52.5)], lodLevel);
    attachKineticChild(handle, SIGN_NODE, signGrid, [wx(44), wy(23), wz(87)], [wx(44), wy(33), wz(87)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
