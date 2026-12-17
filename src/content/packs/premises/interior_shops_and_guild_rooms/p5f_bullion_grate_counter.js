/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_bullion_grate_counter.js
 * Phase 5 (Wave P5B18) Interior Shop Furnishing Upgrade:
 * `c8_shop_furn_bullion_grate_counter` (钱庄铁栅台 / Bullion Exchange Wrought-Iron Grate Counter).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_bullion_grate_counter';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_bullion_grate_counter',
    name: '钱庄铁栅台',
    nameEn: 'Bullion Exchange Wrought-Iron Grate Counter',
    lore: '大理石台基与深红木浮雕镶铜钱庄重型柜台，台面竖立锻铁与黄铜防盗格栅高屏并设拱形汇兑小窗及可翻折黄铜验金托板，陈列金条银锭、精密黄铜天平、账簿与绿罩黄铜银行家暖光台灯。',
    category: 'furnishing',
    functionalSlotType: 'counter',
    actionId: 'exchange_bullion_at_grate_counter',
    tags: Object.freeze(['premises', 'shop', 'bank', 'bullion_counter', 'iron_grate']),
});

const VS = 0.018;
const GRID_W = 123;
const GRID_H = 116;
const GRID_D = 55;

// Exact occupied footprint envelope: X = 4..118 (2.070m), Z = 4..50 (0.846m)
const ENV_X0 = 4;
const ENV_X1 = 118;
const ENV_Z0 = 4;
const ENV_Z1 = 50;
const CX = 61;
const CZ = 27;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 61.5 -> wx(61) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.5 -> wz(27) === 0

const GRATE_Z = 34;
const TRAY_HINGE_Y = 57;
const TRAY_HINGE_Z = 36.5;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const TRAY_NODE = 'bullion_assay_flap_tray';

const PALETTE = Object.freeze({
    marbleCream: 0xe6e0d5,
    marbleLight: 0xd4cdc0,
    marbleVein: 0x9c9891,
    graniteDark: 0x3b3d42,
    mahoganyDeep: 0x421a14,
    mahoganyMid: 0x662920,
    mahoganyLight: 0x87392d,
    ironDark: 0x22252b,
    ironMid: 0x3a404a,
    brassDeep: 0x8f6b24,
    brassGold: 0xdba944,
    brassBright: 0xf5cf6e,
    bullionGold: 0xffc838,
    silverIngot: 0xc9d2db,
    silverShade: 0x9aa4b0,
    baizeGreen: 0x1e5c3a,
    shadeEmerald: 0x1d8a4b,
    shadeBright: 0x2eb868,
    parchmentCream: 0xede2c7,
    inkDark: 0x292420,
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
    shortName: 'bullion_grate_counter',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.04, y: 0, z: -0.43 }),
        max: Object.freeze({ x: 1.04, y: 2.06, z: 0.43 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'counter',
    interactionType: 'exchange_bullion_at_grate_counter',
    wallAffinity: false,
    surfaceTopY: wy(57),
    lightRadiusM: 5.0,
    storageProfile: Object.freeze({
        slots: 10,
        acceptsTags: Object.freeze(['bullion', 'coin_pouch', 'banknote', 'ledger']),
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: 0, z: wz(41), hx: 0.22, hz: 0.10 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_bullion_customer', '前侧拱形汇兑小窗客位', [0, 0, wz(64)], [0, wy(57), wz(46)], [0, 0, wz(70)]),
        makeSocket('sock_bullion_teller', '后侧账房柜员验金位', [0, 0, wz(-10)], [0, wy(57), wz(16)], [0, 0, wz(-16)]),
        makeSocket('sock_bullion_assay_tray', '可翻折黄铜验金托板', [0, 0, wz(62)], [0, wy(TRAY_HINGE_Y), wz(41)], [0, 0, wz(68)], TRAY_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: TRAY_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        rangeRad: -0.85,
        speed: 1.8,
        pivot: Object.freeze([0, wy(TRAY_HINGE_Y), wz(TRAY_HINGE_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_bullion_exchange_wicket',
            kind: 'station',
            domain: 'commerce',
            socket: 'sock_bullion_customer',
            at: Object.freeze([0, wy(64), wz(GRATE_Z)]),
        }),
        Object.freeze({
            id: 'storage_teller_vault_drawers',
            kind: 'storage',
            socket: 'sock_bullion_teller',
            at: Object.freeze([wx(28), wy(36), wz(16)]),
            accepts: Object.freeze(['gold_bar', 'silver_ingot', 'coin_pouch', 'banknote']),
            slots: 10,
        }),
        Object.freeze({
            id: 'surface_bullion_deal_ledge',
            kind: 'surface',
            socket: 'sock_bullion_customer',
            at: Object.freeze([0, wy(57), wz(41)]),
            clearanceM: Object.freeze([0.44, 0.28, 0.20]),
            accepts: Object.freeze(['coin_pouch', 'gold_bar', 'banknote', 'seal_letter']),
        }),
        Object.freeze({
            id: 'control_bullion_assay_tray',
            kind: 'control',
            socket: 'sock_bullion_assay_tray',
            node: TRAY_NODE,
            at: Object.freeze([0, wy(TRAY_HINGE_Y), wz(TRAY_HINGE_Z)]),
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

function marbleHex(x, y, z) {
    const vein = ((x * 3 + z * 5 + y * 2) % 17 === 0) || ((x * 5 - z * 3 + 300) % 23 === 0);
    if (vein) return PALETTE.marbleVein;
    return ((x + z) % 4 === 0) ? PALETTE.marbleLight : PALETTE.marbleCream;
}

function buildMarbleBaseAndMahoganyCounter(g) {
    // 1. Stepped Veined-Marble & Dark-Granite Heavy Plinth (y = 0..8, X = 4..118, Z = 4..50)
    for (let y = 0; y <= 8; y++) {
        const inset = y >= 5 ? 3 : 0;
        for (let z = ENV_Z0 + inset; z <= ENV_Z1 - inset; z++) {
            for (let x = ENV_X0 + inset; x <= ENV_X1 - inset; x++) {
                const isGraniteToe = y >= 5 && y <= 7 && (x === ENV_X0 + inset || x === ENV_X1 - inset || z === ENV_Z0 + inset || z === ENV_Z1 - inset);
                const hex = isGraniteToe ? PALETTE.graniteDark : marbleHex(x, y, z);
                setPainted(g, x, y, z, 'ashlar', hex, 'default');
            }
        }
    }
    // Brass corner armor plates on marble plinth
    for (const [bx, bz] of [[ENV_X0, ENV_Z0], [ENV_X1 - 2, ENV_Z0], [ENV_X0, ENV_Z1 - 2], [ENV_X1 - 2, ENV_Z1 - 2]]) {
        fillPaintedBox(g, bx, 0, bz, bx + 2, 4, bz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
    }

    // 2. Heavy Deep-Mahogany Armored Exchange Counter Body (X = 8..114, Z = 10..44, y = 9..52)
    fillPaintedBox(g, 8, 9, 10, 114, 52, 44, 'timber', PALETTE.mahoganyMid);
    // Hollow teller knee-well in rear center (X = 43..79, Z = 10..34, y = 9..48)
    g.clearBox(43, 9, 10, 79, 48, 34);

    // Front (+Z) 3 architectural relief panels framed in brass molding strips
    for (const [px0, px1] of [[13, 39], [47, 75], [83, 109]]) {
        // Recessed dark mahogany panel field
        fillPaintedBox(g, px0, 15, 43, px1, 46, 44, 'timber', PALETTE.mahoganyDeep);
        // Brass perimeter bead molding around panel
        fillPaintedBox(g, px0 - 1, 14, 44, px1 + 1, 15, 45, 'metal', PALETTE.brassGold, 'forged_metal');
        fillPaintedBox(g, px0 - 1, 46, 44, px1 + 1, 47, 45, 'metal', PALETTE.brassGold, 'forged_metal');
        fillPaintedBox(g, px0 - 1, 14, 44, px0, 47, 45, 'metal', PALETTE.brassGold, 'forged_metal');
        fillPaintedBox(g, px1, 14, 44, px1 + 1, 47, 45, 'metal', PALETTE.brassGold, 'forged_metal');
        // Raised inner mahogany relief plaque
        fillPaintedBox(g, px0 + 3, 19, 44, px1 - 3, 42, 45, 'timber', PALETTE.mahoganyLight);
    }

    // Four fluted front mahogany pilasters with brass capitals & bases
    for (const pilX of [9, 42, 78, 111]) {
        fillPaintedBox(g, pilX, 9, 43, pilX + 2, 52, 45, 'timber', PALETTE.mahoganyDeep);
        fillPaintedBox(g, pilX - 1, 9, 44, pilX + 3, 12, 46, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillPaintedBox(g, pilX - 1, 49, 44, pilX + 3, 52, 46, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // Center front relief cast-brass bullion balance-scale crest on middle panel
    fillPaintedBox(g, CX - 1, 24, 46, CX + 1, 38, 46, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, CX - 7, 35, 46, CX + 7, 36, 46, 'metal', PALETTE.brassBright, 'forged_metal');
    fillPaintedBox(g, CX - 8, 28, 46, CX - 5, 30, 46, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, CX + 5, 28, 46, CX + 8, 30, 46, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, CX - 4, 23, 46, CX + 4, 24, 46, 'metal', PALETTE.brassDeep, 'forged_metal');

    // Rear (-Z) teller lockable accounting drawer banks (left & right of knee-well)
    for (const [dx0, dx1] of [[12, 40], [82, 110]]) {
        for (const dy of [14, 26, 38]) {
            fillPaintedBox(g, dx0, dy, 9, dx1, dy + 9, 10, 'timber', PALETTE.mahoganyLight);
            const mx = Math.round((dx0 + dx1) * 0.5);
            fillPaintedBox(g, mx - 3, dy + 4, 8, mx + 3, dy + 5, 9, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // Forged-iron bullion vault strongbox tucked inside teller knee-well (X = 50..72, Z = 16..31, y = 9..24)
    fillPaintedBox(g, 50, 9, 16, 72, 24, 31, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, 50, 16, 15, 72, 17, 16, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, 59, 14, 15, 63, 19, 15, 'metal', PALETTE.brassGold, 'forged_metal');

    // 3. Thick Overhanging Veined-Marble Countertop Slab (X = 6..116, Z = 7..47, y = 53..56)
    for (let y = 53; y <= 56; y++) {
        for (let z = 7; z <= 47; z++) {
            for (let x = 6; x <= 116; x++) {
                const isBrassEdge = y === 55 && (x === 6 || x === 116 || z === 7 || z === 47);
                setPainted(
                    g,
                    x,
                    y,
                    z,
                    isBrassEdge ? 'metal' : 'ashlar',
                    isBrassEdge ? PALETTE.brassGold : marbleHex(x, y, z),
                    isBrassEdge ? 'forged_metal' : 'default',
                );
            }
        }
    }
}

function buildWroughtIronAndBrassSecurityGrate(g) {
    // 1. Four tall fluted wrought-iron & brass main mullions rising at Z = GRATE_Z (y = 57..109)
    for (const mx of [10, 47, 75, 112]) {
        fillPaintedBox(g, mx - 1, 57, GRATE_Z - 1, mx + 1, 108, GRATE_Z + 1, 'metal', PALETTE.ironDark, 'forged_metal');
        // Brass base collar, mid ornament ring & capital
        for (const cy of [58, 78, 104]) {
            fillPaintedBox(g, mx - 2, cy, GRATE_Z - 2, mx + 2, cy + 1, GRATE_Z + 2, 'metal', PALETTE.brassGold, 'forged_metal');
        }
        // Ornate brass spearhead finial atop each mullion (y = 109..114)
        fillPaintedBox(g, mx - 1, 109, GRATE_Z - 1, mx + 1, 111, GRATE_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        fillPaintedBox(g, mx, 112, GRATE_Z, mx, 114, GRATE_Z, 'metal', PALETTE.brassBright, 'forged_metal');
    }

    // 2. Continuous upper wrought-iron & brass cornice header (X = 9..113, y = 103..107)
    fillPaintedBox(g, 9, 103, GRATE_Z - 1, 113, 107, GRATE_Z + 1, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, 9, 105, GRATE_Z - 2, 113, 105, GRATE_Z + 2, 'metal', PALETTE.brassGold, 'forged_metal');

    // Decorative row of brass anti-climb spearhead spikes along top cornice (y = 108..111)
    for (let x = 15; x <= 107; x += 4) {
        if (Math.abs(x - CX) <= 8) continue;
        fillPaintedBox(g, x, 108, GRATE_Z, x, 110, GRATE_Z, 'metal', PALETTE.brassGold, 'forged_metal');
        setPainted(g, x, 111, GRATE_Z, 'metal', PALETTE.brassBright, 'forged_metal');
    }

    // Central arched brass bank medallion crest above wicket (x = 53..69, y = 107..114)
    for (let dy = 0; dy <= 7; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 7.8) {
                const hex = (d >= 6.0 || Math.abs(dx) <= 1) ? PALETTE.brassBright : PALETTE.brassDeep;
                setPainted(g, CX + dx, 107 + dy, GRATE_Z, 'metal', hex, 'forged_metal');
            }
        }
    }

    // 3. Left & Right Vertical Wrought-Iron & Brass Security Grate Bars (y = 57..103)
    for (const [bx0, bx1] of [[15, 43], [79, 107]]) {
        // Horizontal lower & upper brass tie rails
        fillPaintedBox(g, bx0 - 4, 60, GRATE_Z, bx1 + 4, 61, GRATE_Z, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillPaintedBox(g, bx0 - 4, 80, GRATE_Z, bx1 + 4, 81, GRATE_Z, 'metal', PALETTE.brassGold, 'forged_metal');
        fillPaintedBox(g, bx0 - 4, 98, GRATE_Z, bx1 + 4, 99, GRATE_Z, 'metal', PALETTE.brassDeep, 'forged_metal');
        // Alternating vertical iron & brass security bars
        for (let x = bx0; x <= bx1; x += 4) {
            const isBrassBar = ((x - bx0) % 8 === 4);
            fillPaintedBox(
                g,
                x,
                57,
                GRATE_Z,
                x,
                103,
                GRATE_Z,
                'metal',
                isBrassBar ? PALETTE.brassDeep : PALETTE.ironMid,
                'forged_metal',
            );
            // Mid-bar decorative brass diamond boss
            fillPaintedBox(g, x - 1, 79, GRATE_Z, x + 1, 82, GRATE_Z, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // 4. Central Arched Bullion Exchange Wicket Window (x = 49..73, open pass-through y = 57..76, arched fanlight y = 77..99)
    // Semi-circular wrought-iron & brass arch rim centered at (CX, 84) with radius 13
    for (let dy = 0; dy <= 14; dy++) {
        for (let dx = -14; dx <= 14; dx++) {
            const d = Math.hypot(dx, dy);
            if (d >= 11.4 && d <= 13.6) {
                fillPaintedBox(g, CX + dx, 84 + dy, GRATE_Z - 1, CX + dx, 84 + dy, GRATE_Z + 1, 'metal', PALETTE.ironDark, 'forged_metal');
            } else if (d >= 10.2 && d < 11.4) {
                setPainted(g, CX + dx, 84 + dy, GRATE_Z, 'metal', PALETTE.brassGold, 'forged_metal');
            }
        }
    }
    // Horizontal brass transom bar at y = 83..84 above open deal wicket
    fillPaintedBox(g, 48, 83, GRATE_Z - 1, 74, 84, GRATE_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    // Radial fanlight security spokes inside upper arch (y = 85..96)
    for (let a = 1; a <= 5; a++) {
        const ang = (a / 6) * Math.PI;
        for (let r = 2; r <= 11; r++) {
            const sx = Math.round(CX + Math.cos(ang) * r);
            const sy = Math.round(84 + Math.sin(ang) * r);
            setPainted(g, sx, sy, GRATE_Z, 'metal', PALETTE.brassBright, 'forged_metal');
        }
    }
    // Vertical side bars framing the open wicket below arch (x = 49, x = 73, y = 57..84)
    fillPaintedBox(g, 49, 57, GRATE_Z, 49, 84, GRATE_Z, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, 73, 57, GRATE_Z, 73, 84, GRATE_Z, 'metal', PALETTE.brassDeep, 'forged_metal');
}

function buildBullionScaleLedgerAndBankerLamps(g, isLod1) {
    // 1. Stacked Gold Bullion Bars & Silver Ingots on teller-left countertop (X = 12..25, Z = 13..28, y = 57..64)
    // Gold bar pyramid (3 bottom + 2 middle + 1 top)
    for (const [bx, bz, by] of [
        [13, 14, 57], [13, 19, 57], [13, 24, 57],
        [14, 16, 60], [14, 21, 60],
        [14, 18, 63],
    ]) {
        fillPaintedBox(g, bx, by, bz, bx + 6, by + 2, bz + 3, 'metal', PALETTE.bullionGold, 'forged_metal');
        fillPaintedBox(g, bx + 1, by + 2, bz + 1, bx + 5, by + 2, bz + 2, 'metal', PALETTE.brassBright, 'forged_metal');
    }
    // Silver ingots stacked right beside gold bars
    for (const [sx, sz, sy] of [[22, 14, 57], [22, 19, 57], [22, 16, 60]]) {
        fillPaintedBox(g, sx, sy, sz, sx + 5, sy + 2, sz + 3, 'metal', PALETTE.silverIngot, 'forged_metal');
        setPainted(g, sx + 2, sy + 2, sz + 1, 'metal', PALETTE.silverShade, 'forged_metal');
    }

    // 2. Precision Brass Balance Scale on teller-left-center (cx = 36, cz = 20, y = 57..77)
    const scX = 36;
    const scZ = 20;
    fillPaintedBox(g, scX - 3, 57, scZ - 3, scX + 3, 58, scZ + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, scX - 1, 59, scZ - 1, scX + 1, 75, scZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    // Balance crossbeam (x = 29..43, y = 74..75)
    fillPaintedBox(g, scX - 7, 74, scZ, scX + 7, 75, scZ, 'metal', PALETTE.brassBright, 'forged_metal');
    // Twin suspended brass weighing pans & hanger chains
    for (const px of [scX - 6, scX + 6]) {
        fillPaintedBox(g, px, 64, scZ, px, 74, scZ, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillPaintedBox(g, px - 2, 62, scZ - 2, px + 2, 63, scZ + 2, 'metal', PALETTE.brassGold, 'forged_metal');
    }
    // Tiny stack of gold coins resting on right balance pan
    fillPaintedBox(g, scX + 5, 64, scZ - 1, scX + 7, 65, scZ + 1, 'metal', PALETTE.bullionGold, 'forged_metal');

    // 3. Open Banker's Accounting Ledger & Brass Inkwell on teller-right-center (X = 78..94, Z = 13..26, y = 57..60)
    fillPaintedBox(g, 78, 57, 13, 94, 57, 26, 'timber', PALETTE.mahoganyDeep);
    fillPaintedBox(g, 79, 58, 14, 85, 59, 25, 'plaster', PALETTE.parchmentCream);
    fillPaintedBox(g, 87, 58, 14, 93, 59, 25, 'plaster', PALETTE.parchmentCream);
    if (!isLod1) {
        for (let z = 16; z <= 23; z += 2) {
            fillPaintedBox(g, 80, 59, z, 84, 59, z, 'plaster', PALETTE.inkDark);
            fillPaintedBox(g, 88, 59, z, 92, 59, z, 'plaster', PALETTE.inkDark);
        }
    }
    // Brass inkwell beside ledger
    fillPaintedBox(g, 90, 57, 27, 93, 60, 30, 'metal', PALETTE.brassGold, 'forged_metal');

    // 4. Classic Emerald-Green-Shaded Brass Banker's Desk Lamp (teller-right: lx = 103, lz = 20, y = 57..76)
    const buildBankerLamp = (lx, lz, baseY) => {
        // Stepped ornate brass pedestal base
        fillPaintedBox(g, lx - 3, baseY, lz - 3, lx + 3, baseY + 1, lz + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillPaintedBox(g, lx - 2, baseY + 2, lz - 2, lx + 2, baseY + 3, lz + 2, 'metal', PALETTE.brassGold, 'forged_metal');
        // Vertical brass stem rising to curved shade bracket
        fillPaintedBox(g, lx - 1, baseY + 4, lz - 1, lx + 1, baseY + 14, lz + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        // Curved emerald-green cased-glass banker's shade hood (y = baseY+12..baseY+17)
        fillPaintedBox(g, lx - 5, baseY + 13, lz - 4, lx + 5, baseY + 15, lz + 4, 'tile', PALETTE.shadeEmerald, 'default');
        fillPaintedBox(g, lx - 4, baseY + 16, lz - 3, lx + 4, baseY + 17, lz + 3, 'tile', PALETTE.shadeBright, 'default');
        // Hollow under-shade cavity filled with bright warm-gold emissive bulb (4x4x4 >> 2x2x2, visible front & back!)
        g.clearBox(lx - 3, baseY + 11, lz - 2, lx + 3, baseY + 14, lz + 2);
        fillPaintedBox(g, lx - 2, baseY + 10, lz - 2, lx + 2, baseY + 13, lz + 2, 'tile', PALETTE.amberGlow, 'emissive_glow');
        fillPaintedBox(g, lx - 1, baseY + 11, lz - 1, lx + 1, baseY + 12, lz + 1, 'tile', PALETTE.bulbCore, 'emissive_glow');
        // Brass end-cap finials on green shade
        fillPaintedBox(g, lx - 6, baseY + 14, lz - 1, lx - 5, baseY + 15, lz + 1, 'metal', PALETTE.brassBright, 'forged_metal');
        fillPaintedBox(g, lx + 5, baseY + 14, lz - 1, lx + 6, baseY + 15, lz + 1, 'metal', PALETTE.brassBright, 'forged_metal');
    };

    // Main teller-side banker's lamp + front-left customer-side banker's lamp for rich 360-degree night elegance!
    buildBankerLamp(103, 21, 57);
    buildBankerLamp(23, 41, 57);
}

function buildAssayFlapTrayGrid() {
    // Fold-down machined brass bullion-assay & coin-counting tray with green baize pad (21x3x9)
    const sg = new VoxelCraftGrid(21, 3, 9, { voxelSizeMeters: VS });
    // Solid brass base & raised perimeter rim (y = 0..2)
    fillPaintedBox(sg, 0, 0, 0, 20, 1, 8, 'metal', PALETTE.brassGold, 'forged_metal');
    // Raised brass rim edges
    fillPaintedBox(sg, 0, 2, 0, 20, 2, 0, 'metal', PALETTE.brassBright, 'forged_metal');
    fillPaintedBox(sg, 0, 2, 8, 20, 2, 8, 'metal', PALETTE.brassBright, 'forged_metal');
    fillPaintedBox(sg, 0, 2, 0, 0, 2, 8, 'metal', PALETTE.brassBright, 'forged_metal');
    fillPaintedBox(sg, 20, 2, 0, 20, 2, 8, 'metal', PALETTE.brassBright, 'forged_metal');
    // Recessed emerald-green felt baize coin-weighing surface inside tray
    fillPaintedBox(sg, 2, 1, 2, 18, 1, 6, 'plaster', PALETTE.baizeGreen);
    // Two rear brass barrel hinge knuckles along z = 0
    fillPaintedBox(sg, 4, 0, 0, 6, 2, 0, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(sg, 14, 0, 0, 16, 2, 0, 'metal', PALETTE.brassDeep, 'forged_metal');
    return sg;
}

function attachHingedTrayChild(parentHandle, nodeName, subGrid, worldPivot, shiftZ, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.36,
        metalness: 0.78,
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

    buildMarbleBaseAndMahoganyCounter(g);
    buildWroughtIronAndBrassSecurityGrate(g);
    buildBullionScaleLedgerAndBankerLamps(g, isLod1);

    const trayGrid = buildAssayFlapTrayGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(trayGrid, TRAY_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.48,
        metalness: 0.56,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Fold-down brass bullion assay tray hinged flush at wicket sill (ZERO double offset)
    attachHingedTrayChild(
        handle,
        TRAY_NODE,
        trayGrid,
        [0, wy(TRAY_HINGE_Y), wz(TRAY_HINGE_Z)],
        +(4.5 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
