/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p5b_highland_hearth_manor.js
 * Phase 5 (Wave P5B02) Pure-Hard-Voxel Building Upgrade:
 * `c9_blp_highland_hearth_manor` (高原石暖炉庄 / Highland Hearth Manor).
 * Pack: `pack_c9_world_event_and_estate_blueprints`.
 *
 * Pure deterministic hard-voxel manor (100% solid architectural masonry and timber):
 * - Grounded highland granite plinth & quoin walls (y = 0, groundOffsetY = 0)
 * - Two walkable stories (floors: [0.4, 3.4]) linked by a continuous even-stepped timber staircase
 * - Monumental twin-flue masonry fireplace & chimney breast rising through both stories to twin vented crowns
 * - South snow-shedding firewood loggia porch with stacked cordwood bays & bronze wind-lanterns
 * - Steep dark-slate gable roof with frost-dusted eaves, front/rear dormers, and 4-facade relief
 * - 4 pivot-centered kinetic hard-voxel assemblies (twin manor doors, bronze weathervane, porch storm-bell)
 */

import { Vector3, Quaternion, Euler } from 'three';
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

const VS = 0.1;
const GRID_W = 132;
const GRID_H = 110;
const GRID_D = 112;

// Exact occupied plinth footprint: X = 4..127 (12.4m), Z = 4..107 (10.4m)
const ENV_X0 = 4;
const ENV_X1 = 127;
const ENV_Z0 = 4;
const ENV_Z1 = 107;
const BODY_X0 = 14;
const BODY_X1 = 117;
const BODY_Z0 = 16;
const BODY_Z1 = 88;
const GRADE = 0;
const FLOOR1 = 4;
const FLOOR2 = 34;
const PLATE = 64;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 66.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 56.0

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

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_GRANITE_DEEP = paint('ashlar', PALETTE.graniteDeep);
const P_GRANITE_MID = paint('ashlar', PALETTE.graniteMid);
const P_GRANITE_LIGHT = paint('ashlar', PALETTE.graniteLight);
const P_QUOIN = paint('ashlar', PALETTE.quoinStone);
const P_PLASTER = paint('plaster', PALETTE.plasterWarm);
const P_SLATE_DARK = paint('tile', PALETTE.slateDark);
const P_SLATE_MID = paint('tile', PALETTE.slateMid);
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
        x: wx(65.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((20 * VS).toFixed(4)),
        heightMeters: Number((26 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'snow_firewood_loggia',
            name: '防雪柴垛门廊',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({ minX: wx(16), maxX: wx(115), minZ: wz(89), maxZ: wz(103) }),
        }),
        Object.freeze({
            id: 'ground_great_hearth_hall',
            name: '首层花岗岩大壁炉厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({ minX: wx(19), maxX: wx(112), minZ: wz(21), maxZ: wz(83) }),
        }),
        Object.freeze({
            id: 'upper_hearth_solar',
            name: '二层暖炉起居厅与高地卧房',
            story: 2,
            floorY: wy(FLOOR2),
            bounds: Object.freeze({ minX: wx(19), maxX: wx(112), minZ: wz(21), maxZ: wz(83) }),
        }),
    ]),
    stairwell: Object.freeze({
        id: 'west_timber_staircase',
        fromFloor: 0,
        toFloor: 1,
        bounds: Object.freeze({ minX: wx(21), maxX: wx(32), minZ: wz(34), maxZ: wz(78) }),
    }),
    furnitureZones: Object.freeze([
        Object.freeze({ floor: 0, x: 66, z: 46, tag: 'hearth_table', reservedOnly: true }),
        Object.freeze({ floor: 1, x: 86, z: 54, tag: 'manor_bed', reservedOnly: true }),
    ]),
});

export const furnishingMeta = Object.freeze({
    category: 'highland_hearth_manor',
    storageProfile: Object.freeze({
        kind: 'highland_winter_chest',
        slots: 20,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_manor_door_left', '庄园主门左扇', [wx(61), wy(FLOOR1), wz(94)], [wx(56), wy(FLOOR1), wz(88)], [wx(61), wy(FLOOR1), wz(80)], DOOR_LEFT_NODE),
        makeSocket('sock_manor_door_right', '庄园主门右扇', [wx(70), wy(FLOOR1), wz(94)], [wx(75), wy(FLOOR1), wz(88)], [wx(70), wy(FLOOR1), wz(80)], DOOR_RIGHT_NODE),
        makeSocket('sock_great_hearth_fire', '首层双烟道大壁炉', [wx(65.5), wy(FLOOR1), wz(32)], [wx(65.5), wy(10), wz(24)], [wx(65.5), wy(FLOOR1), wz(36)]),
        makeSocket('sock_cordwood_fuel', '防雪门廊柴垛添柴口', [wx(34), wy(FLOOR1), wz(96)], [wx(30), wy(10), wz(92)], [wx(38), wy(FLOOR1), wz(98)]),
        makeSocket('sock_porch_bench', '东门廊暖灯长凳', [wx(96), wy(FLOOR1), wz(96)], [wx(98), wy(9), wz(92)], [wx(94), wy(FLOOR1), wz(99)]),
        makeSocket('sock_porch_bell', '门廊铜风铃', [wx(88), wy(FLOOR1), wz(98)], [wx(88), wy(22), wz(101)], [wx(88), wy(FLOOR1), wz(95)], STORMBELL_NODE),
        makeSocket('sock_upper_hearth_fire', '二层暖炉壁炉', [wx(65.5), wy(FLOOR2), wz(32)], [wx(65.5), wy(40), wz(24)], [wx(65.5), wy(FLOOR2), wz(36)]),
        makeSocket('sock_winter_chest', '二层橡木越冬贮藏箱', [wx(96), wy(FLOOR2), wz(44)], [wx(104), wy(40), wz(44)], [wx(92), wy(FLOOR2), wz(48)]),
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
        pivot: Object.freeze([wx(54), wy(FLOOR1), wz(88)]),
    }),
    Object.freeze({
        node: DOOR_RIGHT_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: -1.35,
        speed: 1.8,
        pivot: Object.freeze([wx(77), wy(FLOOR1), wz(88)]),
    }),
    Object.freeze({
        node: WEATHERVANE_NODE,
        mode: 'wind',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.45,
        speed: 0.9,
        pivot: Object.freeze([wx(65.5), wy(98), wz(52)]),
    }),
    Object.freeze({
        node: STORMBELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.24,
        speed: 1.4,
        pivot: Object.freeze([wx(88), wy(27), wz(101)]),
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
            at: Object.freeze([wx(54), wy(16), wz(88)]),
        }),
        Object.freeze({
            id: 'door_manor_right',
            kind: 'door',
            socket: 'sock_manor_door_right',
            node: DOOR_RIGHT_NODE,
            at: Object.freeze([wx(77), wy(16), wz(88)]),
        }),
        Object.freeze({
            id: 'light_great_hearth',
            kind: 'light',
            socket: 'sock_great_hearth_fire',
            at: Object.freeze([wx(65.5), wy(10), wz(24)]),
        }),
        Object.freeze({
            id: 'fuel_cordwood_bay',
            kind: 'fuel',
            slots: 4,
            accepts: Object.freeze(['fuel']),
            socket: 'sock_cordwood_fuel',
            at: Object.freeze([wx(30), wy(10), wz(92)]),
        }),
        Object.freeze({
            id: 'seat_porch_bench',
            kind: 'seat',
            socket: 'sock_porch_bench',
            at: Object.freeze([wx(98), wy(9), wz(92)]),
        }),
        Object.freeze({
            id: 'control_porch_bell',
            kind: 'control',
            socket: 'sock_porch_bell',
            node: STORMBELL_NODE,
            at: Object.freeze([wx(88), wy(22), wz(101)]),
        }),
        Object.freeze({
            id: 'light_upper_hearth',
            kind: 'light',
            socket: 'sock_upper_hearth_fire',
            at: Object.freeze([wx(65.5), wy(40), wz(24)]),
        }),
        Object.freeze({
            id: 'storage_winter_chest',
            kind: 'storage',
            slots: 20,
            accepts: Object.freeze(['supply', 'fuel', 'relic', 'textile']),
            socket: 'sock_winter_chest',
            at: Object.freeze([wx(104), wy(40), wz(44)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // South (+Z) ground & upper storm windows (strictly outside portal x = 56..75)
    Object.freeze({ position: Object.freeze([wx(34), wy(18), wz(86.5)]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(97), wy(18), wz(86.5)]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(34), wy(49), wz(86.5)]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(65.5), wy(49), wz(86.5)]), size: Object.freeze([1.3, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(97), wy(49), wz(86.5)]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd58a, opacity: 0.48 }),
    // North (-Z) rear windows flanking twin chimney breast
    Object.freeze({ position: Object.freeze([wx(97), wy(18), wz(17.5)]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(32), wy(49), wz(17.5)]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(97), wy(49), wz(17.5)]), size: Object.freeze([1.1, 1.4]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd58a, opacity: 0.48 }),
    // West (-X) & East (+X) side facade ground & upper windows
    Object.freeze({ position: Object.freeze([wx(15.5), wy(18), wz(52)]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(15.5), wy(49), wz(52)]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(115.5), wy(18), wz(52)]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd58a, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([wx(115.5), wy(49), wz(52)]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd58a, opacity: 0.48 }),
]);

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function graniteWall(x, y, z) {
    const course = Math.floor(y / 4);
    const bx = Math.floor((x + (course & 1) * 3) / 6);
    const bz = Math.floor((z + (course & 1) * 3) / 6);
    const h = hash3(bx, course, bz);
    if (h < 76) return P_GRANITE_DEEP(x, y, z);
    if (h < 185) return P_GRANITE_MID(x, y, z);
    return P_GRANITE_LIGHT(x, y, z);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'stone') {
    const fn = typeof painterOrHex === 'function' ? painterOrHex : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.set(x, y, z, fn ? fn(x, y, z) : painterOrHex, matKey);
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

function buildDoorLeafGrid(isRight) {
    const sx = 9;
    const sy = 25;
    const sz = 3;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 0, 0, 0, sx - 1, sy - 1, sz - 1, P_TIMBER_MID, 'wood');
    // Heavy perimeter timber stiles
    paintBox(sub, 0, 0, 0, 1, sy - 1, sz - 1, P_TIMBER_DARK, 'wood');
    paintBox(sub, sx - 2, 0, 0, sx - 1, sy - 1, sz - 1, P_TIMBER_DARK, 'wood');
    paintBox(sub, 0, 0, 0, sx - 1, 2, sz - 1, P_TIMBER_DARK, 'wood');
    paintBox(sub, 0, sy - 3, 0, sx - 1, sy - 1, sz - 1, P_TIMBER_DARK, 'wood');
    // Forged iron strap hinges & brass ring handle
    paintBox(sub, 0, 5, 0, sx - 1, 6, sz - 1, P_IRON_DARK, 'metal');
    paintBox(sub, 0, 18, 0, sx - 1, 19, sz - 1, P_IRON_DARK, 'metal');
    const hx = isRight ? 1 : sx - 3;
    paintBox(sub, hx, 11, 0, hx + 1, 13, sz - 1, P_BRONZE_BRIGHT, 'metal');
    return sub;
}

function buildWeathervaneGrid() {
    const sx = 12;
    const sy = 10;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 5, 0, 1, 6, 9, 2, P_IRON_DARK, 'metal');
    paintBox(sub, 1, 5, 1, 10, 6, 2, P_BRONZE_BRIGHT, 'metal');
    paintBox(sub, 9, 4, 1, 11, 7, 2, P_BRONZE_MID, 'metal');
    paintBox(sub, 0, 4, 1, 2, 7, 2, P_BRONZE_BRIGHT, 'metal');
    return sub;
}

function buildPorchBellGrid() {
    const sx = 6;
    const sy = 8;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 2, 5, 2, 3, 7, 3, P_IRON_DARK, 'metal');
    paintBox(sub, 1, 2, 1, 4, 4, 4, P_BRONZE_MID, 'metal');
    paintBox(sub, 0, 1, 0, 5, 2, 5, P_BRONZE_BRIGHT, 'metal');
    paintBox(sub, 2, 0, 2, 3, 1, 3, P_IRON_DARK, 'metal');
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
    // 3x4x3 warm amber bronze wind-lantern with forged iron wall bracket (strictly 6-connected)
    if (mountAxis === 'z') {
        const z0 = mountDir > 0 ? z - 2 : z;
        const z1 = mountDir > 0 ? z + 2 : z + 4;
        paintBox(g, x, y + 4, Math.min(z0, z1), x + 2, y + 5, Math.max(z0, z1), P_IRON_DARK, 'metal');
    } else {
        const x0 = mountDir > 0 ? x - 2 : x;
        const x1 = mountDir > 0 ? x + 2 : x + 4;
        paintBox(g, Math.min(x0, x1), y + 4, z, Math.max(x0, x1), y + 5, z + 2, P_IRON_DARK, 'metal');
    }
    paintBox(g, x, y - 1, z, x + 2, y - 1, z + 2, P_BRONZE_DARK, 'metal');
    paintBox(g, x, y, z, x + 2, y + 2, z + 2, P_AMBER_GLOW, 'emissive_glow');
    paintBox(g, x, y + 3, z, x + 2, y + 3, z + 2, P_BRONZE_BRIGHT, 'metal');
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. GROUNDED HIGHLAND GRANITE PLINTH & STEPS (y = 0..3, FLOOR1 = 4)
    // =========================================================================
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 2, ENV_Z1, P_GRANITE_DEEP, 'stone');
    paintBox(g, ENV_X0 + 2, 3, ENV_Z0 + 2, ENV_X1 - 2, 3, ENV_Z1 - 2, P_GRANITE_MID, 'stone');
    // Main building & porch terrace raised slab (y = 3)
    paintBox(g, 12, 3, 14, 119, 3, 105, P_QUOIN, 'stone');
    // Broad front approach steps (South +Z, z = 104..107)
    paintBox(g, 48, 0, 104, 83, 2, 106, P_QUOIN, 'stone');
    paintBox(g, 48, 0, 106, 83, 1, 107, P_GRANITE_LIGHT, 'stone');
    // Rear service steps (North -Z, z = 8..15)
    paintBox(g, 22, 0, 10, 39, 2, 15, P_QUOIN, 'stone');

    // =========================================================================
    // 2. TWO-STORY HIGHLAND GRANITE & HALF-TIMBER MANOR SHELL (Y = 4..64)
    // =========================================================================
    // Ground floor thick highland granite walls (Y = 4..34)
    paintBox(g, BODY_X0, 4, BODY_Z0, BODY_X1, 34, BODY_Z1, (x, y, z) => {
        if (y === 4 || y === 5 || y === 33 || y === 34) return P_QUOIN(x, y, z);
        return graniteWall(x, y, z);
    }, 'stone');

    // Upper floor warm highland plaster with heavy dark timber framing & granite corner quoins (Y = 35..64)
    paintBox(g, BODY_X0, 35, BODY_Z0, BODY_X1, 64, BODY_Z1, (x, y, z) => {
        const nearX = (x <= BODY_X0 + 5 || x >= BODY_X1 - 5);
        const nearZ = (z <= BODY_Z0 + 5 || z >= BODY_Z1 - 5);
        if (nearX && nearZ) {
            return ((Math.floor(y / 4) & 1) === 0) ? P_QUOIN(x, y, z) : P_GRANITE_MID(x, y, z);
        }
        if (y === 35 || y === 36 || y === 62 || y === 63 || y === 64) return P_TIMBER_DARK(x, y, z);
        if (y === 48 || ((x - BODY_X0) % 16 < 2) || ((z - BODY_Z0) % 16 < 2)) return P_TIMBER_MID(x, y, z);
        return P_PLASTER(x, y, z);
    }, 'stone');

    // Heavy projecting granite corner quoins & battered buttresses on all 4 corners (Y = 4..63)
    const corners = [
        [BODY_X0 - 2, BODY_X0 + 3, BODY_Z0 - 2, BODY_Z0 + 3],
        [BODY_X1 - 3, BODY_X1 + 2, BODY_Z0 - 2, BODY_Z0 + 3],
        [BODY_X0 - 2, BODY_X0 + 3, BODY_Z1 - 3, BODY_Z1 + 2],
        [BODY_X1 - 3, BODY_X1 + 2, BODY_Z1 - 3, BODY_Z1 + 2],
    ];
    for (const [cx0, cx1, cz0, cz1] of corners) {
        paintBox(g, cx0, 4, cz0, cx1, 34, cz1, (x, y, z) =>
            ((Math.floor(y / 5) & 1) === 0) ? P_QUOIN(x, y, z) : P_GRANITE_DEEP(x, y, z),
            'stone',
        );
        paintBox(g, cx0 + 1, 35, cz0 + 1, cx1 - 1, 62, cz1 - 1, (x, y, z) =>
            ((Math.floor(y / 5) & 1) === 0) ? P_QUOIN(x, y, z) : P_GRANITE_MID(x, y, z),
            'stone',
        );
    }

    // Hollow ground floor interior (X = 19..112, Z = 21..83, Y = 4..31)
    clearBox(g, 19, 4, 21, 112, 31, 83);
    // Ground floor warm stone-and-timber hearth flooring (y = 3)
    paintBox(g, 19, 3, 21, 112, 3, 83, (x, y, z) =>
        ((x + z) & 3) === 0 ? P_GRANITE_DEEP(x, y, z) : P_GRANITE_MID(x, y, z),
        'stone',
    );

    // Second floor solid timber floor slab (Y = 32..33) & hollow upper story (Y = 34..63)
    paintBox(g, 19, 32, 21, 112, 33, 83, P_TIMBER_MID, 'wood');
    clearBox(g, 19, 34, 21, 112, 63, 83);

    // =========================================================================
    // 3. CONTINUOUS EVEN-ALIGNED TIMBER STAIRCASE (FLOOR1=4 -> FLOOR2=34)
    // =========================================================================
    // 15 steps (k = 0..14), rise = 2, run = 3, width = 12 (X = 21..32), Z = 78 -> 34
    clearBox(g, 21, 32, 34, 33, 33, 80); // Stairwell cutout in second floor slab
    for (let k = 0; k < 15; k++) {
        const z1 = 78 - k * 3;
        const z0 = z1 - 2;
        const topY = 5 + k * 2; // k=0 -> 5 (stand 6), k=14 -> 33 (stand 34 = FLOOR2)
        paintBox(g, 21, 4, z0, 32, topY, z1, (x, y, z) =>
            y === topY ? P_TIMBER_WARM(x, y, z) : P_TIMBER_DARK(x, y, z),
            'wood',
        );
    }
    // Upper stairwell safety balustrade along east edge of opening (x = 34, resting on y = 32..33 slab)
    paintBox(g, 34, 34, 36, 34, 41, 80, (x, y, z) =>
        (y === 41 || z % 6 === 0) ? P_TIMBER_DARK(x, y, z) : P_TIMBER_MID(x, y, z),
        'wood',
    );
    clearBox(g, 34, 35, 37, 34, 40, 79);
    for (let bz = 40; bz <= 76; bz += 6) {
        paintBox(g, 34, 34, bz, 34, 41, bz + 1, P_TIMBER_DARK, 'wood');
    }

    // =========================================================================
    // 4. MONUMENTAL TWIN-FLUE MASONRY FIREPLACE & CHIMNEY BREAST (NORTH -Z)
    // =========================================================================
    // Heavy granite-and-brick twin-flue chimney breast projecting proudly on North rear facade (Z = 7..23)
    paintBox(g, 48, 0, 7, 83, 64, 22, (x, y, z) => {
        if (x <= 50 || x >= 81 || z === 7) return ((Math.floor(y / 5) & 1) === 0) ? P_QUOIN(x, y, z) : graniteWall(x, y, z);
        if (y === 34 || y === 64) return P_QUOIN(x, y, z);
        return (x >= 55 && x <= 76) ? P_BRICK(x, y, z) : graniteWall(x, y, z);
    }, 'stone');

    // Ground floor great hearth firebox (X = 54..77, Y = 4..20, Z = 16..23)
    clearBox(g, 55, 4, 15, 76, 18, 22);
    paintBox(g, 52, 4, 21, 79, 21, 23, P_QUOIN, 'stone');
    clearBox(g, 56, 4, 20, 75, 17, 23);
    paintBox(g, 53, 21, 21, 78, 23, 25, P_TIMBER_DARK, 'wood'); // Heavy oak mantel
    // Glowing ground hearth ember bed & iron grate (6x4x4 emissive_glow)
    paintBox(g, 60, 4, 17, 71, 5, 20, P_IRON_DARK, 'metal');
    paintBox(g, 62, 6, 17, 69, 9, 20, P_HEARTH_EMBER, 'emissive_glow');

    // Second floor solar hearth firebox (X = 56..75, Y = 34..47, Z = 16..23)
    clearBox(g, 57, 34, 15, 74, 46, 22);
    paintBox(g, 54, 34, 21, 77, 48, 23, P_QUOIN, 'stone');
    clearBox(g, 58, 34, 20, 73, 45, 23);
    paintBox(g, 55, 48, 21, 76, 49, 24, P_TIMBER_DARK, 'wood');
    paintBox(g, 62, 34, 17, 69, 37, 20, P_HEARTH_EMBER, 'emissive_glow');

    // Twin chimney stacks rising high above roof (Y = 65..107) with hollow vertical flues!
    for (const [fx0, fx1] of [[50, 62], [69, 81]]) {
        paintBox(g, fx0, 65, 8, fx1, 102, 20, (x, y, z) =>
            (y === 65 || y === 84 || y === 102) ? P_QUOIN(x, y, z) : P_BRICK(x, y, z),
            'stone',
        );
        // Projecting bronze-capped chimney crown & vent ports (Y = 103..107)
        paintBox(g, fx0 - 1, 102, 7, fx1 + 1, 103, 21, P_QUOIN, 'stone');
        paintBox(g, fx0, 104, 8, fx1, 107, 20, P_BRONZE_DARK, 'metal');
        // Carve continuous hollow flue shaft from hearth throat up through crown
        clearBox(g, fx0 + 4, 18, 12, fx1 - 4, 107, 16);
        // Chimney smoke vents on north/south crown faces
        clearBox(g, fx0 + 4, 104, 8, fx1 - 4, 105, 20);
        // Solid cap over top of chimney pots (connected via 4 corner posts)
        paintBox(g, fx0, 106, 8, fx1, 107, 20, P_BRONZE_MID, 'metal');
        // Warm glowing chimney beacon rune band on north rear face (visible in Back 3/4 night)
        paintBox(g, fx0 + 4, 96, 7, fx1 - 4, 99, 8, P_AMBER_GLOW, 'emissive_glow');
    }
    // Granite saddle arch tying the twin chimneys together at y = 65..74
    paintBox(g, 63, 65, 9, 68, 74, 19, P_GRANITE_MID, 'stone');

    // =========================================================================
    // 5. SOUTH (+Z) SNOW-SHIELDED FIREWOOD LOGGIA PORCH & UNOBSTRUCTED PORTALS
    // =========================================================================
    // Clear unobstructed South main portal (X = 56..75, Y = 4..30, Z = 82..90)
    clearBox(g, 56, 4, 82, 75, 30, 90);
    // Dressed granite & bronze portal surround
    paintBox(g, 53, 4, 87, 55, 31, 89, P_QUOIN, 'stone');
    paintBox(g, 76, 4, 87, 78, 31, 89, P_QUOIN, 'stone');
    paintBox(g, 53, 30, 87, 78, 32, 90, P_QUOIN, 'stone');
    paintBox(g, 55, 30, 89, 76, 31, 90, P_BRONZE_MID, 'metal');
    paintBox(g, 64, 31, 89, 67, 32, 90, P_FROST_RUNE, 'emissive_rune'); // Frost-blue highland crest rune

    // Clear unobstructed North rear service door (X = 24..37, Y = 4..26, Z = 15..22)
    clearBox(g, 24, 4, 15, 37, 26, 22);
    paintBox(g, 22, 4, 15, 23, 27, 17, P_QUOIN, 'stone');
    paintBox(g, 38, 4, 15, 39, 27, 17, P_QUOIN, 'stone');
    paintBox(g, 22, 26, 14, 39, 28, 17, P_TIMBER_DARK, 'wood');

    // Heavy granite-and-timber loggia porch columns (Z = 100..104)
    const porchCols = [15, 45, 83, 113];
    for (const px of porchCols) {
        paintBox(g, px, 4, 100, px + 3, 12, 103, P_QUOIN, 'stone');
        paintBox(g, px + 1, 13, 101, px + 2, 29, 102, P_TIMBER_DARK, 'wood');
        // Timber knee braces
        paintBox(g, px - 1, 26, 101, px + 4, 28, 102, P_TIMBER_MID, 'wood');
    }
    // Porch tie-beam across front & sides
    paintBox(g, 14, 28, 100, 117, 30, 103, P_TIMBER_DARK, 'wood');
    paintBox(g, 14, 28, 88, 17, 30, 103, P_TIMBER_DARK, 'wood');
    paintBox(g, 114, 28, 88, 117, 30, 103, P_TIMBER_DARK, 'wood');

    // Sloped snow-shedding slate porch roof (Z = 89..105, Y = 30..39)
    for (let s = 0; s <= 8; s++) {
        const z0 = 89 + s * 2;
        const z1 = Math.min(105, z0 + 2);
        const y = 39 - s;
        paintBox(g, 13, y, z0, 118, y + 1, z1, s >= 7 ? P_FROST_SLATE : (s % 2 === 0 ? P_SLATE_DARK : P_SLATE_MID), 'stone');
    }

    // West porch wing: Snow-shielded firewood bays with stacked cut cordwood logs (X = 19..43, Z = 89..96)
    paintBox(g, 19, 4, 89, 21, 24, 96, P_TIMBER_DARK, 'wood');
    paintBox(g, 41, 4, 89, 43, 24, 96, P_TIMBER_DARK, 'wood');
    paintBox(g, 19, 23, 89, 43, 24, 96, P_TIMBER_MID, 'wood');
    // Stacked cordwood logs (solidly 6-connected stack resting on y = 4 floor, endgrain facing +Z)
    for (let ly = 4; ly <= 18; ly += 2) {
        for (let lx = 22; lx <= 39; lx += 2) {
            const logPainter = (((lx + ly) >> 1) & 1) === 0 ? P_TIMBER_WARM : P_TIMBER_MID;
            paintBox(g, lx, ly, 89, lx + 1, ly + 1, 95, logPainter, 'wood');
            paintBox(g, lx, ly, 95, lx + 1, ly + 1, 95, P_CORDWOOD, 'wood');
        }
    }

    // East porch wing: Welcoming timber-and-stone highland bench (X = 89..109, Z = 90..95)
    paintBox(g, 90, 4, 90, 93, 9, 95, P_QUOIN, 'stone');
    paintBox(g, 105, 4, 90, 108, 9, 95, P_QUOIN, 'stone');
    paintBox(g, 89, 9, 90, 109, 10, 95, P_TIMBER_WARM, 'wood');
    paintBox(g, 89, 11, 90, 109, 15, 91, P_TIMBER_MID, 'wood');

    // =========================================================================
    // 6. EAST (+X) & WEST (-X) SIDE FACADE PROJECTING STONE BAYS & RELIEF
    // =========================================================================
    for (const isEast of [false, true]) {
        const bx0 = isEast ? 117 : 9;
        const bx1 = isEast ? 122 : 14;
        // Projecting granite window bay pilaster framing (Z = 38..66, Y = 4..62)
        paintBox(g, bx0, 4, 38, bx1, 62, 42, graniteWall, 'stone');
        paintBox(g, bx0, 4, 62, bx1, 62, 66, graniteWall, 'stone');
        paintBox(g, bx0, 32, 38, bx1, 35, 66, P_QUOIN, 'stone');
        paintBox(g, bx0, 61, 38, bx1, 63, 66, P_TIMBER_DARK, 'wood');
        // Stepped stone side buttresses at Z = 24..28 and Z = 76..80
        for (const bz of [24, 76]) {
            paintBox(g, isEast ? 117 : 10, 4, bz, isEast ? 121 : 14, 34, bz + 4, graniteWall, 'stone');
            paintBox(g, isEast ? 117 : 11, 35, bz, isEast ? 120 : 14, 36, bz + 4, P_QUOIN, 'stone');
        }
    }

    // =========================================================================
    // 7. FOUR-FACADE MULLIONED STORM WINDOWS + WARM HEARTH-LIT GLOW CORES
    // =========================================================================
    // Helper to carve deep-set window with granite sill, timber shutters, & recessed warm glow
    const carveZWindow = (cx, y0, zWall, isSouth) => {
        const zIn = isSouth ? zWall - 4 : zWall + 1;
        const zOut = isSouth ? zWall : zWall + 4;
        const glowZ = isSouth ? zWall - 3 : zWall + 3;
        const trimZ = isSouth ? zWall + 1 : zWall - 1;
        clearBox(g, cx - 5, y0, Math.min(zIn, zOut), cx + 5, y0 + 13, Math.max(zIn, zOut));
        // Granite sill & lintel
        paintBox(g, cx - 6, y0 - 2, Math.min(zWall, trimZ), cx + 6, y0 - 1, Math.max(zWall, trimZ), P_QUOIN, 'stone');
        paintBox(g, cx - 6, y0 + 14, Math.min(zWall, trimZ), cx + 6, y0 + 15, Math.max(zWall, trimZ), P_QUOIN, 'stone');
        // Timber shutters flanking window
        paintBox(g, cx - 9, y0, trimZ, cx - 6, y0 + 13, trimZ, P_TIMBER_DARK, 'wood');
        paintBox(g, cx + 6, y0, trimZ, cx + 9, y0 + 13, trimZ, P_TIMBER_DARK, 'wood');
        // Recessed warm interior window glow core (connected to bottom sill & top lintel via mullion)
        paintBox(g, cx - 3, y0, glowZ, cx + 3, y0 + 11, glowZ + (isSouth ? 0 : 0), P_AMBER_GLOW, 'emissive_glow');
        paintBox(g, cx, y0, glowZ, cx, y0 + 13, trimZ, P_TIMBER_DARK, 'wood');
    };

    const carveXWindow = (xWall, y0, cz, isEast) => {
        const xIn = isEast ? xWall - 4 : xWall + 1;
        const xOut = isEast ? xWall : xWall + 4;
        const glowX = isEast ? xWall - 2 : xWall + 2;
        const trimX = isEast ? xWall + 1 : xWall - 1;
        clearBox(g, Math.min(xIn, xOut), y0, cz - 6, Math.max(xIn, xOut), y0 + 13, cz + 6);
        paintBox(g, Math.min(xWall, trimX), y0 - 2, cz - 7, Math.max(xWall, trimX), y0 - 1, cz + 7, P_QUOIN, 'stone');
        paintBox(g, Math.min(xWall, trimX), y0 + 14, cz - 7, Math.max(xWall, trimX), y0 + 15, cz + 7, P_QUOIN, 'stone');
        // Side shutters
        paintBox(g, trimX, y0, cz - 10, trimX, y0 + 13, cz - 7, P_TIMBER_DARK, 'wood');
        paintBox(g, trimX, y0, cz + 7, trimX, y0 + 13, cz + 10, P_TIMBER_DARK, 'wood');
        // Warm recessed glow (2-voxel thick, anchored to sill & lintel via dark mullion)
        paintBox(g, isEast ? glowX - 1 : glowX, y0, cz - 4, isEast ? glowX : glowX + 1, y0 + 12, cz + 4, P_AMBER_GLOW, 'emissive_glow');
        paintBox(g, trimX, y0, cz, trimX, y0 + 13, cz, P_TIMBER_DARK, 'wood');
    };

    // South (+Z) windows
    carveZWindow(34, 12, 88, true);
    carveZWindow(97, 12, 88, true);
    carveZWindow(34, 43, 88, true);
    carveZWindow(65, 43, 88, true);
    carveZWindow(97, 43, 88, true);
    // North (-Z) windows
    carveZWindow(97, 12, 16, false);
    carveZWindow(32, 43, 16, false);
    carveZWindow(97, 43, 16, false);
    // West (-X) & East (+X) windows
    carveXWindow(14, 12, 52, false);
    carveXWindow(14, 43, 52, false);
    carveXWindow(117, 12, 52, true);
    carveXWindow(117, 43, 52, true);

    // =========================================================================
    // 8. STEEP DARK-SLATE GABLE ROOF, FROST-DUSTED EAVES, DORMERS & ATTIC GLOW
    // =========================================================================
    // Steep alpine gable roof running East-West (X = 10..121, Z = 12..92, Y = 64..98)
    for (let step = 0; step <= 34; step++) {
        const y = 64 + step;
        const z0 = 12 + step;
        const z1 = 92 - step;
        if (z0 > z1) break;
        const isFrostEave = (step <= 2 || step >= 32);
        const roofPainter = isFrostEave ? P_FROST_SLATE : ((step % 3 === 0) ? P_SLATE_MID : P_SLATE_DARK);
        // Roof slopes + solid gable walls at West (X = 14..17) & East (X = 114..117)
        paintBox(g, 10, y, z0, 121, y, z0 + 2, roofPainter, 'stone');
        paintBox(g, 10, y, z1 - 2, 121, y, z1, roofPainter, 'stone');
        if (z0 + 3 <= z1 - 3) {
            paintBox(g, 14, y, z0 + 3, 17, y, z1 - 3, P_PLASTER, 'stone');
            paintBox(g, 114, y, z0 + 3, 117, y, z1 - 3, P_PLASTER, 'stone');
        }
        // Timber bargeboards on East & West gable ends
        paintBox(g, 10, y, z0, 11, y, z0 + 1, P_TIMBER_DARK, 'wood');
        paintBox(g, 10, y, z1 - 1, 11, y, z1, P_TIMBER_DARK, 'wood');
        paintBox(g, 120, y, z0, 121, y, z0 + 1, P_TIMBER_DARK, 'wood');
        paintBox(g, 120, y, z1 - 1, 121, y, z1, P_TIMBER_DARK, 'wood');
    }
    // Bronze ridge cresting & weathervane pedestal (Y = 98..99)
    paintBox(g, 10, 98, 51, 121, 98, 53, P_BRONZE_MID, 'metal');
    paintBox(g, 63, 98, 50, 68, 99, 54, P_BRONZE_BRIGHT, 'metal');

    // Glowing East (+X) & West (-X) Attic Gable Lancets (clearly visible in Side / Night +90°!)
    for (const isEast of [false, true]) {
        const gx = isEast ? 116 : 14;
        paintBox(g, gx, 70, 48, gx + 1, 79, 56, P_TIMBER_DARK, 'wood');
        paintBox(g, gx, 71, 49, gx + 1, 78, 55, P_AMBER_GLOW, 'emissive_glow');
        paintBox(g, gx, 71, 52, gx + 1, 78, 52, P_TIMBER_DARK, 'wood');
    }

    // Twin Front (+Z) & Twin Rear (-Z) Gabled Dormers with glowing panes (X = 30..42, 89..101)
    for (const dcx of [36, 95]) {
        // Front (+Z) dormer
        paintBox(g, dcx - 6, 68, 76, dcx + 6, 80, 86, P_TIMBER_DARK, 'wood');
        paintBox(g, dcx - 4, 70, 84, dcx + 4, 78, 86, P_AMBER_GLOW, 'emissive_glow');
        paintBox(g, dcx, 70, 85, dcx, 78, 86, P_TIMBER_DARK, 'wood');
        for (let s = 0; s <= 6; s++) {
            paintBox(g, dcx - 7 + s, 81 + s, 74, dcx + 7 - s, 81 + s, 88, s >= 5 ? P_FROST_SLATE : P_SLATE_DARK, 'stone');
        }
        // Rear (-Z) dormer
        paintBox(g, dcx - 6, 68, 18, dcx + 6, 80, 28, P_TIMBER_DARK, 'wood');
        paintBox(g, dcx - 4, 70, 18, dcx + 4, 78, 20, P_AMBER_GLOW, 'emissive_glow');
        paintBox(g, dcx, 70, 18, dcx, 78, 19, P_TIMBER_DARK, 'wood');
        for (let s = 0; s <= 6; s++) {
            paintBox(g, dcx - 7 + s, 81 + s, 16, dcx + 7 - s, 81 + s, 30, s >= 5 ? P_FROST_SLATE : P_SLATE_DARK, 'stone');
        }
    }

    // =========================================================================
    // 9. BRONZE WIND-LANTERNS ON ALL 4 FACADES (BRIGHT NIGHT VISIBILITY!)
    // =========================================================================
    // South (+Z) porch lanterns flanking entry arch & portal
    addLantern(g, 46, 20, 103, 'z', 1);
    addLantern(g, 82, 20, 103, 'z', 1);
    addLantern(g, 50, 22, 89, 'z', 1);
    addLantern(g, 78, 22, 89, 'z', 1);
    // North (-Z) rear door & chimney flank lanterns
    addLantern(g, 18, 20, 12, 'z', -1);
    addLantern(g, 84, 20, 12, 'z', -1);
    // East (+X) & West (-X) side facade twin bronze wind-lanterns (high visibility in Side / Night +90°!)
    addLantern(g, 119, 22, 34, 'x', 1);
    addLantern(g, 119, 22, 68, 'x', 1);
    addLantern(g, 119, 52, 34, 'x', 1);
    addLantern(g, 119, 52, 68, 'x', 1);
    addLantern(g, 10, 22, 34, 'x', -1);
    addLantern(g, 10, 22, 68, 'x', -1);
    addLantern(g, 10, 52, 34, 'x', -1);
    addLantern(g, 10, 52, 68, 'x', -1);

    // =========================================================================
    // 10. GROUNDED INTERIOR HEARTH BENCH & UPPER WINTER CHEST
    // =========================================================================
    paintBox(g, 100, 34, 40, 108, 41, 48, P_TIMBER_DARK, 'wood');
    paintBox(g, 100, 41, 40, 108, 42, 48, P_BRONZE_MID, 'metal');
    paintBox(g, 100, 38, 43, 100, 39, 45, P_BRONZE_BRIGHT, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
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
    attachKineticChild(handle, DOOR_LEFT_NODE, doorLeftGrid, [wx(53), wy(FLOOR1), wz(90)], [wx(54), wy(FLOOR1), wz(88)], lodLevel, -1.25);
    attachKineticChild(handle, DOOR_RIGHT_NODE, doorRightGrid, [wx(78), wy(FLOOR1), wz(90)], [wx(77), wy(FLOOR1), wz(88)], lodLevel, 1.25);
    attachKineticChild(handle, WEATHERVANE_NODE, vaneGrid, [wx(65.5), wy(99), wz(52)], [wx(65.5), wy(99), wz(52)], lodLevel, 0);
    attachKineticChild(handle, STORMBELL_NODE, bellGrid, [wx(88), wy(20), wz(101)], [wx(88), wy(27), wz(101)], lodLevel, 0);

    return handle;
}

export const buildVisual = build;
export default build;
