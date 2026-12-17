/**
 * @file src/content/packs/cultures/marches_ironthorn/p5b_smoked_larch_pelt_storehouse.js
 * Phase 5 (Wave P5B01) Building Upgrade:
 * `c3_it_bld_smoked_larch_pelt_storehouse` (北境烟熏落叶松皮毛军需库 / Northern Smoked-Larch Pelt Storehouse).
 * Pack: `pack_c3_culture_marches_ironthorn`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_it_bld_smoked_larch_pelt_storehouse';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '北境烟熏落叶松皮毛军需库',
    nameEn: 'Northern Smoked-Larch Pelt and Quartermaster Storehouse',
    lore: '铁荆边军囤积越冬狼熊毛皮大氅、风干肉条与军需箭矢的烟熏落叶松原木双层库房，下承防潮黑花岗岩高台地基，上覆陡坡铁灰板岩瓦顶，东侧披屋檐下设纯体素精雕晾皮木架、劈柴垛与干砌硝皮石槽，西侧配贯通铁烟囱熏皮烘干炉。',
    category: 'building',
    polityId: 'marches_ironthorn',
    buildingRole: 'quartermaster_pelt_storehouse',
    tags: Object.freeze(['culture', 'marches_ironthorn', 'building', 'storehouse', 'smoked_larch', 'phase5']),
});

const VS = 0.1;
const GRID_W = 116; // X: 0..115 (11.6m)
const GRID_H = 96;  // Y: 0..95 (9.6m)
const GRID_D = 92;  // Z: 0..91 (9.2m)

// Exact occupied footprint envelope: X = 8..107 (10.0m), Z = 14..81 (6.8m)
const ENV_X0 = 8;
const ENV_X1 = 107;
const ENV_Z0 = 14;
const ENV_Z1 = 81;

// Main smoked-larch storehouse body (X = 16..84, Z = 18..74)
const BODY_X0 = 16;
const BODY_X1 = 84;
const BODY_Z0 = 18;
const BODY_Z1 = 74;
const MID_X = 50; // center of main storehouse body

const GRADE = 0;
const FLOOR1_Y = 4;  // 0.4m raised frost-granite plinth floor
const FLOOR2_Y = 28; // 2.8m upper curing loft (delta = 24 vox = 12 steps x rise 2, run 3)
const PLATE_Y = 60;  // 6.0m eaves plate
const RIDGE_Y = 86;  // 8.6m steep snow-shedding gable ridge

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 58.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 48.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const HOIST_NODE = 'storehouse_gable_hoist_arm';
const SHUTTER_NODE = 'storehouse_cargo_shutter_leaf';
const VANE_NODE = 'storehouse_roof_wind_vane';

const PAL = Object.freeze({
    graniteDeep: 0x252b36,
    graniteDark: 0x333b49,
    graniteMid: 0x475061,
    graniteLight: 0x626c7f,
    graniteCap: 0x7c8699,
    frostDust: 0xb6c4d4,
    larchCharred: 0x322116,
    larchDark: 0x493020,
    larchMid: 0x61412b,
    larchWarm: 0x7a5337,
    redPine: 0x8c5f3c,
    endgrain: 0xb88657,
    slateDark: 0x232c3a,
    slateMid: 0x323f52,
    slateEdge: 0x4b5b73,
    ironDark: 0x1b2028,
    ironMid: 0x343c4a,
    brassRivet: 0xcfa048,
    peltWolfLight: 0xd4d9df,
    peltWolfMid: 0x9aa4b0,
    peltBearDark: 0x4a3324,
    peltBearMid: 0x6e4b34,
    cratePine: 0x9c7248,
    saltStone: 0x8e96a1,
    emberOrange: 0xff8c2b,
    lampAmber: 0xffc04d,
    hearthGold: 0xffd36e,
    runeFrost: 0x6be0ff,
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
    shortName: 'smoked_larch_pelt_storehouse',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    polityId: 'marches_ironthorn',
    category: 'building',
    buildingRole: 'quartermaster_pelt_storehouse',
    massingTopology: 'lean_to_shed',
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE_Y,
    groundOffsetY: 0,
    plan: Object.freeze([BODY_X0, BODY_X1, BODY_Z0, BODY_Z1]),
    minY: 0,
});

export const facadePlan = Object.freeze({
    a: BODY_X0,
    b: BODY_X1,
    c: BODY_Z0,
    d: BODY_Z1,
    mid: MID_X,
    grade: GRADE,
    plate: PLATE_Y,
    voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
    entryId,
    walkable: true,
    plan: facadePlan,
    floors: Object.freeze([wy(FLOOR1_Y), wy(FLOOR2_Y)]),
    storyHeightsMeters: Object.freeze([
        Number(((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4)),
        Number(((PLATE_Y - FLOOR2_Y) * VS).toFixed(4)),
    ]),
    door: Object.freeze({
        x: wx(MID_X),
        y: wy(FLOOR1_Y),
        z: wz(BODY_Z1),
        widthMeters: Number((16 * VS).toFixed(4)),
        heightMeters: Number((24 * VS).toFixed(4)),
    }),
    entrances: Object.freeze([
        Object.freeze({
            id: 'south_quartermaster_cargo_portal',
            facing: 'south',
            position: Object.freeze({ x: wx(MID_X), y: wy(FLOOR1_Y), z: wz(BODY_Z1) }),
            widthM: 1.6,
            heightM: 2.4,
        }),
        Object.freeze({
            id: 'east_lean_to_shed_door',
            facing: 'east',
            position: Object.freeze({ x: wx(BODY_X1), y: wy(FLOOR1_Y), z: wz(50) }),
            widthM: 1.2,
            heightM: 2.2,
        }),
    ]),
    rooms: Object.freeze([
        Object.freeze({
            id: 'main_pelt_receiving_hall',
            name: '一层毛皮分拣与军需收发厅',
            story: 1,
            floorY: wy(FLOOR1_Y),
            bounds: Object.freeze({
                minX: wx(20),
                maxX: wx(80),
                minZ: wz(22),
                maxZ: wz(70),
            }),
        }),
        Object.freeze({
            id: 'upper_pelt_curing_loft',
            name: '二层熏制毛皮风干阁楼',
            story: 2,
            floorY: wy(FLOOR2_Y),
            bounds: Object.freeze({
                minX: wx(20),
                maxX: wx(80),
                minZ: wz(22),
                maxZ: wz(70),
            }),
        }),
        Object.freeze({
            id: 'east_drying_rack_lean_to',
            name: '东侧披屋晾皮架与干砌硝皮区',
            story: 1,
            floorY: wy(FLOOR1_Y),
            bounds: Object.freeze({
                minX: wx(85),
                maxX: wx(104),
                minZ: wz(22),
                maxZ: wz(70),
            }),
        }),
    ]),
    stairwells: Object.freeze([
        Object.freeze({
            id: 'northwest_redpine_loft_stair',
            fromFloor: 0,
            toFloor: 1,
            treads: 12,
            bounds: Object.freeze({
                min: Object.freeze({ x: wx(22), y: wy(FLOOR1_Y), z: wz(29) }),
                max: Object.freeze({ x: wx(33), y: wy(FLOOR2_Y), z: wz(64) }),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([
        Object.freeze({ floor: 0, x: 66, z: 58, tag: 'quartermaster_tally_counter', reservedOnly: false }),
        Object.freeze({ floor: 0, x: 70, z: 34, tag: 'pelt_bale_storage', reservedOnly: false }),
        Object.freeze({ floor: 1, x: 64, z: 46, tag: 'loft_curing_gallery', reservedOnly: false }),
    ]),
});

export const furnishingMeta = Object.freeze({
    category: 'quartermaster_pelt_storehouse',
    storageProfile: Object.freeze({
        kind: 'quartermaster_pelt_store',
        slots: 24,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_south_portal', '南侧包铁军需双开主门', [wx(MID_X), wy(FLOOR1_Y), wz(80)], [wx(MID_X), wy(FLOOR1_Y), wz(BODY_Z1)], [wx(MID_X), wy(FLOOR1_Y), wz(66)]),
        makeSocket('sock_tally_counter', '一层军需官毛皮点验木柜台', [wx(56), wy(FLOOR1_Y), wz(58)], [wx(64), wy(12), wz(58)], [wx(54), wy(FLOOR1_Y), wz(60)]),
        makeSocket('sock_pelt_crate_stack', '一层东隅铁箍毛皮军需箱堆', [wx(58), wy(FLOOR1_Y), wz(34)], [wx(66), wy(11), wz(34)], [wx(56), wy(FLOOR1_Y), wz(38)]),
        makeSocket('sock_smoking_hearth', '西侧熏皮烘干炉膛口', [wx(26), wy(FLOOR1_Y), wz(45)], [wx(20), wy(10), wz(45)], [wx(28), wy(FLOOR1_Y), wz(45)]),
        makeSocket('sock_gable_hoist', '南山墙悬臂毛皮吊机', [wx(MID_X), wy(FLOOR1_Y), wz(80)], [wx(MID_X), wy(70), wz(78)], [wx(MID_X), wy(FLOOR1_Y), wz(81)], HOIST_NODE),
        makeSocket('sock_loft_shutter', '二层南立面货口木闸门扇', [wx(MID_X), wy(FLOOR2_Y), wz(68)], [wx(MID_X - 7), wy(46), wz(75)], [wx(MID_X), wy(FLOOR2_Y), wz(64)], SHUTTER_NODE),
        makeSocket('sock_roof_vane', '铁脊鹿角风向标', [wx(MID_X), wy(FLOOR2_Y), wz(46)], [wx(MID_X), wy(88), wz(46)], [wx(MID_X), wy(FLOOR2_Y), wz(46)], VANE_NODE),
        makeSocket('sock_east_drying_rack', '东侧披屋狼熊毛皮晾晒架', [wx(90), wy(FLOOR1_Y), wz(38)], [wx(96), wy(14), wz(34)], [wx(89), wy(FLOOR1_Y), wz(42)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: HOIST_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.22,
        speed: 0.65,
        pivot: Object.freeze([wx(MID_X), wy(68), wz(76)]),
    }),
    Object.freeze({
        node: SHUTTER_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 1.35,
        duration: 0.9,
        pivot: Object.freeze([wx(MID_X - 7), wy(40), wz(75)]),
    }),
    Object.freeze({
        node: VANE_NODE,
        mode: 'wind',
        axis: Object.freeze([0, 1, 0]),
        speed: 1.0,
        pivot: Object.freeze([wx(MID_X), wy(87), wz(46)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_storehouse_main',
            kind: 'door',
            socket: 'sock_south_portal',
            at: Object.freeze([wx(MID_X), wy(14), wz(BODY_Z1)]),
        }),
        Object.freeze({
            id: 'counter_quartermaster_tally',
            kind: 'counter',
            socket: 'sock_tally_counter',
            at: Object.freeze([wx(64), wy(12), wz(58)]),
        }),
        Object.freeze({
            id: 'storage_pelt_crates',
            kind: 'storage',
            slots: 24,
            accepts: Object.freeze(['pelt', 'fur', 'ration', 'arrow', 'crate']),
            socket: 'sock_pelt_crate_stack',
            at: Object.freeze([wx(66), wy(11), wz(34)]),
        }),
        Object.freeze({
            id: 'light_smoking_hearth',
            kind: 'light',
            socket: 'sock_smoking_hearth',
            at: Object.freeze([wx(20), wy(10), wz(45)]),
        }),
        Object.freeze({
            id: 'control_gable_hoist',
            kind: 'control',
            socket: 'sock_gable_hoist',
            node: HOIST_NODE,
            at: Object.freeze([wx(MID_X), wy(68), wz(76)]),
        }),
        Object.freeze({
            id: 'door_loft_cargo_shutter',
            kind: 'door',
            socket: 'sock_loft_shutter',
            node: SHUTTER_NODE,
            at: Object.freeze([wx(MID_X - 7), wy(46), wz(75)]),
        }),
        Object.freeze({
            id: 'control_roof_vane',
            kind: 'control',
            socket: 'sock_roof_vane',
            node: VANE_NODE,
            at: Object.freeze([wx(MID_X), wy(87), wz(46)]),
        }),
        Object.freeze({
            id: 'display_east_pelt_rack',
            kind: 'display',
            socket: 'sock_east_drying_rack',
            at: Object.freeze([wx(96), wy(14), wz(34)]),
            clearanceM: Object.freeze([1.4, 1.8, 0.5]),
            accepts: Object.freeze(['pelt', 'fur', 'cloak']),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(30.5), wy(19), wz(73)]), size: Object.freeze([0.9, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(69.5), wy(19), wz(73)]), size: Object.freeze([0.9, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(34.5), wy(19), wz(19)]), size: Object.freeze([0.9, 1.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(65.5), wy(19), wz(19)]), size: Object.freeze([0.9, 1.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(34.5), wy(48), wz(19)]), size: Object.freeze([0.85, 0.9]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(65.5), wy(48), wz(19)]), size: Object.freeze([0.85, 0.9]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(83), wy(48), wz(46)]), size: Object.freeze([0.9, 0.9]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(17), wy(48), wz(60)]), size: Object.freeze([0.85, 0.9]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd699, opacity: 0.45 }),
]);

const _PAINTER_CACHE = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    return fn(x, y, z);
}

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function graniteTone(x, y, z) {
    const c = Math.floor(y / 2);
    const h = hash3(Math.floor((x + (c & 1) * 2) / 5), c, Math.floor((z + (c & 1) * 2) / 5));
    if (y === 0) return PAL.graniteDeep;
    if (h < 68) return PAL.graniteDark;
    if (h < 185) return PAL.graniteMid;
    return PAL.graniteLight;
}

function larchLogTone(x, y, z) {
    const logRow = Math.floor(y / 3);
    const seam = (y % 3) === 0;
    if (seam) return PAL.larchCharred;
    const h = hash3(Math.floor(x / 10), logRow, Math.floor(z / 10));
    if (y < 14 && h < 120) return PAL.larchDark;
    if (h < 90) return PAL.larchDark;
    if (h < 195) return PAL.larchMid;
    return PAL.larchWarm;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                const hex = fn ? fn(x, y, z) : colorOrFn;
                g.set(x, y, z, evalPaint(surface, hex, x, y, z), matKey);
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

function buildHoistArmGrid() {
    // Cantilevered iron-braced larch hoist boom + pulley wheel + hanging fur bale (10 x 16 x 14)
    const sub = new VoxelCraftGrid(10, 16, 14, { voxelSizeMeters: VS });
    // Horizontal larch boom beam (y = 12..14, z = 0..11)
    paintBox(sub, 4, 12, 0, 5, 14, 11, 'timber', PAL.larchDark, 'timber');
    paintBox(sub, 3, 13, 0, 6, 13, 2, 'metal', PAL.ironDark, 'metal');
    // Diagonal timber knee brace
    for (let i = 0; i < 6; i++) {
        paintBox(sub, 4, 7 + i, 1 + i, 5, 8 + i, 2 + i, 'timber', PAL.larchMid, 'timber');
    }
    // Iron pulley wheel at front tip (z = 10..12, y = 10..12)
    paintBox(sub, 3, 10, 10, 6, 12, 12, 'metal', PAL.ironMid, 'metal');
    paintBox(sub, 4, 11, 11, 5, 11, 11, 'metal', PAL.brassRivet, 'metal');
    // Vertical iron hoist chain down to bundled pelt crate
    paintBox(sub, 4, 5, 10, 5, 10, 11, 'metal', PAL.ironDark, 'metal');
    // Hanging bundled fur bale (y = 0..5, x = 2..7, z = 8..13)
    paintBox(sub, 2, 0, 8, 7, 5, 13, 'fur', (x, y, z) =>
        (y === 2 || y === 3) ? PAL.peltWolfMid : PAL.peltBearMid,
        'fur',
    );
    paintBox(sub, 2, 2, 8, 7, 2, 13, 'metal', PAL.ironDark, 'metal');
    return sub;
}

function buildCargoShutterGrid() {
    // Iron-strapped vertical larch loft cargo door leaf (12 x 14 x 2)
    const sub = new VoxelCraftGrid(12, 14, 2, { voxelSizeMeters: VS });
    paintBox(sub, 0, 0, 0, 11, 13, 1, 'timber', (x, y, z) =>
        (x % 3 === 0) ? PAL.larchCharred : PAL.redPine,
        'timber',
    );
    // Horizontal wrought-iron strap hinges & brass ring handle
    paintBox(sub, 0, 2, 0, 11, 3, 1, 'metal', PAL.ironDark, 'metal');
    paintBox(sub, 0, 10, 0, 11, 11, 1, 'metal', PAL.ironDark, 'metal');
    paintBox(sub, 9, 6, 1, 10, 7, 1, 'metal', PAL.brassRivet, 'metal');
    return sub;
}

function buildRoofWindVaneGrid() {
    // Forged iron antler & wolf-pennant weathervane (12 x 10 x 4)
    const sub = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
    paintBox(sub, 5, 0, 1, 6, 9, 2, 'metal', PAL.ironDark, 'metal');
    // Horizontal cross-arrow with brass tip
    paintBox(sub, 1, 5, 1, 10, 6, 2, 'metal', PAL.ironMid, 'metal');
    paintBox(sub, 10, 4, 1, 11, 7, 2, 'metal', PAL.brassRivet, 'metal');
    // Forged iron tail pennant
    paintBox(sub, 0, 4, 1, 3, 7, 2, 'metal', PAL.ironDark, 'metal');
    // Antler fork atop spire
    paintBox(sub, 3, 8, 1, 4, 9, 2, 'metal', PAL.brassRivet, 'metal');
    paintBox(sub, 7, 8, 1, 8, 9, 2, 'metal', PAL.brassRivet, 'metal');
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.62,
        metalness: 0.35,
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

    // 1. Frost-Granite Damp-Proof Plinth & Apron (y = 0..3, X = 14..107, Z = 16..76)
    paintBox(g, 14, 0, 16, 107, 3, 76, 'ashlar', (x, y, z) => {
        if (y === 3 && (x === 14 || x === 107 || z === 16 || z === 76)) return PAL.graniteCap;
        return graniteTone(x, y, z);
    }, 'ashlar');
    // Recessed frost-ventilation arches along South & North plinth edges
    for (const vx of [24, 34, 64, 74]) {
        paintBox(g, vx, 1, 76, vx + 3, 2, 76, 'metal', PAL.ironDark, 'metal');
        paintBox(g, vx, 1, 16, vx + 3, 2, 16, 'metal', PAL.ironDark, 'metal');
    }
    // Wide South granite entry steps (z = 77..81, rise=1..2 smooth access to FLOOR1_Y = 4)
    paintBox(g, 40, 0, 77, 60, 2, 79, 'ashlar', (x, y, z) => (y === 2 ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, 40, 0, 80, 60, 1, 81, 'ashlar', (x, y, z) => (y === 1 ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    // Carved stair cheek blocks
    for (const sx of [39, 61]) {
        paintBox(g, sx, 0, 77, sx, 4, 81, 'ashlar', PAL.graniteDark, 'ashlar');
        paintBox(g, sx, 5, 77, sx, 5, 81, 'metal', PAL.ironMid, 'metal');
    }
    // North stone apron buttress strip (z = 14..15)
    paintBox(g, 38, 0, 14, 62, 2, 15, 'ashlar', (x, y, z) => graniteTone(x, y, z), 'ashlar');

    // 2. Main Two-Story Smoked-Larch Saddle-Notched Log Walls (X = 16..84, Z = 18..74, Y = 4..60)
    paintBox(g, BODY_X0, 4, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'timber', (x, y, z) => larchLogTone(x, y, z), 'timber');

    // Hollow walkable 2-story interior (X = 20..80, Z = 22..70, Y = 4..58)
    clearBox(g, 20, 4, 22, 80, 58, 70);

    // Ground floor smoked-pine planking (y = 3 inside body)
    paintBox(g, 20, 3, 22, 80, 3, 70, 'timber', (x, y, z) =>
        (x % 4 === 0) ? PAL.larchCharred : PAL.larchMid,
        'timber',
    );

    // Saddle-notched protruding log butts at all 4 main corners (every 3 voxels vertically)
    for (let y = 5; y <= PLATE_Y - 2; y += 3) {
        for (const cz of [18, 72]) {
            paintBox(g, 14, y, cz, 15, y + 1, cz + 2, 'timber', PAL.larchDark, 'timber');
            paintBox(g, 13, y, cz, 13, y + 1, cz + 2, 'endgrain', PAL.endgrain, 'endgrain');
            paintBox(g, 85, y, cz, 86, y + 1, cz + 2, 'timber', PAL.larchDark, 'timber');
            paintBox(g, 87, y, cz, 87, y + 1, cz + 2, 'endgrain', PAL.endgrain, 'endgrain');
        }
        for (const cx of [16, 82]) {
            paintBox(g, cx, y, 16, cx + 2, y + 1, 17, 'timber', PAL.larchDark, 'timber');
            paintBox(g, cx, y, 15, cx + 2, y + 1, 15, 'endgrain', PAL.endgrain, 'endgrain');
            paintBox(g, cx, y, 75, cx + 2, y + 1, 76, 'timber', PAL.larchDark, 'timber');
            paintBox(g, cx, y, 77, cx + 2, y + 1, 77, 'endgrain', PAL.endgrain, 'endgrain');
        }
    }

    // Vertical forged black-iron tie-straps & heavy timber pilasters on all 4 facades
    for (const px of [24, 41, 59, 76]) {
        paintBox(g, px, 4, 75, px + 1, PLATE_Y, 75, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, px, 4, 17, px + 1, PLATE_Y, 17, 'timber', PAL.larchCharred, 'timber');
        for (const ry of [12, 26, 36, 50]) {
            paintBox(g, px, ry, 75, px + 1, ry + 1, 76, 'metal', PAL.ironDark, 'metal');
            paintBox(g, px, ry, 16, px + 1, ry + 1, 17, 'metal', PAL.ironDark, 'metal');
        }
    }
    // Belt timber beam at floor-2 division (y = 35..36) wrapped around all 4 facades with brass rivets
    paintBox(g, 15, 35, 75, 85, 36, 76, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 15, 35, 16, 85, 36, 17, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 15, 35, 17, 15, 36, 75, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 85, 35, 17, 85, 36, 75, 'timber', PAL.larchCharred, 'timber');
    for (let x = 18; x <= 82; x += 6) {
        g.set(x, 35, 76, evalPaint('metal', PAL.brassRivet, x, 35, 76), 'metal');
        g.set(x, 35, 16, evalPaint('metal', PAL.brassRivet, x, 35, 16), 'metal');
    }

    // 3. Upper Curing Loft Floor Slab (y = 26..27, walking top = FLOOR2_Y = 28)
    paintBox(g, 20, 26, 22, 80, 27, 70, 'timber', (x, y, z) =>
        (z % 6 === 0) ? PAL.larchCharred : PAL.redPine,
        'timber',
    );

    // 4. Continuous Even-Aligned Loft Staircase (NW interior x = 22..31, z = 62 -> 30, 16 steps x rise=2, run=2)
    // Open stairwell cutout in upper floor slab with full headroom
    clearBox(g, 22, 26, 29, 33, 58, 66);
    for (let s = 0; s < 12; s++) {
        const stepTopY = FLOOR1_Y + 1 + s * 2; // 5, 7, ..., 27 (matches FLOOR2_Y = 28 top)
        const z1 = 64 - s * 3;
        const z0 = z1 - 2;
        // Solid timber stringer & tread grounded to y = 4
        paintBox(g, 22, FLOOR1_Y, z0, 33, stepTopY, z1, 'timber', (x, y, z) =>
            (y === stepTopY) ? PAL.redPine : PAL.larchDark,
            'timber',
        );
        // Clear generous 2.4m headroom above every tread
        clearBox(g, 22, stepTopY + 1, z0, 33, Math.min(58, stepTopY + 24), z1);
    }
    // Loft stairwell safety guardrail along east edge of stairwell (x = 34..35, z = 29..65, y = 28..36)
    paintBox(g, 34, 28, 29, 35, 36, 30, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 34, 28, 47, 35, 36, 48, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 34, 28, 64, 35, 36, 65, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 34, 35, 29, 35, 36, 65, 'timber', PAL.redPine, 'timber');

    // 5. Unobstructed South Cargo Portal (x = 42..58, y = 4..28, z = 70..76) & East Shed Door (x = 80..85, y = 4..26, z = 44..56)
    clearBox(g, 42, 4, 70, 58, 25, 76);
    // Heavy iron-bound portal frame & projecting timber porch lintel
    paintBox(g, 40, 4, 75, 41, 29, 77, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 59, 4, 75, 60, 29, 77, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 39, 29, 75, 61, 31, 78, 'timber', PAL.larchDark, 'timber');
    paintBox(g, 40, 30, 78, 60, 30, 78, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 49, 29, 78, 51, 31, 78, 'metal', PAL.brassRivet, 'metal');
    // East lean-to access doorway
    clearBox(g, 80, 4, 44, 85, 26, 56);
    paintBox(g, 84, 27, 43, 85, 28, 57, 'timber', PAL.larchCharred, 'timber');

    // South upper loft cargo loading bay (x = 44..56, y = 40..54, z = 70..75, shutter hinged on west jamb)
    clearBox(g, 44, 40, 70, 56, 54, 75);
    paintBox(g, 42, 39, 75, 58, 39, 76, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 42, 55, 75, 58, 56, 76, 'timber', PAL.larchCharred, 'timber');

    // 6. Iron-Grated Frost Windows on ALL 4 Facades (matching 8 glassPanes, zero glass_in_passage)
    // South ground windows (cx = 30, 69)
    for (const cx of [30, 69]) {
        clearBox(g, cx - 4, 14, 70, cx + 4, 24, 75);
        paintBox(g, cx - 5, 13, 70, cx + 5, 13, 76, 'ashlar', PAL.graniteCap, 'ashlar');
        paintBox(g, cx - 5, 25, 74, cx + 5, 25, 76, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, cx - 5, 14, 75, cx - 5, 24, 75, 'timber', PAL.larchDark, 'timber');
        paintBox(g, cx + 5, 14, 75, cx + 5, 24, 75, 'timber', PAL.larchDark, 'timber');
        paintBox(g, cx - 1, 14, 71, cx + 1, 17, 72, 'tile', PAL.lampAmber, 'emissive_glow');
    }
    // North ground & loft windows (cx = 34, 65)
    for (const cx of [34, 65]) {
        clearBox(g, cx - 4, 14, 17, cx + 4, 24, 22);
        paintBox(g, cx - 5, 13, 16, cx + 5, 13, 22, 'ashlar', PAL.graniteCap, 'ashlar');
        paintBox(g, cx - 5, 25, 16, cx + 5, 25, 18, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, cx - 1, 14, 20, cx + 1, 17, 21, 'tile', PAL.lampAmber, 'emissive_glow');

        clearBox(g, cx - 4, 44, 17, cx + 4, 52, 22);
        paintBox(g, cx - 5, 43, 16, cx + 5, 43, 22, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, cx - 5, 53, 16, cx + 5, 53, 18, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, cx - 1, 44, 20, cx + 1, 46, 21, 'tile', PAL.hearthGold, 'emissive_glow');
    }
    // East loft window (z = 42..50, y = 44..52) — visible in Side / Night +90°!
    clearBox(g, 80, 44, 42, 85, 52, 50);
    paintBox(g, 80, 43, 41, 86, 43, 51, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 84, 53, 41, 86, 53, 51, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 81, 44, 44, 82, 47, 48, 'tile', PAL.lampAmber, 'emissive_glow');
    // West loft window (z = 56..64, y = 44..52)
    clearBox(g, 15, 44, 56, 20, 52, 64);
    paintBox(g, 14, 43, 55, 20, 43, 65, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 14, 53, 55, 16, 53, 65, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 18, 44, 58, 19, 47, 62, 'tile', PAL.lampAmber, 'emissive_glow');

    // 7. Steep Snow-Shedding Heavy Iron-Slate Gable Roof (y = 60..86, ridge along Z at x = MID_X)
    const roofZ0 = 14;
    const roofZ1 = 78;
    for (let step = 0; step <= 26; step++) {
        const y = PLATE_Y + step;
        const inset = Math.round(step * 1.45);
        const rx0 = 12 + inset;
        const rx1 = 88 - inset;
        if (rx0 > rx1) break;
        // Fill South & North gable end walls cleanly up to roof slope
        if (rx0 + 4 <= rx1 - 4) {
            paintBox(g, rx0 + 4, y, BODY_Z0, rx1 - 4, y, BODY_Z0 + 3, 'timber', (x, py, z) => larchLogTone(x, py, z), 'timber');
            paintBox(g, rx0 + 4, y, BODY_Z1 - 3, rx1 - 4, y, BODY_Z1, 'timber', (x, py, z) => larchLogTone(x, py, z), 'timber');
        }
        // Left & right steep slate slopes (3 voxels thick for zero diagonal gaps)
        const thick = 3;
        paintBox(g, rx0, y, roofZ0, Math.min(rx0 + thick, rx1), y, roofZ1, 'tile', (x, py, z) => {
            if (z === roofZ0 || z === roofZ1) return PAL.ironDark;
            return ((py + Math.floor(z / 4)) & 1) === 0 ? PAL.slateDark : PAL.slateMid;
        }, 'tile');
        paintBox(g, Math.max(rx1 - thick, rx0), y, roofZ0, rx1, y, roofZ1, 'tile', (x, py, z) => {
            if (z === roofZ0 || z === roofZ1) return PAL.ironDark;
            return ((py + Math.floor(z / 4)) & 1) === 0 ? PAL.slateDark : PAL.slateMid;
        }, 'tile');
        // Forged iron snow-guard bars mid-slope
        if (step === 6 || step === 14) {
            paintBox(g, rx0, y + 1, roofZ0 + 4, rx0, y + 1, roofZ1 - 4, 'metal', PAL.ironMid, 'metal');
            paintBox(g, rx1, y + 1, roofZ0 + 4, rx1, y + 1, roofZ1 - 4, 'metal', PAL.ironMid, 'metal');
        }
    }
    // Riveted black-iron ridge beam & central weathervane pedestal
    paintBox(g, MID_X - 1, RIDGE_Y, roofZ0 - 1, MID_X + 1, RIDGE_Y + 1, roofZ1 + 1, 'metal', PAL.ironDark, 'metal');
    paintBox(g, MID_X - 1, RIDGE_Y + 2, 45, MID_X + 1, RIDGE_Y + 2, 47, 'metal', PAL.brassRivet, 'metal');
    // South gable hoist beam anchor pocket (x = 48..52, y = 66..70, z = 72..76)
    paintBox(g, MID_X - 2, 66, 74, MID_X + 2, 70, 76, 'metal', PAL.ironMid, 'metal');

    // 8. East Sheltered Lean-To Shed (X = 85..106, Z = 20..72)
    // Heavy larch support posts along east eave (x = 104..105)
    for (const pz of [22, 46, 70]) {
        paintBox(g, 104, 4, pz, 105, 31, pz + 1, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, 103, 4, pz - 1, 106, 6, pz + 2, 'ashlar', PAL.graniteDark, 'ashlar');
        // Knee brace
        paintBox(g, 101, 28, pz, 103, 30, pz + 1, 'timber', PAL.larchDark, 'timber');
    }
    // East eave beam
    paintBox(g, 103, 30, 20, 106, 32, 72, 'timber', PAL.larchDark, 'timber');
    // Sloped slate lean-to roof descending from x = 85 (y = 43) to x = 107 (y = 32)
    for (let dx = 0; dx <= 22; dx++) {
        const y = 43 - Math.floor(dx * 0.5);
        paintBox(g, 85 + dx, y, 20, 85 + dx, y + 1, 72, 'tile', (x, py, z) =>
            (z === 20 || z === 72 || dx === 22) ? PAL.ironDark : (((dx + Math.floor(z / 4)) & 1) === 0 ? PAL.slateDark : PAL.slateEdge),
            'tile',
        );
    }

    // 8a. Pure Hard-Voxel Exterior Pelt-Drying Racks under East Lean-To (wolf & grizzly hides)
    // North drying rack (x = 92..100, z = 25..39)
    paintBox(g, 96, 4, 25, 97, 23, 26, 'timber', PAL.larchDark, 'timber');
    paintBox(g, 96, 4, 38, 97, 23, 39, 'timber', PAL.larchDark, 'timber');
    paintBox(g, 96, 21, 25, 97, 22, 39, 'timber', PAL.redPine, 'timber');
    // Draped snow-wolf pelt (pure hard voxel fur)
    paintBox(g, 95, 11, 28, 98, 20, 32, 'fur', (x, y, z) => (y >= 17 ? PAL.peltWolfLight : PAL.peltWolfMid), 'fur');
    // Draped grizzly-bear pelt
    paintBox(g, 95, 10, 33, 98, 20, 37, 'fur', (x, y, z) => (y <= 13 ? PAL.peltBearDark : PAL.peltBearMid), 'fur');

    // 8b. Dry-Masonry Stone Pelt-Tanning Trough (x = 92..103, z = 54..68, pure sculpted dry stone, zero liquid)
    paintBox(g, 92, 4, 54, 103, 5, 68, 'ashlar', PAL.graniteDark, 'ashlar');
    paintBox(g, 92, 6, 54, 93, 10, 68, 'ashlar', (x, y, z) => (y === 10 ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, 102, 6, 54, 103, 10, 68, 'ashlar', (x, y, z) => (y === 10 ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, 92, 6, 54, 103, 10, 55, 'ashlar', (x, y, z) => (y === 10 ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, 92, 6, 67, 103, 10, 68, 'ashlar', (x, y, z) => (y === 10 ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, 94, 6, 56, 101, 6, 66, 'ashlar', PAL.saltStone, 'ashlar');

    // 8c. Stacked Split Firewood Cordwood Pile against East Wall (x = 86..90, z = 24..40, y = 4..13)
    paintBox(g, 86, 4, 24, 90, 13, 40, 'timber', (x, y, z) => {
        if (x === 90 && ((y + z) & 1) === 0) return PAL.endgrain;
        return (y & 1) === 0 ? PAL.larchMid : PAL.larchDark;
    }, 'timber');

    // 9. West Pelt-Smoking Drying Hearth & Continuous Hollow Iron Chimney Stack (X = 8..16, Z = 36..54, Y = 0..92)
    paintBox(g, 8, 0, 36, 16, 26, 54, 'ashlar', (x, y, z) => {
        if (y === 26) return PAL.graniteCap;
        return graniteTone(x, y, z);
    }, 'ashlar');
    // Tapered upper stone-and-iron chimney shaft rising continuously to y = 92
    paintBox(g, 9, 27, 39, 15, 86, 51, 'ashlar', (x, y, z) => graniteTone(x, y, z), 'ashlar');
    // Continuous hollow flue cavity inside chimney (x = 11..13, z = 43..47, y = 10..87)
    clearBox(g, 11, 10, 43, 13, 87, 47);
    // Forged iron reinforcement collars & riveted chimney crown
    for (const cy of [42, 62, 78]) {
        paintBox(g, 8, cy, 38, 16, cy + 1, 52, 'metal', PAL.ironDark, 'metal');
    }
    // Glowing amber chimney flue louvers at crown (y = 87..89)
    paintBox(g, 9, 87, 41, 15, 89, 49, 'tile', PAL.emberOrange, 'emissive_glow');
    paintBox(g, 8, 90, 38, 16, 91, 52, 'metal', PAL.ironDark, 'metal');
    paintBox(g, 10, 92, 41, 14, 92, 49, 'metal', PAL.ironMid, 'metal');
    // Glowing hearth firebox visible on West facade & inside main hall
    paintBox(g, 8, 7, 42, 10, 11, 48, 'tile', PAL.emberOrange, 'emissive_glow');
    paintBox(g, 17, 5, 41, 21, 13, 49, 'ashlar', PAL.graniteDark, 'ashlar');
    paintBox(g, 19, 6, 43, 21, 10, 47, 'tile', PAL.emberOrange, 'emissive_glow');

    // 10. Interior Quartermaster Furnishings (grounded to y = 4 & y = 36)
    // Ground floor tally counter (x = 62..76, z = 54..60, y = 4..12)
    paintBox(g, 62, 4, 54, 76, 11, 60, 'timber', PAL.larchDark, 'timber');
    paintBox(g, 61, 12, 53, 77, 12, 61, 'timber', PAL.redPine, 'timber');
    paintBox(g, 66, 13, 56, 70, 15, 58, 'metal', PAL.ironMid, 'metal');
    // Stacked iron-bound supply crates (x = 64..78, z = 24..42)
    paintBox(g, 64, 4, 24, 77, 12, 32, 'timber', PAL.cratePine, 'timber');
    paintBox(g, 64, 13, 25, 74, 19, 31, 'fur', PAL.peltBearMid, 'fur');
    paintBox(g, 66, 4, 34, 78, 11, 42, 'timber', PAL.cratePine, 'timber');
    paintBox(g, 66, 4, 34, 78, 5, 42, 'metal', PAL.ironDark, 'metal');
    // Upper loft pelt-curing rafters & stacked fur bales (y = 36)
    paintBox(g, 56, 28, 26, 76, 36, 36, 'fur', (x, y, z) => (x < 66 ? PAL.peltWolfMid : PAL.peltBearMid), 'fur');
    paintBox(g, 19, 57, 24, 81, 58, 25, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, 19, 57, 46, 81, 58, 47, 'timber', PAL.larchCharred, 'timber');

    // 11. Eight Exterior Forged-Iron Wall & Post Lanterns + East Curing Brazier (all 4 facades!)
    // South portal lanterns (2x 3x3x3 emissive_glow)
    for (const lx of [36, 62]) {
        paintBox(g, lx, 22, 74, lx + 2, 23, 77, 'metal', PAL.ironDark, 'metal');
        paintBox(g, lx, 24, 75, lx + 2, 26, 77, 'tile', PAL.lampAmber, 'emissive_glow');
        paintBox(g, lx, 27, 75, lx + 2, 27, 77, 'metal', PAL.ironMid, 'metal');
    }
    // North rear lanterns (2x 3x3x3 emissive_glow)
    for (const lx of [44, 54]) {
        paintBox(g, lx, 24, 15, lx + 2, 25, 18, 'metal', PAL.ironDark, 'metal');
        paintBox(g, lx, 26, 15, lx + 2, 28, 17, 'tile', PAL.lampAmber, 'emissive_glow');
        paintBox(g, lx, 29, 15, lx + 2, 29, 17, 'metal', PAL.ironMid, 'metal');
    }
    // East lean-to post lanterns (2x 3x3x3 emissive_glow — prominent in Side / Night +90°!)
    for (const lz of [28, 62]) {
        paintBox(g, 104, 24, lz, 107, 25, lz + 2, 'metal', PAL.ironDark, 'metal');
        paintBox(g, 105, 26, lz, 107, 28, lz + 2, 'tile', PAL.lampAmber, 'emissive_glow');
        paintBox(g, 105, 29, lz, 107, 29, lz + 2, 'metal', PAL.brassRivet, 'metal');
    }
    // East outdoor iron curing brazier beside pelt rack (grounded at y = 4, glowing ember bowl 3x3x3)
    paintBox(g, 100, 4, 44, 102, 8, 46, 'metal', PAL.ironDark, 'metal');
    paintBox(g, 100, 9, 44, 102, 11, 46, 'tile', PAL.emberOrange, 'emissive_glow');
    // West wall lanterns flanking chimney (2x 3x3x3 emissive_glow)
    for (const lz of [26, 62]) {
        paintBox(g, 13, 24, lz, 16, 25, lz + 2, 'metal', PAL.ironDark, 'metal');
        paintBox(g, 13, 26, lz, 15, 28, lz + 2, 'tile', PAL.lampAmber, 'emissive_glow');
        paintBox(g, 13, 29, lz, 15, 29, lz + 2, 'metal', PAL.ironMid, 'metal');
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const hoistGrid = buildHoistArmGrid();
    const shutterGrid = buildCargoShutterGrid();
    const vaneGrid = buildRoofWindVaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(hoistGrid, HOIST_NODE);
    effectiveCtx?.inspectGrid?.(shutterGrid, SHUTTER_NODE);
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.82,
        metalness: 0.24,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        kineticParts,
    });

    attachKineticChild(handle, HOIST_NODE, hoistGrid, [wx(MID_X), wy(55), wz(78)], [wx(MID_X), wy(68), wz(76)], lodLevel);
    attachKineticChild(handle, SHUTTER_NODE, shutterGrid, [wx(MID_X - 1), wy(40), wz(75)], [wx(MID_X - 7), wy(40), wz(75)], lodLevel);
    attachKineticChild(handle, VANE_NODE, vaneGrid, [wx(MID_X), wy(87), wz(46)], [wx(MID_X), wy(87), wz(46)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
