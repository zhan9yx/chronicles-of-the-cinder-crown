/**
 * @file src/content/packs/cultures/kingdom_morningstar/p5f_stained_heraldic_hearth.js
 * Phase 5 (Wave P5B10) Furnishing Upgrade:
 * `c3_ms_furn_stained_heraldic_hearth` (狮鹫彩窗切石暖炉壁炉 / Griffin Heraldic Dressed-Stone Hearth).
 * Pack: `pack_c3_culture_kingdom_morningstar`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_ms_furn_stained_heraldic_hearth';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '狮鹫彩窗切石暖炉壁炉',
    nameEn: 'Griffin Heraldic Dressed-Stone Hearth',
    lore: '乳白与浅灰精切石灰石双柱尖拱大壁炉，炉膛配锻铁柴架、炽热暖金焰柴火与可开合锻铁防火栅门，橡木壁炉台陈列双座三枝黄铜烛台与晨星纹章盾，高耸渐收烟道正面嵌蓝金红彩色玻璃狮鹫纹章花窗。',
    category: 'furnishing',
    functionalSlotType: 'cooking_hearth',
    tags: Object.freeze(['culture', 'morningstar', 'furnishing', 'cooking_hearth', 'stained_glass', 'phase5']),
});

const VS = 0.02; // 20mm micro-voxel
const GRID_W = 104; // 2.08m
const GRID_H = 148; // 2.96m
const GRID_D = 56;  // 1.12m

const ENV_X0 = 8;
const ENV_X1 = 95;
const ENV_Z0 = 6;
const ENV_Z1 = 49;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 28.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const GATE_LEFT_NODE = 'hearth_fireguard_gate_left';
const GATE_RIGHT_NODE = 'hearth_fireguard_gate_right';

const PAL = Object.freeze({
    limeCream: 0xe6dfd0,
    limeWarm: 0xd8cebc,
    limeMid: 0xc2b8a6,
    limeShadow: 0x9c9486,
    greyStone: 0x878d96,
    slateDark: 0x3b424d,
    slateDeep: 0x262b33,
    brickSoot: 0x3a2621,
    brickWarm: 0x733a2a,
    oakDeep: 0x362214,
    oakMid: 0x593a22,
    oakWarm: 0x785031,
    logBark: 0x3b281c,
    logEmber: 0xb83814,
    ironDeep: 0x1a1e26,
    ironMid: 0x343c4a,
    brassDark: 0x9c7224,
    brassBright: 0xdba942,
    goldLeaf: 0xf5cc58,
    royalBlue: 0x1f4b99,
    glassBlue: 0x2b6be0,
    glassCrimson: 0xc42532,
    glassGold: 0xf5c842,
    candleWax: 0xf2ebd8,
    fireCore: 0xffe27a,
    fireGold: 0xffb338,
    fireOrange: 0xf26419,
    lanternAmber: 0xffc85c,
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
    shortName: 'stained_heraldic_hearth',
    packId: 'pack_c3_culture_kingdom_morningstar',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'furnishing',
    functionalSlotType: 'cooking_hearth',
    footprintW: 2,
    footprintD: 1,
    heightM: 2.88,
    purchaseCostGp: 168,
    requiresFrontAccessClearance: true,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'cooking_hearth',
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_hearth_front_warm',
            '壁炉正面取暖与添柴位',
            [0, 0, 1.06],
            [0, wy(24), 0.62],
            [0, 0, 1.18],
        ),
        makeSocket(
            'sock_hearth_mantel_display',
            '壁炉台陈设与烛台整理位',
            [0, 0, 0.98],
            [0, wy(64), 0.56],
            [0, 0, 1.12],
        ),
        makeSocket(
            'sock_hearth_fireguard_left',
            '左侧锻铁防火栅门开合位',
            [-0.46, 0, 0.98],
            [wx(29), wy(22), wz(34)],
            [-0.46, 0, 1.12],
            GATE_LEFT_NODE,
        ),
        makeSocket(
            'sock_hearth_fireguard_right',
            '右侧锻铁防火栅门开合位',
            [0.46, 0, 0.98],
            [wx(74), wy(22), wz(34)],
            [0.46, 0, 1.12],
            GATE_RIGHT_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: GATE_LEFT_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: -1.35,
        speed: 2.2,
        pivot: Object.freeze([wx(29), wy(6), wz(34)]),
    }),
    Object.freeze({
        node: GATE_RIGHT_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 1.35,
        speed: 2.2,
        pivot: Object.freeze([wx(74), wy(6), wz(34)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'hearth_firebox_station',
            kind: 'station',
            domain: 'hearth_cooking',
            socket: 'sock_hearth_front_warm',
            at: Object.freeze([0, wy(20), wz(25)]),
        }),
        Object.freeze({
            id: 'hearth_mantel_surface',
            kind: 'surface',
            socket: 'sock_hearth_mantel_display',
            at: Object.freeze([0, wy(64), wz(35)]),
            clearanceM: Object.freeze([1.4, 0.42, 0.24]),
            accepts: Object.freeze(['candlestick', 'shield', 'trophy', 'clock']),
        }),
        Object.freeze({
            id: 'control_hearth_fireguard_left',
            kind: 'control',
            socket: 'sock_hearth_fireguard_left',
            node: GATE_LEFT_NODE,
            at: Object.freeze([wx(29), wy(20), wz(34)]),
        }),
        Object.freeze({
            id: 'control_hearth_fireguard_right',
            kind: 'control',
            socket: 'sock_hearth_fireguard_right',
            node: GATE_RIGHT_NODE,
            at: Object.freeze([wx(74), wy(20), wz(34)]),
        }),
        Object.freeze({
            id: 'light_hearth_firebox',
            kind: 'light',
            socket: 'sock_hearth_front_warm',
            at: Object.freeze([0, wy(22), wz(26)]),
        }),
        Object.freeze({
            id: 'light_griffin_stained_window',
            kind: 'light',
            socket: 'sock_hearth_mantel_display',
            at: Object.freeze([0, wy(100), wz(28)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    Object.freeze({
        position: Object.freeze([0, wy(100), wz(28.5)]),
        size: Object.freeze([0.56, 0.6]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0x6ea8ff,
        opacity: 0.34,
    }),
]);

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

function attachHingedGateChild(parentHandle, nodeName, childGrid, worldPos, worldPivot, hingeSide, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.56,
        metalness: 0.72,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    let minX = Infinity;
    let maxX = -Infinity;
    for (const b of rawBufs) {
        const pos = b?.positions;
        if (!pos) continue;
        for (let i = 0; i < pos.length; i += 3) {
            if (pos[i] < minX) minX = pos[i];
            if (pos[i] > maxX) maxX = pos[i];
        }
    }
    // Shift X so the hinge edge sits exactly at localX = 0 (zero double-offset!)
    const shiftX = hingeSide === 'left'
        ? (Number.isFinite(minX) ? -minX : 0)
        : (Number.isFinite(maxX) ? -maxX : 0);

    const buffers = rawBufs.map((b) => {
        const oldPos = b.positions;
        const shiftedPos = new Float32Array(oldPos.length);
        for (let i = 0; i < oldPos.length; i += 3) {
            shiftedPos[i] = oldPos[i] + shiftX;
            shiftedPos[i + 1] = oldPos[i + 1];
            shiftedPos[i + 2] = oldPos[i + 2];
        }
        return {
            ...b,
            positions: shiftedPos,
            name: b.materialKey || b.name || 'metal',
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
// KINETIC CHILDREN: ARTICULATED WROUGHT-IRON SPARK-GUARD HEARTH GATES
// =============================================================================

function buildFireguardGateGrid(side) {
    const cw = 22; // 0.44m wide per leaf (pair spans 0.88m across firebox)
    const ch = 26; // 0.52m tall
    const cd = 4;  // 0.08m thick
    const g = new VoxelCraftGrid(cw, ch, cd, { voxelSizeMeters: VS });

    const isLeft = side === 'left';
    const hingeX = isLeft ? 0 : cw - 1;
    const latchX = isLeft ? cw - 1 : 0;

    // Outer wrought-iron perimeter frame (Z = 1..2)
    paintBox(g, 0, 0, 1, cw - 1, 1, 2, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 0, ch - 4, 1, cw - 1, ch - 3, 2, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, hingeX, 0, 1, hingeX, ch - 3, 2, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, latchX, 0, 1, latchX, ch - 3, 2, 'metal', PAL.ironDeep, 'metal');

    // Horizontal mid-rail bar (Y = 11..12)
    paintBox(g, 1, 11, 1, cw - 2, 12, 2, 'metal', PAL.ironMid, 'metal');

    // Vertical pierced iron grille bars (spaced every 3 voxels so glowing fire shines through!)
    for (let x = 3; x <= cw - 4; x += 3) {
        paintBox(g, x, 2, 1, x, ch - 2, 2, 'metal', PAL.ironMid, 'metal');
        // Gilded spearhead finials rising above top rail
        setVox(g, x, ch - 1, 1, 'metal', PAL.brassBright, 'metal');
        setVox(g, x, ch - 1, 2, 'metal', PAL.brassBright, 'metal');
    }

    // Brass hinge pintles on hinge edge
    for (const hy of [4, 18]) {
        paintBox(g, hingeX, hy, 0, hingeX, hy + 2, 3, 'metal', PAL.brassDark, 'metal');
    }

    // Gilded brass latch handle & rosette near meeting edge
    const handleX = isLeft ? cw - 3 : 2;
    paintBox(g, handleX, 10, 2, handleX + (isLeft ? 1 : -1), 13, 3, 'metal', PAL.brassBright, 'metal');
    setVox(g, latchX, 11, 3, 'metal', PAL.goldLeaf, 'metal');
    setVox(g, latchX, 12, 3, 'metal', PAL.goldLeaf, 'metal');

    return g;
}

// =============================================================================
// ROOT STATIC HEARTH: LIMESTONE ARCH, FIREBOX, MANTEL, CHIMNEY & GRIFFIN WINDOW
// =============================================================================

function buildBaseHearthGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const ashlarStone = (x, y, z) => {
        const row = Math.floor(y / 5);
        const seamY = y % 5 === 0;
        const offset = (row % 2) * 5;
        const seamX = (x + offset) % 10 === 0;
        if (seamY || seamX) return PAL.limeShadow;
        const hash = ((x * 17 + row * 31 + z * 13) & 15);
        if (hash < 4) return PAL.limeWarm;
        if (hash === 15) return PAL.greyStone;
        return PAL.limeCream;
    };

    // 1. Checkered Dressed-Limestone & Slate Hearth Apron (Y = 0..5, grounded at Y = 0)
    paintBox(g, 8, 0, 6, 95, 4, 49, 'ashlar', (x, y, z) => {
        if (y === 0) return PAL.slateDeep;
        if (y === 4 && z >= 34 && z <= 47 && x >= 11 && x <= 92) {
            const tile = (Math.floor((x - 11) / 4) + Math.floor((z - 34) / 4)) % 2;
            return tile === 0 ? PAL.limeCream : PAL.slateDark;
        }
        return ashlarStone(x, y, z);
    }, 'stone');

    // Low Brass-Capped Hearth Fender Curb along front & sides of apron (Y = 5..7)
    paintBox(g, 11, 5, 47, 92, 6, 48, 'ashlar', PAL.greyStone, 'stone');
    paintBox(g, 11, 7, 47, 92, 7, 48, 'metal', PAL.brassDark, 'metal');
    // Corner brass fender finials
    for (const fx of [11, 92]) {
        paintBox(g, fx - 1, 5, 46, fx + 1, 8, 49, 'metal', PAL.brassBright, 'metal');
        setVox(g, fx, 9, 47, 'metal', PAL.goldLeaf, 'metal');
    }

    // 2. Main Dressed-Limestone Fireplace Breast & Gothic Twin-Column Arch (Y = 5..57)
    paintBox(g, 14, 5, 8, 89, 57, 34, 'ashlar', ashlarStone, 'stone');

    // Carve Deep Firebox Cavity (X = 30..73, Y = 6..47, Z = 15..34) with Gothic Pointed Arch
    for (let y = 6; y <= 47; y++) {
        let halfSpan = 22; // x = 30..73
        if (y > 33) {
            const t = (y - 33) / 14;
            halfSpan = Math.max(2, Math.round(22 * Math.sqrt(Math.max(0, 1 - t * t * 0.96))));
        }
        const cx0 = Math.floor(51.5 - halfSpan);
        const cx1 = Math.ceil(51.5 + halfSpan);
        clearBox(g, cx0, y, 15, cx1, y, 34);
    }

    // Soot-Darkened Terracotta Firebrick Backplate & Side Linings inside Firebox
    paintBox(g, 30, 5, 13, 73, 44, 14, 'ashlar', (x, y) =>
        (((x + (y % 4)) % 5 === 0 || y % 3 === 0) ? PAL.brickSoot : PAL.brickWarm), 'stone');
    paintBox(g, 30, 5, 15, 73, 5, 33, 'ashlar', PAL.slateDeep, 'stone');

    // Molded Gothic Arch Voussoirs & Gilded Morningstar Keystone (Z = 34..36)
    for (let y = 33; y <= 50; y++) {
        const t = Math.max(0, (y - 33) / 15);
        const innerR = Math.round(22 * Math.sqrt(Math.max(0, 1 - t * t * 0.96)));
        const outerR = innerR + 4;
        for (let dx = -outerR; dx <= outerR; dx++) {
            const adx = Math.abs(dx);
            if (adx >= innerR && adx <= outerR) {
                const vx = Math.round(51.5 + dx);
                const col = (y + adx) % 4 === 0 ? PAL.greyStone : PAL.limeCream;
                setVox(g, vx, y, 35, 'ashlar', col, 'stone');
            }
        }
    }
    // Gilded Morningstar Keystone at arch apex (X = 49..54, Y = 46..52, Z = 35..37)
    paintBox(g, 49, 46, 35, 54, 52, 36, 'ashlar', PAL.limeWarm, 'stone');
    paintBox(g, 50, 47, 37, 53, 51, 37, 'metal', PAL.goldLeaf, 'metal');

    // Twin Clustered Gothic Limestone Colonnette Jambs (Left X = 15..27, Right X = 76..88, Z = 31..37)
    for (const [jx0, jx1] of [[15, 27], [76, 88]]) {
        // Stepped plinth base (Y = 5..12)
        paintBox(g, jx0 - 1, 5, 30, jx1 + 1, 11, 38, 'ashlar', PAL.greyStone, 'stone');
        paintBox(g, jx0, 12, 31, jx1, 13, 37, 'ashlar', PAL.limeWarm, 'stone');
        // Fluted twin colonnette shafts (Y = 14..49)
        paintBox(g, jx0, 14, 32, jx1, 49, 36, 'ashlar', (x, y) => {
            const relX = x - jx0;
            if (relX === 3 || relX === 6 || relX === 9) return PAL.limeShadow;
            return y % 8 === 0 ? PAL.limeWarm : PAL.limeCream;
        }, 'stone');
        // Carved Gothic capitals & gilded necking rings (Y = 50..55)
        paintBox(g, jx0 - 1, 50, 31, jx1 + 1, 51, 37, 'metal', PAL.brassBright, 'metal');
        paintBox(g, jx0 - 2, 52, 30, jx1 + 2, 55, 38, 'ashlar', PAL.limeCream, 'stone');
    }

    // 3. Firebox Forged-Iron Grate, Andirons, Oak Logs & Glowing Golden-Orange Flames
    // Twin brass-topped iron andirons (X = 36..39 & 64..67, Z = 19..30, Y = 6..16)
    for (const ax of [37, 65]) {
        paintBox(g, ax, 6, 19, ax + 1, 8, 30, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, ax, 9, 28, ax + 1, 14, 30, 'metal', PAL.ironMid, 'metal');
        paintBox(g, ax - 1, 15, 28, ax + 2, 16, 30, 'metal', PAL.brassBright, 'metal');
    }
    // Iron fire basket grate bars (X = 36..67, Y = 8..10, Z = 19..28)
    for (let x = 36; x <= 67; x += 3) {
        paintBox(g, x, 8, 19, x + 1, 9, 28, 'metal', PAL.ironDeep, 'metal');
    }
    paintBox(g, 36, 9, 28, 67, 11, 29, 'metal', PAL.ironMid, 'metal');

    // Crossed charred oak logs & glowing ember bed (X = 38..65, Y = 10..15, Z = 19..27)
    paintBox(g, 39, 10, 20, 64, 12, 26, 'timber', (x, y, z) =>
        ((x + y + z) % 3 === 0 ? PAL.logEmber : PAL.logBark), 'wood');
    paintBox(g, 41, 13, 21, 62, 14, 25, 'timber', PAL.logBark, 'wood');
    // Glowing ember base strip
    paintBox(g, 41, 11, 21, 62, 12, 25, 'tile', PAL.fireOrange, 'emissive_glow');

    // Sculpted Multi-Layered Glowing Golden-Orange Hearth Flames (X = 41..62, Y = 14..28, Z = 21..26)
    paintBox(g, 42, 14, 21, 61, 19, 26, 'tile', PAL.fireOrange, 'emissive_glow');
    paintBox(g, 44, 16, 22, 59, 22, 25, 'tile', PAL.fireGold, 'emissive_glow');
    paintBox(g, 47, 18, 22, 56, 25, 25, 'tile', PAL.fireCore, 'emissive_glow');
    // Stepped sculpted flame tongues
    paintBox(g, 49, 25, 23, 54, 28, 24, 'tile', PAL.fireGold, 'emissive_glow');
    paintBox(g, 44, 22, 22, 46, 25, 24, 'tile', PAL.fireOrange, 'emissive_glow');
    paintBox(g, 57, 22, 22, 59, 26, 24, 'tile', PAL.fireOrange, 'emissive_glow');

    // Side Hearth Accessories on Apron (Left: Iron Fire-Tools Stand; Right: Oak Firewood Cradle)
    // Left iron tools stand (X = 12..19, Z = 38..44, Y = 5..27)
    paintBox(g, 13, 5, 39, 18, 6, 43, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 15, 7, 41, 16, 26, 41, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 13, 25, 40, 18, 26, 42, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 13, 7, 40, 13, 24, 40, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 18, 7, 42, 18, 24, 42, 'metal', PAL.ironDeep, 'metal');

    // Right oak firewood cradle with stacked logs (X = 78..91, Z = 37..44, Y = 5..14)
    paintBox(g, 79, 5, 38, 90, 6, 43, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 79, 7, 38, 80, 12, 43, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 89, 7, 38, 90, 12, 43, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 81, 7, 38, 88, 13, 43, 'timber', (x, y, z) =>
        (z === 38 || z === 43 ? PAL.oakWarm : PAL.logBark), 'wood');

    // 4. Twin Side-Mounted Warm Lantern Sconces (East & West flanks so Side/Night views glow warmly!)
    const sconces = [
        { cx: 11, wallX: 14 },
        { cx: 92, wallX: 89 },
    ];
    for (const { cx, wallX } of sconces) {
        const bx0 = Math.min(cx, wallX);
        const bx1 = Math.max(cx, wallX);
        paintBox(g, bx0, 38, 21, bx1, 40, 24, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, cx - 1, 41, 20, cx + 1, 41, 25, 'metal', PAL.brassDark, 'metal');
        paintBox(g, cx - 1, 42, 21, cx + 1, 47, 24, 'tile', PAL.lanternAmber, 'emissive_glow');
        paintBox(g, cx - 1, 48, 20, cx + 1, 49, 25, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, cx, 50, 22, cx, 51, 23, 'metal', PAL.brassBright, 'metal');
    }

    // 5. Corbelled Gothic Mantel Shelf, Oak Lintel Beam, Twin Brass Candelabra & Heraldic Shield
    // Stepped limestone mantel cornice (Y = 56..60, X = 10..93, Z = 7..40)
    paintBox(g, 12, 56, 8, 91, 57, 38, 'ashlar', PAL.limeWarm, 'stone');
    paintBox(g, 10, 58, 7, 93, 60, 40, 'ashlar', (x, y) =>
        (y === 60 ? PAL.limeCream : PAL.greyStone), 'stone');
    // Carved dark oak mantel capping beam with brass studs (Y = 61..63, X = 11..92, Z = 32..39)
    paintBox(g, 11, 61, 32, 92, 63, 39, 'timber', (x, y) =>
        (y === 63 ? PAL.oakWarm : PAL.oakMid), 'wood');
    for (let x = 15; x <= 88; x += 8) {
        setVox(g, x, 62, 40, 'metal', PAL.brassBright, 'metal');
    }

    // Twin 3-Branch Brass Candelabra on Mantel (Left cx=19, Right cx=84, Y = 64..79)
    for (const ccx of [19, 84]) {
        paintBox(g, ccx - 2, 64, 34, ccx + 2, 65, 38, 'metal', PAL.brassDark, 'metal');
        paintBox(g, ccx, 66, 36, ccx, 73, 36, 'metal', PAL.brassBright, 'metal');
        paintBox(g, ccx - 3, 71, 36, ccx + 3, 71, 36, 'metal', PAL.brassBright, 'metal');
        // 3 ivory wax candles + glowing warm candle flames
        for (const ox of [-3, 0, 3]) {
            const topY = ox === 0 ? 76 : 75;
            paintBox(g, ccx + ox, 72, 36, ccx + ox, topY, 36, 'plaster', PAL.candleWax, 'matte');
            paintBox(g, ccx + ox, topY + 1, 35, ccx + ox, topY + 2, 36, 'tile', PAL.fireCore, 'emissive_glow');
        }
    }

    // Carved Royal Morningstar Heraldic Heater Shield on Mantel Center (X = 44..59, Y = 64..79, Z = 32..36)
    paintBox(g, 48, 64, 32, 55, 65, 36, 'timber', PAL.oakDeep, 'wood');
    for (let y = 66; y <= 79; y++) {
        const taper = y < 71 ? (71 - y) : 0;
        const sx0 = 45 + taper;
        const sx1 = 58 - taper;
        for (let x = sx0; x <= sx1; x++) {
            const isRim = x === sx0 || x === sx1 || y === 79 || y === 66;
            const isCross = x === 51 || x === 52 || y === 73;
            const col = isRim
                ? PAL.goldLeaf
                : (isCross ? PAL.brassBright : ((x < 52) === (y > 73) ? PAL.royalBlue : PAL.glassCrimson));
            setVox(g, x, y, 34, 'metal', col, 'metal');
            setVox(g, x, y, 35, 'metal', col, 'metal');
            if (isRim || isCross) setVox(g, x, y, 36, 'metal', PAL.goldLeaf, 'metal');
        }
    }

    // 6. Tall Tapered Dressed-Limestone Chimney Breast & Crenellated Crown (Y = 61..143)
    for (let y = 61; y <= 135; y++) {
        const t = (y - 61) / 74;
        const insetX = Math.floor(t * 11); // x = 20..83 -> 31..72
        const frontZ = Math.round(31 - t * 6); // z = 31 -> 25
        paintBox(g, 20 + insetX, y, 8, 83 - insetX, y, frontZ, 'ashlar', ashlarStone, 'stone');
        // Chamfered grey stone belt courses at Y = 80, 122, 134
        if (y === 80 || y === 122 || y === 134) {
            paintBox(g, 19 + insetX, y, 7, 84 - insetX, y + 1, frontZ + 1, 'ashlar', PAL.greyStone, 'stone');
        }
    }

    // Rear warm chimney-flue inspection sconce (Back -Z side at Y = 86..94, Z = 6..8 so Back/Night glows!)
    paintBox(g, 48, 85, 6, 55, 95, 8, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 49, 87, 6, 54, 93, 7, 'tile', PAL.lanternAmber, 'emissive_glow');

    // Crenellated Gothic Chimney Crown (Y = 136..143, X = 29..74, Z = 7..27)
    paintBox(g, 29, 136, 7, 74, 139, 27, 'ashlar', PAL.limeWarm, 'stone');
    for (let x = 29; x <= 74; x += 6) {
        paintBox(g, x, 140, 7, Math.min(74, x + 3), 143, 9, 'ashlar', PAL.limeCream, 'stone');
        paintBox(g, x, 140, 25, Math.min(74, x + 3), 143, 27, 'ashlar', PAL.limeCream, 'stone');
    }
    for (let z = 11; z <= 23; z += 5) {
        paintBox(g, 29, 140, z, 31, 143, z + 2, 'ashlar', PAL.limeCream, 'stone');
        paintBox(g, 72, 140, z, 74, 143, z + 2, 'ashlar', PAL.limeCream, 'stone');
    }
    // Hollow recessed flue vent pit at chimney top
    clearBox(g, 41, 137, 12, 62, 143, 22);
    paintBox(g, 41, 135, 12, 62, 136, 22, 'ashlar', PAL.slateDeep, 'stone');

    // 7. Front Blue-Gold-Crimson Stained-Glass Griffin Heraldic Window (X = 35..68, Y = 82..119, Z = 25..31)
    // Carved pointed-arch limestone tracery frame projecting cleanly on front of chimney breast
    paintBox(g, 35, 82, 27, 68, 118, 30, 'ashlar', PAL.limeCream, 'stone');
    paintBox(g, 37, 84, 27, 66, 116, 30, 'metal', PAL.ironDeep, 'metal');
    // Hollow stained-glass lightbox cavity
    clearBox(g, 38, 85, 25, 65, 115, 30);

    // Warm backlit emissive glow panel directly behind stained-glass mosaic (Z = 25..26)
    paintBox(g, 38, 85, 25, 65, 115, 26, 'tile', PAL.lanternAmber, 'emissive_glow');

    // Pure Hard-Voxel Leaded Stained-Glass Griffin Heraldic Mosaic (Z = 27..28)
    for (let y = 85; y <= 115; y++) {
        for (let x = 38; x <= 65; x++) {
            const dx = x - 51.5;
            const dy = y - 100;
            // Pointed arch top spandrels filled with limestone
            if (y > 106 && Math.abs(dx) > 13.5 - (y - 106) * 1.1) {
                setVox(g, x, y, 27, 'ashlar', PAL.limeCream, 'stone');
                setVox(g, x, y, 28, 'ashlar', PAL.limeWarm, 'stone');
                setVox(g, x, y, 29, 'ashlar', PAL.limeCream, 'stone');
                continue;
            }
            // Outer stained-glass ruby & gold border
            if (x === 38 || x === 65 || y === 85 || y === 115) {
                setVox(g, x, y, 27, 'metal', PAL.ironDeep, 'metal');
                setVox(g, x, y, 28, 'metal', PAL.ironDeep, 'metal');
                continue;
            }
            // Rampant Golden Griffin silhouette with spread wings inside stained-glass mosaic
            const inBody = Math.abs(dx) <= 3.5 && dy >= -8 && dy <= 5;
            const inHead = dx >= -3 && dx <= 4 && dy >= 5 && dy <= 9;
            const inBeak = dx >= 4 && dx <= 6 && dy >= 6 && dy <= 8;
            const inLeftWing = dx <= -3 && dx >= -11 && dy >= -1 && dy <= 9 && (dy - (-dx - 3) * 0.65 >= -3);
            const inRightWing = dx >= 3 && dx <= 11 && dy >= -1 && dy <= 9 && (dy - (dx - 3) * 0.65 >= -3);
            const inTail = dx <= -3 && dx >= -9 && dy >= -11 && dy <= -5;
            const inClaws = Math.abs(dx) >= 2 && Math.abs(dx) <= 6 && dy >= -12 && dy <= -8;
            const isGriffin = inBody || inHead || inBeak || inLeftWing || inRightWing || inTail || inClaws;

            // Lead mullion grid lines
            const isLead = (!isGriffin) && ((x - 38) % 9 === 0 || (y - 85) % 10 === 0);

            if (isGriffin) {
                // Radiant golden griffin emissive-lit glass relief
                setVox(g, x, y, 27, 'glaze', PAL.glassGold, 'emissive_glow');
            } else if (isLead) {
                setVox(g, x, y, 27, 'metal', PAL.ironDeep, 'metal');
                setVox(g, x, y, 28, 'metal', PAL.ironMid, 'metal');
            } else {
                // Quartered Royal Cobalt Blue & Ruby Crimson stained-glass panes
                const quad = (dx < 0) === (dy >= 0);
                const glassCol = quad ? PAL.glassBlue : PAL.glassCrimson;
                setVox(g, x, y, 27, 'glaze', glassCol, 'emissive_glow');
            }
        }
    }

    // Gilded Gothic gable finial above the stained-glass window (Y = 118..122, Z = 28..30)
    paintBox(g, 49, 118, 28, 54, 119, 30, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 51, 120, 28, 52, 122, 30, 'metal', PAL.goldLeaf, 'metal');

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

    const g = buildBaseHearthGrid();
    const leftGateGrid = buildFireguardGateGrid('left');
    const rightGateGrid = buildFireguardGateGrid('right');

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(leftGateGrid, GATE_LEFT_NODE);
    effectiveCtx?.inspectGrid?.(rightGateGrid, GATE_RIGHT_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.74,
        metalness: 0.26,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
        glassPanes,
    });

    attachHingedGateChild(
        handle,
        GATE_LEFT_NODE,
        leftGateGrid,
        [wx(29), wy(6), wz(34)],
        [wx(29), wy(6), wz(34)],
        'left',
        lodLevel,
    );
    attachHingedGateChild(
        handle,
        GATE_RIGHT_NODE,
        rightGateGrid,
        [wx(74), wy(6), wz(34)],
        [wx(74), wy(6), wz(34)],
        'right',
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
