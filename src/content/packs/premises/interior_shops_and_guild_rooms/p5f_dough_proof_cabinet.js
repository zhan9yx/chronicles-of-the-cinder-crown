/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_dough_proof_cabinet.js
 * Phase 5 (Wave P5B18) Interior Shop Furnishing Upgrade:
 * `c8_shop_furn_dough_proof_cabinet` (发酵醒面箱 / Warm-Water Dough Proofing Chest).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_dough_proof_cabinet';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_dough_proof_cabinet',
    name: '发酵醒面箱',
    nameEn: 'Warm-Water Dough Proofing Chest',
    lore: '温暖松木与红铜包边烘焙房多层醒面发酵柜，底置微温炭盘与红铜温水蒸气盆，中上层排满藤编发酵篮与蓬松乳白面团，前设半透明观察玻璃双开门，柜顶置黄铜温度计、撒面粉擀面杖与烘焙坊暖光黄铜灯。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    actionId: 'check_proofing_dough',
    tags: Object.freeze(['premises', 'furnishing', 'bakery', 'storage_chest', 'dough_cabinet']),
});

const VS = 0.02;
const GRID_W = 84;
const GRID_H = 104;
const GRID_D = 52;

// Exact occupied footprint envelope: X = 6..77 (1.44m), Z = 6..45 (0.80m)
const ENV_X0 = 6;
const ENV_X1 = 77;
const ENV_Z0 = 6;
const ENV_Z1 = 45;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 42.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 26.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DOOR_NODE = 'proofer_right_glazed_door';

const PALETTE = Object.freeze({
    pineDeep: 0x573a22,
    pineDark: 0x75502f,
    pineMid: 0x96683e,
    pineWarm: 0xb58454,
    pineLight: 0xd1a372,
    copperDark: 0x8c4427,
    copperMid: 0xb85e37,
    copperBright: 0xd97b4c,
    brassDark: 0x8f6624,
    brassMid: 0xc7953c,
    brassGold: 0xe6bd58,
    ironBlack: 0x22252b,
    ironMid: 0x373c45,
    bannetonDark: 0xb88b4a,
    bannetonLight: 0xd4aa66,
    doughCream: 0xf5ecd6,
    doughWarm: 0xe8d9b8,
    flourWhite: 0xfaf7ef,
    warmWaterTint: 0x8ab8c4,
    steamHighlight: 0xb8dce3,
    sackLinen: 0xdfd4bc,
    bakeryRedStripe: 0xa83a32,
    briocheCrust: 0xc47b34,
    emberHot: 0xff6e24,
    emberDeep: 0xd94214,
    amberCore: 0xffcc55,
    amberWarm: 0xffaa33,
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
    shortName: 'dough_proof_cabinet',
    name: '发酵醒面箱',
    nameEn: 'Warm-Water Dough Proofing Chest',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.72, y: 0, z: -0.4 }),
        max: Object.freeze({ x: 0.72, y: 2.0, z: 0.4 }),
    }),
    signals: Object.freeze(['storage', 'station', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'storage_chest',
    functionalSlotType: 'storage_chest',
    interactionType: 'check_proofing_dough',
    wallAffinity: true,
    footprintW: 2,
    footprintD: 1,
    lightRadiusM: 4.0,
    surfaceTopY: wy(77),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(42), z: wz(26), hx: 0.56, hz: 0.3 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c8_shop_dough_proofer_baker',
            '前侧查看面团发酵工位',
            [wx(42), 0, wz(58)],
            [wx(42), wy(46), wz(42)],
            [wx(42), 0, wz(62)],
        ),
        makeSocket(
            'sock_c8_shop_dough_proofer_door',
            '右侧观察玻璃柜门',
            [wx(56), 0, wz(56)],
            [wx(46), wy(46), wz(42)],
            [wx(56), 0, wz(60)],
            DOOR_NODE,
        ),
        makeSocket(
            'sock_c8_shop_dough_proofer_lamp',
            '柜顶烘焙坊暖光黄铜灯',
            [wx(62), 0, wz(56)],
            [wx(62), wy(86), wz(28)],
            [wx(62), 0, wz(60)],
        ),
    ]),
    fluidContainers: Object.freeze([
        Object.freeze({
            id: 'copper_steam_basin',
            label: '红铜蒸汽水盘（空腔干壳）',
            shape: 'box',
            closedShell: true,
            initialMass: 0,
            initialVolumeLiters: 0,
            capacityLiters: 18.0,
            rimY: wy(18),
            floorY: wy(15),
            bounds: Object.freeze({
                min: Object.freeze([wx(22), wy(16), wz(14)]),
                max: Object.freeze([wx(61), wy(18), wz(34)]),
            }),
        }),
    ]),
    defaultRecipe: 'warm_proofing_water',
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DOOR_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        range: Object.freeze([0, 1.05]),
        speed: 0.6,
        phase: 0,
        pivot: Object.freeze([wx(69), wy(22), wz(40)]),
        label: '右扇观察玻璃柜门',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'dough_proofing_station',
            kind: 'station',
            domain: 'baking',
            socket: 'sock_c8_shop_dough_proofer_baker',
            at: Object.freeze([wx(42), wy(46), wz(34)]),
        }),
        Object.freeze({
            id: 'proofer_top_pastry_surface',
            kind: 'surface',
            socket: 'sock_c8_shop_dough_proofer_baker',
            at: Object.freeze([wx(42), wy(77), wz(32)]),
            clearanceM: Object.freeze([0.96, 0.28, 0.44]),
            accepts: Object.freeze(['dough_basket', 'rolling_pin', 'bread_loaf', 'flour_bowl', 'pastry', 'bread', 'loaf', 'bowl', 'basket']),
        }),
        Object.freeze({
            id: 'proofer_right_door_control',
            kind: 'door',
            node: DOOR_NODE,
            socket: 'sock_c8_shop_dough_proofer_door',
            at: Object.freeze([wx(46), wy(46), wz(42)]),
        }),
        Object.freeze({
            id: 'bakery_brass_sconce_light',
            kind: 'light',
            socket: 'sock_c8_shop_dough_proofer_lamp',
            at: Object.freeze([wx(61.5), wy(86), wz(27.5)]),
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
    const resolvedMat = matKey || surface;
    g.set(x, y, z, col, resolvedMat);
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
// KINETIC CHILD: RIGHT GLAZED PROOFING CABINET DOOR (HINGED ON RIGHT STILE)
// =============================================================================

function buildRightDoorGrid() {
    // 28x51x4 mullioned pine & copper door frame (hollow window openings so rising dough is visible!)
    // Right hinge stile is at x = 25..27; localMinY === 0!
    const pw = 28;
    const ph = 51;
    const pd = 4;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Outer pine perimeter frame (left stile 0..2, right hinge stile 25..27, bottom rail 0..3, top rail 47..50)
    fillBox(pg, 0, 0, 1, 2, ph - 1, 2, 'timber', PALETTE.pineMid, 'timber');
    fillBox(pg, pw - 3, 0, 1, pw - 1, ph - 1, 2, 'timber', PALETTE.pineMid, 'timber');
    fillBox(pg, 0, 0, 1, pw - 1, 3, 2, 'timber', PALETTE.pineWarm, 'timber');
    fillBox(pg, 0, ph - 4, 1, pw - 1, ph - 1, 2, 'timber', PALETTE.pineWarm, 'timber');

    // Two horizontal window muntin bars dividing door into 3 clear viewing panes
    fillBox(pg, 3, 17, 1, pw - 4, 18, 2, 'timber', PALETTE.pineLight, 'endgrain');
    fillBox(pg, 3, 33, 1, pw - 4, 34, 2, 'timber', PALETTE.pineLight, 'endgrain');

    // Copper corner reinforcement brackets & brass hinges on right stile
    fillBox(pg, pw - 3, 5, 1, pw - 1, 8, 3, 'metal', PALETTE.brassMid, 'brass');
    fillBox(pg, pw - 3, 42, 1, pw - 1, 45, 3, 'metal', PALETTE.brassMid, 'brass');
    fillBox(pg, 0, 0, 1, 3, 3, 2, 'metal', PALETTE.copperMid, 'brass');
    fillBox(pg, 0, ph - 4, 1, 3, ph - 1, 2, 'metal', PALETTE.copperMid, 'brass');

    // Sculpted brass vertical door pull handle on left stile (z = 2..3)
    fillBox(pg, 1, 22, 2, 2, 28, 3, 'metal', PALETTE.brassGold, 'brass');
    fillBox(pg, 1, 23, 3, 2, 27, 3, 'metal', PALETTE.brassDark, 'brass');

    return pg;
}

function attachHingedDoorChild(parentHandle, nodeName, subGrid, worldPivot, hingeVoxelX, hingeVoxelZ, lodLevel) {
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
    const shiftX = Number(((hingeVoxelX + 0.5 - occMidX) * VS).toFixed(5));
    const shiftZ = Number(((hingeVoxelZ + 0.5 - occMidZ) * VS).toFixed(5));

    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.65,
        metalness: 0.25,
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
// BANNETON & RISING DOUGH BOULE SCULPTOR
// =============================================================================

function sculptBannetonDough(g, cx, yBase, cz) {
    // Round woven rattan proofing basket (y = yBase..yBase+3, r = 5.4)
    for (let y = yBase; y <= yBase + 3; y++) {
        const rad = 4.6 + (y - yBase) * 0.3;
        const col = y % 2 === 0 ? PALETTE.bannetonDark : PALETTE.bannetonLight;
        fillCylinderY(g, cx, y, y, cz, rad, 'timber', col);
    }
    // Plump rising creamy-white dough dome peeking generously above basket rim (y = yBase+3..yBase+7)
    fillCylinderY(g, cx, yBase + 3, yBase + 4, cz, 4.6, 'thatch', PALETTE.doughWarm);
    fillCylinderY(g, cx, yBase + 5, yBase + 6, cz, 3.8, 'thatch', PALETTE.doughCream);
    fillCylinderY(g, cx, yBase + 7, yBase + 7, cz, 2.4, 'thatch', PALETTE.flourWhite, 'sand');
    // Crisp artisan bakery cross-scoring slits on top of rising dough boule
    fillBox(g, cx - 2, yBase + 7, cz, cx + 2, yBase + 7, cz, 'thatch', PALETTE.doughWarm);
    fillBox(g, cx, yBase + 7, cz - 2, cx, yBase + 7, cz + 2, 'thatch', PALETTE.doughWarm);
}

// =============================================================================
// MAIN GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const CAB_L = 11;
    const CAB_R = 72;
    const CAB_B = 6;
    const CAB_F = 41;

    // -------------------------------------------------------------------------
    // 1. GROUNDED PINE & IRON FOOT PLINTH + BOTTOM EMBER HEARTH & STEAM BASIN
    // -------------------------------------------------------------------------

    // 1a. Four heavy pine cabinet feet with cast-iron floor shoes (y = 0..4)
    for (const [fx0, fx1] of [[CAB_L, CAB_L + 5], [CAB_R - 5, CAB_R]]) {
        for (const [fz0, fz1] of [[CAB_B, CAB_B + 5], [CAB_F - 5, CAB_F]]) {
            fillBox(g, fx0, 0, fz0, fx1, 4, fz1, 'timber', PALETTE.pineDeep);
            fillBox(g, fx0, 0, fz0, fx1, 2, fz1, 'metal', PALETTE.ironBlack);
        }
    }

    // 1b. Lower hearth box cabinet (y = 4..21, x = 11..72, z = 6..41)
    fillBox(g, CAB_L, 4, CAB_B, CAB_R, 6, CAB_F, 'timber', PALETTE.pineDark);
    fillBox(g, CAB_L, 7, CAB_B, CAB_R, 21, 9, 'timber', PALETTE.pineDark);
    fillBox(g, CAB_L, 7, CAB_B, CAB_L + 3, 21, CAB_F, 'timber', PALETTE.pineDark);
    fillBox(g, CAB_R - 3, 7, CAB_B, CAB_R, 21, CAB_F, 'timber', PALETTE.pineDark);
    fillBox(g, CAB_L, 20, CAB_B, CAB_R, 21, CAB_F, 'timber', PALETTE.pineMid);

    // Front hearth frame with slotted cast-iron ember grate (z = 39..41, y = 7..13)
    fillBox(g, CAB_L + 4, 7, 39, 24, 19, CAB_F, 'timber', PALETTE.pineMid);
    fillBox(g, 59, 7, 39, CAB_R - 4, 19, CAB_F, 'timber', PALETTE.pineMid);
    fillBox(g, 25, 13, 39, 58, 19, CAB_F, 'metal', PALETTE.copperDark);
    // Cast-iron vertical grate bars across ember hearth opening (x = 25..58, y = 7..12, z = 40..41)
    fillBox(g, 25, 7, 40, 58, 7, CAB_F, 'metal', PALETTE.ironBlack);
    fillBox(g, 25, 12, 40, 58, 12, CAB_F, 'metal', PALETTE.ironBlack);
    for (let gx = 26; gx <= 57; gx += 4) {
        fillBox(g, gx, 8, 40, gx + 1, 11, CAB_F, 'metal', PALETTE.ironBlack);
    }
    // Glowing warm-orange charcoal ember bed visible cleanly behind front grate!
    fillBox(g, 25, 7, 33, 58, 7, 39, 'metal', PALETTE.ironMid);
    fillEmissiveBox(g, 27, 8, 35, 56, 10, 38, PALETTE.emberHot, PALETTE.emberDeep, 'emissive_rune');

    // Red-Copper Dry Hollow Steam Basin directly above ember tray (y = 14..18, open-top dry shell, no baked liquid)
    fillBox(g, 20, 14, 12, 63, 18, 36, 'metal', PALETTE.copperMid);
    g.clearBox(22, 16, 14, 61, 18, 34);

    // -------------------------------------------------------------------------
    // 2. HOLLOW 3-TIER PROOFING CHAMBER, COPPER TRIM & 9 RISING DOUGH BANNETONS
    // -------------------------------------------------------------------------

    // Cabinet vertical walls (back z=6..9, left x=11..13, right x=70..72, y=22..72)
    fillBox(g, CAB_L, 22, CAB_B, CAB_R, 72, 9, 'timber', PALETTE.pineDark);
    fillBox(g, CAB_L, 22, CAB_B, CAB_L + 2, 72, CAB_F, 'timber', PALETTE.pineMid);
    fillBox(g, CAB_R - 2, 22, CAB_B, CAB_R, 72, CAB_F, 'timber', PALETTE.pineMid);

    // Hammered red-copper vertical corner binding straps & rear copper steam flue pipe
    fillBox(g, CAB_L, 4, CAB_F - 1, CAB_L + 2, 72, CAB_F, 'metal', PALETTE.copperMid);
    fillBox(g, CAB_R - 2, 4, CAB_F - 1, CAB_R, 72, CAB_F, 'metal', PALETTE.copperMid);
    fillBox(g, CAB_L, 4, CAB_B, CAB_L + 2, 72, CAB_B + 1, 'metal', PALETTE.copperDark);
    fillBox(g, CAB_R - 2, 4, CAB_B, CAB_R, 72, CAB_B + 1, 'metal', PALETTE.copperDark);
    // Copper horizontal steam manifold pipe on rear wall so Back (-Z) view has rich detail
    fillBox(g, 20, 16, CAB_B, 63, 18, CAB_B + 1, 'metal', PALETTE.copperBright);
    fillBox(g, 40, 18, CAB_B, 43, 72, CAB_B + 1, 'metal', PALETTE.copperMid);

    // Three slatted pine proofing shelves (y = 24..25, y = 40..41, y = 56..57)
    for (const sy of [24, 40, 56]) {
        for (let sz = 11; sz <= 36; sz += 4) {
            fillBox(g, CAB_L + 3, sy, sz, CAB_R - 3, sy + 1, sz + 2, 'timber', PALETTE.pineLight);
        }
        // 3 round woven rattan bannetons with plump rising dough boules per shelf (9 total!)
        for (const bx of [23, 42, 60]) {
            sculptBannetonDough(g, bx, sy + 2, 24);
        }
    }

    // Left Static Glazed Door Frame (x = 14..41, y = 22..72, z = 39..41)
    fillBox(g, 14, 22, 39, 16, 72, 40, 'timber', PALETTE.pineWarm);
    fillBox(g, 39, 22, 39, 41, 72, 40, 'timber', PALETTE.pineWarm);
    fillBox(g, 14, 22, 39, 41, 25, 40, 'timber', PALETTE.pineMid);
    fillBox(g, 14, 69, 39, 41, 72, 40, 'timber', PALETTE.pineMid);
    fillBox(g, 17, 39, 39, 38, 40, 40, 'timber', PALETTE.pineLight);
    fillBox(g, 17, 55, 39, 38, 56, 40, 'timber', PALETTE.pineLight);
    // Left brass hinges & brass handle
    fillBox(g, 14, 27, 39, 16, 30, 41, 'metal', PALETTE.brassMid);
    fillBox(g, 14, 64, 39, 16, 67, 41, 'metal', PALETTE.brassMid);
    fillBox(g, 39, 44, 40, 40, 50, 41, 'metal', PALETTE.brassGold);

    // -------------------------------------------------------------------------
    // 3. SIDE FLANK PROPS: FLOUR SACK, BAKER'S PEEL & HOURGLASS TIMER
    // -------------------------------------------------------------------------

    // Left flank: plump tied linen flour sack + wooden baker's peel (hitting ENV_X0 = 6!)
    fillBox(g, ENV_X0, 0, 24, 10, 18, 36, 'silk', PALETTE.sackLinen, 'fabric');
    fillBox(g, ENV_X0 + 1, 19, 26, 9, 21, 34, 'silk', PALETTE.sackLinen, 'fabric');
    fillBox(g, ENV_X0, 8, 24, 10, 10, 36, 'silk', PALETTE.bakeryRedStripe);
    fillBox(g, ENV_X0 + 2, 22, 28, 8, 24, 32, 'timber', PALETTE.pineDeep);
    // Wooden oven peel leaning vertically against left side wall
    fillBox(g, 7, 0, 13, 10, 14, 21, 'timber', PALETTE.pineLight);
    fillBox(g, 8, 15, 16, 9, 52, 18, 'timber', PALETTE.pineWarm);

    // Right flank: brass proofing hourglass timer & folded red-striped linen towel (hitting ENV_X1 = 77!)
    fillBox(g, CAB_R + 1, 46, 20, ENV_X1, 48, 28, 'timber', PALETTE.pineDark);
    fillBox(g, CAB_R + 2, 49, 22, ENV_X1 - 1, 50, 26, 'metal', PALETTE.brassGold);
    fillBox(g, CAB_R + 3, 51, 23, ENV_X1 - 2, 55, 25, 'thatch', PALETTE.doughCream);
    fillBox(g, CAB_R + 2, 56, 22, ENV_X1 - 1, 57, 26, 'metal', PALETTE.brassGold);
    // Folded bakery towel hanging on right side brass peg
    fillBox(g, CAB_R + 1, 32, 30, ENV_X1 - 1, 42, 36, 'silk', PALETTE.sackLinen, 'fabric');
    fillBox(g, ENV_X1 - 1, 34, 30, ENV_X1 - 1, 35, 36, 'silk', PALETTE.bakeryRedStripe);
    fillBox(g, ENV_X1 - 1, 39, 30, ENV_X1 - 1, 40, 36, 'silk', PALETTE.bakeryRedStripe);

    // -------------------------------------------------------------------------
    // 4. CABINET CROWN TOP: BRASS THERMOMETER, FLOURED ROLLING PIN & BAKERY LAMP
    // -------------------------------------------------------------------------

    // Stepped pine & copper cornice tabletop (x = 9..74, z = 6..45, y = 73..76, hitting ENV_Z1 = 45!)
    fillBox(g, 9, 73, CAB_B, 74, 76, ENV_Z1, 'timber', PALETTE.pineMid);
    fillBox(g, 9, 75, ENV_Z1 - 1, 74, 76, ENV_Z1, 'metal', PALETTE.copperMid);
    fillBox(g, 9, 75, CAB_B, 74, 76, CAB_B + 1, 'metal', PALETTE.copperMid);

    // 4a. Large Brass Dial Proofing Thermometer on left roof (x = 16..26, z = 24..28, y = 77..87)
    fillBox(g, 20, 77, 25, 22, 79, 27, 'metal', PALETTE.copperBright);
    fillCylinderY(g, 21, 79, 80, 26, 2.5, 'metal', PALETTE.brassDark);
    fillBox(g, 17, 80, 25, 25, 87, 27, 'metal', PALETTE.brassGold);
    fillBox(g, 18, 81, 27, 24, 86, 27, 'plaster', PALETTE.flourWhite);
    // Red thermometer needle on dial face
    fillBox(g, 21, 83, 27, 23, 85, 27, 'plaster', PALETTE.bakeryRedStripe);

    // 4b. Floured Pastry Board, Rolling Pin & Fresh Brioche Loaf (x = 29..53, z = 24..41, y = 77..82)
    fillBox(g, 29, 77, 25, 53, 78, 41, 'timber', PALETTE.pineLight);
    // Flour dust patch on pastry board
    fillBox(g, 32, 78, 28, 48, 78, 38, 'thatch', PALETTE.flourWhite, 'sand');
    // Beechwood rolling pin resting on floured board (z = 35..37)
    fillBox(g, 33, 79, 35, 47, 81, 37, 'timber', PALETTE.pineWarm);
    fillBox(g, 30, 80, 36, 33, 80, 36, 'timber', PALETTE.pineDark);
    fillBox(g, 47, 80, 36, 50, 80, 36, 'timber', PALETTE.pineDark);
    // Golden braided brioche loaf cooling beside rolling pin
    fillBox(g, 35, 79, 27, 46, 82, 32, 'thatch', PALETTE.briocheCrust);
    fillBox(g, 37, 83, 28, 44, 83, 31, 'thatch', PALETTE.doughWarm);

    // 4c. Warm-Glow Brass Bakery Lamp on Curved Gooseneck (x = 58..66, z = 12..32, y = 77..99, 360° GLOW!)
    fillBox(g, 60, 77, 12, 63, 79, 15, 'metal', PALETTE.copperDark);
    fillBox(g, 61, 80, 13, 62, 97, 14, 'metal', PALETTE.brassDark);
    for (let dz = 0; dz <= 14; dz++) {
        const z = 14 + dz;
        const ay = Math.round(96 + Math.sin((dz / 14) * Math.PI) * 3);
        fillBox(g, 61, ay, z, 62, ay + 1, z, 'metal', PALETTE.brassMid);
    }
    fillBox(g, 61, 91, 27, 62, 96, 28, 'metal', PALETTE.brassDark);
    // Flared brass bakery shade (y = 89..91)
    fillCylinderY(g, 61.5, 90, 91, 27.5, 3.4, 'metal', PALETTE.brassGold);
    fillCylinderY(g, 61.5, 89, 89, 27.5, 5.2, 'metal', PALETTE.copperBright);
    // 4x5x4 solid emissive_glow warm amber bakery lamp core (x = 60..63, y = 84..88, z = 26..29)
    fillEmissiveBox(g, 60, 84, 26, 63, 88, 29, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    for (const [bx, bz] of [[59, 25], [64, 25], [59, 30], [64, 30]]) {
        fillBox(g, bx, 83, bz, bx, 89, bz, 'metal', PALETTE.brassDark);
    }
    fillCylinderY(g, 61.5, 82, 83, 27.5, 3.6, 'metal', PALETTE.brassMid);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const rightDoorGrid = buildRightDoorGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(rightDoorGrid, DOOR_NODE);

    // 3 translucent viewing panes for left static glazed door + 4 lantern glass panes around roof lamp
    const lampCx = wx(61.5);
    const lampCy = wy(86.0);
    const lampCz = wz(27.5);
    const lPaneW = Number((4.6 * VS).toFixed(4));
    const lPaneH = Number((5.0 * VS).toFixed(4));
    const lPaneOff = Number((2.5 * VS).toFixed(4));

    const glassPanes = [
        // Left glazed door viewing glass pane (aligned to left door opening x=17..38, y=26..68, z=39.5)
        {
            position: [wx(27.5), wy(47.0), wz(39.5)],
            size: [Number((22 * VS).toFixed(4)), Number((42 * VS).toFixed(4))],
            rotation: [0, 0, 0],
            tint: 0xd8eff5,
            opacity: 0.28,
        },
        // Top brass bakery lamp 4 glass panes
        {
            position: [lampCx, lampCy, Number((lampCz + lPaneOff).toFixed(4))],
            size: [lPaneW, lPaneH],
            rotation: [0, 0, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [lampCx, lampCy, Number((lampCz - lPaneOff).toFixed(4))],
            size: [lPaneW, lPaneH],
            rotation: [0, Math.PI, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [Number((lampCx + lPaneOff).toFixed(4)), lampCy, lampCz],
            size: [lPaneW, lPaneH],
            rotation: [0, Math.PI * 0.5, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [Number((lampCx - lPaneOff).toFixed(4)), lampCy, lampCz],
            size: [lPaneW, lPaneH],
            rotation: [0, -Math.PI * 0.5, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
    ];

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.68,
        metalness: 0.28,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Right glazed door hinged on right cabinet stile (x=69, y=22, z=40; local hinge x=26.5, z=1.5)
    attachHingedDoorChild(handle, DOOR_NODE, rightDoorGrid, [wx(69), wy(22), wz(40)], 26.5, 1.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
