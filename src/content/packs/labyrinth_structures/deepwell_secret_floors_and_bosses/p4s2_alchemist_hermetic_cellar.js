/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_alchemist_hermetic_cellar.js
 * Phase 4 (Wave P4B29) Building Upgrade:
 * `c9_dws_enc_alchemist_hermetic_cellar` (古炼金密封窖 / Ancient Alchemist Hermetic Stone Cellar).
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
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

const VS = 0.1;
const GRID_W = 122;
const GRID_H = 86;
const GRID_D = 104;

// Exact occupied footprint envelope: X = 10..111 (10.2m), Z = 10..93 (8.4m)
const ENV_X0 = 10;
const ENV_X1 = 111;
const ENV_Z0 = 10;
const ENV_Z1 = 93;
const BODY_X0 = 16;
const BODY_X1 = 101;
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

const WHEEL_NODE = 'cellar_hermetic_hatch_wheel';
const ORRERY_NODE = 'cellar_alembic_orrery';
const SIGN_NODE = 'cellar_apothecary_sign';

const PALETTE = Object.freeze({
    basaltDeep: 0x20252f,
    stoneDark: 0x2e3542,
    stoneMid: 0x434c5c,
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
        x: wx(58.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((18 * VS).toFixed(4)),
        heightMeters: Number((26 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'hermetic_alembic_vault',
            name: '铅封恒温炼金主窖室',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(22),
                maxX: wx(95),
                minZ: wz(22),
                maxZ: wz(78),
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
        makeSocket('sock_cellar_door', '南侧青铜铆接密封拱门', [wx(58.5), wy(FLOOR1), wz(90)], [wx(58.5), wy(FLOOR1), wz(84)], [wx(58.5), wy(FLOOR1), wz(74)]),
        makeSocket('sock_hermetic_wheel', '门侧黄铜气密手轮', [wx(44), wy(FLOOR1), wz(89)], [wx(44), wy(18), wz(85)], [wx(44), wy(FLOOR1), wz(91)], WHEEL_NODE),
        makeSocket('sock_alembic_furnace', '西北蒸馏铜釜炼金炉', [wx(46), wy(FLOOR1), wz(38)], [wx(38), wy(14), wz(34)], [wx(48), wy(FLOOR1), wz(42)]),
        makeSocket('sock_alembic_orrery', '中央悬垂炼金浑仪环', [wx(58.5), wy(FLOOR1), wz(60)], [wx(58.5), wy(20), wz(52)], [wx(58.5), wy(FLOOR1), wz(64)], ORRERY_NODE),
        makeSocket('sock_alchemist_stool', '东北炼金书案木凳', [wx(76), wy(FLOOR1), wz(40)], [wx(81), wy(9), wz(35)], [wx(74), wy(FLOOR1), wz(42)]),
        makeSocket('sock_elixir_chest', '东侧铅封药剂储藏箱', [wx(78), wy(FLOOR1), wz(62)], [wx(86), wy(11), wz(62)], [wx(76), wy(FLOOR1), wz(64)]),
        makeSocket('sock_apothecary_sign', '前檐悬垂炼金釜铭牌', [wx(76), wy(FLOOR1), wz(90)], [wx(76), wy(25), wz(87)], [wx(76), wy(FLOOR1), wz(92)], SIGN_NODE),
        makeSocket('sock_condenser_trough', '东侧冷凝石槽蓄水池', [wx(107), wy(FLOOR1), wz(68)], [wx(107), wy(6), wz(64)], [wx(107), wy(FLOOR1), wz(70)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 0.48,
        pivot: Object.freeze([wx(44), wy(19), wz(85)]),
    }),
    Object.freeze({
        node: ORRERY_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.72,
        pivot: Object.freeze([wx(58.5), wy(31), wz(52)]),
    }),
    Object.freeze({
        node: SIGN_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.16,
        speed: 1.25,
        pivot: Object.freeze([wx(76), wy(33), wz(87)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_cellar_main',
            kind: 'door',
            socket: 'sock_cellar_door',
            at: Object.freeze([wx(58.5), wy(18), wz(84)]),
        }),
        Object.freeze({
            id: 'control_hermetic_wheel',
            kind: 'control',
            socket: 'sock_hermetic_wheel',
            node: WHEEL_NODE,
            at: Object.freeze([wx(44), wy(19), wz(85)]),
        }),
        Object.freeze({
            id: 'control_alembic_orrery',
            kind: 'control',
            socket: 'sock_alembic_orrery',
            node: ORRERY_NODE,
            at: Object.freeze([wx(58.5), wy(31), wz(52)]),
        }),
        Object.freeze({
            id: 'control_apothecary_sign',
            kind: 'control',
            socket: 'sock_apothecary_sign',
            node: SIGN_NODE,
            at: Object.freeze([wx(76), wy(25), wz(87)]),
        }),
        Object.freeze({
            id: 'station_alembic_furnace',
            kind: 'station',
            domain: 'alchemy',
            socket: 'sock_alembic_furnace',
            at: Object.freeze([wx(38), wy(14), wz(34)]),
        }),
        Object.freeze({
            id: 'seat_alchemist_stool',
            kind: 'seat',
            socket: 'sock_alchemist_stool',
            at: Object.freeze([wx(81), wy(9), wz(35)]),
        }),
        Object.freeze({
            id: 'storage_hermetic_elixir_vault',
            kind: 'storage',
            slots: 18,
            accepts: Object.freeze(['potion', 'reagent', 'herb', 'crystal']),
            socket: 'sock_elixir_chest',
            at: Object.freeze([wx(86), wy(11), wz(62)]),
        }),
        Object.freeze({
            id: 'water_condenser_trough',
            kind: 'water',
            socket: 'sock_condenser_trough',
            at: Object.freeze([wx(107), wy(5), wz(51)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(31.5), wy(21), wz(83)]), size: Object.freeze([0.85, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0x72c8a4, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(85.5), wy(21), wz(83)]), size: Object.freeze([0.85, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0x72c8a4, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(38.5), wy(22), wz(17)]), size: Object.freeze([0.9, 1.1]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(78.5), wy(22), wz(17)]), size: Object.freeze([0.9, 1.1]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(17), wy(22), wz(52)]), size: Object.freeze([0.9, 1.15]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x72c8a4, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(100), wy(26), wz(52)]), size: Object.freeze([0.85, 1.0]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x72c8a4, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(58.5), wy(72), wz(61)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(58.5), wy(72), wz(39)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd27a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(70), wy(72), wz(50)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd27a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(47), wy(72), wz(50)]), size: Object.freeze([0.9, 0.7]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd27a, opacity: 0.5 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(45), wy(35), wz(85.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.curtainPlum, pin: 'top', amplitude: 0.07, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([wx(72), wy(35), wz(85.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.curtainPlum, pin: 'top', amplitude: 0.07, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([wx(48), wy(34), wz(14.6)]), size: Object.freeze([0.85, 1.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.chartIndigo, pin: 'top', amplitude: 0.07, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([wx(69), wy(34), wz(14.6)]), size: Object.freeze([0.85, 1.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.chartIndigo, pin: 'top', amplitude: 0.07, phase: 3.1 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'condenser_cooling_trough',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(104) - 0.05).toFixed(4)), Number((wz(38) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(109) + 0.05).toFixed(4)), Number((wz(38) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(109) + 0.05).toFixed(4)), Number((wz(64) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(104) - 0.05).toFixed(4)), Number((wz(64) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.48,
            rimY: 0.7,
            waveM: 0.025,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'copper_condenser_discharge',
            kind: 'pour',
            source: Object.freeze([wx(103), 1.65, wz(51)]),
            receiver: 'condenser_cooling_trough',
            landingXZ: Object.freeze([wx(106.5), wz(51)]),
            widthM: 0.14,
        }),
    ]),
});

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function cellarStoneTone(x, y, z, allowMoss = false) {
    const course = Math.floor(y / 3);
    const shift = (course & 1) * 3;
    const brickX = Math.floor((x + shift) / 6);
    const brickZ = Math.floor((z + shift) / 6);
    const h = hash3(brickX, course, brickZ);
    const jointY = (y % 3) === 0;
    const jointX = ((x + shift) % 6) === 0;
    const jointZ = ((z + shift) % 6) === 0;
    if (allowMoss && y <= 16 && h < 42) {
        return h < 20 ? PALETTE.mossDeep : PALETTE.mossDamp;
    }
    if (jointY && (h & 3) === 0) return PALETTE.basaltDeep;
    if ((jointX || jointZ) && (h & 7) === 1) return PALETTE.basaltDeep;
    if (h < 58) return PALETTE.basaltDeep;
    if (h < 138) return PALETTE.stoneDark;
    if (h < 218) return PALETTE.stoneMid;
    return PALETTE.stoneLight;
}

const _PAINTER_CACHE = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = surface + ":" + hex;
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
                g.set(x, y, z, evalPaint(surface, fn ? fn(x, y, z) : colorOrFn, x, y, z), matKey);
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

function buildHatchWheelGrid() {
    const sx = 12;
    const sy = 12;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 5.5;
    for (let x = 0; x < sx; x++) {
        for (let y = 0; y < sy; y++) {
            const dx = x - c;
            const dy = y - c;
            const r = Math.hypot(dx, dy);
            if (r <= 1.8) {
                paintBox(sub, x, y, 0, x, y, 3, 'metal', PALETTE.ironDark, 'metal');
            } else if (r >= 4.0 && r <= 5.6) {
                paintBox(sub, x, y, 1, x, y, 2, 'metal', PALETTE.brassGold, 'metal');
            } else if (r < 4.0 && (Math.abs(dx) < 0.9 || Math.abs(dy) < 0.9)) {
                paintBox(sub, x, y, 1, x, y, 2, 'metal', PALETTE.copperBright, 'metal');
            }
        }
    }
    return sub;
}

function buildOrreryGrid() {
    const sx = 16;
    const sy = 10;
    const sz = 16;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const cx = 7.5;
    const cz = 7.5;
    paintBox(sub, 7, 0, 7, 8, 9, 8, 'metal', PALETTE.brassGold, 'metal');
    for (let x = 0; x < sx; x++) {
        for (let z = 0; z < sz; z++) {
            const r = Math.hypot(x - cx, z - cz);
            if (r >= 5.5 && r <= 7.2) {
                paintBox(sub, x, 4, z, x, 5, z, 'metal', PALETTE.copperBright, 'metal');
            }
            if (r <= 5.5 && (Math.abs(x - cx) < 1.0 || Math.abs(z - cz) < 1.0)) {
                paintBox(sub, x, 4, z, x, 5, z, 'metal', PALETTE.brassGold, 'metal');
            }
        }
    }
    paintBox(sub, 6, 3, 6, 9, 6, 9, 'tile', PALETTE.potionEmerald, 'emissive_rune');
    return sub;
}

function buildApothecarySignGrid() {
    const sx = 10;
    const sy = 10;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 2, 8, 1, 3, 9, 2, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 6, 8, 1, 7, 9, 2, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 1, 0, 1, 8, 7, 2, 'timber', PALETTE.timberDark, 'timber');
    paintBox(sub, 0, 0, 1, 0, 7, 2, 'metal', PALETTE.ironMid, 'metal');
    paintBox(sub, 9, 0, 1, 9, 7, 2, 'metal', PALETTE.ironMid, 'metal');
    paintBox(sub, 3, 1, 0, 6, 4, 3, 'metal', PALETTE.copperBright, 'metal');
    paintBox(sub, 4, 5, 0, 5, 6, 3, 'metal', PALETTE.brassGold, 'metal');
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

    // 1. Grounded lead-sealed basalt ashlar plinth (y = 0..4, X = 10..105, Z = 12..88)
    paintBox(g, 10, 0, 12, 105, 4, 88, 'ashlar', (x, y, z) => {
        if (y === 4 && (x === 10 || x === 105 || z === 12 || z === 88)) return PALETTE.stoneTrim;
        if (y === 2 && (x === 10 || x === 105 || z === 12 || z === 88)) return PALETTE.leadSeam;
        if (y === 0) return PALETTE.basaltDeep;
        return cellarStoneTone(x, y, z, true);
    }, 'ashlar');
    // South entry stairs & landing (z = 88..93) + North rear apron (z = 10..12)
    paintBox(g, 46, 0, 88, 71, 3, 91, 'ashlar', (x, y, z) => (y === 3 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 46, 0, 91, 71, 1, 93, 'ashlar', (x, y, z) => (y === 1 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 46, 0, 10, 71, 3, 12, 'ashlar', (x, y, z) => (y === 3 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    // Flanking carved stone stair cheek walls with brass cap rivets
    for (const sx of [45, 72]) {
        paintBox(g, sx, 0, 88, sx, 5, 92, 'ashlar', PALETTE.stoneDark, 'ashlar');
        paintBox(g, sx, 6, 88, sx, 6, 92, 'metal', PALETTE.copperPatina, 'metal');
    }

    // 2. Main Hermetic Cellar Masonry Walls (X = 16..101, Z = 16..84, Y = 5..45)
    paintBox(g, BODY_X0, 5, BODY_Z0, BODY_X1, 45, BODY_Z1, 'ashlar', (x, y, z) => {
        if (y === 5 || y === 6) return PALETTE.basaltDeep;
        if (y === 7 || y === 26 || y === 44 || y === 45) return PALETTE.stoneTrim;
        if (y === 16 || y === 36) return PALETTE.leadSeam;
        return cellarStoneTone(x, y, z, y < 16);
    }, 'ashlar');

    // Horizontal projecting stone belt-course & riveted lead/copper frieze bands around all 4 facades
    paintBox(g, BODY_X0 - 1, 7, BODY_Z0 - 1, BODY_X1 + 1, 8, BODY_Z1 + 1, 'ashlar', (x, y, z) =>
        (x === BODY_X0 - 1 || x === BODY_X1 + 1 || z === BODY_Z0 - 1 || z === BODY_Z1 + 1) ? PALETTE.stoneDark : PALETTE.stoneMid,
        'ashlar',
    );
    // Copper-patina & iron lead-seal horizontal piping band at y = 36..37 on all 4 exterior faces
    for (let x = BODY_X0; x <= BODY_X1; x++) {
        const tone = (x % 6 === 0) ? PALETTE.brassGold : PALETTE.copperPatina;
        g.set(x, 36, BODY_Z1 + 1, evalPaint('metal', tone, x, 36, BODY_Z1 + 1), 'metal');
        g.set(x, 36, BODY_Z0 - 1, evalPaint('metal', tone, x, 36, BODY_Z0 - 1), 'metal');
    }
    for (let z = BODY_Z0; z <= BODY_Z1; z++) {
        const tone = (z % 6 === 0) ? PALETTE.brassGold : PALETTE.copperPatina;
        g.set(BODY_X0 - 1, 36, z, evalPaint('metal', tone, BODY_X0 - 1, 36, z), 'metal');
        g.set(BODY_X1 + 1, 36, z, evalPaint('metal', tone, BODY_X1 + 1, 36, z), 'metal');
    }
    // Carved stone corbel dentils right beneath the eaves (y = 43..45) on all 4 sides
    for (let x = BODY_X0 + 2; x <= BODY_X1 - 2; x += 4) {
        paintBox(g, x, 43, BODY_Z1 + 1, x + 1, 45, BODY_Z1 + 1, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, x, 43, BODY_Z0 - 1, x + 1, 45, BODY_Z0 - 1, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    }
    for (let z = BODY_Z0 + 2; z <= BODY_Z1 - 2; z += 4) {
        paintBox(g, BODY_X0 - 1, 43, z, BODY_X0 - 1, 45, z + 1, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, BODY_X1 + 1, 43, z, BODY_X1 + 1, 45, z + 1, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    }

    // Hollow walkable interior vault (X = 22..95, Z = 22..78, Y = 5..42)
    clearBox(g, 22, 5, 22, 95, 42, 78);

    // Interior floor paving + inlaid brass transmutation ring + glowing rune core (4x2x4, 6-connected)
    paintBox(g, 22, 4, 22, 95, 4, 78, 'ashlar', (x, y, z) =>
        ((x + z) & 3) === 0 ? PALETTE.basaltDeep : PALETTE.stoneMid,
        'ashlar',
    );
    for (let x = 49; x <= 68; x++) {
        for (let z = 43; z <= 62; z++) {
            const r = Math.hypot(x - 58.5, z - 52.5);
            if (r >= 7.5 && r <= 9.2) {
                g.set(x, 4, z, evalPaint('metal', PALETTE.brassGold, x, 4, z), 'metal');
            }
        }
    }
    paintBox(g, 57, 4, 51, 60, 5, 54, 'tile', PALETTE.runeCyan, 'emissive_rune');

    // 3. Unobstructed South Main Portal (X = 50..67, Y = 5..32, Z = 78..85)
    clearBox(g, 50, 5, 78, 67, 32, 85);
    // Bronze-riveted projecting portal arch surround (z = 85..86, outside clear opening)
    paintBox(g, 47, 5, 85, 49, 34, 86, 'ashlar', (x, y, z) => (y % 4 === 0 ? PALETTE.stoneDark : PALETTE.stoneTrim), 'ashlar');
    paintBox(g, 68, 5, 85, 70, 34, 86, 'ashlar', (x, y, z) => (y % 4 === 0 ? PALETTE.stoneDark : PALETTE.stoneTrim), 'ashlar');
    paintBox(g, 47, 33, 85, 70, 36, 86, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 48, 33, 86, 69, 34, 86, 'metal', PALETTE.copperPatina, 'metal');
    paintBox(g, 48, 35, 86, 69, 35, 86, 'metal', PALETTE.brassGold, 'metal');
    // Emerald transmutation keystone over portal (4x3x2)
    paintBox(g, 57, 34, 85, 60, 36, 86, 'tile', PALETTE.potionEmerald, 'emissive_rune');
    // Hermetic handwheel mounting pier (west of portal at x = 43..45, y = 16..22, z = 84..85)
    paintBox(g, 43, 16, 84, 45, 22, 85, 'metal', PALETTE.ironMid, 'metal');

    // 4. Interior Alchemy Furnishings (grounded to y = 5 floor)
    // 4a. Northwest Copper Alembic Furnace & Firebox (x = 24..41, z = 24..40)
    paintBox(g, 24, 5, 24, 41, 14, 40, 'ashlar', (x, y, z) => cellarStoneTone(x, y, z, false), 'ashlar');
    paintBox(g, 33, 7, 38, 36, 10, 40, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 27, 15, 27, 38, 23, 37, 'metal', (x, y, z) => (y >= 21 ? PALETTE.copperPatina : PALETTE.copperBright), 'metal');
    paintBox(g, 30, 24, 30, 35, 29, 34, 'metal', PALETTE.brassGold, 'metal');
    // Overhead copper vapor condenser pipe running from alembic to east wall
    paintBox(g, 33, 29, 32, 34, 34, 33, 'metal', PALETTE.copperBright, 'metal');
    paintBox(g, 33, 33, 32, 95, 34, 33, 'metal', PALETTE.copperPatina, 'metal');
    paintBox(g, 94, 17, 32, 95, 33, 51, 'metal', PALETTE.copperPatina, 'metal');

    // 4b. West Stone Apothecary Shelf & Glowing Elixir Flasks (x = 23..31, z = 54..73)
    paintBox(g, 23, 5, 54, 31, 12, 73, 'ashlar', PALETTE.stoneMid, 'ashlar');
    paintBox(g, 23, 12, 54, 31, 12, 73, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 25, 13, 57, 27, 15, 59, 'tile', PALETTE.potionEmerald, 'emissive_rune');
    paintBox(g, 25, 13, 66, 27, 15, 68, 'tile', PALETTE.potionRuby, 'emissive_glow');

    // 4c. East Hermetic Lead-Lined Elixir Vault Chest & Reagent Rack (x = 84..94, z = 52..72)
    paintBox(g, 84, 5, 58, 93, 12, 66, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 84, 12, 58, 93, 13, 66, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 86, 10, 61, 88, 11, 63, 'metal', PALETTE.brassGold, 'metal');
    // Illuminated interior potion vitrine behind East window so night glow radiates outward
    paintBox(g, 94, 5, 47, 95, 20, 57, 'timber', PALETTE.timberDark, 'timber');
    paintBox(g, 94, 21, 49, 96, 25, 55, 'tile', PALETTE.potionEmerald, 'emissive_rune');

    // 4d. Northeast Alchemist's Study Desk & Stool (x = 77..92, z = 24..37)
    paintBox(g, 82, 5, 24, 92, 12, 32, 'timber', PALETTE.timberMid, 'timber');
    paintBox(g, 79, 5, 34, 83, 9, 38, 'timber', PALETTE.timberDark, 'timber');

    // 5. Arched Stone-Framed Window Embrasures on all 4 facades (matching 6 lower glassPanes)
    // South windows (cx = 31, 85)
    for (const cx of [31, 85]) {
        clearBox(g, cx - 3, 16, 80, cx + 4, 26, 84);
        paintBox(g, cx - 4, 15, 83, cx + 5, 15, 86, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 4, 27, 83, cx + 5, 28, 86, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 4, 16, 85, cx - 4, 26, 85, 'ashlar', PALETTE.stoneLight, 'ashlar');
        paintBox(g, cx + 5, 16, 85, cx + 5, 26, 85, 'ashlar', PALETTE.stoneLight, 'ashlar');
        paintBox(g, cx, 27, 86, cx + 1, 28, 86, 'metal', PALETTE.brassGold, 'metal');
        // Glowing interior elixir lamp right behind south window glass
        paintBox(g, cx - 1, 17, 79, cx + 1, 20, 80, 'tile', PALETTE.potionEmerald, 'emissive_rune');
    }
    // North windows (cx = 38, 78)
    for (const cx of [38, 78]) {
        clearBox(g, cx - 3, 17, 16, cx + 4, 27, 20);
        paintBox(g, cx - 4, 16, 14, cx + 5, 16, 17, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 4, 28, 14, cx + 5, 29, 17, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, cx - 4, 17, 15, cx - 4, 27, 15, 'ashlar', PALETTE.stoneLight, 'ashlar');
        paintBox(g, cx + 5, 17, 15, cx + 5, 27, 15, 'ashlar', PALETTE.stoneLight, 'ashlar');
        paintBox(g, cx, 28, 14, cx + 1, 29, 14, 'metal', PALETTE.brassGold, 'metal');
    }
    // West window (z = 48..56, y = 17..27) + deep copper-banded stone surround
    clearBox(g, 16, 17, 48, 20, 27, 56);
    paintBox(g, 14, 16, 47, 16, 16, 57, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 14, 28, 47, 16, 29, 57, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 15, 17, 47, 15, 27, 47, 'ashlar', PALETTE.stoneLight, 'ashlar');
    paintBox(g, 15, 17, 57, 15, 27, 57, 'ashlar', PALETTE.stoneLight, 'ashlar');
    paintBox(g, 14, 28, 51, 14, 29, 53, 'metal', PALETTE.copperBright, 'metal');
    // East window (z = 48..56, y = 21..30) + stepped stone arch & copper hood
    clearBox(g, 97, 21, 48, 101, 30, 56);
    paintBox(g, 101, 20, 47, 103, 20, 57, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 101, 31, 47, 103, 32, 57, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 102, 21, 47, 102, 30, 47, 'ashlar', PALETTE.stoneLight, 'ashlar');
    paintBox(g, 102, 21, 57, 102, 30, 57, 'ashlar', PALETTE.stoneLight, 'ashlar');
    paintBox(g, 102, 31, 51, 103, 32, 53, 'metal', PALETTE.brassGold, 'metal');

    // 6. Corner & Side Stepped Ashlar Buttresses with Bronze Tie-Bands & Copper Caps (all 4 facades)
    const buttresses = [
        [12, 17, 81, 86],
        [100, 105, 81, 86],
        [12, 17, 14, 19],
        [100, 105, 14, 19],
        [12, 16, 36, 42],
        [12, 16, 62, 68],
        [101, 105, 24, 30],
        [101, 105, 70, 76],
    ];
    for (const [bx0, bx1, bz0, bz1] of buttresses) {
        paintBox(g, bx0, 5, bz0, bx1, 24, bz1, 'ashlar', (x, y, z) => {
            if (y === 15) return PALETTE.leadSeam;
            return cellarStoneTone(x, y, z, y < 16);
        }, 'ashlar');
        paintBox(g, bx0, 25, bz0, bx1, 26, bz1, 'ashlar', PALETTE.stoneTrim, 'ashlar');
        paintBox(g, bx0 + 1, 27, bz0 + 1, bx1 - 1, 41, bz1 - 1, 'ashlar', (x, y, z) => {
            if (y === 35) return PALETTE.leadSeam;
            return cellarStoneTone(x, y, z, false);
        }, 'ashlar');
        paintBox(g, bx0 + 1, 42, bz0 + 1, bx1 - 1, 43, bz1 - 1, 'metal', PALETTE.copperPatina, 'metal');
        paintBox(g, bx0 + 1, 44, bz0 + 1, bx1 - 1, 44, bz1 - 1, 'metal', PALETTE.brassGold, 'metal');
    }

    // 6b. Exterior Copper Distillation Pipes & Pressure Tank on East & West Flanks
    // East flank vertical copper condenser riser & brass flanges (z = 42..44 and z = 59..61)
    for (const pz of [43, 60]) {
        paintBox(g, 102, 7, pz, 103, 36, pz + 1, 'metal', (x, y, z) =>
            (y % 8 === 0) ? PALETTE.brassGold : PALETTE.copperBright,
            'metal',
        );
        // Horizontal tie into main wall at top & bottom
        paintBox(g, 101, 10, pz, 102, 11, pz + 1, 'metal', PALETTE.ironMid, 'metal');
        paintBox(g, 101, 34, pz, 102, 35, pz + 1, 'metal', PALETTE.ironMid, 'metal');
    }
    // East flank horizontal manifold joining both risers to central discharge pipe at y = 16..18
    paintBox(g, 102, 16, 43, 103, 18, 61, 'metal', (x, y, z) =>
        (z % 6 === 0) ? PALETTE.copperPatinaLt : PALETTE.copperDark,
        'metal',
    );
    // West flank copper alembic pressure boiler tank on grounded stone cradle (x = 12..15, z = 23..32)
    paintBox(g, 12, 5, 24, 15, 9, 31, 'ashlar', (x, y, z) => cellarStoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 12, 10, 24, 15, 23, 31, 'metal', (x, y, z) => {
        if (y === 10 || y === 23) return PALETTE.ironDark;
        if (y === 16 || y === 17) return PALETTE.brassGold;
        return PALETTE.copperBright;
    }, 'metal');
    // Glowing amber pressure gauge window on west boiler (2x3x3)
    paintBox(g, 12, 13, 26, 13, 15, 28, 'tile', PALETTE.lampAmber, 'emissive_glow');
    // Vertical exhaust pipe from west boiler into eaves
    paintBox(g, 13, 24, 27, 15, 42, 28, 'metal', PALETTE.copperPatina, 'metal');

    // 7. Cornice & Stepped Slate Barrel-Dome Roof (y = 46..67, 1-voxel overlap per step)
    paintBox(g, 14, 46, 14, 103, 47, 86, 'ashlar', PALETTE.stoneTrim, 'ashlar');
    paintBox(g, 14, 48, 14, 103, 48, 86, 'metal', (x, y, z) =>
        ((x + z) % 6 === 0) ? PALETTE.brassGold : PALETTE.copperPatina,
        'metal',
    );
    for (let step = 0; step <= 18; step++) {
        const y = 49 + step;
        const insetX = Math.floor(step * 1.1);
        const insetZ = Math.floor(step * 0.9);
        const x0 = 16 + insetX;
        const x1 = 101 - insetX;
        const z0 = 16 + insetZ;
        const z1 = 84 - insetZ;
        if (x0 >= x1 || z0 >= z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, 'tile', (px, py, pz) => {
            if (px === x0 || px === x1 || pz === z0 || pz === z1) return PALETTE.domeEdge;
            return ((px + pz + step) & 3) === 0 ? PALETTE.domeMid : PALETTE.domeSlate;
        }, 'tile');
        // Copper patina & brass ribs along all 4 cardinal axes + corners
        paintBox(g, 58, y, z0, 59, y, z0, 'metal', (step & 1) === 0 ? PALETTE.copperPatinaLt : PALETTE.brassGold, 'metal');
        paintBox(g, 58, y, z1, 59, y, z1, 'metal', (step & 1) === 0 ? PALETTE.copperPatinaLt : PALETTE.brassGold, 'metal');
        paintBox(g, x0, y, 50, x0, y, 51, 'metal', (step & 1) === 0 ? PALETTE.copperPatinaLt : PALETTE.brassGold, 'metal');
        paintBox(g, x1, y, 50, x1, y, 51, 'metal', (step & 1) === 0 ? PALETTE.copperPatinaLt : PALETTE.brassGold, 'metal');
        // Diagonal copper corner hip seams
        g.set(x0, y, z0, evalPaint('metal', PALETTE.copperBright, x0, y, z0), 'metal');
        g.set(x1, y, z0, evalPaint('metal', PALETTE.copperBright, x1, y, z0), 'metal');
        g.set(x0, y, z1, evalPaint('metal', PALETTE.copperBright, x0, y, z1), 'metal');
        g.set(x1, y, z1, evalPaint('metal', PALETTE.copperBright, x1, y, z1), 'metal');
    }

    // 8. Central Hermetic Brass-and-Copper Cupola Lantern (x = 46..71, z = 38..62, y = 67..85)
    paintBox(g, 46, 67, 38, 71, 76, 62, 'ashlar', (x, y, z) => {
        if (y === 67 || y === 76) return PALETTE.stoneTrim;
        return cellarStoneTone(x, y, z, false);
    }, 'ashlar');
    // Corner copper pilasters on cupola
    for (const [cx, cz] of [[46, 38], [70, 38], [46, 61], [70, 61]]) {
        paintBox(g, cx, 68, cz, cx + 1, 75, cz + 1, 'metal', PALETTE.copperPatina, 'metal');
    }
    clearBox(g, 50, 68, 42, 67, 74, 58);
    // Clerestory openings on ALL FOUR SIDES (South, North, East, West) matching 4 upper glassPanes
    clearBox(g, 54, 69, 58, 63, 74, 62);
    clearBox(g, 54, 69, 38, 63, 74, 42);
    clearBox(g, 67, 69, 46, 71, 74, 54);
    clearBox(g, 46, 69, 46, 50, 74, 54);
    // Glowing alchemical lantern core inside cupola (6x4x6, anchored to cupola floor, bright from all 4 sides)
    paintBox(g, 56, 68, 47, 61, 72, 52, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 57, 73, 48, 60, 74, 51, 'tile', PALETTE.runeCyan, 'emissive_rune');
    // Stepped copper-patina cupola spire cap (y = 77..85)
    for (let s = 0; s <= 7; s++) {
        const y = 77 + s;
        const x0 = 45 + s * 2;
        const x1 = 72 - s * 2;
        const z0 = 37 + s * 2;
        const z1 = 63 - s * 2;
        if (x0 > x1 || z0 > z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, 'metal', (px, py, pz) =>
            (s & 1) === 0 ? PALETTE.copperPatina : PALETTE.copperBright,
            'metal',
        );
    }
    paintBox(g, 58, 83, 49, 59, 85, 50, 'metal', PALETTE.brassGold, 'metal');

    // 9. Northwest Stone-and-Copper Alchemy Chimney Stack (x = 24..33, z = 24..33, y = 46..80)
    paintBox(g, 24, 46, 24, 33, 76, 33, 'ashlar', (x, y, z) => {
        if (y === 56 || y === 66) return PALETTE.leadSeam;
        return cellarStoneTone(x, y, z, false);
    }, 'ashlar');
    // Copper & brass reinforcement collars around chimney
    paintBox(g, 23, 61, 23, 34, 62, 34, 'metal', PALETTE.copperBright, 'metal');
    paintBox(g, 23, 71, 23, 34, 72, 34, 'metal', PALETTE.copperPatina, 'metal');
    // Glowing furnace flue vents at chimney crown (y = 74..75)
    paintBox(g, 26, 74, 24, 31, 75, 33, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 24, 74, 26, 33, 75, 31, 'tile', PALETTE.lampAmber, 'emissive_glow');
    paintBox(g, 23, 76, 23, 34, 78, 34, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 26, 79, 26, 31, 80, 31, 'metal', PALETTE.copperPatinaLt, 'metal');

    // 10. Exterior Hanging Sign Bracket (SE front wall at x = 75..77, y = 34..36, z = 84..89)
    paintBox(g, 75, 34, 84, 77, 36, 89, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 75, 32, 85, 77, 33, 86, 'metal', PALETTE.brassGold, 'metal');

    // 11. Banner Mounting Crossbars (anchored to south & north facades)
    for (const bx of [45, 72]) {
        paintBox(g, bx - 4, 44, 84, bx + 4, 45, 86, 'metal', PALETTE.brassGold, 'metal');
    }
    for (const bx of [48, 69]) {
        paintBox(g, bx - 4, 43, 14, bx + 4, 44, 16, 'metal', PALETTE.brassGold, 'metal');
    }

    // 12. Eight Exterior Brass-Caged Alchemist Wall Lanterns on ALL 4 Facades (3x3x3 emissive_glow)
    // South & North lanterns
    const snLanterns = [
        [43, 28, 86, 84, 88],
        [72, 28, 86, 84, 88],
        [46, 28, 13, 13, 16],
        [69, 28, 13, 13, 16],
    ];
    for (const [lx, ly, lz, bz0, bz1] of snLanterns) {
        paintBox(g, lx, ly - 2, bz0, lx + 2, ly - 1, bz1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 2, ly + 2, lz + 2, 'tile', PALETTE.lampAmber, 'emissive_glow');
        paintBox(g, lx, ly + 3, lz, lx + 2, ly + 3, lz + 2, 'metal', PALETTE.brassGold, 'metal');
    }
    // East (+X) & West (-X) lanterns (prominent in Side / Night +90° view!)
    const ewLanterns = [
        [102, 28, 37, 101, 104],
        [102, 28, 63, 101, 104],
        [13, 28, 42, 13, 16],
        [13, 28, 59, 13, 16],
    ];
    for (const [lx, ly, lz, bx0, bx1] of ewLanterns) {
        paintBox(g, bx0, ly - 2, lz, bx1, ly - 1, lz + 2, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 2, ly + 2, lz + 2, 'tile', PALETTE.lampAmber, 'emissive_glow');
        paintBox(g, lx, ly + 3, lz, lx + 2, ly + 3, lz + 2, 'metal', PALETTE.brassGold, 'metal');
    }

    // 13. East Flank Dry-Masonry Condenser Cooling Trough (x = 102..111, z = 36..66, zero baked water)
    paintBox(g, 102, 0, 36, 111, 1, 66, 'ashlar', (x, y, z) => cellarStoneTone(x, y, z, true), 'ashlar');
    paintBox(g, 102, 2, 36, 103, 6, 66, 'ashlar', (x, y, z) => (y === 6 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 110, 2, 36, 111, 6, 66, 'ashlar', (x, y, z) => (y === 6 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 102, 2, 36, 111, 6, 37, 'ashlar', (x, y, z) => (y === 6 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    paintBox(g, 102, 2, 65, 111, 6, 66, 'ashlar', (x, y, z) => (y === 6 ? PALETTE.stoneTrim : cellarStoneTone(x, y, z, true)), 'ashlar');
    // Corner bronze-capped glowing rune bollards on east cooling trough rim (2x2x2 emissive_rune)
    for (const tz of [36, 65]) {
        paintBox(g, 110, 7, tz, 111, 8, tz + 1, 'tile', PALETTE.runeCyan, 'emissive_rune');
        paintBox(g, 110, 9, tz, 111, 9, tz + 1, 'metal', PALETTE.brassGold, 'metal');
    }
    // Projecting copper condenser discharge pipe on east wall (x = 101..104, y = 16..18, z = 50..52)
    paintBox(g, 101, 16, 50, 104, 18, 52, 'metal', PALETTE.copperBright, 'metal');
    paintBox(g, 101, 15, 49, 102, 19, 53, 'metal', PALETTE.copperPatina, 'metal');
    // Glowing emerald condenser sight-glass panel right above discharge pipe (2x3x4 emissive_rune)
    paintBox(g, 101, 19, 49, 103, 20, 53, 'metal', PALETTE.ironDark, 'metal');
    paintBox(g, 102, 20, 50, 103, 22, 52, 'tile', PALETTE.potionEmerald, 'emissive_rune');

    return g;
}

export function build(id = entryId, ctx = {}) {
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
        waterLayout,
        kineticParts,
    });

    attachKineticChild(handle, WHEEL_NODE, wheelGrid, [wx(44), wy(13), wz(85)], [wx(44), wy(19), wz(85)], lodLevel);
    attachKineticChild(handle, ORRERY_NODE, orreryGrid, [wx(58.5), wy(26), wz(52)], [wx(58.5), wy(31), wz(52)], lodLevel);
    attachKineticChild(handle, SIGN_NODE, signGrid, [wx(76), wy(23), wz(87)], [wx(76), wy(33), wz(87)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
