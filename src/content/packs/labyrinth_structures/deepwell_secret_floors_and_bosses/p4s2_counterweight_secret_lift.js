/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_counterweight_secret_lift.js
 * Phase 4 (Wave P4B33) Building Upgrade:
 * `c9_dws_str_counterweight_secret_lift` (古老配重秘梯 / Counterweight Masonry Secret Lift).
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_counterweight_secret_lift';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_str_counterweight_secret_lift',
    name: '古老配重秘梯',
    nameEn: 'Counterweight Masonry Secret Lift',
    lore: '嵌在双层夹墙内的砂袋石锤配重木踏梯，往铜斗注入两壶暗河水即可令暗梯缓缓下放接通下层回廊。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_counterweight_lift',
    tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'counterweight_lift', 'vertical_bypass']),
});

const VS = 0.1;
const GRID_W = 112;
const GRID_H = 94;
const GRID_D = 92;

// Exact occupied footprint envelope: X = 8..103 (9.6m), Z = 8..83 (7.6m)
const ENV_X0 = 8;
const ENV_X1 = 103;
const ENV_Z0 = 8;
const ENV_Z1 = 83;
const BODY_X0 = 14;
const BODY_X1 = 97;
const BODY_Z0 = 14;
const BODY_Z1 = 76;
const GRADE = 0;
const FLOOR1 = 5;
const PLATE = 64;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 46.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const CAGE_NODE = 'lift_cage_carriage';
const CW_NODE = 'lift_counterweight_block';
const PULLEY_NODE = 'lift_crown_pulley_gear';

const PALETTE = Object.freeze({
    basaltDark: 0x33363d,
    basaltMid: 0x4c515c,
    limestoneLight: 0x727885,
    stoneTrim: 0x939aa6,
    mossDamp: 0x455848,
    ironDark: 0x1f2228,
    ironMid: 0x3a404c,
    ironRivet: 0x616978,
    bronzeGear: 0xc69844,
    bronzeDark: 0x856025,
    copperHopper: 0xb86d3b,
    timberDark: 0x3e2a1d,
    timberDeck: 0x684830,
    slateDark: 0x2c3440,
    slateEdge: 0x424e5e,
    bannerIndigo: 0x2b3c61,
    lampAmber: 0xffba4d,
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
    shortName: 'counterweight_secret_lift',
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
        x: wx(55.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((26 * VS).toFixed(4)),
        heightMeters: Number((28 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'deepwell_lift_boarding_hall',
            name: '深井配重秘梯登梯厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(20),
                maxX: wx(91),
                minZ: wz(20),
                maxZ: wz(70),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_counterweight_lift',
    storageProfile: Object.freeze({
        kind: 'lift_maintenance_chest',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_lift_door', '南侧升降梯登梯拱门', [wx(55.5), wy(FLOOR1), wz(81)], [wx(55.5), wy(FLOOR1), wz(76)], [wx(55.5), wy(FLOOR1), wz(66)]),
        makeSocket('sock_lift_carriage', '铁木吊笼梯厢甲板', [wx(55.5), wy(FLOOR1), wz(62)], [wx(55.5), wy(14), wz(45)], [wx(55.5), wy(FLOOR1), wz(66)], CAGE_NODE),
        makeSocket('sock_counterweight_block', '西井配重石锤与水斗', [wx(36), wy(FLOOR1), wz(58)], [wx(28), wy(34), wz(45)], [wx(38), wy(FLOOR1), wz(62)], CW_NODE),
        makeSocket('sock_crown_pulley', '顶层黄铜滑轮大齿轮', [wx(55.5), wy(FLOOR1), wz(60)], [wx(55.5), wy(75), wz(45)], [wx(55.5), wy(FLOOR1), wz(64)], PULLEY_NODE),
        makeSocket('sock_brake_console', '东侧青铜棘轮制动操纵台', [wx(76), wy(FLOOR1), wz(50)], [wx(82), wy(13), wz(45)], [wx(74), wy(FLOOR1), wz(54)]),
        makeSocket('sock_operator_stool', '东侧值守木凳', [wx(76), wy(FLOOR1), wz(36)], [wx(82), wy(9), wz(32)], [wx(74), wy(FLOOR1), wz(38)]),
        makeSocket('sock_maintenance_chest', '东侧机修储物箱', [wx(76), wy(FLOOR1), wz(26)], [wx(84), wy(11), wz(24)], [wx(74), wy(FLOOR1), wz(28)]),
        makeSocket('sock_seepage_sump', '东南井底暗河渗水集水池', [wx(90), wy(FLOOR1), wz(78)], [wx(90), wy(6), wz(74)], [wx(90), wy(FLOOR1), wz(80)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: CAGE_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 2.4,
        speed: 0.55,
        pivot: Object.freeze([wx(55.5), wy(6), wz(45)]),
    }),
    Object.freeze({
        node: CW_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: -2.4,
        speed: 0.55,
        pivot: Object.freeze([wx(28), wy(34), wz(45)]),
    }),
    Object.freeze({
        node: PULLEY_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 0.72,
        pivot: Object.freeze([wx(55.5), wy(75), wz(45)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_lift_boarding',
            kind: 'door',
            socket: 'sock_lift_door',
            at: Object.freeze([wx(55.5), wy(18), wz(76)]),
        }),
        Object.freeze({
            id: 'control_lift_carriage',
            kind: 'control',
            socket: 'sock_lift_carriage',
            node: CAGE_NODE,
            at: Object.freeze([wx(55.5), wy(14), wz(45)]),
        }),
        Object.freeze({
            id: 'control_counterweight_ballast',
            kind: 'control',
            socket: 'sock_counterweight_block',
            node: CW_NODE,
            at: Object.freeze([wx(28), wy(34), wz(45)]),
        }),
        Object.freeze({
            id: 'control_crown_pulley',
            kind: 'control',
            socket: 'sock_crown_pulley',
            node: PULLEY_NODE,
            at: Object.freeze([wx(55.5), wy(75), wz(45)]),
        }),
        Object.freeze({
            id: 'station_brake_console',
            kind: 'station',
            domain: 'engineering',
            socket: 'sock_brake_console',
            at: Object.freeze([wx(82), wy(13), wz(45)]),
        }),
        Object.freeze({
            id: 'seat_operator_stool',
            kind: 'seat',
            socket: 'sock_operator_stool',
            at: Object.freeze([wx(82), wy(9), wz(32)]),
        }),
        Object.freeze({
            id: 'storage_maintenance_chest',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['gear', 'oil', 'rope', 'tool']),
            socket: 'sock_maintenance_chest',
            at: Object.freeze([wx(84), wy(11), wz(24)]),
        }),
        Object.freeze({
            id: 'water_seepage_sump',
            kind: 'water',
            socket: 'sock_seepage_sump',
            at: Object.freeze([wx(90), wy(5), wz(69)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // South (+Z) upper shaft inspection windows (strictly above portal y = 35)
    Object.freeze({ position: Object.freeze([wx(28), wy(46), wz(75)]), size: Object.freeze([0.85, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(55.5), wy(48), wz(75)]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(83), wy(46), wz(75)]), size: Object.freeze([0.85, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    // North (-Z) rear depth-gauge shaft windows
    Object.freeze({ position: Object.freeze([wx(36), wy(26), wz(15)]), size: Object.freeze([0.9, 1.3]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(75), wy(26), wz(15)]), size: Object.freeze([0.9, 1.3]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(55.5), wy(48), wz(15)]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    // West (-X) counterweight viewing slits & East (+X) operator alcove windows
    Object.freeze({ position: Object.freeze([wx(15), wy(28), wz(45)]), size: Object.freeze([0.85, 1.6]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(15), wy(48), wz(45)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(96), wy(26), wz(45)]), size: Object.freeze([0.9, 1.3]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xf4c878, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(96), wy(48), wz(45)]), size: Object.freeze([0.9, 1.2]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9ec4d6, opacity: 0.44 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(35), wy(41), wz(77.4)]), size: Object.freeze([0.85, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerIndigo, pin: 'top', amplitude: 0.07, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([wx(76), wy(41), wz(77.4)]), size: Object.freeze([0.85, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerIndigo, pin: 'top', amplitude: 0.07, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([wx(36), wy(41), wz(12.8)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerIndigo, pin: 'top', amplitude: 0.07, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([wx(75), wy(41), wz(12.8)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerIndigo, pin: 'top', amplitude: 0.07, phase: 3.1 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'lift_shaft_seepage_sump',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(81) - 0.05).toFixed(4)), Number((wz(64) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(99) + 0.05).toFixed(4)), Number((wz(64) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(99) + 0.05).toFixed(4)), Number((wz(74) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(81) - 0.05).toFixed(4)), Number((wz(74) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.48,
            rimY: 0.7,
            waveM: 0.025,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'ballast_overflow_spout',
            kind: 'pour',
            source: Object.freeze([wx(82), 1.65, wz(69)]),
            receiver: 'lift_shaft_seepage_sump',
            landingXZ: Object.freeze([wx(88), wz(69)]),
            widthM: 0.14,
        }),
    ]),
});

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function shaftStoneTone(x, y, z, allowMoss = false) {
    const course = Math.floor(y / 3);
    const bx = Math.floor((x + (course & 1) * 3) / 6);
    const bz = Math.floor((z + (course & 1) * 3) / 6);
    const h = hash3(bx, course, bz);
    if (allowMoss && y <= 14 && h < 30) return PALETTE.mossDamp;
    if (h < 82) return PALETTE.basaltDark;
    if (h < 200) return PALETTE.basaltMid;
    return PALETTE.limestoneLight;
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

function buildLiftCageGrid() {
    const sx = 24;
    const sy = 26;
    const sz = 22;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    // Timber deck floor & iron perimeter chassis
    paintBox(sub, 0, 0, 0, sx - 1, 1, sz - 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 1, 1, 1, sx - 2, 1, sz - 2, 'wood', PALETTE.timberDeck, 'wood');
    // Four iron corner posts + top crosshead yoke
    for (const [px, pz] of [[0, 0], [sx - 2, 0], [0, sz - 2], [sx - 2, sz - 2]]) {
        paintBox(sub, px, 2, pz, px + 1, sy - 1, pz + 1, 'metal', PALETTE.ironMid, 'metal');
    }
    paintBox(sub, 0, sy - 2, 0, sx - 1, sy - 1, 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 0, sy - 2, sz - 2, sx - 1, sy - 1, sz - 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 0, sy - 2, 0, 1, sy - 1, sz - 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, sx - 2, sy - 2, 0, sx - 1, sy - 1, sz - 1, 'metal', PALETTE.ironDark, 'metal');
    paintBox(sub, 0, sy - 2, 9, sx - 1, sy - 1, 12, 'metal', PALETTE.bronzeGear, 'metal');
    // Waist railings on west, east, and rear sides (south +Z open for boarding)
    paintBox(sub, 0, 9, 0, sx - 1, 10, 1, 'metal', PALETTE.ironRivet, 'metal');
    paintBox(sub, 0, 9, 0, 1, 10, sz - 1, 'metal', PALETTE.ironRivet, 'metal');
    paintBox(sub, sx - 2, 9, 0, sx - 1, 10, sz - 1, 'metal', PALETTE.ironRivet, 'metal');
    // Overhead cage lantern core (emissive_glow 4x3x4, anchored to top yoke)
    paintBox(sub, 10, sy - 5, 9, 13, sy - 3, 12, 'emissive_glow', PALETTE.lampAmber, 'emissive_glow');
    return sub;
}

function buildCounterweightGrid() {
    const sx = 12;
    const sy = 16;
    const sz = 12;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 1, 0, 1, sx - 2, 11, sz - 2, 'stone', PALETTE.basaltDark, 'stone');
    paintBox(sub, 0, 2, 0, sx - 1, 3, sz - 1, 'metal', PALETTE.ironMid, 'metal');
    paintBox(sub, 0, 9, 0, sx - 1, 10, sz - 1, 'metal', PALETTE.ironMid, 'metal');
    // Top copper darkriver water-ballast hopper
    paintBox(sub, 2, 12, 2, sx - 3, 15, sz - 3, 'metal', PALETTE.copperHopper, 'metal');
    paintBox(sub, 4, 14, 4, 7, 15, 7, 'metal', PALETTE.bronzeGear, 'metal');
    return sub;
}

function buildCrownPulleyGrid() {
    const sx = 18;
    const sy = 18;
    const sz = 8;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 8.5;
    for (let x = 0; x < sx; x++) {
        for (let y = 0; y < sy; y++) {
            const dx = x - c;
            const dy = y - c;
            const r = Math.hypot(dx, dy);
            if (r <= 2.4) {
                paintBox(sub, x, y, 0, x, y, sz - 1, 'metal', PALETTE.ironDark, 'metal');
            } else if (r >= 6.0 && r <= 8.2) {
                paintBox(sub, x, y, 1, x, y, 2, 'metal', PALETTE.bronzeGear, 'metal');
                paintBox(sub, x, y, 5, x, y, 6, 'metal', PALETTE.bronzeGear, 'metal');
                paintBox(sub, x, y, 3, x, y, 4, 'metal', PALETTE.bronzeDark, 'metal');
            } else if (r < 6.0 && (Math.abs(dx) < 1.1 || Math.abs(dy) < 1.1)) {
                paintBox(sub, x, y, 2, x, y, 5, 'metal', PALETTE.bronzeGear, 'metal');
            }
        }
    }
    for (let k = 0; k < 12; k++) {
        const ang = (k * Math.PI) / 6;
        const tx = Math.round(c + Math.cos(ang) * 8.3);
        const ty = Math.round(c + Math.sin(ang) * 8.3);
        if (tx >= 0 && tx < sx && ty >= 0 && ty < sy) {
            paintBox(sub, tx, ty, 1, tx, ty, 2, 'metal', PALETTE.bronzeDark, 'metal');
            paintBox(sub, tx, ty, 5, tx, ty, 6, 'metal', PALETTE.bronzeDark, 'metal');
        }
    }
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.54,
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

    // 1. Grounded basalt & limestone landing plinth (y = 0..4, X = 8..103, Z = 12..78)
    paintBox(g, 8, 0, 12, 103, 4, 78, 'stone', (x, y, z) =>
        y === 4 && (x === 8 || x === 103 || z === 12 || z === 78) ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true),
        'stone',
    );
    // South boarding stairs (z = 78..83) & North buttress apron (z = 8..12)
    paintBox(g, 38, 0, 78, 73, 3, 81, 'stone', (x, y, z) => shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 38, 0, 81, 73, 1, 83, 'stone', (x, y, z) => shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 38, 0, 8, 73, 3, 12, 'stone', (x, y, z) => shaftStoneTone(x, y, z, true), 'stone');

    // 2. Monumental Twin-Pier Lift Shaft Masonry Shell (X = 14..97, Z = 14..76, Y = 5..64)
    paintBox(g, BODY_X0, 5, BODY_Z0, BODY_X1, 64, BODY_Z1, 'stone', (x, y, z) => {
        if (y === 5 || y === 6 || y === 34 || y === 63 || y === 64) return PALETTE.stoneTrim;
        if (y === 20 || y === 48) return PALETTE.basaltDark;
        return shaftStoneTone(x, y, z, y < 14);
    }, 'stone');

    // Hollow walkable boarding hall & full-height lift/counterweight shaft (X = 20..91, Z = 20..70, Y = 5..61)
    clearBox(g, 20, 5, 20, 91, 61, 70);
    // Interior flagstone landing floor (y = 4) with inlaid bronze threshold stripes
    paintBox(g, 20, 4, 20, 91, 4, 70, 'stone', (x, y, z) =>
        ((x + z) & 3) === 0 ? PALETTE.basaltDark : PALETTE.basaltMid,
        'stone',
    );
    paintBox(g, 42, 4, 58, 69, 4, 59, 'metal', PALETTE.bronzeGear, 'metal');

    // 3. Unobstructed South Boarding Portal (+Z, X = 42..69, Y = 5..35, Z = 70..78)
    clearBox(g, 42, 5, 70, 69, 35, 78);
    paintBox(g, 39, 5, 76, 41, 37, 78, 'stone', PALETTE.stoneTrim, 'stone');
    paintBox(g, 70, 5, 76, 72, 37, 78, 'stone', PALETTE.stoneTrim, 'stone');
    paintBox(g, 39, 36, 76, 72, 39, 78, 'stone', PALETTE.stoneTrim, 'stone');
    paintBox(g, 40, 36, 78, 71, 37, 78, 'metal', PALETTE.bronzeGear, 'metal');
    // Floor-indicator rune beacon embedded in portal lintel (emissive_rune 4x2x2)
    paintBox(g, 54, 37, 77, 57, 38, 78, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');

    // 4. Vertical Bronze Guide Rails & Floor-Indicator Rune Pillars inside shaft
    for (const gx of [38, 72]) {
        paintBox(g, gx, 5, 44, gx + 1, 61, 46, 'metal', PALETTE.bronzeDark, 'metal');
        paintBox(g, gx, 14, 47, gx + 1, 16, 48, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');
        paintBox(g, gx, 38, 47, gx + 1, 40, 48, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');
    }
    // West counterweight vertical iron guide rails
    paintBox(g, 20, 5, 44, 21, 61, 46, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 35, 5, 44, 36, 61, 46, 'metal', PALETTE.ironMid, 'metal');

    // 5. East Operator Alcove Furnishings (lever-brake console, stool, maintenance chest)
    paintBox(g, 79, 5, 41, 87, 13, 49, 'stone', PALETTE.basaltDark, 'stone');
    paintBox(g, 80, 14, 42, 86, 15, 48, 'metal', PALETTE.bronzeGear, 'metal');
    paintBox(g, 81, 14, 44, 83, 15, 46, 'emissive_rune', PALETTE.runeCyan, 'emissive_rune');
    paintBox(g, 85, 16, 45, 86, 22, 46, 'metal', PALETTE.ironRivet, 'metal');
    // Operator oak stool
    paintBox(g, 80, 5, 30, 84, 9, 34, 'wood', PALETTE.timberDeck, 'wood');
    // 16-slot Maintenance Tool & Ballast Chest
    paintBox(g, 80, 5, 21, 89, 12, 27, 'wood', PALETTE.timberDark, 'wood');
    paintBox(g, 80, 12, 21, 89, 13, 27, 'metal', PALETTE.ironMid, 'metal');
    paintBox(g, 83, 10, 27, 86, 11, 27, 'metal', PALETTE.bronzeGear, 'metal');

    // 6. Window Embrasures across all 4 facades (matching 10 glassPanes)
    for (const cx of [28, 83]) {
        clearBox(g, cx - 3, 40, 72, cx + 3, 52, 76);
        paintBox(g, cx - 4, 39, 75, cx + 4, 39, 77, 'stone', PALETTE.stoneTrim, 'stone');
    }
    clearBox(g, 49, 43, 72, 62, 54, 76);
    paintBox(g, 48, 42, 75, 63, 42, 77, 'stone', PALETTE.stoneTrim, 'stone');

    for (const cx of [36, 75]) {
        clearBox(g, cx - 3, 20, 14, cx + 3, 32, 18);
        paintBox(g, cx - 4, 19, 13, cx + 4, 19, 15, 'stone', PALETTE.stoneTrim, 'stone');
    }
    clearBox(g, 49, 43, 14, 62, 54, 18);
    paintBox(g, 48, 42, 13, 63, 42, 15, 'stone', PALETTE.stoneTrim, 'stone');

    clearBox(g, 14, 21, 41, 18, 35, 49);
    clearBox(g, 14, 42, 41, 18, 54, 49);
    clearBox(g, 93, 20, 41, 97, 32, 49);
    clearBox(g, 93, 42, 41, 97, 54, 49);

    // 7. Corner & Flank Stepped Buttresses (grounded to plinth)
    const buttresses = [
        [10, 15, 73, 78],
        [96, 101, 73, 78],
        [10, 15, 12, 17],
        [96, 101, 12, 17],
        [10, 14, 28, 33],
        [10, 14, 57, 62],
        [97, 101, 28, 33],
        [97, 101, 55, 60],
    ];
    for (const [bx0, bx1, bz0, bz1] of buttresses) {
        paintBox(g, bx0, 5, bz0, bx1, 34, bz1, 'stone', (x, y, z) => shaftStoneTone(x, y, z, y < 14), 'stone');
        paintBox(g, bx0, 35, bz0, bx1, 36, bz1, 'stone', PALETTE.stoneTrim, 'stone');
        paintBox(g, bx0 + 1, 37, bz0 + 1, bx1 - 1, 58, bz1 - 1, 'stone', (x, y, z) => shaftStoneTone(x, y, z, false), 'stone');
        paintBox(g, bx0 + 1, 59, bz0 + 1, bx1 - 1, 60, bz1 - 1, 'stone', PALETTE.stoneTrim, 'stone');
    }

    // 8. Overhead Crown Pulley Gantry House & Stepped Slate Pitch Roof (y = 64..93)
    paintBox(g, 12, 64, 12, 99, 65, 78, 'stone', PALETTE.stoneTrim, 'stone');
    // Open crown pulley machine loft (x = 22..89, z = 22..68, y = 66..78)
    paintBox(g, 22, 66, 22, 89, 78, 68, 'stone', (x, y, z) => shaftStoneTone(x, y, z, false), 'stone');
    clearBox(g, 26, 66, 26, 85, 77, 64);
    // Open front & rear pulley arches so the bronze crown gear is visible
    clearBox(g, 42, 66, 64, 69, 76, 68);
    clearBox(g, 42, 66, 22, 69, 76, 26);
    // Heavy timber & iron axle bridge supporting pulley
    paintBox(g, 22, 74, 44, 89, 76, 46, 'metal', PALETTE.ironDark, 'metal');
    for (const tx of [22, 40, 71, 89]) {
        paintBox(g, tx, 66, 67, tx + 1, 78, 68, 'wood', PALETTE.timberDark, 'wood');
        paintBox(g, tx, 66, 22, tx + 1, 78, 23, 'wood', PALETTE.timberDark, 'wood');
    }
    // Stepped dark slate gable roof (y = 79..90, 1-voxel overlap per step)
    for (let step = 0; step <= 11; step++) {
        const y = 79 + step;
        const z0 = 20 + step * 2;
        const z1 = 70 - step * 2;
        if (z0 > z1) break;
        const x0 = 20;
        const x1 = 91;
        paintBox(g, x0, y, z0, x1, y, z1, 'slate', (px, py, pz) =>
            (pz === z0 || pz === z1 || px === x0 || px === x1) ? PALETTE.slateEdge : PALETTE.slateDark,
            'slate',
        );
    }
    paintBox(g, 20, 91, 44, 91, 91, 46, 'metal', PALETTE.ironDark, 'metal');
    for (const fx of [24, 55, 87]) {
        paintBox(g, fx, 92, 45, fx + 1, 93, 45, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 9. Banner Mounting Crossbars (south & north facades)
    for (const bx of [35, 76]) {
        paintBox(g, bx - 4, 50, 76, bx + 4, 51, 78, 'metal', PALETTE.bronzeGear, 'metal');
    }
    for (const bx of [36, 75]) {
        paintBox(g, bx - 4, 50, 12, bx + 4, 51, 14, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 10. Four Wrought-Iron Wall Boarding Lanterns (emissive_glow 3x3x3)
    const lanterns = [
        [36, 26, 78, 76, 79],
        [73, 26, 78, 76, 79],
        [42, 26, 11, 11, 14],
        [67, 26, 11, 11, 14],
    ];
    for (const [lx, ly, lz, bz0, bz1] of lanterns) {
        paintBox(g, lx, ly - 2, bz0, lx + 2, ly - 1, bz1, 'metal', PALETTE.ironDark, 'metal');
        paintBox(g, lx, ly, lz, lx + 2, ly + 2, lz + 2, 'emissive_glow', PALETTE.lampAmber, 'emissive_glow');
        paintBox(g, lx, ly + 3, lz, lx + 2, ly + 3, lz + 2, 'metal', PALETTE.bronzeGear, 'metal');
    }

    // 11. Front-East Dry-Masonry Seepage Sump Basin (x = 79..101, z = 62..76, zero baked water)
    paintBox(g, 79, 0, 62, 101, 1, 76, 'stone', (x, y, z) => shaftStoneTone(x, y, z, true), 'stone');
    clearBox(g, 81, 2, 64, 99, 6, 74);
    paintBox(g, 79, 2, 62, 80, 6, 76, 'stone', (x, y, z) => y === 6 ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 100, 2, 62, 101, 6, 76, 'stone', (x, y, z) => y === 6 ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 79, 2, 62, 101, 6, 63, 'stone', (x, y, z) => y === 6 ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true), 'stone');
    paintBox(g, 79, 2, 75, 101, 6, 76, 'stone', (x, y, z) => y === 6 ? PALETTE.stoneTrim : shaftStoneTone(x, y, z, true), 'stone');
    // Bronze ballast overflow spout on east wall (x = 78..83, y = 16..18, z = 68..70)
    paintBox(g, 78, 16, 68, 83, 18, 70, 'metal', PALETTE.copperHopper, 'metal');
    paintBox(g, 78, 15, 67, 80, 19, 71, 'metal', PALETTE.bronzeDark, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const cageGrid = buildLiftCageGrid();
    const cwGrid = buildCounterweightGrid();
    const pulleyGrid = buildCrownPulleyGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(cageGrid, CAGE_NODE);
    effectiveCtx?.inspectGrid?.(cwGrid, CW_NODE);
    effectiveCtx?.inspectGrid?.(pulleyGrid, PULLEY_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.82,
        metalness: 0.24,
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

    attachKineticChild(handle, CAGE_NODE, cageGrid, [wx(55.5), wy(6), wz(45)], [wx(55.5), wy(6), wz(45)], lodLevel);
    attachKineticChild(handle, CW_NODE, cwGrid, [wx(28), wy(34), wz(45)], [wx(28), wy(34), wz(45)], lodLevel);
    attachKineticChild(handle, PULLEY_NODE, pulleyGrid, [wx(55.5), wy(66), wz(45)], [wx(55.5), wy(75), wz(45)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
