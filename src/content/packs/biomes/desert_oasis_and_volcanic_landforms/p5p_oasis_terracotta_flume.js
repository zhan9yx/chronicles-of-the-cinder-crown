/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/p5p_oasis_terracotta_flume.js
 * Phase 5 (Wave P5B30, 120/120 Finale) Desert Oasis Biome Prop Upgrade:
 * `c10_dsv_oasis_terracotta_flume` (绿洲引水陶渠 / Oasis Terracotta Irrigation Flume).
 * Pack: `pack_c10_desert_oasis_and_volcanic_landforms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_oasis_terracotta_flume';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_dsv_oasis_terracotta_flume',
    name: '绿洲引水陶渠',
    nameEn: 'Oasis Terracotta Irrigation Flume',
    lore: '沙漠绿洲古法灌溉红陶引水渠段，黄褐土坯砖与砂岩双拱桥墩稳立金沙之上，墩脚湿润处萌发翠绿沙漠芦苇与椰枣幼叶；拱顶承托宽口红陶U形水槽，槽内雕满碧蓝实心清泉与叠层白沫流纹，中段配可调枣木镶铜分水闸门，渠端注入红陶蓄水大瓮，渠柱双悬绿洲守夜暖金镂空铜油灯。',
    category: 'prop',
    functionalSlotType: 'irrigation_flume',
    actionId: 'adjust_oasis_sluice_gate',
    tags: Object.freeze(['biomes', 'desert_oasis', 'irrigation', 'terracotta_flume', 'c10']),
});

const VS = 0.024;
const GRID_W = 104;
const GRID_H = 78;
const GRID_D = 54;

// Exact occupied footprint envelope: X = 6..97 (2.21m), Z = 6..47 (1.01m)
const ENV_X0 = 6;
const ENV_X1 = 97;
const ENV_Z0 = 6;
const ENV_Z1 = 47;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const GATE_NODE = 'oasis_flume_sluice_gate';

const PALETTE = Object.freeze({
    sandGold: 0xe8c987,
    sandLight: 0xf2daa2,
    sandDamp: 0xb5915b,
    sandstoneWarm: 0xc99c63,
    sandstoneLight: 0xdeb67e,
    adobeOchre: 0xb37f4c,
    adobeShadow: 0x875c34,
    terraDeep: 0x8f3c24,
    terraMid: 0xb85233,
    terraBright: 0xd16a45,
    terraGlazeTeal: 0x26827c,
    oasisAquaDeep: 0x1b7a8c,
    oasisAquaMid: 0x2da6b8,
    oasisAquaBright: 0x5ad0db,
    foamWhite: 0xf0fafc,
    mossGreen: 0x3b7a38,
    reedGreen: 0x4d9442,
    palmFrond: 0x2d6b32,
    palmBright: 0x58a649,
    dateWood: 0x6b4428,
    dateDark: 0x472c18,
    copperDark: 0x7a4222,
    brassMid: 0xc28f34,
    brassGold: 0xebc250,
    ironPin: 0x2a2d34,
    amberCore: 0xffe178,
    amberWarm: 0xffa930,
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

export const fluidContainers = Object.freeze([
    Object.freeze({
        id: 'oasis_terracotta_flume_trough',
        kind: 'channel',
        closedShell: true,
        initialMass: 0,
        capacityL: 56.7,
        bedY: wy(35),
        lipY: wy(41),
        spillRimY: wy(41),
        allowedKinds: Object.freeze(['water']),
        bounds: Object.freeze({
            min: Object.freeze({ x: wx(11), y: wy(35), z: wz(21) }),
            max: Object.freeze({ x: wx(86), y: wy(41), z: wz(29) }),
        }),
        center: Object.freeze({ x: wx(48.5), y: wy(38), z: wz(25) }),
        ports: Object.freeze([
            Object.freeze({
                id: 'oasis_flume_trough_open_top',
                kind: 'open_top',
                localPos: Object.freeze({ x: wx(48.5), y: wy(41), z: wz(25) }),
                normal: Object.freeze({ x: 0, y: 1, z: 0 }),
                radiusM: 0.11,
            }),
            Object.freeze({
                id: 'oasis_flume_inlet_weir_port',
                kind: 'inlet',
                localPos: Object.freeze({ x: wx(11), y: wy(39), z: wz(25) }),
                normal: Object.freeze({ x: 1, y: 0, z: 0 }),
                radiusM: 0.08,
            }),
            Object.freeze({
                id: 'oasis_flume_discharge_drain',
                kind: 'outlet',
                localPos: Object.freeze({ x: wx(86), y: wy(36), z: wz(25) }),
                normal: Object.freeze({ x: 1, y: 0, z: 0 }),
                radiusM: 0.08,
            }),
        ]),
    }),
    Object.freeze({
        id: 'oasis_terracotta_cistern_urn',
        kind: 'basin',
        closedShell: true,
        initialMass: 0,
        capacityL: 21.0,
        bedY: wy(10),
        lipY: wy(26),
        spillRimY: wy(26),
        allowedKinds: Object.freeze(['water']),
        center: Object.freeze({ x: wx(90), y: wy(18), z: wz(25) }),
        ports: Object.freeze([
            Object.freeze({
                id: 'oasis_cistern_urn_open_top',
                kind: 'open_top',
                localPos: Object.freeze({ x: wx(90), y: wy(26), z: wz(25) }),
                normal: Object.freeze({ x: 0, y: 1, z: 0 }),
                radiusM: 0.11,
            }),
        ]),
    }),
]);

export const fluidSources = Object.freeze([
    Object.freeze({
        id: 'oasis_flume_inlet_weir_spout',
        kind: 'inlet_weir_spout',
        fluidKind: 'water',
        targetContainerId: 'oasis_terracotta_flume_trough',
        flowRateLs: 1.8,
        localPos: Object.freeze({ x: wx(11), y: wy(39), z: wz(25) }),
        direction: Object.freeze({ x: 1, y: 0, z: 0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
        controlNode: GATE_NODE,
    }),
]);

export const spec = Object.freeze({
    id: entryId,
    shortName: 'oasis_terracotta_flume',
    name: '绿洲引水陶渠',
    nameEn: 'Oasis Terracotta Irrigation Flume',
    category: 'prop',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.104, y: 0, z: -0.504 }),
        max: Object.freeze({ x: 1.104, y: 1.776, z: 0.504 }),
    }),
    signals: Object.freeze(['irrigation', 'landmark', 'light']),
    fluidContainers,
    fluidSources,
});

export const furnishingMeta = Object.freeze({
    role: 'irrigation_flume',
    functionalSlotType: 'irrigation_flume',
    interactionType: 'adjust_oasis_sluice_gate',
    wallAffinity: false,
    footprintW: 3,
    footprintD: 1,
    lightRadiusM: 4.8,
    surfaceTopY: wy(39),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(89), z: wz(25), hx: 0.2, hz: 0.2 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c10_dsv_flume_cistern',
            '渠端红陶蓄水瓮取水工位',
            [wx(89), 0, wz(56)],
            [wx(89), wy(28), wz(36)],
            [wx(89), 0, wz(60)],
        ),
        makeSocket(
            'sock_c10_dsv_flume_sluice',
            '渠中段枣木镶铜分水闸门',
            [wx(49.5), 0, wz(54)],
            [wx(49.5), wy(46), wz(34)],
            [wx(49.5), 0, wz(58)],
            GATE_NODE,
        ),
        makeSocket(
            'sock_c10_dsv_flume_lamp',
            '渠柱守夜暖金镂空铜油灯',
            [wx(77), 0, wz(52)],
            [wx(77), wy(60), wz(34)],
            [wx(77), 0, wz(56)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: GATE_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        range: Object.freeze([0, 0.72]),
        speed: 0.75,
        phase: 0,
        pivot: Object.freeze([wx(49.5), wy(35), wz(25)]),
        label: '枣木镶铜分水闸板',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'oasis_cistern_draw_station',
            kind: 'station',
            domain: 'oasis_irrigation',
            socket: 'sock_c10_dsv_flume_cistern',
            at: Object.freeze([wx(89), wy(28), wz(25)]),
        }),
        Object.freeze({
            id: 'oasis_flume_ledge_surface',
            kind: 'surface',
            socket: 'sock_c10_dsv_flume_cistern',
            at: Object.freeze([wx(49.5), wy(39), wz(25)]),
            clearanceM: Object.freeze([0.4, 0.35, 0.35]),
            accepts: Object.freeze(['clay_jug', 'gourd_flask', 'bronze_dipper', 'pitcher', 'carafe', 'flask', 'wooden_bucket', 'watering_can']),
        }),
        Object.freeze({
            id: 'oasis_sluice_gate_control',
            kind: 'control',
            node: GATE_NODE,
            socket: 'sock_c10_dsv_flume_sluice',
            at: Object.freeze([wx(49.5), wy(46), wz(25)]),
        }),
        Object.freeze({
            id: 'oasis_watch_oil_lamp_light',
            kind: 'light',
            socket: 'sock_c10_dsv_flume_lamp',
            at: Object.freeze([wx(77), wy(60), wz(34)]),
        }),
    ]),
});

// =============================================================================
// IMMEDIATE-EVALUATED SURFACE PAINTING HELPERS
// =============================================================================

const _paintFnCache = new Map();
function evalPaint(surface, baseHex, x, y, z) {
    const key = `${surface}:${baseHex}`;
    let fn = _paintFnCache.get(key);
    if (!fn) {
        fn = paint(surface, baseHex);
        _paintFnCache.set(key, fn);
    }
    return fn(x, y, z);
}

function setCell(g, x, y, z, surface, baseHex, matKey = undefined) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    if (matKey) {
        g.set(x, y, z, col, matKey);
    } else {
        g.set(x, y, z, col);
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let z = az; z <= bz; z++) {
        for (let y = ay; y <= by; y++) {
            for (let x = ax; x <= bx; x++) {
                g.clear(x, y, z);
            }
        }
    }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, baseHex, matKey = undefined) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let z = az; z <= bz; z++) {
        for (let y = ay; y <= by; y++) {
            for (let x = ax; x <= bx; x++) {
                setCell(g, x, y, z, surface, baseHex, matKey);
            }
        }
    }
}

function fillCylinderY(g, cx, y0, y1, cz, radius, surface, baseHex, matKey = undefined) {
    const r2 = radius * radius;
    const x0 = Math.floor(cx - radius - 1);
    const x1 = Math.ceil(cx + radius + 1);
    const z0 = Math.floor(cz - radius - 1);
    const z1 = Math.ceil(cz + radius + 1);
    for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
            for (let x = x0; x <= x1; x++) {
                const dx = x - cx;
                const dz = z - cz;
                if (dx * dx + dz * dz <= r2) {
                    setCell(g, x, y, z, surface, baseHex, matKey);
                }
            }
        }
    }
}

function fillEmissiveBox(g, x0, y0, z0, x1, y1, z1, hexCore, hexOuter, matKey = 'emissive_rune') {
    for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
                const isEdge = x === x0 || x === x1 || y === y0 || y === y1 || z === z0 || z === z1;
                setCell(g, x, y, z, 'plaster', isEdge ? hexOuter : hexCore, matKey);
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: ARTICULATED BRASS-BOUND DATEWOOD SLUICE PADDLE GATE
// =============================================================================

function buildSluiceGateGrid() {
    // 4 x 20 x 12 datewood & hammered-copper irrigation sluice paddle; localMinY === 0!
    const pw = 4;
    const ph = 20;
    const pd = 12;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Solid datewood sluice paddle board (y = 0..13, z = 1..10)
    fillBox(pg, 1, 0, 1, 2, 13, 10, 'timber', PALETTE.dateWood, 'timber');
    fillBox(pg, 1, 0, 1, 2, 1, 10, 'metal', PALETTE.copperDark, 'brass'); // Bottom copper seal edge
    fillBox(pg, 1, 6, 1, 2, 7, 10, 'metal', PALETTE.brassMid, 'brass');    // Mid brass reinforcement strap
    fillBox(pg, 1, 12, 1, 2, 13, 10, 'metal', PALETTE.brassGold, 'brass'); // Upper brass collar
    // Side brass guide shoes
    fillBox(pg, 0, 1, 0, 3, 13, 1, 'metal', PALETTE.copperDark, 'brass');
    fillBox(pg, 0, 1, 10, 3, 13, 11, 'metal', PALETTE.copperDark, 'brass');
    // Vertical brass threaded lifting stem & crossbar T-handle (y = 14..19)
    fillBox(pg, 1, 14, 5, 2, 18, 6, 'metal', PALETTE.brassMid, 'brass');
    fillBox(pg, 0, 18, 2, 3, 19, 9, 'timber', PALETTE.dateDark, 'timber');
    fillBox(pg, 0, 18, 2, 3, 19, 2, 'metal', PALETTE.brassGold, 'brass');
    fillBox(pg, 0, 18, 9, 3, 19, 9, 'metal', PALETTE.brassGold, 'brass');

    return pg;
}

function attachSluiceGateChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
    let minX = subGrid.dimX;
    let maxX = -1;
    let minZ = subGrid.dimZ;
    let maxZ = -1;
    for (let z = 0; z < subGrid.dimZ; z++) {
        for (let y = 0; y < subGrid.dimY; y++) {
            for (let x = 0; x < subGrid.dimX; x++) {
                if (subGrid.get(x, y, z) !== 0) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (z < minZ) minZ = z;
                    if (z > maxZ) maxZ = z;
                }
            }
        }
    }
    const occMidX = (minX + maxX + 1) * 0.5;
    const occMidZ = (minZ + maxZ + 1) * 0.5;
    const shiftX = Number(((pivotVoxelX + 0.5 - occMidX) * VS).toFixed(5));
    const shiftZ = Number(((pivotVoxelZ + 0.5 - occMidZ) * VS).toFixed(5));

    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.62,
        metalness: 0.36,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 0; i < pos.length; i += 3) {
                pos[i] -= shiftX;
                pos[i + 2] -= shiftZ;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.x = Number((buf.bounds.min.x - shiftX).toFixed(5));
            buf.bounds.max.x = Number((buf.bounds.max.x - shiftX).toFixed(5));
            buf.bounds.min.z = Number((buf.bounds.min.z - shiftZ).toFixed(5));
            buf.bounds.max.z = Number((buf.bounds.max.z - shiftZ).toFixed(5));
        }
        const key = buf.materialKey || nodeName;
        buf.materialKey = key;
        buf.name = key;
    }

    const [px, py, pz] = worldPivot;
    const childGroup = {
        isObject3D: true,
        isGroup: true,
        isBone: true,
        type: 'Group',
        name: nodeName,
        position: { x: px, y: py, z: pz },
        pivot: Object.freeze([px, py, pz]),
        rotation: { x: 0, y: 0, z: 0 },
        quaternion: { x: 0, y: 0, z: 0, w: 1 },
        scale: { x: 1, y: 1, z: 1 },
        buffers,
        children: [],
    };
    parentHandle.object3D.children = parentHandle.object3D.children || [];
    parentHandle.object3D.children.push(childGroup);
}

// =============================================================================
// REUSABLE OASIS REED, DATE-PALM FROND & FILIGREE OIL LAMP SCULPTORS
// =============================================================================

function sculptOasisReedClump(g, cx, y0, cz, height) {
    // Grounded mossy base + slender swaying hard-voxel oasis reeds & arching palm frond blades
    fillBox(g, cx - 2, y0, cz - 2, cx + 2, y0 + 1, cz + 2, 'fur', PALETTE.mossGreen, 'foliage');
    const stems = [[0, 0, 0], [-1, 1, -2], [1, -1, -3], [2, 1, -4], [-2, -1, -3]];
    for (const [dx, dz, dh] of stems) {
        const h = Math.max(5, height + dh);
        for (let dy = 1; dy <= h; dy++) {
            const bend = dy > Math.floor(h * 0.65) ? Math.sign(dx || 1) : 0;
            const tone = dy >= h - 2 ? PALETTE.palmBright : ((dy % 2 === 0) ? PALETTE.reedGreen : PALETTE.palmFrond);
            setCell(g, cx + dx + bend, y0 + dy, cz + dz, 'fur', tone, 'foliage');
        }
    }
}

function sculptOasisOilLampColumn(g, cx, yBase, cz) {
    // Datewood & brass column rising from pier crown to support a pierced golden oasis oil lantern (360° GLOW!)
    fillBox(g, cx - 1, yBase, cz - 1, cx + 1, yBase + 16, cz + 1, 'timber', PALETTE.dateDark, 'timber');
    fillBox(g, cx - 2, yBase + 1, cz - 2, cx + 2, yBase + 2, cz + 2, 'metal', PALETTE.copperDark, 'brass');
    fillBox(g, cx - 2, yBase + 15, cz - 2, cx + 2, yBase + 16, cz + 2, 'metal', PALETTE.brassMid, 'brass');
    // 3x5x3 solid emissive_rune warm golden oil-lamp flame core (yBase+17..yBase+21)
    fillEmissiveBox(g, cx - 1, yBase + 17, cz - 1, cx + 1, yBase + 21, cz + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    // Four slender filigree brass cage ribs (open 360°!)
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        fillBox(g, cx + dx, yBase + 16, cz + dz, cx + dx, yBase + 22, cz + dz, 'metal', PALETTE.brassGold, 'brass');
    }
    // Ornate Arabian-oasis pointed brass onion dome finial (yBase+22..yBase+27)
    fillCylinderY(g, cx, yBase + 22, yBase + 23, cz, 3.0, 'metal', PALETTE.brassMid, 'brass');
    fillCylinderY(g, cx, yBase + 24, yBase + 25, cz, 2.0, 'metal', PALETTE.brassGold, 'brass');
    fillBox(g, cx, yBase + 26, cz, cx, yBase + 27, cz, 'metal', PALETTE.brassGold, 'brass');
}

// =============================================================================
// MAIN OASIS TERRACOTTA IRRIGATION FLUME BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // -------------------------------------------------------------------------
    // 1. GOLDEN DESERT SAND BED & DAMP MOSSY OASIS FOOTING (y = 0..5, ENV_X0..ENV_X1, ENV_Z0..ENV_Z1)
    // -------------------------------------------------------------------------
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const wave = Math.round(Math.sin(x * 0.14 + z * 0.18) * 1.1 + Math.cos(x * 0.08 - z * 0.11) * 0.9);
            const hSand = Math.max(1, 3 + wave);
            // Damp mossy oasis belt running beneath the aqueduct & around the right cistern urn
            const nearFlume = Math.abs(z - 25) <= 10 || Math.hypot(x - 89, z - 25) <= 12;
            for (let y = 0; y <= hSand; y++) {
                if (y === hSand && nearFlume && ((x * 3 + z * 5) % 5 <= 1)) {
                    setCell(g, x, y, z, 'fur', PALETTE.mossGreen, 'foliage');
                } else if (nearFlume && y >= hSand - 1) {
                    setCell(g, x, y, z, 'plaster', PALETTE.sandDamp, 'sand');
                } else {
                    const sHex = ((x + z) % 4 === 0) ? PALETTE.sandLight : PALETTE.sandGold;
                    setCell(g, x, y, z, 'plaster', sHex, 'sand');
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 2. THREE ADOBE-BRICK & SANDSTONE ARCHED AQUEDUCT PIERS (x = 12..82, z = 16..34, y = 2..32)
    // -------------------------------------------------------------------------
    // Main solid masonry aqueduct viaduct spine (y = 2..32)
    fillBox(g, 12, 2, 16, 82, 32, 34, 'ashlar', PALETTE.sandstoneWarm, 'ashlar');
    // Stepped sandstone pier footings grounded deep into the sand bed (y = 0..6)
    for (const [px0, px1] of [[10, 26], [42, 57], [70, 84]]) {
        fillBox(g, px0, 0, 14, px1, 5, 36, 'ashlar', PALETTE.adobeShadow, 'ashlar');
        fillBox(g, px0 + 1, 6, 15, px1 - 1, 8, 35, 'ashlar', PALETTE.sandstoneLight, 'ashlar');
    }
    // Carve TWO graceful semicircular desert aqueduct archways through the viaduct!
    // Left Arch centered at x = 33.5 (span x = 25..42, arch top y = 26)
    // Right Arch centered at x = 63.5 (span x = 56..71, arch top y = 26)
    for (const [archCx, halfSpan] of [[33.5, 8.5], [63.5, 7.5]]) {
        for (let y = 4; y <= 27; y++) {
            for (let x = Math.floor(archCx - halfSpan); x <= Math.ceil(archCx + halfSpan); x++) {
                const dx = x - archCx;
                const dy = Math.max(0, y - 18);
                if (y <= 18 || (dx * dx + dy * dy <= halfSpan * halfSpan)) {
                    clearBox(g, x, y, 16, x, y, 34);
                } else if (dx * dx + dy * dy <= (halfSpan + 2.2) * (halfSpan + 2.2)) {
                    // Sculpted pale sandstone voussoir arch ring stones
                    fillBox(g, x, y, 16, x, y, 17, 'ashlar', PALETTE.sandstoneLight, 'ashlar');
                    fillBox(g, x, y, 33, x, y, 34, 'ashlar', PALETTE.sandstoneLight, 'ashlar');
                }
            }
        }
    }
    // Alternating mudbrick courses & turquoise glazed oasis ceramic accent tiles on front & rear faces!
    for (let y = 10; y <= 30; y += 4) {
        for (let x = 12; x <= 82; x++) {
            if (g.get(x, y, 34) !== 0) {
                setCell(g, x, y, 34, 'ashlar', PALETTE.adobeOchre, 'ashlar');
                setCell(g, x, y, 16, 'ashlar', PALETTE.adobeOchre, 'ashlar');
            }
        }
    }
    // Turquoise glazed tile medallions inlaid in pier spandrels (front & rear)
    for (const tx of [18, 49, 77]) {
        fillBox(g, tx - 1, 21, 34, tx + 1, 24, 34, 'tile', PALETTE.terraGlazeTeal, 'glaze');
        fillBox(g, tx - 1, 21, 16, tx + 1, 24, 16, 'tile', PALETTE.terraGlazeTeal, 'glaze');
    }
    // Projecting sandstone cornice deck supporting the terracotta trough (y = 31..32, z = 15..35)
    fillBox(g, 10, 31, 15, 84, 32, 35, 'ashlar', PALETTE.sandstoneLight, 'ashlar');

    // -------------------------------------------------------------------------
    // 3. JOINED RED TERRACOTTA U-SHAPED FLUME TROUGH & SOLID TURQUOISE STREAM (x = 8..87, y = 33..41)
    // -------------------------------------------------------------------------
    // U-shaped kiln-fired red terracotta trough body (z = 18..32, y = 33..41)
    fillBox(g, 8, 33, 19, 86, 35, 31, 'tile', PALETTE.terraDeep, 'tile');  // Curved lower trough belly
    fillBox(g, 8, 35, 18, 86, 41, 20, 'tile', PALETTE.terraMid, 'tile');   // Rear terracotta side wall
    fillBox(g, 8, 35, 30, 86, 41, 32, 'tile', PALETTE.terraMid, 'tile');   // Front terracotta side wall
    fillBox(g, 8, 41, 18, 86, 41, 20, 'tile', PALETTE.terraBright, 'tile');// Rolled terracotta top rim
    fillBox(g, 8, 41, 30, 86, 41, 32, 'tile', PALETTE.terraBright, 'tile');
    // Left inflow terracotta headwall lip (x = 8..10)
    fillBox(g, 8, 33, 18, 10, 41, 32, 'tile', PALETTE.terraDeep, 'tile');
    // Raised terracotta collared pipe-joint bands every 18 voxels
    for (const jx of [22, 40, 58, 76]) {
        fillBox(g, jx, 33, 17, jx + 2, 42, 33, 'tile', PALETTE.terraDeep, 'tile');
        fillBox(g, jx + 1, 34, 17, jx + 1, 42, 33, 'tile', PALETTE.terraBright, 'tile');
    }
    // Wave-17C P0 Fix: EMPTY, watertight dry terracotta U-channel (ZERO baked static water voxels!)
    clearBox(g, 11, 35, 21, 86, 42, 29);

    // Center Datewood & Copper Sluice Gantry Frame straddling the flume at x = 48..51 (frames kinetic sluice gate!)
    fillBox(g, 48, 33, 16, 51, 56, 18, 'timber', PALETTE.dateWood, 'timber');
    fillBox(g, 48, 33, 32, 51, 56, 34, 'timber', PALETTE.dateWood, 'timber');
    fillBox(g, 48, 54, 16, 51, 57, 34, 'timber', PALETTE.dateDark, 'timber');
    fillBox(g, 48, 55, 16, 51, 56, 34, 'metal', PALETTE.brassMid, 'brass');

    // -------------------------------------------------------------------------
    // 4. RIGHT-END ARCHING WATERFALL SPOUT & LARGE TERRACOTTA CATCHMENT CISTERN URN (x = 82..97)
    // -------------------------------------------------------------------------
    // Wave-17C P0 Fix: Removed baked static waterfall slab; runtime fluidSources[] drives water flow.
    // Wide-bellied kiln-fired terracotta catchment cistern urn (cx=90, cz=25, y=2..26, hitting ENV_X1 = 97!)
    const urnCx = 90.0;
    const urnCz = 25.0;
    for (let y = 2; y <= 26; y++) {
        const ty = (y - 2) / 24.0;
        const rUrn = 5.2 + Math.sin(ty * Math.PI) * 2.4 + (y >= 24 ? 0.8 : 0);
        for (let z = 16; z <= 34; z++) {
            for (let x = 82; x <= ENV_X1; x++) {
                const r = Math.hypot(x - urnCx, z - urnCz);
                if (r <= rUrn) {
                    if (y >= 10 && r <= rUrn - 1.6) {
                        // Wave-17C P0 Fix: Hollow dry cistern urn interior (ZERO baked water/foam voxels!)
                        continue;
                    } else if (y === 14 || y === 15 || y === 23) {
                        setCell(g, x, y, z, 'tile', PALETTE.terraGlazeTeal, 'glaze');
                    } else {
                        setCell(g, x, y, z, 'tile', y >= 24 ? PALETTE.terraBright : PALETTE.terraMid, 'tile');
                    }
                }
            }
        }
    }
    // Twin curved terracotta amphora handles on cistern urn
    fillBox(g, 89, 16, 16, 91, 22, 17, 'tile', PALETTE.terraDeep, 'tile');
    fillBox(g, 89, 16, 33, 91, 22, 34, 'tile', PALETTE.terraDeep, 'tile');

    // -------------------------------------------------------------------------
    // 5. LUSH SOLID MICRO-VOXEL OASIS REEDS & YOUNG DATE-PALM FRONDS AROUND DAMP PIERS
    // -------------------------------------------------------------------------
    sculptOasisReedClump(g, 29, 3, 12, 18);
    sculptOasisReedClump(g, 38, 3, 39, 16);
    sculptOasisReedClump(g, 61, 3, 41, 19);
    sculptOasisReedClump(g, 66, 3, 11, 15);
    sculptOasisReedClump(g, 14, 3, 40, 14);
    sculptOasisReedClump(g, 84, 3, 39, 13);

    // -------------------------------------------------------------------------
    // 6. TWIN PIER-TOP FILIGREE BRASS OASIS NIGHT-WATCH OIL LAMPS (360° WARM NIGHT GLOW!)
    // -------------------------------------------------------------------------
    // Left-Rear Pier Lamp Column (x = 18, z = 16, y = 33..60)
    sculptOasisOilLampColumn(g, 18, 33, 16);
    // Right-Front Pier Lamp Column (x = 77, z = 34, y = 33..60)
    sculptOasisOilLampColumn(g, 77, 33, 34);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const gateGrid = buildSluiceGateGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(gateGrid, GATE_NODE);

    // 8 warm-amber translucent glass panes framing the two filigree brass oasis oil lanterns
    const lamps = [
        [18, 52, 16],
        [77, 52, 34],
    ];
    const pW = Number((3.8 * VS).toFixed(4));
    const pH = Number((5.0 * VS).toFixed(4));
    const pOff = Number((2.1 * VS).toFixed(4));
    const glassPanes = [];
    for (const [lx, ly, lz] of lamps) {
        const cx = wx(lx);
        const cy = wy(ly);
        const cz = wz(lz);
        glassPanes.push(
            {
                position: [cx, cy, Number((cz + pOff).toFixed(4))],
                size: [pW, pH],
                rotation: [0, 0, 0],
                tint: 0xffe296,
                opacity: 0.34,
            },
            {
                position: [cx, cy, Number((cz - pOff).toFixed(4))],
                size: [pW, pH],
                rotation: [0, Math.PI, 0],
                tint: 0xffe296,
                opacity: 0.34,
            },
            {
                position: [Number((cx + pOff).toFixed(4)), cy, cz],
                size: [pW, pH],
                rotation: [0, Math.PI * 0.5, 0],
                tint: 0xffe296,
                opacity: 0.34,
            },
            {
                position: [Number((cx - pOff).toFixed(4)), cy, cz],
                size: [pW, pH],
                rotation: [0, -Math.PI * 0.5, 0],
                tint: 0xffe296,
                opacity: 0.34,
            },
        );
    }

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.18,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
        fluidContainers,
        fluidSources,
    });
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;

    // Articulated brass-bound datewood sluice gate seated inside mid-flume gantry (x=49.5, y=35, z=25)
    attachSluiceGateChild(handle, GATE_NODE, gateGrid, [wx(49.5), wy(35), wz(25)], 1.5, 5.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
