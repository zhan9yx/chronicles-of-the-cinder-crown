/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_gabled_wood_beehive.js
 * Phase 5 (Wave P5B15) Homestead Apiary Furnishing Upgrade:
 * `c6_home_gabled_wood_beehive` (尖顶木蜂箱 / Gable-Roofed Pine Apiary Beehive).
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

export const entryId = 'c6_home_gabled_wood_beehive';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c6_home_gabled_wood_beehive',
    name: '尖顶木蜂箱',
    nameEn: 'Gable-Roofed Pine Apiary Beehive',
    lore: '四足木架托举多层叠放的浅黄松木郎氏蜂箱与深棕木瓦尖顶防雨盖，正面配阶梯起降板与巢门，箱侧备有拉出的金黄蜂巢脾框、铜熏烟器与琥珀蜂蜜陶罐，旁立挂暖光蜂蜡小提灯的木桩。',
    category: 'furnishing',
    functionalSlotType: 'apiary_station',
    actionId: 'harvest_gabled_beehive_honeycomb',
    tags: Object.freeze(['furnishing', 'homestead', 'apiary', 'beehive', 'honey']),
});

const VS = 0.016;
const GRID_W = 87;
const GRID_H = 96;
const GRID_D = 69;

// Exact occupied footprint envelope: X = 4..82 (1.264m), Z = 4..64 (0.976m)
const ENV_X0 = 4;
const ENV_X1 = 82;
const ENV_Z0 = 4;
const ENV_Z1 = 64;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 43.5 -> wx(43) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 34.5 -> wz(34) === 0

const HIVE_CX = 38;
const HIVE_CZ = 34;
const LID_HINGE_Y = 64;
const LID_HINGE_Z = 17.5;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LID_NODE = 'gabled_beehive_roof_lid';

const PALETTE = Object.freeze({
    stoneDark: 0x52575e,
    stoneMid: 0x6d737a,
    stoneLight: 0x8b9199,
    earthDark: 0x4d3c2b,
    mossGreen: 0x4f7538,
    leafLight: 0x6e9947,
    flowerYellow: 0xf2c94c,
    flowerLavender: 0xa678c9,
    cedarDark: 0x543622,
    cedarMid: 0x784e32,
    pinePale: 0xd9b573,
    pineMid: 0xbf944e,
    pineDark: 0x997136,
    sageTrim: 0x5e7d5a,
    shingleDark: 0x3d2618,
    shingleMid: 0x573723,
    copperDark: 0x874427,
    copperMid: 0xba653c,
    copperBright: 0xdc8252,
    brassGold: 0xd9aa45,
    ironDark: 0x262930,
    combGold: 0xebb12f,
    combAmber: 0xd18619,
    honeyGlaze: 0xc97318,
    clayMid: 0xa8643c,
    clayLight: 0xc98255,
    linenCream: 0xe8dec3,
    leatherDark: 0x593420,
    amberGlow: 0xffd26e,
    lanternCore: 0xffe896,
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
    shortName: 'gabled_wood_beehive',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.64, y: 0, z: -0.49 }),
        max: Object.freeze({ x: 0.64, y: 1.40, z: 0.49 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'apiary_station',
    interactionType: 'harvest_gabled_beehive_honeycomb',
    wallAffinity: false,
    surfaceTopY: wy(21),
    lightRadiusM: 4.5,
    storageProfile: Object.freeze({
        slots: 8,
        acceptsTags: Object.freeze(['honeycomb', 'beeswax', 'honey_jar', 'apiary']),
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(65), z: wz(34), hx: 0.14, hz: 0.20 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_beehive_front', '前侧巢门观察与取蜜位', [wx(HIVE_CX), 0, wz(72)], [wx(HIVE_CX), wy(40), wz(54)], [wx(HIVE_CX), 0, wz(78)]),
        makeSocket('sock_beehive_lid', '蜂箱顶盖开合取脾位', [wx(HIVE_CX), 0, wz(70)], [wx(HIVE_CX), wy(LID_HINGE_Y), wz(46)], [wx(HIVE_CX), 0, wz(76)], LID_NODE),
        makeSocket('sock_beehive_side_shelf', '右侧蜂脾与熏烟器操作台', [wx(86), 0, wz(34)], [wx(66), wy(32), wz(34)], [wx(92), 0, wz(34)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LID_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        rangeRad: -0.95,
        speed: 1.6,
        pivot: Object.freeze([wx(HIVE_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_gabled_apiary_beehive',
            kind: 'station',
            domain: 'apiary',
            socket: 'sock_beehive_front',
            at: Object.freeze([wx(HIVE_CX), wy(46), wz(HIVE_CZ)]),
        }),
        Object.freeze({
            id: 'storage_beehive_comb_frames',
            kind: 'storage',
            socket: 'sock_beehive_lid',
            node: LID_NODE,
            at: Object.freeze([wx(HIVE_CX), wy(54), wz(HIVE_CZ)]),
            accepts: Object.freeze(['honeycomb_frame', 'beeswax_cake', 'raw_honey']),
            slots: 8,
        }),
        Object.freeze({
            id: 'surface_apiary_side_shelf',
            kind: 'surface',
            socket: 'sock_beehive_side_shelf',
            at: Object.freeze([wx(66), wy(21), wz(34)]),
            clearanceM: Object.freeze([0.28, 0.36, 0.40]),
            accepts: Object.freeze(['honey', 'honeycomb', 'wax', 'apothecary_jar', 'mead']),
        }),
        Object.freeze({
            id: 'control_beehive_gable_lid',
            kind: 'control',
            socket: 'sock_beehive_lid',
            node: LID_NODE,
            at: Object.freeze([wx(HIVE_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setPainted(g, x, y, z, surface, baseHex, mat = 'default') {
    if (x < 0 || y < 0 || z < 0 || x >= g.dimX || y >= g.dimY || z >= g.dimZ) return;
    g.set(x, y, z, paint(surface, baseHex)(x, y, z), mat);
}

function fillPaintedBox(g, x0, y0, z0, x1, y1, z1, surface, baseHex, mat = 'default') {
    const painter = paint(surface, baseHex);
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

function buildGardenPadAndWildflowers(g, isLod1) {
    // 1. Grounded rustic stone & meadow earth garden pad (y = 0..2, X = 4..82, Z = 4..64)
    for (let y = 0; y <= 2; y++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            for (let x = ENV_X0; x <= ENV_X1; x++) {
                const isCenterStone = x >= 15 && x <= 76 && z >= 12 && z <= 56;
                if (isCenterStone) {
                    const isJoint = !isLod1 && y === 2 && ((x % 8 === 0) || (z % 8 === 0));
                    const hex = isJoint ? PALETTE.stoneDark : ((Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0 ? PALETTE.stoneMid : PALETTE.stoneLight);
                    setPainted(g, x, y, z, 'ashlar', hex, 'default');
                } else {
                    const hex = y === 2 ? ((x + z) % 3 === 0 ? PALETTE.leafLight : PALETTE.mossGreen) : PALETTE.earthDark;
                    setPainted(g, x, y, z, 'plaster', hex, 'default');
                }
            }
        }
    }

    // 2. Pure solid-voxel meadow wildflower clusters around edges (zero plantSpecs/foliageParts!)
    const tufts = [
        [9, 14, PALETTE.flowerYellow],
        [10, 26, PALETTE.flowerLavender],
        [18, 60, PALETTE.flowerYellow],
        [54, 60, PALETTE.flowerLavender],
        [78, 18, PALETTE.flowerYellow],
        [78, 46, PALETTE.flowerLavender],
    ];
    for (const [tx, tz, bloomHex] of tufts) {
        // Green stem & leaf cluster (y = 3..6)
        fillPaintedBox(g, tx - 1, 3, tz - 1, tx + 1, 4, tz + 1, 'plaster', PALETTE.mossGreen);
        fillPaintedBox(g, tx, 5, tz, tx, 6, tz, 'plaster', PALETTE.leafLight);
        setPainted(g, tx - 1, 5, tz, 'plaster', PALETTE.leafLight, 'default');
        setPainted(g, tx + 1, 5, tz, 'plaster', PALETTE.leafLight, 'default');
        // Bright wildflower blossom head (y = 6..8)
        fillPaintedBox(g, tx - 1, 7, tz - 1, tx + 1, 7, tz + 1, 'plaster', bloomHex);
        setPainted(g, tx, 8, tz, 'plaster', bloomHex, 'default');
    }
}

function buildFourLegStandAndLangstrothHive(g, isLod1) {
    // 1. Four-legged mortised cedar hive stand (X = 20..56, Z = 18..50, y = 3..21)
    for (const [lx, lz] of [[21, 19], [52, 19], [21, 46], [52, 46]]) {
        fillPaintedBox(g, lx, 3, lz, lx + 3, 21, lz + 3, 'timber', PALETTE.cedarDark);
    }
    // Lower horizontal stretcher frame & upper hive bearer rails
    fillPaintedBox(g, 21, 9, 20, 55, 11, 22, 'timber', PALETTE.cedarMid);
    fillPaintedBox(g, 21, 9, 46, 55, 11, 48, 'timber', PALETTE.cedarMid);
    fillPaintedBox(g, 22, 9, 22, 24, 11, 46, 'timber', PALETTE.cedarMid);
    fillPaintedBox(g, 52, 9, 22, 54, 11, 46, 'timber', PALETTE.cedarMid);
    fillPaintedBox(g, 20, 19, 18, 56, 21, 50, 'timber', PALETTE.cedarDark);

    // Integrated right-side oak work shelf for comb frame, copper smoker & honey jar (X = 56..74, Z = 22..46, y = 18..20)
    fillPaintedBox(g, 71, 3, 23, 73, 19, 25, 'timber', PALETTE.cedarDark);
    fillPaintedBox(g, 71, 3, 43, 73, 19, 45, 'timber', PALETTE.cedarDark);
    fillPaintedBox(g, 56, 18, 22, 74, 20, 46, 'timber', PALETTE.cedarMid);

    // 2. Stepped Front Sloped Pine Alighting Landing Board & Recessed Bee Entrance Slot (z = 50..57, y = 20..25)
    fillPaintedBox(g, 24, 21, 50, 52, 23, 53, 'timber', PALETTE.pineMid);
    fillPaintedBox(g, 25, 20, 53, 51, 22, 57, 'timber', PALETTE.pinePale);
    // Side cheek guides on landing board
    fillPaintedBox(g, 24, 22, 50, 25, 24, 56, 'timber', PALETTE.cedarMid);
    fillPaintedBox(g, 51, 22, 50, 52, 24, 56, 'timber', PALETTE.cedarMid);

    // 3. Lower Brood Chamber Box (y = 22..42) in pale-yellow pine with dovetail corners
    fillPaintedBox(g, 20, 22, 18, 56, 42, 50, 'timber', PALETTE.pinePale);
    // Carve dark bee entrance slot right above the landing board (x = 28..48, y = 23..25, z = 47..50)
    g.clearBox(28, 23, 47, 48, 25, 50);
    // Interior dark brood backing behind entrance
    fillPaintedBox(g, 28, 23, 45, 48, 26, 46, 'timber', PALETTE.shingleDark);

    // 4. Upper Honey Super Box (y = 43..63) with sage-painted trim band & hollow top comb-frame bay
    fillPaintedBox(g, 20, 43, 18, 56, 63, 50, 'timber', PALETTE.pinePale);
    // Horizontal divider seam & sage-green apiary trim band
    fillPaintedBox(g, 20, 42, 18, 56, 43, 50, 'timber', PALETTE.pineDark);
    fillPaintedBox(g, 20, 44, 18, 56, 46, 50, 'plaster', PALETTE.sageTrim);
    // Hollow upper comb-frame bay filled with golden wooden honey frames inside (visible when lid opens!)
    g.clearBox(23, 48, 21, 53, 63, 47);
    for (let fx = 25; fx <= 51; fx += 4) {
        fillPaintedBox(g, fx, 48, 22, fx + 1, 61, 46, 'plaster', PALETTE.combGold);
        fillPaintedBox(g, fx, 61, 21, fx + 1, 62, 47, 'timber', PALETTE.pineMid);
    }

    // Dovetail corner accents, recessed handhold cleats & brass toggle latches on all 4 sides
    if (!isLod1) {
        for (let y = 24; y <= 61; y += 4) {
            for (const [cx, cz] of [[20, 18], [56, 18], [20, 50], [56, 50]]) {
                fillPaintedBox(g, cx, y, cz, cx, y + 1, cz, 'timber', PALETTE.pineDark);
            }
        }
    }
    // Recessed handhold bars on front/back/left/right
    fillPaintedBox(g, 32, 34, 51, 44, 36, 51, 'timber', PALETTE.pineDark);
    fillPaintedBox(g, 32, 54, 51, 44, 56, 51, 'timber', PALETTE.pineDark);
    fillPaintedBox(g, 32, 34, 17, 44, 36, 17, 'timber', PALETTE.pineDark);
    fillPaintedBox(g, 32, 54, 17, 44, 56, 17, 'timber', PALETTE.pineDark);
    // Brass toggle clasps locking brood chamber & honey super together
    for (const [lx, lz] of [[19, 34], [57, 34], [38, 51]]) {
        fillPaintedBox(g, lx, 40, lz - 1, lx, 45, lz + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    }
    // Rear forged-iron hinge knuckles at z = 17, y = 62..63
    for (const hx of [26, 50]) {
        fillPaintedBox(g, hx - 1, 61, 17, hx + 1, 63, 17, 'metal', PALETTE.ironDark, 'forged_metal');
    }
}

function buildSideCombSmokerAndHoneyJar(g) {
    // 1. Pulled-Out Golden Honeycomb Frame leaning upright beside right hive wall (x = 57..59, z = 25..43, y = 21..44)
    fillPaintedBox(g, 57, 21, 25, 59, 44, 43, 'timber', PALETTE.pineMid);
    // Filled with rich golden-amber hexagonal beeswax honeycomb cells on both faces
    for (let y = 23; y <= 41; y++) {
        for (let z = 27; z <= 41; z++) {
            const hex = ((y + z) % 2 === 0) ? PALETTE.combGold : PALETTE.combAmber;
            setPainted(g, 57, y, z, 'plaster', hex, 'default');
            setPainted(g, 58, y, z, 'plaster', hex, 'default');
            setPainted(g, 59, y, z, 'plaster', hex, 'default');
        }
    }
    // Protruding top-bar ears on the honeycomb frame
    fillPaintedBox(g, 57, 43, 23, 59, 44, 45, 'timber', PALETTE.pinePale);

    // 2. Hand-Bellows Hammered-Copper Bee Smoker on back-right shelf (sx = 66, sz = 28, y = 21..37)
    const sx = 66;
    const sz = 28;
    for (let y = 21; y <= 32; y++) {
        for (let dz = -3; dz <= 3; dz++) {
            for (let dx = -3; dx <= 3; dx++) {
                if (Math.hypot(dx, dz) <= 3.2) {
                    const hex = (y === 21 || y === 31) ? PALETTE.copperDark : PALETTE.copperMid;
                    setPainted(g, sx + dx, y, sz + dz, 'metal', hex, 'forged_metal');
                }
            }
        }
    }
    // Conical copper smoker nozzle spout (y = 33..37)
    for (let y = 33; y <= 37; y++) {
        const r = Math.max(1.1, 3.0 - (y - 32) * 0.45);
        for (let dz = -3; dz <= 3; dz++) {
            for (let dx = -3; dx <= 3; dx++) {
                if (Math.hypot(dx, dz) <= r) {
                    setPainted(g, sx + dx, y, sz + dz, 'metal', PALETTE.copperBright, 'forged_metal');
                }
            }
        }
    }
    // Hinged leather & pine accordion hand-bellows attached to right side of smoker
    fillPaintedBox(g, sx + 3, 22, sz - 2, sx + 6, 30, sz + 2, 'timber', PALETTE.leatherDark);
    fillPaintedBox(g, sx + 6, 22, sz - 2, sx + 7, 30, sz + 2, 'timber', PALETTE.pineMid);

    // 3. Glazed Amber-Honey Terracotta Jar on front-right shelf (jx = 66, jz = 40, y = 21..34)
    const jx = 66;
    const jz = 40;
    for (let y = 21; y <= 31; y++) {
        const bulge = Math.sin(((y - 21) / 10) * Math.PI) * 1.3;
        const r = y >= 30 ? 2.8 : 3.2 + bulge;
        for (let dz = -5; dz <= 5; dz++) {
            for (let dx = -5; dx <= 5; dx++) {
                const d = Math.hypot(dx, dz);
                if (d <= r) {
                    // Golden amber honey drip glaze along front shoulder of jar
                    const isHoneyDrip = y >= 27 && dz >= 2 && Math.abs(dx) <= 1;
                    const hex = isHoneyDrip ? PALETTE.honeyGlaze : (y % 3 === 0 ? PALETTE.clayMid : PALETTE.clayLight);
                    setPainted(g, jx + dx, y, jz + dz, 'plaster', hex, 'default');
                }
            }
        }
    }
    // Twine-tied cream linen cloth cap atop honey jar (pure solid voxels, y = 31..33)
    for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
            if (Math.hypot(dx, dz) <= 3.1) {
                setPainted(g, jx + dx, 32, jz + dz, 'plaster', PALETTE.linenCream, 'default');
                if (Math.hypot(dx, dz) <= 2.3) {
                    setPainted(g, jx + dx, 33, jz + dz, 'plaster', PALETTE.linenCream, 'default');
                }
            }
        }
    }
    // Red-brown twine tie ring around jar neck
    for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dz);
            if (d >= 2.3 && d <= 3.3) {
                setPainted(g, jx + dx, 31, jz + dz, 'timber', PALETTE.copperDark, 'default');
            }
        }
    }
}

function buildLanternPostAndWarmWaxLantern(g) {
    // Rustic wooden lantern post standing at left-front corner (px = 11, pz = 46, y = 3..72)
    const px = 11;
    const pz = 46;
    fillPaintedBox(g, px - 1, 3, pz - 1, px + 1, 71, pz + 1, 'timber', PALETTE.cedarDark);
    fillPaintedBox(g, px - 2, 3, pz - 2, px + 2, 6, pz + 2, 'metal', PALETTE.ironDark, 'forged_metal');
    // Forged-iron shepherd's lantern bracket projecting forward to (11, 70, 53)
    fillPaintedBox(g, px, 70, pz, px, 71, pz + 7, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, px, 65, pz + 7, px, 70, pz + 7, 'metal', PALETTE.ironDark, 'forged_metal');
    // Diagonal iron brace under bracket
    for (let s = 0; s <= 4; s++) {
        setPainted(g, px, 65 + s, pz + 1 + s, 'metal', PALETTE.ironDark, 'forged_metal');
    }

    // Hanging cottage beeswax lantern at (lx = 11, lz = 53, y = 52..65)
    const lx = px;
    const lz = pz + 7;
    // Copper stepped hood (y = 62..64)
    fillPaintedBox(g, lx - 3, 62, lz - 3, lx + 3, 62, lz + 3, 'metal', PALETTE.copperMid, 'forged_metal');
    fillPaintedBox(g, lx - 2, 63, lz - 2, lx + 2, 63, lz + 2, 'metal', PALETTE.copperDark, 'forged_metal');
    fillPaintedBox(g, lx - 1, 64, lz - 1, lx + 1, 64, lz + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    // Bright warm-amber emissive beeswax lantern core (3x7x3 >= 2x2x2, open all 4 sides for 360-deg night glow!)
    fillPaintedBox(g, lx - 1, 55, lz - 1, lx + 1, 61, lz + 1, 'tile', PALETTE.amberGlow, 'emissive_glow');
    fillPaintedBox(g, lx, 56, lz, lx, 60, lz, 'tile', PALETTE.lanternCore, 'emissive_glow');
    // Bottom brass saucer tray & 4 thin corner iron ribs (y = 53..61)
    fillPaintedBox(g, lx - 3, 53, lz - 3, lx + 3, 54, lz + 3, 'metal', PALETTE.brassGold, 'forged_metal');
    for (const [rx, rz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        fillPaintedBox(g, lx + rx, 55, lz + rz, lx + rx, 61, lz + rz, 'metal', PALETTE.ironDark, 'forged_metal');
    }

    // Companion +X side wall-mounted warm beeswax lantern (x = 56..66, y = 47..60, z = 31..37)
    // Mounted solidly to right honey-super wall above the side shelf so +90 deg Side/Night view is unobstructed
    const rz0 = 34;
    // Forged-iron wall mounting plate & projecting bracket arm
    fillPaintedBox(g, 56, 54, rz0 - 1, 57, 60, rz0 + 1, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, 57, 58, rz0, 64, 59, rz0, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, 63, 56, rz0, 63, 58, rz0, 'metal', PALETTE.ironDark, 'forged_metal');
    for (let sIdx = 0; sIdx <= 3; sIdx++) {
        setPainted(g, 58 + sIdx, 54 + sIdx, rz0, 'metal', PALETTE.ironDark, 'forged_metal');
    }
    // Compact hanging copper-and-brass beeswax lantern centered at (rx0 = 63, rz0 = 34, y = 47..56)
    const rx0 = 63;
    fillPaintedBox(g, rx0 - 2, 54, rz0 - 2, rx0 + 2, 54, rz0 + 2, 'metal', PALETTE.copperMid, 'forged_metal');
    fillPaintedBox(g, rx0 - 1, 55, rz0 - 1, rx0 + 1, 55, rz0 + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    // Warm-amber emissive beeswax core (3x5x3 >= 2x2x2, unobstructed from +X, +Z, and -Z)
    fillPaintedBox(g, rx0 - 1, 49, rz0 - 1, rx0 + 1, 53, rz0 + 1, 'tile', PALETTE.amberGlow, 'emissive_glow');
    fillPaintedBox(g, rx0, 50, rz0, rx0, 52, rz0, 'tile', PALETTE.lanternCore, 'emissive_glow');
    // Bottom brass saucer & 4 thin corner iron guard ribs
    fillPaintedBox(g, rx0 - 2, 47, rz0 - 2, rx0 + 2, 48, rz0 + 2, 'metal', PALETTE.brassGold, 'forged_metal');
    for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        fillPaintedBox(g, rx0 + ox, 49, rz0 + oz, rx0 + ox, 53, rz0 + oz, 'metal', PALETTE.ironDark, 'forged_metal');
    }
}

function buildGabledRoofLidGrid() {
    // Deep-brown shingled double-pitched gable roof lid: 45x23x41
    // Overhangs hive box (37x33) symmetrically by 4 voxels on all 4 sides!
    const sg = new VoxelCraftGrid(45, 23, 41, { voxelSizeMeters: VS });
    const midX = 22;

    // Lower pine skirt collar hugging top of honey super (y = 0..2)
    fillPaintedBox(sg, 3, 0, 3, 41, 2, 37, 'timber', PALETTE.pineDark);
    sg.clearBox(6, 0, 6, 38, 1, 34);

    // Pitched double-slope wood-shingle gable roof (slope along X, ridge running along Z)
    for (let y = 2; y <= 21; y++) {
        const slopeStep = y - 2;
        const halfSpan = Math.max(1, 22 - slopeStep);
        for (let z = 0; z < 41; z++) {
            const isGableFace = z === 3 || z === 37;
            const isOverhangZ = z < 3 || z > 37;
            for (let dx = -halfSpan; dx <= halfSpan; dx++) {
                const vx = midX + dx;
                const isRoofSkin = Math.abs(dx) >= halfSpan - 2 || y >= 19;
                if (isRoofSkin) {
                    // Copper ridge crest at peak (y >= 20), copper eaves flashing at y = 2..3, overlapping wood shingles elsewhere
                    if (y >= 20) {
                        setPainted(sg, vx, y, z, 'metal', PALETTE.copperMid, 'forged_metal');
                    } else if (y === 2 && Math.abs(dx) >= halfSpan - 1) {
                        setPainted(sg, vx, y, z, 'metal', PALETTE.copperDark, 'forged_metal');
                    } else {
                        const shingle = ((Math.floor(z / 3) + y) % 2 === 0) ? PALETTE.shingleDark : PALETTE.shingleMid;
                        setPainted(sg, vx, y, z, 'timber', shingle, 'default');
                    }
                } else if (isGableFace) {
                    // Cream-pine gable triangle wall with small copper ventilation louver at center
                    const isVent = y >= 9 && y <= 13 && Math.abs(dx) <= 2;
                    setPainted(
                        sg,
                        vx,
                        y,
                        z,
                        isVent ? 'metal' : 'timber',
                        isVent ? PALETTE.copperDark : PALETTE.pinePale,
                        isVent ? 'forged_metal' : 'default',
                    );
                } else if (!isOverhangZ && y === 2) {
                    setPainted(sg, vx, y, z, 'timber', PALETTE.pineMid, 'default');
                }
            }
        }
    }

    // Copper ridge finial knobs at front & rear gable peaks
    fillPaintedBox(sg, midX - 1, 21, 0, midX + 1, 22, 1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(sg, midX - 1, 21, 39, midX + 1, 22, 40, 'metal', PALETTE.brassGold, 'forged_metal');

    return sg;
}

function attachHingedLidChild(parentHandle, nodeName, subGrid, worldPivot, shiftZ, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.70,
        metalness: 0.22,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 2; i < pos.length; i += 3) {
                pos[i] += shiftZ;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.z = +(buf.bounds.min.z + shiftZ).toFixed(5);
            buf.bounds.max.z = +(buf.bounds.max.z + shiftZ).toFixed(5);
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
// MAIN BUILD ENTRYPOINT
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id.length > 0 ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;
    const isLod1 = lodLevel >= 1;

    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    buildGardenPadAndWildflowers(g, isLod1);
    buildFourLegStandAndLangstrothHive(g, isLod1);
    buildSideCombSmokerAndHoneyJar(g);
    buildLanternPostAndWarmWaxLantern(g);

    const lidGrid = buildGabledRoofLidGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lidGrid, LID_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.24,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Rear-hinged gabled wood-shingle roof lid aligned flush atop honey super (ZERO double offset)
    attachHingedLidChild(
        handle,
        LID_NODE,
        lidGrid,
        [wx(HIVE_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)],
        +(16.5 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
