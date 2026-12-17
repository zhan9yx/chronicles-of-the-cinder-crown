/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_pawnbroker_high_desk.js
 * Phase 5 (Wave P5B20) Interior Shop Furnishing Upgrade:
 * `c8_shop_furn_pawnbroker_high_desk` (当铺高柜台 / Pawnbroker Elevated Appraisal High Desk).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_pawnbroker_high_desk';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_pawnbroker_high_desk',
    name: '当铺高柜台',
    nameEn: 'Pawnbroker Elevated Appraisal High Desk',
    lore: '高耸威严的黑胡桃木镶红绒与铜铆钉当铺高柜台，前立黑铁防盗护栏并顶挂三枚金球当铺标志牌，台面置放大镜架、可摆动珠宝鉴定天平、敞开天鹅绒珠宝匣、典当簿与双侧翠绿灯罩黄铜台灯。',
    category: 'furnishing',
    functionalSlotType: 'counter',
    actionId: 'appraise_pawn_pledge_at_high_desk',
    tags: Object.freeze(['premises', 'shop', 'pawnbroker', 'high_desk', 'appraisal']),
});

const VS = 0.017;
const GRID_W = 113;
const GRID_H = 122;
const GRID_D = 57;

// Exact occupied footprint envelope: X = 4..108 (1.785m), Z = 4..52 (0.833m)
const ENV_X0 = 4;
const ENV_X1 = 108;
const ENV_Z0 = 4;
const ENV_Z1 = 52;
const CX = 56;
const CZ = 28;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.5 -> wx(56) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 28.5 -> wz(28) === 0

const GRATE_Z = 43;
const SCALE_X = 46;
const SCALE_Z = 25;
const SCALE_PIVOT_Y = 82;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SCALE_NODE = 'jewel_scale_balance_beam';

const PALETTE = Object.freeze({
    slateDark: 0x343840,
    slateMid: 0x4b515c,
    slateLight: 0x676f7d,
    walnutDeep: 0x2e1c13,
    walnutMid: 0x4a2f20,
    walnutLight: 0x6b4530,
    velvetCrimson: 0x871d29,
    velvetDeep: 0x5c111a,
    ironDark: 0x202329,
    ironMid: 0x383e47,
    brassDeep: 0x8f6b24,
    brassGold: 0xdba944,
    brassBright: 0xf7d26a,
    goldBall: 0xffc633,
    shadeEmerald: 0x1b8548,
    shadeBright: 0x2eb868,
    lensCyan: 0x9ed4de,
    parchmentCream: 0xede2c7,
    inkDark: 0x26211e,
    quillWhite: 0xf5f2eb,
    rubyGem: 0xd92638,
    sapphireGem: 0x2b6fd9,
    emeraldGem: 0x26b55b,
    amberGlow: 0xffd26e,
    bulbCore: 0xffeb9c,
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
    shortName: 'pawnbroker_high_desk',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.90, y: 0, z: -0.42 }),
        max: Object.freeze({ x: 0.90, y: 2.02, z: 0.42 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'counter',
    interactionType: 'appraise_pawn_pledge_at_high_desk',
    wallAffinity: false,
    surfaceTopY: wy(65),
    lightRadiusM: 5.0,
    storageProfile: Object.freeze({
        slots: 12,
        acceptsTags: Object.freeze(['jewelry', 'pawn_ticket', 'antique', 'coin_pouch']),
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: 0, z: wz(26), hx: 0.36, hz: 0.16 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_pawn_customer', '前侧典当递物窗客位', [0, 0, wz(64)], [0, wy(65), wz(46)], [0, 0, wz(70)]),
        makeSocket('sock_pawn_appraiser', '后侧朝奉掌柜鉴宝位', [0, 0, wz(-8)], [0, wy(65), wz(16)], [0, 0, wz(-14)]),
        makeSocket('sock_pawn_jewel_scale', '台面珠宝鉴定天平摆臂', [wx(SCALE_X), 0, wz(-8)], [wx(SCALE_X), wy(SCALE_PIVOT_Y), wz(SCALE_Z)], [wx(SCALE_X), 0, wz(-14)], SCALE_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SCALE_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        speed: 1.4,
        amplitude: 0.14,
        pivot: Object.freeze([wx(SCALE_X), wy(SCALE_PIVOT_Y), wz(SCALE_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_pawnbroker_appraisal',
            kind: 'station',
            domain: 'commerce',
            socket: 'sock_pawn_customer',
            at: Object.freeze([0, wy(68), wz(GRATE_Z)]),
        }),
        Object.freeze({
            id: 'storage_pledge_safe_and_drawers',
            kind: 'storage',
            socket: 'sock_pawn_appraiser',
            at: Object.freeze([wx(24), wy(24), wz(20)]),
            accepts: Object.freeze(['jewelry', 'pocket_watch', 'pawn_ticket', 'antique']),
            slots: 12,
        }),
        Object.freeze({
            id: 'surface_velvet_appraisal_mat',
            kind: 'surface',
            socket: 'sock_pawn_appraiser',
            at: Object.freeze([0, wy(65), wz(26)]),
            clearanceM: Object.freeze([0.72, 0.30, 0.32]),
            accepts: Object.freeze(['jewelry', 'pocket_watch', 'coin_pouch', 'pawn_ticket']),
        }),
        Object.freeze({
            id: 'control_jewel_scale_beam',
            kind: 'control',
            socket: 'sock_pawn_jewel_scale',
            node: SCALE_NODE,
            at: Object.freeze([wx(SCALE_X), wy(SCALE_PIVOT_Y), wz(SCALE_Z)]),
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

function fillSphere(g, cx, cy, cz, radius, surface, hexA, hexB, mat = 'forged_metal') {
    const r = Math.ceil(radius);
    for (let dy = -r; dy <= r; dy++) {
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                if (Math.hypot(dx, dy, dz) <= radius) {
                    const hex = dy >= 1 ? hexB : hexA;
                    setPainted(g, cx + dx, cy + dy, cz + dz, surface, hex, mat);
                }
            }
        }
    }
}

function buildWalnutVelvetHighCounter(g) {
    // 1. Grounded stepped dark-slate plinth base (y = 0..5, X = 4..108, Z = 4..52)
    for (let y = 0; y <= 5; y++) {
        const inset = y >= 4 ? 2 : 0;
        for (let z = ENV_Z0 + inset; z <= ENV_Z1 - inset; z++) {
            for (let x = ENV_X0 + inset; x <= ENV_X1 - inset; x++) {
                const hex = y === 5 ? PALETTE.slateLight : ((Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0 ? PALETTE.slateMid : PALETTE.slateDark);
                setPainted(g, x, y, z, 'ashlar', hex, 'default');
            }
        }
    }
    // Forged-iron & brass corner ferrules on plinth
    for (const [bx, bz] of [[ENV_X0, ENV_Z0], [ENV_X1 - 2, ENV_Z0], [ENV_X0, ENV_Z1 - 2], [ENV_X1 - 2, ENV_Z1 - 2]]) {
        fillPaintedBox(g, bx, 0, bz, bx + 2, 4, bz + 2, 'metal', PALETTE.ironDark, 'forged_metal');
    }

    // 2. Towering Dark-Walnut High Pawnbroker Counter Body (X = 8..104, Z = 10..46, y = 6..61)
    fillPaintedBox(g, 8, 6, 10, 104, 61, 46, 'timber', PALETTE.walnutMid);
    // Rear appraiser leg-well & safe bay (X = 36..76, Z = 10..34, y = 6..56)
    g.clearBox(36, 6, 10, 76, 56, 34);
    // Brass-clad rear appraiser footrest crossbar across leg-well (y = 14..16)
    fillPaintedBox(g, 36, 14, 22, 76, 16, 24, 'metal', PALETTE.brassGold, 'forged_metal');

    // Front (+Z) 3 tall recessed Crimson-Velvet panels framed in dark walnut & brass rivets!
    for (const [px0, px1] of [[12, 36], [42, 70], [76, 100]]) {
        // Deep crimson velvet recessed panel
        fillPaintedBox(g, px0, 13, 45, px1, 54, 46, 'plaster', PALETTE.velvetCrimson);
        fillPaintedBox(g, px0 + 2, 16, 46, px1 - 2, 51, 46, 'plaster', PALETTE.velvetDeep);
        // Dark walnut frame molding around velvet panel
        fillPaintedBox(g, px0 - 1, 12, 46, px1 + 1, 13, 47, 'timber', PALETTE.walnutDeep);
        fillPaintedBox(g, px0 - 1, 54, 46, px1 + 1, 55, 47, 'timber', PALETTE.walnutDeep);
        fillPaintedBox(g, px0 - 1, 12, 46, px0, 55, 47, 'timber', PALETTE.walnutDeep);
        fillPaintedBox(g, px1, 12, 46, px1 + 1, 55, 47, 'timber', PALETTE.walnutDeep);
        // Bright brass dome rivets spaced evenly along top, bottom & sides of frame
        for (let rx = px0 + 1; rx <= px1 - 1; rx += 4) {
            setPainted(g, rx, 12, 47, 'metal', PALETTE.brassBright, 'forged_metal');
            setPainted(g, rx, 55, 47, 'metal', PALETTE.brassBright, 'forged_metal');
        }
        for (let ry = 17; ry <= 51; ry += 6) {
            setPainted(g, px0 - 1, ry, 47, 'metal', PALETTE.brassGold, 'forged_metal');
            setPainted(g, px1 + 1, ry, 47, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // Central carved brass three-ball pawnbroker relief emblem on middle crimson velvet panel
    fillSphere(g, CX, 38, 46, 2.4, 'metal', PALETTE.brassGold, PALETTE.brassBright, 'forged_metal');
    fillSphere(g, CX - 4, 31, 46, 2.4, 'metal', PALETTE.brassGold, PALETTE.brassBright, 'forged_metal');
    fillSphere(g, CX + 4, 31, 46, 2.4, 'metal', PALETTE.brassGold, PALETTE.brassBright, 'forged_metal');

    // Rear (-Z) Left: Locked forged-iron pledge safe (X = 10..34, Z = 10..32, y = 6..38)
    fillPaintedBox(g, 10, 6, 10, 34, 38, 32, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, 13, 9, 9, 31, 35, 10, 'metal', PALETTE.ironMid, 'forged_metal');
    // Brass combination dial & handle on pledge safe door
    fillPaintedBox(g, 20, 20, 8, 24, 24, 9, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, 26, 20, 8, 28, 26, 9, 'metal', PALETTE.brassBright, 'forged_metal');

    // Rear (-Z) Right: Pawn-ticket drawer bank (X = 78..102, y = 12..56)
    for (const dy of [12, 23, 34, 45]) {
        fillPaintedBox(g, 78, dy, 9, 102, dy + 8, 10, 'timber', PALETTE.walnutLight);
        fillPaintedBox(g, 87, dy + 3, 8, 93, dy + 5, 9, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 3. Thick Overhanging Dark-Walnut High Desk Tabletop (X = 6..106, Z = 8..48, y = 61..64)
    fillPaintedBox(g, 6, 61, 8, 106, 64, 48, 'timber', PALETTE.walnutDeep);
    fillPaintedBox(g, 7, 64, 9, 105, 64, 47, 'timber', PALETTE.walnutLight);
    // Brass edge gallery trim strip around tabletop rim
    fillPaintedBox(g, 6, 63, 48, 106, 64, 48, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, 6, 63, 8, 106, 64, 8, 'metal', PALETTE.brassDeep, 'forged_metal');
    // Central inlaid crimson-velvet appraisal mat (X = 34..78, Z = 15..39, y = 64)
    fillPaintedBox(g, 34, 64, 15, 78, 64, 39, 'plaster', PALETTE.velvetCrimson);
    fillPaintedBox(g, 35, 64, 16, 77, 64, 38, 'plaster', PALETTE.velvetDeep);
}

function buildIronBalustradeAndThreeGoldBallsArch(g) {
    // 1. Four tall wrought-iron security posts along front edge Z = GRATE_Z (y = 65..99)
    for (const px of [10, 41, 71, 102]) {
        fillPaintedBox(g, px - 1, 65, GRATE_Z - 1, px + 1, 98, GRATE_Z + 1, 'metal', PALETTE.ironDark, 'forged_metal');
        for (const cy of [66, 82, 96]) {
            fillPaintedBox(g, px - 2, cy, GRATE_Z - 2, px + 2, cy + 1, GRATE_Z + 2, 'metal', PALETTE.brassGold, 'forged_metal');
        }
        // Brass spearhead finial atop outer posts
        if (px === 10 || px === 102) {
            fillPaintedBox(g, px - 1, 99, GRATE_Z - 1, px + 1, 101, GRATE_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
            fillPaintedBox(g, px, 102, GRATE_Z, px, 104, GRATE_Z, 'metal', PALETTE.brassBright, 'forged_metal');
        }
    }

    // 2. Left & Right vertical black-iron security balustrades (X = 11..40 & 72..101, y = 65..96)
    for (const [bx0, bx1] of [[14, 38], [74, 98]]) {
        fillPaintedBox(g, bx0 - 4, 67, GRATE_Z, bx1 + 4, 68, GRATE_Z, 'metal', PALETTE.ironMid, 'forged_metal');
        fillPaintedBox(g, bx0 - 4, 94, GRATE_Z - 1, bx1 + 4, 96, GRATE_Z + 1, 'metal', PALETTE.ironDark, 'forged_metal');
        fillPaintedBox(g, bx0 - 4, 95, GRATE_Z - 1, bx1 + 4, 95, GRATE_Z + 1, 'metal', PALETTE.brassDeep, 'forged_metal');
        for (let x = bx0; x <= bx1; x += 4) {
            fillPaintedBox(g, x, 65, GRATE_Z, x, 95, GRATE_Z, 'metal', PALETTE.ironDark, 'forged_metal');
            setPainted(g, x, 81, GRATE_Z, 'metal', PALETTE.brassGold, 'forged_metal');
            fillPaintedBox(g, x, 97, GRATE_Z, x, 99, GRATE_Z, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // 3. Overhead Curved Wrought-Iron Pawnbroker Sign Arch spanning central wicket (X = 41..71, y = 98..118)
    for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const ang = Math.PI - t * Math.PI;
        const ax = Math.round(CX + Math.cos(ang) * 15);
        const ay = Math.round(98 + Math.sin(ang) * 19);
        fillPaintedBox(g, ax - 1, ay - 1, GRATE_Z - 1, ax + 1, ay + 1, GRATE_Z + 1, 'metal', PALETTE.ironDark, 'forged_metal');
        if (i % 4 === 0) {
            setPainted(g, ax, ay + 1, GRATE_Z, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }
    // Arch peak brass spire finial
    fillPaintedBox(g, CX - 1, 118, GRATE_Z - 1, CX + 1, 119, GRATE_Z + 1, 'metal', PALETTE.brassBright, 'forged_metal');

    // 4. Iconic Hanging Three Golden Pawnbroker Balls suspended inside arch (100% 6-connected!)
    // Vertical iron hanger rod from arch peak (y = 117) down to upper ball (y = 109) & inverted-Y fork to lower two balls
    fillPaintedBox(g, CX, 104, GRATE_Z, CX, 117, GRATE_Z, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, CX - 6, 104, GRATE_Z, CX + 6, 105, GRATE_Z, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, CX - 6, 100, GRATE_Z, CX - 6, 104, GRATE_Z, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, CX + 6, 100, GRATE_Z, CX + 6, 104, GRATE_Z, 'metal', PALETTE.ironDark, 'forged_metal');

    // Three gleaming golden pawnbroker spheres (top center + two lower symmetrical)
    fillSphere(g, CX, 110, GRATE_Z, 3.3, 'metal', PALETTE.goldBall, PALETTE.brassBright, 'forged_metal');
    fillSphere(g, CX - 6, 100, GRATE_Z, 3.3, 'metal', PALETTE.goldBall, PALETTE.brassBright, 'forged_metal');
    fillSphere(g, CX + 6, 100, GRATE_Z, 3.3, 'metal', PALETTE.goldBall, PALETTE.brassBright, 'forged_metal');
}

function buildAppraisalToolsJewelryAndGreenLamps(g, isLod1) {
    // 1. Precision Brass Jewelry Scale Pedestal (root part, beam is kinetic child at y = 82!)
    fillPaintedBox(g, SCALE_X - 3, 65, SCALE_Z - 3, SCALE_X + 3, 66, SCALE_Z + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, SCALE_X - 2, 67, SCALE_Z - 2, SCALE_X + 2, 68, SCALE_Z + 2, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, SCALE_X - 1, 69, SCALE_Z - 1, SCALE_X + 1, SCALE_PIVOT_Y, SCALE_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');

    // 2. Brass Stand Magnifying Glass beside the scale (mx = 58, mz = 31, y = 65..78)
    const mx = 58;
    const mz = 31;
    fillPaintedBox(g, mx - 2, 65, mz - 2, mx + 2, 66, mz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, mx, 67, mz, mx, 72, mz, 'metal', PALETTE.brassGold, 'forged_metal');
    // Circular brass-rimmed magnifying glass lens ring + cyan crystal lens (y = 72..78)
    for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d >= 2.2 && d <= 3.4) {
                setPainted(g, mx + dx, 75 + dy, mz, 'metal', PALETTE.brassBright, 'forged_metal');
            } else if (d < 2.2) {
                setPainted(g, mx + dx, 75 + dy, mz, 'tile', PALETTE.lensCyan, 'default');
            }
        }
    }

    // 3. Open Velvet-Lined Jewelry Box with Gems & Pocket Watch (X = 65..76, Z = 18..29, y = 65..74)
    fillPaintedBox(g, 65, 65, 18, 76, 69, 29, 'timber', PALETTE.walnutDeep);
    // Open upright hinged lid at back of jewelry box
    fillPaintedBox(g, 65, 69, 18, 76, 76, 19, 'timber', PALETTE.walnutMid);
    fillPaintedBox(g, 66, 70, 19, 75, 75, 19, 'plaster', PALETTE.velvetCrimson);
    // Crimson velvet jewelry tray inside box sparkling with ruby, emerald & sapphire gems
    fillPaintedBox(g, 66, 69, 20, 75, 69, 28, 'plaster', PALETTE.velvetCrimson);
    fillPaintedBox(g, 67, 70, 22, 69, 71, 24, 'tile', PALETTE.rubyGem, 'default');
    fillPaintedBox(g, 71, 70, 21, 73, 71, 23, 'tile', PALETTE.emeraldGem, 'default');
    fillPaintedBox(g, 70, 70, 25, 72, 71, 27, 'tile', PALETTE.sapphireGem, 'default');
    // Brass gold pocket watch & stacked gold coins beside the jewelry box
    fillPaintedBox(g, 67, 65, 31, 71, 67, 35, 'metal', PALETTE.goldBall, 'forged_metal');
    fillPaintedBox(g, 68, 67, 32, 70, 67, 34, 'plaster', PALETTE.parchmentCream);
    fillPaintedBox(g, 73, 65, 31, 75, 68, 33, 'metal', PALETTE.brassBright, 'forged_metal');

    // 4. Thick Pawn Ledger, Brass Inkwell & Tall White Goose Quill on left desk (X = 24..37, Z = 15..29, y = 65..76)
    fillPaintedBox(g, 24, 65, 15, 36, 66, 28, 'timber', PALETTE.walnutDeep);
    fillPaintedBox(g, 25, 67, 16, 29, 68, 27, 'plaster', PALETTE.parchmentCream);
    fillPaintedBox(g, 31, 67, 16, 35, 68, 27, 'plaster', PALETTE.parchmentCream);
    if (!isLod1) {
        for (let z = 18; z <= 25; z += 2) {
            fillPaintedBox(g, 26, 68, z, 28, 68, z, 'plaster', PALETTE.inkDark);
            fillPaintedBox(g, 32, 68, z, 34, 68, z, 'plaster', PALETTE.inkDark);
        }
    }
    // Brass inkwell & angled white goose-quill pen
    fillPaintedBox(g, 28, 65, 30, 31, 68, 33, 'metal', PALETTE.brassGold, 'forged_metal');
    for (let s = 0; s <= 7; s++) {
        setPainted(g, 30 + Math.floor(s * 0.5), 68 + s, 31, 'plaster', PALETTE.quillWhite, 'default');
        if (s >= 3) {
            setPainted(g, 31 + Math.floor(s * 0.5), 68 + s, 31, 'plaster', PALETTE.quillWhite, 'default');
        }
    }

    // 5. Twin Symmetrical Emerald-Green-Shaded Brass Appraisal Lamps (flanking left & right ends!)
    const buildAppraisalLamp = (lx, lz) => {
        fillPaintedBox(g, lx - 3, 65, lz - 3, lx + 3, 66, lz + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillPaintedBox(g, lx - 2, 67, lz - 2, lx + 2, 68, lz + 2, 'metal', PALETTE.brassGold, 'forged_metal');
        fillPaintedBox(g, lx - 1, 69, lz - 1, lx + 1, 79, lz + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        // Curved emerald-green glass shade (y = 78..82)
        fillPaintedBox(g, lx - 5, 78, lz - 4, lx + 5, 80, lz + 4, 'tile', PALETTE.shadeEmerald, 'default');
        fillPaintedBox(g, lx - 4, 81, lz - 3, lx + 4, 82, lz + 3, 'tile', PALETTE.shadeBright, 'default');
        // Hollow under-shade cavity filled with bright warm-gold emissive bulb (4x4x4 >= 2x2x2, visible front & back!)
        g.clearBox(lx - 3, 76, lz - 2, lx + 3, 79, lz + 2);
        fillPaintedBox(g, lx - 2, 75, lz - 2, lx + 2, 78, lz + 2, 'tile', PALETTE.amberGlow, 'emissive_glow');
        fillPaintedBox(g, lx - 1, 76, lz - 1, lx + 1, 77, lz + 1, 'tile', PALETTE.bulbCore, 'emissive_glow');
        // Brass shade end-caps
        fillPaintedBox(g, lx - 6, 79, lz - 1, lx - 5, 80, lz + 1, 'metal', PALETTE.brassBright, 'forged_metal');
        fillPaintedBox(g, lx + 5, 79, lz - 1, lx + 6, 80, lz + 1, 'metal', PALETTE.brassBright, 'forged_metal');
    };

    buildAppraisalLamp(15, 28);
    buildAppraisalLamp(94, 28);
}

function buildJewelScaleBeamGrid() {
    // Precision brass jewelry scale balance beam + twin hanging pans: 21x14x7
    // Fulcrum sits at (10, 11, 3) -> shiftY = -11.5 * VS aligns beam directly atop brass pillar at wy(SCALE_PIVOT_Y)
    const sg = new VoxelCraftGrid(21, 14, 7, { voxelSizeMeters: VS });
    const cx = 10;
    const cz = 3;

    // Horizontal brass balance beam (x = 1..19, y = 11..12, z = 3)
    fillPaintedBox(sg, 1, 11, cz, 19, 12, cz, 'metal', PALETTE.brassBright, 'forged_metal');
    // Central fulcrum pointer needle rising to y = 13
    fillPaintedBox(sg, cx, 11, cz, cx, 13, cz, 'metal', PALETTE.brassGold, 'forged_metal');

    // Left & right hanging brass pan rods & shallow weighing pans (y = 0..11)
    for (const px of [2, 18]) {
        fillPaintedBox(sg, px, 2, cz, px, 11, cz, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillPaintedBox(sg, px - 2, 0, cz - 2, px + 2, 1, cz + 2, 'metal', PALETTE.brassGold, 'forged_metal');
    }
    // Gleaming ruby gem on left pan & brass calibration weight on right pan
    fillPaintedBox(sg, 1, 2, cz - 1, 3, 3, cz + 1, 'tile', PALETTE.rubyGem, 'default');
    fillPaintedBox(sg, 17, 2, cz - 1, 19, 4, cz + 1, 'metal', PALETTE.brassBright, 'forged_metal');

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.36,
        metalness: 0.80,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 1; i < pos.length; i += 3) {
                pos[i] += shiftY;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + shiftY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + shiftY).toFixed(5);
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

    buildWalnutVelvetHighCounter(g);
    buildIronBalustradeAndThreeGoldBallsArch(g);
    buildAppraisalToolsJewelryAndGreenLamps(g, isLod1);

    const scaleBeamGrid = buildJewelScaleBeamGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(scaleBeamGrid, SCALE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.50,
        metalness: 0.54,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Oscillating brass jewelry scale beam balanced directly atop fulcrum (ZERO double offset)
    attachKineticChild(
        handle,
        SCALE_NODE,
        scaleBeamGrid,
        [wx(SCALE_X), wy(SCALE_PIVOT_Y), wz(SCALE_Z)],
        +(-11.5 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
