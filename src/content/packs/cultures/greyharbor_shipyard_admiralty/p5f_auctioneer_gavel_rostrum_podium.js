/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/p5f_auctioneer_gavel_rostrum_podium.js
 * Phase 5 (Wave P5B12) Greyharbor Admiralty Furnishing Upgrade:
 * `c4_gh_furn_auctioneer_gavel_rostrum_podium` (红木镶黄铜锚纹海事拍卖师高台 / Mahogany Brass-Anchor Maritime Auctioneer Rostrum Podium).
 * Pack: `pack_c4_culture_greyharbor_shipyard_admiralty`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_gh_furn_auctioneer_gavel_rostrum_podium';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c4_gh_furn_auctioneer_gavel_rostrum_podium',
    name: '红木镶黄铜锚纹海事拍卖师高台',
    nameEn: 'Mahogany Brass-Anchor Maritime Auctioneer Rostrum Podium',
    lore: '双阶深色船木与青石阶梯高台托起船首弧形红木拍卖讲台，正面浮雕黄铜海锚与船舵徽记，台面摊开海事货单账簿、红木敲击砧盘与可动黄铜拍卖槌，台旁配黄铜船钟与双侧船舱防风提灯。',
    category: 'furnishing',
    functionalSlotType: 'counter',
    actionId: 'preside_maritime_prize_auction',
    tags: Object.freeze(['culture', 'greyharbor_shipyard_admiralty', 'furnishing', 'auction_rostrum', 'maritime']),
});

const VS = 0.018;
const GRID_W = 101;
const GRID_H = 88;
const GRID_D = 69;

// Exact occupied footprint envelope: X = 4..96 (1.674m), Z = 4..64 (1.098m)
const ENV_X0 = 4;
const ENV_X1 = 96;
const ENV_Z0 = 4;
const ENV_Z1 = 64;
const CX = 50;
const CZ = 34;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 50.5 -> wx(50) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 34.5 -> wz(34) === 0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const GAVEL_NODE = 'auction_brass_gavel';
const BELL_NODE = 'maritime_ship_bell';

const GAVEL_PIVOT_X = 62;
const GAVEL_PIVOT_Y = 66;
const GAVEL_PIVOT_Z = 34;

const BELL_PIVOT_X = 85;
const BELL_PIVOT_Y = 74;
const BELL_PIVOT_Z = 34;

const PALETTE = Object.freeze({
    stoneDark: 0x454b54,
    stoneMid: 0x606873,
    stoneLight: 0x808996,
    stoneJoint: 0x31363d,
    teakDark: 0x38271c,
    teakMid: 0x523928,
    mahoganyDeep: 0x4a1d17,
    mahoganyMid: 0x6e2d24,
    mahoganyLight: 0x8f3e32,
    navyCloth: 0x1d314d,
    navyDeep: 0x132136,
    brassDeep: 0x8f6b24,
    brassGold: 0xd9aa45,
    brassBright: 0xf2cb6b,
    ironDark: 0x262a30,
    parchmentCream: 0xede2c7,
    parchmentEdge: 0xd1c19d,
    inkDark: 0x2a2420,
    waxCrimson: 0xa62128,
    ropeTan: 0xc2a16b,
    amberGlow: 0xffd06e,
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
    shortName: 'auctioneer_gavel_rostrum_podium',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.84, y: 0, z: -0.55 }),
        max: Object.freeze({ x: 0.84, y: 1.54, z: 0.55 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'counter',
    interactionType: 'preside_maritime_prize_auction',
    wallAffinity: false,
    surfaceTopY: wy(63),
    lightRadiusM: 5.5,
    supportRects: Object.freeze([
        Object.freeze({ x: wx(38), z: wz(41), hx: 0.20, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_rostrum_auctioneer', '拍卖师后侧登台主持位', [0, wy(14), wz(16)], [0, wy(60), wz(28)], [0, 0, wz(-4)]),
        makeSocket('sock_rostrum_gavel', '台面黄铜拍卖槌敲击位', [wx(62), wy(14), wz(16)], [wx(GAVEL_PIVOT_X), wy(GAVEL_PIVOT_Y), wz(GAVEL_PIVOT_Z)], [wx(62), 0, wz(-4)], GAVEL_NODE),
        makeSocket('sock_rostrum_ship_bell', '右侧黄铜船钟摇铃位', [wx(96), 0, wz(34)], [wx(BELL_PIVOT_X), wy(56), wz(BELL_PIVOT_Z)], [wx(102), 0, wz(34)], BELL_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: GAVEL_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        rangeRad: -0.45,
        speed: 2.4,
        pivot: Object.freeze([wx(GAVEL_PIVOT_X), wy(GAVEL_PIVOT_Y), wz(GAVEL_PIVOT_Z)]),
    }),
    Object.freeze({
        node: BELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        speed: 1.8,
        amplitude: 0.09,
        pivot: Object.freeze([wx(BELL_PIVOT_X), wy(BELL_PIVOT_Y), wz(BELL_PIVOT_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_maritime_auction_rostrum',
            kind: 'station',
            domain: 'commerce',
            socket: 'sock_rostrum_auctioneer',
            at: Object.freeze([0, wy(64), wz(40)]),
        }),
        Object.freeze({
            id: 'surface_rostrum_manifest_desk',
            kind: 'surface',
            socket: 'sock_rostrum_auctioneer',
            at: Object.freeze([wx(38), wy(63), wz(41)]),
            clearanceM: Object.freeze([0.42, 0.28, 0.30]),
            accepts: Object.freeze(['auction_ledger', 'seal_stamp', 'curio_lot', 'ledger_book', 'wax_seal_kit', 'inkwell', 'parchment_sheet', 'coin_pouch', 'artisan_curio']),
        }),
        Object.freeze({
            id: 'control_auction_gavel',
            kind: 'control',
            socket: 'sock_rostrum_gavel',
            node: GAVEL_NODE,
            at: Object.freeze([wx(GAVEL_PIVOT_X), wy(GAVEL_PIVOT_Y), wz(GAVEL_PIVOT_Z)]),
        }),
        Object.freeze({
            id: 'control_maritime_ship_bell',
            kind: 'control',
            socket: 'sock_rostrum_ship_bell',
            node: BELL_NODE,
            at: Object.freeze([wx(BELL_PIVOT_X), wy(BELL_PIVOT_Y), wz(BELL_PIVOT_Z)]),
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

function buildTwoTierStoneAndTimberDais(g, isLod1) {
    // 1. Lower tier: dressed bluestone curb & dark ship-timber deck (y = 0..6, X = 4..96, Z = 4..64)
    for (let y = 0; y <= 6; y++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            for (let x = ENV_X0; x <= ENV_X1; x++) {
                const isStoneRim = x <= ENV_X0 + 3 || x >= ENV_X1 - 3 || z <= ENV_Z0 + 3 || z >= ENV_Z1 - 3 || y <= 2;
                if (isStoneRim) {
                    const isJoint = !isLod1 && y === 6 && ((x % 8 === 0) || (z % 8 === 0));
                    const hex = isJoint ? PALETTE.stoneJoint : (y === 6 ? PALETTE.stoneLight : ((Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0 ? PALETTE.stoneMid : PALETTE.stoneDark));
                    setPainted(g, x, y, z, 'ashlar', hex, 'default');
                } else {
                    const plank = (z % 4 === 0) ? PALETTE.teakDark : PALETTE.teakMid;
                    setPainted(g, x, y, z, 'timber', plank, 'default');
                }
            }
        }
    }

    // Brass corner armor plates on lower stone plinth
    for (const [bx, bz] of [[ENV_X0, ENV_Z0], [ENV_X1 - 2, ENV_Z0], [ENV_X0, ENV_Z1 - 2], [ENV_X1 - 2, ENV_Z1 - 2]]) {
        fillPaintedBox(g, bx, 1, bz, bx + 2, 6, bz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
    }

    // 2. Upper tier: ship-timber & stone-bordered auctioneer dais (y = 7..13, X = 12..88, Z = 10..58)
    for (let y = 7; y <= 13; y++) {
        for (let z = 10; z <= 58; z++) {
            for (let x = 12; x <= 88; x++) {
                const isRim = x <= 14 || x >= 86 || z <= 12 || z >= 56;
                if (isRim) {
                    setPainted(g, x, y, z, 'timber', y === 13 ? PALETTE.mahoganyMid : PALETTE.teakDark, 'default');
                } else {
                    const plank = (x % 5 === 0) ? PALETTE.teakDark : PALETTE.teakMid;
                    setPainted(g, x, y, z, 'timber', plank, 'default');
                }
            }
        }
    }

    // Brass stair-nosing strips on rear boarding steps (z = 4, z = 10)
    fillPaintedBox(g, 34, 6, 4, 66, 6, 5, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, 34, 13, 10, 66, 13, 11, 'metal', PALETTE.brassGold, 'forged_metal');

    // Deep-navy gold-bordered ceremonial carpet runner up the rear steps onto the standing deck (pure solid voxels)
    for (let z = 4; z <= 28; z++) {
        const cy = z < 10 ? 7 : 14;
        for (let x = 36; x <= 64; x++) {
            const isGoldBorder = x <= 37 || x >= 63 || z === 4 || z === 10 || z === 28;
            setPainted(g, x, cy, z, 'plaster', isGoldBorder ? PALETTE.brassGold : PALETTE.navyCloth, 'default');
        }
    }
}

function buildCurvedProwMahoganyPodium(g) {
    // 1. Ship-prow curved mahogany lectern body (X = 24..76, Z = 28..56, y = 14..59)
    for (let y = 14; y <= 59; y++) {
        for (let x = 24; x <= 76; x++) {
            const nx = (x - CX) / 26;
            // Graceful nautical bow curve projecting forward to Z = 56 at center
            const frontZ = Math.round(50 + Math.cos(nx * Math.PI * 0.5) * 6);
            for (let z = 28; z <= frontZ; z++) {
                const isSideWall = x <= 26 || x >= 74;
                const isFrontWall = z >= frontZ - 2;
                const isTrimBand = y === 15 || y === 22 || y === 55 || y === 58;
                // Hollow interior auctioneer cubby on rear side (x = 29..71, y = 18..54, z = 28..45)
                if (!isSideWall && !isFrontWall && x >= 29 && x <= 71 && y >= 18 && y <= 54 && z <= 45) {
                    // Internal mahogany ledger storage shelf at y = 34..35
                    if (y === 34 || y === 35) {
                        setPainted(g, x, y, z, 'timber', PALETTE.mahoganyDeep, 'default');
                    }
                    continue;
                }
                if (isTrimBand && (isFrontWall || isSideWall)) {
                    setPainted(g, x, y, z, 'metal', (y === 58 || y === 15) ? PALETTE.brassGold : PALETTE.brassDeep, 'forged_metal');
                } else {
                    const panelTone = (x % 6 === 0 && !isFrontWall) ? PALETTE.mahoganyDeep : (y % 4 === 0 ? PALETTE.mahoganyLight : PALETTE.mahoganyMid);
                    setPainted(g, x, y, z, 'timber', panelTone, 'default');
                }
            }
        }
    }

    // 2. Sculpted Navy-Blue & Gold Ceremonial Valence Drop tucked under front lectern lip (pure solid voxels)
    for (let x = 32; x <= 68; x++) {
        const nx = (x - CX) / 26;
        const fz = Math.round(50 + Math.cos(nx * Math.PI * 0.5) * 6) + 1;
        const dropLen = 4 + (Math.abs(x - CX) < 10 ? 2 : 0);
        for (let dy = 0; dy <= dropLen; dy++) {
            const isGoldEdge = dy === dropLen || x === 32 || x === 68;
            setPainted(g, x, 57 - dy, fz, 'plaster', isGoldEdge ? PALETTE.brassGold : PALETTE.navyDeep, 'default');
        }
    }

    // 3. Prominent Gilded-Brass Ship's Wheel & Naval Anchor Relief on Front Prow (x = 39..61, y = 26..48)
    const embY = 37;
    for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
            const r = Math.hypot(dx, dy);
            const vx = CX + dx;
            const nx = (vx - CX) / 26;
            const fz = Math.round(50 + Math.cos(nx * Math.PI * 0.5) * 6) + 1;

            // Circular ship's wheel rim (r = 7.5..9.2)
            if (r >= 7.4 && r <= 9.2) {
                setPainted(g, vx, embY + dy, fz, 'metal', PALETTE.brassDeep, 'forged_metal');
            }
            // 8 radiating ship's wheel handle spokes
            const ang = Math.atan2(dy, dx);
            if (r >= 9.0 && r <= 11.0 && Math.abs(Math.sin(ang * 4)) < 0.18) {
                setPainted(g, vx, embY + dy, fz, 'metal', PALETTE.brassGold, 'forged_metal');
            }
            // Bold central naval anchor silhouette overlaid on the wheel
            const isShank = Math.abs(dx) <= 1 && dy >= -8 && dy <= 8;
            const isStock = Math.abs(dy - 5) <= 1 && Math.abs(dx) <= 5;
            const isFluke = dy <= -3 && r >= 5.2 && r <= 7.4 && Math.abs(dx) >= 2;
            const isRing = dy >= 7 && r <= 3.0;
            if (isShank || isStock || isFluke || isRing) {
                setPainted(g, vx, embY + dy, fz + 1, 'metal', PALETTE.brassBright, 'forged_metal');
            }
        }
    }

    // 4. Overhanging Brass-Edged Mahogany Lectern Desk Top (X = 21..79, Z = 27..57, y = 59..62)
    for (let x = 21; x <= 79; x++) {
        const nx = (x - CX) / 29;
        const frontZ = Math.round(51 + Math.cos(nx * Math.PI * 0.5) * 6);
        for (let z = 27; z <= frontZ; z++) {
            const isEdge = x <= 22 || x >= 78 || z === 27 || z >= frontZ - 1;
            const slopeY = z >= 46 ? 62 : 61;
            for (let y = 59; y <= slopeY; y++) {
                if (isEdge && y === slopeY) {
                    setPainted(g, x, y, z, 'metal', PALETTE.brassGold, 'forged_metal');
                } else {
                    setPainted(g, x, y, z, 'timber', y === slopeY ? PALETTE.mahoganyLight : PALETTE.mahoganyDeep, 'default');
                }
            }
            // Raised front mahogany & brass book-stop lip
            if (z === frontZ - 1 && x >= 25 && x <= 75) {
                setPainted(g, x, 63, z, 'metal', PALETTE.brassGold, 'forged_metal');
            }
        }
    }
}

function buildLecternTopProps(g, isLod1) {
    // 1. Open Maritime Cargo Manifest Ledger on left-center of desk (X = 28..48, Z = 34..48, y = 62..64)
    fillPaintedBox(g, 28, 62, 34, 48, 62, 48, 'timber', PALETTE.mahoganyDeep);
    // Double cream parchment pages
    fillPaintedBox(g, 29, 63, 35, 37, 64, 47, 'plaster', PALETTE.parchmentCream);
    fillPaintedBox(g, 39, 63, 35, 47, 64, 47, 'plaster', PALETTE.parchmentCream);
    // Center book spine crease
    fillPaintedBox(g, 38, 63, 35, 38, 63, 47, 'plaster', PALETTE.parchmentEdge);
    // Fine ink manifest rows & crimson admiralty wax seal
    if (!isLod1) {
        for (let z = 37; z <= 45; z += 2) {
            fillPaintedBox(g, 30, 64, z, 36, 64, z, 'plaster', PALETTE.inkDark);
            fillPaintedBox(g, 40, 64, z, 45, 64, z, 'plaster', PALETTE.inkDark);
        }
        fillPaintedBox(g, 44, 65, 44, 46, 65, 46, 'plaster', PALETTE.waxCrimson);
    }

    // Brass inkwell beside the ledger (x = 50..53, z = 44..47)
    fillPaintedBox(g, 50, 62, 44, 53, 64, 47, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, 51, 65, 45, 52, 65, 46, 'metal', PALETTE.ironDark, 'forged_metal');

    // 2. Turned Mahogany Gavel Sounding Block (Anvil Pad) at (gx = 62, gz = 44, y = 62..65)
    for (let dz = -5; dz <= 5; dz++) {
        for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dz);
            if (d <= 5.2) {
                setPainted(g, GAVEL_PIVOT_X + dx, 62, 44 + dz, 'metal', PALETTE.brassDeep, 'forged_metal');
                if (d <= 4.3) {
                    setPainted(g, GAVEL_PIVOT_X + dx, 63, 44 + dz, 'timber', PALETTE.mahoganyLight, 'default');
                    setPainted(g, GAVEL_PIVOT_X + dx, 64, 44 + dz, 'timber', PALETTE.mahoganyMid, 'default');
                }
            }
        }
    }
}

function buildSideLanternsAndBellGallows(g) {
    // 1. Two symmetrical Nautical Brass Cabin Storm-Lanterns on left & right front balustrade posts
    // Left at (18, 50), Right at (82, 50) -> clear of the rear steps and ship's bell!
    for (const lx of [18, 82]) {
        const lz = 50;
        // Turned mahogany lantern post rising from dais (y = 14..59)
        fillPaintedBox(g, lx - 2, 14, lz - 2, lx + 2, 58, lz + 2, 'timber', PALETTE.mahoganyMid);
        for (const cy of [15, 36, 57]) {
            fillPaintedBox(g, lx - 3, cy, lz - 3, lx + 3, cy + 1, lz + 3, 'metal', PALETTE.brassGold, 'forged_metal');
        }
        // Brass lantern pedestal base (y = 59..61)
        fillPaintedBox(g, lx - 4, 59, lz - 4, lx + 4, 61, lz + 4, 'metal', PALETTE.brassDeep, 'forged_metal');
        // 4 corner brass storm-cage guard ribs (y = 62..72)
        for (const [rx, rz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
            fillPaintedBox(g, lx + rx, 62, lz + rz, lx + rx, 72, lz + rz, 'metal', PALETTE.brassGold, 'forged_metal');
        }
        // Bright warm-amber emissive cabin lantern core (5x9x5 >> 2x2x2, visible 360 degrees!)
        fillPaintedBox(g, lx - 2, 63, lz - 2, lx + 2, 71, lz + 2, 'tile', PALETTE.amberGlow, 'emissive_glow');
        fillPaintedBox(g, lx - 1, 65, lz - 1, lx + 1, 69, lz + 1, 'tile', PALETTE.lanternCore, 'emissive_glow');
        // Stepped vented brass cabin-lantern dome hood & carrying ring (y = 73..80)
        fillPaintedBox(g, lx - 4, 73, lz - 4, lx + 4, 74, lz + 4, 'metal', PALETTE.brassGold, 'forged_metal');
        fillPaintedBox(g, lx - 3, 75, lz - 3, lx + 3, 76, lz + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillPaintedBox(g, lx - 2, 77, lz - 2, lx + 2, 77, lz + 2, 'metal', PALETTE.brassGold, 'forged_metal');
        fillPaintedBox(g, lx - 1, 78, lz, lx + 1, 80, lz, 'metal', PALETTE.brassBright, 'forged_metal');
    }

    // 2. Right-side Ship's Bell Gallows Bracket rising at (x = 78..86, z = 34, y = 14..78)
    // Vertical forged-iron & mahogany gallows post at (78, 34)
    fillPaintedBox(g, 77, 14, BELL_PIVOT_Z - 2, 80, 77, BELL_PIVOT_Z + 2, 'timber', PALETTE.teakDark);
    fillPaintedBox(g, 76, 14, BELL_PIVOT_Z - 2, 81, 16, BELL_PIVOT_Z + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
    // Curved upper forged-iron cantilever arm extending out to BELL_PIVOT_X = 85 at y = 75..78
    fillPaintedBox(g, 77, 76, BELL_PIVOT_Z - 1, 87, 78, BELL_PIVOT_Z + 1, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, 84, 74, BELL_PIVOT_Z - 1, 86, 76, BELL_PIVOT_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    // Diagonal wrought-iron brace under cantilever arm
    for (let step = 0; step <= 4; step++) {
        fillPaintedBox(g, 80 + step, 71 + step, BELL_PIVOT_Z - 1, 81 + step, 72 + step, BELL_PIVOT_Z + 1, 'metal', PALETTE.ironDark, 'forged_metal');
    }
}

function buildAuctionGavelGrid() {
    // Turned mahogany & brass auction gavel: 7x6x15 (handle at z = 0..10, mallet head at z = 10..14)
    const sg = new VoxelCraftGrid(7, 6, 15, { voxelSizeMeters: VS });
    // Mahogany handle along Z (z = 0..11, x = 2..4, y = 2..3)
    fillPaintedBox(sg, 2, 2, 0, 4, 3, 11, 'timber', PALETTE.mahoganyMid);
    // Brass pommel cap at grip end (z = 0..1)
    fillPaintedBox(sg, 2, 2, 0, 4, 3, 1, 'metal', PALETTE.brassGold, 'forged_metal');
    // Heavy turned brass-banded mallet head across X (x = 0..6, y = 0..5, z = 10..14)
    for (let x = 0; x <= 6; x++) {
        const isBrassBand = x === 0 || x === 1 || x === 5 || x === 6;
        for (let y = 0; y <= 5; y++) {
            for (let z = 10; z <= 14; z++) {
                if (Math.hypot(y - 2.5, z - 12) <= 2.6) {
                    setPainted(
                        sg,
                        x,
                        y,
                        z,
                        isBrassBand ? 'metal' : 'timber',
                        isBrassBand ? PALETTE.brassBright : PALETTE.mahoganyDeep,
                        isBrassBand ? 'forged_metal' : 'default',
                    );
                }
            }
        }
    }
    return sg;
}

function buildShipBellGrid() {
    // Cast-brass naval ship's bell hanging from top eye (y = 18) down to flared mouth (y = 8) + rope lanyard (y = 0..7)
    const sg = new VoxelCraftGrid(11, 19, 11, { voxelSizeMeters: VS });
    const cx = 5;
    const cz = 5;

    // Top suspension eye & crown (y = 16..18)
    fillPaintedBox(sg, cx - 1, 17, cz - 1, cx + 1, 18, cz + 1, 'metal', PALETTE.brassDeep, 'forged_metal');
    // Flared cast-brass bell body (y = 8..16)
    for (let y = 8; y <= 16; y++) {
        const t = (16 - y) / 8;
        const outerR = 2.0 + t * t * 3.1;
        const innerR = Math.max(0, outerR - 1.3);
        for (let dz = -5; dz <= 5; dz++) {
            for (let dx = -5; dx <= 5; dx++) {
                const d = Math.hypot(dx, dz);
                if (d <= outerR && (y >= 15 || d >= innerR)) {
                    const hex = (y === 8 || y === 12) ? PALETTE.brassBright : PALETTE.brassGold;
                    setPainted(sg, cx + dx, y, cz + dz, 'metal', hex, 'forged_metal');
                }
            }
        }
    }
    // Internal brass clapper ball (y = 7..9) & braided rope lanyard (y = 0..6)
    fillPaintedBox(sg, cx - 1, 7, cz - 1, cx + 1, 9, cz + 1, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(sg, cx, 1, cz, cx, 6, cz, 'plaster', PALETTE.ropeTan);
    fillPaintedBox(sg, cx - 1, 0, cz - 1, cx + 1, 1, cz + 1, 'plaster', PALETTE.ropeTan);

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, shiftZ, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.72,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 0; i < pos.length; i += 3) {
                pos[i + 1] += shiftY;
                pos[i + 2] += shiftZ;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + shiftY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + shiftY).toFixed(5);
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
// MAIN BUILD ENTRYPOINT
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id.length > 0 ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;
    const isLod1 = lodLevel >= 1;

    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    buildTwoTierStoneAndTimberDais(g, isLod1);
    buildCurvedProwMahoganyPodium(g);
    buildLecternTopProps(g, isLod1);
    buildSideLanternsAndBellGallows(g);

    const gavelGrid = buildAuctionGavelGrid();
    const bellGrid = buildShipBellGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(gavelGrid, GAVEL_NODE);
    effectiveCtx?.inspectGrid?.(bellGrid, BELL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.56,
        metalness: 0.44,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // 1. Gavel hinged at rear grip (shiftZ = +7.0*VS so handle runs forward to mallet head over anvil pad)
    attachKineticChild(
        handle,
        GAVEL_NODE,
        gavelGrid,
        [wx(GAVEL_PIVOT_X), wy(GAVEL_PIVOT_Y), wz(GAVEL_PIVOT_Z)],
        +(-1.0 * VS).toFixed(5),
        +(7.0 * VS).toFixed(5),
        lodLevel,
    );

    // 2. Ship's bell suspended from top eye (shiftY = -18.5*VS so top eye sits right at BELL_PIVOT_Y)
    attachKineticChild(
        handle,
        BELL_NODE,
        bellGrid,
        [wx(BELL_PIVOT_X), wy(BELL_PIVOT_Y), wz(BELL_PIVOT_Z)],
        +(-18.5 * VS).toFixed(5),
        0,
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
