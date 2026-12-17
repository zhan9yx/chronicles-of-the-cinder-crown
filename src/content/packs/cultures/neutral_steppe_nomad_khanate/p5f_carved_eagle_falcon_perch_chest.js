/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p5f_carved_eagle_falcon_perch_chest.js
 * Phase 5 (Wave P5B11) Steppe Nomad Khanate Furnishing Upgrade:
 * `c3_sk_furn_carved_eagle_falcon_perch_chest` (错金猎鹰栖架储物皮箱组合 / Gold-Inlaid Falcon Perch & Saddle-Leather Chest).
 * Pack: `pack_c3_culture_steppe_nomad_khanate`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_sk_furn_carved_eagle_falcon_perch_chest';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c3_sk_furn_carved_eagle_falcon_perch_chest',
    name: '错金猎鹰栖架储物皮箱组合',
    nameEn: 'Gold-Inlaid Eagle Falcon Perch & Saddle-Leather Chest',
    lore: '草原彩纹硬毡底座之上，左侧立铆钉错金牛皮弧顶马鞍储物箱，右侧矗胡桃木错金雕鹰头 T 形猎鹰栖架，挂有皮护手、拴鹰铜环与风铃铜饰，架旁配草原铜镂空暖风灯。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    actionId: 'inspect_falconry_chest_and_perch',
    tags: Object.freeze(['culture', 'steppe_nomad_khanate', 'furnishing', 'falconry', 'storage_chest']),
});

const VS = 0.018;
const GRID_W = 100;
const GRID_H = 90;
const GRID_D = 58;

// Exact occupied footprint envelope: X = 4..95 (1.656m), Z = 4..53 (0.900m)
const ENV_X0 = 4;
const ENV_X1 = 95;
const ENV_Z0 = 4;
const ENV_Z1 = 53;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 50.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 29.0

const CHEST_CX = 30;
const CHEST_CZ = 29;
const PERCH_CX = 74;
const PERCH_CZ = 27;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LID_NODE = 'lid_saddle_chest';
const LID_HINGE_Y = 32;
const LID_HINGE_Z = 13.5;

const PALETTE = Object.freeze({
    feltCrimson: 0x8c2329,
    feltDeepRed: 0x63161b,
    feltCream: 0xe6dac1,
    feltOchre: 0xc98b34,
    feltTurquoise: 0x2c8a8c,
    walnutDark: 0x3b2416,
    walnutMid: 0x5c3923,
    walnutLight: 0x7d5133,
    leatherDark: 0x4f2c1a,
    leatherMid: 0x7a4629,
    leatherLight: 0xa3643e,
    gauntletTan: 0x8f5d38,
    bronzeDark: 0x6b4e1e,
    goldInlay: 0xe0b248,
    goldBright: 0xf5d06e,
    ironDark: 0x282b30,
    turquoiseGem: 0x38b8b8,
    amberGlow: 0xffcf6b,
    flameBright: 0xffe896,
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
    shortName: 'carved_eagle_falcon_perch_chest',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.83, y: 0, z: -0.45 }),
        max: Object.freeze({ x: 0.83, y: 1.54, z: 0.45 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'storage_chest',
    interactionType: 'inspect_falconry_chest_and_perch',
    wallAffinity: false,
    surfaceTopY: wy(43),
    storageProfile: Object.freeze({
        slots: 14,
        acceptsTags: Object.freeze(['falconry', 'leather', 'gear', 'curio']),
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_falcon_chest_front', '左侧皮箱开启取物位', [wx(CHEST_CX), 0, wz(62)], [wx(CHEST_CX), wy(26), wz(46)], [wx(CHEST_CX), 0, wz(68)], LID_NODE),
        makeSocket('sock_falcon_perch_front', '右侧猎鹰栖架驯养位', [wx(PERCH_CX), 0, wz(60)], [wx(PERCH_CX), wy(74), wz(36)], [wx(PERCH_CX), 0, wz(66)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LID_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        rangeRad: -1.15,
        speed: 1.8,
        pivot: Object.freeze([wx(CHEST_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'storage_falconry_saddle_chest',
            kind: 'storage',
            socket: 'sock_falcon_chest_front',
            node: LID_NODE,
            at: Object.freeze([wx(CHEST_CX), wy(22), wz(CHEST_CZ)]),
            accepts: Object.freeze(['falconry_glove', 'falcon_hood', 'falcon_whistle', 'lure_pouch', 'leather_jesses']),
            slots: 14,
        }),
        Object.freeze({
            id: 'control_saddle_chest_lid',
            kind: 'control',
            socket: 'sock_falcon_chest_front',
            node: LID_NODE,
            at: Object.freeze([wx(CHEST_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)]),
        }),
        Object.freeze({
            id: 'station_falcon_perch_stand',
            kind: 'station',
            domain: 'falconry',
            socket: 'sock_falcon_perch_front',
            at: Object.freeze([wx(PERCH_CX), wy(79), wz(PERCH_CZ)]),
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

function buildSteppeFeltMatBase(g, isLod1) {
    // Grounded colorful steppe patterned hard-felt rug base (y = 0..2, X = 4..95, Z = 4..53)
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const dxEdge = Math.min(x - ENV_X0, ENV_X1 - x);
            const dzEdge = Math.min(z - ENV_Z0, ENV_Z1 - z);
            const edge = Math.min(dxEdge, dzEdge);

            // Solid-voxel woven cream fringe tabs along left & right ends
            if ((x === ENV_X0 || x === ENV_X1) && (z % 3 === 0)) {
                setPainted(g, x, 0, z, 'plaster', PALETTE.feltCream, 'default');
                setPainted(g, x, 1, z, 'plaster', PALETTE.feltOchre, 'default');
                continue;
            }

            let topHex = PALETTE.feltCrimson;
            if (edge <= 1) {
                topHex = PALETTE.feltDeepRed;
            } else if (edge === 2 || edge === 3) {
                topHex = ((x + z) % 4 < 2) ? PALETTE.feltCream : PALETTE.feltOchre;
            } else if (edge === 4 || edge === 5) {
                topHex = ((x - z + 200) % 6 < 3) ? PALETTE.feltTurquoise : PALETTE.feltDeepRed;
            } else if (!isLod1) {
                // Nomadic diamond/chevron steppe motif across inner felt field
                const cellX = Math.abs(((x - 10) % 14) - 7);
                const cellZ = Math.abs(((z - 10) % 14) - 7);
                const manh = cellX + cellZ;
                if (manh === 5) topHex = PALETTE.feltOchre;
                else if (manh === 3) topHex = PALETTE.feltCream;
                else if (manh <= 1) topHex = PALETTE.feltTurquoise;
            }

            setPainted(g, x, 0, z, 'plaster', PALETTE.feltDeepRed, 'default');
            setPainted(g, x, 1, z, 'plaster', PALETTE.feltCrimson, 'default');
            setPainted(g, x, 2, z, 'plaster', topHex, 'default');
        }
    }
}

function buildSaddleLeatherChestBody(g) {
    // 1. Carved dark-walnut sled runners supporting the saddle chest (y = 3..6)
    fillPaintedBox(g, 11, 3, 14, 16, 6, 44, 'timber', PALETTE.walnutDark);
    fillPaintedBox(g, 44, 3, 14, 49, 6, 44, 'timber', PALETTE.walnutDark);
    fillPaintedBox(g, 11, 5, 16, 49, 6, 42, 'timber', PALETTE.walnutMid);

    // 2. Main saddle-leather chest body (X = 9..51, Z = 13..45, y = 7..31)
    fillPaintedBox(g, 9, 7, 13, 51, 31, 45, 'timber', PALETTE.leatherMid);
    // Hollow interior storage cavity lined in deep crimson steppe felt
    g.clearBox(12, 10, 16, 48, 31, 42);
    fillPaintedBox(g, 12, 9, 16, 48, 9, 42, 'plaster', PALETTE.feltCrimson);
    // Upper walnut lip rim around chest cavity
    fillPaintedBox(g, 10, 31, 14, 50, 31, 15, 'timber', PALETTE.walnutDark);
    fillPaintedBox(g, 10, 31, 43, 50, 31, 44, 'timber', PALETTE.walnutDark);
    fillPaintedBox(g, 10, 31, 15, 11, 31, 43, 'timber', PALETTE.walnutDark);
    fillPaintedBox(g, 49, 31, 15, 50, 31, 43, 'timber', PALETTE.walnutDark);

    // 3. Three vertical riveted iron & gold-inlaid bronze straps wrapping front, back & bottom
    for (const sx of [13, 29, 45]) {
        fillPaintedBox(g, sx, 7, 12, sx + 2, 31, 13, 'metal', PALETTE.ironDark, 'forged_metal');
        fillPaintedBox(g, sx, 7, 45, sx + 2, 31, 46, 'metal', PALETTE.ironDark, 'forged_metal');
        // Chased gold-inlay center stripe & brass rivets along each strap
        for (let y = 9; y <= 29; y += 4) {
            setPainted(g, sx + 1, y, 12, 'metal', PALETTE.goldInlay, 'forged_metal');
            setPainted(g, sx + 1, y, 46, 'metal', PALETTE.goldInlay, 'forged_metal');
        }
    }

    // Horizontal gold-inlaid corner angle brackets & steppe trim along front & back
    fillPaintedBox(g, 9, 7, 12, 51, 8, 13, 'metal', PALETTE.bronzeDark, 'forged_metal');
    fillPaintedBox(g, 9, 7, 45, 51, 8, 46, 'metal', PALETTE.bronzeDark, 'forged_metal');
    fillPaintedBox(g, 9, 29, 45, 51, 30, 46, 'metal', PALETTE.goldInlay, 'forged_metal');
    fillPaintedBox(g, 9, 29, 12, 51, 30, 13, 'metal', PALETTE.goldInlay, 'forged_metal');

    // 4. Front relief-carved gilded-bronze steppe-eagle lockplate with turquoise gem inlay
    fillPaintedBox(g, CHEST_CX - 5, 17, 45, CHEST_CX + 5, 27, 46, 'metal', PALETTE.bronzeDark, 'forged_metal');
    fillPaintedBox(g, CHEST_CX - 4, 19, 46, CHEST_CX + 4, 25, 46, 'metal', PALETTE.goldInlay, 'forged_metal');
    // Spread eagle wings & turquoise centerpiece gem
    fillPaintedBox(g, CHEST_CX - 6, 22, 46, CHEST_CX - 4, 24, 46, 'metal', PALETTE.goldBright, 'forged_metal');
    fillPaintedBox(g, CHEST_CX + 4, 22, 46, CHEST_CX + 6, 24, 46, 'metal', PALETTE.goldBright, 'forged_metal');
    fillPaintedBox(g, CHEST_CX - 1, 21, 46, CHEST_CX + 1, 23, 46, 'tile', PALETTE.turquoiseGem, 'default');

    // Side forged-bronze carrying ring handles (left & right chest ends)
    for (const [hx, dir] of [[8, -1], [52, 1]]) {
        fillPaintedBox(g, hx, 18, CHEST_CZ - 4, hx, 24, CHEST_CZ + 4, 'metal', PALETTE.bronzeDark, 'forged_metal');
        fillPaintedBox(g, hx + dir, 17, CHEST_CZ - 3, hx + dir, 18, CHEST_CZ + 3, 'metal', PALETTE.goldInlay, 'forged_metal');
        fillPaintedBox(g, hx + dir, 18, CHEST_CZ - 3, hx + dir, 22, CHEST_CZ - 3, 'metal', PALETTE.goldInlay, 'forged_metal');
        fillPaintedBox(g, hx + dir, 18, CHEST_CZ + 3, hx + dir, 22, CHEST_CZ + 3, 'metal', PALETTE.goldInlay, 'forged_metal');
    }

    // Rear brass barrel hinge knuckles along top back edge (z = 12, y = 31)
    for (const hx of [14, 30, 46]) {
        fillPaintedBox(g, hx - 1, 30, 12, hx + 1, 31, 12, 'metal', PALETTE.goldBright, 'forged_metal');
    }
}

function buildEagleFalconPerchStand(g, isLod1) {
    // 1. Heavy carved dark-walnut octagonal pedestal & 4 claw-feet (y = 3..15)
    for (let y = 3; y <= 13; y++) {
        const rad = y <= 6 ? 11 : (y <= 10 ? 8 : 6);
        const cut = Math.round(rad * 1.41);
        for (let dz = -rad; dz <= rad; dz++) {
            for (let dx = -rad; dx <= rad; dx++) {
                if (Math.abs(dx) + Math.abs(dz) > cut) continue;
                const isGoldBand = y === 7 || y === 12;
                setPainted(
                    g,
                    PERCH_CX + dx,
                    y,
                    PERCH_CZ + dz,
                    isGoldBand ? 'metal' : 'timber',
                    isGoldBand ? PALETTE.goldInlay : (y % 2 === 0 ? PALETTE.walnutDark : PALETTE.walnutMid),
                    isGoldBand ? 'forged_metal' : 'default',
                );
            }
        }
    }
    // 4 splayed bronze-shod walnut stabilizer feet
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        fillPaintedBox(g, PERCH_CX + sx * 8, 3, PERCH_CZ + sz * 8, PERCH_CX + sx * 11, 6, PERCH_CZ + sz * 11, 'timber', PALETTE.walnutDark);
        fillPaintedBox(g, PERCH_CX + sx * 10, 3, PERCH_CZ + sz * 10, PERCH_CX + sx * 11, 5, PERCH_CZ + sz * 11, 'metal', PALETTE.goldInlay, 'forged_metal');
    }

    // 2. Tall turned dark-walnut vertical perch column (y = 14..73, R = 3.2) with gold-inlay collars
    for (let y = 14; y <= 73; y++) {
        const isRing = y === 22 || y === 42 || y === 62 || y === 71;
        const r = isRing ? 3.8 : 3.0;
        for (let dz = -4; dz <= 4; dz++) {
            for (let dx = -4; dx <= 4; dx++) {
                if (Math.hypot(dx, dz) <= r) {
                    setPainted(
                        g,
                        PERCH_CX + dx,
                        y,
                        PERCH_CZ + dz,
                        isRing ? 'metal' : 'timber',
                        isRing ? PALETTE.goldInlay : (y % 5 === 0 ? PALETTE.walnutLight : PALETTE.walnutMid),
                        isRing ? 'forged_metal' : 'default',
                    );
                }
            }
        }
    }

    // 3. Brass falcon-leash swivel ring mounted on front of column (y = 48..54)
    fillPaintedBox(g, PERCH_CX - 1, 51, PERCH_CZ + 3, PERCH_CX + 1, 53, PERCH_CZ + 5, 'metal', PALETTE.bronzeDark, 'forged_metal');
    for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d >= 1.8 && d <= 3.1) {
                setPainted(g, PERCH_CX + dx, 49 + dy, PERCH_CZ + 5, 'metal', PALETTE.goldBright, 'forged_metal');
            }
        }
    }

    // 4. Sculpted stiff stitched leather falconry gauntlet hanging on left bronze peg (x = 62..70, y = 39..55)
    fillPaintedBox(g, PERCH_CX - 8, 53, PERCH_CZ - 1, PERCH_CX - 3, 55, PERCH_CZ + 1, 'metal', PALETTE.goldInlay, 'forged_metal');
    // Gauntlet wide flared cuff (y = 46..54) + stitched hand & thumb (y = 39..45)
    fillPaintedBox(g, 62, 46, PERCH_CZ - 2, 68, 53, PERCH_CZ + 2, 'timber', PALETTE.gauntletTan);
    fillPaintedBox(g, 63, 40, PERCH_CZ - 2, 67, 45, PERCH_CZ + 2, 'timber', PALETTE.leatherMid);
    fillPaintedBox(g, 68, 42, PERCH_CZ - 1, 70, 45, PERCH_CZ + 1, 'timber', PALETTE.leatherLight);
    // Decorative crimson felt cuff trim & brass lacing studs on gauntlet
    fillPaintedBox(g, 62, 52, PERCH_CZ - 2, 68, 53, PERCH_CZ + 2, 'plaster', PALETTE.feltCrimson);
    setPainted(g, 65, 49, PERCH_CZ + 2, 'metal', PALETTE.goldInlay, 'forged_metal');
    setPainted(g, 65, 49, PERCH_CZ - 2, 'metal', PALETTE.goldInlay, 'forged_metal');

    // 5. T-Shaped Anti-Slip Leather-Wrapped Horizontal Falcon Perch Crossbar (x = 58..90, y = 73..79)
    // Heavy carved walnut saddle-bracket joining column to crossbar
    fillPaintedBox(g, PERCH_CX - 8, 70, PERCH_CZ - 3, PERCH_CX + 8, 74, PERCH_CZ + 3, 'timber', PALETTE.walnutDark);
    fillPaintedBox(g, PERCH_CX - 6, 71, PERCH_CZ - 4, PERCH_CX + 6, 73, PERCH_CZ + 4, 'metal', PALETTE.goldInlay, 'forged_metal');

    // Cylindrical leather-wrapped perch beam (x = 58..90, cy = 76, cz = PERCH_CZ, r = 3.2)
    for (let x = 58; x <= 90; x++) {
        const isWrapSeam = (x % 4 === 0);
        const isEndCollar = x <= 60 || x >= 88;
        for (let dy = -3; dy <= 3; dy++) {
            for (let dz = -3; dz <= 3; dz++) {
                if (Math.hypot(dy, dz) <= 3.2) {
                    if (isEndCollar) {
                        setPainted(g, x, 76 + dy, PERCH_CZ + dz, 'metal', PALETTE.goldInlay, 'forged_metal');
                    } else {
                        const hex = isWrapSeam ? PALETTE.leatherDark : ((x + dy + dz) % 2 === 0 ? PALETTE.leatherMid : PALETTE.leatherLight);
                        setPainted(g, x, 76 + dy, PERCH_CZ + dz, 'timber', hex, 'default');
                    }
                }
            }
        }
    }

    // 6. Sculpted Gold-Inlaid Carved Eagle-Head Finials at BOTH ends of T-bar (x = 53..57 & x = 91..95)
    for (const dir of [-1, 1]) {
        const baseX = dir < 0 ? 57 : 91;
        // Feathered walnut eagle neck & crest (y = 74..83)
        fillPaintedBox(g, baseX, 74, PERCH_CZ - 2, baseX + dir * 2, 82, PERCH_CZ + 2, 'timber', PALETTE.walnutDark);
        fillPaintedBox(g, baseX + dir, 82, PERCH_CZ - 1, baseX + dir * 2, 84, PERCH_CZ + 1, 'metal', PALETTE.goldInlay, 'forged_metal');
        // Hooked burnished-gold eagle beak curving outward & slightly down
        fillPaintedBox(g, baseX + dir * 3, 77, PERCH_CZ - 1, baseX + dir * 4, 80, PERCH_CZ + 1, 'metal', PALETTE.goldBright, 'forged_metal');
        setPainted(g, baseX + dir * 4, 76, PERCH_CZ, 'metal', PALETTE.goldInlay, 'forged_metal');
        // Gleaming turquoise eagle eyes on both sides of each head
        setPainted(g, baseX + dir * 2, 80, PERCH_CZ + 2, 'tile', PALETTE.turquoiseGem, 'default');
        setPainted(g, baseX + dir * 2, 80, PERCH_CZ - 2, 'tile', PALETTE.turquoiseGem, 'default');

        // Hanging brass wind-bell ornaments suspended beneath each crossbar end (y = 66..73)
        if (!isLod1) {
            const bellX = baseX - dir * 3;
            fillPaintedBox(g, bellX, 70, PERCH_CZ, bellX, 73, PERCH_CZ, 'metal', PALETTE.bronzeDark, 'forged_metal');
            fillPaintedBox(g, bellX - 1, 67, PERCH_CZ - 1, bellX + 1, 69, PERCH_CZ + 1, 'metal', PALETTE.goldBright, 'forged_metal');
            setPainted(g, bellX, 66, PERCH_CZ, 'metal', PALETTE.goldInlay, 'forged_metal');
        }
    }
}

function buildSteppeBronzeWindLantern(g) {
    // Pierced bronze steppe wind-lantern standing beside the perch at (lx = 83, lz = 45, y = 3..34)
    const lx = 83;
    const lz = 45;

    // Low carved walnut & bronze octagonal lantern stand (y = 3..8)
    for (let y = 3; y <= 8; y++) {
        const rad = y <= 5 ? 6 : 5;
        for (let dz = -rad; dz <= rad; dz++) {
            for (let dx = -rad; dx <= rad; dx++) {
                if (Math.abs(dx) + Math.abs(dz) > rad + 3) continue;
                const isMetal = y >= 6;
                setPainted(
                    g,
                    lx + dx,
                    y,
                    lz + dz,
                    isMetal ? 'metal' : 'timber',
                    isMetal ? (y === 8 ? PALETTE.goldInlay : PALETTE.bronzeDark) : PALETTE.walnutDark,
                    isMetal ? 'forged_metal' : 'default',
                );
            }
        }
    }

    // 4 slender bronze corner pillars framing open wind-lantern chamber (y = 9..23)
    for (const [px, pz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
        fillPaintedBox(g, lx + px, 9, lz + pz, lx + px, 23, lz + pz, 'metal', PALETTE.bronzeDark, 'forged_metal');
    }
    // Mid-height pierced bronze gallery filigree band
    for (let d = -4; d <= 4; d += 2) {
        setPainted(g, lx + d, 10, lz + 4, 'metal', PALETTE.goldInlay, 'forged_metal');
        setPainted(g, lx + d, 10, lz - 4, 'metal', PALETTE.goldInlay, 'forged_metal');
        setPainted(g, lx + 4, 10, lz + d, 'metal', PALETTE.goldInlay, 'forged_metal');
        setPainted(g, lx - 4, 10, lz + d, 'metal', PALETTE.goldInlay, 'forged_metal');
    }

    // Bright warm-amber emissive lantern core (5x11x5 >> 2x2x2, visible 360 degrees at night!)
    fillPaintedBox(g, lx - 2, 11, lz - 2, lx + 2, 21, lz + 2, 'tile', PALETTE.amberGlow, 'emissive_glow');
    fillPaintedBox(g, lx - 1, 13, lz - 1, lx + 1, 19, lz + 1, 'tile', PALETTE.flameBright, 'emissive_glow');

    // Stepped domed pierced-bronze & gold steppe lantern cap (y = 23..30)
    for (let y = 23; y <= 30; y++) {
        const rad = y <= 24 ? 5 : (y <= 26 ? 4 : (y <= 28 ? 3 : 2));
        for (let dz = -rad; dz <= rad; dz++) {
            for (let dx = -rad; dx <= rad; dx++) {
                if (Math.abs(dx) + Math.abs(dz) > rad + 2) continue;
                const hex = (y === 24 || y === 29) ? PALETTE.goldInlay : PALETTE.bronzeDark;
                setPainted(g, lx + dx, y, lz + dz, 'metal', hex, 'forged_metal');
            }
        }
    }
    // Top carrying ring finial (y = 31..34)
    fillPaintedBox(g, lx - 1, 31, lz, lx + 1, 31, lz, 'metal', PALETTE.goldBright, 'forged_metal');
    fillPaintedBox(g, lx - 1, 32, lz, lx - 1, 33, lz, 'metal', PALETTE.goldInlay, 'forged_metal');
    fillPaintedBox(g, lx + 1, 32, lz, lx + 1, 33, lz, 'metal', PALETTE.goldInlay, 'forged_metal');
    fillPaintedBox(g, lx - 1, 34, lz, lx + 1, 34, lz, 'metal', PALETTE.goldBright, 'forged_metal');
}

function buildArchedChestLidGrid() {
    // Arched barrel-vault oxhide saddle-chest lid: 43x11x33 (matches chest X = 9..51, Z = 13..45)
    const sg = new VoxelCraftGrid(43, 11, 33, { voxelSizeMeters: VS });
    const cz = 16; // midpoint of z = 0..32

    for (let x = 0; x < 43; x++) {
        const isStrap = (x >= 4 && x <= 6) || (x >= 20 && x <= 22) || (x >= 36 && x <= 38);
        const isEndTrim = x === 0 || x === 42;
        for (let z = 0; z < 33; z++) {
            const normZ = (z - cz) / 16.5;
            const archTop = Math.round(2 + Math.sqrt(Math.max(0, 1 - normZ * normZ)) * 8.2);
            for (let y = 0; y <= archTop; y++) {
                // Keep underside slightly hollowed out except perimeter rim
                if (y <= archTop - 3 && x >= 3 && x <= 39 && z >= 3 && z <= 29) continue;
                if (isStrap) {
                    const isGoldLine = x === 5 || x === 21 || x === 37;
                    setPainted(sg, x, y, z, 'metal', isGoldLine ? PALETTE.goldInlay : PALETTE.ironDark, 'forged_metal');
                } else if (isEndTrim && y <= 2) {
                    setPainted(sg, x, y, z, 'metal', PALETTE.bronzeDark, 'forged_metal');
                } else {
                    const hex = y === 0 ? PALETTE.walnutDark : ((x + z) % 3 === 0 ? PALETTE.leatherDark : PALETTE.leatherMid);
                    setPainted(sg, x, y, z, 'timber', hex, 'default');
                }
            }
        }
    }

    // Front gilded-bronze hasp clasp lip at z = 32, center x = 21
    fillPaintedBox(sg, 19, 0, 32, 23, 3, 32, 'metal', PALETTE.goldBright, 'forged_metal');
    setPainted(sg, 21, 1, 32, 'tile', PALETTE.turquoiseGem, 'default');

    return sg;
}

function attachHingedLidChild(parentHandle, nodeName, subGrid, worldPivot, shiftZ, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.62,
        metalness: 0.38,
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

    buildSteppeFeltMatBase(g, isLod1);
    buildSaddleLeatherChestBody(g);
    buildEagleFalconPerchStand(g, isLod1);
    buildSteppeBronzeWindLantern(g);

    const lidGrid = buildArchedChestLidGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lidGrid, LID_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.66,
        metalness: 0.36,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Rear-hinged arched saddle-chest lid aligned flush at (wx(CHEST_CX), wy(32), wz(13.5)) (ZERO double offset)
    attachHingedLidChild(
        handle,
        LID_NODE,
        lidGrid,
        [wx(CHEST_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)],
        +(16.0 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
