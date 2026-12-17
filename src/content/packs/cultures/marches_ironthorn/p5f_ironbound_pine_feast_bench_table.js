/**
 * @file src/content/packs/cultures/marches_ironthorn/p5f_ironbound_pine_feast_bench_table.js
 * Phase 5 (Wave P5B10) Pure-Hard-Voxel Furnishing Upgrade:
 * `c3_it_furn_ironbound_pine_feast_bench_table` (铁箍厚松木边塞军营长桌 / Iron-Bound Heavy Pine Frontier Garrison Feast Table).
 * Pack: `pack_c3_culture_marches_ironthorn`.
 *
 * Pure deterministic hard-voxel frontier garrison banquet table & fixed benches:
 * - Smoked heavy pine X-frame iron-strapped trestle legs grounded on solid floor tie-beams at y = 0
 * - Thick four-plank riveted iron-bound banquet tabletop with an under-table kinetic cutlery drawer (`mode: 'actuator', travel: 'slide'`)
 * - Paired iron-cornered smoked-pine flanking benches integrated onto the shared floor runners
 * - Solid hard-voxel crimson-and-gold woven table runner, central wrought-iron three-branch candelabra (`emissive_glow` flames)
 * - Pewter platter of seared roast meat, scored rye bread loaf & cheese board, iron-hooped ale pitcher, and four twin-handled wooden tankards
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_it_furn_ironbound_pine_feast_bench_table';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c3_it_furn_ironbound_pine_feast_bench_table',
    name: '铁箍厚松木边塞军营长桌',
    nameEn: 'Iron-Bound Heavy Pine Frontier Garrison Feast Table',
    lore: '烟熏厚松木 X 形铁箍桌腿托起铆钉长条宴会桌面，两侧配对厚松木铁角长凳，桌面陈列锻铁三枝烛台、锡盘炙肉、黑麦面包、铁箍麦酒壶与双耳木酒杯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'dining_table',
    interactionActionId: 'sit_and_feast_at_garrison_table',
    tags: Object.freeze(['culture', 'marches_ironthorn', 'furnishing', 'dining_table', 'garrison_feast']),
});

const VS = 0.016;
const GRID_W = 132;
const GRID_H = 86;
const GRID_D = 92;

// Exact occupied footprint envelope: X = 6..125 (1.92m), Z = 6..85 (1.28m)
const ENV_X0 = 6;
const ENV_X1 = 125;
const ENV_Z0 = 6;
const ENV_Z1 = 85;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 66.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 46.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DRAWER_NODE = 'feast_cutlery_drawer';

const PALETTE = Object.freeze({
    pineDeep: 0x3e2718,
    pineMid: 0x664228,
    pineWarm: 0x8a5b38,
    pineEndgrain: 0x9e6e46,
    ironBlack: 0x1b1f25,
    ironMid: 0x323944,
    ironHighlight: 0x5b6574,
    pewterLight: 0xa8b2be,
    pewterMid: 0x78828e,
    brassStud: 0xc9963a,
    runnerCrimson: 0x7d2624,
    runnerDark: 0x571a18,
    runnerGold: 0xb88f46,
    roastCrust: 0x6e3118,
    roastSeared: 0x964521,
    roastBone: 0xebdcb8,
    herbGreen: 0x4d6e35,
    ryeCrust: 0x825128,
    ryeCrumb: 0xc79a5e,
    cheeseGold: 0xdeb248,
    aleFoam: 0xf2e3be,
    waxIvory: 0xf0e4c8,
    waxDrip: 0xdccaa4,
    flameGold: 0xffc842,
    flameCore: 0xfff3b2,
    flameAmber: 0xff8b24,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_PINE_DEEP = paint('timber', PALETTE.pineDeep);
const P_PINE_MID = paint('timber', PALETTE.pineMid);
const P_PINE_WARM = paint('timber', PALETTE.pineWarm);
const P_PINE_END = paint('endgrain', PALETTE.pineEndgrain);
const P_IRON_BLACK = paint('metal', PALETTE.ironBlack);
const P_IRON_MID = paint('metal', PALETTE.ironMid);
const P_IRON_HI = paint('metal', PALETTE.ironHighlight);
const P_PEWTER_LIGHT = paint('metal', PALETTE.pewterLight);
const P_PEWTER_MID = paint('metal', PALETTE.pewterMid);
const P_BRASS = paint('metal', PALETTE.brassStud);
const P_RUNNER_CRIMSON = paint('silk', PALETTE.runnerCrimson);
const P_RUNNER_DARK = paint('silk', PALETTE.runnerDark);
const P_RUNNER_GOLD = paint('silk', PALETTE.runnerGold);
const P_ROAST_CRUST = paint('ashlar', PALETTE.roastCrust);
const P_ROAST_SEARED = paint('ashlar', PALETTE.roastSeared);
const P_ROAST_BONE = paint('ashlar', PALETTE.roastBone);
const P_HERB = paint('ashlar', PALETTE.herbGreen);
const P_RYE_CRUST = paint('ashlar', PALETTE.ryeCrust);
const P_RYE_CRUMB = paint('plaster', PALETTE.ryeCrumb);
const P_CHEESE = paint('plaster', PALETTE.cheeseGold);
const P_ALE_FOAM = paint('plaster', PALETTE.aleFoam);
const P_WAX_IVORY = paint('plaster', PALETTE.waxIvory);
const P_WAX_DRIP = paint('plaster', PALETTE.waxDrip);
const P_FLAME_GOLD = paint('metal', PALETTE.flameGold);
const P_FLAME_CORE = paint('metal', PALETTE.flameCore);
const P_FLAME_AMBER = paint('metal', PALETTE.flameAmber);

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
    shortName: 'ironbound_pine_feast_bench_table',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['seat', 'surface']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.96, y: 0, z: -0.64 }),
        max: Object.freeze({ x: 0.96, y: 1.312, z: 0.64 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'ironbound_pine_feast_bench_table',
    functionalSlotType: 'dining_table',
    interactionType: 'sit_and_feast_at_garrison_table',
    surfaceTopY: wy(50),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(66), z: wz(45.5), hx: 0.86, hz: 0.28 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_feast_seat_fl', '前侧左席厚松木长凳位', [wx(40), 0, wz(92)], [wx(40), wy(29), wz(78)], [wx(40), 0, wz(98)]),
        makeSocket('sock_feast_seat_fr', '前侧右席厚松木长凳位', [wx(92), 0, wz(92)], [wx(92), wy(29), wz(78)], [wx(92), 0, wz(98)]),
        makeSocket('sock_feast_seat_bl', '后侧左席厚松木长凳位', [wx(40), 0, wz(0)], [wx(40), wy(29), wz(13)], [wx(40), 0, wz(-6)]),
        makeSocket('sock_feast_surface', '长条宴会桌面置餐区', [wx(66), 0, wz(92)], [wx(66), wy(50), wz(46)], [wx(66), 0, wz(98)]),
        makeSocket('sock_feast_cutlery_drawer', '桌下铆钉餐具暗屉', [wx(66), 0, wz(88)], [wx(66), wy(40), wz(64)], [wx(66), 0, wz(94)], DRAWER_NODE),
        makeSocket('sock_feast_candelabra', '桌面中央锻铁三枝烛台', [wx(66), 0, wz(90)], [wx(66), wy(76), wz(46)], [wx(66), 0, wz(96)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DRAWER_NODE,
        mode: 'actuator',
        travel: 'slide',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.22,
        pivot: Object.freeze([wx(66), wy(40), wz(55)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'feast_seat_front_left',
            kind: 'seat',
            socket: 'sock_feast_seat_fl',
            at: Object.freeze([wx(40), wy(29), wz(78)]),
        }),
        Object.freeze({
            id: 'feast_seat_front_right',
            kind: 'seat',
            socket: 'sock_feast_seat_fr',
            at: Object.freeze([wx(92), wy(29), wz(78)]),
        }),
        Object.freeze({
            id: 'feast_seat_back_left',
            kind: 'seat',
            socket: 'sock_feast_seat_bl',
            at: Object.freeze([wx(40), wy(29), wz(13)]),
        }),
        Object.freeze({
            id: 'feast_table_surface',
            kind: 'surface',
            socket: 'sock_feast_surface',
            at: Object.freeze([wx(66), wy(50), wz(46)]),
            clearanceM: Object.freeze([1.4, 0.36, 0.56]),
            accepts: Object.freeze(['tankard', 'platter', 'bread_loaf']),
        }),
        Object.freeze({
            id: 'control_cutlery_drawer',
            kind: 'control',
            socket: 'sock_feast_cutlery_drawer',
            node: DRAWER_NODE,
            at: Object.freeze([wx(66), wy(40), wz(64)]),
        }),
        Object.freeze({
            id: 'light_iron_candelabra',
            kind: 'light',
            socket: 'sock_feast_candelabra',
            at: Object.freeze([wx(66), wy(76), wz(46)]),
        }),
    ]),
});

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'wood') {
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

// =============================================================================
// KINETIC CHILD: RIVETED IRON-BOUND CUTLERY DRAWER (mode: 'actuator', travel: 'slide')
// =============================================================================

function buildCutleryDrawerGrid() {
    // 26x8x18 subgrid: smoked pine drawer box, riveted black-iron fascia, forged iron ring pull, carving knife & spoons
    const sx = 26;
    const sy = 8;
    const sz = 18;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    paintBox(sub, 0, 0, 0, sx - 1, sy - 1, 15, P_PINE_DEEP, 'wood');
    clearBox(sub, 2, 2, 2, sx - 3, sy - 1, 13);
    // Front iron-strapped faceplate & brass corner rivets (z = 14..15)
    paintBox(sub, 0, 0, 14, sx - 1, sy - 1, 15, P_PINE_MID, 'wood');
    paintBox(sub, 0, 0, 15, 2, sy - 1, 15, P_IRON_BLACK, 'metal');
    paintBox(sub, sx - 3, 0, 15, sx - 1, sy - 1, 15, P_IRON_BLACK, 'metal');
    sub.set(1, 1, 15, P_BRASS(1, 1, 15), 'metal');
    sub.set(1, sy - 2, 15, P_BRASS(1, sy - 2, 15), 'metal');
    sub.set(sx - 2, 1, 15, P_BRASS(sx - 2, 1, 15), 'metal');
    sub.set(sx - 2, sy - 2, 15, P_BRASS(sx - 2, sy - 2, 15), 'metal');

    // Forged iron drop-ring pull handle projecting forward (+Z: z = 16..17)
    paintBox(sub, 11, 3, 16, 14, 5, 16, P_IRON_MID, 'metal');
    paintBox(sub, 11, 2, 17, 14, 2, 17, P_IRON_HI, 'metal');
    paintBox(sub, 11, 4, 17, 14, 4, 17, P_IRON_HI, 'metal');
    paintBox(sub, 11, 2, 17, 11, 4, 17, P_IRON_HI, 'metal');
    paintBox(sub, 14, 2, 17, 14, 4, 17, P_IRON_HI, 'metal');

    // Steel carving knife & pewter spoons resting inside the drawer
    paintBox(sub, 4, 2, 5, 10, 3, 6, P_PINE_WARM, 'wood');
    paintBox(sub, 11, 2, 5, 21, 3, 6, P_PEWTER_LIGHT, 'metal');
    paintBox(sub, 5, 2, 9, 19, 2, 10, P_PEWTER_MID, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.56,
        metalness: 0.42,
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

function drawWoodenTankard(g, cx, cz, yBase) {
    // Staved twin-handled wooden tankard (height 9 voxels, radius 3) with iron hoops & ale foam
    for (let y = yBase; y <= yBase + 8; y++) {
        const isHoop = (y === yBase + 2 || y === yBase + 6);
        for (let x = cx - 3; x <= cx + 3; x++) {
            for (let z = cz - 3; z <= cz + 3; z++) {
                const r = Math.hypot(x - cx, z - cz);
                if (r <= 2.8) {
                    if (y === yBase + 8 && r <= 2.0) {
                        g.set(x, y, z, P_ALE_FOAM(x, y, z), 'stone');
                    } else if (isHoop && r >= 2.1) {
                        g.set(x, y, z, P_IRON_BLACK(x, y, z), 'metal');
                    } else {
                        g.set(x, y, z, ((x + z) % 2 === 0 ? P_PINE_MID : P_PINE_WARM)(x, y, z), 'wood');
                    }
                }
            }
        }
    }
    // Twin side handles along -X and +X
    for (const dir of [-1, 1]) {
        paintBox(g, cx + dir * 3, yBase + 2, cz, cx + dir * 4, yBase + 2, cz, P_PINE_DEEP, 'wood');
        paintBox(g, cx + dir * 3, yBase + 6, cz, cx + dir * 4, yBase + 6, cz, P_PINE_DEEP, 'wood');
        paintBox(g, cx + dir * 4, yBase + 2, cz, cx + dir * 4, yBase + 6, cz, P_PINE_DEEP, 'wood');
    }
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. GROUNDED TIMBER & IRON FLOOR TIE-BEAMS LINKING TABLE + BOTH BENCHES (Y = 0..3)
    // =========================================================================
    // Twin heavy ground cross-ties spanning full Z = ENV_Z0 (6) .. ENV_Z1 (85) so benches & table form 1 grounded unit
    for (const tx of [20, 106]) {
        paintBox(g, tx, 0, ENV_Z0, tx + 6, 3, ENV_Z1, P_PINE_DEEP, 'wood');
        paintBox(g, tx - 1, 0, ENV_Z0, tx + 7, 2, ENV_Z0 + 3, P_IRON_BLACK, 'metal');
        paintBox(g, tx - 1, 0, ENV_Z1 - 3, tx + 7, 2, ENV_Z1, P_IRON_BLACK, 'metal');
        paintBox(g, tx - 1, 0, 26, tx + 7, 3, 30, P_IRON_BLACK, 'metal');
        paintBox(g, tx - 1, 0, 61, tx + 7, 3, 65, P_IRON_BLACK, 'metal');
    }

    // =========================================================================
    // 2. PAIRED FLANKING IRON-CORNERED SMOKED-PINE LONG BENCHES (Y = 3..29)
    // =========================================================================
    const benchZones = [
        { z0: 6, z1: 19, midZ: 12 },
        { z0: 72, z1: 85, midZ: 78 },
    ];
    for (const bz of benchZones) {
        // Vertical bench trestle uprights rising from floor tie-beams (X = 20..26 and X = 106..112)
        for (const lx of [20, 106]) {
            paintBox(g, lx + 1, 3, bz.z0 + 1, lx + 5, 25, bz.z1 - 1, P_PINE_DEEP, 'wood');
            paintBox(g, lx + 1, 10, bz.z0, lx + 5, 13, bz.z1, P_IRON_BLACK, 'metal');
        }
        // Lower bench longitudinal stretcher rail (Y = 10..13)
        paintBox(g, 18, 10, bz.midZ - 1, 114, 13, bz.midZ + 1, P_PINE_MID, 'wood');
        // Thick smoked-pine bench seat planks (X = 10..121, Y = 26..29)
        paintBox(g, 10, 26, bz.z0, 121, 29, bz.z1, P_PINE_MID, 'wood');
        paintBox(g, 10, 29, bz.midZ, 121, 29, bz.midZ, P_PINE_DEEP, 'wood'); // center plank seam
        // Forged iron corner guards & brass rivets on all 4 bench corners
        for (const [cx, cz] of [[10, bz.z0], [118, bz.z0], [10, bz.z1 - 3], [118, bz.z1 - 3]]) {
            paintBox(g, cx, 26, cz, cx + 3, 29, cz + 3, P_IRON_BLACK, 'metal');
            g.set(cx + 1, 29, cz + 1, P_BRASS(cx + 1, 29, cz + 1), 'metal');
        }
    }

    // =========================================================================
    // 3. RUGGED X-FRAME IRON-BOUND TABLE TRESTLES & HEAVY PLANK TABLETOP (Y = 3..50)
    // =========================================================================
    for (const lx of [20, 106]) {
        // Two massive crossed diagonal smoked-pine X-legs spanning Z = 27..64, Y = 3..45
        for (let i = 0; i <= 42; i++) {
            const t = i / 42;
            const y = Math.round(3 + t * 42);
            const zA = Math.round(28 + t * 35); // 28 -> 63
            const zB = Math.round(63 - t * 35); // 63 -> 28
            paintBox(g, lx, y, zA - 2, lx + 6, Math.min(45, y + 1), zA + 2, P_PINE_DEEP, 'wood');
            paintBox(g, lx, y, zB - 2, lx + 6, Math.min(45, y + 1), zB + 2, P_PINE_DEEP, 'wood');
        }
        // Heavy riveted black-iron X-hub clamp plate at the crossing center (Y = 21..27, Z = 42..49)
        paintBox(g, lx - 1, 21, 42, lx + 7, 27, 49, P_IRON_BLACK, 'metal');
        for (const [ry, rz] of [[22, 43], [26, 43], [22, 48], [26, 48]]) {
            g.set(lx - 1, ry, rz, P_BRASS(lx - 1, ry, rz), 'metal');
            g.set(lx + 7, ry, rz, P_BRASS(lx + 7, ry, rz), 'metal');
        }
    }
    // Central wedged through-tenon stretcher beam linking the two X-trestles (X = 14..118, Y = 22..26, Z = 44..47)
    paintBox(g, 14, 22, 44, 118, 26, 47, P_PINE_MID, 'wood');
    // Tapered oak tenon wedges locking the ends of the stretcher
    paintBox(g, 16, 20, 44, 18, 28, 47, P_PINE_END, 'wood');
    paintBox(g, 114, 20, 44, 116, 28, 47, P_PINE_END, 'wood');

    // Under-table timber apron frame (X = 18..113, Z = 28..63, Y = 36..44) with recessed pocket for kinetic cutlery drawer
    paintBox(g, 18, 36, 28, 113, 44, 63, P_PINE_DEEP, 'wood');
    clearBox(g, 22, 36, 32, 109, 43, 59);
    // Front cutlery drawer bay opening (X = 53..78, Y = 36..43, Z = 46..63)
    clearBox(g, 53, 36, 46, 78, 43, 63);

    // Massive 4-plank smoked-pine banquet tabletop (X = 7..124, Z = 25..66, Y = 45..50)
    paintBox(g, 7, 45, 25, 124, 50, 66, P_PINE_MID, 'wood');
    // Subtle dark plank bevel seams & warm plank highlights
    for (const sz of [35, 46, 56]) {
        paintBox(g, 7, 50, sz, 124, 50, sz, P_PINE_DEEP, 'wood');
    }
    paintBox(g, 11, 50, 27, 120, 50, 33, P_PINE_WARM, 'wood');
    paintBox(g, 11, 50, 58, 120, 50, 64, P_PINE_WARM, 'wood');

    // Heavy hammered black-iron corner plates & bolted edge straps around the tabletop perimeter
    for (const [cx, cz] of [[7, 25], [119, 25], [7, 61], [119, 61]]) {
        paintBox(g, cx, 45, cz, cx + 5, 50, cz + 5, P_IRON_BLACK, 'metal');
        g.set(cx + 2, 50, cz + 2, P_BRASS(cx + 2, 50, cz + 2), 'metal');
    }
    for (const sx of [23, 66, 109]) {
        paintBox(g, sx - 1, 45, 25, sx + 1, 50, 26, P_IRON_BLACK, 'metal');
        paintBox(g, sx - 1, 45, 65, sx + 1, 50, 66, P_IRON_BLACK, 'metal');
        g.set(sx, 48, 25, P_BRASS(sx, 48, 25), 'metal');
        g.set(sx, 48, 66, P_BRASS(sx, 48, 66), 'metal');
    }

    // =========================================================================
    // 4. SOLID HARD-VOXEL CRIMSON & GOLD WOVEN TABLE RUNNER (TOUCHING ENV_X0 & ENV_X1)
    // =========================================================================
    // Laid along tabletop center (X = 7..124, Z = 39..52, Y = 51) with solid draped end-tabs at X = ENV_X0 (6) & ENV_X1 (125)
    paintBox(g, 7, 51, 39, 124, 51, 52, P_RUNNER_CRIMSON, 'wood');
    paintBox(g, 7, 51, 40, 124, 51, 40, P_RUNNER_GOLD, 'wood');
    paintBox(g, 7, 51, 51, 124, 51, 51, P_RUNNER_GOLD, 'wood');
    // Solid end-drape tabs hugging the left & right tabletop ends (X = 6 and X = 125, Y = 41..51)
    for (const ex of [ENV_X0, ENV_X1]) {
        paintBox(g, ex, 41, 39, ex, 51, 52, P_RUNNER_DARK, 'wood');
        paintBox(g, ex, 42, 40, ex, 51, 40, P_RUNNER_GOLD, 'wood');
        paintBox(g, ex, 42, 51, ex, 51, 51, P_RUNNER_GOLD, 'wood');
        paintBox(g, ex, 41, 39, ex, 42, 52, P_RUNNER_GOLD, 'wood');
    }

    // =========================================================================
    // 5. CENTRAL WROUGHT-IRON THREE-BRANCH CANDELABRA (WARM EMISSIVE_GLOW FLAMES!)
    // =========================================================================
    const cx = 66;
    const cz = 46;
    // Flared tripod forged-iron base & turned central stem (Y = 52..70)
    paintBox(g, cx - 4, 52, cz - 4, cx + 4, 53, cz + 4, P_IRON_BLACK, 'metal');
    paintBox(g, cx - 2, 54, cz - 2, cx + 2, 55, cz + 2, P_IRON_MID, 'metal');
    paintBox(g, cx - 1, 55, cz - 1, cx + 1, 70, cz + 1, P_IRON_BLACK, 'metal');
    paintBox(g, cx - 2, 62, cz - 2, cx + 2, 63, cz + 2, P_BRASS, 'metal');
    // Sweeping symmetrical left & right S-scroll iron branches (X = 55..77, Y = 62..68)
    for (const dir of [-1, 1]) {
        for (let i = 1; i <= 10; i++) {
            const bx = cx + dir * i;
            const by = Math.round(62 + Math.sin((i / 10) * Math.PI * 0.85) * 5);
            paintBox(g, bx, by, cz - 1, bx, by + 1, cz + 1, P_IRON_BLACK, 'metal');
        }
    }
    // Three scalloped iron drip pans + thick ivory tallow candles + bright 3x4x3 emissive_glow flames
    const candleSpecs = [
        { x: cx - 10, panY: 66, topY: 73 },
        { x: cx, panY: 70, topY: 77 },
        { x: cx + 10, panY: 66, topY: 73 },
    ];
    for (const cs of candleSpecs) {
        // Scalloped iron bobeche drip pan
        paintBox(g, cs.x - 2, cs.panY, cz - 2, cs.x + 2, cs.panY + 1, cz + 2, P_IRON_MID, 'metal');
        // Dripping ivory tallow candle pillar
        paintBox(g, cs.x - 1, cs.panY + 2, cz - 1, cs.x + 1, cs.topY, cz + 1, P_WAX_IVORY, 'stone');
        g.set(cs.x - 1, cs.panY + 3, cz + 1, P_WAX_DRIP(cs.x - 1, cs.panY + 3, cz + 1), 'stone');
        g.set(cs.x + 1, cs.panY + 4, cz - 1, P_WAX_DRIP(cs.x + 1, cs.panY + 4, cz - 1), 'stone');
        // Bright 3x4x3 warm golden-amber emissive_glow flame (visible 360° in all night views!)
        paintBox(g, cs.x - 1, cs.topY + 1, cz - 1, cs.x + 1, cs.topY + 4, cz + 1, P_FLAME_GOLD, 'emissive_glow');
        paintBox(g, cs.x, cs.topY + 2, cz, cs.x, cs.topY + 5, cz, P_FLAME_CORE, 'emissive_glow');
        g.set(cs.x, cs.topY + 1, cz, P_FLAME_AMBER(cs.x, cs.topY + 1, cz), 'emissive_glow');
    }

    // =========================================================================
    // 6. FRONTIER GARRISON FEAST SPREAD (ROAST PLATTER, RYE LOAF, PITCHER & 4 TANKARDS)
    // =========================================================================
    // A. Left-Center Pewter Roast Platter (X = 27..49, Z = 37..54, Y = 52..61)
    paintBox(g, 28, 52, 38, 48, 53, 53, P_PEWTER_MID, 'metal');
    paintBox(g, 27, 53, 37, 49, 53, 38, P_PEWTER_LIGHT, 'metal');
    paintBox(g, 27, 53, 53, 49, 53, 54, P_PEWTER_LIGHT, 'metal');
    paintBox(g, 27, 53, 37, 28, 53, 54, P_PEWTER_LIGHT, 'metal');
    paintBox(g, 48, 53, 37, 49, 53, 54, P_PEWTER_LIGHT, 'metal');
    // Seared roasted haunch mound on platter
    for (let x = 31; x <= 44; x++) {
        for (let z = 41; z <= 50; z++) {
            const nd = Math.hypot((x - 37.5) / 6.5, (z - 45.5) / 4.5);
            if (nd <= 1.0) {
                const topY = Math.round(54 + Math.sqrt(Math.max(0, 1 - nd * nd)) * 6);
                for (let y = 54; y <= topY; y++) {
                    g.set(x, y, z, ((y >= topY - 1) ? P_ROAST_CRUST : P_ROAST_SEARED)(x, y, z), 'stone');
                }
            }
        }
    }
    // Protruding roast bone & herb garnish sprigs
    paintBox(g, 44, 56, 45, 48, 57, 46, P_ROAST_BONE, 'stone');
    paintBox(g, 48, 56, 44, 49, 58, 47, P_ROAST_BONE, 'stone');
    paintBox(g, 30, 54, 40, 32, 55, 42, P_HERB, 'stone');
    paintBox(g, 42, 54, 49, 44, 55, 51, P_HERB, 'stone');

    // B. Right-Center Trencher Board with Rye Bread Loaf & Aged Cheese Wedge (X = 83..102, Z = 37..54)
    paintBox(g, 83, 52, 38, 102, 53, 53, P_PINE_WARM, 'wood');
    // Scored dark-crust rye loaf (X = 85..95, Z = 40..47, Y = 54..58)
    for (let x = 85; x <= 95; x++) {
        for (let z = 40; z <= 47; z++) {
            const nd = Math.hypot((x - 90) / 5.2, (z - 43.5) / 3.8);
            if (nd <= 1.0) {
                const topY = Math.round(54 + Math.sqrt(Math.max(0, 1 - nd * nd)) * 4.5);
                for (let y = 54; y <= topY; y++) {
                    const isSlice = x === 95;
                    g.set(x, y, z, (isSlice ? P_RYE_CRUMB : P_RYE_CRUST)(x, y, z), 'stone');
                }
            }
        }
    }
    // Golden wedge of frontier garrison cheese (X = 95..100, Z = 46..51, Y = 54..57)
    for (let i = 0; i <= 5; i++) {
        paintBox(g, 95 + i, 54, 47, 95 + i, 57, 47 + i, P_CHEESE, 'stone');
    }

    // C. Iron-Hooped Staved Oak Ale Pitcher (X = 107..117, Z = 41..51, Y = 52..66)
    const px = 112;
    const pz = 46;
    for (let y = 52; y <= 65; y++) {
        const t = (y - 52) / 13;
        const rad = 4.2 - t * 1.1;
        const isHoop = (y === 55 || y === 62);
        for (let x = px - 5; x <= px + 5; x++) {
            for (let z = pz - 5; z <= pz + 5; z++) {
                const r = Math.hypot(x - px, z - pz);
                if (r <= rad) {
                    if (isHoop && r >= rad - 1.0) {
                        g.set(x, y, z, P_IRON_BLACK(x, y, z), 'metal');
                    } else {
                        g.set(x, y, z, ((x + z) % 2 === 0 ? P_PINE_DEEP : P_PINE_MID)(x, y, z), 'wood');
                    }
                }
            }
        }
    }
    // Pouring spout & arched forged-iron handle
    paintBox(g, px - 5, 64, pz - 1, px - 3, 66, pz + 1, P_IRON_MID, 'metal');
    paintBox(g, px + 3, 55, pz, px + 6, 56, pz, P_IRON_BLACK, 'metal');
    paintBox(g, px + 3, 63, pz, px + 6, 64, pz, P_IRON_BLACK, 'metal');
    paintBox(g, px + 6, 55, pz, px + 6, 64, pz, P_IRON_BLACK, 'metal');

    // D. Four Twin-Handled Wooden Tankards placed for four seated soldiers
    drawWoodenTankard(g, 20, 31, 51);
    drawWoodenTankard(g, 38, 60, 51);
    drawWoodenTankard(g, 92, 31, 51);
    drawWoodenTankard(g, 108, 60, 51);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const drawerGrid = buildCutleryDrawerGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(drawerGrid, DRAWER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.62,
        metalness: 0.34,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic riveted cutlery drawer (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, DRAWER_NODE, drawerGrid, [wx(65.5), wy(36), wz(55)], [wx(65.5), wy(40), wz(55)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
