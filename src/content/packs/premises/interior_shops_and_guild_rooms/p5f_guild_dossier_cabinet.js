/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_guild_dossier_cabinet.js
 * Phase 5 (Wave P5B19) Interior Shop & Guild Room Furnishing Upgrade:
 * `c8_shop_furn_guild_dossier_cabinet` (公会档案柜 / Guild Brass-Tag Dossier Cabinet).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_guild_dossier_cabinet';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_guild_dossier_cabinet',
    name: '公会档案柜',
    nameEn: 'Guild Brass-Tag Dossier Cabinet',
    lore: '高挑典雅的胡桃木公会卷宗档案高柜，上中下分列带黄铜铭牌与拉环的多列索引抽屉与开放卷轴格，中下层一格抽屉半拉开露出扎红丝带的火漆羊皮卷宗，中段配可翻折胡桃木写字板，柜顶饰公会金色盾徽与绿玻璃罩黄铜书房暖光顶灯。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    actionId: 'search_guild_dossiers',
    tags: Object.freeze(['premises', 'furnishing', 'guild_room', 'storage_chest', 'dossier_cabinet']),
});

const VS = 0.02;
const GRID_W = 88;
const GRID_H = 122;
const GRID_D = 46;

// Exact occupied footprint envelope: X = 6..81 (1.52m), Z = 6..41 (0.72m)
const ENV_X0 = 6;
const ENV_X1 = 81;
const ENV_Z0 = 6;
const ENV_Z1 = 41;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 44.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 24.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const FLAP_NODE = 'writing_desk_flap';

const PALETTE = Object.freeze({
    walnutDeep: 0x2f1d13,
    walnutDark: 0x442b1c,
    walnutMid: 0x5c3b27,
    walnutWarm: 0x744d33,
    walnutLight: 0x8e6243,
    cedarInterior: 0x9c6e46,
    brassDark: 0x825e20,
    brassMid: 0xbd8d34,
    brassGold: 0xe2b74f,
    goldCrest: 0xf0c954,
    ironBlack: 0x23262c,
    parchmentCream: 0xf0e4c8,
    parchmentAged: 0xdfd0ad,
    vellumIvory: 0xf7f1e0,
    crimsonRibbon: 0xa82424,
    waxSealRed: 0xc92a2a,
    leatherBurgundy: 0x6b2226,
    leatherNavy: 0x22364d,
    leatherForest: 0x254736,
    leatherOchre: 0x9e6c2b,
    baizeEmerald: 0x1f5e3e,
    baizeLight: 0x2c7850,
    emeraldShadeDark: 0x155736,
    emeraldShadeMid: 0x227a4c,
    emeraldShadeBright: 0x38a368,
    amberCore: 0xffdf7a,
    amberWarm: 0xffb53d,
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
    shortName: 'guild_dossier_cabinet',
    name: '公会档案柜',
    nameEn: 'Guild Brass-Tag Dossier Cabinet',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.76, y: 0, z: -0.36 }),
        max: Object.freeze({ x: 0.76, y: 2.42, z: 0.36 }),
    }),
    signals: Object.freeze(['storage', 'station', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'storage_chest',
    functionalSlotType: 'storage_chest',
    interactionType: 'search_guild_dossiers',
    wallAffinity: true,
    footprintW: 2,
    footprintD: 1,
    lightRadiusM: 4.2,
    surfaceTopY: wy(48),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(44), z: wz(30), hx: 0.58, hz: 0.24 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c8_shop_guild_dossier_front',
            '前侧检索公会卷宗工位',
            [wx(44), 0, wz(56)],
            [wx(44), wy(50), wz(38)],
            [wx(44), 0, wz(60)],
        ),
        makeSocket(
            'sock_c8_shop_guild_dossier_flap',
            '中段翻折胡桃木写字板',
            [wx(44), 0, wz(58)],
            [wx(44), wy(46), wz(40)],
            [wx(44), 0, wz(62)],
            FLAP_NODE,
        ),
        makeSocket(
            'sock_c8_shop_guild_dossier_lamp',
            '柜顶绿玻璃罩黄铜书房暖光顶灯',
            [wx(64), 0, wz(56)],
            [wx(64), wy(110), wz(25)],
            [wx(64), 0, wz(60)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: FLAP_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        range: Object.freeze([0, 1.48]),
        speed: 0.7,
        phase: 0,
        pivot: Object.freeze([wx(44), wy(45), wz(36)]),
        label: '翻折胡桃木写字板',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'dossier_archive_station',
            kind: 'station',
            domain: 'archive',
            socket: 'sock_c8_shop_guild_dossier_front',
            at: Object.freeze([wx(44), wy(50), wz(34)]),
        }),
        Object.freeze({
            id: 'dossier_writing_ledge_surface',
            kind: 'surface',
            socket: 'sock_c8_shop_guild_dossier_front',
            at: Object.freeze([wx(44), wy(48), wz(32)]),
            clearanceM: Object.freeze([0.96, 0.34, 0.38]),
            accepts: Object.freeze(['parchment_scroll', 'quill_pen', 'inkwell', 'wax_seal', 'ledger_book']),
        }),
        Object.freeze({
            id: 'writing_desk_flap_control',
            kind: 'control',
            node: FLAP_NODE,
            socket: 'sock_c8_shop_guild_dossier_flap',
            at: Object.freeze([wx(44), wy(46), wz(38)]),
        }),
        Object.freeze({
            id: 'dossier_archive_storage',
            kind: 'storage',
            socket: 'sock_c8_shop_guild_dossier_front',
            at: Object.freeze([0.01, 1.38, 0.04]),
            slots: 12,
            accepts: Object.freeze(['ledger_book', 'parchment_sheet', 'scroll', 'document', 'wax_seal']),
        }),
        Object.freeze({
            id: 'guild_study_crown_lamp_light',
            kind: 'light',
            socket: 'sock_c8_shop_guild_dossier_lamp',
            at: Object.freeze([wx(63.5), wy(110.5), wz(24.5)]),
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
// KINETIC CHILD: ARTICULATED FOLD-DOWN WALNUT WRITING DESK FLAP
// =============================================================================

function buildWritingFlapGrid() {
    // 56 x 4 x 16 walnut fold-down writing leaf with inlaid emerald baize & brass hinges
    // Rear hinge edge at z = 0..1; localMinY === 0 (zero double-offset!)
    const pw = 56;
    const ph = 4;
    const pd = 16;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Solid beveled walnut slab (y = 0..2)
    fillBox(pg, 0, 0, 0, pw - 1, 2, pd - 1, 'timber', PALETTE.walnutMid, 'timber');
    // Darker underside & front edge bevel
    fillBox(pg, 0, 0, 0, pw - 1, 0, pd - 1, 'timber', PALETTE.walnutDark, 'timber');
    fillBox(pg, 0, 1, pd - 2, pw - 1, 2, pd - 1, 'timber', PALETTE.walnutWarm, 'endgrain');

    // Raised walnut perimeter mitered frame on top (y = 3)
    fillBox(pg, 0, 3, 0, pw - 1, 3, 1, 'timber', PALETTE.walnutWarm, 'timber');
    fillBox(pg, 0, 3, pd - 2, pw - 1, 3, pd - 1, 'timber', PALETTE.walnutWarm, 'timber');
    fillBox(pg, 0, 3, 0, 2, 3, pd - 1, 'timber', PALETTE.walnutWarm, 'timber');
    fillBox(pg, pw - 3, 3, 0, pw - 1, 3, pd - 1, 'timber', PALETTE.walnutWarm, 'timber');

    // Inlaid emerald writing baize leather blotter (y = 3, x = 4..51, z = 3..12)
    fillBox(pg, 4, 3, 3, pw - 5, 3, pd - 4, 'silk', PALETTE.baizeEmerald, 'fabric');
    // Subtle lighter emerald inner border & gold tooled corner dots
    fillBox(pg, 5, 3, 4, pw - 6, 3, 4, 'silk', PALETTE.baizeLight, 'fabric');
    fillBox(pg, 5, 3, pd - 5, pw - 6, 3, pd - 5, 'silk', PALETTE.baizeLight, 'fabric');
    setCell(pg, 4, 3, 3, 'metal', PALETTE.brassGold, 'brass');
    setCell(pg, pw - 5, 3, 3, 'metal', PALETTE.brassGold, 'brass');
    setCell(pg, 4, 3, pd - 4, 'metal', PALETTE.brassGold, 'brass');
    setCell(pg, pw - 5, 3, pd - 4, 'metal', PALETTE.brassGold, 'brass');

    // Twin heavy brass strap hinges along rear edge (z = 0..2)
    fillBox(pg, 7, 1, 0, 12, 3, 2, 'metal', PALETTE.brassMid, 'brass');
    fillBox(pg, 8, 3, 0, 11, 3, 1, 'metal', PALETTE.brassGold, 'brass');
    fillBox(pg, pw - 13, 1, 0, pw - 8, 3, 2, 'metal', PALETTE.brassMid, 'brass');
    fillBox(pg, pw - 12, 3, 0, pw - 9, 3, 1, 'metal', PALETTE.brassGold, 'brass');

    // Front brass latch plate & tiny center pull lip
    fillBox(pg, 24, 1, pd - 1, 31, 2, pd - 1, 'metal', PALETTE.brassGold, 'brass');
    fillBox(pg, 26, 0, pd - 2, 29, 0, pd - 1, 'metal', PALETTE.brassDark, 'brass');

    // Brass corner protectors on front corners
    fillBox(pg, 0, 1, pd - 3, 2, 3, pd - 1, 'metal', PALETTE.brassMid, 'brass');
    fillBox(pg, pw - 3, 1, pd - 3, pw - 1, 3, pd - 1, 'metal', PALETTE.brassMid, 'brass');

    return pg;
}

function attachHingedFlapChild(parentHandle, nodeName, subGrid, worldPivot, hingeVoxelX, hingeVoxelZ, lodLevel) {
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
        roughness: 0.62,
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
// DRAWER, SCROLL & HERALDIC CREST SCULPTORS
// =============================================================================

function sculptDrawerFront(g, x0, y0, x1, y1, zFront, toneHex) {
    // Beveled walnut drawer front
    fillBox(g, x0, y0, zFront - 1, x1, y1, zFront, 'timber', toneHex);
    // Darker top/bottom bevel edges for sharp silhouette
    fillBox(g, x0, y0, zFront, x1, y0, zFront, 'timber', PALETTE.walnutDark);
    fillBox(g, x0, y1, zFront, x1, y1, zFront, 'timber', PALETTE.walnutLight);

    const mx = Math.floor((x0 + x1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);

    // Brass index nameplate frame on upper half of drawer
    const tagY = Math.min(y1 - 1, my + 2);
    fillBox(g, mx - 3, tagY - 1, zFront, mx + 3, tagY + 1, zFront + 1, 'metal', PALETTE.brassMid);
    fillBox(g, mx - 2, tagY, zFront + 1, mx + 2, tagY, zFront + 1, 'plaster', PALETTE.vellumIvory, 'fabric');

    // Brass pull ring / handle on lower half of drawer
    const pullY = Math.max(y0 + 1, my - 2);
    fillBox(g, mx - 2, pullY, zFront + 1, mx + 2, pullY, zFront + 1, 'metal', PALETTE.brassGold);
    setCell(g, mx - 1, pullY - 1, zFront + 1, 'metal', PALETTE.brassDark);
    setCell(g, mx + 1, pullY - 1, zFront + 1, 'metal', PALETTE.brassDark);
    setCell(g, mx, pullY - 1, zFront + 1, 'metal', PALETTE.brassGold);
}

function sculptRolledScrollZ(g, cx, cy, z0, z1, parchmentHex, hasRibbon = true) {
    // 3x3 rounded parchment scroll running along Z axis
    fillBox(g, cx - 1, cy - 1, z0, cx + 1, cy + 1, z1, 'plaster', parchmentHex, 'fabric');
    // Dark hollow scroll core at front tip
    setCell(g, cx, cy, z1, 'timber', PALETTE.walnutDeep);
    // Crimson silk tie ribbon + bright red wax seal
    if (hasRibbon) {
        const mz = Math.floor((z0 + z1) * 0.5) + 1;
        fillBox(g, cx - 1, cy - 1, mz, cx + 1, cy + 1, mz + 1, 'silk', PALETTE.crimsonRibbon);
        setCell(g, cx, cy + 1, mz + 1, 'plaster', PALETTE.waxSealRed, 'glaze');
    }
}

// =============================================================================
// MAIN CABINET BODY BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const CAB_L = 10;
    const CAB_R = 77;
    const CAB_B = 6;
    const CAB_F = 34;

    // -------------------------------------------------------------------------
    // 1. MOLDED WALNUT BASE PLINTH & BRACKET FEET (y = 0..7)
    // -------------------------------------------------------------------------
    // Four sturdy walnut corner bracket feet (y = 0..3) + recessed plinth skirt
    fillBox(g, 8, 0, CAB_B, 17, 4, 14, 'timber', PALETTE.walnutDeep);
    fillBox(g, 70, 0, CAB_B, 79, 4, 14, 'timber', PALETTE.walnutDeep);
    fillBox(g, 8, 0, 29, 17, 4, 37, 'timber', PALETTE.walnutDeep);
    fillBox(g, 70, 0, 29, 79, 4, 37, 'timber', PALETTE.walnutDeep);
    // Brass corner kick-plates on front feet
    fillBox(g, 8, 0, 36, 11, 3, 37, 'metal', PALETTE.brassDark);
    fillBox(g, 76, 0, 36, 79, 3, 37, 'metal', PALETTE.brassDark);

    // Recessed center base apron & stepped plinth crown (y = 2..7)
    fillBox(g, 11, 2, CAB_B + 1, 76, 5, 35, 'timber', PALETTE.walnutDark);
    fillBox(g, 8, 5, CAB_B, 79, 7, 37, 'timber', PALETTE.walnutMid);
    fillBox(g, 9, 7, 36, 78, 7, 37, 'timber', PALETTE.walnutWarm);

    // -------------------------------------------------------------------------
    // 2. MAIN TALL WALNUT CARCASS & 360-DEGREE WAINSCOTING (y = 8..96)
    // -------------------------------------------------------------------------
    // Solid structural carcass shell
    fillBox(g, CAB_L, 8, CAB_B, CAB_R, 96, CAB_F, 'timber', PALETTE.walnutMid);

    // Decorative side wainscot recesses on left (x = 10) & right (x = 77)
    for (const [y0, y1] of [[12, 41], [50, 68], [73, 93]]) {
        fillBox(g, CAB_L, y0, 11, CAB_L, y1, 29, 'timber', PALETTE.walnutDark);
        fillBox(g, CAB_L, y0 + 2, 13, CAB_L, y1 - 2, 27, 'timber', PALETTE.walnutWarm);
        fillBox(g, CAB_R, y0, 11, CAB_R, y1, 29, 'timber', PALETTE.walnutDark);
        fillBox(g, CAB_R, y0 + 2, 13, CAB_R, y1 - 2, 27, 'timber', PALETTE.walnutWarm);
    }

    // 360-degree rear wall recessed wainscoting panels (z = 6..7) + brass corner straps
    for (const [x0, x1] of [[14, 32], [35, 52], [55, 73]]) {
        for (const [y0, y1] of [[12, 42], [49, 68], [73, 93]]) {
            fillBox(g, x0, y0, CAB_B, x1, y1, CAB_B, 'timber', PALETTE.walnutDark);
            fillBox(g, x0 + 2, y0 + 2, CAB_B, x1 - 2, y1 - 2, CAB_B, 'timber', PALETTE.walnutWarm);
        }
    }
    for (const yStrap of [10, 45, 70, 94]) {
        fillBox(g, CAB_L, yStrap, CAB_B, CAB_L + 3, yStrap + 1, CAB_B + 1, 'metal', PALETTE.brassDark);
        fillBox(g, CAB_R - 3, yStrap, CAB_B, CAB_R, yStrap + 1, CAB_B + 1, 'metal', PALETTE.brassDark);
    }

    // Front corner fluted pilasters (x = 10..12, x = 75..77)
    fillBox(g, CAB_L, 8, CAB_F - 1, CAB_L + 2, 96, CAB_F + 1, 'timber', PALETTE.walnutDark);
    fillBox(g, CAB_R - 2, 8, CAB_F - 1, CAB_R, 96, CAB_F + 1, 'timber', PALETTE.walnutDark);
    fillBox(g, CAB_L + 1, 10, CAB_F + 1, CAB_L + 1, 94, CAB_F + 1, 'timber', PALETTE.walnutLight);
    fillBox(g, CAB_R - 1, 10, CAB_F + 1, CAB_R - 1, 94, CAB_F + 1, 'timber', PALETTE.walnutLight);

    // -------------------------------------------------------------------------
    // 3. LOWER SECTION: 3x3 BRASS-TAG INDEX DRAWERS + HALF-OPEN HERO DRAWER (y = 8..43)
    // -------------------------------------------------------------------------
    // Vertical & horizontal dark reveal rails separating the 3x3 lower drawers
    fillBox(g, 13, 8, CAB_F - 1, 74, 43, CAB_F, 'timber', PALETTE.walnutDeep);

    const lowerCols = [
        [14, 32],
        [35, 52],
        [55, 73],
    ];
    const lowerRows = [
        [9, 19],
        [21, 31],
        [33, 42],
    ];

    for (let r = 0; r < lowerRows.length; r++) {
        const [ry0, ry1] = lowerRows[r];
        for (let c = 0; c < lowerCols.length; c++) {
            const [cx0, cx1] = lowerCols[c];
            // Center-top drawer (r=2, c=1) is pulled HALF-OPEN!
            if (r === 2 && c === 1) continue;
            const tone = (r + c) % 2 === 0 ? PALETTE.walnutMid : PALETTE.walnutWarm;
            sculptDrawerFront(g, cx0, ry0, cx1, ry1, CAB_F, tone);
        }
    }

    // HERO HALF-OPEN CENTER DRAWER (x = 35..52, y = 33..42, pulled forward to z = 41 = ENV_Z1!)
    // Hollow recessed cavity inside cabinet behind pulled drawer
    clearBox(g, 35, 33, 24, 52, 42, CAB_F);
    // Pulled-out cedar drawer side walls & bottom (z = 26..40)
    fillBox(g, 35, 33, 26, 52, 34, 40, 'timber', PALETTE.cedarInterior);
    fillBox(g, 35, 34, 26, 36, 41, 40, 'timber', PALETTE.cedarInterior);
    fillBox(g, 51, 34, 26, 52, 41, 40, 'timber', PALETTE.cedarInterior);
    // Pulled-out walnut drawer front face at z = 40..41 (with brass nameplate & ring pull)
    sculptDrawerFront(g, 35, 33, 52, 42, 40, PALETTE.walnutWarm);
    // Stacked crimson-ribbon & red-wax-sealed parchment dossier scrolls nestled inside open drawer!
    fillBox(g, 37, 35, 28, 50, 36, 39, 'plaster', PALETTE.parchmentAged, 'fabric');
    sculptRolledScrollZ(g, 39, 38, 27, 39, PALETTE.parchmentCream, true);
    sculptRolledScrollZ(g, 43, 38, 26, 39, PALETTE.vellumIvory, true);
    sculptRolledScrollZ(g, 47, 38, 28, 39, PALETTE.parchmentAged, true);
    // Top angled dossier scroll resting across the others with prominent red wax seal
    sculptRolledScrollZ(g, 41, 41, 29, 39, PALETTE.parchmentCream, true);
    sculptRolledScrollZ(g, 46, 41, 30, 38, PALETTE.vellumIvory, true);
    setCell(g, 41, 42, 35, 'plaster', PALETTE.waxSealRed, 'glaze');
    setCell(g, 42, 42, 35, 'plaster', PALETTE.waxSealRed, 'glaze');

    // -------------------------------------------------------------------------
    // 4. MID WAIST LEDGE & HINGE RAIL FOR WRITING DESK FLAP (y = 44..47)
    // -------------------------------------------------------------------------
    fillBox(g, 9, 44, CAB_B, 78, 47, 36, 'timber', PALETTE.walnutDark);
    fillBox(g, 9, 46, 35, 78, 47, 36, 'timber', PALETTE.walnutWarm);
    fillBox(g, 11, 45, 36, 76, 45, 36, 'metal', PALETTE.brassMid);

    // -------------------------------------------------------------------------
    // 5. MID-UPPER SECTION: OPEN SCROLL PIGEONHOLES, CHARTER NICHE & BOUND CHRONICLES (y = 48..70)
    // -------------------------------------------------------------------------
    // Carve open recessed alcove (x = 13..74, y = 48..69, z = 11..34)
    clearBox(g, 13, 48, 11, 74, 69, CAB_F);
    // Warm cedar interior backing & floor
    fillBox(g, 13, 48, 10, 74, 69, 11, 'timber', PALETTE.walnutDark);
    fillBox(g, 13, 48, 11, 74, 48, CAB_F, 'timber', PALETTE.cedarInterior);

    // Two main vertical bay dividers (x = 33..34, x = 53..54)
    fillBox(g, 33, 48, 11, 34, 69, CAB_F, 'timber', PALETTE.walnutMid);
    fillBox(g, 53, 48, 11, 54, 69, CAB_F, 'timber', PALETTE.walnutMid);

    // 5a. LEFT BAY (x = 13..32): 3x2 Open Scroll Pigeonholes filled with ribboned scrolls
    fillBox(g, 13, 58, 12, 32, 59, CAB_F, 'timber', PALETTE.walnutWarm);
    fillBox(g, 19, 49, 12, 20, 69, CAB_F, 'timber', PALETTE.walnutWarm);
    fillBox(g, 26, 49, 12, 27, 69, CAB_F, 'timber', PALETTE.walnutWarm);

    const cubbyXs = [16, 23, 30];
    const cubbyYs = [51, 55, 62, 66];
    for (let ci = 0; ci < cubbyXs.length; ci++) {
        for (let ri = 0; ri < cubbyYs.length; ri++) {
            const pHex = (ci + ri) % 2 === 0 ? PALETTE.parchmentCream : PALETTE.parchmentAged;
            const protrude = (ci + ri) % 3 === 0 ? 35 : 33;
            sculptRolledScrollZ(g, cubbyXs[ci], cubbyYs[ri], 15, protrude, pHex, (ci + ri) % 2 === 0);
        }
    }

    // 5b. CENTER BAY (x = 35..52): Guild Charter Niche with velvet backing, standing folio & wax seal kit
    fillBox(g, 36, 50, 11, 51, 68, 12, 'silk', PALETTE.leatherBurgundy);
    // Decorative walnut arch corners at top of center niche
    fillBox(g, 35, 66, 33, 38, 69, CAB_F, 'timber', PALETTE.walnutDark);
    fillBox(g, 49, 66, 33, 52, 69, CAB_F, 'timber', PALETTE.walnutDark);
    fillBox(g, 39, 68, 33, 48, 69, CAB_F, 'timber', PALETTE.walnutWarm);
    // Standing open guild charter ledger on small walnut easel (x = 39..48, y = 49..64, z = 14..20)
    fillBox(g, 40, 49, 15, 47, 51, 20, 'timber', PALETTE.walnutDark);
    fillBox(g, 39, 51, 14, 48, 64, 17, 'plaster', PALETTE.vellumIvory, 'fabric');
    fillBox(g, 38, 51, 13, 49, 64, 14, 'silk', PALETTE.leatherBurgundy);
    // Gold calligraphy lines & red guild wax seal on charter page
    fillBox(g, 41, 61, 17, 46, 61, 17, 'metal', PALETTE.brassGold);
    fillBox(g, 41, 58, 17, 46, 58, 17, 'timber', PALETTE.walnutDark);
    fillBox(g, 41, 55, 17, 45, 55, 17, 'timber', PALETTE.walnutDark);
    fillBox(g, 45, 52, 17, 47, 54, 18, 'plaster', PALETTE.waxSealRed, 'glaze');
    // Brass inkwell + white feather quill + wax seal stamp resting in front of niche
    fillBox(g, 36, 49, 25, 39, 52, 28, 'metal', PALETTE.brassGold);
    fillBox(g, 37, 53, 26, 38, 54, 27, 'metal', PALETTE.ironBlack);
    // Angled quill feather rising from inkwell
    for (let q = 0; q < 7; q++) {
        setCell(g, 37 + Math.floor(q / 2), 54 + q, 26, 'plaster', PALETTE.vellumIvory, 'feather');
        if (q >= 3) setCell(g, 38 + Math.floor(q / 2), 54 + q, 26, 'plaster', PALETTE.parchmentCream, 'feather');
    }
    // Brass wax seal stamper on right of center niche
    fillCylinderY(g, 49.5, 49, 50, 26.5, 1.5, 'metal', PALETTE.brassMid);
    fillBox(g, 49, 51, 26, 50, 54, 27, 'timber', PALETTE.leatherBurgundy);

    // 5c. RIGHT BAY (x = 55..74): Two shelves of bound guild chronicle books
    fillBox(g, 55, 58, 12, 74, 59, CAB_F, 'timber', PALETTE.walnutWarm);
    const bookColors = [
        PALETTE.leatherBurgundy,
        PALETTE.leatherNavy,
        PALETTE.leatherForest,
        PALETTE.leatherOchre,
        PALETTE.leatherBurgundy,
        PALETTE.leatherNavy,
    ];
    // Lower shelf books (y = 49..57)
    let bx = 56;
    for (let bi = 0; bi < 6 && bx + 2 <= 73; bi++) {
        const bh = 6 + (bi % 3);
        const bw = bi % 2 === 0 ? 2 : 3;
        fillBox(g, bx, 49, 18, bx + bw - 1, 49 + bh, 32, 'silk', bookColors[bi]);
        // Gold spine bands facing +Z
        fillBox(g, bx, 51, 32, bx + bw - 1, 51, 32, 'metal', PALETTE.brassGold);
        fillBox(g, bx, 49 + bh - 1, 32, bx + bw - 1, 49 + bh - 1, 32, 'metal', PALETTE.brassGold);
        bx += bw;
    }
    // Upper shelf books (y = 60..68) + horizontal ledger stack
    bx = 56;
    for (let bi = 0; bi < 4 && bx + 2 <= 67; bi++) {
        const bh = 7 + (bi % 2);
        fillBox(g, bx, 60, 19, bx + 2, 60 + bh, 32, 'silk', bookColors[(bi + 2) % bookColors.length]);
        fillBox(g, bx, 62, 32, bx + 2, 62, 32, 'metal', PALETTE.brassGold);
        fillBox(g, bx, 66, 32, bx + 2, 66, 32, 'metal', PALETTE.brassGold);
        bx += 3;
    }
    // Horizontal stacked ledgers on right end of upper shelf
    fillBox(g, 68, 60, 18, 73, 62, 32, 'silk', PALETTE.leatherForest);
    fillBox(g, 68, 63, 19, 73, 65, 31, 'silk', PALETTE.leatherBurgundy);
    fillBox(g, 69, 61, 32, 72, 61, 32, 'plaster', PALETTE.parchmentCream, 'fabric');

    // -------------------------------------------------------------------------
    // 6. UPPER SECTION: 4x2 NARROW BRASS-TAG INDEX DRAWERS (y = 70..96)
    // -------------------------------------------------------------------------
    // Horizontal divider rail
    fillBox(g, 11, 70, CAB_B, 76, 72, CAB_F + 1, 'timber', PALETTE.walnutDark);
    fillBox(g, 13, 73, CAB_F - 1, 74, 95, CAB_F, 'timber', PALETTE.walnutDeep);

    const upperCols = [
        [14, 27],
        [29, 42],
        [45, 58],
        [60, 73],
    ];
    const upperRows = [
        [74, 83],
        [85, 94],
    ];
    for (let r = 0; r < upperRows.length; r++) {
        const [ry0, ry1] = upperRows[r];
        for (let c = 0; c < upperCols.length; c++) {
            const [cx0, cx1] = upperCols[c];
            const tone = (r + c) % 2 === 0 ? PALETTE.walnutWarm : PALETTE.walnutMid;
            sculptDrawerFront(g, cx0, ry0, cx1, ry1, CAB_F, tone);
        }
    }

    // -------------------------------------------------------------------------
    // 7. SIDE FLANK PROPS (HITTING ENV_X0 = 6 & ENV_X1 = 81 FOR TIGHT FOOTPRINT!)
    // -------------------------------------------------------------------------
    // Left flank: standing walnut scroll-tube quiver with rolled guild maps (x = 6..9, y = 0..38, z = 14..24)
    fillBox(g, ENV_X0, 0, 15, CAB_L - 1, 28, 24, 'timber', PALETTE.walnutDark);
    fillBox(g, ENV_X0, 3, 15, CAB_L - 1, 4, 24, 'metal', PALETTE.brassMid);
    fillBox(g, ENV_X0, 24, 15, CAB_L - 1, 25, 24, 'metal', PALETTE.brassMid);
    fillBox(g, ENV_X0 + 1, 29, 16, CAB_L - 2, 37, 19, 'plaster', PALETTE.parchmentCream, 'fabric');
    fillBox(g, ENV_X0 + 1, 29, 20, CAB_L - 2, 35, 23, 'plaster', PALETTE.parchmentAged, 'fabric');
    setCell(g, ENV_X0 + 1, 33, 17, 'silk', PALETTE.crimsonRibbon);

    // Right flank: brass key-board bracket with hanging archive keys + brass bell (x = 78..81, y = 44..66, z = 16..26)
    fillBox(g, CAB_R + 1, 56, 16, ENV_X1 - 1, 64, 26, 'timber', PALETTE.walnutWarm);
    fillBox(g, CAB_R + 1, 61, 17, ENV_X1, 62, 25, 'metal', PALETTE.brassMid);
    for (const kz of [18, 21, 24]) {
        fillBox(g, ENV_X1 - 1, 54, kz, ENV_X1, 60, kz, 'metal', PALETTE.brassGold);
        setCell(g, ENV_X1, 53, kz, 'metal', PALETTE.brassDark);
    }

    // -------------------------------------------------------------------------
    // 8. STEPPED DENTIL CORNICE, GUILD GOLDEN SHIELD CREST & EMERALD CROWN LAMP (y = 96..121)
    // -------------------------------------------------------------------------
    // Stepped walnut crown cornice (y = 96..101)
    fillBox(g, 9, 96, CAB_B, 78, 98, 36, 'timber', PALETTE.walnutDark);
    fillBox(g, 8, 99, CAB_B, 79, 101, 38, 'timber', PALETTE.walnutMid);
    fillBox(g, 8, 101, 37, 79, 101, 38, 'timber', PALETTE.walnutLight);
    // Carved dentil teeth along front cornice frieze (y = 98, z = 37)
    for (let dx = 10; dx <= 76; dx += 4) {
        fillBox(g, dx, 98, 37, dx + 1, 98, 37, 'timber', PALETTE.walnutWarm);
    }
    // Thin brass crown inlay fillet
    fillBox(g, 9, 99, 38, 78, 99, 38, 'metal', PALETTE.brassGold);

    // 8a. CENTRAL GOLDEN GUILD HERALDIC SHIELD CREST (x = 36..51, y = 102..116, z = 30..36)
    // Sculpted walnut pediment & twin side scroll volutes
    fillBox(g, 33, 102, 30, 54, 105, 34, 'timber', PALETTE.walnutDark);
    fillBox(g, 35, 106, 30, 52, 111, 33, 'timber', PALETTE.walnutMid);
    fillBox(g, 38, 112, 30, 49, 115, 33, 'timber', PALETTE.walnutWarm);
    // Pointed heraldic shield face (z = 34..36, visible from front & rear!)
    for (let sy = 0; sy <= 12; sy++) {
        const halfW = sy < 4 ? Math.max(1, Math.floor(sy * 1.4) + 1) : 6;
        const y = 103 + sy;
        // Golden shield border
        fillBox(g, 44 - halfW, y, 34, 43 + halfW, y, 35, 'metal', PALETTE.goldCrest);
        // Deep crimson-burgundy heraldic field inside
        if (halfW >= 2 && sy >= 2 && sy <= 10) {
            fillBox(g, 44 - halfW + 1, y, 35, 43 + halfW - 1, y, 35, 'silk', PALETTE.leatherBurgundy);
        }
    }
    // Raised golden guild cross & crown emblem on shield center (z = 36)
    fillBox(g, 43, 106, 36, 44, 113, 36, 'metal', PALETTE.goldCrest);
    fillBox(g, 40, 109, 36, 47, 110, 36, 'metal', PALETTE.goldCrest);
    fillBox(g, 41, 115, 34, 46, 117, 35, 'metal', PALETTE.brassGold);
    // Rear golden shield emblem so back view is equally ornate
    fillBox(g, 41, 105, 30, 46, 112, 30, 'metal', PALETTE.brassGold);

    // 8b. LEFT CROWN STACKED ARCHIVE FOLIOS & SEALED SCROLL (x = 13..29, y = 102..111, z = 16..31)
    fillBox(g, 14, 102, 17, 28, 105, 30, 'silk', PALETTE.leatherNavy);
    fillBox(g, 15, 103, 30, 27, 104, 30, 'metal', PALETTE.brassGold);
    fillBox(g, 15, 106, 18, 27, 109, 29, 'silk', PALETTE.leatherBurgundy);
    fillBox(g, 16, 107, 29, 26, 108, 29, 'plaster', PALETTE.parchmentCream, 'fabric');
    sculptRolledScrollZ(g, 21, 111, 18, 30, PALETTE.vellumIvory, true);

    // 8c. RIGHT CROWN EMERALD-GLASS-SHADE BRASS STUDY LAMP (x = 57..70, y = 102..120, z = 18..31, 360° GLOW!)
    // Stepped turned brass lamp pedestal base (y = 102..105)
    fillCylinderY(g, 63.5, 102, 103, 24.5, 4.8, 'metal', PALETTE.brassDark);
    fillCylinderY(g, 63.5, 104, 105, 24.5, 3.2, 'metal', PALETTE.brassGold);
    // Central turned brass lamp stem (y = 106..108)
    fillBox(g, 63, 106, 24, 64, 108, 25, 'metal', PALETTE.brassMid);

    // 4x4x4 solid emissive_glow warm amber study bulb core (x = 62..65, y = 109..112, z = 23..26)
    fillEmissiveBox(g, 62, 109, 23, 65, 112, 26, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');

    // Four slender brass corner lamp ribs framing the glowing core (open on all 4 faces!)
    for (const [rx, rz] of [[61, 22], [66, 22], [61, 27], [66, 27]]) {
        fillBox(g, rx, 108, rz, rx, 113, rz, 'metal', PALETTE.brassDark);
    }

    // Classic Banker/Study Emerald-Green Dome Shade (y = 113..117) with brass finial (y = 118..120)
    fillCylinderY(g, 63.5, 113, 114, 24.5, 6.2, 'tile', PALETTE.emeraldShadeBright);
    fillCylinderY(g, 63.5, 115, 116, 24.5, 4.8, 'tile', PALETTE.emeraldShadeMid);
    fillCylinderY(g, 63.5, 117, 117, 24.5, 3.0, 'tile', PALETTE.emeraldShadeDark);
    // Hollow underside of shade right above bulb so warm light shines down and outward 360°
    clearBox(g, 61, 113, 22, 66, 113, 27);
    // Brass crown cap & finial spire
    fillCylinderY(g, 63.5, 118, 118, 24.5, 2.0, 'metal', PALETTE.brassGold);
    fillBox(g, 63, 119, 24, 64, 120, 25, 'metal', PALETTE.goldCrest);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const flapGrid = buildWritingFlapGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(flapGrid, FLAP_NODE);

    // 4 emerald-tinted translucent glass shade panes around the study crown lamp core
    const lampCx = wx(63.5);
    const lampCy = wy(110.5);
    const lampCz = wz(24.5);
    const paneW = Number((5.2 * VS).toFixed(4));
    const paneH = Number((4.8 * VS).toFixed(4));
    const paneOff = Number((2.7 * VS).toFixed(4));

    const glassPanes = [
        {
            position: [lampCx, lampCy, Number((lampCz + paneOff).toFixed(4))],
            size: [paneW, paneH],
            rotation: [0, 0, 0],
            tint: 0x6ee0a0,
            opacity: 0.34,
        },
        {
            position: [lampCx, lampCy, Number((lampCz - paneOff).toFixed(4))],
            size: [paneW, paneH],
            rotation: [0, Math.PI, 0],
            tint: 0x6ee0a0,
            opacity: 0.34,
        },
        {
            position: [Number((lampCx + paneOff).toFixed(4)), lampCy, lampCz],
            size: [paneW, paneH],
            rotation: [0, Math.PI * 0.5, 0],
            tint: 0x6ee0a0,
            opacity: 0.34,
        },
        {
            position: [Number((lampCx - paneOff).toFixed(4)), lampCy, lampCz],
            size: [paneW, paneH],
            rotation: [0, -Math.PI * 0.5, 0],
            tint: 0x6ee0a0,
            opacity: 0.34,
        },
    ];

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.64,
        metalness: 0.28,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Fold-down walnut writing desk flap hinged along cabinet waist front (x=44, y=45, z=36; local hinge x=27.5, z=0.5)
    attachHingedFlapChild(handle, FLAP_NODE, flapGrid, [wx(44), wy(45), wz(36)], 27.5, 0.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
