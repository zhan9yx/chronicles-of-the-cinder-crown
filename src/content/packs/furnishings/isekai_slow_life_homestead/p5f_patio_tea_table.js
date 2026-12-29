/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_patio_tea_table.js
 * Phase 5 (Wave P5B15) Homestead Furnishing Upgrade:
 * `c6_home_patio_tea_table` (露台圆茶桌 / Patio Teak Afternoon-Tea Table & Rattan Stool Ensemble).
 * Pack: `pack_c6_isekai_slow_life_homestead`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

function Vector3(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
Vector3.prototype.set = function (x, y, z) { this.x = x; this.y = y; this.z = z; return this; };
Vector3.prototype.copy = function (v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; };
Vector3.prototype.clone = function () { return new Vector3(this.x, this.y, this.z); };
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
Euler.prototype.set = function (x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; };
Euler.prototype.copy = function (e) { this.x = e.x; this.y = e.y; this.z = e.z; this.order = e.order ?? 'XYZ'; return this; };
Euler.prototype.clone = function () { return new Euler(this.x, this.y, this.z, this.order); };
function Quaternion(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
Quaternion.prototype.set = function (x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; };
Quaternion.prototype.copy = function (q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; };
Quaternion.prototype.clone = function () { return new Quaternion(this.x, this.y, this.z, this.w); };
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_patio_tea_table';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c6_home_patio_tea_table',
    name: '露台圆茶桌',
    nameEn: 'Patio Stepped Octagonal Teak Afternoon-Tea Table',
    lore: '铁艺三爪花纹底座托举柚木拼花露台圆茶桌，配两张弧背编藤软垫圆凳共座青石地砖，桌面铺蕾丝半垂方巾、摆青瓷茶壶与双杯、三层黄铜旋转点心塔、陶瓶鲜花与暖光玻璃防风烛灯。',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    actionId: 'sip_tea_at_patio_table',
    tags: Object.freeze(['homestead', 'living', 'patio_tea_table', 'stepped_octagonal_table', 'kingdom_morningstar']),
});

const VS = 0.02;
const GRID_W = 100;
const GRID_H = 72;
const GRID_D = 76;

// Exact occupied footprint envelope: X = 4..95 (1.84m), Z = 6..69 (1.28m)
const ENV_X0 = 4;
const ENV_X1 = 95;
const ENV_Z0 = 6;
const ENV_Z1 = 69;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 50.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 38.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PASTRY_TOP_NODE = 'patio_pastry_turntable_top';

const PALETTE = Object.freeze({
    flagstoneLight: 0x8c877c,
    flagstoneMid: 0x706c62,
    flagstoneGrout: 0x59564e,
    ironBlack: 0x22262c,
    ironMid: 0x363d46,
    ironHighlight: 0x4d5663,
    teakDeep: 0x5e381e,
    teakMid: 0x7a4b29,
    teakWarm: 0x996238,
    teakLight: 0xb87e4b,
    rattanMid: 0xc79b5a,
    rattanLight: 0xdeba7c,
    laceCream: 0xf2ebd9,
    laceShadow: 0xdcd2bc,
    sageTrim: 0x6f9984,
    sageCushion: 0x58826e,
    celadonDark: 0x6ca18d,
    celadonMid: 0x8cc2ad,
    celadonLight: 0xb0decb,
    teaAmber: 0xa8581a,
    brassDark: 0x946b26,
    brassMid: 0xcc9b3d,
    brassGold: 0xe8be58,
    terracotta: 0xbd5d3e,
    sconeGold: 0xe6c88c,
    berryRed: 0xc93445,
    frostingPink: 0xf5d6d9,
    chocolate: 0x4d3020,
    stemGreen: 0x3d7340,
    leafGreen: 0x549456,
    rosePetal: 0xe35b6b,
    daisyYellow: 0xf5c84c,
    lavender: 0x916dd5,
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
    shortName: 'patio_tea_table',
    name: '露台圆茶桌',
    nameEn: 'Patio Stepped Octagonal Teak Afternoon-Tea Table',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.92, y: 0, z: -0.64 }),
        max: Object.freeze({ x: 0.92, y: 1.24, z: 0.64 }),
    }),
    signals: Object.freeze(['seat', 'surface', 'light']),
});

export const furnishingMeta = Object.freeze({
  defaultRecipe: 'steeped_green_tea',
  fluidContainers: Object.freeze([Object.freeze({ id: 'celadon_teacups', closedShell: true, initialMass: 0, initialVolumeLiters: 0, defaultRecipe: 'steeped_green_tea' })]),
    role: 'dining_table',
    functionalSlotType: 'dining_table',
    interactionType: 'sip_tea_at_patio_table',
    wallAffinity: false,
    footprintW: 2,
    footprintD: 2,
    lightRadiusM: 3.5,
    surfaceTopY: wy(40),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(50), z: wz(38), hx: 0.36, hz: 0.36 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c6_home_patio_tea_stool_west',
            '西侧编藤圆凳茶座',
            [wx(16), 0, wz(74)],
            [wx(16), wy(27), wz(38)],
            [wx(16), 0, wz(78)],
        ),
        makeSocket(
            'sock_c6_home_patio_tea_stool_east',
            '东侧编藤圆凳茶座',
            [wx(84), 0, wz(74)],
            [wx(84), wy(27), wz(38)],
            [wx(84), 0, wz(78)],
        ),
        makeSocket(
            'sock_c6_home_patio_pastry_turntable',
            '三层黄铜旋转点心塔',
            [wx(60), 0, wz(72)],
            [wx(60), wy(52), wz(31)],
            [wx(60), 0, wz(76)],
            PASTRY_TOP_NODE,
        ),
        makeSocket(
            'sock_c6_home_patio_candle_lantern',
            '桌心玻璃防风暖光烛灯',
            [wx(50), 0, wz(72)],
            [wx(50), wy(45), wz(40)],
            [wx(50), 0, wz(76)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: PASTRY_TOP_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.45,
        pivot: Object.freeze([wx(60), wy(49), wz(31)]),
        label: '三层黄铜点心塔旋转顶盘',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'patio_tea_seat_west',
            kind: 'seat',
            socket: 'sock_c6_home_patio_tea_stool_west',
            at: Object.freeze([wx(16), wy(27), wz(38)]),
        }),
        Object.freeze({
            id: 'patio_tea_seat_east',
            kind: 'seat',
            socket: 'sock_c6_home_patio_tea_stool_east',
            at: Object.freeze([wx(84), wy(27), wz(38)]),
        }),
        Object.freeze({
            id: 'patio_table_tea_surface',
            kind: 'surface',
            socket: 'sock_c6_home_patio_tea_stool_west',
            at: Object.freeze([wx(50), wy(40), wz(38)]),
            clearanceM: Object.freeze([0.76, 0.36, 0.76]),
            accepts: Object.freeze(['teacup', 'teapot', 'pastry_plate', 'flower_vase']),
        }),
        Object.freeze({
            id: 'pastry_turntable_control',
            kind: 'control',
            node: PASTRY_TOP_NODE,
            socket: 'sock_c6_home_patio_pastry_turntable',
            at: Object.freeze([wx(60), wy(52), wz(31)]),
        }),
        Object.freeze({
            id: 'tabletop_hurricane_candle',
            kind: 'light',
            socket: 'sock_c6_home_patio_candle_lantern',
            at: Object.freeze([wx(50), wy(45), wz(40)]),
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

const DEFAULT_MAT_BY_SURFACE = Object.freeze({
    timber: 'timber',
    endgrain: 'endgrain',
    metal: 'forged_metal',
    ashlar: 'ashlar',
    stone: 'stone',
    tile: 'tile',
    plaster: 'plaster',
    silk: 'fabric',
    fur: 'fabric',
    thatch: 'thatch',
    foliage: 'foliage',
    glaze: 'glaze',
    glass: 'glass',
});

function setCell(g, x, y, z, surface, baseHex, matKey = undefined) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    const resolvedMat = matKey || DEFAULT_MAT_BY_SURFACE[surface] || 'timber';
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
// KINETIC CHILD: ROTATING TOP TIER OF 3-TIER BRASS PASTRY TOWER (AXIS: [0,1,0])
// =============================================================================

function buildPastryTurntableGrid() {
    // 11x9x11 top brass platter + frosted strawberry cake + macarons + brass ring handle
    // localMinY === 0 (zero double-offset!)
    const pw = 11;
    const ph = 9;
    const pd = 11;
    const c = 5;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Central brass hub & rimmed top platter (y = 0..1)
    fillCylinderY(pg, c, 0, 0, c, 1.5, 'metal', PALETTE.brassDark, 'brass');
    fillCylinderY(pg, c, 1, 1, c, 4.6, 'metal', PALETTE.brassGold, 'brass');
    fillCylinderY(pg, c, 1, 1, c, 3.6, 'plaster', PALETTE.laceCream, 'glaze');

    // Sculpted frosted strawberry honey mini-cake & pastel macarons (y = 2..5)
    fillCylinderY(pg, c, 2, 4, c, 2.8, 'plaster', PALETTE.sconeGold, 'plaster');
    fillCylinderY(pg, c, 4, 5, c, 2.5, 'plaster', PALETTE.frostingPink, 'glaze');
    // Bright red strawberries around cake crown
    setCell(pg, c - 1, 6, c - 1, 'plaster', PALETTE.berryRed, 'glaze');
    setCell(pg, c + 1, 6, c - 1, 'plaster', PALETTE.berryRed, 'glaze');
    setCell(pg, c - 1, 6, c + 1, 'plaster', PALETTE.berryRed, 'glaze');
    setCell(pg, c + 1, 6, c + 1, 'plaster', PALETTE.berryRed, 'glaze');
    // Chocolate & lavender macarons at platter edge
    fillBox(pg, 2, 2, 5, 2, 3, 5, 'plaster', PALETTE.chocolate, 'plaster');
    fillBox(pg, 8, 2, 5, 8, 3, 5, 'plaster', PALETTE.lavender, 'plaster');

    // Top brass carrying ring finial rising from center (y = 6..8)
    fillBox(pg, c, 5, c, c, 7, c, 'metal', PALETTE.brassMid, 'brass');
    fillBox(pg, c - 1, 7, c, c + 1, 8, c, 'metal', PALETTE.brassGold, 'brass');

    return pg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.58,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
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
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([px, py, pz]),
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(0, 0, 0, 1),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
    };
    parentHandle.object3D.children = parentHandle.object3D.children || [];
    parentHandle.object3D.children.push(childGroup);
}

// =============================================================================
// CURVED-BACK WOVEN RATTAN PATIO STOOL SCULPTOR
// =============================================================================

function sculptRattanStool(g, cx, cz, backDirX) {
    // 4 slender wrought-iron legs grounded onto flagstone base (y = 2..21)
    const legOffsets = [
        [-6, -6],
        [6, -6],
        [-6, 6],
        [6, 6],
    ];
    for (const [dx, dz] of legOffsets) {
        fillBox(g, cx + dx, 2, cz + dz, cx + dx + 1, 21, cz + dz + 1, 'metal', PALETTE.ironBlack);
        setCell(g, cx + dx, 2, cz + dz, 'metal', PALETTE.brassDark);
    }
    // Circular wrought-iron & brass footrest ring at y = 8..9
    for (let a = 0; a < 36; a++) {
        const ang = (a / 36) * Math.PI * 2;
        const rx = Math.round(cx + Math.cos(ang) * 7.6);
        const rz = Math.round(cz + Math.sin(ang) * 7.6);
        setCell(g, rx, 8, rz, 'metal', a % 6 === 0 ? PALETTE.brassMid : PALETTE.ironMid);
    }

    // Round woven honey-rattan seat frame (r = 9.8, y = 21..24)
    for (let y = 21; y <= 24; y++) {
        for (let dz = -10; dz <= 10; dz++) {
            for (let dx = -10; dx <= 10; dx++) {
                const r = Math.hypot(dx, dz);
                if (r > 9.8) continue;
                const isRim = r >= 8.2;
                const weave = ((dx + dz + y) % 2 === 0) ? PALETTE.rattanMid : PALETTE.rattanLight;
                setCell(g, cx + dx, y, cz + dz, 'timber', isRim ? PALETTE.teakMid : weave);
            }
        }
    }

    // Plump solid-voxel sage-green tufted seat cushion (r = 8.0, y = 25..27)
    for (let dz = -8; dz <= 8; dz++) {
        for (let dx = -8; dx <= 8; dx++) {
            const r = Math.hypot(dx, dz);
            if (r > 8.0) continue;
            const h = r <= 5.5 ? 3 : 2;
            for (let dy = 0; dy < h; dy++) {
                const col = dy === 2 ? PALETTE.sageTrim : PALETTE.sageCushion;
                setCell(g, cx + dx, 25 + dy, cz + dz, 'fur', col);
            }
        }
    }

    // Graceful curved woven rattan half-moon backrest facing away from table (backDirX = -1 or +1)
    for (let a = -72; a <= 72; a += 4) {
        const rad = (a * Math.PI) / 180;
        const bx = Math.round(cx + Math.cos(rad) * 9.5 * backDirX);
        const bz = Math.round(cz + Math.sin(rad) * 9.5);
        // Outer iron backrest uprights at ends & center
        const isPost = Math.abs(a) >= 68 || Math.abs(a) <= 4;
        for (let y = 25; y <= 38; y++) {
            if (isPost) {
                setCell(g, bx, y, bz, 'metal', PALETTE.ironBlack);
            } else if (y >= 29 && y <= 37) {
                const isTopRail = y === 37;
                const weave = (a + y) % 3 === 0 ? PALETTE.rattanLight : PALETTE.rattanMid;
                setCell(g, bx, y, bz, 'timber', isTopRail ? PALETTE.teakWarm : weave);
            }
        }
        // Top teak curved armrest rail (y = 38)
        setCell(g, bx, 38, bz, 'timber', PALETTE.teakMid);
    }
}

// =============================================================================
// MAIN GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const TCX = 50; // Table center X
    const TCZ = 38; // Table center Z

    // -------------------------------------------------------------------------
    // 1. CUT-FLAGSTONE COURTYARD PATIO PLINTH (Y = 0..1, UNITES TABLE & STOOLS)
    // -------------------------------------------------------------------------
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            // Chamfered octagonal patio stone base
            const dx = Math.abs(x - TCX);
            const dz = Math.abs(z - TCZ);
            if (dx + dz > 66) continue;
            const isGrout = (x % 12 === 0) || (z % 12 === 0);
            const isBorder = x === ENV_X0 || x === ENV_X1 || z === ENV_Z0 || z === ENV_Z1 || dx + dz >= 65;
            const col = isBorder
                ? PALETTE.flagstoneGrout
                : isGrout
                    ? PALETTE.flagstoneMid
                    : ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? PALETTE.flagstoneLight : PALETTE.flagstoneMid);
            setCell(g, x, 0, z, 'ashlar', col);
            setCell(g, x, 1, z, 'ashlar', col);
        }
    }

    // -------------------------------------------------------------------------
    // 2. WROUGHT-IRON FILIGREE 3-CLAW PEDESTAL & INLAID TEAK ROUND TEA TABLE
    // -------------------------------------------------------------------------

    // 2a. Central fluted wrought-iron pedestal column with brass collars (y = 2..35)
    fillCylinderY(g, TCX, 2, 6, TCZ, 5.2, 'metal', PALETTE.ironBlack);
    fillCylinderY(g, TCX, 7, 34, TCZ, 3.0, 'metal', PALETTE.ironMid);
    fillCylinderY(g, TCX, 12, 13, TCZ, 3.8, 'metal', PALETTE.brassMid);
    fillCylinderY(g, TCX, 26, 27, TCZ, 3.8, 'metal', PALETTE.brassMid);
    fillCylinderY(g, TCX, 32, 34, TCZ, 6.5, 'metal', PALETTE.ironBlack);

    // Three sweeping wrought-iron filigree claw legs at 120° intervals
    for (let li = 0; li < 3; li++) {
        const ang = (li * Math.PI * 2) / 3 + Math.PI / 6;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);
        for (let step = 0; step <= 14; step++) {
            const t = step / 14;
            const rad = 3.0 + t * 14.0;
            const ly = Math.round(14 * (1 - t) * (1 - t) + 2);
            const lx = Math.round(TCX + cosA * rad);
            const lz = Math.round(TCZ + sinA * rad);
            fillBox(g, lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, 'metal', PALETTE.ironBlack);
            // Upper filigree C-scroll bracket tying column to tabletop underside
            const sy = Math.round(25 + t * 9);
            const sRad = 3.0 + t * 12.0;
            const sx = Math.round(TCX + cosA * sRad);
            const sz = Math.round(TCZ + sinA * sRad);
            fillBox(g, sx, sy, sz, sx + 1, sy + 1, sz + 1, 'metal', PALETTE.ironHighlight);
        }
    }

    // 2b. Round Inlaid Teak Tabletop (r = 21.5, y = 35..38)
    for (let dz = -22; dz <= 22; dz++) {
        for (let dx = -22; dx <= 22; dx++) {
            const r = Math.hypot(dx, dz);
            if (r > 21.5) continue;
            const x = TCX + dx;
            const z = TCZ + dz;
            const isOuterRim = r >= 19.6;
            const isBrassRing = r >= 17.8 && r < 19.2;
            const sector = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 8);
            const woodHex = isOuterRim
                ? PALETTE.teakDeep
                : sector % 2 === 0
                    ? PALETTE.teakWarm
                    : PALETTE.teakMid;
            for (let y = 35; y <= 38; y++) {
                if (y === 38 && isBrassRing) {
                    setCell(g, x, y, z, 'metal', PALETTE.brassMid);
                } else {
                    setCell(g, x, y, z, 'timber', y === 35 ? PALETTE.teakDeep : woodHex);
                }
            }
        }
    }

    // 2c. Half-Draped Cream Lace Square Cloth (Pure Solid Micro-Voxels, y = 35..39)
    for (let dz = -22; dz <= 22; dz++) {
        for (let dx = -22; dx <= 22; dx++) {
            const manhattan = Math.abs(dx) + Math.abs(dz);
            if (manhattan > 24) continue;
            const r = Math.hypot(dx, dz);
            const x = TCX + dx;
            const z = TCZ + dz;
            const isLaceTrim = manhattan >= 22;
            const col = isLaceTrim ? PALETTE.sageTrim : ((dx + dz) % 4 === 0 ? PALETTE.laceShadow : PALETTE.laceCream);
            if (r <= 21.2) {
                setCell(g, x, 39, z, 'silk', col);
            } else if (r <= 22.4) {
                // Draped vertical cloth corner hugging outer edge of teak tabletop (zero detached cells!)
                const dropH = Math.max(1, 25 - manhattan);
                for (let dy = 0; dy <= dropH; dy++) {
                    setCell(g, x, 38 - dy, z, 'silk', dy === dropH ? PALETTE.sageTrim : PALETTE.laceCream);
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 3. TWO MATCHING CURVED-BACK WOVEN RATTAN PATIO STOOLS (WEST & EAST)
    // -------------------------------------------------------------------------
    sculptRattanStool(g, 16, TCZ, -1);
    sculptRattanStool(g, 84, TCZ, 1);

    // -------------------------------------------------------------------------
    // 4. TABLETOP AFTERNOON-TEA ENSEMBLE (PURE SOLID MICRO-VOXELS)
    // -------------------------------------------------------------------------

    // 4a. Celadon Teapot (cx = 39, cz = 32, y = 40..48)
    fillCylinderY(g, 39, 40, 41, 32, 3.0, 'plaster', PALETTE.celadonDark, 'glaze');
    fillCylinderY(g, 39, 42, 45, 32, 3.8, 'plaster', PALETTE.celadonMid, 'glaze');
    fillCylinderY(g, 39, 46, 47, 32, 2.8, 'plaster', PALETTE.celadonLight, 'glaze');
    setCell(g, 39, 48, 32, 'metal', PALETTE.brassGold, 'brass');
    // Curved spout (+X) & arched handle (-X)
    fillBox(g, 42, 42, 32, 44, 43, 32, 'plaster', PALETTE.celadonMid, 'glaze');
    fillBox(g, 44, 43, 32, 45, 45, 32, 'plaster', PALETTE.celadonLight, 'glaze');
    fillBox(g, 34, 42, 32, 35, 46, 32, 'plaster', PALETTE.celadonDark, 'glaze');
    fillBox(g, 35, 46, 32, 37, 46, 32, 'plaster', PALETTE.celadonDark, 'glaze');

    // 4b. Two Dry Hollow Celadon Teacups on Saucers (zero baked static liquid)
    for (const [tx, tz] of [[37, 46], [62, 45]]) {
        fillCylinderY(g, tx, 40, 40, tz, 3.2, 'plaster', PALETTE.celadonLight, 'glaze');
        fillCylinderY(g, tx, 41, 43, tz, 2.1, 'plaster', PALETTE.celadonMid, 'glaze');
        for (let dy = 42; dy <= 43; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                for (let dz = -1; dz <= 1; dz++) {
                    if (dx * dx + dz * dz <= 1.25) {
                        g.clear(tx + dx, dy, tz + dz);
                    }
                }
            }
        }
        setCell(g, tx + 2, 42, tz, 'plaster', PALETTE.celadonLight, 'glaze');
    }

    // 4c. Small Terracotta Vase with Sculpted Solid-Voxel Fresh Flowers (cx = 44, cz = 25, y = 40..54)
    fillCylinderY(g, 44, 40, 41, 25, 2.4, 'ashlar', PALETTE.terracotta, 'tile');
    fillCylinderY(g, 44, 42, 45, 25, 3.0, 'ashlar', PALETTE.terracotta, 'tile');
    fillCylinderY(g, 44, 46, 47, 25, 1.9, 'ashlar', PALETTE.terracotta, 'tile');
    // Green stems & leaf cluster
    fillBox(g, 43, 47, 24, 45, 51, 26, 'timber', PALETTE.stemGreen, 'foliage');
    fillBox(g, 42, 49, 25, 46, 50, 25, 'timber', PALETTE.leafGreen, 'foliage');
    fillBox(g, 44, 49, 23, 44, 50, 27, 'timber', PALETTE.leafGreen, 'foliage');
    // Vibrant rose, daisy & lavender solid-voxel flower heads
    fillBox(g, 43, 52, 24, 45, 54, 26, 'silk', PALETTE.rosePetal, 'foliage');
    fillBox(g, 41, 51, 25, 42, 53, 26, 'silk', PALETTE.daisyYellow, 'foliage');
    fillBox(g, 46, 51, 24, 47, 53, 25, 'silk', PALETTE.lavender, 'foliage');
    fillBox(g, 44, 51, 22, 45, 53, 23, 'silk', PALETTE.daisyYellow, 'foliage');

    // 4d. Static Lower & Middle Tiers of 3-Tier Brass Pastry Tower (cx = 60, cz = 31, y = 40..48)
    fillCylinderY(g, 60, 40, 40, 31, 4.0, 'metal', PALETTE.brassDark, 'brass');
    fillCylinderY(g, 60, 41, 48, 31, 1.2, 'metal', PALETTE.brassMid, 'brass');
    // Tier 1 platter (y = 42) + golden scones & chocolate petit-fours
    fillCylinderY(g, 60, 42, 42, 31, 6.4, 'metal', PALETTE.brassGold, 'brass');
    fillCylinderY(g, 60, 42, 42, 31, 5.4, 'plaster', PALETTE.laceCream, 'glaze');
    for (const [px, pz, col] of [
        [57, 28, PALETTE.sconeGold],
        [63, 28, PALETTE.chocolate],
        [57, 34, PALETTE.frostingPink],
        [63, 34, PALETTE.sconeGold],
    ]) {
        fillBox(g, px, 43, pz, px + 1, 44, pz + 1, 'plaster', col, 'plaster');
    }
    // Tier 2 platter (y = 46) + berry tarts
    fillCylinderY(g, 60, 46, 46, 31, 5.2, 'metal', PALETTE.brassGold, 'brass');
    fillCylinderY(g, 60, 46, 46, 31, 4.2, 'plaster', PALETTE.laceCream, 'glaze');
    for (const [px, pz] of [[58, 29], [62, 29], [58, 33], [62, 33]]) {
        setCell(g, px, 47, pz, 'plaster', PALETTE.sconeGold, 'plaster');
        setCell(g, px, 48, pz, 'plaster', PALETTE.berryRed, 'glaze');
    }

    // 4e. Centerpiece Warm-Glow Hurricane Glass Candle Lantern (cx = 50, cz = 40, y = 40..56)
    fillCylinderY(g, TCX, 40, 42, 40, 4.0, 'metal', PALETTE.brassDark, 'brass');
    fillCylinderY(g, TCX, 42, 42, 40, 3.2, 'metal', PALETTE.brassMid, 'brass');
    // 4x5x4 solid emissive_rune warm amber candle core (x = 48..51, y = 43..47, z = 38..41)
    fillEmissiveBox(g, 48, 43, 38, 51, 47, 41, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    // Four slender brass corner struts & vented brass domed hood (y = 43..55)
    for (const [bx, bz] of [[47, 37], [52, 37], [47, 42], [52, 42]]) {
        fillBox(g, bx, 42, bz, bx, 49, bz, 'metal', PALETTE.brassDark, 'brass');
    }
    fillCylinderY(g, TCX - 0.5, 48, 49, 39.5, 4.2, 'metal', PALETTE.brassMid, 'brass');
    fillCylinderY(g, TCX - 0.5, 50, 51, 39.5, 2.8, 'metal', PALETTE.brassGold, 'brass');
    fillBox(g, 49, 52, 39, 50, 54, 40, 'metal', PALETTE.brassDark, 'brass');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const pastryTopGrid = buildPastryTurntableGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(pastryTopGrid, PASTRY_TOP_NODE);

    const lampCx = wx(49.5);
    const lampCy = wy(45.0);
    const lampCz = wz(39.5);
    const paneW = Number((4.8 * VS).toFixed(4));
    const paneH = Number((5.2 * VS).toFixed(4));
    const paneOff = Number((2.6 * VS).toFixed(4));

    const glassPanes = [
        {
            position: [lampCx, lampCy, Number((lampCz + paneOff).toFixed(4))],
            size: [paneW, paneH],
            rotation: [0, 0, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [lampCx, lampCy, Number((lampCz - paneOff).toFixed(4))],
            size: [paneW, paneH],
            rotation: [0, Math.PI, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [Number((lampCx + paneOff).toFixed(4)), lampCy, lampCz],
            size: [paneW, paneH],
            rotation: [0, Math.PI * 0.5, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [Number((lampCx - paneOff).toFixed(4)), lampCy, lampCz],
            size: [paneW, paneH],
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

    // Rotating upper pastry turntable mounted on brass spindle top (cx=60, y=49, cz=31)
    attachKineticChild(handle, PASTRY_TOP_NODE, pastryTopGrid, [wx(60), wy(49), wz(31)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
