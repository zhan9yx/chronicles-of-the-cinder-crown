/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_inverted_spire_span.js
 * Phase 4 (Wave P4B34) Building Upgrade:
 * `c9_dws_str_inverted_spire_span` (倒悬石塔断桥 / Inverted Cavern-Spire Broken Span).
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_inverted_spire_span';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_str_inverted_spire_span',
    name: '倒悬石塔断桥',
    nameEn: 'Inverted Cavern-Spire Broken Span',
    lore: '深渊巨洞半空伸向倒悬石笋塔尖的残缺石梁墩台，抛射抓钩铁索搭起临时绳桥即可登临悬空密藏室。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_inverted_spire_bridge',
    tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'inverted_spire', 'abyss_bridge']),
});

const VS = 0.1;
const GRID_W = 134;
const GRID_H = 96;
const GRID_D = 92;

// Exact occupied footprint envelope: X = 8..125 (11.8m), Z = 8..83 (7.6m)
const ENV_X0 = 8;
const ENV_X1 = 125;
const ENV_Z0 = 8;
const ENV_Z1 = 83;
const BODY_X0 = 14;
const BODY_X1 = 119;
const BODY_Z0 = 14;
const BODY_Z1 = 76;
const GRADE = 0;
const FLOOR1 = 7;
const PLATE = 60;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 67.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 46.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PENDULUM_NODE = 'spire_resonance_pendulum';
const ASTROLABE_NODE = 'spire_astrolabe_ring';
const WINCH_NODE = 'spire_grapple_winch';

const PALETTE = Object.freeze({
    basaltDeep: 0x20252e,
    basaltDark: 0x313845,
    basaltMid: 0x475060,
    basaltTrim: 0x7a8598,
    slateDark: 0x222d3d,
    slateLight: 0x384a63,
    bronzeDark: 0x5c4429,
    bronzeMid: 0x99733b,
    bronzeBright: 0xd6a64f,
    bronzePatina: 0x3b7d72,
    starStone: 0xc8ccd4,
    indigoBanner: 0x253b63,
    ironDark: 0x1d2129,
    timberDark: 0x3f2c1f,
    timberMid: 0x694832,
    starGlow: 0x52e5ff,
    amberLamp: 0xffc456,
});

// Pre-bound evaluated paint() surface painters (always invoked as fn(x, y, z) -> integer RGB)
const P_BASALT_DEEP = paint('ashlar', PALETTE.basaltDeep);
const P_BASALT_DARK = paint('ashlar', PALETTE.basaltDark);
const P_BASALT_MID = paint('ashlar', PALETTE.basaltMid);
const P_BASALT_TRIM = paint('ashlar', PALETTE.basaltTrim);
const P_SLATE_DARK = paint('tile', PALETTE.slateDark);
const P_SLATE_LIGHT = paint('tile', PALETTE.slateLight);
const P_BRONZE_DARK = paint('metal', PALETTE.bronzeDark);
const P_BRONZE_MID = paint('metal', PALETTE.bronzeMid);
const P_BRONZE_BRIGHT = paint('metal', PALETTE.bronzeBright);
const P_PATINA = paint('metal', PALETTE.bronzePatina);
const P_IRON_DARK = paint('metal', PALETTE.ironDark);
const P_TIMBER_DARK = paint('timber', PALETTE.timberDark);
const P_TIMBER_MID = paint('timber', PALETTE.timberMid);
const P_STAR_STONE = paint('plaster', PALETTE.starStone);
const P_STAR_GLOW = paint('metal', PALETTE.starGlow);
const P_AMBER_LAMP = paint('metal', PALETTE.amberLamp);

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
    shortName: 'inverted_spire_span',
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
        x: wx(66.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((22 * VS).toFixed(4)),
        heightMeters: Number((28 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'inverted_spire_bridge_gallery',
            name: '倒悬尖塔星仪长廊',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(20),
                maxX: wx(113),
                minZ: wz(24),
                maxZ: wz(66),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_inverted_spire_bridge',
    storageProfile: Object.freeze({
        kind: 'delver_expedition_chest',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_bridge_south', '南侧尖拱桥头主入口', [wx(66.5), wy(FLOOR1), wz(81)], [wx(66.5), wy(FLOOR1), wz(76)], [wx(66.5), wy(FLOOR1), wz(66)]),
        makeSocket('sock_resonance_pendulum', '倒悬尖塔共鸣摆锤', [wx(66.5), wy(FLOOR1), wz(58)], [wx(66.5), wy(25), wz(45.5)], [wx(66.5), wy(FLOOR1), wz(62)], PENDULUM_NODE),
        makeSocket('sock_astrolabe_ring', '倒垂晶尖黄铜星仪环', [wx(66.5), wy(FLOOR1), wz(58)], [wx(66.5), wy(36), wz(45.5)], [wx(66.5), wy(FLOOR1), wz(62)], ASTROLABE_NODE),
        makeSocket('sock_grapple_winch', '西塔抓钩铁索绞盘', [wx(32), wy(FLOOR1), wz(58)], [wx(26), wy(14), wz(58)], [wx(34), wy(FLOOR1), wz(62)], WINCH_NODE),
        makeSocket('sock_star_lectern', '东塔星象测绘台', [wx(98), wy(FLOOR1), wz(46)], [wx(105), wy(14), wz(46)], [wx(96), wy(FLOOR1), wz(50)]),
        makeSocket('sock_delver_bench', '西塔探险者歇脚石凳', [wx(32), wy(FLOOR1), wz(34)], [wx(26), wy(11), wz(32)], [wx(34), wy(FLOOR1), wz(38)]),
        makeSocket('sock_expedition_chest', '东塔密藏补给箱', [wx(98), wy(FLOOR1), wz(28)], [wx(105), wy(13), wz(26)], [wx(96), wy(FLOOR1), wz(32)]),
        makeSocket('sock_west_chasm_water', '西跨深渊暗河水道', [wx(42), wy(FLOOR1), wz(78)], [wx(42), wy(6), wz(74)], [wx(42), wy(FLOOR1), wz(80)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: PENDULUM_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.22,
        speed: 1.15,
        pivot: Object.freeze([wx(66.5), wy(37), wz(45.5)]),
    }),
    Object.freeze({
        node: ASTROLABE_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.65,
        pivot: Object.freeze([wx(66.5), wy(40), wz(45.5)]),
    }),
    Object.freeze({
        node: WINCH_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(26), wy(14), wz(58)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_bridge_south',
            kind: 'door',
            socket: 'sock_bridge_south',
            at: Object.freeze([wx(66.5), wy(20), wz(76)]),
        }),
        Object.freeze({
            id: 'control_resonance_pendulum',
            kind: 'control',
            socket: 'sock_resonance_pendulum',
            node: PENDULUM_NODE,
            at: Object.freeze([wx(66.5), wy(25), wz(45.5)]),
        }),
        Object.freeze({
            id: 'control_astrolabe_ring',
            kind: 'control',
            socket: 'sock_astrolabe_ring',
            node: ASTROLABE_NODE,
            at: Object.freeze([wx(66.5), wy(40), wz(45.5)]),
        }),
        Object.freeze({
            id: 'control_grapple_winch',
            kind: 'control',
            socket: 'sock_grapple_winch',
            node: WINCH_NODE,
            at: Object.freeze([wx(26), wy(14), wz(58)]),
        }),
        Object.freeze({
            id: 'station_star_lectern',
            kind: 'station',
            domain: 'astronomy',
            socket: 'sock_star_lectern',
            at: Object.freeze([wx(105), wy(14), wz(46)]),
        }),
        Object.freeze({
            id: 'seat_delver_bench',
            kind: 'seat',
            socket: 'sock_delver_bench',
            at: Object.freeze([wx(26), wy(11), wz(32)]),
        }),
        Object.freeze({
            id: 'storage_expedition_chest',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['relic', 'rope', 'crystal', 'supply']),
            socket: 'sock_expedition_chest',
            at: Object.freeze([wx(105), wy(13), wz(26)]),
        }),
        Object.freeze({
            id: 'water_west_chasm',
            kind: 'water',
            socket: 'sock_west_chasm_water',
            at: Object.freeze([wx(42), wy(5), wz(70)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // South (+Z) tower lancet windows + recessed bridge span arched windows
    Object.freeze({ position: Object.freeze([wx(24), wy(32), wz(75)]), size: Object.freeze([0.85, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(42), wy(31), wz(67)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ed4ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(91), wy(31), wz(67)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ed4ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(109), wy(32), wz(75)]), size: Object.freeze([0.85, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    // North (-Z) tower lancet windows + recessed bridge span arched windows
    Object.freeze({ position: Object.freeze([wx(24), wy(32), wz(15)]), size: Object.freeze([0.85, 1.8]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(42), wy(31), wz(23)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ed4ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(91), wy(31), wz(23)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ed4ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(109), wy(32), wz(15)]), size: Object.freeze([0.85, 1.8]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    // West (-X) & East (+X) bridgehead tower lancets (lower star-blue + upper amber belfry)
    Object.freeze({ position: Object.freeze([wx(15), wy(31), wz(45)]), size: Object.freeze([0.9, 1.9]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(15), wy(57), wz(45)]), size: Object.freeze([0.8, 1.3]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffcc70, opacity: 0.50 }),
    Object.freeze({ position: Object.freeze([wx(118), wy(31), wz(45)]), size: Object.freeze([0.9, 1.9]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x6ed4ff, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([wx(118), wy(57), wz(45)]), size: Object.freeze([0.8, 1.3]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffcc70, opacity: 0.50 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(51), wy(44), wz(77.4)]), size: Object.freeze([0.85, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.indigoBanner, pin: 'top', amplitude: 0.08, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([wx(82), wy(44), wz(77.4)]), size: Object.freeze([0.85, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.indigoBanner, pin: 'top', amplitude: 0.08, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([wx(51), wy(44), wz(12.8)]), size: Object.freeze([0.85, 2.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.indigoBanner, pin: 'top', amplitude: 0.08, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([wx(82), wy(44), wz(12.8)]), size: Object.freeze([0.85, 2.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.indigoBanner, pin: 'top', amplitude: 0.08, phase: 3.1 }),
    Object.freeze({ position: Object.freeze([wx(24), wy(58), wz(77.4)]), size: Object.freeze([0.8, 1.75]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bronzePatina, pin: 'top', amplitude: 0.07, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([wx(109), wy(58), wz(77.4)]), size: Object.freeze([0.8, 1.75]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bronzePatina, pin: 'top', amplitude: 0.07, phase: 2.6 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'west_chasm_channel',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(35) - 0.05).toFixed(4)), Number((wz(16) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(49) + 0.05).toFixed(4)), Number((wz(16) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(49) + 0.05).toFixed(4)), Number((wz(74) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(35) - 0.05).toFixed(4)), Number((wz(74) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.44,
            rimY: 0.65,
            waveM: 0.025,
        }),
        Object.freeze({
            id: 'east_chasm_channel',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(84) - 0.05).toFixed(4)), Number((wz(16) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(98) + 0.05).toFixed(4)), Number((wz(16) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(98) + 0.05).toFixed(4)), Number((wz(74) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(84) - 0.05).toFixed(4)), Number((wz(74) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.44,
            rimY: 0.65,
            waveM: 0.025,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'west_pier_cascade',
            kind: 'pour',
            source: Object.freeze([wx(34), 1.45, wz(71)]),
            receiver: 'west_chasm_channel',
            landingXZ: Object.freeze([wx(41), wz(71)]),
            widthM: 0.16,
        }),
        Object.freeze({
            id: 'east_pier_cascade',
            kind: 'pour',
            source: Object.freeze([wx(99), 1.45, wz(71)]),
            receiver: 'east_chasm_channel',
            landingXZ: Object.freeze([wx(92), wz(71)]),
            widthM: 0.16,
        }),
    ]),
});

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function deepwellStone(x, y, z) {
    const course = Math.floor(y / 4);
    const bx = Math.floor((x + (course & 1) * 3) / 6);
    const bz = Math.floor((z + (course & 1) * 3) / 6);
    const h = hash3(bx, course, bz);
    if (h < 78) return P_BASALT_DEEP(x, y, z);
    if (h < 185) return P_BASALT_DARK(x, y, z);
    return P_BASALT_MID(x, y, z);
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

function buildPendulumGrid() {
    const sx = 8;
    const sy = 12;
    const sz = 8;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 3, 6, 3, 4, 11, 4, P_IRON_DARK, 'metal');
    paintBox(sub, 2, 3, 2, 5, 6, 5, P_BRONZE_BRIGHT, 'metal');
    paintBox(sub, 1, 1, 1, 6, 3, 6, P_PATINA, 'metal');
    paintBox(sub, 2, 0, 2, 5, 2, 5, P_STAR_GLOW, 'emissive_rune');
    return sub;
}

function buildAstrolabeRingGrid() {
    const sx = 18;
    const sy = 8;
    const sz = 18;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 8.5;
    for (let x = 0; x < sx; x++) {
        for (let z = 0; z < sz; z++) {
            const r = Math.hypot(x - c, z - c);
            if (r >= 6.4 && r <= 8.2) {
                paintBox(sub, x, 3, z, x, 4, z, P_BRONZE_BRIGHT, 'metal');
            }
            if (r >= 4.2 && r <= 5.4 && (Math.abs(x - c) < 1.2 || Math.abs(z - c) < 1.2)) {
                paintBox(sub, x, 1, z, x, 6, z, P_BRONZE_MID, 'metal');
            }
        }
    }
    paintBox(sub, 7, 2, 7, 10, 5, 10, P_BRONZE_DARK, 'metal');
    return sub;
}

function buildGrappleWinchGrid() {
    const sx = 8;
    const sy = 10;
    const sz = 10;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 0, 4, 4, sx - 1, 5, 5, P_IRON_DARK, 'metal');
    const c = 4.5;
    for (let y = 0; y < sy; y++) {
        for (let z = 0; z < sz; z++) {
            const r = Math.hypot(y - c, z - c);
            if (r <= 4.3 && r >= 2.6) {
                paintBox(sub, 1, y, z, 2, y, z, P_BRONZE_BRIGHT, 'metal');
                paintBox(sub, 5, y, z, 6, y, z, P_BRONZE_BRIGHT, 'metal');
            }
            if (r <= 2.8) {
                paintBox(sub, 2, y, z, 5, y, z, P_TIMBER_MID, 'wood');
            }
        }
    }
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

    // =========================================================================
    // 1. GROUNDED ABYSSAL CHASM FLOOR & THREE MEGALITHIC BRIDGE PIERS (y = 0..6)
    // =========================================================================
    paintBox(g, 8, 0, 12, 125, 1, 78, P_BASALT_DEEP, 'stone');

    // West Pier (8..34), Central Star Dais Pier (50..83), East Pier (99..125)
    for (const [px0, px1] of [[8, 34], [50, 83], [99, 125]]) {
        paintBox(g, px0, 2, 12, px1, 5, 78, deepwellStone, 'stone');
        paintBox(g, px0, 6, 12, px1, 6, 78, P_BASALT_TRIM, 'stone');
    }

    // Chasm water channel retaining curbs along north (z = 12..15) & south (z = 75..78)
    // Dry cavities left completely empty at X = 35..49 & X = 84..98, Z = 16..74, Y = 2..5
    for (const [cx0, cx1] of [[35, 49], [84, 98]]) {
        paintBox(g, cx0, 2, 12, cx1, 6, 15, deepwellStone, 'stone');
        paintBox(g, cx0, 2, 75, cx1, 6, 78, deepwellStone, 'stone');
        // Bronze-capped water channel edge coping
        paintBox(g, cx0, 6, 15, cx1, 6, 15, P_PATINA, 'metal');
        paintBox(g, cx0, 6, 75, cx1, 6, 75, P_PATINA, 'metal');
        // Recessed arched bridge deck spanning across the dry chasm channels at Z = 22..68, Y = 6
        // Leaving front (Z = 69..74) and rear (Z = 16..21) chasm channels openly visible!
        paintBox(g, cx0, 6, 22, cx1, 6, 68, deepwellStone, 'stone');
        paintBox(g, cx0, 6, 22, cx1, 6, 23, P_BRONZE_MID, 'metal');
        paintBox(g, cx0, 6, 67, cx1, 6, 68, P_BRONZE_MID, 'metal');
    }

    // South (+Z, z = 78..83) & North (-Z, z = 8..12) bridgehead approach steps
    paintBox(g, 52, 0, 78, 81, 5, 80, deepwellStone, 'stone');
    paintBox(g, 52, 0, 80, 81, 3, 82, deepwellStone, 'stone');
    paintBox(g, 52, 0, 82, 81, 1, 83, P_BASALT_TRIM, 'stone');
    paintBox(g, 52, 0, 8, 81, 4, 12, deepwellStone, 'stone');
    // Flanking bronze step cheek-walls
    for (const sx of [52, 80]) {
        paintBox(g, sx, 2, 78, sx + 1, 6, 82, P_BASALT_TRIM, 'stone');
        paintBox(g, sx, 6, 78, sx + 1, 7, 81, P_BRONZE_MID, 'metal');
    }

    // =========================================================================
    // 2. ARCHITECTURAL MASSING: TWIN TOWERS + CENTRAL PAVILION + RECESSED BRIDGE SPANS
    // =========================================================================
    // 2A. West Bridgehead Gatehouse Tower (X = 14..33, Z = 14..76, Y = 7..74)
    // 2B. East Bridgehead Gatehouse Tower (X = 100..119, Z = 14..76, Y = 7..74)
    for (const [tx0, tx1] of [[14, 33], [100, 119]]) {
        paintBox(g, tx0, 7, 14, tx1, 74, 76, (x, y, z) => {
            if (y === 7 || y === 8 || y === 36 || y === 60 || y === 74) return P_BASALT_TRIM(x, y, z);
            if (y === 37 || y === 61 || y === 73) return P_BRONZE_MID(x, y, z);
            return deepwellStone(x, y, z);
        }, 'stone');
        // Hollow tower interior (connecting to bridge gallery)
        clearBox(g, tx0 + 4, 7, 20, tx1 - 4, 71, 70);
        // Crenellated tower parapet corner piers & bronze trim
        for (const cz of [14, 73]) {
            paintBox(g, tx0, 75, cz, tx0 + 3, 78, cz + 3, P_BASALT_TRIM, 'stone');
            paintBox(g, tx1 - 3, 75, cz, tx1, 78, cz + 3, P_BASALT_TRIM, 'stone');
            paintBox(g, tx0 + 1, 79, cz + 1, tx0 + 2, 80, cz + 2, P_BRONZE_BRIGHT, 'metal');
            paintBox(g, tx1 - 2, 79, cz + 1, tx1 - 1, 80, cz + 2, P_BRONZE_BRIGHT, 'metal');
        }
        // Stepped Slate & Verdigris-Bronze Pyramid Tower Spire (Y = 75..89, strictly 6-connected)
        for (let s = 0; s <= 12; s++) {
            const y = 75 + s;
            const ix = Math.floor(s * 0.65);
            const iz = Math.floor(s * 2.0);
            const x0 = tx0 + 1 + ix;
            const x1 = tx1 - 1 - ix;
            const z0 = 17 + iz;
            const z1 = 73 - iz;
            if (x0 > x1 || z0 > z1) break;
            const isPatinaBand = (s % 3 === 0);
            paintBox(
                g, x0, y, z0, x1, y, z1,
                isPatinaBand ? P_PATINA : (s % 2 === 0 ? P_SLATE_DARK : P_SLATE_LIGHT),
                isPatinaBand ? 'metal' : 'stone',
            );
        }
        const midX = Math.floor((tx0 + tx1) * 0.5);
        paintBox(g, midX - 1, 86, 44, midX + 2, 87, 47, P_PATINA, 'metal');
        paintBox(g, midX, 88, 45, midX + 1, 91, 46, P_BRONZE_BRIGHT, 'metal');
    }

    // 2C. Central Inverted-Spire Portal Pavilion (X = 50..83, Z = 14..76, Y = 7..60)
    paintBox(g, 50, 7, 14, 83, 60, 76, (x, y, z) => {
        if (y === 7 || y === 8 || y === 39 || y === 59 || y === 60) return P_BASALT_TRIM(x, y, z);
        if (y === 40 || y === 58) return P_BRONZE_MID(x, y, z);
        return deepwellStone(x, y, z);
    }, 'stone');
    clearBox(g, 54, 7, 20, 79, 56, 70);

    // 2D. Recessed Openwork Arched Bridge Spans (West X = 34..49, East X = 84..99, Z = 22..68, Y = 7..52)
    for (const [sx0, sx1] of [[34, 49], [84, 99]]) {
        paintBox(g, sx0, 7, 22, sx1, 52, 68, (x, y, z) => {
            if (y === 7 || y === 16 || y === 51 || y === 52) return P_BASALT_TRIM(x, y, z);
            if (y === 17 || y === 50) return P_PATINA(x, y, z);
            return deepwellStone(x, y, z);
        }, 'stone');
        // Hollow interior corridor connecting West Tower <-> Central Pavilion <-> East Tower
        clearBox(g, sx0 - 4, 7, 27, sx1 + 4, 47, 63);
        // Wide Gothic Arched Bridge Windows on South (z = 64..68) & North (z = 22..26)
        const midX = Math.floor((sx0 + sx1) * 0.5); // 41 or 91
        for (const wz0 of [22, 64]) {
            clearBox(g, midX - 4, 18, wz0, midX + 4, 38, wz0 + 4);
            clearBox(g, midX - 2, 39, wz0, midX + 2, 42, wz0 + 4);
            // Bronze arch framing & sill
            paintBox(g, midX - 5, 17, wz0, midX + 5, 18, wz0 + 4, P_BRONZE_MID, 'metal');
            paintBox(g, midX - 5, 18, wz0 === 64 ? 67 : 22, midX - 5, 40, wz0 === 64 ? 68 : 23, P_BRONZE_DARK, 'metal');
            paintBox(g, midX + 5, 18, wz0 === 64 ? 67 : 22, midX + 5, 40, wz0 === 64 ? 68 : 23, P_BRONZE_DARK, 'metal');
            // Hanging inverted crystal fang from the top of each bridge arch (emissive_rune 2x4x2, 6-connected to arch crown)
            const fz = wz0 === 64 ? 66 : 23;
            paintBox(g, midX - 1, 41, fz, midX + 1, 43, fz + 1, P_BRONZE_BRIGHT, 'metal');
            paintBox(g, midX, 37, fz, midX + 1, 40, fz + 1, P_STAR_GLOW, 'emissive_rune');
        }
        // Pitched Slate & Bronze Bridge Span Roof (Y = 53..60, Z = 22..68)
        for (let step = 0; step <= 7; step++) {
            const y = 53 + step;
            const z0 = 22 + step * 2;
            const z1 = 68 - step * 2;
            if (z0 > z1) break;
            paintBox(g, sx0, y, z0, sx1, y, z1, step === 7 ? P_BRONZE_BRIGHT : (step % 2 === 0 ? P_SLATE_DARK : P_SLATE_LIGHT), step === 7 ? 'metal' : 'stone');
        }
        // High Flying Buttress Arches linking Twin Towers to Central Spire Pavilion (Y = 54..66, Z = 43..48)
        for (let x = sx0; x <= sx1; x++) {
            const t = (x - sx0) / (sx1 - sx0); // 0..1
            const archY = Math.round(58 + 7 * Math.sin(t * Math.PI));
            paintBox(g, x, archY, 43, x, archY + 2, 48, P_BASALT_TRIM, 'stone');
            paintBox(g, x, archY + 3, 44, x, archY + 3, 47, P_BRONZE_MID, 'metal');
            // Vertical stone strut tying arch down to bridge roof ridge
            if (x === midX || x === midX + 1) {
                paintBox(g, x, 58, 44, x, archY, 47, P_BRONZE_DARK, 'metal');
            }
        }
    }

    // Interior star-pattern dais floor (y = 6) + central celestial rune core (4x2x4)
    paintBox(g, 20, 6, 24, 113, 6, 66, (x, y, z) =>
        ((x + z) & 3) === 0 ? P_BASALT_DEEP(x, y, z) : P_BASALT_MID(x, y, z),
        'stone',
    );
    for (let x = 57; x <= 76; x++) {
        for (let z = 36; z <= 55; z++) {
            const r = Math.hypot(x - 66.5, z - 45.5);
            if (r >= 6.8 && r <= 9.0) {
                g.set(x, 6, z, P_STAR_STONE(x, 6, z), 'stone');
            } else if (r >= 4.2 && r <= 5.4) {
                g.set(x, 6, z, P_BRONZE_BRIGHT(x, 6, z), 'metal');
            }
        }
    }
    paintBox(g, 65, 5, 44, 68, 6, 47, P_STAR_GLOW, 'emissive_rune');

    // =========================================================================
    // 3. UNOBSTRUCTED SOUTH (+Z) & NORTH (-Z) GOTHIC PORTALS (X = 56..77, Y = 7..35)
    // =========================================================================
    clearBox(g, 56, 7, 70, 77, 35, 78);
    clearBox(g, 56, 7, 12, 77, 35, 20);
    for (const pz of [76, 13]) {
        paintBox(g, 53, 7, pz, 55, 39, pz + 1, P_BASALT_TRIM, 'stone');
        paintBox(g, 78, 7, pz, 80, 39, pz + 1, P_BASALT_TRIM, 'stone');
        paintBox(g, 53, 36, pz, 80, 40, pz + 1, P_BASALT_TRIM, 'stone');
        paintBox(g, 54, 36, pz, 79, 37, pz + 1, P_BRONZE_BRIGHT, 'metal');
        // Pointed Gothic gable pediment above portal
        for (let s = 0; s <= 6; s++) {
            paintBox(g, 56 + s * 2, 41 + s, pz, 77 - s * 2, 41 + s, pz + 1, s === 6 ? P_BRONZE_BRIGHT : P_PATINA, 'metal');
        }
        // Bright star-blue portal rune keystone (4x3x2)
        paintBox(g, 65, 37, pz, 68, 39, pz + 1, P_STAR_GLOW, 'emissive_rune');
    }

    // =========================================================================
    // 4. DRAMATIC INVERTED STALACTITE-BRONZE SPIRE PENDANT (Y = 57..37)
    // =========================================================================
    for (let dy = 0; dy <= 17; dy++) {
        const y = 57 - dy;
        const rad = Math.max(2, Math.round(7 - dy * 0.32));
        const isRing = (dy % 4 === 0);
        paintBox(
            g, 66 - rad, y, 45 - rad, 67 + rad, y, 46 + rad,
            isRing ? P_BRONZE_BRIGHT : deepwellStone,
            isRing ? 'metal' : 'stone',
        );
    }
    // Glowing celestial inverted crystal tip (emissive_rune 4x5x4 at y = 37..41)
    paintBox(g, 65, 37, 44, 68, 41, 47, P_STAR_GLOW, 'emissive_rune');

    // =========================================================================
    // 5. INTERIOR BRIDGEHEAD FURNISHINGS (GROUNDED TO Y = 7 FLOOR)
    // =========================================================================
    paintBox(g, 22, 7, 54, 30, 13, 62, P_BASALT_DEEP, 'stone');
    paintBox(g, 22, 7, 29, 29, 11, 35, P_BASALT_TRIM, 'stone');
    paintBox(g, 102, 7, 42, 109, 14, 50, P_TIMBER_MID, 'wood');
    paintBox(g, 104, 15, 45, 107, 16, 47, P_BRONZE_BRIGHT, 'metal');
    paintBox(g, 101, 7, 23, 110, 14, 30, P_TIMBER_DARK, 'wood');
    paintBox(g, 101, 14, 23, 110, 15, 30, P_PATINA, 'metal');
    paintBox(g, 104, 12, 30, 107, 13, 30, P_BRONZE_BRIGHT, 'metal');

    // =========================================================================
    // 6. TOWER WINDOW EMBRASURES & BRIGHT SIDE-FACADE LIGHTING (ALL 4 FACADES)
    // =========================================================================
    // Tower South (+Z) & North (-Z) lancet windows (x = 24, 109)
    for (const cx of [24, 109]) {
        clearBox(g, cx - 3, 24, 72, cx + 3, 40, 76);
        paintBox(g, cx - 4, 23, 75, cx + 4, 23, 77, P_BRONZE_MID, 'metal');
        paintBox(g, cx - 1, 41, 75, cx + 1, 43, 77, P_STAR_GLOW, 'emissive_rune');
        clearBox(g, cx - 3, 24, 14, cx + 3, 40, 18);
        paintBox(g, cx - 4, 23, 13, cx + 4, 23, 15, P_BRONZE_MID, 'metal');
        paintBox(g, cx - 1, 41, 13, cx + 1, 43, 15, P_STAR_GLOW, 'emissive_rune');
    }

    // West (-X, x = 14..18) & East (+X, x = 115..119) Tower Facades — Rich Detail + Night Emissives!
    for (const isEast of [false, true]) {
        const wx0 = isEast ? 115 : 14;
        const wx1 = isEast ? 119 : 18;
        const outX = isEast ? 119 : 13;
        const bracketX0 = isEast ? 119 : 12;
        const bracketX1 = isEast ? 121 : 14;

        // Lower & upper lancet window openings
        clearBox(g, wx0, 22, 41, wx1, 40, 49);
        clearBox(g, wx0, 51, 41, wx1, 63, 49);
        // Bronze sills & hoods
        paintBox(g, bracketX0, 21, 40, bracketX1, 22, 50, P_BRONZE_MID, 'metal');
        paintBox(g, bracketX0, 50, 40, bracketX1, 51, 50, P_BRONZE_MID, 'metal');
        // Glowing cyan star-rune keystone above lower lancet (2x3x4)
        paintBox(g, outX, 41, 44, outX + 1, 43, 47, P_STAR_GLOW, 'emissive_rune');
        // Glowing warm amber belfry beacon core recessed inside upper lancet (2x6x4) — clearly visible in Side/Night (+90°)!
        const coreX = isEast ? 116 : 16;
        paintBox(g, coreX, 51, 44, coreX + 1, 52, 46, P_IRON_DARK, 'metal');
        paintBox(g, coreX, 53, 43, coreX + 1, 59, 47, P_AMBER_LAMP, 'emissive_glow');
        paintBox(g, coreX, 60, 44, coreX + 1, 63, 46, P_IRON_DARK, 'metal');
        // Projecting bronze beacon lantern mounted above upper lancet (y = 65..68, 3x3x4 emissive_glow)
        paintBox(g, bracketX0, 64, 43, bracketX1, 64, 48, P_IRON_DARK, 'metal');
        paintBox(g, bracketX0, 65, 44, bracketX1, 67, 47, P_AMBER_LAMP, 'emissive_glow');
        paintBox(g, bracketX0, 68, 43, bracketX1, 69, 48, P_BRONZE_BRIGHT, 'metal');

        // Twin flanking vertical deepwell rune crystal pillars on West & East tower faces (z = 26..28 & z = 62..64)
        for (const rz of [26, 62]) {
            paintBox(g, bracketX0, 16, rz, bracketX1, 18, rz + 2, P_BRONZE_DARK, 'metal');
            paintBox(g, bracketX0, 19, rz, bracketX1, 27, rz + 2, P_STAR_GLOW, 'emissive_rune');
            paintBox(g, bracketX0, 28, rz, bracketX1, 30, rz + 2, P_BRONZE_BRIGHT, 'metal');

            paintBox(g, bracketX0, 42, rz, bracketX1, 44, rz + 2, P_BRONZE_DARK, 'metal');
            paintBox(g, bracketX0, 45, rz, bracketX1, 51, rz + 2, P_STAR_GLOW, 'emissive_rune');
            paintBox(g, bracketX0, 52, rz, bracketX1, 54, rz + 2, P_BRONZE_BRIGHT, 'metal');
        }
    }

    // =========================================================================
    // 7. CENTRAL GOTHIC VAULTED ROOF & HIGH 4-WAY LANTERN SPIRE (Y = 61..95)
    // =========================================================================
    for (let step = 0; step <= 11; step++) {
        const y = 61 + step;
        const z0 = 16 + step * 2;
        const z1 = 74 - step * 2;
        if (z0 > z1) break;
        paintBox(
            g, 50, y, z0, 83, y, z1,
            (step % 3 === 0) ? P_PATINA : (step % 2 === 0 ? P_SLATE_DARK : P_SLATE_LIGHT),
            (step % 3 === 0) ? 'metal' : 'stone',
        );
    }

    // Central Gothic Celestial Lantern Cupola (X = 56..77, Z = 35..56, Y = 70..83)
    paintBox(g, 56, 70, 35, 77, 82, 56, deepwellStone, 'stone');
    paintBox(g, 56, 70, 35, 77, 71, 56, P_BRONZE_MID, 'metal');
    paintBox(g, 56, 81, 35, 77, 82, 56, P_BRONZE_BRIGHT, 'metal');
    // Hollow cupola interior + OPEN 4-WAY LANTERN ARCHES (North, South, East, West!)
    clearBox(g, 60, 72, 39, 73, 80, 52);
    clearBox(g, 62, 72, 52, 71, 80, 56); // South arch
    clearBox(g, 62, 72, 35, 71, 80, 39); // North arch
    clearBox(g, 56, 72, 41, 60, 80, 50); // West arch (visible in side view!)
    clearBox(g, 73, 72, 41, 77, 80, 50); // East arch (visible in Side/Night +90°!)
    // Tall Glowing Celestial Beacon Core inside Cupola (amber core + star-blue top crown, 6x8x6)
    paintBox(g, 64, 71, 43, 69, 76, 48, P_AMBER_LAMP, 'emissive_glow');
    paintBox(g, 64, 77, 43, 69, 80, 48, P_STAR_GLOW, 'emissive_rune');
    // Four corner cupola star-blue beacon finials (2x3x2, anchored to cupola corner piers)
    for (const [fx, fz] of [[56, 35], [76, 35], [56, 55], [76, 55]]) {
        paintBox(g, fx, 83, fz, fx + 1, 85, fz + 1, P_STAR_GLOW, 'emissive_rune');
        paintBox(g, fx, 86, fz, fx + 1, 86, fz + 1, P_BRONZE_BRIGHT, 'metal');
    }

    // Tall Stepped Patina-Bronze & Gilded Central Spire Pinnacle (Y = 83..95)
    for (let s = 0; s <= 9; s++) {
        const y = 83 + s;
        const x0 = 56 + s;
        const x1 = 77 - s;
        const z0 = 35 + s;
        const z1 = 56 - s;
        if (x0 > x1 || z0 > z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, (s & 1) === 0 ? P_PATINA : P_BRONZE_MID, 'metal');
    }
    paintBox(g, 65, 92, 44, 68, 93, 47, P_STAR_GLOW, 'emissive_rune');
    paintBox(g, 66, 94, 45, 67, 95, 46, P_BRONZE_BRIGHT, 'metal');

    // =========================================================================
    // 8. STEPPED EXTERIOR BUTTRESSES & BALUSTRADE BEACON LAMPS
    // =========================================================================
    const buttresses = [
        [10, 14, 72, 77],
        [119, 123, 72, 77],
        [10, 14, 13, 18],
        [119, 123, 13, 18],
        [49, 53, 75, 78],
        [80, 84, 75, 78],
        [49, 53, 12, 15],
        [80, 84, 12, 15],
    ];
    for (const [bx0, bx1, bz0, bz1] of buttresses) {
        paintBox(g, bx0, 7, bz0, bx1, 32, bz1, deepwellStone, 'stone');
        paintBox(g, bx0, 33, bz0, bx1, 34, bz1, P_BRONZE_MID, 'metal');
        paintBox(g, bx0 + 1, 35, bz0, bx1 - 1, 56, bz1, deepwellStone, 'stone');
        paintBox(g, bx0 + 1, 57, bz0, bx1 - 1, 58, bz1, P_PATINA, 'metal');
    }

    // Four tall portal balustrade beacon lamps (3x3x3 emissive_glow)
    const lamps = [
        [50, 26, 78, 76, 79],
        [81, 26, 78, 76, 79],
        [50, 26, 11, 11, 14],
        [81, 26, 11, 11, 14],
    ];
    for (const [lx, ly, lz, bz0, bz1] of lamps) {
        paintBox(g, lx, ly - 2, bz0, lx + 2, ly - 1, bz1, P_IRON_DARK, 'metal');
        paintBox(g, lx, ly, lz, lx + 2, ly + 2, lz + 2, P_AMBER_LAMP, 'emissive_glow');
        paintBox(g, lx, ly + 3, lz, lx + 2, ly + 3, lz + 2, P_BRONZE_BRIGHT, 'metal');
    }

    // 9. Banner Mounting Crossbars (anchored solidly to walls)
    for (const bx of [51, 82]) {
        paintBox(g, bx - 4, 54, 76, bx + 4, 55, 78, P_BRONZE_BRIGHT, 'metal');
        paintBox(g, bx - 4, 54, 12, bx + 4, 55, 14, P_BRONZE_BRIGHT, 'metal');
    }
    for (const bx of [24, 109]) {
        paintBox(g, bx - 4, 67, 76, bx + 4, 68, 78, P_PATINA, 'metal');
    }

    // 10. Twin Chasm Pier Water Spouts (feeding open front sections of west_chasm_channel & east_chasm_channel)
    paintBox(g, 33, 7, 70, 35, 15, 72, P_BASALT_DEEP, 'stone');
    paintBox(g, 33, 13, 70, 36, 15, 72, P_PATINA, 'metal');
    paintBox(g, 98, 7, 70, 100, 15, 72, P_BASALT_DEEP, 'stone');
    paintBox(g, 97, 13, 70, 100, 15, 72, P_PATINA, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const pendulumGrid = buildPendulumGrid();
    const astrolabeGrid = buildAstrolabeRingGrid();
    const winchGrid = buildGrappleWinchGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(pendulumGrid, PENDULUM_NODE);
    effectiveCtx?.inspectGrid?.(astrolabeGrid, ASTROLABE_NODE);
    effectiveCtx?.inspectGrid?.(winchGrid, WINCH_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.3,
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

    attachKineticChild(handle, PENDULUM_NODE, pendulumGrid, [wx(66.5), wy(25), wz(45.5)], [wx(66.5), wy(37), wz(45.5)], lodLevel);
    attachKineticChild(handle, ASTROLABE_NODE, astrolabeGrid, [wx(66.5), wy(36), wz(45.5)], [wx(66.5), wy(40), wz(45.5)], lodLevel);
    attachKineticChild(handle, WINCH_NODE, winchGrid, [wx(26), wy(14), wz(58)], [wx(26), wy(19), wz(58)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
