/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_movable_type_press.js
 * Phase 5 (Wave P5B19) Furnishing Upgrade:
 * `c8_shop_furn_movable_type_press` (活字印书台 / Lead-Type Screw Book Press).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_movable_type_press';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '活字印书台',
    nameEn: 'Lead-Type Screw Book Press',
    lore: '重型橡木双柱龙门架手摇螺旋印书压机，中央设铸铁螺旋丝杠与木柄横拉压杆，下方平板滑床置铅字排版框与新印书页，东侧配倾斜分格铅字盒、黑墨滚筒、晾干书页架及龙门架侧挂书坊暖光黄铜油灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    tags: Object.freeze(['premises', 'furnishing', 'bookshop', 'workbench_anvil', 'book_press', 'phase5']),
});

const VS = 0.016; // 16mm fine micro-voxel
const GRID_W = 112; // 1.792m
const GRID_H = 118; // 1.888m
const GRID_D = 84;  // 1.344m

const ENV_X0 = 8;
const ENV_X1 = 103;
const ENV_Z0 = 8;
const ENV_Z1 = 75;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 42.0

const PRESS_CX = 38;
const PRESS_CZ = 38;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LEVER_NODE = 'press_screw_lever';

const PAL = Object.freeze({
    oakCharred: 0x2c1b10,
    oakDeep: 0x452b1a,
    oakMid: 0x69452a,
    oakWarm: 0x8c5f3c,
    oakLight: 0xa8784e,
    ironDeep: 0x1a1e26,
    ironMid: 0x333b48,
    leadDark: 0x525a66,
    leadLight: 0x7c8694,
    inkBlack: 0x14161c,
    brassDark: 0x997024,
    brassBright: 0xdca944,
    goldLeaf: 0xf4cc5b,
    paperCream: 0xefe6d0,
    paperShade: 0xd9cdb2,
    crimsonRubric: 0xa3262c,
    leatherDark: 0x54261c,
    slateInk: 0x2b3038,
    lampAmber: 0xffc85c,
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
    shortName: 'movable_type_press',
    packId: 'pack_c8_interior_shops_and_guild_rooms',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.79,
    purchaseCostGp: 156,
    requiresFrontAccessClearance: true,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'workbench_anvil',
    storageProfile: Object.freeze({
        kind: 'type_case_and_paper_stock',
        slots: 6,
    }),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_press_operator',
            '印书压机正面拉杆与取页操作位',
            [wx(PRESS_CX), 0, 1.02],
            [wx(PRESS_CX), wy(54), 0.56],
            [wx(PRESS_CX), 0, 1.16],
        ),
        makeSocket(
            'sock_compositor_bench',
            '东侧铅字盒排版与上墨操作位',
            [0.48, 0, 0.96],
            [wx(84), wy(50), wz(46)],
            [0.58, 0, 1.12],
        ),
        makeSocket(
            'sock_press_screw_lever',
            '铸铁螺旋丝杠横拉压杆摇动位',
            [wx(PRESS_CX), 0, 0.98],
            [wx(PRESS_CX), wy(84), wz(PRESS_CZ)],
            [wx(PRESS_CX), 0, 1.12],
            LEVER_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LEVER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.55,
        speed: 1.25,
        phase: 0,
        pivot: Object.freeze([wx(PRESS_CX), wy(84), wz(PRESS_CZ)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'storage_type_case_and_paper',
            kind: 'storage',
            socket: 'sock_press_operator',
            slots: 6,
            accepts: Object.freeze(['paper', 'ink', 'book', 'scroll']),
            at: Object.freeze([wx(84), wy(24), wz(38)]),
        }),
        Object.freeze({
            id: 'movable_type_press_station',
            kind: 'station',
            domain: 'book_printing',
            socket: 'sock_press_operator',
            at: Object.freeze([wx(PRESS_CX), wy(54), wz(PRESS_CZ)]),
        }),
        Object.freeze({
            id: 'compositor_bench_surface',
            kind: 'surface',
            socket: 'sock_compositor_bench',
            at: Object.freeze([wx(84), wy(48), wz(48)]),
            clearanceM: Object.freeze([0.46, 0.34, 0.42]),
            accepts: Object.freeze(['book', 'scroll', 'ink_pot']),
        }),
        Object.freeze({
            id: 'control_press_screw_lever',
            kind: 'control',
            socket: 'sock_press_screw_lever',
            node: LEVER_NODE,
            at: Object.freeze([wx(PRESS_CX), wy(84), wz(PRESS_CZ)]),
        }),
        Object.freeze({
            id: 'light_bookshop_brass_lamp',
            kind: 'light',
            socket: 'sock_press_operator',
            at: Object.freeze([wx(10.5), wy(81), wz(38)]),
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

function attachScrewLeverChild(parentHandle, nodeName, childGrid, worldPos, worldPivot, pivotLocalVoxY, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.54,
        metalness: 0.68,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    // Shift Y so the horizontal lever socket hub aligns at localY = 0 (worldY = wy(84))
    const shiftY = -(pivotLocalVoxY * VS);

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
// KINETIC CHILD: THREADED CAST-IRON SCREW SPINDLE & WOOD-HANDLED PULL LEVER
// =============================================================================

function buildScrewLeverGrid() {
    const cw = 45; // symmetric X = 0..44 (spindle centered at x = 22)
    const ch = 31; // spans world Y = 66..96 (hub at local y = 18 -> world Y = 84)
    const cd = 13; // spindle centered at z = 6
    const g = new VoxelCraftGrid(cw, ch, cd, { voxelSizeMeters: VS });

    const cx = 22;
    const cz = 6;

    // 1. Vertical Cast-Iron Threaded Screw Spindle (Y = 0..30, radius 3.1)
    for (let y = 0; y < ch; y++) {
        const isThreadRidge = y % 3 !== 0;
        const rad = isThreadRidge ? 3.2 : 2.3;
        for (let z = cz - 4; z <= cz + 4; z++) {
            for (let x = cx - 4; x <= cx + 4; x++) {
                if (Math.hypot(x - cx, z - cz) <= rad) {
                    const col = (y === 0 || y === 1 || y === 29 || y === 30)
                        ? PAL.brassBright
                        : (isThreadRidge ? PAL.ironMid : PAL.ironDeep);
                    setVox(g, x, y, z, 'metal', col, 'metal');
                }
            }
        }
    }

    // 2. Heavy Forged-Iron Lever Socket Hub at Y = 16..20
    paintBox(g, cx - 4, 16, cz - 4, cx + 4, 20, cz + 4, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, cx - 4, 17, cz - 4, cx + 4, 19, cz + 4, 'metal', PAL.brassDark, 'metal');

    // 3. Sweeping Horizontal Pull-Lever Bar (X = 12..44, Y = 17..19, Z = 5..7)
    // Short counterweight iron stub on West side (X = 12..18)
    paintBox(g, 13, 17, cz - 1, cx - 4, 19, cz + 1, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 12, 16, cz - 2, 14, 20, cz + 2, 'metal', PAL.brassBright, 'metal');
    // Main forged iron lever arm extending East/Front (X = 26..35)
    paintBox(g, cx + 4, 17, cz - 1, 35, 19, cz + 1, 'metal', PAL.ironMid, 'metal');
    // Turned warm-oak wooden pull grip handle (X = 35..42)
    paintBox(g, 35, 16, cz - 2, 42, 20, cz + 2, 'timber', (x) =>
        (x === 35 || x === 42 ? PAL.oakDeep : PAL.oakWarm), 'wood');
    // Brass pommel ball at lever end (X = 43..44)
    paintBox(g, 43, 17, cz - 1, 44, 19, cz + 1, 'metal', PAL.goldLeaf, 'metal');

    return g;
}

// =============================================================================
// ROOT STATIC PRESS: GANTRY FRAME, SLIDE BED, TYPE CASE, INK ROLLER & DRY RACK
// =============================================================================

function buildBasePressGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Heavy Oak Sled Base Runners & Cross-Sleepers (Y = 0..6, grounded at Y = 0)
    // Left & Right press sled runners (X = 12..24 & X = 52..64, Z = 8..75)
    paintBox(g, 12, 0, 8, 24, 6, 75, 'timber', (x, y) =>
        (y === 0 ? PAL.oakCharred : PAL.oakDeep), 'wood');
    paintBox(g, 52, 0, 8, 64, 6, 75, 'timber', (x, y) =>
        (y === 0 ? PAL.oakCharred : PAL.oakDeep), 'wood');
    // Full-width tying cross-sleepers linking press to east compositor bench (X = 8..103)
    paintBox(g, 8, 0, 10, 103, 5, 18, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 8, 0, 58, 103, 5, 66, 'timber', PAL.oakDeep, 'wood');
    // Forged iron sled end-shoes & brass anchor bolts
    for (const [sx0, sx1] of [[12, 24], [52, 64]]) {
        paintBox(g, sx0, 0, 8, sx1, 7, 11, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, sx0, 0, 72, sx1, 7, 75, 'metal', PAL.ironDeep, 'metal');
        setVox(g, Math.floor((sx0 + sx1) * 0.5), 7, 9, 'metal', PAL.brassBright, 'metal');
        setVox(g, Math.floor((sx0 + sx1) * 0.5), 7, 73, 'metal', PAL.brassBright, 'metal');
    }

    // 2. Twin Heavy Oak Gantry Cheek Columns & Upper Head Beam (Y = 6..111)
    for (const [cx0, cx1] of [[13, 22], [54, 63]]) {
        paintBox(g, cx0, 6, 30, cx1, 108, 46, 'timber', (x, y, z) => {
            if (x === cx0 || x === cx1 || z === 30 || z === 46) return PAL.oakDeep;
            return ((y + x) % 6 === 0) ? PAL.oakWarm : PAL.oakMid;
        }, 'wood');
        // Forged iron column reinforcing bands at Y = 12, 46, 76, 98
        for (const by of [12, 46, 76, 98]) {
            paintBox(g, cx0 - 1, by, 29, cx1 + 1, by + 2, 47, 'metal', PAL.ironDeep, 'metal');
            setVox(g, Math.floor((cx0 + cx1) * 0.5), by + 1, 47, 'metal', PAL.brassBright, 'metal');
            setVox(g, Math.floor((cx0 + cx1) * 0.5), by + 1, 29, 'metal', PAL.brassBright, 'metal');
        }
        // Front & rear diagonal timber knee-braces anchoring columns to sled runners (Y = 7..28)
        for (let step = 0; step < 18; step++) {
            const sy = 7 + step;
            paintBox(g, cx0 + 1, sy, 12 + step, cx1 - 1, sy + 2, 16 + step, 'timber', PAL.oakDeep, 'wood');
            paintBox(g, cx0 + 1, sy, 60 - step, cx1 - 1, sy + 2, 64 - step, 'timber', PAL.oakDeep, 'wood');
        }
    }

    // Massive Upper Oak Gantry Head Beam (X = 8..68, Z = 28..48, Y = 96..107)
    paintBox(g, 8, 96, 28, 68, 107, 48, 'timber', (x, y) =>
        (y === 96 || y === 107 ? PAL.oakCharred : PAL.oakMid), 'wood');
    paintBox(g, 8, 98, 28, 10, 105, 48, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 66, 98, 28, 68, 105, 48, 'metal', PAL.ironDeep, 'metal');
    // Crown iron tie-plate & twin brass cap finials (Y = 108..111)
    paintBox(g, 14, 108, 33, 62, 109, 43, 'metal', PAL.ironMid, 'metal');
    for (const fx of [17, 58]) {
        paintBox(g, fx, 108, 36, fx + 2, 111, 40, 'metal', PAL.brassBright, 'metal');
    }

    // Mid-Height Screw Guide Till Beam (X = 13..63, Z = 31..45, Y = 74..78) with Brass Bushing
    paintBox(g, 13, 74, 31, 63, 78, 45, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, PRESS_CX - 5, 73, PRESS_CZ - 5, PRESS_CX + 5, 79, PRESS_CZ + 5, 'metal', PAL.brassDark, 'metal');

    // Heavy Cast-Iron Platen Plate suspended beneath screw spindle (X = 27..49, Z = 30..46, Y = 64..67)
    paintBox(g, 27, 64, 30, 49, 66, 46, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 32, 67, 34, 44, 68, 42, 'metal', PAL.ironMid, 'metal');
    // Iron platen hanger bars connecting platen to till beam guide lugs
    paintBox(g, 29, 67, 37, 30, 74, 39, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 46, 67, 37, 47, 74, 39, 'metal', PAL.ironMid, 'metal');

    // 3. Flatbed Press Table, Slide Carriage, Lead-Type Chase & Printed Folio (Y = 42..55)
    // Heavy oak press table framing supported by front & rear oak trestle legs (Z = 14..68)
    for (const lx of [16, 56]) {
        for (const lz of [14, 64]) {
            paintBox(g, lx, 6, lz, lx + 4, 44, lz + 4, 'timber', PAL.oakDeep, 'wood');
        }
    }
    paintBox(g, 15, 44, 12, 61, 48, 70, 'timber', (x, y) =>
        (y === 48 ? PAL.oakWarm : PAL.oakMid), 'wood');
    // Twin forged iron carriage slide rails (Y = 49..50)
    paintBox(g, 22, 49, 14, 24, 50, 68, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 52, 49, 14, 54, 50, 68, 'metal', PAL.ironMid, 'metal');
    // Rounce hand-crank wheel on right side of carriage bed (X = 61..65, Z = 54..60, Y = 44..50)
    paintBox(g, 61, 46, 56, 64, 48, 58, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 64, 44, 55, 65, 50, 59, 'timber', PAL.oakWarm, 'wood');

    // Wooden Sliding Carriage Platen Bed riding the iron rails (X = 24..52, Z = 26..68, Y = 49..50)
    paintBox(g, 24, 49, 26, 52, 50, 68, 'timber', PAL.oakDeep, 'wood');

    // Cast-Iron Lead-Type Composing Chase Frame on Press Bed (X = 25..51, Z = 27..49, Y = 51..54)
    paintBox(g, 25, 51, 27, 51, 54, 49, 'metal', PAL.ironDeep, 'metal');
    // Inked rows of lead movable type blocks inside chase frame
    paintBox(g, 27, 51, 29, 49, 54, 47, 'metal', (x, y, z) => {
        if (y === 54) {
            if (z % 3 === 0) return PAL.inkBlack;
            return ((x + z) % 2 === 0) ? PAL.leadLight : PAL.leadDark;
        }
        return PAL.leadDark;
    }, 'metal');

    // Freshly Printed Cream Paper Folio Sheet on Front Tympan Bed (X = 26..50, Z = 51..68, Y = 51..52)
    paintBox(g, 25, 50, 51, 51, 51, 68, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 27, 52, 52, 49, 52, 67, 'plaster', (x, y, z) => {
        // Rubricated crimson drop-cap in top-left corner of printed sheet
        if (x >= 29 && x <= 32 && z >= 54 && z <= 57) return PAL.crimsonRubric;
        // Printed dark-ink text lines
        if (x >= 29 && x <= 47 && z >= 54 && z <= 65 && (z % 2 === 0) && (x % 5 !== 0)) {
            return PAL.inkBlack;
        }
        return PAL.paperCream;
    }, 'matte');

    // 4. East Compositor Workbench, Sloped Lead-Type Case, Ink Roller & Drying Rack (X = 68..103)
    // Four sturdy oak bench legs & lower paper-stock storage shelf (Y = 5..46)
    for (const lx of [69, 99]) {
        for (const lz of [11, 63]) {
            paintBox(g, lx, 5, lz, lx + 3, 44, lz + 3, 'timber', PAL.oakDeep, 'wood');
        }
    }
    paintBox(g, 69, 14, 11, 102, 16, 66, 'timber', PAL.oakMid, 'wood');
    paintBox(g, 68, 44, 10, 103, 46, 68, 'timber', (x, y) =>
        (y === 46 ? PAL.oakWarm : PAL.oakMid), 'wood');

    // Lower shelf stacked blank paper reams & crimson/leather bound folio books (Y = 17..30)
    paintBox(g, 72, 17, 16, 86, 28, 34, 'plaster', (x, y) =>
        (y % 3 === 0 ? PAL.paperShade : PAL.paperCream), 'matte');
    paintBox(g, 89, 17, 16, 100, 26, 36, 'timber', (x, y) =>
        (y % 4 === 0 ? PAL.crimsonRubric : PAL.leatherDark), 'wood');
    paintBox(g, 73, 17, 42, 98, 25, 60, 'plaster', (x, y) =>
        (y % 3 === 0 ? PAL.paperShade : PAL.paperCream), 'matte');

    // 4a. Tilted Multi-Compartment Lead-Type Case Box (X = 71..99, Z = 18..38, Y = 47..59)
    for (let z = 18; z <= 38; z++) {
        const slopeY = Math.round(57 - ((z - 18) / 20) * 8); // 57 at back -> 49 at front
        paintBox(g, 71, 47, z, 99, slopeY - 1, z, 'timber', PAL.oakDeep, 'wood');
        for (let x = 71; x <= 99; x++) {
            const isDividerX = x === 71 || x === 99 || (x - 71) % 7 === 0;
            const isDividerZ = z === 18 || z === 38 || (z - 18) % 5 === 0;
            if (isDividerX || isDividerZ) {
                setVox(g, x, slopeY, z, 'timber', PAL.oakLight, 'wood');
                setVox(g, x, slopeY + 1, z, 'timber', PAL.oakWarm, 'wood');
            } else {
                // Gleaming lead movable-type blocks seated inside each cubby
                setVox(g, x, slopeY, z, 'metal', ((x + z) % 2 === 0 ? PAL.leadLight : PAL.leadDark), 'metal');
            }
        }
    }

    // 4b. Black-Slate Ink Slab, Ink Roller Brayer, Stoneware Ink Pot & Printed Stack (Z = 41..66)
    paintBox(g, 71, 47, 42, 86, 49, 56, 'ashlar', PAL.slateInk, 'stone');
    paintBox(g, 73, 49, 44, 84, 49, 54, 'glaze', PAL.inkBlack, 'stone');
    // Black ink brayer roller & wooden handle resting on ink slab (Y = 50..54)
    paintBox(g, 74, 50, 46, 83, 53, 49, 'glaze', PAL.inkBlack, 'stone');
    paintBox(g, 73, 51, 47, 73, 52, 52, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 84, 51, 47, 84, 52, 52, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 74, 51, 52, 83, 52, 52, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 77, 51, 53, 80, 53, 57, 'timber', PAL.oakWarm, 'wood');

    // Glazed Stoneware Ink Pot (X = 89..96, Z = 42..49, Y = 47..55)
    paintBox(g, 90, 47, 43, 95, 53, 48, 'glaze', PAL.ironDeep, 'stone');
    paintBox(g, 91, 54, 44, 94, 55, 47, 'glaze', PAL.inkBlack, 'stone');

    // Freshly Printed Broadsheet Stack on Front-East Bench (X = 72..88, Z = 59..67, Y = 47..52)
    paintBox(g, 72, 47, 59, 88, 52, 67, 'plaster', (x, y, z) => {
        if (y === 52 && x >= 74 && x <= 86 && z >= 61 && z <= 65) {
            if (x <= 76 && z <= 62) return PAL.crimsonRubric;
            return (z % 2 === 1 && x % 4 !== 0) ? PAL.inkBlack : PAL.paperCream;
        }
        return y % 2 === 0 ? PAL.paperShade : PAL.paperCream;
    }, 'matte');

    // 4c. Vertical Printed-Sheet Drying Rack on Rear-East Bench (X = 70..101, Z = 10..15, Y = 47..90)
    paintBox(g, 70, 47, 11, 72, 90, 14, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 99, 47, 11, 101, 90, 14, 'timber', PAL.oakDeep, 'wood');
    // Two horizontal drying dowels at Y = 68..69 and Y = 85..86
    paintBox(g, 72, 68, 12, 99, 69, 13, 'timber', PAL.oakLight, 'wood');
    paintBox(g, 72, 85, 12, 99, 86, 13, 'timber', PAL.oakLight, 'wood');
    // Pure hard-voxel hanging printed book sheets draped over both dowels (zero clothParts!)
    for (const [px0, px1] of [[75, 83], [88, 96]]) {
        paintBox(g, px0, 74, 11, px1, 86, 14, 'plaster', (x, y) => {
            if (y === 83 && x >= px0 + 1 && x <= px1 - 1) return PAL.crimsonRubric;
            if (y <= 81 && y >= 76 && y % 2 === 0 && x > px0 && x < px1) return PAL.inkBlack;
            return PAL.paperCream;
        }, 'matte');
        paintBox(g, px0, 58, 11, px1, 69, 14, 'plaster', (x, y) => {
            if (y === 66 && x >= px0 + 1 && x <= px1 - 1) return PAL.crimsonRubric;
            if (y <= 64 && y >= 60 && y % 2 === 0 && x > px0 && x < px1) return PAL.inkBlack;
            return PAL.paperCream;
        }, 'matte');
    }

    // 5. Bookshop Warm-Glow Brass Oil Lamps (West Gantry Sconce + East Bench Desk Lamp)
    // Primary West-Gantry Hanging Brass Oil Lamp (X = 8..13, Z = 35..41, Y = 74..94)
    paintBox(g, 9, 91, 37, 13, 93, 39, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 10, 88, 37, 11, 91, 39, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 8, 85, 35, 12, 87, 41, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 9, 78, 36, 12, 84, 40, 'tile', PAL.lampAmber, 'emissive_glow');
    for (const lx of [9, 12]) {
        for (const lz of [36, 40]) {
            paintBox(g, lx, 78, lz, lx, 84, lz, 'metal', PAL.brassDark, 'metal');
        }
    }
    paintBox(g, 8, 75, 35, 12, 77, 41, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 10, 74, 37, 11, 74, 39, 'metal', PAL.goldLeaf, 'metal');

    // Secondary Front-East Brass Bookshop Desk Oil Lamp (X = 94..101, Z = 58..65, Y = 47..68)
    paintBox(g, 95, 47, 59, 100, 49, 64, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 97, 50, 61, 98, 56, 62, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 96, 57, 60, 99, 63, 63, 'tile', PAL.lampAmber, 'emissive_glow');
    paintBox(g, 95, 64, 59, 100, 66, 64, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 97, 67, 61, 98, 68, 62, 'metal', PAL.goldLeaf, 'metal');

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

    const g = buildBasePressGrid();
    const leverGrid = buildScrewLeverGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(leverGrid, LEVER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.34,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachScrewLeverChild(
        handle,
        LEVER_NODE,
        leverGrid,
        [wx(PRESS_CX), wy(84), wz(PRESS_CZ)],
        [wx(PRESS_CX), wy(84), wz(PRESS_CZ)],
        18,
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
