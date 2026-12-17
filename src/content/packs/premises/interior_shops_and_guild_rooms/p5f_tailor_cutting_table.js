/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_tailor_cutting_table.js
 * Phase 5 (Wave P5B21) Furnishing Upgrade:
 * `c8_shop_furn_tailor_cutting_table` (裁缝裁剪台 / Drapers Broad Cutting Table).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_tailor_cutting_table';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '裁缝裁剪台',
    nameEn: 'Drapers Broad Cutting Table',
    lore: '宽大平滑的桦木拼板嵌黄铜刻度尺边裁缝长案，台面铺开绘有白色粉笔裁剪线的宝蓝织锦布匹，配锻铁裁缝剪、红色番茄针插、木质量尺、软尺与多层线轴架，台下双层搁板码满红金绿紫丝绸布卷，左端装可旋转放卷辊轴，台角立黄铜鹅颈暖光玻璃裁缝台灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    tags: Object.freeze(['premises', 'furnishing', 'tailor', 'workbench_anvil', 'cutting_table', 'phase5']),
});

const VS = 0.016; // 16mm fine micro-voxel
const GRID_W = 148; // 2.368m
const GRID_H = 104; // 1.664m
const GRID_D = 88;  // 1.408m

// Exact main-grid occupied envelope: X in [10..137], Z in [10..77], Y >= 0
const ENV_X0 = 10;
const ENV_X1 = 137;
const ENV_Z0 = 10;
const ENV_Z1 = 77;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 74.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 44.0

// Rotating fabric unwind roller pivot in main-grid voxel coordinates (symmetric between Z=14..15 and Z=71..72)
const ROLLER_CX = 14;
const ROLLER_CY = 55;
const ROLLER_CZ = 43;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const ROLLER_NODE = 'fabric_unwind_roller';

const PAL = Object.freeze({
    // Pale birch & warm honey butcher-block table woods
    birchPale: 0xd6b588,
    birchHoney: 0xc29864,
    birchWarm: 0xa87c4b,
    walnutTrim: 0x5c3c24,
    walnutDeep: 0x3b2415,
    boxwoodRuler: 0xd8b878,
    // Metals & hardware
    ironDark: 0x20242c,
    ironMid: 0x3b424f,
    steelEdge: 0xa8b4c4,
    brassDark: 0x997024,
    brassBright: 0xdfb14c,
    brassHighlight: 0xf4cf6a,
    // Royal-blue brocade & tailor chalk
    brocadeDeep: 0x162d66,
    brocadeBlue: 0x234494,
    brocadeBright: 0x355db8,
    brocadeGold: 0xd4a948,
    chalkWhite: 0xf5f2e8,
    patternCream: 0xeae0c8,
    // Lower shelf silk fabric bolts (red, gold, emerald, purple)
    silkCrimson: 0x9e1f30,
    silkCrimsonHi: 0xc43547,
    silkGold: 0xc99324,
    silkGoldHi: 0xe8b846,
    silkEmerald: 0x1d6e4c,
    silkEmeraldHi: 0x2f9468,
    silkPurple: 0x5e2b7a,
    silkPurpleHi: 0x8244a3,
    boltCoreWood: 0xcab18b,
    boltPaperBand: 0xf0e8d4,
    // Pincushion, tape, spools
    tomatoRed: 0xc8242b,
    tomatoDark: 0x8f151b,
    calyxGreen: 0x2a6632,
    tapeYellow: 0xe6be45,
    spoolTeal: 0x247c88,
    spoolIvory: 0xebe4d2,
    // Gooseneck atelier lamp
    shadeGreen: 0x1a5c44,
    shadeGreenHi: 0x297c5c,
    lampAmber: 0xffcc62,
    lampCore: 0xffe494,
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
    shortName: 'tailor_cutting_table',
    packId: 'pack_c8_interior_shops_and_guild_rooms',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    footprintW: 3,
    footprintD: 2,
    heightM: 1.54,
    purchaseCostGp: 74,
    requiresFrontAccessClearance: true,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'workbench_anvil',
    surfaceTopY: wy(54),
    storageProfile: Object.freeze({
        kind: 'tailor_bolt_shelves_and_drawers',
        slots: 6,
    }),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_tailor_cutting',
            '裁缝长案正面画粉裁剪操作位',
            [wx(78), 0, 1.06],
            [wx(78), wy(54), 0.56],
            [wx(78), 0, 1.22],
        ),
        makeSocket(
            'sock_bolt_storage',
            '台下双层丝绸布卷架与抽屉存取位',
            [wx(54), 0, 1.02],
            [wx(54), wy(24), 0.54],
            [wx(54), 0, 1.18],
        ),
        makeSocket(
            'sock_fabric_unwind_roller',
            '台侧布匹放卷辊轴手摇操作位',
            [wx(ROLLER_CX) - 0.36, 0, wz(ROLLER_CZ) + 0.54],
            [wx(ROLLER_CX), wy(ROLLER_CY), wz(72)],
            [wx(ROLLER_CX) - 0.52, 0, wz(ROLLER_CZ) + 0.72],
            ROLLER_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: ROLLER_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 0.9,
        phase: 0,
        pivot: Object.freeze([wx(ROLLER_CX), wy(ROLLER_CY), wz(ROLLER_CZ)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'storage_bolt_shelves',
            kind: 'storage',
            socket: 'sock_bolt_storage',
            slots: 6,
            accepts: Object.freeze(['silk', 'brocade', 'thread', 'garment']),
            at: Object.freeze([wx(78), wy(22), wz(44)]),
        }),
        Object.freeze({
            id: 'station_tailor_cutting',
            kind: 'station',
            domain: 'tailoring',
            socket: 'sock_tailor_cutting',
            at: Object.freeze([wx(78), wy(54), wz(44)]),
        }),
        Object.freeze({
            id: 'surface_cutting_slab',
            kind: 'surface',
            socket: 'sock_tailor_cutting',
            clearanceM: Object.freeze([1.42, 0.56, 0.88]),
            accepts: Object.freeze(['brocade', 'pattern', 'shears', 'garment']),
            at: Object.freeze([wx(78), wy(54), wz(44)]),
        }),
        Object.freeze({
            id: 'control_fabric_unwind_roller',
            kind: 'control',
            socket: 'sock_fabric_unwind_roller',
            node: ROLLER_NODE,
            at: Object.freeze([wx(ROLLER_CX), wy(ROLLER_CY), wz(ROLLER_CZ)]),
        }),
        Object.freeze({
            id: 'light_atelier_lamp',
            kind: 'light',
            socket: 'sock_tailor_cutting',
            at: Object.freeze([wx(117), wy(80), wz(27)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC PAINT & SCULPT HELPERS
// =============================================================================

const _paintCache = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _paintCache.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _paintCache.set(key, fn);
    }
    const c = fn(x, y, z);
    return c > 0 ? c : (hex || 0x111111);
}

function setVox(g, x, y, z, surface, hex, materialKey = 'wood') {
    const xi = x | 0;
    const yi = y | 0;
    const zi = z | 0;
    if (xi < 0 || yi < 0 || zi < 0 || xi >= g.dimX || yi >= g.dimY || zi >= g.dimZ) return;
    g.set(xi, yi, zi, evalPaint(surface, hex, xi, yi, zi), materialKey);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                if (x >= 0 && y >= 0 && z >= 0 && x < g.dimX && y < g.dimY && z < g.dimZ) {
                    g.clear(x, y, z);
                }
            }
        }
    }
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, hexOrFn, materialKey = 'wood') {
    const isFn = typeof hexOrFn === 'function';
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                const hex = isFn ? hexOrFn(x, y, z) : hexOrFn;
                if (hex > 0) setVox(g, x, y, z, surface, hex, materialKey);
            }
        }
    }
}

function paintCylZ(g, cx, cy, z0, z1, radius, surface, hexOrFn, materialKey = 'matte') {
    const isFn = typeof hexOrFn === 'function';
    const r = Math.ceil(radius);
    const r2 = radius * radius;
    for (let z = z0; z <= z1; z++) {
        for (let dx = -r; dx <= r; dx++) {
            for (let dy = -r; dy <= r; dy++) {
                if (dx * dx + dy * dy <= r2) {
                    const x = Math.round(cx + dx);
                    const y = Math.round(cy + dy);
                    const hex = isFn ? hexOrFn(x, y, z, dx, dy) : hexOrFn;
                    if (hex > 0) setVox(g, x, y, z, surface, hex, materialKey);
                }
            }
        }
    }
}

function paintSilkBoltZ(g, cx, cy, z0, z1, rx, ry, mainHex, hiHex) {
    const rxI = Math.ceil(rx);
    const ryI = Math.ceil(ry);
    for (let z = z0; z <= z1; z++) {
        const isEnd = z === z0 || z === z1;
        const isBand = z >= 40 && z <= 46;
        for (let dx = -rxI; dx <= rxI; dx++) {
            for (let dy = -ryI; dy <= ryI; dy++) {
                const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
                if (nd > 1.0) continue;
                const x = Math.round(cx + dx);
                const y = Math.round(cy + dy);
                if (isEnd) {
                    if (nd <= 0.24) {
                        setVox(g, x, y, z, 'endgrain', PAL.boltCoreWood, 'wood');
                    } else {
                        const spiral = (Math.round(Math.sqrt(dx * dx + dy * dy) * 2) % 2 === 0);
                        setVox(g, x, y, z, 'silk', spiral ? mainHex : hiHex, 'matte');
                    }
                } else if (isBand && nd >= 0.72) {
                    const bandHex = (z === 40 || z === 46) ? PAL.brassBright : PAL.boltPaperBand;
                    const bandMat = (z === 40 || z === 46) ? 'metal' : 'matte';
                    setVox(g, x, y, z, bandMat === 'metal' ? 'metal' : 'plaster', bandHex, bandMat);
                } else {
                    const sheen = (dy >= 2) ? hiHex : mainHex;
                    setVox(g, x, y, z, 'silk', sheen, 'matte');
                }
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: SIDE-MOUNTED ROTATING FABRIC UNWIND ROLLER (Z-AXIS)
// =============================================================================

function buildUnwindRollerGrid() {
    const RW = 15;
    const RH = 15;
    const RD = 75;
    const g = new VoxelCraftGrid(RW, RH, RD, { voxelSizeMeters: VS });
    const cx = 7; // occupied X: 2..12 -> midpoint 7.5 = cx + 0.5
    const cy = 7; // occupied Y: 2..12 -> minY = 2, axle center at local Y = 7.5 (5.5 above minY)
    // Occupied Z: 4..70 -> midpoint 37.5 = 37 + 0.5 (symmetric around ROLLER_CZ = 43)

    // 1. Forged-iron axle shaft running through both journal bearings (local Z = 5..69)
    paintCylZ(g, cx, cy, 5, 69, 1.3, 'metal', (x, y, z) => ((z % 5 === 0) ? PAL.ironMid : PAL.ironDark), 'metal');
    // Rear decorative brass finial cap at local Z = 4 to keep Z bbox perfectly symmetric with front handle at Z = 70
    paintBox(g, cx - 1, cy - 1, 4, cx + 1, cy + 1, 4, 'metal', PAL.brassBright, 'metal');

    // 2. Back & front brass retention flanges (local Z = 13..14 and Z = 60..61)
    paintCylZ(g, cx, cy, 13, 14, 5.1, 'metal', (x, y, z, dx, dy) => (dx * dx + dy * dy > 16 ? PAL.brassBright : PAL.brassDark), 'metal');
    paintCylZ(g, cx, cy, 60, 61, 5.1, 'metal', (x, y, z, dx, dy) => (dx * dx + dy * dy > 16 ? PAL.brassBright : PAL.brassDark), 'metal');

    // 3. Wound royal-blue brocade silk bolt cylinder (local Z = 15..59)
    paintCylZ(g, cx, cy, 15, 59, 4.3, 'silk', (x, y, z, dx, dy) => {
        if (z === 16 || z === 17 || z === 57 || z === 58) return PAL.brocadeGold;
        const seam = (dy === 4 && dx >= -1 && dx <= 1) || (dx === 4 && dy >= -1 && dy <= 1);
        if (seam) return PAL.brocadeDeep;
        return (dy >= 2) ? PAL.brocadeBright : PAL.brocadeBlue;
    }, 'matte');

    // 4. Front spoked brass hand-crank wheel (local Z = 67..68)
    for (let dx = -5; dx <= 5; dx++) {
        for (let dy = -5; dy <= 5; dy++) {
            const d2 = dx * dx + dy * dy;
            const onRim = d2 >= 16 && d2 <= 27;
            const onSpoke = d2 < 16 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
            if (onRim || onSpoke) {
                for (let z = 67; z <= 68; z++) {
                    setVox(g, cx + dx, cy + dy, z, 'metal', onRim ? PAL.brassBright : PAL.brassDark, 'metal');
                }
            }
        }
    }
    // Turned birch crank handle projecting forward at (cx + 4, cy, Z = 69..70)
    paintBox(g, cx + 3, cy - 1, 69, cx + 5, cy + 1, 70, 'timber', PAL.birchWarm, 'wood');
    setVox(g, cx + 4, cy, 70, 'metal', PAL.brassHighlight, 'metal');

    return g;
}

function attachUnwindRollerChild(parentHandle, nodeName, childGrid, worldPos, worldPivot, pivotAboveMinVoxY, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.56,
        metalness: 0.44,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    // buildCraftAssetHandle already centers X & Z on occupied bbox midpoint and grounds minY to 0.
    // Shift Y so the roller axle (pivotAboveMinVoxY above minY) sits at local Y = 0 (worldY = wy(ROLLER_CY)).
    const shiftY = -(pivotAboveMinVoxY * VS);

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
// MAIN GRID BUILDER (PURE DETERMINISTIC HARD VOXELS)
// =============================================================================

function buildTailorCuttingTableGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Six Grounded Turned Birch Legs (Y = 0..49) with Brass Ferrules & Walnut Collars
    const legXs = [25, 77, 130]; // each leg is 5x5 wide
    const legZs = [13, 70];
    for (const lx of legXs) {
        for (const lz of legZs) {
            // Brass leveling ferrule grounded flush at Y = 0..2
            paintBox(g, lx, 0, lz, lx + 4, 2, lz + 4, 'metal', (x, y) => (y === 0 ? PAL.brassDark : PAL.brassBright), 'metal');
            // Main birch leg shaft Y = 3..49
            paintBox(g, lx, 3, lz, lx + 4, 49, lz + 4, 'timber', (x, y) => {
                if (y === 10 || y === 11 || y === 31 || y === 32) return PAL.walnutTrim;
                return (y % 4 < 2) ? PAL.birchHoney : PAL.birchWarm;
            }, 'wood');
            // Subtle chamfered middle waist on legs (Y = 16..26) for turned artisan profile
            for (let y = 16; y <= 26; y++) {
                g.clear(lx, y, lz);
                g.clear(lx + 4, y, lz);
                g.clear(lx, y, lz + 4);
                g.clear(lx + 4, y, lz + 4);
            }
        }
    }

    // 2. Mortised Stretchers & Double-Tier Birch Lower Bolt Shelves (Y = 11..13, Y = 29..31)
    for (const shelfY of [11, 29]) {
        // Front & back horizontal walnut rails
        paintBox(g, 25, shelfY, 14, 134, shelfY + 2, 16, 'timber', PAL.walnutTrim, 'wood');
        paintBox(g, 25, shelfY, 71, 134, shelfY + 2, 73, 'timber', PAL.walnutTrim, 'wood');
        // Left, center, and right cross rails
        paintBox(g, 26, shelfY, 14, 28, shelfY + 2, 73, 'timber', PAL.walnutTrim, 'wood');
        paintBox(g, 78, shelfY, 14, 80, shelfY + 2, 73, 'timber', PAL.walnutTrim, 'wood');
        paintBox(g, 131, shelfY, 14, 133, shelfY + 2, 73, 'timber', PAL.walnutTrim, 'wood');
        // Solid birch shelf decks spanning across both bays
        paintBox(g, 29, shelfY + 1, 17, 130, shelfY + 2, 70, 'timber', (x, y, z) => {
            return (Math.floor(z / 8) % 2 === 0) ? PAL.birchPale : PAL.birchHoney;
        }, 'wood');
    }

    // 3. Double-Tier Shelves Packed with Red, Gold, Emerald & Purple Silk Fabric Bolts
    // Lower tier (resting solidly on Y = 13 deck): 3 plump bolts bottom + 2 pyramid top per bay
    const lowerLeftBottom = [
        [37, PAL.silkCrimson, PAL.silkCrimsonHi],
        [52, PAL.silkGold, PAL.silkGoldHi],
        [67, PAL.silkEmerald, PAL.silkEmeraldHi],
    ];
    for (const [cx, cMain, cHi] of lowerLeftBottom) {
        paintSilkBoltZ(g, cx, 18, 17, 70, 5.6, 4.5, cMain, cHi);
    }
    const lowerLeftTop = [
        [44.5, PAL.silkPurple, PAL.silkPurpleHi],
        [59.5, PAL.silkCrimson, PAL.silkCrimsonHi],
    ];
    for (const [cx, cMain, cHi] of lowerLeftTop) {
        paintSilkBoltZ(g, cx, 24, 18, 69, 5.2, 4.0, cMain, cHi);
    }

    const lowerRightBottom = [
        [91, PAL.silkEmerald, PAL.silkEmeraldHi],
        [106, PAL.silkPurple, PAL.silkPurpleHi],
        [121, PAL.silkGold, PAL.silkGoldHi],
    ];
    for (const [cx, cMain, cHi] of lowerRightBottom) {
        paintSilkBoltZ(g, cx, 18, 17, 70, 5.6, 4.5, cMain, cHi);
    }
    const lowerRightTop = [
        [98.5, PAL.silkCrimson, PAL.silkCrimsonHi],
        [113.5, PAL.silkEmerald, PAL.silkEmeraldHi],
    ];
    for (const [cx, cMain, cHi] of lowerRightTop) {
        paintSilkBoltZ(g, cx, 24, 18, 69, 5.2, 4.0, cMain, cHi);
    }

    // Upper tier (resting solidly on Y = 31 deck, tucked neatly below Y = 42 apron)
    const upperLeft = [
        [37, PAL.silkGold, PAL.silkGoldHi],
        [52, PAL.silkPurple, PAL.silkPurpleHi],
        [67, PAL.silkCrimson, PAL.silkCrimsonHi],
    ];
    for (const [cx, cMain, cHi] of upperLeft) {
        paintSilkBoltZ(g, cx, 36, 17, 70, 5.6, 4.4, cMain, cHi);
    }
    const upperRight = [
        [91, PAL.silkCrimson, PAL.silkCrimsonHi],
        [106, PAL.silkEmerald, PAL.silkEmeraldHi],
        [121, PAL.silkPurple, PAL.silkPurpleHi],
    ];
    for (const [cx, cMain, cHi] of upperRight) {
        paintSilkBoltZ(g, cx, 36, 17, 70, 5.6, 4.4, cMain, cHi);
    }

    // 4. Under-Apron Frame & Four Recessed Pattern/Notion Drawers (Y = 42..49)
    paintBox(g, 25, 42, 13, 134, 49, 74, 'timber', (x, y) => {
        if (y === 42 || y === 49) return PAL.walnutTrim;
        return PAL.birchWarm;
    }, 'wood');
    // Front drawer panels (facing +Z, Z = 75) with brass cup pulls
    const drawerSpans = [
        [31, 51],
        [54, 75],
        [83, 104],
        [107, 128],
    ];
    for (const [dx0, dx1] of drawerSpans) {
        paintBox(g, dx0, 43, 75, dx1, 48, 75, 'timber', (x, y) => {
            if (x === dx0 || x === dx1 || y === 43 || y === 48) return PAL.walnutDeep;
            return PAL.birchHoney;
        }, 'wood');
        const midX = Math.floor((dx0 + dx1) * 0.5);
        paintBox(g, midX - 2, 45, 76, midX + 2, 46, 76, 'metal', PAL.brassBright, 'metal');
        setVox(g, midX - 2, 45, 76, 'metal', PAL.brassDark, 'metal');
        setVox(g, midX + 2, 45, 76, 'metal', PAL.brassDark, 'metal');
    }

    // 5. Wide Pale-Birch Butcher-Block Tabletop with Inlaid Brass Ruler Edges (Y = 50..53)
    paintBox(g, 22, 50, ENV_Z0, ENV_X1, 53, ENV_Z1, 'timber', (x, y, z) => {
        const onOuterRim = x <= 23 || x >= ENV_X1 - 1 || z <= ENV_Z0 + 1 || z >= ENV_Z1 - 1;
        if (onOuterRim) return (y === 53) ? PAL.walnutTrim : PAL.walnutDeep;
        const plankIdx = Math.floor(z / 6) + ((Math.floor(x / 22) % 2) === 0 ? 0 : 1);
        return (plankIdx % 2 === 0) ? PAL.birchPale : PAL.birchHoney;
    }, 'wood');
    clearBox(g, 22, 50, ENV_Z0, 22, 50, ENV_Z1);
    clearBox(g, ENV_X1, 50, ENV_Z0, ENV_X1, 50, ENV_Z1);

    // Flush inlaid brass graduated measurement rules along Front (Z = 74..75) & Right (X = 134..135)
    for (let x = 25; x <= 134; x++) {
        const isMajorTick = (x - 25) % 8 === 0;
        const isMinorTick = (x - 25) % 4 === 0;
        setVox(g, x, 53, 75, 'metal', isMinorTick ? PAL.walnutDeep : PAL.brassBright, 'metal');
        setVox(g, x, 53, 74, 'metal', isMajorTick ? PAL.walnutDeep : PAL.brassHighlight, 'metal');
    }
    for (let z = 13; z <= 74; z++) {
        const isMajorTick = (z - 13) % 8 === 0;
        const isMinorTick = (z - 13) % 4 === 0;
        setVox(g, 135, 53, z, 'metal', isMinorTick ? PAL.walnutDeep : PAL.brassBright, 'metal');
        setVox(g, 134, 53, z, 'metal', isMajorTick ? PAL.walnutDeep : PAL.brassHighlight, 'metal');
    }

    // 6. Left-Side Cast-Iron Journal Brackets for Rotating Fabric Unwind Roller (X = 10..24)
    for (const bz of [14, 71]) {
        paintBox(g, 22, 44, bz - 1, 24, 53, bz + 2, 'metal', PAL.ironDark, 'metal');
        setVox(g, 21, 46, bz, 'metal', PAL.brassBright, 'metal');
        setVox(g, 21, 50, bz + 1, 'metal', PAL.brassBright, 'metal');
        paintBox(g, ENV_X0, 48, bz, 22, 51, bz + 1, 'metal', PAL.ironDark, 'metal');
        for (let i = 0; i <= 6; i++) {
            paintBox(g, 15 + i, 48 - Math.floor(i * 0.65), bz, 16 + i, 49 - Math.floor(i * 0.65), bz + 1, 'metal', PAL.ironMid, 'metal');
        }
        paintBox(g, ENV_X0, 52, bz, 12, 57, bz + 1, 'metal', PAL.ironMid, 'metal');
        paintBox(g, 16, 52, bz, 18, 57, bz + 1, 'metal', PAL.ironMid, 'metal');
        paintBox(g, 11, 51, bz, 17, 53, bz + 1, 'metal', PAL.ironDark, 'metal');
        paintBox(g, 11, 58, bz, 17, 58, bz + 1, 'metal', PAL.brassDark, 'metal');
        clearBox(g, 13, 54, bz, 15, 56, bz + 1);
    }

    // 7. Unrolled Royal-Blue Brocade Fabric with White Tailor Chalk Cutting Lines (Y = 54..55)
    for (let x = 23; x <= 93; x++) {
        for (let z = 16; z <= 67; z++) {
            const cutLimit = 88 + Math.round(Math.sin((z - 16) * 0.14) * 4.5);
            if (x > cutLimit) continue;
            const isSelvedge = (z === 16 || z === 17 || z === 66 || z === 67);
            const diamond = ((x + z) % 10 === 0) || ((x - z + 80) % 10 === 0);
            let hex = isSelvedge ? PAL.brocadeGold : (diamond ? PAL.brocadeBright : PAL.brocadeBlue);

            const inBodiceBox = x >= 38 && x <= 78 && z >= 24 && z <= 58;
            let isChalk = false;
            if (inBodiceBox) {
                if (z === 24 && x >= 42 && x <= 72) isChalk = true;
                if (z === 58 && x >= 40 && x <= 76 && (x % 3 !== 0)) isChalk = true;
                if (x === 40 && z >= 26 && z <= 58) isChalk = true;
                const curveX = Math.round(73 - Math.sin(((z - 24) / 34) * Math.PI) * 7);
                if (Math.abs(x - curveX) === 0 && z >= 25 && z <= 57) isChalk = true;
                if (x === 56 && z >= 34 && z <= 50 && (z % 2 === 0)) isChalk = true;
                if (z === 41 && x >= 44 && x <= 64 && (x % 3 === 0)) isChalk = true;
            }
            if (x >= 76 && x <= 87 && Math.abs(z - Math.round(48 + (x - 76) * 0.5)) === 0 && (x % 2 === 0)) {
                isChalk = true;
            }
            if (isChalk) hex = PAL.chalkWhite;
            setVox(g, x, 54, z, isChalk ? 'plaster' : 'silk', hex, 'matte');
        }
    }
    paintBox(g, 22, 52, 18, 22, 54, 65, 'silk', (x, y, z) => ((z === 18 || z === 65) ? PAL.brocadeGold : PAL.brocadeBlue), 'matte');
    for (let x = 25; x <= 34; x++) {
        for (let z = 54; z <= 64; z++) {
            if ((x - 25) + (64 - z) <= 9) {
                setVox(g, x, 55, z, 'silk', PAL.brocadeBright, 'matte');
            }
        }
    }
    paintBox(g, 46, 55, 19, 62, 55, 28, 'plaster', PAL.patternCream, 'matte');
    paintBox(g, 52, 56, 22, 56, 57, 25, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 53, 58, 23, 55, 58, 24, 'metal', PAL.brassHighlight, 'metal');
    for (let dx = 0; dx <= 4; dx++) {
        for (let dz = 0; dz <= 4 - dx; dz++) {
            setVox(g, 80 + dx, 55, 33 + dz, 'plaster', PAL.chalkWhite, 'matte');
        }
    }

    // 8. Large Forged-Iron Tailor's Shears (X = 86..113, Z = 43..61, Y = 54..55)
    for (let i = 0; i <= 14; i++) {
        const bx = 99 - i;
        const bz = 51 - Math.round(i * 0.25);
        setVox(g, bx, 54, bz, 'metal', PAL.ironDark, 'metal');
        setVox(g, bx, 54, bz + 1, 'metal', PAL.steelEdge, 'metal');
        if (i < 11) setVox(g, bx, 55, bz, 'metal', PAL.ironMid, 'metal');
    }
    for (let i = 0; i <= 14; i++) {
        const bx = 99 - i;
        const bz = 53 + Math.round(i * 0.35);
        setVox(g, bx, 54, bz, 'metal', PAL.ironDark, 'metal');
        setVox(g, bx, 54, bz - 1, 'metal', PAL.steelEdge, 'metal');
        if (i < 11) setVox(g, bx, 55, bz, 'metal', PAL.ironMid, 'metal');
    }
    paintBox(g, 98, 54, 51, 100, 55, 53, 'metal', PAL.ironDark, 'metal');
    setVox(g, 99, 56, 52, 'metal', PAL.brassHighlight, 'metal');
    paintBox(g, 101, 54, 46, 111, 55, 51, 'metal', PAL.ironDark, 'metal');
    clearBox(g, 103, 54, 47, 109, 55, 49);
    paintBox(g, 101, 54, 53, 112, 55, 59, 'metal', PAL.ironDark, 'metal');
    clearBox(g, 103, 54, 55, 110, 55, 57);

    // 9. Red Tomato Pincushion with Green Calyx, Emery Strawberry & Angled Pins (X = 115..123, Z = 51..59)
    const pcx = 119;
    const pcz = 55;
    for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
            for (let dy = 0; dy <= 5; dy++) {
                const nd = (dx * dx + dz * dz) / 16.5 + ((dy - 2.2) * (dy - 2.2)) / 9.5;
                if (nd > 1.0) continue;
                const onRib = (dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz)) && (dx * dx + dz * dz >= 6);
                setVox(g, pcx + dx, 54 + dy, pcz + dz, 'silk', onRib ? PAL.tomatoDark : PAL.tomatoRed, 'matte');
            }
        }
    }
    paintBox(g, pcx - 1, 59, pcz - 1, pcx + 1, 60, pcz + 1, 'silk', PAL.calyxGreen, 'matte');
    setVox(g, pcx - 2, 59, pcz, 'silk', PAL.calyxGreen, 'matte');
    setVox(g, pcx + 2, 59, pcz, 'silk', PAL.calyxGreen, 'matte');
    setVox(g, pcx, 59, pcz - 2, 'silk', PAL.calyxGreen, 'matte');
    setVox(g, pcx, 59, pcz + 2, 'silk', PAL.calyxGreen, 'matte');
    paintBox(g, pcx + 4, 54, pcz + 2, pcx + 5, 55, pcz + 4, 'silk', PAL.tomatoRed, 'matte');
    setVox(g, pcx + 4, 56, pcz + 3, 'silk', PAL.calyxGreen, 'matte');
    const pinSpecs = [
        [-2, -2, -1, 0, PAL.chalkWhite],
        [2, -1, 1, 0, PAL.brassHighlight],
        [-1, 2, 0, 1, PAL.brocadeBright],
        [1, 2, 1, 0, PAL.tapeYellow],
    ];
    for (const [ox, oz, sx, sz, headHex] of pinSpecs) {
        setVox(g, pcx + ox, 57, pcz + oz, 'metal', PAL.steelEdge, 'metal');
        setVox(g, pcx + ox, 58, pcz + oz, 'metal', PAL.steelEdge, 'metal');
        setVox(g, pcx + ox, 59, pcz + oz, 'metal', PAL.steelEdge, 'metal');
        setVox(g, pcx + ox, 60, pcz + oz, 'metal', PAL.steelEdge, 'metal');
        setVox(g, pcx + ox + sx, 60, pcz + oz + sz, 'metal', PAL.steelEdge, 'metal');
        setVox(g, pcx + ox + sx, 61, pcz + oz + sz, 'glaze', headHex, 'matte');
    }

    // 10. Boxwood Tailor's Yardstick / L-Square & Coiled Yellow Flexible Measuring Tape
    paintBox(g, 76, 54, 65, 126, 54, 67, 'timber', (x, y, z) => {
        if (x <= 77 || x >= 125) return PAL.brassBright;
        if (z === 67 && (x % 4 === 0)) return PAL.walnutDeep;
        return PAL.boxwoodRuler;
    }, 'wood');
    paintBox(g, 124, 54, 58, 126, 54, 64, 'timber', (x, y, z) => (z === 58 ? PAL.brassBright : PAL.boxwoodRuler), 'wood');
    for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            const d2 = dx * dx + dz * dz;
            if (d2 >= 6 && d2 <= 16) {
                const tick = ((dx + dz) % 2 === 0);
                setVox(g, 37 + dx, 54, 68 + dz, 'silk', tick ? PAL.tapeYellow : PAL.walnutDeep, 'matte');
                setVox(g, 37 + dx, 55, 68 + dz, 'silk', PAL.tapeYellow, 'matte');
            }
        }
    }
    paintBox(g, 41, 54, 69, 49, 54, 70, 'silk', (x) => ((x % 2 === 0) ? PAL.tapeYellow : PAL.walnutDeep), 'matte');
    paintBox(g, 50, 54, 69, 51, 54, 70, 'metal', PAL.brassHighlight, 'metal');

    // 11. Multi-Tier Birch Thread Spool Rack (X = 95..113, Z = 14..26, Y = 54..70)
    paintBox(g, 95, 54, 15, 113, 55, 25, 'timber', PAL.walnutTrim, 'wood');
    for (const ux of [96, 111]) {
        for (let y = 56; y <= 70; y++) {
            const halfSpan = Math.max(1, Math.round(4 - (y - 56) * 0.22));
            paintBox(g, ux, y, 20 - halfSpan, ux + 1, y, 20 + halfSpan, 'timber', PAL.birchWarm, 'wood');
        }
    }
    const spoolTiers = [
        { y: 58, z: 22, colors: [PAL.silkCrimsonHi, PAL.silkGoldHi, PAL.silkEmeraldHi, PAL.brocadeBright] },
        { y: 63, z: 20, colors: [PAL.silkPurpleHi, PAL.spoolIvory, PAL.spoolTeal, PAL.tomatoRed] },
        { y: 68, z: 19, colors: [PAL.silkGold, PAL.brocadeBlue, PAL.silkCrimson, PAL.silkEmerald] },
    ];
    for (const tier of spoolTiers) {
        paintBox(g, 96, tier.y, tier.z, 112, tier.y, tier.z, 'timber', PAL.birchPale, 'wood');
        const spoolXs = [99, 102, 105, 108];
        for (let i = 0; i < 4; i++) {
            const sx = spoolXs[i];
            const col = tier.colors[i];
            paintBox(g, sx, tier.y - 1, tier.z - 1, sx, tier.y + 1, tier.z + 1, 'timber', PAL.birchPale, 'wood');
            paintBox(g, sx + 2, tier.y - 1, tier.z - 1, sx + 2, tier.y + 1, tier.z + 1, 'timber', PAL.birchPale, 'wood');
            paintBox(g, sx + 1, tier.y - 1, tier.z - 1, sx + 1, tier.y + 1, tier.z + 1, 'silk', col, 'matte');
        }
    }

    // 12. Brass Gooseneck Warm-Glow Glass Tailor's Desk Lamp (Back-Right Corner: X = 112..133, Z = 13..31, Y = 54..95)
    for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
            const d2 = dx * dx + dz * dz;
            if (d2 <= 18) setVox(g, 127 + dx, 54, 19 + dz, 'metal', PAL.brassDark, 'metal');
            if (d2 <= 14) setVox(g, 127 + dx, 55, 19 + dz, 'metal', PAL.brassBright, 'metal');
            if (d2 <= 9) setVox(g, 127 + dx, 56, 19 + dz, 'metal', PAL.brassBright, 'metal');
            if (d2 <= 4) setVox(g, 127 + dx, 57, 19 + dz, 'metal', PAL.brassHighlight, 'metal');
        }
    }
    paintBox(g, 126, 56, 22, 128, 57, 23, 'metal', PAL.ironDark, 'metal');
    setVox(g, 127, 58, 23, 'metal', PAL.brassHighlight, 'metal');

    const neckPts = [];
    for (let y = 58; y <= 84; y++) neckPts.push([127, y, 19]);
    neckPts.push([127, 85, 19], [127, 86, 20], [126, 87, 20], [126, 88, 20]);
    neckPts.push([126, 89, 21], [125, 90, 21], [125, 91, 22], [124, 92, 22]);
    neckPts.push([123, 93, 23], [122, 93, 23], [121, 94, 24], [120, 94, 25]);
    neckPts.push([119, 93, 25], [118, 92, 26], [118, 91, 26], [117, 90, 27]);
    neckPts.push([117, 89, 27], [117, 88, 27]);
    for (let i = 0; i < neckPts.length; i++) {
        const [nx, ny, nz] = neckPts[i];
        const col = (i % 2 === 0) ? PAL.brassBright : PAL.brassDark;
        paintBox(g, nx, ny, nz, nx + 1, ny + 1, nz + 1, 'metal', col, 'metal');
    }

    const lcx = 117;
    const lcz = 27;
    paintBox(g, lcx - 2, 86, lcz - 2, lcx + 2, 88, lcz + 2, 'metal', PAL.brassDark, 'metal');
    paintBox(g, lcx - 1, 82, lcz - 1, lcx + 1, 86, lcz + 1, 'metal', PAL.brassBright, 'metal');
    for (let y = 81; y <= 85; y++) {
        const rad = 2.6 + (85 - y) * 0.72;
        const rI = Math.ceil(rad);
        for (let dx = -rI; dx <= rI; dx++) {
            for (let dz = -rI; dz <= rI; dz++) {
                const dist = Math.sqrt(dx * dx + dz * dz);
                if (dist > rad) continue;
                const onShell = dist >= rad - 1.55;
                if (onShell) {
                    const isRim = y === 81;
                    const isCornerRib = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0;
                    const isSideWindow = (y === 82 || y === 83) && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
                    if (isRim) {
                        setVox(g, lcx + dx, y, lcz + dz, 'metal', PAL.brassBright, 'metal');
                    } else if (isSideWindow) {
                        setVox(g, lcx + dx, y, lcz + dz, 'glaze', PAL.lampAmber, 'emissive_glow');
                    } else if (isCornerRib) {
                        setVox(g, lcx + dx, y, lcz + dz, 'metal', PAL.brassDark, 'metal');
                    } else {
                        setVox(g, lcx + dx, y, lcz + dz, 'glaze', (y >= 84) ? PAL.shadeGreen : PAL.shadeGreenHi, 'matte');
                    }
                }
            }
        }
    }
    // Exposed warm-amber glowing glass globe below shade rim (Y = 76..82, >= 5x6x5 emissive_glow)
    for (let y = 76; y <= 82; y++) {
        const rad = (y === 76 || y === 82) ? 2.1 : 2.9;
        const rI = Math.ceil(rad);
        for (let dx = -rI; dx <= rI; dx++) {
            for (let dz = -rI; dz <= rI; dz++) {
                if (dx * dx + dz * dz <= rad * rad) {
                    const hex = (y >= 78 && y <= 80) ? PAL.lampCore : PAL.lampAmber;
                    setVox(g, lcx + dx, y, lcz + dz, 'tile', hex, 'emissive_glow');
                }
            }
        }
    }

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

    const g = buildTailorCuttingTableGrid();
    const rollerGrid = buildUnwindRollerGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(rollerGrid, ROLLER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.68,
        metalness: 0.28,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachUnwindRollerChild(
        handle,
        ROLLER_NODE,
        rollerGrid,
        [wx(ROLLER_CX), wy(ROLLER_CY), wz(ROLLER_CZ)],
        [wx(ROLLER_CX), wy(ROLLER_CY), wz(ROLLER_CZ)],
        5.5,
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
