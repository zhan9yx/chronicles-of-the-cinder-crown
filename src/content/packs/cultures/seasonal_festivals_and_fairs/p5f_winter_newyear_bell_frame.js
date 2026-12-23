/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p5f_winter_newyear_bell_frame.js
 * Phase 5 (Wave P5B23) Winter New Year Festival Furnishing Upgrade:
 * `c8_fest_winter_newyear_bell_frame` (迎新铜钟架 / New Year Ceremonial Bronze Belfry).
 * Pack: `pack_c8_seasonal_festivals_and_fairs`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_winter_newyear_bell_frame';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_fest_winter_newyear_bell_frame',
    name: '迎新铜钟架',
    nameEn: 'New Year Ceremonial Bronze Belfry',
    lore: '双层花岗岩石阶基座上立朱红漆木配青铜包角的庄严迎新钟楼门架，双坡深蓝瓦檐覆洁白冬雪并缀翠绿冬青红果与红丝带结；横梁悬吊鎏金纹饰青铜迎新大钟，前挂可摆动麻绳撞钟圆木，两侧立柱悬暖红节日玻璃大灯笼，入夜璀璨喜庆。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    actionId: 'act_strike_newyear_bronze_bell',
    tags: Object.freeze(['culture', 'festival', 'winter_solstice', 'bronze_belfry', 'c8']),
});

const VS = 0.025;
const GRID_W = 109;
const GRID_H = 114;
const GRID_D = 73;

// Exact occupied footprint envelope: X = 4..104 (2.525m), Z = 4..68 (1.625m)
const ENV_X0 = 4;
const ENV_X1 = 104;
const ENV_Z0 = 4;
const ENV_Z1 = 68;
const CX = 54;
const CZ = 36;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 54.5 -> wx(54) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 36.5 -> wz(36) === 0

// Oscillating bell-striker log suspended in front of the bronze bell
const STRIKER_X = CX;
const STRIKER_Z = 56;
const STRIKER_PIVOT_Y = 74;
const STRIKER_NODE = 'newyear_bell_striker_log';

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PALETTE = Object.freeze({
    graniteDark: 0x525761,
    graniteMid: 0x767c87,
    graniteLight: 0x9aa1ad,
    lacquerDeep: 0x731414,
    lacquerRed: 0xa81e1e,
    lacquerBright: 0xc92c2c,
    timberDark: 0x3b2316,
    timberMid: 0x633c24,
    timberWarm: 0x8c5a37,
    bronzeDark: 0x473923,
    bronzeMid: 0x6e5934,
    bronzePatina: 0x4d6b59,
    goldDeep: 0xa87b23,
    goldBright: 0xebc049,
    goldShine: 0xffdf75,
    ironDark: 0x22262e,
    tileBlueDark: 0x1e3554,
    tileBlueMid: 0x2b4d78,
    tileBlueLight: 0x3f6a9e,
    snowWhite: 0xf0f5fa,
    snowIce: 0xcbe0f2,
    hollyDark: 0x1d5428,
    hollyBright: 0x2f7d3a,
    berryRed: 0xe62929,
    ribbonRed: 0xd62424,
    hempRope: 0xc2a26b,
    lanternWarm: 0xff6e3b,
    lanternCore: 0xffd36e,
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

const TARGET_VS = 0.02;
const UPSCALE = VS / TARGET_VS; // 1.25x

export const spec = Object.freeze({
    id: entryId,
    shortName: 'winter_newyear_bell_frame',
    category: 'furnishing',
    functionalSlotType: 'decor',
    footprintW: 3,
    footprintD: 2,
    heightM: 2.78,
    voxelSizeMeters: TARGET_VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.27, y: 0, z: -0.82 }),
        max: Object.freeze({ x: 1.27, y: 2.78, z: 0.82 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'ceremonial_belfry',
    interactionType: 'act_strike_newyear_bronze_bell',
    wallAffinity: false,
    surfaceTopY: wy(9),
    lightRadiusM: 6.5,
    storageProfile: Object.freeze({
        slots: 2,
        acceptsTags: Object.freeze(['festival_talisman', 'incense', 'ribbon']),
    }),
    supportRects: Object.freeze([
        Object.freeze({
            id: 'granite_belfry_plinth',
            xMin: -1.10,
            xMax: 1.10,
            zMin: -0.65,
            zMax: 0.65,
            y: wy(10),
        }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_bell_ringing_station',
            'New Year Bell Ringing Station',
            [0, 0, 1.38],
            [0, wy(42), 0.72],
            [0, 0, 1.46]
        ),
        makeSocket(
            'sock_bell_striker_front',
            'Strike New Year Bronze Bell Log',
            [0, 0, 1.38],
            [wx(STRIKER_X), wy(STRIKER_PIVOT_Y), wz(STRIKER_Z)],
            [0, 0, 1.46],
            STRIKER_NODE
        ),
        makeSocket(
            'sock_bell_prayer_back',
            'Rear Belfry Blessing Stand',
            [0, 0, -1.32],
            [0, wy(24), -0.78],
            [0, 0, -1.40]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: STRIKER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        amplitudeRad: 0.22,
        speedRadPerSec: 1.4,
        pivotLocal: Object.freeze({
            x: wx(STRIKER_X),
            y: wy(STRIKER_PIVOT_Y),
            z: wz(STRIKER_Z),
        }),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_newyear_bell_ringing',
            kind: 'station',
            domain: 'ritual',
            socket: 'sock_bell_ringing_station',
            at: Object.freeze([0, wy(42), 0.72]),
        }),
        Object.freeze({
            id: 'control_bell_striker_log',
            kind: 'control',
            socket: 'sock_bell_striker_front',
            node: STRIKER_NODE,
            at: Object.freeze([wx(STRIKER_X), wy(STRIKER_PIVOT_Y), wz(STRIKER_Z)]),
        }),
        Object.freeze({
            id: 'storage_festival_talismans',
            kind: 'storage',
            socket: 'sock_bell_prayer_back',
            at: Object.freeze([0, wy(10), -0.52]),
            accepts: Object.freeze(['festival_talisman', 'incense', 'ribbon']),
            slots: 2,
        }),
        Object.freeze({
            id: 'surface_granite_offering_step',
            kind: 'surface',
            socket: 'sock_bell_prayer_back',
            at: Object.freeze([0, wy(10), -0.58]),
            clearanceM: Object.freeze([0.65, 0.40, 0.30]),
            accepts: Object.freeze(['lantern', 'incense', 'offering', 'festival_talisman']),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setVox(g, x, y, z, surface, hex, mat = 'default') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, paint(surface, hex)(ix, iy, iz), mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = 'default') {
    const painter = paint(surface, hex);
    const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const az = Math.max(0, Math.floor(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = ay; y <= by; y++) {
        for (let z = az; z <= bz; z++) {
            for (let x = ax; x <= bx; x++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

// =============================================================================
// GEOMETRY BUILDERS
// =============================================================================

function buildGranitePlinth(g, isLod1) {
    // Tier 1: Wide grounded granite slab (y = 0..4, X = 4..104, Z = 4..68)
    for (let y = 0; y <= 4; y++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            for (let x = ENV_X0; x <= ENV_X1; x++) {
                const isJoint = (x % 10 === 0 || z % 10 === 0);
                const hex = y === 4 ? PALETTE.graniteLight : (isJoint ? PALETTE.graniteDark : PALETTE.graniteMid);
                setVox(g, x, y, z, 'ashlar', hex);
            }
        }
    }
    // Tier 2: Upper granite platform (y = 5..9, X = 10..98, Z = 10..62)
    for (let y = 5; y <= 9; y++) {
        for (let z = 10; z <= 62; z++) {
            for (let x = 10; x <= 98; x++) {
                const isRim = (x <= 12 || x >= 96 || z <= 12 || z >= 60);
                const hex = y === 9
                    ? (isRim ? PALETTE.graniteLight : PALETTE.graniteMid)
                    : PALETTE.graniteDark;
                setVox(g, x, y, z, 'ashlar', hex);
            }
        }
    }
    // Front & back central granite steps (X = 36..72)
    fillBox(g, 36, 5, 63, 72, 6, 66, 'ashlar', PALETTE.graniteLight);
    fillBox(g, 38, 7, 63, 70, 7, 64, 'ashlar', PALETTE.graniteMid);
    fillBox(g, 36, 5, 6, 72, 6, 9, 'ashlar', PALETTE.graniteLight);
    fillBox(g, 38, 7, 8, 70, 7, 9, 'ashlar', PALETTE.graniteMid);

    // Subtle snow drifts on outer corners of lower plinth (y = 5)
    if (!isLod1) {
        const snowCorners = [
            [ENV_X0 + 1, ENV_Z0 + 1, ENV_X0 + 7, ENV_Z0 + 5],
            [ENV_X1 - 7, ENV_Z0 + 1, ENV_X1 - 1, ENV_Z0 + 5],
            [ENV_X0 + 1, ENV_Z1 - 5, ENV_X0 + 7, ENV_Z1 - 1],
            [ENV_X1 - 7, ENV_Z1 - 5, ENV_X1 - 1, ENV_Z1 - 1],
        ];
        for (const [x0, z0, x1, z1] of snowCorners) {
            fillBox(g, x0, 5, z0, x1, 5, z1, 'plaster', PALETTE.snowWhite);
            fillBox(g, x0 + 1, 6, z0 + 1, x1 - 1, 6, z1 - 1, 'plaster', PALETTE.snowIce);
        }
    }
}

function buildVermilionBelfryFrame(g, isLod1) {
    // Four main vermilion lacquered pillars: left pair (X=20..25) & right pair (X=83..88)
    const pillarCenters = [
        [22, 22],
        [22, 50],
        [86, 22],
        [86, 50],
    ];
    for (const [px, pz] of pillarCenters) {
        // Bronze drum pedestal base (y = 10..13)
        fillBox(g, px - 4, 10, pz - 4, px + 4, 11, pz + 4, 'metal', PALETTE.bronzeDark, 'forged_metal');
        fillBox(g, px - 3, 12, pz - 3, px + 3, 13, pz + 3, 'metal', PALETTE.bronzeMid, 'forged_metal');
        // Vermilion lacquered shaft (y = 14..82)
        fillBox(g, px - 2, 14, pz - 2, px + 2, 82, pz + 2, 'timber', PALETTE.lacquerRed);
        // Corner chamfers / highlights
        if (!isLod1) {
            for (let y = 14; y <= 82; y++) {
                setVox(g, px - 2, y, pz - 2, 'timber', PALETTE.lacquerDeep);
                setVox(g, px + 2, y, pz + 2, 'timber', PALETTE.lacquerBright);
            }
        }
        // Bronze reinforcement collars & corner brackets
        for (const cy of [14, 44, 75]) {
            fillBox(g, px - 3, cy, pz - 3, px + 3, cy + 2, pz + 3, 'metal', PALETTE.bronzeMid, 'forged_metal');
            setVox(g, px - 3, cy + 1, pz - 3, 'metal', PALETTE.goldBright, 'forged_metal');
            setVox(g, px + 3, cy + 1, pz - 3, 'metal', PALETTE.goldBright, 'forged_metal');
            setVox(g, px - 3, cy + 1, pz + 3, 'metal', PALETTE.goldBright, 'forged_metal');
            setVox(g, px + 3, cy + 1, pz + 3, 'metal', PALETTE.goldBright, 'forged_metal');
        }
    }

    // Side cross-beams connecting front & back pillars on left (X=22) and right (X=86)
    for (const px of [22, 86]) {
        // Lower rail beam (y = 24..27)
        fillBox(g, px - 2, 24, 24, px + 2, 27, 48, 'timber', PALETTE.lacquerDeep);
        // Upper tie beam (y = 75..81)
        fillBox(g, px - 2, 75, 16, px + 2, 81, 56, 'timber', PALETTE.lacquerRed);
        // Bronze end caps on upper tie beam
        fillBox(g, px - 2, 76, 15, px + 2, 80, 16, 'metal', PALETTE.goldDeep, 'forged_metal');
        fillBox(g, px - 2, 76, 56, px + 2, 80, 57, 'metal', PALETTE.goldDeep, 'forged_metal');
        // Diagonal side knee braces (y = 67..75)
        for (let i = 0; i <= 7; i++) {
            fillBox(g, px - 1, 67 + i, 24 + i, px + 1, 69 + i, 25 + i, 'timber', PALETTE.lacquerDeep);
            fillBox(g, px - 1, 67 + i, 47 - i, px + 1, 69 + i, 48 - i, 'timber', PALETTE.lacquerDeep);
        }
    }

    // Front & back upper longitudinal lintel beams (y = 76..81, X = 16..92, Z = 20..24 & Z = 48..52)
    for (const lz of [22, 50]) {
        fillBox(g, 16, 76, lz - 2, 92, 81, lz + 2, 'timber', PALETTE.lacquerRed);
        // Carved gold trim band along bottom of lintel
        fillBox(g, 24, 76, lz - 2, 84, 76, lz + 2, 'metal', PALETTE.goldDeep, 'forged_metal');
        // Diagonal portal knee braces supporting the lintels
        for (let i = 0; i <= 8; i++) {
            fillBox(g, 24 + i, 67 + i, lz - 1, 25 + i, 69 + i, lz + 1, 'timber', PALETTE.lacquerDeep);
            fillBox(g, 83 - i, 67 + i, lz - 1, 84 - i, 69 + i, lz + 1, 'timber', PALETTE.lacquerDeep);
        }
    }

    // Massive Central Bell-Suspension Main Beam (X = 20..88, y = 77..84, Z = 32..40)
    fillBox(g, 20, 77, 32, 88, 84, 40, 'timber', PALETTE.lacquerDeep);
    fillBox(g, 22, 78, 33, 86, 83, 39, 'timber', PALETTE.lacquerRed);
    // Heavy Forged-Bronze Center Suspension Collar & Shackle Yoke (X = 49..59, y = 72..84)
    fillBox(g, 49, 76, 31, 59, 85, 41, 'metal', PALETTE.bronzeDark, 'forged_metal');
    fillBox(g, 51, 77, 31, 57, 84, 41, 'metal', PALETTE.goldDeep, 'forged_metal');
    fillBox(g, 52, 72, 34, 56, 76, 38, 'metal', PALETTE.bronzeMid, 'forged_metal');

    // Front Striker Hanger Bracket projecting forward from Z = 50 to Z = 56 at y = 74..78
    fillBox(g, CX - 3, 75, 50, CX + 3, 78, 58, 'timber', PALETTE.lacquerDeep);
    fillBox(g, CX - 2, 74, 54, CX + 2, 76, 58, 'metal', PALETTE.bronzeMid, 'forged_metal');
    setVox(g, CX, 74, STRIKER_Z, 'metal', PALETTE.goldBright, 'forged_metal');
}

function buildGabledSnowyRoofAndHolly(g, isLod1) {
    // Double-slope deep-blue glazed-tile roof (X = 6..102, Z = 6..66, ridge at CZ = 36)
    const ridgeY = 106;
    for (let z = 6; z <= 66; z++) {
        const dz = Math.abs(z - CZ); // 0..30
        // Slight pagoda-style upward curve near eaves
        const slopeDrop = Math.round(dz * 0.78 - (dz > 22 ? (dz - 22) * 0.16 : 0));
        const tileY = ridgeY - slopeDrop; // 106 down to ~84

        for (let x = 6; x <= 102; x++) {
            const isRib = (x % 4 === 0);
            const tileHex = isRib ? PALETTE.tileBlueLight : (dz % 3 === 0 ? PALETTE.tileBlueDark : PALETTE.tileBlueMid);
            // Solid roof deck (2 voxels thick so underside is clean & 6-connected)
            setVox(g, x, tileY - 1, z, 'timber', PALETTE.lacquerDeep);
            setVox(g, x, tileY, z, 'tile', tileHex);
            setVox(g, x, tileY + 1, z, 'tile', tileHex);

            // Cohesive natural winter snow blanket across upper/middle slopes, blue tiles visible along eaves
            const snowEdge = 21 + Math.round(2.4 * Math.sin(x * 0.11) + 1.4 * Math.cos(x * 0.23));
            const snowThick = dz <= snowEdge ? (dz <= snowEdge - 7 ? 2 : 1) : 0;
            if (snowThick >= 1) {
                setVox(g, x, tileY + 2, z, 'plaster', PALETTE.snowWhite);
            }
            if (snowThick >= 2 && !isLod1) {
                const isDrift = Math.sin(x * 0.14 + z * 0.17) > 0.1;
                setVox(g, x, tileY + 3, z, 'plaster', isDrift ? PALETTE.snowWhite : PALETTE.snowIce);
            }
        }
    }

    // Solid gable end infill triangles at X = 20..24 and X = 84..88 so roof connects solidly to frame
    for (const gx of [22, 86]) {
        for (let z = 14; z <= 58; z++) {
            const dz = Math.abs(z - CZ);
            const topY = ridgeY - Math.round(dz * 0.78);
            fillBox(g, gx - 2, 81, z, gx + 2, Math.max(81, topY - 1), z, 'timber', PALETTE.lacquerDeep);
            if (!isLod1 && dz < 16 && z % 4 === 0) {
                fillBox(g, gx - 2, 82, z, gx + 2, topY - 2, z, 'timber', PALETTE.goldDeep);
            }
        }
    }

    // Gilt-Bronze Ornamental Roof Ridge Beam (y = 107..109, X = 6..102, Z = 35..37)
    fillBox(g, 6, 107, CZ - 1, 102, 108, CZ + 1, 'metal', PALETTE.goldDeep, 'forged_metal');
    fillBox(g, 8, 109, CZ, 100, 109, CZ, 'metal', PALETTE.goldBright, 'forged_metal');
    // Twin upturned gilt-bronze ridge finials at X = 6..10 and X = 98..102
    for (const fx of [7, 101]) {
        fillBox(g, fx - 1, 109, CZ - 1, fx + 1, 112, CZ + 1, 'metal', PALETTE.goldBright, 'forged_metal');
        setVox(g, fx, 113, CZ, 'metal', PALETTE.goldShine, 'forged_metal');
    }

    // Crisp winter icicles hanging cleanly from front & back eaves (6-connected)
    if (!isLod1) {
        for (const ez of [6, 66]) {
            for (let x = 10; x <= 98; x += 6) {
                const len = 2 + (x % 3);
                for (let dy = 0; dy < len; dy++) {
                    setVox(g, x, 83 - dy, ez, 'plaster', dy === 0 ? PALETTE.snowWhite : PALETTE.snowIce);
                }
            }
        }
    }

    // Festive Holly Garlands, Red Berries & Center Red Ribbon Bows along Visible Front & Back Eaves (Pure Voxels!)
    for (const gz of [7, 65]) {
        const outDir = gz === 65 ? 1 : -1;
        for (let x = 14; x <= 94; x++) {
            const wave = Math.round(1.5 * Math.sin(((x - 14) / 20) * Math.PI));
            const gy = 82 - Math.abs(wave);
            fillBox(g, x, gy, gz, x, gy + 2, gz + outDir, 'plaster', (x % 2 === 0) ? PALETTE.hollyBright : PALETTE.hollyDark);
            // Anchor solidly into roof eave underside at y = 84
            fillBox(g, x, gy + 2, gz, x, 84, gz, 'plaster', PALETTE.hollyDark);
            if (!isLod1 && x % 4 === 0) {
                setVox(g, x, gy + 1, gz + outDir * 2, 'plaster', PALETTE.berryRed);
            }
        }
        // Prominent Sculpted Red Ribbon Bow with Gold Knot at Center Eave (X = 48..60)
        fillBox(g, CX - 6, 80, gz + outDir, CX + 6, 84, gz + outDir * 2, 'plaster', PALETTE.ribbonRed);
        fillBox(g, CX - 2, 81, gz + outDir * 2, CX + 2, 83, gz + outDir * 3, 'metal', PALETTE.goldBright, 'forged_metal');
        // Twin solid hanging ribbon tails
        fillBox(g, CX - 4, 75, gz + outDir, CX - 3, 79, gz + outDir * 2, 'plaster', PALETTE.ribbonRed);
        fillBox(g, CX + 3, 75, gz + outDir, CX + 4, 79, gz + outDir * 2, 'plaster', PALETTE.ribbonRed);
    }
}

function buildCeremonialBronzeBell(g, isLod1) {
    // Double-arch bronze bell crown loop connecting bell top (y=67) to central yoke (y=72)
    fillBox(g, CX - 5, 67, CZ - 2, CX - 3, 72, CZ + 2, 'metal', PALETTE.goldDeep, 'forged_metal');
    fillBox(g, CX + 3, 67, CZ - 2, CX + 5, 72, CZ + 2, 'metal', PALETTE.goldDeep, 'forged_metal');
    fillBox(g, CX - 4, 70, CZ - 2, CX + 4, 72, CZ + 2, 'metal', PALETTE.goldBright, 'forged_metal');

    // Main hollow-skirted thick-walled ceremonial bronze bell (y = 32..67)
    for (let y = 32; y <= 67; y++) {
        const t = (67 - y) / 35; // 0 at crown, 1 at lip
        // Graceful bell profile: domed top, gentle waist, flared lip
        let rOuter;
        if (t < 0.14) {
            rOuter = 6 + (t / 0.14) * 5.2;
        } else if (t < 0.78) {
            rOuter = 11.2 + ((t - 0.14) / 0.64) * 2.6;
        } else {
            rOuter = 13.8 + ((t - 0.78) / 0.22) * 2.8;
        }
        const rInner = (y <= 58) ? Math.max(0, rOuter - 2.8) : 0;
        const ri = Math.ceil(rOuter);

        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                const dist = Math.hypot(dx, dz);
                if (dist > rOuter || dist < rInner) continue;

                // Gilt-bronze ornamental bands & patina highlights
                let hex = PALETTE.bronzeMid;
                const isOuterSkin = dist >= rOuter - 1.3;
                if (isOuterSkin) {
                    if (y === 33 || y === 34 || y === 47 || y === 48 || y === 62) {
                        hex = PALETTE.goldBright;
                    } else if (y === 35 || y === 46 || y === 61) {
                        hex = PALETTE.goldDeep;
                    } else if (y >= 51 && y <= 59 && !isLod1) {
                        // Raised boss-stud rhythm around upper bell body
                        const ang = Math.atan2(dz, dx);
                        const sector = Math.abs(Math.sin(ang * 8));
                        hex = (y % 3 === 0 && sector > 0.75) ? PALETTE.goldShine : PALETTE.bronzeDark;
                    } else if (y <= 45 && y >= 37 && Math.abs(dx) <= 3 && Math.abs(dz) >= rOuter - 2.2) {
                        // Lotus striking medallion on front & back faces
                        const dMed = Math.hypot(dx, y - 41);
                        hex = dMed <= 3.1 ? (dMed <= 1.5 ? PALETTE.goldShine : PALETTE.goldBright) : PALETTE.bronzeDark;
                    } else if ((dx + dz + y) % 7 === 0) {
                        hex = PALETTE.bronzePatina;
                    }
                } else {
                    hex = PALETTE.bronzeDark;
                }
                setVox(g, CX + dx, y, CZ + dz, 'metal', hex, 'forged_metal');
            }
        }
    }
}

function buildTwinFestiveLanterns(g, isLod1) {
    // Hanging outside the left (X=11, Z=36) and right (X=97, Z=36) pillar pairs
    const lanternSpecs = [
        { lx: 11, armFromX: 20, armToX: 11 },
        { lx: 97, armFromX: 88, armToX: 97 },
    ];
    for (const { lx, armFromX, armToX } of lanternSpecs) {
        // Horizontal wrought-bronze hanger arm connected solidly to side upper tie beam (y = 75..78)
        const ax0 = Math.min(armFromX, armToX);
        const ax1 = Math.max(armFromX, armToX);
        fillBox(g, ax0, 75, CZ - 1, ax1, 77, CZ + 1, 'metal', PALETTE.bronzeDark, 'forged_metal');
        // Curved support scroll under arm
        const braceX = armFromX > armToX ? armFromX - 2 : armFromX + 2;
        fillBox(g, Math.min(armFromX, braceX), 71, CZ - 1, Math.max(armFromX, braceX), 74, CZ + 1, 'metal', PALETTE.bronzeMid, 'forged_metal');
        // Vertical bronze hanging rod (y = 66..75)
        fillBox(g, lx, 66, CZ, lx, 75, CZ, 'metal', PALETTE.goldDeep, 'forged_metal');

        // Upper pagoda-style bronze lantern cap (y = 63..66)
        fillBox(g, lx - 2, 65, CZ - 2, lx + 2, 66, CZ + 2, 'metal', PALETTE.goldBright, 'forged_metal');
        fillBox(g, lx - 4, 63, CZ - 4, lx + 4, 64, CZ + 4, 'timber', PALETTE.lacquerRed);

        // Four corner crimson-bronze cage ribs (y = 52..62)
        for (const dx of [-3, 3]) {
            for (const dz of [-3, 3]) {
                fillBox(g, lx + dx, 52, CZ + dz, lx + dx, 62, CZ + dz, 'timber', PALETTE.lacquerDeep);
            }
        }

        // Bright warm-red & gold emissive lantern glass core: 5x9x5 (visible front, back & sides!)
        fillBox(g, lx - 2, 53, CZ - 2, lx + 2, 61, CZ + 2, 'plaster', PALETTE.lanternWarm, 'emissive_glow');
        if (!isLod1) {
            fillBox(g, lx - 1, 55, CZ - 1, lx + 1, 59, CZ + 1, 'plaster', PALETTE.lanternCore, 'emissive_glow');
        }

        // Lower lantern base cap & golden ceremonial tassel (y = 45..52)
        fillBox(g, lx - 4, 51, CZ - 4, lx + 4, 52, CZ + 4, 'timber', PALETTE.lacquerRed);
        fillBox(g, lx - 2, 49, CZ - 2, lx + 2, 50, CZ + 2, 'metal', PALETTE.goldDeep, 'forged_metal');
        fillBox(g, lx - 1, 45, CZ - 1, lx + 1, 48, CZ + 1, 'plaster', PALETTE.ribbonRed);
        setVox(g, lx, 44, CZ, 'metal', PALETTE.goldBright, 'forged_metal');
    }
}

function buildStrikerLogGrid() {
    // Local grid: 13 x 38 x 31 (centerX = 6, centerZ = 15, top pivot at y = 36)
    const sg = new VoxelCraftGrid(13, 38, 31, { voxelSizeMeters: VS });
    const CX_L = 6;
    const CZ_L = 15;

    // Top bronze pivot clevis bar spanning between the two rope attachment points (Z = 8..22, y = 35..37)
    fillBox(sg, CX_L - 1, 35, 8, CX_L + 1, 37, 22, 'metal', PALETTE.bronzeMid, 'forged_metal');
    fillBox(sg, CX_L - 2, 36, CZ_L - 1, CX_L + 2, 37, CZ_L + 1, 'metal', PALETTE.goldBright, 'forged_metal');

    // Twin vertical braided hemp suspension ropes (Z = 9 and Z = 21, y = 5..35)
    fillBox(sg, CX_L, 5, 9, CX_L, 35, 9, 'plaster', PALETTE.hempRope);
    fillBox(sg, CX_L, 5, 21, CX_L, 35, 21, 'plaster', PALETTE.hempRope);

    // Heavy turned cedar-oak bell-striking log (Z = 2..28, y = 0..6, radius ~ 3.2)
    for (let z = 2; z <= 28; z++) {
        const isEndCap = (z <= 4 || z >= 26);
        const isSash = (z >= 13 && z <= 17);
        const isRopeBand = (z === 9 || z === 21);
        for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
                if (dx * dx + dy * dy > 10) continue;
                let surf = 'timber';
                let hex = (dx + dy) % 2 === 0 ? PALETTE.timberWarm : PALETTE.timberMid;
                let mat = 'default';
                if (isEndCap) {
                    surf = 'metal';
                    hex = (z === 2 || z === 28) ? PALETTE.goldBright : PALETTE.bronzeMid;
                    mat = 'forged_metal';
                } else if (isSash) {
                    surf = 'plaster';
                    hex = PALETTE.ribbonRed;
                } else if (isRopeBand) {
                    surf = 'plaster';
                    hex = PALETTE.hempRope;
                }
                setVox(sg, CX_L + dx, 3 + dy, z, surf, hex, mat);
            }
        }
    }
    // Front braided pull-rope tail & crimson tassel knob at Z = 29..30
    fillBox(sg, CX_L, 2, 29, CX_L, 4, 30, 'plaster', PALETTE.hempRope);
    setVox(sg, CX_L, 3, 30, 'plaster', PALETTE.ribbonRed);

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.48,
        metalness: 0.56,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        if (shiftY !== 0) {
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

function upsampleGridTo020(src, scale, targetVS) {
    const nw = Math.round(src.dimX * scale);
    const nh = Math.round(src.dimY * scale);
    const nd = Math.round(src.dimZ * scale);
    const dst = new VoxelCraftGrid(nw, nh, nd, { voxelSizeMeters: targetVS });
    for (let z = 0; z < src.dimZ; z += 1) {
        const z0 = Math.floor(z * scale);
        const z1 = Math.min(nd - 1, Math.max(z0, Math.floor((z + 1) * scale) - 1));
        for (let y = 0; y < src.dimY; y += 1) {
            const y0 = Math.floor(y * scale);
            const y1 = Math.min(nh - 1, Math.max(y0, Math.floor((y + 1) * scale) - 1));
            for (let x = 0; x < src.dimX; x += 1) {
                const packed = src.get(x, y, z);
                if (packed === 0) continue;
                const matIdx = (packed >>> 24) & 0xff;
                const color = packed & 0x00ffffff;
                const rawMat = matIdx > 0 ? src.materialKeys[matIdx - 1] : undefined;
                const matKey = rawMat && rawMat !== src.materialKeys[0] ? rawMat : undefined;
                const x0 = Math.floor(x * scale);
                const x1 = Math.min(nw - 1, Math.max(x0, Math.floor((x + 1) * scale) - 1));
                for (let zz = z0; zz <= z1; zz += 1) {
                    for (let yy = y0; yy <= y1; yy += 1) {
                        for (let xx = x0; xx <= x1; xx += 1) {
                            if (matKey) dst.set(xx, yy, zz, color, matKey);
                            else dst.set(xx, yy, zz, color);
                        }
                    }
                }
            }
        }
    }
    return dst;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id.length > 0 ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;
    const isLod1 = lodLevel >= 1;

    const gSrc = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
    buildGranitePlinth(gSrc, isLod1);
    buildVermilionBelfryFrame(gSrc, isLod1);
    buildGabledSnowyRoofAndHolly(gSrc, isLod1);
    buildCeremonialBronzeBell(gSrc, isLod1);
    buildTwinFestiveLanterns(gSrc, isLod1);

    const g = upsampleGridTo020(gSrc, UPSCALE, TARGET_VS);
    const strikerGrid = upsampleGridTo020(buildStrikerLogGrid(), UPSCALE, TARGET_VS);

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(strikerGrid, STRIKER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.48,
        metalness: 0.56,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Oscillating striker log suspended directly beneath front hanger bracket (ZERO double offset)
    attachKineticChild(
        handle,
        STRIKER_NODE,
        strikerGrid,
        [wx(STRIKER_X), wy(STRIKER_PIVOT_Y), wz(STRIKER_Z)],
        +(-36.5 * VS).toFixed(5),
        lodLevel
    );

    handle.voxelSize = TARGET_VS;
    handle.voxelSizeMeters = TARGET_VS;
    return handle;
}

export const buildVisual = build;
export default build;
