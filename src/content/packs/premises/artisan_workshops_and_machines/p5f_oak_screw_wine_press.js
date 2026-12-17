/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_oak_screw_wine_press.js
 * Phase 5 (Wave P5B06) Artisan Machine Upgrade:
 * `c11_mch_oak_screw_wine_press` (橡木螺旋榨机 / Slatted Oak-Basket Screw Wine Press).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_oak_screw_wine_press';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c11_mch_oak_screw_wine_press',
    name: '橡木螺旋榨机',
    nameEn: 'Slatted Oak-Basket Screw Wine Press',
    lore: '四立柱老橡木龙门架配厚重青石导流底盘，黑铁箍圆木板条榨篮盛满紫红葡萄果渣，转动黄铜大螺纹立柱与十字横推压杠即可压榨清甜原汁汇入橡木桶。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    actionId: 'press_grape_must_in_oak_cage',
    tags: Object.freeze(['premises', 'workshop', 'winemaking', 'wine_press', 'brewing']),
});

const VS = 0.02;
const GRID_W = 80;
const GRID_H = 94;
const GRID_D = 76;

// Exact occupied footprint envelope: X = 4..75 (1.44m), Z = 4..71 (1.36m)
const ENV_X0 = 4;
const ENV_X1 = 75;
const ENV_Z0 = 4;
const ENV_Z1 = 71;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 40.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 38.0

const PRESS_X = 34;
const PRESS_Z = 32;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const TURN_BAR_NODE = 'press_cross_turning_bar';

const PALETTE = Object.freeze({
    stoneDark: 0x464b52,
    stoneMid: 0x616873,
    stoneLight: 0x808894,
    stoneJoint: 0x31353b,
    oakDark: 0x472f1f,
    oakMid: 0x6e4a2f,
    oakLight: 0x946a45,
    oakPale: 0xb58a5e,
    ironDark: 0x24282e,
    ironMid: 0x3d434d,
    ironLight: 0x5c6473,
    brassGold: 0xd6a642,
    brassDeep: 0x8f6b24,
    copperDark: 0x8c4d2e,
    copperMid: 0xb86c42,
    pomaceDark: 0x4a192c,
    pomaceWine: 0x6e2440,
    grapePurple: 0x592659,
    grapeBloom: 0x7d3c7a,
    mustRuby: 0x7a1c30,
    stemWood: 0x59422b,
    amberGlow: 0xffd275,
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
    shortName: 'oak_screw_wine_press',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.72, y: 0, z: -0.68 }),
        max: Object.freeze({ x: 0.72, y: 1.84, z: 0.68 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'workbench_anvil',
    interactionType: 'press_grape_must_in_oak_cage',
    wallAffinity: false,
    surfaceTopY: wy(26),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(65), z: wz(32), hx: 0.14, hz: 0.24 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_wine_press_operator', '前侧榨汁排嘴与接汁木桶位', [wx(34), 0, wz(78)], [wx(34), wy(22), wz(60)], [wx(34), 0, wz(82)]),
        makeSocket('sock_wine_press_assistant', '后侧装填葡萄果渣工位', [wx(34), 0, wz(-4)], [wx(34), wy(36), wz(16)], [wx(34), 0, wz(-8)]),
        makeSocket('sock_wine_press_turnbar', '顶部十字横推压杠操控位', [wx(56), 0, wz(32)], [wx(50), wy(81), wz(32)], [wx(60), 0, wz(32)], TURN_BAR_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: TURN_BAR_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.75,
        pivot: Object.freeze([wx(PRESS_X), wy(81), wz(PRESS_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_oak_wine_press',
            kind: 'station',
            domain: 'winemaking',
            socket: 'sock_wine_press_operator',
            at: Object.freeze([wx(PRESS_X), wy(38), wz(PRESS_Z)]),
        }),
        Object.freeze({
            id: 'surface_grape_harvest_crate',
            kind: 'surface',
            socket: 'sock_wine_press_assistant',
            at: Object.freeze([wx(65), wy(26), wz(32)]),
            clearanceM: Object.freeze([0.32, 0.34, 0.52]),
            accepts: Object.freeze(['grape_basket', 'wine_jug', 'must_bucket']),
        }),
        Object.freeze({
            id: 'control_press_cross_bar',
            kind: 'control',
            socket: 'sock_wine_press_turnbar',
            node: TURN_BAR_NODE,
            at: Object.freeze([wx(PRESS_X), wy(81), wz(PRESS_Z)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setPainted(g, x, y, z, surface, baseHex, mat = 'default') {
    if (x < 0 || y < 0 || z < 0 || x >= g.dimX || y >= g.dimY || z >= g.dimZ) return;
    const col = paint(surface, baseHex)(x, y, z);
    g.set(x, y, z, col, mat);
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

function buildDressedStonePlinth(g, isLod1) {
    for (let y = 0; y <= 3; y++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            for (let x = ENV_X0; x <= ENV_X1; x++) {
                const isEdge = x === ENV_X0 || x === ENV_X1 || z === ENV_Z0 || z === ENV_Z1;
                if (y === 3 && isEdge && (x + z) % 3 === 0) continue;
                const seamX = (x - ENV_X0) % 8 === 0;
                const seamZ = (z - ENV_Z0 + (Math.floor((x - ENV_X0) / 8) % 2) * 4) % 8 === 0;
                const isJoint = !isLod1 && y === 3 && (seamX || seamZ);
                const hex = isJoint
                    ? PALETTE.stoneJoint
                    : ((Math.floor((x - ENV_X0) / 8) + Math.floor((z - ENV_Z0) / 8)) % 2 === 0
                        ? PALETTE.stoneMid
                        : PALETTE.stoneDark);
                setPainted(g, x, y, z, 'ashlar', hex, 'default');
            }
        }
    }
}

function buildOakFourPostFrame(g, isLod1) {
    // Heavy oak trestle sleepers on stone plinth (y = 4..17)
    fillPaintedBox(g, 13, 4, 12, 19, 17, 52, 'timber', PALETTE.oakDark);
    fillPaintedBox(g, 49, 4, 12, 55, 17, 52, 'timber', PALETTE.oakDark);
    fillPaintedBox(g, 19, 4, 13, 49, 17, 18, 'timber', PALETTE.oakMid);
    fillPaintedBox(g, 19, 4, 46, 49, 17, 51, 'timber', PALETTE.oakMid);
    // Solid oak sub-bed deck under the carved stone catch basin
    fillPaintedBox(g, 17, 13, 16, 51, 17, 48, 'timber', PALETTE.oakDark);

    // Four massive aged oak vertical corner posts (y = 4..75)
    const posts = [
        [14, 18, 13, 17],
        [50, 54, 13, 17],
        [14, 18, 47, 51],
        [50, 54, 47, 51],
    ];
    for (const [px0, px1, pz0, pz1] of posts) {
        fillPaintedBox(g, px0, 4, pz0, px1, 75, pz1, 'timber', PALETTE.oakMid);
        // Forged-iron reinforcement collar straps & corner bolts
        for (const sy of [16, 40, 64, 73]) {
            fillPaintedBox(g, px0 - 1, sy, pz0 - 1, px1 + 1, sy + 1, pz1 + 1, 'metal', PALETTE.ironDark, 'forged_metal');
        }
        // Forged-iron base anchor brackets bolted into stone plinth
        fillPaintedBox(g, px0 - 1, 4, pz0 - 1, px1 + 1, 6, pz1 + 1, 'metal', PALETTE.ironMid, 'forged_metal');
    }

    // Longitudinal upper oak tie-beams connecting front & rear posts (y = 66..74)
    fillPaintedBox(g, 13, 66, 12, 19, 74, 52, 'timber', PALETTE.oakDark);
    fillPaintedBox(g, 49, 66, 12, 55, 74, 52, 'timber', PALETTE.oakDark);

    // Transverse front & rear tie-rails (y = 67..73)
    fillPaintedBox(g, 19, 68, 13, 49, 73, 17, 'timber', PALETTE.oakMid);
    fillPaintedBox(g, 19, 68, 47, 49, 73, 51, 'timber', PALETTE.oakMid);

    // Massive central oak headbeam carrying the brass screw nut (y = 65..75)
    fillPaintedBox(g, 12, 65, PRESS_Z - 5, 56, 75, PRESS_Z + 5, 'timber', PALETTE.oakDark);
    // Forged-iron reinforcement straps hugging the central headbeam
    for (const bx of [21, 47]) {
        fillPaintedBox(g, bx, 64, PRESS_Z - 6, bx + 1, 76, PRESS_Z + 6, 'metal', PALETTE.ironMid, 'forged_metal');
    }

    // Diagonal oak knee braces under the upper side beams
    if (!isLod1) {
        for (let step = 0; step <= 6; step++) {
            const by = 59 + step;
            fillPaintedBox(g, 15, by, 18 + step, 17, by + 1, 19 + step, 'timber', PALETTE.oakLight);
            fillPaintedBox(g, 15, by, 45 - step, 17, by + 1, 46 - step, 'timber', PALETTE.oakLight);
            fillPaintedBox(g, 51, by, 18 + step, 53, by + 1, 19 + step, 'timber', PALETTE.oakLight);
            fillPaintedBox(g, 51, by, 45 - step, 53, by + 1, 46 - step, 'timber', PALETTE.oakLight);
        }
    }

    // Heavy machined brass nut housing embedded in central oak headbeam (y = 64..77)
    fillPaintedBox(g, PRESS_X - 5, 64, PRESS_Z - 5, PRESS_X + 5, 77, PRESS_Z + 5, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, PRESS_X - 4, 76, PRESS_Z - 4, PRESS_X + 4, 78, PRESS_Z + 4, 'metal', PALETTE.brassGold, 'forged_metal');
}

function buildStoneCatchBasinAndSpout(g) {
    // Thick carved bluestone juice-draining press bed (y = 18..26)
    fillPaintedBox(g, 17, 18, 16, 51, 26, 48, 'ashlar', PALETTE.stoneMid);
    // Recessed dry drainage gutter channel around central pressing island
    g.clearBox(20, 21, 19, 48, 27, 45);
    // Highlighted stone rim coping
    fillPaintedBox(g, 17, 26, 16, 51, 26, 19, 'ashlar', PALETTE.stoneLight);
    fillPaintedBox(g, 17, 26, 45, 51, 26, 48, 'ashlar', PALETTE.stoneLight);
    fillPaintedBox(g, 17, 26, 19, 20, 26, 45, 'ashlar', PALETTE.stoneLight);
    fillPaintedBox(g, 48, 26, 19, 51, 26, 45, 'ashlar', PALETTE.stoneLight);

    // Central raised stone pressing island (y = 21..24)
    fillPaintedBox(g, PRESS_X - 11, 21, PRESS_Z - 11, PRESS_X + 11, 24, PRESS_Z + 11, 'ashlar', PALETTE.stoneDark);
    // Wine-stained groove tint on the dry drainage floor
    fillPaintedBox(g, 20, 20, 19, 48, 20, 45, 'ashlar', PALETTE.stoneDark);

    // Carved bluestone front pouring spout projecting over the oak must-catch barrel (z = 48..57)
    fillPaintedBox(g, PRESS_X - 4, 19, 48, PRESS_X + 4, 24, 57, 'ashlar', PALETTE.stoneLight);
    // Carve open dry U-channel through front rim and spout
    g.clearBox(PRESS_X - 2, 21, 45, PRESS_X + 2, 27, 57);
    // Dark ruby grape-must stain streak along dry spout floor (pure solid stone voxel)
    fillPaintedBox(g, PRESS_X - 1, 20, 46, PRESS_X + 1, 20, 57, 'ashlar', PALETTE.pomaceDark);
}

function buildSlattedBasketAndPomace(g, isLod1) {
    const bR = 11.2;
    for (let dx = -12; dx <= 12; dx++) {
        for (let dz = -12; dz <= 12; dz++) {
            const d = Math.hypot(dx, dz);
            const vx = PRESS_X + dx;
            const vz = PRESS_Z + dz;

            // Slatted oak staves around perimeter (y = 25..49)
            if (d <= bR && d >= bR - 2.1) {
                const seg = Math.round((Math.atan2(dz, dx) + Math.PI) * 9);
                if (seg % 2 === 0 || isLod1) {
                    for (let y = 25; y <= 49; y++) {
                        const tone = (seg % 4 === 0) ? PALETTE.oakLight : PALETTE.oakMid;
                        setPainted(g, vx, y, vz, 'timber', tone, 'default');
                    }
                }
            } else if (d < bR - 2.1) {
                // Crushed purple-red grape pomace cake filling the slatted basket (y = 25..43)
                for (let y = 25; y <= 43; y++) {
                    const m = (vx * 7 + y * 13 + vz * 11) & 3;
                    const hex = m === 0 ? PALETTE.grapePurple : (m === 1 ? PALETTE.pomaceWine : PALETTE.pomaceDark);
                    setPainted(g, vx, y, vz, 'plaster', hex, 'default');
                }
                // Thick hardwood circular pressing platen disc atop the pomace (y = 44..47)
                if (d <= bR - 2.4) {
                    for (let y = 44; y <= 47; y++) {
                        setPainted(g, vx, y, vz, 'timber', PALETTE.oakPale, 'default');
                    }
                }
            }

            // Three riveted forged-black-iron barrel hoops wrapping the basket
            if (d <= bR + 1.0 && d >= bR - 0.7) {
                for (const hy of [28, 37, 46]) {
                    setPainted(g, vx, hy, vz, 'metal', PALETTE.ironDark, 'forged_metal');
                    setPainted(g, vx, hy + 1, vz, 'metal', PALETTE.ironMid, 'forged_metal');
                }
            }
        }
    }

    // Iron tension bolt lugs on left & right of the 3 basket hoops
    for (const hy of [28, 37, 46]) {
        fillPaintedBox(g, PRESS_X - 13, hy, PRESS_Z - 1, PRESS_X - 11, hy + 1, PRESS_Z + 1, 'metal', PALETTE.ironLight, 'forged_metal');
        fillPaintedBox(g, PRESS_X + 11, hy, PRESS_Z - 1, PRESS_X + 13, hy + 1, PRESS_Z + 1, 'metal', PALETTE.ironLight, 'forged_metal');
    }

    // Stacked oak press-crib thrust blocks transferring load from brass screw to platen (y = 48..53)
    fillPaintedBox(g, PRESS_X - 7, 48, PRESS_Z - 3, PRESS_X + 7, 50, PRESS_Z + 3, 'timber', PALETTE.oakDark);
    fillPaintedBox(g, PRESS_X - 4, 51, PRESS_Z - 6, PRESS_X + 4, 53, PRESS_Z + 6, 'timber', PALETTE.oakMid);
    // Forged-iron thrust bearing plate atop crib blocks
    fillPaintedBox(g, PRESS_X - 4, 54, PRESS_Z - 4, PRESS_X + 4, 55, PRESS_Z + 4, 'metal', PALETTE.ironMid, 'forged_metal');
}

function buildBrassThreadedScrewColumn(g) {
    // Thick central brass threaded screw shaft rising from thrust plate (y = 55) through headbeam to finial (y = 90)
    for (let y = 55; y <= 88; y++) {
        const threadPhase = y % 3;
        const r = threadPhase === 0 ? 3.4 : 2.5;
        const hex = threadPhase === 0 ? PALETTE.brassGold : PALETTE.brassDeep;
        for (let dx = -4; dx <= 4; dx++) {
            for (let dz = -4; dz <= 4; dz++) {
                const d = Math.hypot(dx, dz);
                if (d <= r) {
                    const vx = PRESS_X + dx;
                    const vz = PRESS_Z + dz;
                    setPainted(g, vx, y, vz, 'metal', hex, 'forged_metal');
                }
            }
        }
    }
    // Machined brass top cap nut & domed finial (y = 89..91)
    fillPaintedBox(g, PRESS_X - 3, 89, PRESS_Z - 3, PRESS_X + 3, 90, PRESS_Z + 3, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, PRESS_X - 2, 91, PRESS_Z - 2, PRESS_X + 2, 91, PRESS_Z + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
}

function buildMustCatchBarrelAndProps(g, isLod1) {
    // 1. Small coopered oak must-catch barrel directly beneath front spout (cx = 34, cz = 60, y = 4..19)
    const bx = PRESS_X;
    const bz = 60;
    for (let y = 4; y <= 19; y++) {
        const bulge = Math.sin(((y - 4) / 15) * Math.PI) * 0.8;
        const outerR = 6.2 + bulge;
        const innerR = outerR - 1.5;
        const isHoop = y === 6 || y === 12 || y === 17;
        for (let dx = -7; dx <= 7; dx++) {
            for (let dz = -7; dz <= 7; dz++) {
                const d = Math.hypot(dx, dz);
                const vx = bx + dx;
                const vz = bz + dz;
                if (d <= outerR && d >= innerR) {
                    if (isHoop) {
                        setPainted(g, vx, y, vz, 'metal', PALETTE.ironDark, 'forged_metal');
                    } else {
                        const staveTone = (Math.round(Math.atan2(dz, dx) * 6) % 2 === 0) ? PALETTE.oakMid : PALETTE.oakLight;
                        setPainted(g, vx, y, vz, 'timber', staveTone, 'default');
                    }
                } else if (d < innerR && y <= 15) {
                    // Solid-voxel barrel floor + deep-ruby grape must surface (zero fluid channel)
                    const hex = y >= 14 ? PALETTE.mustRuby : PALETTE.oakDark;
                    setPainted(g, vx, y, vz, 'plaster', hex, 'default');
                }
            }
        }
    }

    // 2. Right-side hardwood grape harvest crate & stacked solid-voxel grape clusters (x = 58..72, z = 18..46, y = 4..32)
    for (const [lx, lz] of [[59, 19], [70, 19], [59, 44], [70, 44]]) {
        fillPaintedBox(g, lx, 4, lz, lx + 1, 16, lz + 1, 'timber', PALETTE.oakDark);
    }
    fillPaintedBox(g, 58, 15, 18, 72, 17, 46, 'timber', PALETTE.oakMid);
    // Open slatted grape harvest box atop rack (y = 18..26)
    fillPaintedBox(g, 59, 18, 20, 71, 26, 44, 'timber', PALETTE.oakLight);
    g.clearBox(61, 20, 22, 69, 27, 42);
    // Corner iron straps on harvest crate
    fillPaintedBox(g, 59, 22, 20, 71, 22, 20, 'metal', PALETTE.ironMid, 'forged_metal');
    fillPaintedBox(g, 59, 22, 44, 71, 22, 44, 'metal', PALETTE.ironMid, 'forged_metal');
    // Heaped solid-voxel purple grape clusters inside harvest box (y = 20..31)
    for (let z = 22; z <= 42; z++) {
        for (let x = 61; x <= 69; x++) {
            const dist = Math.hypot((x - 65) / 4.2, (z - 32) / 10.2);
            const moundH = Math.max(22, Math.round(30 - dist * 5.2 + ((x * 5 + z * 7) % 3) * 0.6));
            for (let y = 20; y <= moundH; y++) {
                const m = (x * 3 + y * 5 + z * 7) % 4;
                const hex = m === 0 ? PALETTE.grapeBloom : (m === 1 ? PALETTE.grapePurple : (m === 2 ? PALETTE.pomaceWine : PALETTE.pomaceDark));
                setPainted(g, x, y, z, 'plaster', hex, 'default');
            }
        }
    }
    // Woody grape bunch stems peeking on top of the mound
    if (!isLod1) {
        fillPaintedBox(g, 64, 30, 28, 65, 32, 29, 'timber', PALETTE.stemWood);
        fillPaintedBox(g, 65, 30, 36, 66, 32, 37, 'timber', PALETTE.stemWood);
    }

    // 3. Front-left hammered-copper wine pitcher on a low oak coaster block (x = 10..19, z = 56..65, y = 4..18)
    fillPaintedBox(g, 10, 4, 56, 19, 6, 65, 'timber', PALETTE.oakDark);
    const jx = 14;
    const jz = 60;
    for (let y = 7; y <= 17; y++) {
        const r = y <= 13 ? 3.2 - Math.abs(y - 10) * 0.28 : (y <= 15 ? 1.8 : 2.3);
        for (let dx = -4; dx <= 4; dx++) {
            for (let dz = -4; dz <= 4; dz++) {
                if (Math.hypot(dx, dz) <= r) {
                    const hex = y === 10 || y === 17 ? PALETTE.copperDark : PALETTE.copperMid;
                    setPainted(g, jx + dx, y, jz + dz, 'metal', hex, 'forged_metal');
                }
            }
        }
    }
    // Curved pitcher handle
    fillPaintedBox(g, jx - 5, 10, jz, jx - 4, 15, jz, 'metal', PALETTE.copperDark, 'forged_metal');
    fillPaintedBox(g, jx - 4, 15, jz, jx - 2, 15, jz, 'metal', PALETTE.copperDark, 'forged_metal');
    fillPaintedBox(g, jx - 4, 10, jz, jx - 3, 10, jz, 'metal', PALETTE.copperDark, 'forged_metal');
}

function buildWorkshopLantern(g) {
    // Forged-iron post-top lantern crane rising cleanly from front-left oak post (16, 75, 49)
    fillPaintedBox(g, 15, 75, 48, 17, 86, 50, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, 11, 85, 49, 16, 86, 51, 'metal', PALETTE.ironMid, 'forged_metal');
    fillPaintedBox(g, 10, 85, 50, 12, 86, 54, 'metal', PALETTE.ironMid, 'forged_metal');
    // Stepped hammered-copper lantern roof cap (y = 82..84)
    fillPaintedBox(g, 9, 82, 51, 13, 83, 55, 'metal', PALETTE.copperMid, 'forged_metal');
    fillPaintedBox(g, 10, 84, 52, 12, 84, 54, 'metal', PALETTE.copperDark, 'forged_metal');
    // Warm amber emissive lantern core (3x4x3 >= 2x2x2, open on all 4 sides for 360-degree night visibility)
    fillPaintedBox(g, 10, 78, 52, 12, 81, 54, 'tile', PALETTE.amberGlow, 'emissive_glow');
    // Forged-iron bottom tray & corner ribs
    fillPaintedBox(g, 9, 77, 51, 13, 77, 55, 'metal', PALETTE.ironDark, 'forged_metal');
    for (const [rx, rz] of [[9, 51], [13, 51], [9, 55], [13, 55]]) {
        fillPaintedBox(g, rx, 78, rz, rx, 81, rz, 'metal', PALETTE.ironDark, 'forged_metal');
    }
}

function buildCrossTurningBarGrid() {
    // 4-arm hardwood cross push-bar + machined brass capstan hub centered symmetrically in 41x5x41
    const sg = new VoxelCraftGrid(41, 5, 41, { voxelSizeMeters: VS });
    const cx = 20;
    const cy = 2;
    const cz = 20;

    // Central octagonal brass capstan hub collar gripping the threaded screw (y = 0..4)
    for (let y = 0; y <= 4; y++) {
        for (let dx = -5; dx <= 5; dx++) {
            for (let dz = -5; dz <= 5; dz++) {
                if (Math.hypot(dx, dz) <= 5.1) {
                    const hex = (y === 0 || y === 4) ? PALETTE.brassDeep : PALETTE.brassGold;
                    setPainted(sg, cx + dx, y, cz + dz, 'metal', hex, 'forged_metal');
                }
            }
        }
    }

    // Four sturdy beechwood horizontal push-bar arms (+/-X and +/-Z) with iron ferrules & turned grips
    for (let arm = 5; arm <= 18; arm++) {
        const isFerrule = arm === 6 || arm === 15;
        const isGrip = arm >= 16;
        const mat = isFerrule ? 'forged_metal' : 'default';
        const surf = isFerrule ? 'metal' : 'timber';
        const hex = isFerrule ? PALETTE.ironDark : (isGrip ? PALETTE.oakPale : PALETTE.oakLight);

        for (let dy = -1; dy <= 1; dy++) {
            for (let dt = -1; dt <= 1; dt++) {
                setPainted(sg, cx + arm, cy + dy, cz + dt, surf, hex, mat);
                setPainted(sg, cx - arm, cy + dy, cz + dt, surf, hex, mat);
                setPainted(sg, cx + dt, cy + dy, cz + arm, surf, hex, mat);
                setPainted(sg, cx + dt, cy + dy, cz - arm, surf, hex, mat);
            }
        }
    }

    // Brass end-cap knobs on all 4 arm tips
    for (const [tx, tz] of [[cx + 19, cz], [cx - 19, cz], [cx, cz + 19], [cx, cz - 19]]) {
        setPainted(sg, tx, cy, tz, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.45,
        metalness: 0.62,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 1; i < pos.length; i += 3) {
                pos[i] -= pivotLocalY;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y - pivotLocalY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y - pivotLocalY).toFixed(5);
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

    buildDressedStonePlinth(g, isLod1);
    buildOakFourPostFrame(g, isLod1);
    buildStoneCatchBasinAndSpout(g);
    buildSlattedBasketAndPomace(g, isLod1);
    buildBrassThreadedScrewColumn(g);
    buildMustCatchBarrelAndProps(g, isLod1);
    buildWorkshopLantern(g);

    const turnBarGrid = buildCrossTurningBarGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(turnBarGrid, TURN_BAR_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.34,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Pivot-centered kinetic attachment (ZERO double offset)
    attachKineticChild(
        handle,
        TURN_BAR_NODE,
        turnBarGrid,
        [wx(PRESS_X), wy(81), wz(PRESS_Z)],
        +(2.5 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
