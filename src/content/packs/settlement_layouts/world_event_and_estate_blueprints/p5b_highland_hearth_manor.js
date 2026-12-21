/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p5b_highland_hearth_manor.js
 * Phase 5 (Wave P5B02 -> Variant B 0.0625m fine-carved) Pure-Hard-Voxel Building Upgrade:
 * `c9_blp_highland_hearth_manor` (高原石暖炉庄 / Highland Hearth Manor).
 * Pack: `pack_c9_world_event_and_estate_blueprints`.
 *
 * Pure deterministic hard-voxel manor (100% solid architectural masonry and timber at 6.25cm scale):
 * - Grounded highland granite plinth & quoin walls (y = 0, groundOffsetY = 0)
 * - Two walkable stories linked by a continuous even-stepped timber staircase
 * - Monumental twin-flue masonry fireplace & chimney breast rising through both stories to twin vented crowns
 * - South snow-shedding firewood loggia porch with stacked cordwood bays & bronze wind-lanterns
 * - Steep dark-slate gable roof with frost-dusted eaves, front/rear dormers, and 4-facade relief
 *   crafted via `wallFrame`, `steppedPier`, and `archRing`
 * - 4 pivot-centered kinetic hard-voxel assemblies (twin manor doors, bronze weathervane, porch storm-bell)
 */

// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_highland_hearth_manor';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_blp_highland_hearth_manor',
    name: '高原石暖炉庄',
    nameEn: 'Highland Hearth Manor',
    lore: '厚重花岗岩隅石墙抵御高地寒风，双烟道砖石大壁炉贯通上下两层，门廊侧设防雪柴垛棚与铜风灯。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'highland_hearth_manor',
    polityId: 'marches_ironthorn',
    tags: Object.freeze(['manor', 'highland', 'granite_hearth', 'winterproof']),
});

const VS = 0.0625; // 1/16m (16 voxels/m)
const S = 1.6; // 0.10 / 0.0625 exact metric scale factor
const sc = (n) => Math.round(n * S);

const GRID_W = 212; // 13.25m
const GRID_H = 176; // 11.00m
const GRID_D = 180; // 11.25m

// Exact occupied plinth footprint: X = 6..203 (12.375m), Z = 6..171 (10.375m)
const ENV_X0 = sc(4); // 6
const ENV_X1 = sc(127); // 203
const ENV_Z0 = sc(4); // 6
const ENV_Z1 = sc(107); // 171
const BODY_X0 = sc(14); // 22
const BODY_X1 = sc(117); // 187
const BODY_Z0 = sc(16); // 26
const BODY_Z1 = sc(88); // 141
const GRADE = 0;
const FLOOR1 = sc(4); // 6 -> 0.375m
const FLOOR2 = sc(34); // 54 -> 3.375m
const PLATE = sc(64); // 102 -> 6.375m

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 105.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 89.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DOOR_LEFT_NODE = 'manor_door_left';
const DOOR_RIGHT_NODE = 'manor_door_right';
const WEATHERVANE_NODE = 'hearth_wind_vane';
const STORMBELL_NODE = 'hearth_porch_bell';

const PALETTE = Object.freeze({
    graniteDeep: 0x323944,
    graniteMid: 0x4b5463,
    graniteLight: 0x6c7585,
    quoinStone: 0x8e96a3,
    plasterWarm: 0xd6cfc2,
    slateDark: 0x263140,
    slateMid: 0x39485c,
    frostSlate: 0x9aa9ba,
    brickHearth: 0x7d3f32,
    brickDark: 0x572b22,
    timberDark: 0x3b271c,
    timberMid: 0x69462f,
    timberWarm: 0x8f623e,
    cordwoodEnd: 0xb88c5a,
    bronzeDark: 0x594228,
    bronzeMid: 0x9e743b,
    bronzeBright: 0xd6a64f,
    ironDark: 0x1e222a,
    amberGlow: 0xffc254,
    hearthEmber: 0xff8438,
    frostRune: 0x70dcff,
});

function coarsePaint(kind, baseHex, step = 2) {
    const fn = paint(kind, baseHex);
    return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Pre-bound evaluated paint() painters (2-voxel coarse quantization on broad planes preserves crisp 6.25cm relief & greedy meshing budget)
const P_GRANITE_DEEP = coarsePaint('ashlar', PALETTE.graniteDeep, 2);
const P_GRANITE_MID = coarsePaint('ashlar', PALETTE.graniteMid, 2);
const P_GRANITE_LIGHT = paint('ashlar', PALETTE.graniteLight);
const P_GRANITE_MOSS = paint('ashlar', 0x4d5d56);
const P_SLATE_WEATHER = paint('tile', 0x4a5b70);
const P_PLASTER_TRIM = paint('plaster', 0xc4baa8);
const P_QUOIN = paint('ashlar', PALETTE.quoinStone);
const P_PLASTER = coarsePaint('plaster', PALETTE.plasterWarm, 2);
const P_SLATE_DARK = coarsePaint('tile', PALETTE.slateDark, 2);
const P_SLATE_MID = coarsePaint('tile', PALETTE.slateMid, 2);
const P_FROST_SLATE = paint('tile', PALETTE.frostSlate);
const P_BRICK = paint('ashlar', PALETTE.brickHearth);
const P_BRICK_DARK = paint('ashlar', PALETTE.brickDark);
const P_TIMBER_DARK = paint('timber', PALETTE.timberDark);
const P_TIMBER_MID = paint('timber', PALETTE.timberMid);
const P_TIMBER_WARM = paint('timber', PALETTE.timberWarm);
const P_CORDWOOD = paint('endgrain', PALETTE.cordwoodEnd);
const P_BRONZE_DARK = paint('metal', PALETTE.bronzeDark);
const P_BRONZE_MID = paint('metal', PALETTE.bronzeMid);
const P_BRONZE_BRIGHT = paint('metal', PALETTE.bronzeBright);
const P_IRON_DARK = paint('metal', PALETTE.ironDark);
const P_AMBER_GLOW = paint('metal', PALETTE.amberGlow);
const P_HEARTH_EMBER = paint('metal', PALETTE.hearthEmber);
const P_FROST_RUNE = paint('metal', PALETTE.frostRune);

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
    shortName: 'highland_hearth_manor',
    category: 'building',
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: Object.freeze([BODY_X0, BODY_X1, BODY_Z0, BODY_Z1]),
    minY: 0,
    groundOffsetY: 0,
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
    floors: Object.freeze([wy(FLOOR1), wy(FLOOR2)]),
    storyHeightsMeters: Object.freeze([
        Number(((FLOOR2 - FLOOR1) * VS).toFixed(4)),
        Number(((PLATE - FLOOR2) * VS).toFixed(4)),
    ]),
    door: Object.freeze({
        x: wx(sc(65.5)),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number(((sc(75) - sc(56) + 1) * VS).toFixed(4)),
        heightMeters: Number(((sc(30) - FLOOR1) * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'snow_firewood_loggia',
            name: '防雪柴垛门廊',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({ minX: wx(sc(16)), maxX: wx(sc(115)), minZ: wz(sc(89)), maxZ: wz(sc(103)) }),
        }),
        Object.freeze({
            id: 'ground_great_hearth_hall',
            name: '首层花岗岩大壁炉厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({ minX: wx(sc(19)), maxX: wx(sc(112)), minZ: wz(sc(21)), maxZ: wz(sc(83)) }),
        }),
        Object.freeze({
            id: 'upper_hearth_solar',
            name: '二层暖炉起居厅与高地卧房',
            story: 2,
            floorY: wy(FLOOR2),
            bounds: Object.freeze({ minX: wx(sc(19)), maxX: wx(sc(112)), minZ: wz(sc(21)), maxZ: wz(sc(83)) }),
        }),
    ]),
    stairwell: Object.freeze({
        id: 'west_timber_staircase',
        fromFloor: 0,
        toFloor: 1,
        bounds: Object.freeze({ minX: wx(sc(21)), maxX: wx(sc(32)), minZ: wz(sc(34)), maxZ: wz(sc(78)) }),
    }),
    furnitureZones: Object.freeze([
        Object.freeze({ floor: 0, x: sc(66), z: sc(46), tag: 'hearth_table', reservedOnly: true }),
        Object.freeze({ floor: 1, x: sc(86), z: sc(54), tag: 'manor_bed', reservedOnly: true }),
    ]),
});

export const furnishingMeta = Object.freeze({
    category: 'highland_hearth_manor',
    storageProfile: Object.freeze({
        kind: 'highland_winter_chest',
        slots: 20,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_manor_door_left', '庄园主门左扇', [wx(sc(61)), wy(FLOOR1), wz(sc(94))], [wx(sc(56)), wy(FLOOR1), wz(BODY_Z1)], [wx(sc(61)), wy(FLOOR1), wz(sc(80))], DOOR_LEFT_NODE),
        makeSocket('sock_manor_door_right', '庄园主门右扇', [wx(sc(70)), wy(FLOOR1), wz(sc(94))], [wx(sc(75)), wy(FLOOR1), wz(BODY_Z1)], [wx(sc(70)), wy(FLOOR1), wz(sc(80))], DOOR_RIGHT_NODE),
        makeSocket('sock_great_hearth_fire', '首层双烟道大壁炉', [wx(sc(65.5)), wy(FLOOR1), wz(sc(32))], [wx(sc(65.5)), wy(sc(10)), wz(sc(24))], [wx(sc(65.5)), wy(FLOOR1), wz(sc(36))]),
        makeSocket('sock_cordwood_fuel', '防雪门廊柴垛添柴口', [wx(sc(34)), wy(FLOOR1), wz(sc(96))], [wx(sc(30)), wy(sc(10)), wz(sc(92))], [wx(sc(38)), wy(FLOOR1), wz(sc(98))]),
        makeSocket('sock_porch_bench', '东门廊暖灯长凳', [wx(sc(96)), wy(FLOOR1), wz(sc(96))], [wx(sc(98)), wy(sc(9)), wz(sc(92))], [wx(sc(94)), wy(FLOOR1), wz(sc(99))]),
        makeSocket('sock_porch_bell', '门廊铜风铃', [wx(sc(88)), wy(FLOOR1), wz(sc(98))], [wx(sc(88)), wy(sc(22)), wz(sc(101))], [wx(sc(88)), wy(FLOOR1), wz(sc(95))], STORMBELL_NODE),
        makeSocket('sock_upper_hearth_fire', '二层暖炉壁炉', [wx(sc(65.5)), wy(FLOOR2), wz(sc(32))], [wx(sc(65.5)), wy(sc(40)), wz(sc(24))], [wx(sc(65.5)), wy(FLOOR2), wz(sc(36))]),
        makeSocket('sock_winter_chest', '二层橡木越冬贮藏箱', [wx(sc(96)), wy(FLOOR2), wz(sc(44))], [wx(sc(104)), wy(sc(40)), wz(sc(44))], [wx(sc(92)), wy(FLOOR2), wz(sc(48))]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DOOR_LEFT_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 1.35,
        speed: 1.8,
        pivot: Object.freeze([wx(sc(54)), wy(FLOOR1), wz(BODY_Z1)]),
    }),
    Object.freeze({
        node: DOOR_RIGHT_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: -1.35,
        speed: 1.8,
        pivot: Object.freeze([wx(sc(77)), wy(FLOOR1), wz(BODY_Z1)]),
    }),
    Object.freeze({
        node: WEATHERVANE_NODE,
        mode: 'wind',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.45,
        speed: 0.9,
        pivot: Object.freeze([wx(sc(65.5)), wy(sc(98)), wz(sc(52))]),
    }),
    Object.freeze({
        node: STORMBELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.24,
        speed: 1.4,
        pivot: Object.freeze([wx(sc(88)), wy(sc(27)), wz(sc(101))]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_manor_left',
            kind: 'door',
            socket: 'sock_manor_door_left',
            node: DOOR_LEFT_NODE,
            at: Object.freeze([wx(sc(54)), wy(sc(16)), wz(BODY_Z1)]),
        }),
        Object.freeze({
            id: 'door_manor_right',
            kind: 'door',
            socket: 'sock_manor_door_right',
            node: DOOR_RIGHT_NODE,
            at: Object.freeze([wx(sc(77)), wy(sc(16)), wz(BODY_Z1)]),
        }),
        Object.freeze({
            id: 'light_great_hearth',
            kind: 'light',
            socket: 'sock_great_hearth_fire',
            at: Object.freeze([wx(sc(65.5)), wy(sc(10)), wz(sc(24))]),
        }),
        Object.freeze({
            id: 'fuel_cordwood_bay',
            kind: 'fuel',
            slots: 4,
            accepts: Object.freeze(['fuel']),
            socket: 'sock_cordwood_fuel',
            at: Object.freeze([wx(sc(30)), wy(sc(10)), wz(sc(92))]),
        }),
        Object.freeze({
            id: 'seat_porch_bench',
            kind: 'seat',
            socket: 'sock_porch_bench',
            at: Object.freeze([wx(sc(98)), wy(sc(9)), wz(sc(92))]),
        }),
        Object.freeze({
            id: 'control_porch_bell',
            kind: 'control',
            socket: 'sock_porch_bell',
            node: STORMBELL_NODE,
            at: Object.freeze([wx(sc(88)), wy(sc(22)), wz(sc(101))]),
        }),
        Object.freeze({
            id: 'light_upper_hearth',
            kind: 'light',
            socket: 'sock_upper_hearth_fire',
            at: Object.freeze([wx(sc(65.5)), wy(sc(40)), wz(sc(24))]),
        }),
        Object.freeze({
            id: 'storage_winter_chest',
            kind: 'storage',
            slots: 20,
            accepts: Object.freeze(['supply', 'fuel', 'relic', 'textile']),
            socket: 'sock_winter_chest',
            at: Object.freeze([wx(sc(104)), wy(sc(40)), wz(sc(44))]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // South (+Z) ground & upper storm windows (strictly outside portal)
    Object.freeze({ position: Object.freeze([wx(sc(34)), wy(sc(18)), wz(sc(86.5))]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(97)), wy(sc(18)), wz(sc(86.5))]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(34)), wy(sc(49)), wz(sc(86.5))]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(65.5)), wy(sc(49)), wz(sc(86.5))]), size: Object.freeze([1.3, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(97)), wy(sc(49)), wz(sc(86.5))]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    // North (-Z) rear windows flanking twin chimney breast
    Object.freeze({ position: Object.freeze([wx(sc(97)), wy(sc(18)), wz(sc(17.5))]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(32)), wy(sc(49)), wz(sc(17.5))]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(97)), wy(sc(49)), wz(sc(17.5))]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd58a, opacity: 0.48 }),
    // West (-X) & East (+X) side facade ground & upper windows
    Object.freeze({ position: Object.freeze([wx(sc(15.5)), wy(sc(18)), wz(sc(52))]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(15.5)), wy(sc(49)), wz(sc(52))]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(115.5)), wy(sc(18)), wz(sc(52))]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(sc(115.5)), wy(sc(49)), wz(sc(52))]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd58a, opacity: 0.48 }),
]);

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function graniteWall(x, y, z) {
    const course = Math.floor(y / 6);
    const bx = Math.floor((x + (course & 1) * 5) / 10);
    const bz = Math.floor((z + (course & 1) * 5) / 10);
    const h = hash3(bx, course, bz);
    if (h < 76) return P_GRANITE_DEEP(x, y, z);
    if (h < 185) return P_GRANITE_MID(x, y, z);
    return P_GRANITE_LIGHT(x, y, z);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'stone') {
    const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
    const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
    const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
    const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
    const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
    const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
    const fn = typeof painterOrHex === 'function' ? painterOrHex : null;
    for (let x = ax; x <= bx; x++) {
        for (let y = ay; y <= by; y++) {
            for (let z = az; z <= bz; z++) {
                g.set(x, y, z, fn ? fn(x, y, z) : painterOrHex, matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
    const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
    const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
    const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
    const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
    const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
    g.clearBox(ax, ay, az, bx, by, bz);
}

function buildDoorLeafGrid(isRight) {
    const sx = sc(9); // 14
    const sy = sc(25); // 40
    const sz = sc(3); // 5
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 0, 0, 0, sx - 1, sy - 1, sz - 1, P_TIMBER_MID, 'wood');
    // Heavy perimeter timber stiles
    paintBox(sub, 0, 0, 0, 2, sy - 1, sz - 1, P_TIMBER_DARK, 'wood');
    paintBox(sub, sx - 3, 0, 0, sx - 1, sy - 1, sz - 1, P_TIMBER_DARK, 'wood');
    paintBox(sub, 0, 0, 0, sx - 1, 3, sz - 1, P_TIMBER_DARK, 'wood');
    paintBox(sub, 0, sy - 4, 0, sx - 1, sy - 1, sz - 1, P_TIMBER_DARK, 'wood');
    // Forged iron strap hinges & brass ring handle
    paintBox(sub, 0, sc(5), 0, sx - 1, sc(6), sz - 1, P_IRON_DARK, 'metal');
    paintBox(sub, 0, sc(18), 0, sx - 1, sc(19), sz - 1, P_IRON_DARK, 'metal');
    const hx = isRight ? 2 : sx - 5;
    paintBox(sub, hx, sc(11), 0, hx + 2, sc(13), sz - 1, P_BRONZE_BRIGHT, 'metal');
    return sub;
}

function buildWeathervaneGrid() {
    const sx = sc(12); // 19
    const sy = sc(10); // 16
    const sz = sc(4); // 6
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 8, 0, 2, 10, sy - 1, 3, P_IRON_DARK, 'metal');
    paintBox(sub, 2, 8, 2, sx - 3, 10, 3, P_BRONZE_BRIGHT, 'metal');
    paintBox(sub, sx - 5, 6, 2, sx - 2, 12, 3, P_BRONZE_MID, 'metal');
    paintBox(sub, 0, 6, 2, 3, 12, 3, P_BRONZE_BRIGHT, 'metal');
    return sub;
}

function buildPorchBellGrid() {
    const sx = sc(6); // 10
    const sy = sc(8); // 13
    const sz = sc(6); // 10
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 4, 8, 4, 5, sy - 1, 5, P_IRON_DARK, 'metal');
    paintBox(sub, 2, 3, 2, 7, 7, 7, P_BRONZE_MID, 'metal');
    paintBox(sub, 1, 1, 1, 8, 3, 8, P_BRONZE_BRIGHT, 'metal');
    paintBox(sub, 4, 0, 4, 5, 2, 5, P_IRON_DARK, 'metal');
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel, rotY = 0) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.56,
        metalness: 0.42,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        buf.materialKey = nodeName;
        buf.name = nodeName;
    }
    const [px, py, pz] = worldPos;
    const euler = new Euler(0, rotY, 0);
    const quat = new Quaternion().setFromEuler(euler);
    const childGroup = {
        isObject3D: true,
        isGroup: true,
        isBone: true,
        type: 'Group',
        name: nodeName,
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([...pivotLocal]),
        rotation: euler,
        quaternion: quat,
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

function addLantern(g, x, y, z, mountAxis, mountDir) {
    // 4x6x4 warm amber bronze wind-lantern with forged iron wall bracket (strictly 6-connected)
    if (mountAxis === 'z') {
        const z0 = mountDir > 0 ? z - 3 : z;
        const z1 = mountDir > 0 ? z + 3 : z + 6;
        paintBox(g, x, y + 6, Math.min(z0, z1), x + 3, y + 7, Math.max(z0, z1), P_IRON_DARK, 'metal');
    } else {
        const x0 = mountDir > 0 ? x - 3 : x;
        const x1 = mountDir > 0 ? x + 3 : x + 6;
        paintBox(g, Math.min(x0, x1), y + 6, z, Math.max(x0, x1), y + 7, z + 3, P_IRON_DARK, 'metal');
    }
    paintBox(g, x, y - 1, z, x + 3, y, z + 3, P_BRONZE_DARK, 'metal');
    paintBox(g, x + 1, y + 1, z + 1, x + 2, y + 4, z + 2, P_AMBER_GLOW, 'emissive_glow');
    for (const dx of [0, 3]) {
        for (const dz of [0, 3]) {
            paintBox(g, x + dx, y + 1, z + dz, x + dx, y + 4, z + dz, P_BRONZE_DARK, 'metal');
        }
    }
    paintBox(g, x, y + 5, z, x + 3, y + 5, z + 3, P_BRONZE_BRIGHT, 'metal');
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. GROUNDED HIGHLAND GRANITE PLINTH & STEPS (y = 0..5, FLOOR1 = 6)
    // =========================================================================
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 3, ENV_Z1, P_GRANITE_DEEP, 'stone');
    paintBox(g, ENV_X0 + 3, 4, ENV_Z0 + 3, ENV_X1 - 3, 5, ENV_Z1 - 3, (x, y, z) => ((x + z) % 7 === 0 ? P_GRANITE_MOSS(x, y, z) : P_GRANITE_MID(x, y, z)), 'stone');
    // Main building & porch terrace raised slab (y = 5)
    paintBox(g, sc(12), 5, sc(14), sc(119), 5, sc(105), P_QUOIN, 'stone');
    // Broad front approach steps (South +Z)
    paintBox(g, sc(48), 0, sc(104), sc(83), 4, sc(106), P_QUOIN, 'stone');
    paintBox(g, sc(48), 0, sc(106), sc(83), 2, ENV_Z1, P_GRANITE_LIGHT, 'stone');
    // Rear service steps (North -Z)
    paintBox(g, sc(22), 0, sc(10), sc(39), 4, sc(15), P_QUOIN, 'stone');

    // =========================================================================
    // 2. TWO-STORY HIGHLAND GRANITE & HALF-TIMBER MANOR SHELL (Y = FLOOR1..PLATE)
    // =========================================================================
    // Ground floor thick highland granite walls (Y = 6..54)
    paintBox(g, BODY_X0, FLOOR1, BODY_Z0, BODY_X1, FLOOR2, BODY_Z1, (x, y, z) => {
        if (y <= FLOOR1 + 2 || y >= FLOOR2 - 2) return P_QUOIN(x, y, z);
        return graniteWall(x, y, z);
    }, 'stone');

    // Upper floor warm highland plaster with heavy dark timber framing & granite corner quoins (Y = 55..102)
    paintBox(g, BODY_X0, FLOOR2 + 1, BODY_Z0, BODY_X1, PLATE, BODY_Z1, (x, y, z) => {
        const nearX = (x <= BODY_X0 + 8 || x >= BODY_X1 - 8);
        const nearZ = (z <= BODY_Z0 + 8 || z >= BODY_Z1 - 8);
        if (nearX && nearZ) {
            return ((Math.floor(y / 6) & 1) === 0) ? P_QUOIN(x, y, z) : P_GRANITE_MID(x, y, z);
        }
        if (y <= FLOOR2 + 3 || y >= PLATE - 3) return P_TIMBER_DARK(x, y, z);
        if (Math.abs(y - sc(48)) <= 1 || ((x - BODY_X0) % 24 < 3) || ((z - BODY_Z0) % 24 < 3)) return P_TIMBER_MID(x, y, z);
        return P_PLASTER(x, y, z);
    }, 'stone');

    // Heavy projecting granite corner quoins & battered buttresses on all 4 corners
    const corners = [
        [BODY_X0 - 3, BODY_X0 + 5, BODY_Z0 - 3, BODY_Z0 + 5],
        [BODY_X1 - 5, BODY_X1 + 3, BODY_Z0 - 3, BODY_Z0 + 5],
        [BODY_X0 - 3, BODY_X0 + 5, BODY_Z1 - 5, BODY_Z1 + 3],
        [BODY_X1 - 5, BODY_X1 + 3, BODY_Z1 - 5, BODY_Z1 + 3],
    ];
    for (const [cx0, cx1, cz0, cz1] of corners) {
        paintBox(g, cx0, FLOOR1, cz0, cx1, FLOOR2, cz1, (x, y, z) =>
            ((Math.floor(y / 8) & 1) === 0) ? P_QUOIN(x, y, z) : P_GRANITE_DEEP(x, y, z),
            'stone',
        );
        paintBox(g, cx0 + 1, FLOOR2 + 1, cz0 + 1, cx1 - 1, PLATE - 2, cz1 - 1, (x, y, z) =>
            ((Math.floor(y / 8) & 1) === 0) ? P_QUOIN(x, y, z) : P_GRANITE_MID(x, y, z),
            'stone',
        );
    }

    // Hollow ground floor interior (X = sc(19)..sc(112), Z = sc(21)..sc(83), Y = FLOOR1..FLOOR2-4)
    const inX0 = sc(19); // 30
    const inX1 = sc(112); // 179
    const inZ0 = sc(21); // 34
    const inZ1 = sc(83); // 133
    clearBox(g, inX0, FLOOR1, inZ0, inX1, FLOOR2 - 4, inZ1);
    // Ground floor warm stone hearth flooring (y = FLOOR1 - 1 = 5)
    paintBox(g, inX0, FLOOR1 - 1, inZ0, inX1, FLOOR1 - 1, inZ1, (x, y, z) =>
        ((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0 ? P_GRANITE_DEEP(x, y, z) : P_GRANITE_MID(x, y, z),
        'stone',
    );

    // Second floor solid timber floor slab (Y = FLOOR2-3..FLOOR2-1) & hollow upper story (Y = FLOOR2..PLATE-1)
    paintBox(g, inX0, FLOOR2 - 3, inZ0, inX1, FLOOR2 - 1, inZ1, P_TIMBER_MID, 'wood');
    clearBox(g, inX0, FLOOR2, inZ0, inX1, PLATE - 1, inZ1);

    // =========================================================================
    // 3. ARCHITECTURAL RELIEF VIA wallFrame + steppedPier + archRing (6.25cm)
    // =========================================================================
    const fFront = wallFrame(g, 'front', BODY_Z1);
    const fRear = wallFrame(g, 'rear', BODY_Z0);
    const fLeft = wallFrame(g, 'left', BODY_X0);
    const fRight = wallFrame(g, 'right', BODY_X1);

    // Belt stringcourses & eave cornices on all 4 faces
    for (const [stamp, u0, u1] of [
        [fFront, BODY_X0, BODY_X1],
        [fRear, BODY_X0, BODY_X1],
        [fLeft, BODY_Z0, BODY_Z1],
        [fRight, BODY_Z0, BODY_Z1],
    ]) {
        stamp(u0, FLOOR1 + 2, 1, u1, FLOOR1 + 4, 2, P_QUOIN);
        stamp(u0, FLOOR2 - 2, 1, u1, FLOOR2 + 1, 3, P_QUOIN);
        stamp(u0, PLATE - 3, 1, u1, PLATE - 1, 3, P_TIMBER_DARK);
    }

    // Stepped granite & timber pilasters flanking Front & Rear facades (`steppedPier`)
    for (const pxRaw of [24, 48, 82, 106]) {
        const px = sc(pxRaw);
        steppedPier(fFront, { center: px, base: FLOOR1, spring: FLOOR2 - 2, half: 3, stone: P_QUOIN, trim: P_GRANITE_DEEP });
        steppedPier(fFront, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: P_TIMBER_DARK, trim: P_QUOIN });
    }
    for (const pxRaw of [20, 44, 86, 110]) {
        const px = sc(pxRaw);
        steppedPier(fRear, { center: px, base: FLOOR1, spring: FLOOR2 - 2, half: 3, stone: P_QUOIN, trim: P_GRANITE_DEEP });
        steppedPier(fRear, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: P_TIMBER_DARK, trim: P_QUOIN });
    }

    // East (+X) & West (-X) side facade stepped buttresses & bay piers (`steppedPier`)
    for (const pzRaw of [26, 40, 64, 78]) {
        const pz = sc(pzRaw);
        steppedPier(fLeft, { center: pz, base: FLOOR1, spring: FLOOR2 - 1, half: 3, stone: P_GRANITE_LIGHT, trim: P_QUOIN });
        steppedPier(fRight, { center: pz, base: FLOOR1, spring: FLOOR2 - 1, half: 3, stone: P_GRANITE_LIGHT, trim: P_QUOIN });
        if (pzRaw === 40 || pzRaw === 64) {
            steppedPier(fLeft, { center: pz, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: P_QUOIN, trim: P_TIMBER_DARK });
            steppedPier(fRight, { center: pz, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: P_QUOIN, trim: P_TIMBER_DARK });
        }
    }

    // =========================================================================
    // 4. CONTINUOUS EVEN-ALIGNED TIMBER STAIRCASE (FLOOR1=6 -> FLOOR2=54)
    // =========================================================================
    // 15 steps (k = 0..14), X = sc(21)..sc(32) = 34..51, Z = sc(78) -> sc(34)
    const stX0 = sc(21); // 34
    const stX1 = sc(32); // 51
    clearBox(g, stX0, FLOOR2 - 3, sc(34), stX1 + 2, FLOOR2, sc(80));
    for (let k = 0; k < 15; k++) {
        const z1 = Math.round(sc(78) - k * (3 * S));
        const z0 = Math.max(sc(34), Math.round(z1 - 3 * S));
        const topY = Math.round(FLOOR1 + 1 + ((k + 1) / 15) * (FLOOR2 - FLOOR1 - 2));
        paintBox(g, stX0, FLOOR1, z0, stX1, topY, z1, (x, y, z) =>
            y >= topY - 1 ? P_TIMBER_WARM(x, y, z) : P_TIMBER_DARK(x, y, z),
            'wood',
        );
    }
    // Upper stairwell safety balustrade along east edge of opening
    const balX = sc(34); // 54
    paintBox(g, balX, FLOOR2, sc(36), balX + 1, FLOOR2 + 12, sc(80), P_TIMBER_DARK, 'wood');
    clearBox(g, balX, FLOOR2 + 2, sc(38), balX + 1, FLOOR2 + 10, sc(78));
    for (let bz = sc(40); bz <= sc(76); bz += 10) {
        paintBox(g, balX, FLOOR2, bz, balX + 1, FLOOR2 + 12, bz + 1, P_TIMBER_DARK, 'wood');
    }

    // =========================================================================
    // 5. MONUMENTAL TWIN-FLUE MASONRY FIREPLACE & CHIMNEY BREAST (NORTH -Z)
    // =========================================================================
    paintBox(g, sc(48), 0, sc(7), sc(83), PLATE, sc(22), (x, y, z) => {
        if (x <= sc(50) || x >= sc(81) || z <= sc(7) + 1) return ((Math.floor(y / 8) & 1) === 0) ? P_QUOIN(x, y, z) : graniteWall(x, y, z);
        if (Math.abs(y - FLOOR2) <= 1 || y >= PLATE - 1) return P_QUOIN(x, y, z);
        return (x >= sc(55) && x <= sc(76)) ? P_BRICK(x, y, z) : graniteWall(x, y, z);
    }, 'stone');

    // Projecting granite relief ribs & horizontal stringcourses on the North rear chimney breast face
    const fChimneyRear = wallFrame(g, 'rear', sc(7));
    for (const cxRaw of [52, 65.5, 79]) {
        steppedPier(fChimneyRear, { center: sc(cxRaw), base: FLOOR1, spring: FLOOR2 - 2, half: 2, stone: P_QUOIN, trim: P_GRANITE_DEEP });
        steppedPier(fChimneyRear, { center: sc(cxRaw), base: FLOOR2 + 2, spring: PLATE - 2, half: 2, stone: P_QUOIN, trim: P_GRANITE_DEEP });
    }
    for (const cy of [FLOOR1 + 14, FLOOR2 - 14, FLOOR2 + 16, PLATE - 16]) {
        fChimneyRear(sc(49), cy, 1, sc(82), cy + 2, 2, P_QUOIN);
    }

    // Ground floor great hearth firebox
    clearBox(g, sc(55), FLOOR1, sc(15), sc(76), sc(18), sc(22));
    paintBox(g, sc(52), FLOOR1, sc(21), sc(79), sc(21), sc(23), P_QUOIN, 'stone');
    clearBox(g, sc(56), FLOOR1, sc(20), sc(75), sc(17), sc(23));
    paintBox(g, sc(53), sc(21), sc(21), sc(78), sc(23), sc(25), P_TIMBER_DARK, 'wood');
    paintBox(g, sc(60), FLOOR1, sc(17), sc(71), FLOOR1 + 2, sc(20), P_IRON_DARK, 'metal');
    paintBox(g, sc(62), FLOOR1 + 3, sc(17), sc(69), sc(9), sc(20), P_HEARTH_EMBER, 'emissive_glow');

    // Second floor solar hearth firebox
    clearBox(g, sc(57), FLOOR2, sc(15), sc(74), sc(46), sc(22));
    paintBox(g, sc(54), FLOOR2, sc(21), sc(77), sc(48), sc(23), P_QUOIN, 'stone');
    clearBox(g, sc(58), FLOOR2, sc(20), sc(73), sc(45), sc(23));
    paintBox(g, sc(55), sc(48), sc(21), sc(76), sc(49) + 1, sc(24), P_TIMBER_DARK, 'wood');
    paintBox(g, sc(62), FLOOR2, sc(17), sc(69), sc(37), sc(20), P_HEARTH_EMBER, 'emissive_glow');

    // Twin chimney stacks rising high above roof (Y = PLATE+1..sc(107)) with hollow vertical flues
    for (const [fx0Raw, fx1Raw] of [[50, 62], [69, 81]]) {
        const fx0 = sc(fx0Raw);
        const fx1 = sc(fx1Raw);
        paintBox(g, fx0, PLATE + 1, sc(8), fx1, sc(102), sc(20), (x, y, z) =>
            (Math.abs(y - (PLATE + 1)) <= 1 || Math.abs(y - sc(84)) <= 1 || Math.abs(y - sc(102)) <= 1) ? P_QUOIN(x, y, z) : P_BRICK(x, y, z),
            'stone',
        );
        paintBox(g, fx0 - 2, sc(102), sc(7), fx1 + 2, sc(103), sc(21), P_QUOIN, 'stone');
        paintBox(g, fx0, sc(104), sc(8), fx1, sc(107), sc(20), P_BRONZE_DARK, 'metal');
        // Continuous hollow flue shaft
        clearBox(g, fx0 + 6, sc(18), sc(12), fx1 - 6, sc(107), sc(16));
        clearBox(g, fx0 + 6, sc(104), sc(8), fx1 - 6, sc(105), sc(20));
        paintBox(g, fx0, sc(106), sc(8), fx1, sc(107), sc(20), P_BRONZE_MID, 'metal');
        // Warm glowing chimney beacon rune band on north rear face
        paintBox(g, fx0 + 6, sc(96), sc(7), fx1 - 6, sc(99), sc(8) + 1, P_AMBER_GLOW, 'emissive_glow');
    }
    // Granite saddle arch tying the twin chimneys together
    paintBox(g, sc(63), PLATE + 1, sc(9), sc(68), sc(74), sc(19), P_GRANITE_MID, 'stone');

    // =========================================================================
    // 6. SOUTH (+Z) SNOW-SHIELDED FIREWOOD LOGGIA PORCH & UNOBSTRUCTED PORTALS
    // =========================================================================
    // Clear unobstructed South main portal (`x = sc(56)..sc(75), y = FLOOR1..sc(30)`)
    const portalX0 = sc(56); // 90
    const portalX1 = sc(75); // 120
    clearBox(g, portalX0, FLOOR1, sc(82), portalX1, sc(30), sc(90));
    paintBox(g, portalX0 - 4, FLOOR1, BODY_Z1 - 2, portalX0 - 1, sc(31), BODY_Z1 + 2, P_QUOIN, 'stone');
    paintBox(g, portalX1 + 1, FLOOR1, BODY_Z1 - 2, portalX1 + 4, sc(31), BODY_Z1 + 2, P_QUOIN, 'stone');
    archRing(fFront, {
        center: sc(65.5),
        spring: sc(24),
        radius: 15,
        thickness: 4,
        depth: 5,
        stone: P_QUOIN,
        joint: P_GRANITE_DEEP,
        key: P_BRONZE_MID,
    });
    paintBox(g, sc(64), sc(31), BODY_Z1 + 1, sc(67), sc(32) + 1, BODY_Z1 + 3, P_FROST_RUNE, 'emissive_rune');

    // Clear unobstructed North rear service door (`x = sc(24)..sc(37), y = FLOOR1..sc(26)`)
    clearBox(g, sc(24), FLOOR1, sc(14), sc(37), sc(26), sc(22));
    paintBox(g, sc(22), FLOOR1, BODY_Z0 - 2, sc(23), sc(27), BODY_Z0 + 1, P_QUOIN, 'stone');
    paintBox(g, sc(38), FLOOR1, BODY_Z0 - 2, sc(39), sc(27), BODY_Z0 + 1, P_QUOIN, 'stone');
    archRing(fRear, {
        center: sc(30.5),
        spring: sc(20),
        radius: 10,
        thickness: 3,
        depth: 5,
        stone: P_QUOIN,
        joint: P_GRANITE_DEEP,
        key: P_TIMBER_DARK,
    });

    // Heavy granite-and-timber loggia porch columns
    for (const pxRaw of [15, 45, 83, 113]) {
        const px = sc(pxRaw);
        paintBox(g, px, FLOOR1, sc(100), px + 5, sc(12), sc(103) + 1, P_QUOIN, 'stone');
        paintBox(g, px + 1, sc(13), sc(101), px + 4, sc(29), sc(102) + 1, P_TIMBER_DARK, 'wood');
        paintBox(g, px - 2, sc(26), sc(101), px + 7, sc(28), sc(102) + 1, P_TIMBER_MID, 'wood');
    }
    // Porch tie-beam across front & sides
    paintBox(g, BODY_X0, sc(28), sc(100), BODY_X1, sc(30), sc(103) + 1, P_TIMBER_DARK, 'wood');
    paintBox(g, BODY_X0, sc(28), BODY_Z1, BODY_X0 + 5, sc(30), sc(103) + 1, P_TIMBER_DARK, 'wood');
    paintBox(g, BODY_X1 - 5, sc(28), BODY_Z1, BODY_X1, sc(30), sc(103) + 1, P_TIMBER_DARK, 'wood');

    // Sloped snow-shedding slate porch roof
    for (let s = 0; s <= 13; s++) {
        const z0 = BODY_Z1 + 1 + s * 2;
        const z1 = Math.min(sc(105) + 1, z0 + 2);
        const y = sc(39) - s;
        paintBox(g, sc(13), y, z0, sc(118), y + 1, z1, s >= 11 ? P_FROST_SLATE : (s % 2 === 0 ? P_SLATE_DARK : P_SLATE_MID), 'stone');
    }

    // West porch wing: Snow-shielded firewood bays with stacked cut cordwood logs
    paintBox(g, sc(19), FLOOR1, sc(89), sc(21), sc(24), sc(96), P_TIMBER_DARK, 'wood');
    paintBox(g, sc(41), FLOOR1, sc(89), sc(43), sc(24), sc(96), P_TIMBER_DARK, 'wood');
    paintBox(g, sc(19), sc(23), sc(89), sc(43), sc(24), sc(96), P_TIMBER_MID, 'wood');
    for (let ly = FLOOR1; ly <= sc(18); ly += 3) {
        for (let lx = sc(22); lx <= sc(39); lx += 3) {
            const logPainter = (((lx + ly) >> 1) & 1) === 0 ? P_TIMBER_WARM : P_TIMBER_MID;
            paintBox(g, lx, ly, sc(89), lx + 2, ly + 2, sc(95), logPainter, 'wood');
            paintBox(g, lx, ly, sc(95), lx + 2, ly + 2, sc(95), P_CORDWOOD, 'wood');
        }
    }

    // East porch wing: Welcoming timber-and-stone highland bench
    paintBox(g, sc(90), FLOOR1, sc(90), sc(93), sc(9), sc(95), P_QUOIN, 'stone');
    paintBox(g, sc(105), FLOOR1, sc(90), sc(108), sc(9), sc(95), P_QUOIN, 'stone');
    paintBox(g, sc(89), sc(9), sc(90), sc(109), sc(10) + 1, sc(95), P_TIMBER_WARM, 'wood');
    paintBox(g, sc(89), sc(11), sc(90), sc(109), sc(15), sc(91), P_TIMBER_MID, 'wood');

    // =========================================================================
    // 7. FOUR-FACADE MULLIONED STORM WINDOWS + ARCH RINGS + WARM HEARTH GLOW
    // =========================================================================
    const carveZWindow = (cxRaw, y0Raw, zWall, isSouth, stamp) => {
        const cx = sc(cxRaw);
        const y0 = sc(y0Raw);
        const hw = sc(5); // 8
        const wh = sc(13); // 21
        const zIn = isSouth ? zWall - 6 : zWall + 1;
        const zOut = isSouth ? zWall : zWall + 6;
        const glowZ = isSouth ? zWall - 4 : zWall + 4;
        const trimZ = isSouth ? zWall + 2 : zWall - 2;
        clearBox(g, cx - hw, y0, Math.min(zIn, zOut), cx + hw, y0 + wh, Math.max(zIn, zOut));
        // Carved granite sill with corbels & lintel
        paintBox(g, cx - hw - 2, y0 - 3, Math.min(zWall, trimZ), cx + hw + 2, y0 - 1, Math.max(zWall, trimZ), P_QUOIN, 'stone');
        paintBox(g, cx - hw - 1, y0 - 5, trimZ, cx - hw + 1, y0 - 4, trimZ, P_GRANITE_DEEP, 'stone');
        paintBox(g, cx + hw - 1, y0 - 5, trimZ, cx + hw + 1, y0 - 4, trimZ, P_GRANITE_DEEP, 'stone');
        paintBox(g, cx - hw - 2, y0 + wh + 1, Math.min(zWall, trimZ), cx + hw + 2, y0 + wh + 3, Math.max(zWall, trimZ), P_QUOIN, 'stone');
        archRing(stamp, {
            center: cx,
            spring: y0 + wh - 1,
            radius: Math.max(5, hw - 1),
            thickness: 3,
            depth: 4,
            stone: P_QUOIN,
            joint: P_GRANITE_DEEP,
            key: P_TIMBER_DARK,
        });
        // Timber shutters flanking window
        paintBox(g, cx - hw - 6, y0, trimZ, cx - hw - 2, y0 + wh, trimZ, P_TIMBER_DARK, 'wood');
        paintBox(g, cx + hw + 2, y0, trimZ, cx + hw + 6, y0 + wh, trimZ, P_TIMBER_DARK, 'wood');
        // Recessed warm interior window glow core + cross-mullion
        paintBox(g, cx - hw + 2, y0 + 1, glowZ, cx + hw - 2, y0 + wh - 2, glowZ, P_AMBER_GLOW, 'glazed_ceramic');
        paintBox(g, cx, y0, glowZ, cx, y0 + wh, trimZ, P_TIMBER_DARK, 'wood');
        paintBox(g, cx - hw, y0 + Math.round(wh * 0.5), glowZ, cx + hw, y0 + Math.round(wh * 0.5), trimZ, P_TIMBER_DARK, 'wood');
    };

    const carveXWindow = (xWall, y0Raw, czRaw, isEast, stamp) => {
        const y0 = sc(y0Raw);
        const cz = sc(czRaw);
        const hw = sc(6); // 10
        const wh = sc(13); // 21
        const xIn = isEast ? xWall - 6 : xWall + 1;
        const xOut = isEast ? xWall : xWall + 6;
        const glowX = isEast ? xWall - 4 : xWall + 4;
        const trimX = isEast ? xWall + 2 : xWall - 2;
        clearBox(g, Math.min(xIn, xOut), y0, cz - hw, Math.max(xIn, xOut), y0 + wh, cz + hw);
        paintBox(g, Math.min(xWall, trimX), y0 - 3, cz - hw - 2, Math.max(xWall, trimX), y0 - 1, cz + hw + 2, P_QUOIN, 'stone');
        paintBox(g, Math.min(xWall, trimX), y0 + wh + 1, cz - hw - 2, Math.max(xWall, trimX), y0 + wh + 3, cz + hw + 2, P_QUOIN, 'stone');
        archRing(stamp, {
            center: cz,
            spring: y0 + wh - 1,
            radius: Math.max(5, hw - 1),
            thickness: 3,
            depth: 4,
            stone: P_QUOIN,
            joint: P_GRANITE_DEEP,
            key: P_TIMBER_DARK,
        });
        paintBox(g, trimX, y0, cz - hw - 6, trimX, y0 + wh, cz - hw - 2, P_TIMBER_DARK, 'wood');
        paintBox(g, trimX, y0, cz + hw + 2, trimX, y0 + wh, cz + hw + 6, P_TIMBER_DARK, 'wood');
        paintBox(g, isEast ? glowX - 1 : glowX, y0 + 1, cz - hw + 2, isEast ? glowX : glowX + 1, y0 + wh - 2, cz + hw - 2, P_AMBER_GLOW, 'glazed_ceramic');
        paintBox(g, glowX, y0, cz, trimX, y0 + wh, cz, P_TIMBER_DARK, 'wood');
        paintBox(g, glowX, y0 + Math.round(wh * 0.5), cz - hw, trimX, y0 + Math.round(wh * 0.5), cz + hw, P_TIMBER_DARK, 'wood');
    };

    // South (+Z) windows
    carveZWindow(34, 12, BODY_Z1, true, fFront);
    carveZWindow(97, 12, BODY_Z1, true, fFront);
    carveZWindow(34, 43, BODY_Z1, true, fFront);
    carveZWindow(65, 43, BODY_Z1, true, fFront);
    carveZWindow(97, 43, BODY_Z1, true, fFront);
    // North (-Z) windows
    carveZWindow(97, 12, BODY_Z0, false, fRear);
    carveZWindow(32, 43, BODY_Z0, false, fRear);
    carveZWindow(97, 43, BODY_Z0, false, fRear);
    // West (-X) & East (+X) windows
    carveXWindow(BODY_X0, 12, 52, false, fLeft);
    carveXWindow(BODY_X0, 43, 52, false, fLeft);
    carveXWindow(BODY_X1, 12, 52, true, fRight);
    carveXWindow(BODY_X1, 43, 52, true, fRight);

    // =========================================================================
    // 8. STEEP DARK-SLATE GABLE ROOF, FROST-DUSTED EAVES, DORMERS & ATTIC GLOW
    // =========================================================================
    // Steep alpine gable roof running East-West (X = sc(10)..sc(121), Z = sc(12)..sc(92), Y = PLATE..sc(98))
    const roofX0 = sc(10); // 16
    const roofX1 = sc(121); // 194
    const roofZ0Base = sc(12); // 19
    const roofZ1Base = sc(92); // 147
    const roofSteps = sc(34); // 54
    for (let step = 0; step <= roofSteps; step++) {
        const y = PLATE + step;
        const zOff = Math.round(step * ((roofZ1Base - roofZ0Base) * 0.5 / roofSteps));
        const z0 = roofZ0Base + zOff;
        const z1 = roofZ1Base - zOff;
        if (z0 > z1) break;
        const isFrostEave = (step <= 4 || step >= roofSteps - 4);
        const roofPainter = isFrostEave ? P_FROST_SLATE : ((Math.floor(step / 4) % 3 === 0) ? P_SLATE_WEATHER : (Math.floor(step / 4) % 2 === 0) ? P_SLATE_MID : P_SLATE_DARK);
        paintBox(g, roofX0, y, z0, roofX1, y, z0 + 3, roofPainter, 'stone');
        paintBox(g, roofX0, y, z1 - 3, roofX1, y, z1, roofPainter, 'stone');
        if (z0 + 4 <= z1 - 4) {
            paintBox(g, BODY_X0, y, z0 + 4, BODY_X0 + 5, y, z1 - 4, P_PLASTER_TRIM, 'stone');
            paintBox(g, BODY_X1 - 5, y, z0 + 4, BODY_X1, y, z1 - 4, P_PLASTER_TRIM, 'stone');
        }
        // Timber bargeboards on East & West gable ends
        paintBox(g, roofX0, y, z0, roofX0 + 2, y, z0 + 2, P_TIMBER_DARK, 'wood');
        paintBox(g, roofX0, y, z1 - 2, roofX0 + 2, y, z1, P_TIMBER_DARK, 'wood');
        paintBox(g, roofX1 - 2, y, z0, roofX1, y, z0 + 2, P_TIMBER_DARK, 'wood');
        paintBox(g, roofX1 - 2, y, z1 - 2, roofX1, y, z1, P_TIMBER_DARK, 'wood');
    }
    const ridgeY = PLATE + roofSteps; // 156
    const ridgeZ = Math.round((roofZ0Base + roofZ1Base) * 0.5); // 83
    // Bronze ridge cresting & weathervane pedestal
    paintBox(g, roofX0, ridgeY, ridgeZ - 2, roofX1, ridgeY + 1, ridgeZ + 2, P_BRONZE_MID, 'metal');
    paintBox(g, sc(63), ridgeY, ridgeZ - 3, sc(68), ridgeY + 3, ridgeZ + 3, P_BRONZE_BRIGHT, 'metal');

    // Glowing East (+X) & West (-X) Attic Gable Lancets
    for (const isEast of [false, true]) {
        const gx = isEast ? BODY_X1 - 2 : BODY_X0;
        paintBox(g, gx, sc(70), sc(48), gx + 2, sc(79), sc(56), P_TIMBER_DARK, 'wood');
        paintBox(g, gx, sc(71), sc(49), gx + 2, sc(78), sc(55), P_AMBER_GLOW, 'glazed_ceramic');
        paintBox(g, gx, sc(71), sc(52), gx + 2, sc(78), sc(52), P_TIMBER_DARK, 'wood');
    }

    // Twin Front (+Z) & Twin Rear (-Z) Gabled Dormers with glowing panes
    for (const dcxRaw of [36, 95]) {
        const dcx = sc(dcxRaw);
        const dw = sc(6); // 10
        // Front (+Z) dormer
        paintBox(g, dcx - dw, sc(68), sc(76), dcx + dw, sc(80), sc(86), P_TIMBER_DARK, 'wood');
        paintBox(g, dcx - dw + 3, sc(70), sc(84), dcx + dw - 3, sc(78), sc(86), P_AMBER_GLOW, 'glazed_ceramic');
        paintBox(g, dcx, sc(70), sc(85), dcx, sc(78), sc(86), P_TIMBER_DARK, 'wood');
        for (let s = 0; s <= 10; s++) {
            paintBox(g, dcx - dw - 1 + s, sc(81) + s, sc(74), dcx + dw + 1 - s, sc(81) + s, sc(88), s >= 8 ? P_FROST_SLATE : P_SLATE_DARK, 'stone');
        }
        // Rear (-Z) dormer
        paintBox(g, dcx - dw, sc(68), sc(18), dcx + dw, sc(80), sc(28), P_TIMBER_DARK, 'wood');
        paintBox(g, dcx - dw + 3, sc(70), sc(18), dcx + dw - 3, sc(78), sc(20), P_AMBER_GLOW, 'glazed_ceramic');
        paintBox(g, dcx, sc(70), sc(18), dcx, sc(78), sc(19), P_TIMBER_DARK, 'wood');
        for (let s = 0; s <= 10; s++) {
            paintBox(g, dcx - dw - 1 + s, sc(81) + s, sc(16), dcx + dw + 1 - s, sc(81) + s, sc(30), s >= 8 ? P_FROST_SLATE : P_SLATE_DARK, 'stone');
        }
    }

    // =========================================================================
    // 9. BRONZE WIND-LANTERNS ON ALL 4 FACADES
    // =========================================================================
    addLantern(g, sc(46), sc(20), sc(103), 'z', 1);
    addLantern(g, sc(82), sc(20), sc(103), 'z', 1);
    addLantern(g, sc(50), sc(22), sc(89), 'z', 1);
    addLantern(g, sc(78), sc(22), sc(89), 'z', 1);
    addLantern(g, sc(18), sc(20), sc(12), 'z', -1);
    addLantern(g, sc(84), sc(20), sc(12), 'z', -1);
    addLantern(g, sc(119), sc(22), sc(34), 'x', 1);
    addLantern(g, sc(119), sc(22), sc(68), 'x', 1);
    addLantern(g, sc(119), sc(52), sc(34), 'x', 1);
    addLantern(g, sc(119), sc(52), sc(68), 'x', 1);
    addLantern(g, sc(10), sc(22), sc(34), 'x', -1);
    addLantern(g, sc(10), sc(22), sc(68), 'x', -1);
    addLantern(g, sc(10), sc(52), sc(34), 'x', -1);
    addLantern(g, sc(10), sc(52), sc(68), 'x', -1);

    // =========================================================================
    // 10. GROUNDED INTERIOR UPPER WINTER CHEST & RE-ASSERT CLEAR PORTALS
    // =========================================================================
    paintBox(g, sc(100), FLOOR2, sc(40), sc(108), sc(41), sc(48), P_TIMBER_DARK, 'wood');
    paintBox(g, sc(100), sc(41), sc(40), sc(108), sc(42), sc(48), P_BRONZE_MID, 'metal');
    paintBox(g, sc(100), sc(38), sc(43), sc(100) + 1, sc(39), sc(45), P_BRONZE_BRIGHT, 'metal');

    // Re-assert clear South main portal and North rear service door
    clearBox(g, portalX0, FLOOR1, sc(82), portalX1, sc(30), sc(90));
    clearBox(g, sc(24), FLOOR1, sc(14), sc(37), sc(26), sc(22));

    return g;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const doorLeftGrid = buildDoorLeafGrid(false);
    const doorRightGrid = buildDoorLeafGrid(true);
    const vaneGrid = buildWeathervaneGrid();
    const bellGrid = buildPorchBellGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(doorLeftGrid, DOOR_LEFT_NODE);
    effectiveCtx?.inspectGrid?.(doorRightGrid, DOOR_RIGHT_NODE);
    effectiveCtx?.inspectGrid?.(vaneGrid, WEATHERVANE_NODE);
    effectiveCtx?.inspectGrid?.(bellGrid, STORMBELL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        voxelSizeMeters: VS,
        roughness: 0.78,
        metalness: 0.24,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        kineticParts,
    });

    // Attach kinetic hard-voxel child assemblies (zero double-offset, {x,y,z} Vector3 position)
    attachKineticChild(handle, DOOR_LEFT_NODE, doorLeftGrid, [wx(sc(53)), wy(FLOOR1), wz(sc(90))], [wx(sc(54)), wy(FLOOR1), wz(BODY_Z1)], lodLevel, -1.25);
    attachKineticChild(handle, DOOR_RIGHT_NODE, doorRightGrid, [wx(sc(78)), wy(FLOOR1), wz(sc(90))], [wx(sc(77)), wy(FLOOR1), wz(BODY_Z1)], lodLevel, 1.25);
    attachKineticChild(handle, WEATHERVANE_NODE, vaneGrid, [wx(sc(65.5)), wy(sc(99)), wz(sc(52))], [wx(sc(65.5)), wy(sc(99)), wz(sc(52))], lodLevel, 0);
    attachKineticChild(handle, STORMBELL_NODE, bellGrid, [wx(sc(88)), wy(sc(20)), wz(sc(101))], [wx(sc(88)), wy(sc(27)), wz(sc(101))], lodLevel, 0);

    return handle;
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.375,10.75,10.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.859,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.452,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.859,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.452,"z":0,"hx":2.6355,"hz":4.0875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.6555,"z":-1.8903,"hx":2.432,"hz":2.1973,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.6555,"z":2.2173,"hx":2.432,"hz":1.8703,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.452,"z":0,"hx":2.6355,"hz":4.0875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.6555,"z":0,"hx":2.432,"hz":4.0875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8707,0,-1.8903],[1.1963,0,-1.8903]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.6555,0,-0.5719],[2.6555,0,1.0951]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8707,4.2,0],[1.1963,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.452,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.6555,0,-1.8903]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.6555,0,2.2173]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.452,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.6555,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.859,"z":0,"hx":2.2285,"hz":4.0875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.2485,"z":-2.2173,"hx":2.839,"hz":1.8703,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.2485,"z":1.8903,"hx":2.839,"hz":2.1973,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.859,"z":0,"hx":2.2285,"hz":4.0875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.2485,"z":0,"hx":2.839,"hz":4.0875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.5219,0,-2.2173],[0.5451,0,-2.2173]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.2485,0,-1.0951],[2.2485,0,0.5719]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.5219,4.2,0],[0.5451,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.859,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.2485,0,-2.2173]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.2485,0,1.8903]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.859,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.2485,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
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
