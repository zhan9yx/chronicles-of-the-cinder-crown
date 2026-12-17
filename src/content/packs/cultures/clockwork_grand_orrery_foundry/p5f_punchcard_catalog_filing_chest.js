/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p5f_punchcard_catalog_filing_chest.js
 * Phase 5 (Wave P5B12) Furnishing Upgrade:
 * `c4_cw_furn_punchcard_catalog_filing_chest` (打孔铜片古遗迹档案索引柜 / Clockwork Punchcard Catalog Filing Chest).
 * Pack: `pack_c4_culture_clockwork_grand_orrery_foundry`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_cw_furn_punchcard_catalog_filing_chest';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '打孔铜片古遗迹档案索引柜',
    nameEn: 'Clockwork Punchcard Catalog Filing Chest',
    lore: '深胡桃木与铆接红铜包边高档案索引柜，正面排布十二格带黄铜标签框与月牙拉手的窄卡片抽屉，两格可滑动抽屉露出满匣打孔铜片；柜顶设考工打孔读取机、旋转黄铜手轮、符文指示屏与绿罩黄铜阅读台灯。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    tags: Object.freeze(['culture', 'clockwork', 'furnishing', 'storage_chest', 'archive', 'punchcard', 'phase5']),
});

const VS = 0.016; // 16mm precision clockwork joinery
const GRID_W = 96;  // 1.536m
const GRID_H = 122; // 1.952m
const GRID_D = 54;  // 0.864m

const ENV_X0 = 8;
const ENV_X1 = 87;
const ENV_Z0 = 6;
const ENV_Z1 = 47;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 48.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DRAWER_MID_NODE = 'drawer_punchcard_mid';
const DRAWER_TOP_NODE = 'drawer_punchcard_top_right';
const WHEEL_NODE = 'reader_crank_handwheel';

const PAL = Object.freeze({
    walnutDeep: 0x2b1a10,
    walnutDark: 0x422818,
    walnutMid: 0x5c3923,
    walnutWarm: 0x784c30,
    oakDrawer: 0x875938,
    ironDeep: 0x1a1e26,
    ironMid: 0x303745,
    copperDeep: 0x7d3b22,
    copperMid: 0xb35a34,
    copperBright: 0xd97a4a,
    brassDark: 0x997024,
    brassBright: 0xdba944,
    goldLeaf: 0xf5cd5c,
    ivoryLabel: 0xe8dcc2,
    inkDark: 0x2c1f16,
    emeraldDeep: 0x0f4d31,
    emeraldMid: 0x1c7a4d,
    emeraldBright: 0x2ea669,
    lampAmber: 0xffd06b,
    runeCyan: 0x45e8ff,
    runeDeep: 0x123e4d,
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
    shortName: 'punchcard_catalog_filing_chest',
    packId: 'pack_c4_culture_clockwork_grand_orrery_foundry',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.86,
    purchaseCostGp: 142,
    requiresFrontAccessClearance: true,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'storage_chest',
    storageProfile: Object.freeze({
        kind: 'archival_punchcard_drawers',
        slots: 12,
    }),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_punchcard_reader',
            '柜顶打孔铜片读取机操作位',
            [-0.18, 0, 0.92],
            [wx(34), wy(96), 0.42],
            [-0.18, 0, 1.06],
        ),
        makeSocket(
            'sock_drawer_mid',
            '中排打孔铜片档案抽屉拉取位',
            [0, 0, 0.92],
            [wx(47.5), wy(52), 0.48],
            [0, 0, 1.06],
            DRAWER_MID_NODE,
        ),
        makeSocket(
            'sock_drawer_top_right',
            '右上排打孔铜片档案抽屉拉取位',
            [0.36, 0, 0.92],
            [wx(71), wy(68), 0.48],
            [0.36, 0, 1.06],
            DRAWER_TOP_NODE,
        ),
        makeSocket(
            'sock_reader_handwheel',
            '打孔读取机黄铜手轮摇动位',
            [0.14, 0, 0.92],
            [wx(54), wy(94), wz(26)],
            [0.14, 0, 1.06],
            WHEEL_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DRAWER_MID_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.24,
        speed: 1.8,
        pivot: Object.freeze([wx(47.5), wy(44), wz(34)]),
    }),
    Object.freeze({
        node: DRAWER_TOP_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.24,
        speed: 1.8,
        pivot: Object.freeze([wx(71), wy(61), wz(34)]),
    }),
    Object.freeze({
        node: WHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 0.9,
        pivot: Object.freeze([wx(54), wy(94), wz(26)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'storage_punchcard_drawers',
            kind: 'storage',
            socket: 'sock_punchcard_reader',
            slots: 12,
            accepts: Object.freeze(['punchcard', 'scroll', 'ledger']),
            at: Object.freeze([0, wy(44), wz(34)]),
        }),
        Object.freeze({
            id: 'punchcard_reader_station',
            kind: 'station',
            domain: 'archival_indexing',
            socket: 'sock_punchcard_reader',
            at: Object.freeze([wx(34), wy(96), wz(26)]),
        }),
        Object.freeze({
            id: 'cabinet_countertop_surface',
            kind: 'surface',
            socket: 'sock_punchcard_reader',
            at: Object.freeze([wx(70), wy(84), wz(36)]),
            clearanceM: Object.freeze([0.48, 0.32, 0.36]),
            accepts: Object.freeze(['punchcard_stack', 'ledger', 'magnifying_glass']),
        }),
        Object.freeze({
            id: 'control_drawer_mid',
            kind: 'control',
            socket: 'sock_drawer_mid',
            node: DRAWER_MID_NODE,
            at: Object.freeze([wx(47.5), wy(51), wz(43)]),
        }),
        Object.freeze({
            id: 'control_drawer_top_right',
            kind: 'control',
            socket: 'sock_drawer_top_right',
            node: DRAWER_TOP_NODE,
            at: Object.freeze([wx(71), wy(68), wz(43)]),
        }),
        Object.freeze({
            id: 'control_reader_handwheel',
            kind: 'control',
            socket: 'sock_reader_handwheel',
            node: WHEEL_NODE,
            at: Object.freeze([wx(54), wy(94), wz(26)]),
        }),
        Object.freeze({
            id: 'light_archivist_green_lamp',
            kind: 'light',
            socket: 'sock_punchcard_reader',
            at: Object.freeze([wx(73), wy(104), wz(29)]),
        }),
        Object.freeze({
            id: 'light_reader_rune_display',
            kind: 'light',
            socket: 'sock_punchcard_reader',
            at: Object.freeze([wx(33), wy(97), wz(38)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC PAINT & VOXEL PRIMITIVES
// =============================================================================

const _paintCache = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _paintCache.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _paintCache.set(key, fn);
    }
    return fn(x, y, z);
}

function setVox(g, x, y, z, surface, hex, mat = 'matte') {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    g.set(x, y, z, evalPaint(surface, hex, x, y, z), mat);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, hexOrFn, mat = 'matte') {
    const lx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const lx1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ly0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const ly1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const lz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const lz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof hexOrFn === 'function';
    for (let y = ly0; y <= ly1; y++) {
        for (let z = lz0; z <= lz1; z++) {
            for (let x = lx0; x <= lx1; x++) {
                const c = isFn ? hexOrFn(x, y, z) : hexOrFn;
                if (c) g.set(x, y, z, evalPaint(surface, c, x, y, z), mat);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const lx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const lx1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ly0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const ly1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const lz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const lz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = ly0; y <= ly1; y++) {
        for (let z = lz0; z <= lz1; z++) {
            for (let x = lx0; x <= lx1; x++) {
                g.clear(x, y, z);
            }
        }
    }
}

function attachKineticChild(parentHandle, nodeName, childGrid, worldPos, worldPivot, centerY, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.65,
        metalness: 0.42,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    let shiftY = 0;
    if (centerY) {
        let minY = Infinity;
        let maxY = -Infinity;
        for (const b of rawBufs) {
            const pos = b?.positions;
            if (!pos) continue;
            for (let i = 1; i < pos.length; i += 3) {
                if (pos[i] < minY) minY = pos[i];
                if (pos[i] > maxY) maxY = pos[i];
            }
        }
        if (Number.isFinite(minY) && Number.isFinite(maxY)) {
            shiftY = -(minY + maxY) * 0.5;
        }
    }

    const buffers = rawBufs.map((b) => {
        const oldPos = b.positions;
        const shiftedPos = new Float32Array(oldPos.length);
        for (let i = 0; i < oldPos.length; i += 3) {
            shiftedPos[i] = oldPos[i];
            shiftedPos[i + 1] = oldPos[i + 1] + shiftY;
            shiftedPos[i + 2] = oldPos[i + 2];
        }
        return {
            ...b,
            positions: shiftedPos,
            name: b.materialKey || b.name || 'wood',
        };
    });

    const node = {
        name: nodeName,
        isBone: true,
        position: new Vector3(worldPos[0], worldPos[1], worldPos[2]),
        pivot: [worldPivot[0], worldPivot[1], worldPivot[2]],
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
    };
    if (!Array.isArray(parentHandle.object3D.children)) parentHandle.object3D.children = [];
    parentHandle.object3D.children.push(node);
    return node;
}

// =============================================================================
// KINETIC CHILDREN: SLIDING PUNCHCARD DRAWERS & ROTATING BRASS HANDWHEEL
// =============================================================================

function buildSlidingPunchcardDrawerGrid(widthVox) {
    const cw = widthVox; // 21 or 22 voxels
    const ch = 15;       // 0.24m tall
    const cd = 24;       // 0.384m deep drawer box
    const g = new VoxelCraftGrid(cw, ch, cd, { voxelSizeMeters: VS });

    // Drawer box bottom & side walls (walnut + copper side runners)
    paintBox(g, 1, 0, 0, cw - 2, 1, cd - 3, 'timber', PAL.walnutMid, 'wood');
    paintBox(g, 1, 1, 0, 2, ch - 3, cd - 3, 'timber', PAL.walnutDark, 'wood');
    paintBox(g, cw - 3, 1, 0, cw - 2, ch - 3, cd - 3, 'timber', PAL.walnutDark, 'wood');
    paintBox(g, 1, 1, 0, cw - 2, ch - 3, 1, 'timber', PAL.walnutDark, 'wood');
    // Copper side slide rails
    paintBox(g, 0, 5, 0, 0, 7, cd - 4, 'metal', PAL.copperMid, 'metal');
    paintBox(g, cw - 1, 5, 0, cw - 1, 7, cd - 4, 'metal', PAL.copperMid, 'metal');

    // Racked rows of perforated red-copper & gilded archival punchcards inside drawer (Z = 3..cd-5)
    for (let z = 3; z <= cd - 5; z += 2) {
        const isTab = z % 6 === 3;
        const cardTopY = isTab ? ch - 2 : ch - 4;
        const cardCol = (z % 4 === 1) ? PAL.copperBright : PAL.copperMid;
        paintBox(g, 3, 2, z, cw - 4, cardTopY, z, 'metal', (x, y) => {
            if (isTab && y >= ch - 3 && x >= 6 && x <= 11) return PAL.brassBright;
            // Perforated punch-code dark dot pattern across copper plate
            if (y >= 5 && y <= ch - 5 && ((x + z) % 3 === 0) && (y % 2 === 1)) {
                return PAL.ironDeep;
            }
            return cardCol;
        }, 'metal');
    }

    // Front bevelled walnut drawer face (Z = cd-3..cd-2)
    paintBox(g, 0, 0, cd - 3, cw - 1, ch - 1, cd - 2, 'timber', (x, y) => {
        if (x === 0 || x === cw - 1 || y === 0 || y === ch - 1) return PAL.walnutDeep;
        return PAL.oakDrawer;
    }, 'wood');

    // Brass rectangular label-card holder frame in upper half (Y = 8..12, Z = cd-1)
    const lx0 = 4;
    const lx1 = cw - 5;
    paintBox(g, lx0, 8, cd - 1, lx1, 12, cd - 1, 'metal', PAL.brassBright, 'metal');
    paintBox(g, lx0 + 1, 9, cd - 1, lx1 - 1, 11, cd - 1, 'plaster', (x, y) =>
        (y === 10 && x % 2 === 0 ? PAL.inkDark : PAL.ivoryLabel), 'matte');

    // Crescent brass cup-pull handle in lower half (Y = 3..5, Z = cd-1)
    const mx = Math.floor(cw * 0.5);
    paintBox(g, mx - 3, 4, cd - 1, mx + 3, 5, cd - 1, 'metal', PAL.brassDark, 'metal');
    paintBox(g, mx - 2, 3, cd - 1, mx + 2, 3, cd - 1, 'metal', PAL.goldLeaf, 'metal');

    return g;
}

function buildReaderHandwheelGrid() {
    const cw = 5;
    const ch = 15;
    const cd = 15;
    const g = new VoxelCraftGrid(cw, ch, cd, { voxelSizeMeters: VS });
    const cy = 7;
    const cz = 7;

    // Axle hub connecting into reader housing (X = 0..2)
    paintBox(g, 0, cy - 1, cz - 1, 2, cy + 1, cz + 1, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 2, cy - 1, cz - 1, 3, cy + 1, cz + 1, 'metal', PAL.brassBright, 'metal');

    // Brass outer wheel rim (radius 5.5..7.0 in Y-Z plane at X = 2..3)
    for (let y = 0; y < ch; y++) {
        for (let z = 0; z < cd; z++) {
            const r = Math.hypot(y - cy, z - cz);
            if (r >= 5.2 && r <= 7.1) {
                setVox(g, 2, y, z, 'metal', PAL.brassDark, 'metal');
                setVox(g, 3, y, z, 'metal', PAL.brassBright, 'metal');
            }
        }
    }
    // 4 cruciform spokes
    paintBox(g, 2, 1, cz, 3, ch - 2, cz, 'metal', PAL.copperMid, 'metal');
    paintBox(g, 2, cy, 1, 3, cy, cd - 2, 'metal', PAL.copperMid, 'metal');
    // Projecting wooden crank handle peg at outer rim (X = 3..4, Y = cy+5, Z = cz)
    paintBox(g, 3, cy + 5, cz, 4, cy + 6, cz, 'timber', PAL.walnutWarm, 'wood');

    return g;
}

// =============================================================================
// ROOT STATIC CABINET: WALNUT CARCASS, 12-DRAWER GRID, READER & GREEN LAMP
// =============================================================================

function buildBaseCabinetGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Cast-Iron Corner Pedestal Feet & Recessed Walnut/Copper Plinth Skirt (Y = 0..7)
    for (const [fx0, fx1] of [[8, 20], [75, 87]]) {
        for (const [fz0, fz1] of [[8, 17], [36, 45]]) {
            paintBox(g, fx0, 0, fz0, fx1, 5, fz1, 'metal', (x, y) =>
                (y === 0 ? PAL.ironDeep : PAL.ironMid), 'metal');
            paintBox(g, fx0 + 1, 6, fz0 + 1, fx1 - 1, 7, fz1 - 1, 'metal', PAL.copperDeep, 'metal');
        }
    }
    paintBox(g, 10, 3, 10, 85, 7, 43, 'timber', PAL.walnutDeep, 'wood');
    paintBox(g, 10, 4, 43, 85, 5, 43, 'metal', PAL.copperMid, 'metal');

    // 2. Main Dark Walnut Cabinet Carcass & Riveted Red-Copper Corner Straps (Y = 8..78)
    paintBox(g, 10, 8, 10, 85, 78, 43, 'timber', (x, y, z) => {
        if (x <= 12 || x >= 83 || z <= 11) {
            return ((y % 7 === 0) ? PAL.walnutDark : PAL.walnutMid);
        }
        return PAL.walnutDark;
    }, 'wood');

    // Riveted Red-Copper Corner Angle Straps & Brass Rivets along all 4 vertical corners
    for (const [cx0, cx1] of [[10, 12], [83, 85]]) {
        for (const [cz0, cz1] of [[10, 12], [41, 43]]) {
            paintBox(g, cx0, 8, cz0, cx1, 78, cz1, 'metal', PAL.copperDeep, 'metal');
            for (let y = 11; y <= 75; y += 8) {
                setVox(g, cx0 === 10 ? 10 : 85, y, cz0 === 10 ? 11 : 42, 'metal', PAL.brassBright, 'metal');
                setVox(g, cx0 === 10 ? 11 : 84, y, cz0 === 10 ? 10 : 43, 'metal', PAL.brassBright, 'metal');
            }
        }
    }
    // Horizontal copper reinforcement bands on left/right sides & rear panel
    for (const by of [25, 42, 59, 76]) {
        paintBox(g, 10, by, 10, 10, by + 1, 43, 'metal', PAL.copperMid, 'metal');
        paintBox(g, 85, by, 10, 85, by + 1, 43, 'metal', PAL.copperMid, 'metal');
        paintBox(g, 10, by, 10, 85, by + 1, 10, 'metal', PAL.copperMid, 'metal');
    }

    // Side Archivist Warm Copper Sconce on West Flank (X = 8..9, Y = 62..70, Z = 24..29) so Side/Night glows!
    paintBox(g, 8, 61, 24, 9, 62, 29, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 8, 63, 25, 9, 68, 28, 'tile', PAL.lampAmber, 'emissive_glow');
    paintBox(g, 8, 69, 24, 9, 70, 29, 'metal', PAL.brassBright, 'metal');

    // Rear Archivist Rune Diagnostic Indicator Strip (Z = 8..10, X = 40..55, Y = 63..73) so Back/Night glows!
    paintBox(g, 39, 62, 9, 56, 74, 10, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 41, 64, 9, 54, 72, 9, 'tile', PAL.runeCyan, 'emissive_rune');

    // 3. Front 3x4 Twelve-Drawer Matrix (X = 14..81, Y = 10..75, Z = 41..44)
    const cols = [
        [14, 34], // Col 0 (21w)
        [37, 58], // Col 1 (22w)
        [61, 81], // Col 2 (21w)
    ];
    const rows = [
        [10, 24], // Row 0
        [27, 41], // Row 1
        [44, 58], // Row 2
        [61, 75], // Row 3
    ];

    // Vertical copper indexing trim on stiles between columns
    for (const sx of [35, 59]) {
        paintBox(g, sx, 10, 43, sx + 1, 75, 43, 'metal', PAL.copperDeep, 'metal');
    }

    for (let r = 0; r < rows.length; r++) {
        const [y0, y1] = rows[r];
        for (let c = 0; c < cols.length; c++) {
            const [x0, x1] = cols[c];
            // Hollow out the 2 active sliding drawer bays (Col 1 Row 2 & Col 2 Row 3)
            if ((c === 1 && r === 2) || (c === 2 && r === 3)) {
                clearBox(g, x0, y0, 15, x1, y1, 44);
                // Dark recessed bay lining
                paintBox(g, x0, y0, 14, x1, y1, 14, 'timber', PAL.walnutDeep, 'wood');
                continue;
            }
            // Static closed bevelled walnut drawer face (Z = 42..43)
            paintBox(g, x0, y0, 42, x1, y1, 43, 'timber', (x, y) => {
                if (x === x0 || x === x1 || y === y0 || y === y1) return PAL.walnutDeep;
                return PAL.oakDrawer;
            }, 'wood');
            // Brass rectangular label-card frame (upper half, Z = 44)
            paintBox(g, x0 + 4, y0 + 8, 44, x1 - 4, y0 + 12, 44, 'metal', PAL.brassBright, 'metal');
            paintBox(g, x0 + 5, y0 + 9, 44, x1 - 5, y0 + 11, 44, 'plaster', (x, y) =>
                (y === y0 + 10 && x % 2 === 0 ? PAL.inkDark : PAL.ivoryLabel), 'matte');
            // Crescent brass cup-pull handle (lower half, Z = 44)
            const mx = Math.floor((x0 + x1) * 0.5);
            paintBox(g, mx - 3, y0 + 4, 44, mx + 3, y0 + 5, 44, 'metal', PAL.brassDark, 'metal');
            paintBox(g, mx - 2, y0 + 3, 44, mx + 2, y0 + 3, 44, 'metal', PAL.goldLeaf, 'metal');
        }
    }

    // 4. Projecting Bevelled Walnut & Riveted Copper Countertop Gallery (Y = 78..85, X = 8..87, Z = 6..47)
    paintBox(g, 9, 78, 7, 86, 79, 46, 'timber', PAL.walnutDeep, 'wood');
    paintBox(g, 8, 80, 6, 87, 82, 47, 'timber', (x, y, z) => {
        if (x === 8 || x === 87 || z === 6 || z === 47) return PAL.copperMid;
        return y === 82 ? PAL.walnutWarm : PAL.walnutMid;
    }, 'wood');
    // Raised brass gallery rail along back & sides of countertop (Y = 83..85)
    paintBox(g, 9, 83, 7, 86, 84, 8, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 9, 85, 7, 86, 85, 8, 'metal', PAL.brassBright, 'metal');
    for (const gx of [9, 86]) {
        paintBox(g, gx, 83, 7, gx + 1, 84, 34, 'metal', PAL.brassDark, 'metal');
        paintBox(g, gx, 85, 7, gx + 1, 85, 34, 'metal', PAL.brassBright, 'metal');
    }

    // 5. Clockwork Punchcard Reader Machine on Left-Center Countertop (X = 14..52, Z = 13..39, Y = 83..108)
    // Heavy cast-iron & riveted copper base chassis
    paintBox(g, 14, 83, 13, 52, 86, 39, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 16, 87, 14, 51, 99, 36, 'metal', (x, y, z) => {
        if (x === 16 || x === 51 || y === 87 || y === 99) return PAL.copperDeep;
        if ((x + y) % 6 === 0 && (z === 14 || z === 36)) return PAL.brassBright;
        return PAL.copperMid;
    }, 'metal');

    // Sloped front punchcard feed chute with mid-feed perforated copper punchcard (Z = 36..41, Y = 85..92)
    paintBox(g, 20, 86, 36, 47, 89, 40, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 23, 88, 37, 44, 91, 42, 'metal', (x, y, z) =>
        (((x + z) % 3 === 0 && z >= 38) ? PAL.ironDeep : PAL.copperBright), 'metal');

    // Top mechanical brass roller carriage, pin-reader comb & pressure gauges (Y = 100..108)
    paintBox(g, 19, 100, 17, 48, 104, 33, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 22, 105, 20, 45, 107, 24, 'metal', PAL.brassBright, 'metal');
    // Twin circular brass pressure dials on reader top-left
    for (const dx of [22, 30]) {
        paintBox(g, dx, 105, 28, dx + 4, 109, 31, 'metal', PAL.brassDark, 'metal');
        paintBox(g, dx + 1, 106, 31, dx + 3, 108, 31, 'plaster', PAL.ivoryLabel, 'matte');
    }

    // Luminous Cyan-Teal Archivist Rune Readout Display on Reader Front Console (X = 21..46, Y = 93..99, Z = 36..38)
    paintBox(g, 20, 92, 36, 47, 100, 38, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 22, 93, 37, 45, 99, 38, 'tile', (x, y) => {
        // Matrix of glowing cyan rune indicator cells on deep teal screen
        if ((x - 22) % 3 === 2 || (y - 93) % 2 === 1) return PAL.runeCyan;
        return PAL.runeDeep;
    }, 'emissive_rune');

    // Rear glowing cyan status tube on reader back (Z = 12..14, X = 26..40, Y = 91..97)
    paintBox(g, 25, 90, 13, 41, 98, 14, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 27, 92, 13, 39, 96, 13, 'tile', PAL.runeCyan, 'emissive_rune');

    // Brass axle boss on right side of reader connecting to rotating handwheel at X = 54, Y = 94, Z = 26
    paintBox(g, 51, 92, 24, 53, 96, 28, 'metal', PAL.brassBright, 'metal');

    // 6. Green-Shaded Brass Archivist Reading Lamp on Right Countertop (X = 63..83, Z = 15..35, Y = 83..115)
    // Weighted stepped brass pedestal
    paintBox(g, 68, 83, 16, 78, 85, 25, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 70, 86, 18, 76, 87, 23, 'metal', PAL.brassBright, 'metal');
    // Curved brass gooseneck stem rising Y = 88..113 and arching forward to Z = 29
    paintBox(g, 72, 88, 20, 74, 111, 22, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 72, 111, 20, 74, 113, 29, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 72, 110, 28, 74, 115, 30, 'metal', PAL.goldLeaf, 'metal');

    // Iconic Emerald-Green Banker Lampshade (X = 64..82, Z = 24..34, Y = 105..112)
    for (let y = 105; y <= 112; y++) {
        const shrink = Math.floor((y - 105) * 0.5);
        const sx0 = 64 + shrink;
        const sx1 = 82 - shrink;
        const sz0 = 24 + Math.floor((y - 105) * 0.4);
        const sz1 = 34 - Math.floor((y - 105) * 0.4);
        paintBox(g, sx0, y, sz0, sx1, y, sz1, 'glaze', (x, yy) =>
            (yy === 105 ? PAL.emeraldDeep : (yy >= 110 ? PAL.emeraldBright : PAL.emeraldMid)), 'stone');
    }
    // Hollow underside of green lampshade & place large bright warm amber lamp globe (Y = 101..106)
    clearBox(g, 66, 105, 26, 80, 107, 32);
    paintBox(g, 66, 102, 26, 80, 106, 32, 'tile', PAL.lampAmber, 'emissive_glow');

    // Small brass punchcard sorting tray with stacked copper cards on front-right countertop (X = 60..79, Z = 36..44, Y = 83..87)
    paintBox(g, 60, 83, 36, 79, 84, 44, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 62, 85, 38, 77, 87, 42, 'metal', (x, y, z) =>
        ((x + z) % 3 === 0 ? PAL.ironDeep : PAL.copperBright), 'metal');

    return g;
}

// =============================================================================
// EXPORTED BUILD ENTRYPOINT
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseCabinetGrid();
    const drawerMidGrid = buildSlidingPunchcardDrawerGrid(22);
    const drawerTopGrid = buildSlidingPunchcardDrawerGrid(21);
    const wheelGrid = buildReaderHandwheelGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(drawerMidGrid, DRAWER_MID_NODE);
    effectiveCtx?.inspectGrid?.(drawerTopGrid, DRAWER_TOP_NODE);
    effectiveCtx?.inspectGrid?.(wheelGrid, WHEEL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.68,
        metalness: 0.36,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Half-pulled mid drawer (Col 1 Row 2: X = 37..58, Y = 44..58, projects out to Z = 51)
    attachKineticChild(
        handle,
        DRAWER_MID_NODE,
        drawerMidGrid,
        [wx(47.5), wy(44), wz(39)],
        [wx(47.5), wy(44), wz(39)],
        false,
        lodLevel,
    );
    // Half-pulled top-right drawer (Col 2 Row 3: X = 61..81, Y = 61..75, projects out to Z = 48)
    attachKineticChild(
        handle,
        DRAWER_TOP_NODE,
        drawerTopGrid,
        [wx(71), wy(61), wz(36)],
        [wx(71), wy(61), wz(36)],
        false,
        lodLevel,
    );
    // Rotating brass crank handwheel on right side of punchcard reader
    attachKineticChild(
        handle,
        WHEEL_NODE,
        wheelGrid,
        [wx(54), wy(94), wz(26)],
        [wx(54), wy(94), wz(26)],
        true,
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
