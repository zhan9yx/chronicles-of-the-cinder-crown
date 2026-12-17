/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p4s2_half_collapsed_cloister.js
 * Phase 4 (Wave P4B35 — 140/140 Finale) Building Upgrade:
 * `c10_run_half_collapsed_cloister` (半塌拱回廊 / Half-Collapsed Vaulted Stone Cloister).
 * Pack: `pack_c10_ancient_ruins_and_shrines`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_half_collapsed_cloister';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    ownerNum: 1003,
    id: 'c10_run_half_collapsed_cloister',
    name: '半塌拱回廊',
    nameEn: 'Half-Collapsed Vaulted Stone Cloister',
    lore: '连绵砂岩拱券仅存半壁残廊，倾颓拱顶裸露楔形老砖，阴湿墙根铺满厚绒青苔与碎瓦。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    buildingRole: 'ruin_enclave',
    tags: Object.freeze(['ancient_ruins', 'half_collapsed_cloister', 'vaulted_arcade', 'lavabo_fountain']),
});

const VS = 0.1;
const GRID_W = 122;
const GRID_H = 84;
const GRID_D = 104;

// Exact occupied footprint envelope: X = 10..111 (10.2m), Z = 10..93 (8.4m)
const ENV_X0 = 10;
const ENV_X1 = 111;
const ENV_Z0 = 10;
const ENV_Z1 = 93;
const BODY_X0 = 16;
const BODY_X1 = 105;
const BODY_Z0 = 16;
const BODY_Z1 = 84;
const GRADE = 0;
const FLOOR1 = 5;
const PLATE = 46;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 61.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 52.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const BELL_NODE = 'cloister_verdigris_bell';
const CENSER_NODE = 'cloister_sanctuary_censer';
const VANE_NODE = 'cloister_weathervane_finial';

const PALETTE = Object.freeze({
    sandstoneDark: 0x6b5d4d,
    sandstoneMid: 0x8c7b66,
    sandstoneLight: 0xae9c84,
    sandstoneTrim: 0xc5b49b,
    brickVault: 0x9c4e38,
    terracottaTile: 0xa6543a,
    slateWeather: 0x454d59,
    mossDark: 0x355c37,
    mossMid: 0x4f7d46,
    mossBright: 0x6ea055,
    ironDark: 0x25282e,
    verdigrisMid: 0x4b7f71,
    bronzeGold: 0xc49a4c,
    cedarDark: 0x473122,
    cedarMid: 0x6c4c34,
    bannerCrimson: 0x7d2926,
    bannerOchre: 0xb8893b,
    lampAmber: 0xffbc52,
    shrineCyan: 0x68dcff,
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
    shortName: 'half_collapsed_cloister',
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
        widthMeters: Number((22 * VS).toFixed(4)),
        heightMeters: Number((26 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'cloister_courtyard_ambulatory',
            name: '半塌砂岩拱廊与中庭净手池',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(20),
                maxX: wx(101),
                minZ: wz(20),
                maxZ: wz(78),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'ruin_enclave',
    storageProfile: Object.freeze({
        kind: 'abbey_reliquary_chest',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_cloister_south', '南侧残拱圣堂入口', [wx(60.5), wy(FLOOR1), wz(90)], [wx(60.5), wy(FLOOR1), wz(84)], [wx(60.5), wy(FLOOR1), wz(74)]),
        makeSocket('sock_verdigris_bell', '西北钟楼铜绿古钟', [wx(26), wy(FLOOR1), wz(40)], [wx(25), wy(56), wz(25)], [wx(26), wy(FLOOR1), wz(44)], BELL_NODE),
        makeSocket('sock_sanctuary_censer', '拱廊悬垂铜制长明香炉', [wx(31), wy(FLOOR1), wz(48)], [wx(31), wy(25), wz(40)], [wx(31), wy(FLOOR1), wz(52)], CENSER_NODE),
        makeSocket('sock_weathervane', '西北塔顶铜绿风向标', [wx(25), wy(FLOOR1), wz(42)], [wx(25), wy(76), wz(25)], [wx(25), wy(FLOOR1), wz(46)], VANE_NODE),
        makeSocket('sock_vigil_shrine', '西北圣龛守夜祭坛', [wx(30), wy(FLOOR1), wz(34)], [wx(26), wy(12), wz(26)], [wx(32), wy(FLOOR1), wz(38)]),
        makeSocket('sock_cloister_bench', '北廊抄经石凳', [wx(63), wy(FLOOR1), wz(32)], [wx(63), wy(9), wz(25)], [wx(63), wy(FLOOR1), wz(36)]),
        makeSocket('sock_abbey_reliquary', '北廊圣物储藏箱', [wx(44), wy(FLOOR1), wz(32)], [wx(44), wy(11), wz(25)], [wx(44), wy(FLOOR1), wz(36)]),
        makeSocket('sock_lavabo_fountain', '中庭八角砂岩净手泉池', [wx(74), wy(FLOOR1), wz(76)], [wx(74), wy(10), wz(72)], [wx(74), wy(FLOOR1), wz(78)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: BELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.2,
        speed: 1.1,
        pivot: Object.freeze([wx(25), wy(66), wz(25)]),
    }),
    Object.freeze({
        node: CENSER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.18,
        speed: 1.3,
        pivot: Object.freeze([wx(31), wy(35), wz(40)]),
    }),
    Object.freeze({
        node: VANE_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(25), wy(76), wz(25)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_cloister_south',
            kind: 'door',
            socket: 'sock_cloister_south',
            at: Object.freeze([wx(60.5), wy(18), wz(84)]),
        }),
        Object.freeze({
            id: 'control_verdigris_bell',
            kind: 'control',
            socket: 'sock_verdigris_bell',
            node: BELL_NODE,
            at: Object.freeze([wx(25), wy(56), wz(25)]),
        }),
        Object.freeze({
            id: 'control_sanctuary_censer',
            kind: 'control',
            socket: 'sock_sanctuary_censer',
            node: CENSER_NODE,
            at: Object.freeze([wx(31), wy(25), wz(40)]),
        }),
        Object.freeze({
            id: 'control_weathervane',
            kind: 'control',
            socket: 'sock_weathervane',
            node: VANE_NODE,
            at: Object.freeze([wx(25), wy(76), wz(25)]),
        }),
        Object.freeze({
            id: 'station_vigil_shrine',
            kind: 'station',
            domain: 'shrine',
            socket: 'sock_vigil_shrine',
            at: Object.freeze([wx(26), wy(12), wz(26)]),
        }),
        Object.freeze({
            id: 'seat_cloister_bench',
            kind: 'seat',
            socket: 'sock_cloister_bench',
            at: Object.freeze([wx(63), wy(9), wz(25)]),
        }),
        Object.freeze({
            id: 'storage_abbey_reliquary',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['relic', 'scroll', 'herb', 'candle']),
            socket: 'sock_abbey_reliquary',
            at: Object.freeze([wx(44), wy(11), wz(25)]),
        }),
        Object.freeze({
            id: 'water_lavabo_fountain',
            kind: 'water',
            socket: 'sock_lavabo_fountain',
            at: Object.freeze([wx(74), wy(10), wz(64)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // West intact cloister facade lancet stained windows
    Object.freeze({ position: Object.freeze([wx(17), wy(24), wz(32)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(17), wy(24), wz(52)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9ec8b2, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(17), wy(24), wz(70)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xe6c178, opacity: 0.44 }),
    // North intact cloister facade lancet stained windows
    Object.freeze({ position: Object.freeze([wx(36), wy(24), wz(17)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(60.5), wy(24), wz(17)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec8b2, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(84), wy(24), wz(17)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xe6c178, opacity: 0.44 }),
    // South intact west-bay window & NW belfry turret lancet
    Object.freeze({ position: Object.freeze([wx(30), wy(24), wz(83)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(25), wy(46), wz(33)]), size: Object.freeze([0.75, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4cc7a, opacity: 0.48 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(45), wy(33), wz(85.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([wx(76), wy(31), wz(85.6)]), size: Object.freeze([0.85, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerOchre, pin: 'top', amplitude: 0.08, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([wx(48), wy(35), wz(14.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([wx(73), wy(35), wz(14.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerOchre, pin: 'top', amplitude: 0.08, phase: 3.1 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'cloister_lavabo_pool',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(64) - 0.05).toFixed(4)), Number((wz(56) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(84) + 0.05).toFixed(4)), Number((wz(56) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(84) + 0.05).toFixed(4)), Number((wz(72) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(64) - 0.05).toFixed(4)), Number((wz(72) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.6,
            levelY: 0.88,
            rimY: 1.1,
            waveM: 0.025,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'lavabo_spout_west',
            kind: 'pour',
            source: Object.freeze([wx(71), 1.85, wz(64)]),
            receiver: 'cloister_lavabo_pool',
            landingXZ: Object.freeze([wx(68), wz(64)]),
            widthM: 0.12,
        }),
        Object.freeze({
            id: 'lavabo_spout_east',
            kind: 'pour',
            source: Object.freeze([wx(76), 1.85, wz(64)]),
            receiver: 'cloister_lavabo_pool',
            landingXZ: Object.freeze([wx(79), wz(64)]),
            widthM: 0.12,
        }),
    ]),
});

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function cloisterStoneTone(x, y, z, allowMoss = true) {
    const course = Math.floor(y / 3);
    const bx = Math.floor((x + (course & 1) * 3) / 6);
    const bz = Math.floor((z + (course & 1) * 3) / 6);
    const h = hash3(bx, course, bz);
    if (allowMoss && y <= 14 && h < 44) return h < 20 ? PALETTE.mossDark : PALETTE.mossMid;
    if (h < 84) return PALETTE.sandstoneDark;
    if (h < 196) return PALETTE.sandstoneMid;
    return PALETTE.sandstoneLight;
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

function buildVerdigrisBellGrid() {
    const sx = 8;
    const sy = 10;
    const sz = 8;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 3, 7, 3, 4, 9, 4, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 2, 4, 2, 5, 7, 5, 'metal', PALETTE.verdigrisMid, 'metal');
    paintBox(sub, 1, 1, 1, 6, 3, 6, 'metal', PALETTE.verdigrisMid, 'metal');
    paintBox(sub, 0, 0, 0, 7, 1, 7, 'metal', PALETTE.bronzeGold, 'metal');
    paintBox(sub, 3, 0, 3, 4, 2, 4, 'metal', PALETTE.ironDark, 'metal');
    return sub;
}

function buildSanctuaryCenserGrid() {
    const sx = 6;
    const sy = 10;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 2, 5, 2, 3, 9, 3, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 1, 2, 1, 4, 5, 4, 'metal', PALETTE.bronzeGold, 'metal');
    paintBox(sub, 1, 0, 1, 4, 1, 4, 'metal', PALETTE.verdigrisMid, 'metal');
    paintBox(sub, 2, 2, 2, 3, 4, 3, 'emissive_glow', PALETTE.lampAmber, 'emissive_glow');
    return sub;
}

function buildWeathervaneGrid() {
    const sx = 12;
    const sy = 8;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 5, 0, 1, 6, 7, 2, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 0, 4, 1, 11, 5, 2, 'metal', PALETTE.bronzeGold, 'metal');
    paintBox(sub, 0, 3, 1, 2, 6, 2, 'metal', PALETTE.verdigrisMid, 'metal');
    paintBox(sub, 9, 3, 1, 10, 6, 2, 'metal', PALETTE.bronzeGold, 'metal');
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

    // 1. Grounded Weathered Sandstone Plinth (y = 0..4, X = 10..111, Z = 12..88)
    paintBox(g, 10, 0, 12, 111, 4, 88, 'stone', (x, y, z) =>
        y === 4 && (x === 10 || x === 111 || z === 12 || z === 88) ? PALETTE.sandstoneTrim : cloisterStoneTone(x, y, z, true),
        'stone',
    );
    // South ceremonial stairs (z = 88..93) & North sanctuary terrace apron (z = 10..12)
    paintBox(g, 46, 0, 88, 75, 3, 91, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, true), 'stone');
    paintBox(g, 46, 0, 91, 75, 1, 93, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, true), 'stone');
    paintBox(g, 46, 0, 10, 75, 3, 12, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, true), 'stone');

    // Courtyard garth mossy flagstones (y = 4)
    paintBox(g, 18, 4, 18, 103, 4, 82, 'stone', (x, y, z) => {
        const h = hash3(Math.floor(x / 4), 4, Math.floor(z / 4));
        if (h < 34) return PALETTE.mossMid;
        return h < 130 ? PALETTE.sandstoneDark : PALETTE.sandstoneMid;
    }, 'stone');

    // 2. Intact West Exterior Wall (x = 16..20, z = 16..84, y = 5..46) & North Exterior Wall (x = 16..105, z = 16..20, y = 5..46)
    paintBox(g, 16, 5, 16, 20, 46, 84, 'stone', (x, y, z) =>
        (y === 5 || y === 45 || y === 46) ? PALETTE.sandstoneTrim : cloisterStoneTone(x, y, z, y < 16),
        'stone',
    );
    paintBox(g, 16, 5, 16, 105, 46, 20, 'stone', (x, y, z) =>
        (y === 5 || y === 45 || y === 46) ? PALETTE.sandstoneTrim : cloisterStoneTone(x, y, z, y < 16),
        'stone',
    );

    // 3. Half-Collapsed South Perimeter Wall (z = 80..84) & East Ruined Wall (x = 101..105)
    // West-side intact south bay (x = 16..49, y = 5..44) stepping down organically to broken east wing
    paintBox(g, 16, 5, 80, 49, 44, 84, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, y < 16), 'stone');
    // South-east fractured sanctuary wall (x = 72..105, z = 80..84) stepping down naturally from y = 36 to y = 18
    for (let x = 72; x <= 105; x++) {
        const ruinTop = Math.max(18, 36 - Math.floor((x - 72) * 0.55) + ((x % 5 === 0) ? 2 : 0));
        paintBox(g, x, 5, 80, x, ruinTop, 84, 'stone', (px, py, pz) =>
            py >= ruinTop - 1 ? PALETTE.brickVault : cloisterStoneTone(px, py, pz, py < 14),
            'stone',
        );
    }
    // East ruined wall (x = 101..105, z = 20..80) stepping from intact north (y = 46) down to low ruin (y = 18)
    for (let z = 20; z <= 80; z++) {
        const ruinTop = z < 44 ? 46 : Math.max(18, 44 - Math.floor((z - 44) * 0.72));
        paintBox(g, 101, 5, z, 105, ruinTop, z, 'stone', (px, py, pz) =>
            (z >= 44 && py >= ruinTop - 1) ? PALETTE.brickVault : cloisterStoneTone(px, py, pz, py < 14),
            'stone',
        );
    }
    // South portal header bridge (x = 46..75, y = 33..38, z = 80..85, strictly above unobstructed portal y = 5..32)
    paintBox(g, 46, 33, 80, 75, 38, 85, 'stone', (x, y, z) => y === 38 ? PALETTE.brickVault : PALETTE.sandstoneTrim, 'stone');
    paintBox(g, 59, 34, 84, 62, 36, 85, 'emissive_rune', PALETTE.shrineCyan, 'emissive_rune');
    // Unobstructed south main portal opening (x = 50..71, y = 5..32, z = 78..86)
    clearBox(g, 50, 5, 78, 71, 32, 86);

    // 4. Inner L-Wing Vaulted Colonnade Arcade (separating ambulatory from open courtyard garth)
    // West arcade line (x = 43..46, z = 44..80) with 3 vaulted arch bays
    paintBox(g, 43, 5, 44, 46, 44, 80, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, y < 14), 'stone');
    for (const [az0, az1] of [[49, 59], [64, 74]]) {
        clearBox(g, 43, 5, az0, 46, 28, az1);
    }
    // North arcade line (x = 43..101, z = 43..46) with 3 vaulted arch bays
    paintBox(g, 43, 5, 43, 101, 44, 46, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, y < 14), 'stone');
    for (const [ax0, ax1] of [[51, 63], [69, 81], [87, 97]]) {
        clearBox(g, ax0, 5, 43, ax1, 28, 46);
    }

    // 5. Intact L-Wing Vaulted Roof Transitioning into Half-Collapsed Exposed Brick Ribs & Cedar Rafters
    // North wing roof (x = 14..94, z = 14..48, y = 46..62) — intact on west, jagged half-collapsed on east
    for (let step = 0; step <= 14; step++) {
        const y = 47 + step;
        const z0 = 14 + step;
        const z1 = 48 - step;
        if (z0 > z1) break;
        const x1 = Math.max(58, 96 - step * 2);
        paintBox(g, 14, y, z0, x1, y, z1, 'stone', (px, py, pz) => {
            if (px >= x1 - 2) return PALETTE.brickVault;
            return ((px + pz) & 1) === 0 ? PALETTE.terracottaTile : PALETTE.slateWeather;
        }, 'slate');
    }
    // West wing roof (x = 14..48, z = 46..82, y = 46..62) — intact on north, half-collapsed on south
    for (let step = 0; step <= 14; step++) {
        const y = 47 + step;
        const x0 = 14 + step;
        const x1 = 48 - step;
        if (x0 > x1) break;
        const z1 = Math.max(54, 82 - step * 2);
        paintBox(g, x0, y, 46, x1, y, z1, 'stone', (px, py, pz) => {
            if (pz >= z1 - 2) return PALETTE.brickVault;
            return ((px + pz) & 1) === 0 ? PALETTE.terracottaTile : PALETTE.slateWeather;
        }, 'slate');
    }
    // Exposed cedar roof rafters spanning the fractured east/south ceiling bays (100% anchored to masonry walls)
    for (const rx of [62, 74, 86]) {
        paintBox(g, rx, 45, 18, rx + 1, 46, 45, 'wood', PALETTE.cedarMid, 'wood');
    }
    for (const rz of [58, 70]) {
        paintBox(g, 18, 45, rz, 45, 46, rz + 1, 'wood', PALETTE.cedarMid, 'wood');
    }

    // 6. NW Abbey Bell-Turret Pinnacle (x = 16..34, z = 16..34, y = 47..81)
    paintBox(g, 16, 47, 16, 34, 67, 34, 'stone', (x, y, z) =>
        (y === 54 || y === 67) ? PALETTE.sandstoneTrim : cloisterStoneTone(x, y, z, false),
        'stone',
    );
    clearBox(g, 20, 55, 20, 30, 65, 30);
    // Open belfry arches on all 4 turret faces
    clearBox(g, 22, 56, 30, 28, 64, 34);
    clearBox(g, 22, 56, 16, 28, 64, 20);
    clearBox(g, 16, 56, 22, 20, 64, 28);
    clearBox(g, 30, 56, 22, 34, 64, 28);
    // Stepped terracotta pyramid spire cap (y = 68..76)
    for (let s = 0; s <= 7; s++) {
        const y = 68 + s;
        const x0 = 16 + s;
        const x1 = 34 - s;
        const z0 = 16 + s;
        const z1 = 34 - s;
        if (x0 > x1 || z0 > z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, 'slate', (s & 1) === 0 ? PALETTE.terracottaTile : PALETTE.verdigrisMid, 'slate');
    }
    paintBox(g, 24, 75, 24, 26, 76, 26, 'metal', PALETTE.bronzeGold, 'metal');

    // 7. Window Embrasures on intact West, North, South-West & Turret walls (matching 8 glassPanes)
    for (const wz0 of [32, 52, 70]) {
        clearBox(g, 16, 18, wz0 - 3, 20, 30, wz0 + 3);
        paintBox(g, 15, 17, wz0 - 4, 16, 17, wz0 + 4, 'stone', PALETTE.sandstoneTrim, 'stone');
    }
    for (const wx0 of [36, 60, 84]) {
        clearBox(g, wx0 - 3, 18, 16, wx0 + 3, 30, 20);
        paintBox(g, wx0 - 4, 17, 15, wx0 + 4, 17, 16, 'stone', PALETTE.sandstoneTrim, 'stone');
    }
    clearBox(g, 27, 18, 80, 33, 30, 84);
    clearBox(g, 22, 42, 31, 28, 50, 34);

    // 8. Courtyard Garth Dry-Masonry Octagonal-Shouldered Lavabo Fountain (x = 62..86, z = 54..74, zero baked water)
    paintBox(g, 62, 5, 54, 86, 5, 74, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, true), 'stone');
    paintBox(g, 62, 6, 54, 63, 10, 74, 'stone', (x, y, z) => y === 10 ? PALETTE.sandstoneTrim : cloisterStoneTone(x, y, z, true), 'stone');
    paintBox(g, 85, 6, 54, 86, 10, 74, 'stone', (x, y, z) => y === 10 ? PALETTE.sandstoneTrim : cloisterStoneTone(x, y, z, true), 'stone');
    paintBox(g, 62, 6, 54, 86, 10, 55, 'stone', (x, y, z) => y === 10 ? PALETTE.sandstoneTrim : cloisterStoneTone(x, y, z, true), 'stone');
    paintBox(g, 62, 6, 73, 86, 10, 74, 'stone', (x, y, z) => y === 10 ? PALETTE.sandstoneTrim : cloisterStoneTone(x, y, z, true), 'stone');
    // Central moss-draped lavabo pedestal + glowing spring rune core (4x3x4) + bronze spouts
    paintBox(g, 71, 6, 61, 76, 13, 66, 'stone', PALETTE.sandstoneMid, 'stone');
    paintBox(g, 72, 14, 62, 75, 16, 65, 'emissive_rune', PALETTE.shrineCyan, 'emissive_rune');
    paintBox(g, 71, 17, 61, 76, 19, 66, 'metal', PALETTE.verdigrisMid, 'metal');
    paintBox(g, 70, 17, 63, 77, 18, 64, 'metal', PALETTE.bronzeGold, 'metal');

    // 9. Cloister Ambulatory Furnishings & Grounded Fallen Ruin Rubble
    // NW Vigil Shrine Altar + glowing shrine niche (emissive_rune 4x3x2)
    paintBox(g, 22, 5, 22, 31, 12, 29, 'stone', PALETTE.sandstoneTrim, 'stone');
    paintBox(g, 24, 13, 22, 27, 15, 23, 'emissive_rune', PALETTE.shrineCyan, 'emissive_rune');
    // North cloister 16-slot Abbey Reliquary Chest & Stone Reading Bench
    paintBox(g, 40, 5, 22, 48, 12, 28, 'wood', PALETTE.cedarDark, 'wood');
    paintBox(g, 40, 12, 22, 48, 13, 28, 'metal', PALETTE.verdigrisMid, 'metal');
    paintBox(g, 43, 10, 28, 45, 11, 28, 'metal', PALETTE.bronzeGold, 'metal');
    paintBox(g, 57, 5, 22, 69, 9, 27, 'stone', PALETTE.sandstoneLight, 'stone');
    // Open-sky stone vigil brazier in west cloister bay (emissive_glow 3x3x3)
    paintBox(g, 28, 5, 58, 34, 11, 64, 'stone', PALETTE.sandstoneDark, 'stone');
    paintBox(g, 30, 12, 60, 32, 14, 62, 'emissive_glow', PALETTE.lampAmber, 'emissive_glow');
    // Grounded fallen masonry & moss-covered terracotta debris piles in SE ruin corner (solidly on y = 5)
    paintBox(g, 90, 5, 68, 98, 8, 76, 'stone', (x, y, z) => ((x + z) % 3 === 0) ? PALETTE.terracottaTile : PALETTE.sandstoneDark, 'stone');
    paintBox(g, 92, 9, 70, 96, 11, 74, 'foliage', PALETTE.mossBright, 'foliage');

    // 10. Exterior Stepped Buttresses, Shrine Lanterns (emissive_glow 3x3x3) & Banner Crossbars
    const buttresses = [
        [12, 16, 24, 28],
        [12, 16, 44, 48],
        [12, 16, 62, 66],
        [12, 16, 79, 84],
        [24, 28, 12, 16],
        [48, 52, 12, 16],
        [72, 76, 12, 16],
        [96, 101, 12, 16],
    ];
    for (const [bx0, bx1, bz0, bz1] of buttresses) {
        paintBox(g, bx0, 5, bz0, bx1, 24, bz1, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, true), 'stone');
        paintBox(g, bx0, 25, bz0, bx1, 26, bz1, 'stone', PALETTE.sandstoneTrim, 'stone');
        paintBox(g, bx0 + 1, 27, bz0 + 1, bx1 - 1, 40, bz1 - 1, 'stone', (x, y, z) => cloisterStoneTone(x, y, z, false), 'stone');
    }

    const lanterns = [
        [46, 22, 86, 84, 87],
        [73, 22, 86, 84, 87],
        [45, 22, 13, 13, 16],
        [74, 22, 13, 13, 16],
    ];
    for (const [lx, ly, lz, bz0, bz1] of lanterns) {
        paintBox(g, lx, ly - 2, bz0, lx + 2, ly - 1, bz1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 2, ly + 2, lz + 2, 'emissive_glow', PALETTE.lampAmber, 'emissive_glow');
        paintBox(g, lx, ly + 3, lz, lx + 2, ly + 3, lz + 2, 'metal', PALETTE.bronzeGold, 'metal');
    }

    // Banner crossbars anchored solidly to masonry walls
    paintBox(g, 41, 42, 84, 49, 43, 86, 'metal', PALETTE.bronzeGold, 'metal');
    paintBox(g, 72, 33, 84, 80, 34, 86, 'metal', PALETTE.bronzeGold, 'metal');
    for (const bx of [48, 73]) {
        paintBox(g, bx - 4, 44, 14, bx + 4, 45, 16, 'metal', PALETTE.bronzeGold, 'metal');
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const bellGrid = buildVerdigrisBellGrid();
    const censerGrid = buildSanctuaryCenserGrid();
    const vaneGrid = buildWeathervaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(bellGrid, BELL_NODE);
    effectiveCtx?.inspectGrid?.(censerGrid, CENSER_NODE);
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.86,
        metalness: 0.16,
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

    attachKineticChild(handle, BELL_NODE, bellGrid, [wx(25), wy(56), wz(25)], [wx(25), wy(66), wz(25)], lodLevel);
    attachKineticChild(handle, CENSER_NODE, censerGrid, [wx(31), wy(25), wz(40)], [wx(31), wy(35), wz(40)], lodLevel);
    attachKineticChild(handle, VANE_NODE, vaneGrid, [wx(25), wy(76), wz(25)], [wx(25), wy(76), wz(25)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
