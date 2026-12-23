/**
 * @file src/content/packs/cultures/marches_ironthorn/p5b_smoked_larch_pelt_storehouse.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c3_it_bld_smoked_larch_pelt_storehouse` (北境烟熏落叶松皮毛军需库 / Northern Smoked-Larch Pelt Storehouse).
 * Pack: `pack_c3_culture_marches_ironthorn`.
 *
 * Pure deterministic hard-voxel module at VS = 0.0625m (S = 1.6). Zero side effects at module top-level.
 */

// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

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

const VS = 0.0625;
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(116); // 186 (11.625m)
const GRID_H = sc(96);  // 154 (9.625m)
const GRID_D = sc(92);  // 147 (9.1875m)

// Exact occupied footprint envelope scaled by S = 1.6
const ENV_X0 = sc(8);   // 13
const ENV_X1 = sc(107); // 171
const ENV_Z0 = sc(14);  // 22
const ENV_Z1 = sc(81);  // 130

// Main smoked-larch storehouse body
const BODY_X0 = sc(16); // 26
const BODY_X1 = sc(84); // 134
const BODY_Z0 = sc(18); // 29
const BODY_Z1 = sc(74); // 118
const MID_X = sc(50);   // 80

const GRADE = 0;
const FLOOR1_Y = sc(4);  // 6 (0.375m)
const FLOOR2_Y = sc(28); // 45 (2.8125m)
const PLATE_Y = sc(60);  // 96 (6.0m)
const RIDGE_Y = sc(86);  // 138 (8.625m)

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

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
        widthMeters: Number((sc(16) * VS).toFixed(4)),
        heightMeters: Number((sc(24) * VS).toFixed(4)),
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
            position: Object.freeze({ x: wx(BODY_X1), y: wy(FLOOR1_Y), z: wz(sc(50)) }),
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
                minX: wx(sc(20)),
                maxX: wx(sc(80)),
                minZ: wz(sc(22)),
                maxZ: wz(sc(70)),
            }),
        }),
        Object.freeze({
            id: 'upper_pelt_curing_loft',
            name: '二层熏制毛皮风干阁楼',
            story: 2,
            floorY: wy(FLOOR2_Y),
            bounds: Object.freeze({
                minX: wx(sc(20)),
                maxX: wx(sc(80)),
                minZ: wz(sc(22)),
                maxZ: wz(sc(70)),
            }),
        }),
        Object.freeze({
            id: 'east_drying_rack_lean_to',
            name: '东侧披屋晾皮架与干砌硝皮区',
            story: 1,
            floorY: wy(FLOOR1_Y),
            bounds: Object.freeze({
                minX: wx(sc(85)),
                maxX: wx(sc(104)),
                minZ: wz(sc(22)),
                maxZ: wz(sc(70)),
            }),
        }),
    ]),
    stairwells: Object.freeze([
        Object.freeze({
            id: 'northwest_redpine_loft_stair',
            fromFloor: 0,
            toFloor: 1,
            treads: 19,
            bounds: Object.freeze({
                min: Object.freeze({ x: wx(sc(22)), y: wy(FLOOR1_Y), z: wz(sc(29)) }),
                max: Object.freeze({ x: wx(sc(33)), y: wy(FLOOR2_Y), z: wz(sc(64)) }),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([
        Object.freeze({ floor: 0, x: sc(66), z: sc(58), tag: 'quartermaster_tally_counter', reservedOnly: false }),
        Object.freeze({ floor: 0, x: sc(70), z: sc(34), tag: 'pelt_bale_storage', reservedOnly: false }),
        Object.freeze({ floor: 1, x: sc(64), z: sc(46), tag: 'loft_curing_gallery', reservedOnly: false }),
    ]),
});

export const furnishingMeta = Object.freeze({
    category: 'quartermaster_pelt_storehouse',
    storageProfile: Object.freeze({
        kind: 'quartermaster_pelt_store',
        slots: 24,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_south_portal', '南侧包铁军需双开主门', [wx(MID_X), wy(FLOOR1_Y), wz(sc(80))], [wx(MID_X), wy(FLOOR1_Y), wz(BODY_Z1)], [wx(MID_X), wy(FLOOR1_Y), wz(sc(66))]),
        makeSocket('sock_tally_counter', '一层军需官毛皮点验木柜台', [wx(sc(56)), wy(FLOOR1_Y), wz(sc(58))], [wx(sc(64)), wy(sc(12)), wz(sc(58))], [wx(sc(54)), wy(FLOOR1_Y), wz(sc(60))]),
        makeSocket('sock_pelt_crate_stack', '一层东隅铁箍毛皮军需箱堆', [wx(sc(58)), wy(FLOOR1_Y), wz(sc(34))], [wx(sc(66)), wy(sc(11)), wz(sc(34))], [wx(sc(56)), wy(FLOOR1_Y), wz(sc(38))]),
        makeSocket('sock_smoking_hearth', '西侧熏皮烘干炉膛口', [wx(sc(26)), wy(FLOOR1_Y), wz(sc(45))], [wx(sc(20)), wy(sc(10)), wz(sc(45))], [wx(sc(28)), wy(FLOOR1_Y), wz(sc(45))]),
        makeSocket('sock_gable_hoist', '南山墙悬臂毛皮吊机', [wx(MID_X), wy(FLOOR1_Y), wz(sc(80))], [wx(MID_X), wy(sc(70)), wz(sc(78))], [wx(MID_X), wy(FLOOR1_Y), wz(sc(81))], HOIST_NODE),
        makeSocket('sock_loft_shutter', '二层南立面货口木闸门扇', [wx(MID_X), wy(FLOOR2_Y), wz(sc(68))], [wx(MID_X - sc(7)), wy(sc(46)), wz(sc(75))], [wx(MID_X), wy(FLOOR2_Y), wz(sc(64))], SHUTTER_NODE),
        makeSocket('sock_roof_vane', '铁脊鹿角风向标', [wx(MID_X), wy(FLOOR2_Y), wz(sc(46))], [wx(MID_X), wy(sc(88)), wz(sc(46))], [wx(MID_X), wy(FLOOR2_Y), wz(sc(46))], VANE_NODE),
        makeSocket('sock_east_drying_rack', '东侧披屋狼熊毛皮晾晒架', [wx(sc(90)), wy(FLOOR1_Y), wz(sc(38))], [wx(sc(96)), wy(sc(14)), wz(sc(34))], [wx(sc(89)), wy(FLOOR1_Y), wz(sc(42))]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: HOIST_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.22,
        speed: 0.65,
        pivot: Object.freeze([wx(MID_X), wy(sc(68)), wz(sc(76))]),
    }),
    Object.freeze({
        node: SHUTTER_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 1.35,
        duration: 0.9,
        pivot: Object.freeze([wx(MID_X - sc(7)), wy(sc(40)), wz(sc(75))]),
    }),
    Object.freeze({
        node: VANE_NODE,
        mode: 'wind',
        axis: Object.freeze([0, 1, 0]),
        speed: 1.0,
        pivot: Object.freeze([wx(MID_X), wy(sc(87)), wz(sc(46))]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_storehouse_main',
            kind: 'door',
            socket: 'sock_south_portal',
            at: Object.freeze([wx(MID_X), wy(sc(14)), wz(BODY_Z1)]),
        }),
        Object.freeze({
            id: 'counter_quartermaster_tally',
            kind: 'counter',
            socket: 'sock_tally_counter',
            at: Object.freeze([wx(sc(64)), wy(sc(12)), wz(sc(58))]),
        }),
        Object.freeze({
            id: 'storage_pelt_crates',
            kind: 'storage',
            slots: 24,
            accepts: Object.freeze(['pelt', 'fur', 'ration', 'arrow', 'crate']),
            socket: 'sock_pelt_crate_stack',
            at: Object.freeze([wx(sc(66)), wy(sc(11)), wz(sc(34))]),
        }),
        Object.freeze({
            id: 'light_smoking_hearth',
            kind: 'light',
            socket: 'sock_smoking_hearth',
            at: Object.freeze([wx(sc(20)), wy(sc(10)), wz(sc(45))]),
        }),
        Object.freeze({
            id: 'control_gable_hoist',
            kind: 'control',
            socket: 'sock_gable_hoist',
            node: HOIST_NODE,
            at: Object.freeze([wx(MID_X), wy(sc(68)), wz(sc(76))]),
        }),
        Object.freeze({
            id: 'door_loft_cargo_shutter',
            kind: 'door',
            socket: 'sock_loft_shutter',
            node: SHUTTER_NODE,
            at: Object.freeze([wx(MID_X - sc(7)), wy(sc(46)), wz(sc(75))]),
        }),
        Object.freeze({
            id: 'control_roof_vane',
            kind: 'control',
            socket: 'sock_roof_vane',
            node: VANE_NODE,
            at: Object.freeze([wx(MID_X), wy(sc(87)), wz(sc(46))]),
        }),
        Object.freeze({
            id: 'display_east_pelt_rack',
            kind: 'display',
            socket: 'sock_east_drying_rack',
            at: Object.freeze([wx(sc(96)), wy(sc(14)), wz(sc(34))]),
            clearanceM: Object.freeze([1.4, 1.8, 0.5]),
            accepts: Object.freeze(['pelt', 'fur', 'cloak', 'herb_bundle', 'rope_coil', 'burlap_sack', 'lantern_small', 'crate']),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(sc(30.5)), wy(sc(19)), wz(sc(73))]), size: Object.freeze([0.9, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(sc(69.5)), wy(sc(19)), wz(sc(73))]), size: Object.freeze([0.9, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(sc(34.5)), wy(sc(19)), wz(sc(19))]), size: Object.freeze([0.9, 1.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(sc(65.5)), wy(sc(19)), wz(sc(19))]), size: Object.freeze([0.9, 1.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(sc(34.5)), wy(sc(48)), wz(sc(19))]), size: Object.freeze([0.85, 0.9]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(sc(65.5)), wy(sc(48)), wz(sc(19))]), size: Object.freeze([0.85, 0.9]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(sc(83)), wy(sc(48)), wz(sc(46))]), size: Object.freeze([0.9, 0.9]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd699, opacity: 0.45 }),
    Object.freeze({ position: Object.freeze([wx(sc(17)), wy(sc(48)), wz(sc(60))]), size: Object.freeze([0.85, 0.9]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd699, opacity: 0.45 }),
]);

function tintHex(hex, dr, dg, db) {
    const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
    const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
    const b = Math.max(0, Math.min(255, (hex & 255) + db));
    return (r << 16) | (g << 8) | b;
}

const _PAINTER_CACHE = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    const c = fn(x & ~1, y & ~1, z & ~1);
    if (y <= FLOOR1_Y + 6) return tintHex(shadeColorHex(c, 0.89), -3, 0, 4);
    if (y >= FLOOR2_Y - 4 && y <= FLOOR2_Y + 2) return tintHex(shadeColorHex(c, 0.93), 3, 1, -2);
    if (y >= PLATE_Y - 6 && y <= PLATE_Y) return tintHex(shadeColorHex(c, 0.91), -2, 1, 3);
    return c;
}

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function graniteTone(x, y, z) {
    const c = Math.floor(y / 3);
    const h = hash3(Math.floor((x + (c & 1) * 3) / 8), c, Math.floor((z + (c & 1) * 3) / 8));
    if (y <= 1) return PAL.graniteDeep;
    if (h < 68) return PAL.graniteDark;
    if (h < 185) return PAL.graniteMid;
    return PAL.graniteLight;
}

function larchLogTone(x, y, z) {
    const logRow = Math.floor(y / 5);
    const seam = (y % 5) === 0;
    if (seam) return PAL.larchCharred;
    const h = hash3(Math.floor(x / 16), logRow, Math.floor(z / 16));
    if (y < sc(14) && h < 120) return PAL.larchDark;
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
    const sub = new VoxelCraftGrid(sc(10), sc(16), sc(14), { voxelSizeMeters: VS });
    paintBox(sub, sc(4), sc(12), 0, sc(5), sc(14), sc(11), 'timber', PAL.larchDark, 'timber');
    paintBox(sub, sc(3), sc(13), 0, sc(6), sc(13), sc(2), 'metal', PAL.ironDark, 'metal');
    for (let i = 0; i < sc(6); i++) {
        paintBox(sub, sc(4), sc(7) + i, sc(1) + i, sc(5), sc(8) + i, sc(2) + i, 'timber', PAL.larchMid, 'timber');
    }
    paintBox(sub, sc(3), sc(10), sc(10), sc(6), sc(12), sc(12), 'metal', PAL.ironMid, 'metal');
    paintBox(sub, sc(4), sc(11), sc(11), sc(5), sc(11), sc(11), 'metal', PAL.brassRivet, 'metal');
    paintBox(sub, sc(4), sc(5), sc(10), sc(5), sc(10), sc(11), 'metal', PAL.ironDark, 'metal');
    paintBox(sub, sc(2), 0, sc(8), sc(7), sc(5), sc(13), 'fur', (x, y) =>
        (y >= sc(2) && y <= sc(3)) ? PAL.peltWolfMid : PAL.peltBearMid,
        'fur',
    );
    paintBox(sub, sc(2), sc(2), sc(8), sc(7), sc(2), sc(13), 'metal', PAL.ironDark, 'metal');
    return sub;
}

function buildCargoShutterGrid() {
    const sub = new VoxelCraftGrid(sc(12), sc(14), sc(2), { voxelSizeMeters: VS });
    paintBox(sub, 0, 0, 0, sc(12) - 1, sc(14) - 1, sc(2) - 1, 'timber', (x) =>
        (x % 5 === 0) ? PAL.larchCharred : PAL.redPine,
        'timber',
    );
    paintBox(sub, 0, sc(2), 0, sc(12) - 1, sc(3), sc(2) - 1, 'metal', PAL.ironDark, 'metal');
    paintBox(sub, 0, sc(10), 0, sc(12) - 1, sc(11), sc(2) - 1, 'metal', PAL.ironDark, 'metal');
    paintBox(sub, sc(9), sc(6), sc(2) - 1, sc(10), sc(7), sc(2) - 1, 'metal', PAL.brassRivet, 'metal');
    return sub;
}

function buildRoofWindVaneGrid() {
    const sub = new VoxelCraftGrid(sc(12), sc(10), sc(4), { voxelSizeMeters: VS });
    paintBox(sub, sc(5), 0, sc(1), sc(6), sc(10) - 1, sc(2), 'metal', PAL.ironDark, 'metal');
    paintBox(sub, sc(1), sc(5), sc(1), sc(10), sc(6), sc(2), 'metal', PAL.ironMid, 'metal');
    paintBox(sub, sc(10), sc(4), sc(1), sc(12) - 1, sc(7), sc(2), 'metal', PAL.brassRivet, 'metal');
    paintBox(sub, 0, sc(4), sc(1), sc(3), sc(7), sc(2), 'metal', PAL.ironDark, 'metal');
    paintBox(sub, sc(3), sc(8), sc(1), sc(4), sc(10) - 1, sc(2), 'metal', PAL.brassRivet, 'metal');
    paintBox(sub, sc(7), sc(8), sc(1), sc(8), sc(10) - 1, sc(2), 'metal', PAL.brassRivet, 'metal');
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

    const reliefStone = (x, y, z) => evalPaint('ashlar', graniteTone(x, y, z), x, y, z);
    const reliefCap = (x, y, z) => evalPaint('ashlar', PAL.graniteCap, x, y, z);
    const reliefJoint = (x, y, z) => evalPaint('ashlar', PAL.graniteDeep, x, y, z);
    const reliefTimber = (x, y, z) => evalPaint('timber', PAL.larchCharred, x, y, z);
    const reliefIron = (x, y, z) => evalPaint('metal', PAL.ironMid, x, y, z);

    // 1. Frost-Granite Damp-Proof Plinth & Apron (y = 0..FLOOR1_Y-1)
    paintBox(g, sc(14), 0, sc(16), sc(107), FLOOR1_Y - 1, sc(76), 'ashlar', (x, y, z) => {
        if (y === FLOOR1_Y - 1 && (x <= sc(14) + 1 || x >= sc(107) - 1 || z <= sc(16) + 1 || z >= sc(76) - 1)) return PAL.graniteCap;
        return graniteTone(x, y, z);
    }, 'ashlar');
    // Recessed frost-ventilation arches along South & North plinth edges
    for (const vx of [sc(24), sc(34), sc(64), sc(74)]) {
        paintBox(g, vx, 1, sc(76), vx + sc(3), 4, sc(76), 'metal', PAL.ironDark, 'metal');
        paintBox(g, vx, 1, sc(16), vx + sc(3), 4, sc(16), 'metal', PAL.ironDark, 'metal');
    }
    // Wide South granite entry steps (smooth rise to FLOOR1_Y = 6)
    paintBox(g, sc(40), 0, sc(77), sc(60), 3, sc(79), 'ashlar', (x, y, z) => (y === 3 ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, sc(40), 0, sc(80), sc(60), 1, sc(81), 'ashlar', (x, y, z) => (y === 1 ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    // Carved stair cheek blocks
    for (const sx of [sc(39), sc(61)]) {
        paintBox(g, sx, 0, sc(77), sx + 1, FLOOR1_Y, sc(81), 'ashlar', PAL.graniteDark, 'ashlar');
        paintBox(g, sx, FLOOR1_Y + 1, sc(77), sx + 1, FLOOR1_Y + 2, sc(81), 'metal', PAL.ironMid, 'metal');
    }
    // North stone apron buttress strip
    paintBox(g, sc(38), 0, sc(14), sc(62), 3, sc(15), 'ashlar', (x, y, z) => graniteTone(x, y, z), 'ashlar');

    // 2. Main Two-Story Smoked-Larch Saddle-Notched Log Walls
    paintBox(g, BODY_X0, FLOOR1_Y, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'timber', (x, y, z) => larchLogTone(x, y, z), 'timber');

    // Hollow walkable 2-story interior
    const IN_X0 = sc(20);
    const IN_X1 = sc(80);
    const IN_Z0 = sc(22);
    const IN_Z1 = sc(70);
    clearBox(g, IN_X0, FLOOR1_Y, IN_Z0, IN_X1, PLATE_Y - 3, IN_Z1);

    // Ground floor smoked-pine planking (y = FLOOR1_Y - 1 inside body)
    paintBox(g, IN_X0, FLOOR1_Y - 1, IN_Z0, IN_X1, FLOOR1_Y - 1, IN_Z1, 'timber', (x) =>
        (x % 6 === 0) ? PAL.larchCharred : PAL.larchMid,
        'timber',
    );

    // ArchitecturalRelief 6.25cm Stepped Granite Base Piers & Timber Pilasters
    const stampS = wallFrame(g, 'front', BODY_Z1);
    const stampN = wallFrame(g, 'rear', BODY_Z0);
    const stampE = wallFrame(g, 'right', BODY_X1);
    for (const px of [sc(24), sc(41), sc(59), sc(76)]) {
        steppedPier(stampS, { center: px, base: 0, spring: sc(15), half: 3, stone: reliefStone, trim: reliefCap });
        steppedPier(stampN, { center: px, base: 0, spring: sc(15), half: 3, stone: reliefStone, trim: reliefCap });
        paintBox(g, px - 1, sc(15), BODY_Z1 + 1, px + 1, PLATE_Y, BODY_Z1 + 2, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, px - 1, sc(15), BODY_Z0 - 2, px + 1, PLATE_Y, BODY_Z0 - 1, 'timber', PAL.larchCharred, 'timber');
        for (const ry of [sc(26), sc(36), sc(50)]) {
            paintBox(g, px - 1, ry, BODY_Z1 + 1, px + 1, ry + 2, BODY_Z1 + 3, 'metal', PAL.ironDark, 'metal');
            paintBox(g, px - 1, ry, BODY_Z0 - 3, px + 1, ry + 2, BODY_Z0 - 1, 'metal', PAL.ironDark, 'metal');
        }
    }

    // Saddle-notched protruding log butts at all 4 main corners
    for (let y = FLOOR1_Y + 2; y <= PLATE_Y - 3; y += 5) {
        for (const cz of [BODY_Z0, BODY_Z1 - 3]) {
            paintBox(g, BODY_X0 - 3, y, cz, BODY_X0 - 1, y + 2, cz + 3, 'timber', PAL.larchDark, 'timber');
            paintBox(g, BODY_X0 - 4, y, cz, BODY_X0 - 4, y + 2, cz + 3, 'endgrain', PAL.endgrain, 'endgrain');
            paintBox(g, BODY_X1 + 1, y, cz, BODY_X1 + 3, y + 2, cz + 3, 'timber', PAL.larchDark, 'timber');
            paintBox(g, BODY_X1 + 4, y, cz, BODY_X1 + 4, y + 2, cz + 3, 'endgrain', PAL.endgrain, 'endgrain');
        }
        for (const cx of [BODY_X0, BODY_X1 - 3]) {
            paintBox(g, cx, y, BODY_Z0 - 3, cx + 3, y + 2, BODY_Z0 - 1, 'timber', PAL.larchDark, 'timber');
            paintBox(g, cx, y, BODY_Z0 - 4, cx + 3, y + 2, BODY_Z0 - 4, 'endgrain', PAL.endgrain, 'endgrain');
            paintBox(g, cx, y, BODY_Z1 + 1, cx + 3, y + 2, BODY_Z1 + 3, 'timber', PAL.larchDark, 'timber');
            paintBox(g, cx, y, BODY_Z1 + 4, cx + 3, y + 2, BODY_Z1 + 4, 'endgrain', PAL.endgrain, 'endgrain');
        }
    }

    // Belt timber beam at floor-2 division wrapped around all 4 facades with brass rivets
    const BELT_Y = sc(35);
    paintBox(g, BODY_X0 - 2, BELT_Y, BODY_Z1 + 1, BODY_X1 + 2, BELT_Y + 2, BODY_Z1 + 3, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, BODY_X0 - 2, BELT_Y, BODY_Z0 - 3, BODY_X1 + 2, BELT_Y + 2, BODY_Z0 - 1, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, BODY_X0 - 2, BELT_Y, BODY_Z0 - 1, BODY_X0 - 1, BELT_Y + 2, BODY_Z1 + 1, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, BODY_X1 + 1, BELT_Y, BODY_Z0 - 1, BODY_X1 + 2, BELT_Y + 2, BODY_Z1 + 1, 'timber', PAL.larchCharred, 'timber');
    for (let x = BODY_X0 + 3; x <= BODY_X1 - 3; x += 9) {
        g.set(x, BELT_Y + 1, BODY_Z1 + 3, evalPaint('metal', PAL.brassRivet, x, BELT_Y + 1, BODY_Z1 + 3), 'metal');
        g.set(x, BELT_Y + 1, BODY_Z0 - 3, evalPaint('metal', PAL.brassRivet, x, BELT_Y + 1, BODY_Z0 - 3), 'metal');
    }

    // 3. Upper Curing Loft Floor Slab (y = FLOOR2_Y - 2 .. FLOOR2_Y - 1, walking top = FLOOR2_Y)
    paintBox(g, IN_X0, FLOOR2_Y - 2, IN_Z0, IN_X1, FLOOR2_Y - 1, IN_Z1, 'timber', (_x, _y, z) =>
        (z % 9 === 0) ? PAL.larchCharred : PAL.redPine,
        'timber',
    );

    // 4. Continuous Loft Staircase (NW interior x = sc(22)..sc(33), z = 102 -> 46, 19 steps x rise=2, run=3)
    const ST_X0 = sc(22);
    const ST_X1 = sc(33);
    clearBox(g, ST_X0, FLOOR2_Y - 2, sc(29), ST_X1, PLATE_Y - 3, sc(66));
    for (let s = 0; s < 19; s++) {
        const stepTopY = Math.min(FLOOR2_Y - 1, FLOOR1_Y + 1 + s * 2); // 7, 9, ..., 43, 44
        const z1 = sc(64) - s * 3;
        const z0 = z1 - 2;
        paintBox(g, ST_X0, FLOOR1_Y, z0, ST_X1, stepTopY, z1, 'timber', (_x, y) =>
            (y === stepTopY) ? PAL.redPine : PAL.larchDark,
            'timber',
        );
        clearBox(g, ST_X0, stepTopY + 1, z0, ST_X1, Math.min(PLATE_Y - 3, stepTopY + 38), z1);
    }
    // Loft stairwell safety guardrail along east edge of stairwell
    const GR_X = sc(34);
    paintBox(g, GR_X, FLOOR2_Y, sc(29), GR_X + 1, FLOOR2_Y + 13, sc(30), 'timber', PAL.larchCharred, 'timber');
    paintBox(g, GR_X, FLOOR2_Y, sc(47), GR_X + 1, FLOOR2_Y + 13, sc(48), 'timber', PAL.larchCharred, 'timber');
    paintBox(g, GR_X, FLOOR2_Y, sc(64), GR_X + 1, FLOOR2_Y + 13, sc(65), 'timber', PAL.larchCharred, 'timber');
    paintBox(g, GR_X, FLOOR2_Y + 11, sc(29), GR_X + 1, FLOOR2_Y + 13, sc(65), 'timber', PAL.redPine, 'timber');

    // 5. Unobstructed South Cargo Portal & East Shed Door with 6.25cm Arch Rings
    archRing(stampS, {
        center: MID_X,
        spring: FLOOR1_Y + sc(16),
        radius: sc(9),
        thickness: 4,
        depth: 3,
        stone: reliefTimber,
        joint: reliefJoint,
        key: reliefIron,
    });
    clearBox(g, sc(42), FLOOR1_Y, sc(70), sc(58), sc(25), BODY_Z1 + 4);
    // Heavy iron-bound portal frame & projecting timber porch lintel
    paintBox(g, sc(40), FLOOR1_Y, BODY_Z1 + 1, sc(41), sc(29), BODY_Z1 + 4, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, sc(59), FLOOR1_Y, BODY_Z1 + 1, sc(60), sc(29), BODY_Z1 + 4, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, sc(39), sc(29), BODY_Z1 + 1, sc(61), sc(31), BODY_Z1 + 5, 'timber', PAL.larchDark, 'timber');
    paintBox(g, sc(40), sc(30), BODY_Z1 + 5, sc(60), sc(30), BODY_Z1 + 5, 'metal', PAL.ironMid, 'metal');
    paintBox(g, sc(49), sc(29), BODY_Z1 + 5, sc(51), sc(31), BODY_Z1 + 5, 'metal', PAL.brassRivet, 'metal');

    // East lean-to access doorway with timber arch
    archRing(stampE, {
        center: sc(50),
        spring: FLOOR1_Y + sc(16),
        radius: sc(7),
        thickness: 3,
        depth: 2,
        stone: reliefTimber,
        joint: reliefJoint,
        key: reliefIron,
    });
    clearBox(g, IN_X1, FLOOR1_Y, sc(44), BODY_X1 + 3, sc(26), sc(56));
    paintBox(g, BODY_X1, sc(27), sc(43), BODY_X1 + 2, sc(28), sc(57), 'timber', PAL.larchCharred, 'timber');

    // South upper loft cargo loading bay with arched lintel
    archRing(stampS, {
        center: MID_X,
        spring: sc(49),
        radius: sc(7),
        thickness: 3,
        depth: 2,
        stone: reliefTimber,
        joint: reliefJoint,
        key: reliefIron,
    });
    clearBox(g, sc(44), sc(40), sc(70), sc(56), sc(54), BODY_Z1 + 3);
    paintBox(g, sc(42), sc(39), BODY_Z1 + 1, sc(58), sc(39), BODY_Z1 + 3, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, sc(42), sc(55), BODY_Z1 + 1, sc(58), sc(56), BODY_Z1 + 3, 'timber', PAL.larchCharred, 'timber');

    // 6. Iron-Grated Frost Windows on ALL 4 Facades (matching 8 glassPanes, zero glass_in_passage)
    for (const cx of [sc(30), sc(69)]) {
        clearBox(g, cx - 6, sc(14), sc(70), cx + 6, sc(24), BODY_Z1 + 3);
        paintBox(g, cx - 8, sc(13), sc(70), cx + 8, sc(13) + 1, BODY_Z1 + 4, 'ashlar', PAL.graniteCap, 'ashlar');
        paintBox(g, cx - 8, sc(25), BODY_Z1, cx + 8, sc(25) + 1, BODY_Z1 + 4, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, cx - 8, sc(14), BODY_Z1 + 1, cx - 7, sc(24), BODY_Z1 + 2, 'timber', PAL.larchDark, 'timber');
        paintBox(g, cx + 7, sc(14), BODY_Z1 + 1, cx + 8, sc(24), BODY_Z1 + 2, 'timber', PAL.larchDark, 'timber');
        paintBox(g, cx, sc(14), BODY_Z1 + 1, cx, sc(24), BODY_Z1 + 1, 'metal', PAL.ironDark, 'metal');
        paintBox(g, cx - 2, sc(14), sc(71), cx + 2, sc(17), sc(72), 'tile', PAL.lampAmber, 'emissive_glow');
    }
    for (const cx of [sc(34), sc(65)]) {
        clearBox(g, cx - 6, sc(14), BODY_Z0 - 3, cx + 6, sc(24), sc(22));
        paintBox(g, cx - 8, sc(13), BODY_Z0 - 4, cx + 8, sc(13) + 1, sc(22), 'ashlar', PAL.graniteCap, 'ashlar');
        paintBox(g, cx - 8, sc(25), BODY_Z0 - 4, cx + 8, sc(25) + 1, BODY_Z0, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, cx, sc(14), BODY_Z0 - 1, cx, sc(24), BODY_Z0 - 1, 'metal', PAL.ironDark, 'metal');
        paintBox(g, cx - 2, sc(14), sc(20), cx + 2, sc(17), sc(21), 'tile', PAL.lampAmber, 'emissive_glow');

        clearBox(g, cx - 6, sc(44), BODY_Z0 - 3, cx + 6, sc(52), sc(22));
        paintBox(g, cx - 8, sc(43), BODY_Z0 - 4, cx + 8, sc(43) + 1, sc(22), 'timber', PAL.larchCharred, 'timber');
        paintBox(g, cx - 8, sc(53), BODY_Z0 - 4, cx + 8, sc(53) + 1, BODY_Z0, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, cx, sc(44), BODY_Z0 - 1, cx, sc(52), BODY_Z0 - 1, 'metal', PAL.ironDark, 'metal');
        paintBox(g, cx - 2, sc(44), sc(20), cx + 2, sc(46), sc(21), 'tile', PAL.hearthGold, 'emissive_glow');
    }
    // East loft window
    clearBox(g, IN_X1, sc(44), sc(42), BODY_X1 + 3, sc(52), sc(50));
    paintBox(g, IN_X1, sc(43), sc(41), BODY_X1 + 4, sc(43) + 1, sc(51), 'timber', PAL.larchCharred, 'timber');
    paintBox(g, BODY_X1, sc(53), sc(41), BODY_X1 + 4, sc(53) + 1, sc(51), 'timber', PAL.larchCharred, 'timber');
    paintBox(g, BODY_X1 + 1, sc(44), sc(46), BODY_X1 + 1, sc(52), sc(46), 'metal', PAL.ironDark, 'metal');
    paintBox(g, sc(81), sc(44), sc(44), sc(82), sc(47), sc(48), 'tile', PAL.lampAmber, 'emissive_glow');
    // West loft window
    clearBox(g, BODY_X0 - 3, sc(44), sc(56), IN_X0, sc(52), sc(64));
    paintBox(g, BODY_X0 - 4, sc(43), sc(55), IN_X0, sc(43) + 1, sc(65), 'timber', PAL.larchCharred, 'timber');
    paintBox(g, BODY_X0 - 4, sc(53), sc(55), BODY_X0, sc(53) + 1, sc(65), 'timber', PAL.larchCharred, 'timber');
    paintBox(g, BODY_X0 - 1, sc(44), sc(60), BODY_X0 - 1, sc(52), sc(60), 'metal', PAL.ironDark, 'metal');
    paintBox(g, sc(18), sc(44), sc(58), sc(19), sc(47), sc(62), 'tile', PAL.lampAmber, 'emissive_glow');

    // 7. Steep Snow-Shedding Heavy Iron-Slate Gable Roof (y = PLATE_Y..RIDGE_Y)
    const roofZ0 = sc(14);
    const roofZ1 = sc(78);
    const roofSteps = RIDGE_Y - PLATE_Y; // 42
    for (let step = 0; step <= roofSteps; step++) {
        const y = PLATE_Y + step;
        const inset = Math.round(step * 1.45);
        const rx0 = sc(12) + inset;
        const rx1 = sc(88) - inset;
        if (rx0 > rx1) break;
        if (rx0 + 6 <= rx1 - 6) {
            paintBox(g, rx0 + 6, y, BODY_Z0, rx1 - 6, y, BODY_Z0 + 5, 'timber', (x, py, z) => larchLogTone(x, py, z), 'timber');
            paintBox(g, rx0 + 6, y, BODY_Z1 - 5, rx1 - 6, y, BODY_Z1, 'timber', (x, py, z) => larchLogTone(x, py, z), 'timber');
        }
        const thick = 4;
        paintBox(g, rx0, y, roofZ0, Math.min(rx0 + thick, rx1), y, roofZ1, 'tile', (_x, py, z) => {
            if (z <= roofZ0 + 1 || z >= roofZ1 - 1) return PAL.ironDark;
            return ((Math.floor(py / 2) + Math.floor(z / 6)) & 1) === 0 ? PAL.slateDark : PAL.slateMid;
        }, 'tile');
        paintBox(g, Math.max(rx1 - thick, rx0), y, roofZ0, rx1, y, roofZ1, 'tile', (_x, py, z) => {
            if (z <= roofZ0 + 1 || z >= roofZ1 - 1) return PAL.ironDark;
            return ((Math.floor(py / 2) + Math.floor(z / 6)) & 1) === 0 ? PAL.slateDark : PAL.slateMid;
        }, 'tile');
        if (step === 10 || step === 22) {
            paintBox(g, rx0, y + 1, roofZ0 + 6, rx0, y + 2, roofZ1 - 6, 'metal', PAL.ironMid, 'metal');
            paintBox(g, rx1, y + 1, roofZ0 + 6, rx1, y + 2, roofZ1 - 6, 'metal', PAL.ironMid, 'metal');
        }
    }
    // Exposed timber rafter tails under West & East main eaves
    for (let rz = roofZ0 + 4; rz <= roofZ1 - 4; rz += 10) {
        paintBox(g, sc(12), PLATE_Y - 2, rz, sc(16), PLATE_Y - 1, rz + 1, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, sc(84), PLATE_Y - 2, rz, sc(88), PLATE_Y - 1, rz + 1, 'timber', PAL.larchCharred, 'timber');
    }
    // Riveted black-iron ridge beam & central weathervane pedestal
    paintBox(g, MID_X - 2, RIDGE_Y, roofZ0 - 1, MID_X + 2, RIDGE_Y + 2, roofZ1 + 1, 'metal', PAL.ironDark, 'metal');
    paintBox(g, MID_X - 2, RIDGE_Y + 3, sc(45), MID_X + 2, RIDGE_Y + 3, sc(47), 'metal', PAL.brassRivet, 'metal');
    // South gable hoist beam anchor pocket
    paintBox(g, MID_X - 3, sc(66), BODY_Z1, MID_X + 3, sc(70), BODY_Z1 + 3, 'metal', PAL.ironMid, 'metal');

    // 8. East Sheltered Lean-To Shed
    for (const pz of [sc(22), sc(46), sc(70)]) {
        paintBox(g, sc(104), FLOOR1_Y, pz, sc(105) + 1, sc(31), pz + 2, 'timber', PAL.larchCharred, 'timber');
        paintBox(g, sc(103), FLOOR1_Y, pz - 1, sc(106), sc(6) + 2, pz + 3, 'ashlar', PAL.graniteDark, 'ashlar');
        paintBox(g, sc(101), sc(28), pz, sc(103), sc(30), pz + 2, 'timber', PAL.larchDark, 'timber');
    }
    paintBox(g, sc(103), sc(30), sc(20), sc(106), sc(32), sc(72), 'timber', PAL.larchDark, 'timber');
    const leanDxMax = sc(22);
    for (let dx = 0; dx <= leanDxMax; dx++) {
        const y = sc(43) - Math.floor(dx * 0.5);
        paintBox(g, sc(85) + dx, y, sc(20), sc(85) + dx, y + 2, sc(72), 'tile', (_x, _py, z) =>
            (z <= sc(20) + 1 || z >= sc(72) - 1 || dx === leanDxMax) ? PAL.ironDark : (((Math.floor(dx / 2) + Math.floor(z / 6)) & 1) === 0 ? PAL.slateDark : PAL.slateEdge),
            'tile',
        );
    }

    // 8a. Pure Hard-Voxel Exterior Pelt-Drying Racks under East Lean-To
    paintBox(g, sc(96), FLOOR1_Y, sc(25), sc(97), sc(23), sc(26), 'timber', PAL.larchDark, 'timber');
    paintBox(g, sc(96), FLOOR1_Y, sc(38), sc(97), sc(23), sc(39), 'timber', PAL.larchDark, 'timber');
    paintBox(g, sc(96), sc(21), sc(25), sc(97), sc(22), sc(39), 'timber', PAL.redPine, 'timber');
    paintBox(g, sc(95), sc(11), sc(28), sc(98), sc(20), sc(32), 'fur', (_x, y) => (y >= sc(17) ? PAL.peltWolfLight : PAL.peltWolfMid), 'fur');
    paintBox(g, sc(95), sc(10), sc(33), sc(98), sc(20), sc(37), 'fur', (_x, y) => (y <= sc(13) ? PAL.peltBearDark : PAL.peltBearMid), 'fur');

    // 8b. Dry-Masonry Stone Pelt-Tanning Trough (zero liquid)
    paintBox(g, sc(92), FLOOR1_Y, sc(54), sc(103), sc(5) + 1, sc(68), 'ashlar', PAL.graniteDark, 'ashlar');
    paintBox(g, sc(92), sc(6), sc(54), sc(93) + 1, sc(10), sc(68), 'ashlar', (x, y, z) => (y === sc(10) ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, sc(102), sc(6), sc(54), sc(103), sc(10), sc(68), 'ashlar', (x, y, z) => (y === sc(10) ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, sc(92), sc(6), sc(54), sc(103), sc(10), sc(55) + 1, 'ashlar', (x, y, z) => (y === sc(10) ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, sc(92), sc(6), sc(67), sc(103), sc(10), sc(68), 'ashlar', (x, y, z) => (y === sc(10) ? PAL.graniteCap : graniteTone(x, y, z)), 'ashlar');
    paintBox(g, sc(94), sc(6), sc(56), sc(101), sc(6) + 1, sc(66), 'ashlar', PAL.saltStone, 'ashlar');

    // 8c. Stacked Split Firewood Cordwood Pile against East Wall
    paintBox(g, sc(86), FLOOR1_Y, sc(24), sc(90), sc(13), sc(40), 'timber', (x, y, z) => {
        if (x >= sc(90) - 1 && ((Math.floor(y / 2) + Math.floor(z / 2)) & 1) === 0) return PAL.endgrain;
        return (Math.floor(y / 2) & 1) === 0 ? PAL.larchMid : PAL.larchDark;
    }, 'timber');

    // 9. West Pelt-Smoking Drying Hearth & Continuous Hollow Iron Chimney Stack with Corbelled Cap
    paintBox(g, ENV_X0, 0, sc(36), BODY_X0, sc(26), sc(54), 'ashlar', (x, y, z) => {
        if (y === sc(26)) return PAL.graniteCap;
        return graniteTone(x, y, z);
    }, 'ashlar');
    paintBox(g, sc(9), sc(27), sc(39), sc(15), sc(86), sc(51), 'ashlar', (x, y, z) => graniteTone(x, y, z), 'ashlar');
    clearBox(g, sc(11), sc(10), sc(43), sc(13), sc(87), sc(47));
    for (const cy of [sc(42), sc(62), sc(78)]) {
        paintBox(g, ENV_X0, cy, sc(38), BODY_X0, cy + 2, sc(52), 'metal', PAL.ironDark, 'metal');
    }
    paintBox(g, sc(9), sc(87), sc(41), sc(15), sc(89), sc(49), 'tile', PAL.emberOrange, 'emissive_glow');
    paintBox(g, ENV_X0, sc(90), sc(38), BODY_X0, sc(91), sc(52), 'metal', PAL.ironDark, 'metal');
    paintBox(g, sc(10), sc(92), sc(41), sc(14), sc(92) + 1, sc(49), 'metal', PAL.ironMid, 'metal');
    paintBox(g, ENV_X0, sc(7), sc(42), sc(10), sc(11), sc(48), 'tile', PAL.emberOrange, 'emissive_glow');
    paintBox(g, sc(17), sc(5), sc(41), sc(21), sc(13), sc(49), 'ashlar', PAL.graniteDark, 'ashlar');
    paintBox(g, sc(19), sc(6), sc(43), sc(21), sc(10), sc(47), 'tile', PAL.emberOrange, 'emissive_glow');

    // 10. Interior Quartermaster Furnishings
    paintBox(g, sc(62), FLOOR1_Y, sc(54), sc(76), sc(11), sc(60), 'timber', PAL.larchDark, 'timber');
    paintBox(g, sc(61), sc(12), sc(53), sc(77), sc(12) + 1, sc(61), 'timber', PAL.redPine, 'timber');
    paintBox(g, sc(66), sc(13), sc(56), sc(70), sc(15), sc(58), 'metal', PAL.ironMid, 'metal');
    paintBox(g, sc(64), FLOOR1_Y, sc(24), sc(77), sc(12), sc(32), 'timber', PAL.cratePine, 'timber');
    paintBox(g, sc(64), sc(13), sc(25), sc(74), sc(19), sc(31), 'fur', PAL.peltBearMid, 'fur');
    paintBox(g, sc(66), FLOOR1_Y, sc(34), sc(78), sc(11), sc(42), 'timber', PAL.cratePine, 'timber');
    paintBox(g, sc(66), FLOOR1_Y, sc(34), sc(78), FLOOR1_Y + 2, sc(42), 'metal', PAL.ironDark, 'metal');
    paintBox(g, sc(56), FLOOR2_Y, sc(26), sc(76), sc(36), sc(36), 'fur', (x) => (x < sc(66) ? PAL.peltWolfMid : PAL.peltBearMid), 'fur');
    paintBox(g, sc(19), sc(57), sc(24), sc(81), sc(58), sc(25) + 1, 'timber', PAL.larchCharred, 'timber');
    paintBox(g, sc(19), sc(57), sc(46), sc(81), sc(58), sc(47) + 1, 'timber', PAL.larchCharred, 'timber');

    // 11. Eight Exterior Forged-Iron Wall & Post Lanterns + East Curing Brazier
    for (const lx of [sc(36), sc(62)]) {
        paintBox(g, lx, sc(22), BODY_Z1, lx + 3, sc(23), BODY_Z1 + 4, 'metal', PAL.ironDark, 'metal');
        paintBox(g, lx, sc(24), BODY_Z1 + 1, lx + 3, sc(26), BODY_Z1 + 4, 'tile', PAL.lampAmber, 'emissive_glow');
        paintBox(g, lx, sc(27), BODY_Z1 + 1, lx + 3, sc(27) + 1, BODY_Z1 + 4, 'metal', PAL.ironMid, 'metal');
    }
    for (const lx of [sc(44), sc(54)]) {
        paintBox(g, lx, sc(24), BODY_Z0 - 4, lx + 3, sc(25), BODY_Z0, 'metal', PAL.ironDark, 'metal');
        paintBox(g, lx, sc(26), BODY_Z0 - 4, lx + 3, sc(28), BODY_Z0 - 1, 'tile', PAL.lampAmber, 'emissive_glow');
        paintBox(g, lx, sc(29), BODY_Z0 - 4, lx + 3, sc(29) + 1, BODY_Z0 - 1, 'metal', PAL.ironMid, 'metal');
    }
    for (const lz of [sc(28), sc(62)]) {
        paintBox(g, sc(104), sc(24), lz, sc(107), sc(25), lz + 3, 'metal', PAL.ironDark, 'metal');
        paintBox(g, sc(105), sc(26), lz, sc(107), sc(28), lz + 3, 'tile', PAL.lampAmber, 'emissive_glow');
        paintBox(g, sc(105), sc(29), lz, sc(107), sc(29) + 1, lz + 3, 'metal', PAL.brassRivet, 'metal');
    }
    paintBox(g, sc(100), FLOOR1_Y, sc(44), sc(102) + 1, sc(8), sc(46) + 1, 'metal', PAL.ironDark, 'metal');
    paintBox(g, sc(100), sc(9), sc(44), sc(102) + 1, sc(11), sc(46) + 1, 'tile', PAL.emberOrange, 'emissive_glow');
    for (const lz of [sc(26), sc(62)]) {
        paintBox(g, sc(13), sc(24), lz, BODY_X0, sc(25), lz + 3, 'metal', PAL.ironDark, 'metal');
        paintBox(g, sc(13), sc(26), lz, BODY_X0 - 1, sc(28), lz + 3, 'tile', PAL.lampAmber, 'emissive_glow');
        paintBox(g, sc(13), sc(29), lz, BODY_X0 - 1, sc(29) + 1, lz + 3, 'metal', PAL.ironMid, 'metal');
    }

    return g;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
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

    attachKineticChild(handle, HOIST_NODE, hoistGrid, [wx(MID_X), wy(sc(55)), wz(sc(78))], [wx(MID_X), wy(sc(68)), wz(sc(76))], lodLevel);
    attachKineticChild(handle, SHUTTER_NODE, shutterGrid, [wx(MID_X - sc(1)), wy(sc(40)), wz(sc(75))], [wx(MID_X - sc(7)), wy(sc(40)), wz(sc(75))], lodLevel);
    attachKineticChild(handle, VANE_NODE, vaneGrid, [wx(MID_X), wy(sc(87)), wz(sc(46))], [wx(MID_X), wy(sc(87)), wz(sc(46))], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0.375,2.8125]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0.375,0],"yaw":0,"sizeM":[10,9,7],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4,"hz":2.8,"floorY":0,"ceiling":7.65}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"east_pelt_tanning_stone_trough","closedShell":true,"initialMass":0,"capacityL":180,"spillRimY":0.5625,"allowedKinds":["water"],"ports":[{"id":"tanning_trough_open_top","kind":"open_top","localPos":{"x":4.5,"y":0.5625,"z":1.625},"normal":{"x":0,"y":1,"z":0},"radiusM":0.5}]}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  _dedupKineticMeshNames(handle?.object3D);
  return handle;
}

function _dedupKineticMeshNames(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node.buffers) && node.name) {
    for (let i = 0; i < node.buffers.length; i++) {
      const b = node.buffers[i];
      if (b && (!b.name || b.name === node.name)) b.name = `${node.name}_mesh_${i}`;
    }
  }
  if (Array.isArray(node.children)) {
    for (const c of node.children) _dedupKineticMeshNames(c);
  }
}
