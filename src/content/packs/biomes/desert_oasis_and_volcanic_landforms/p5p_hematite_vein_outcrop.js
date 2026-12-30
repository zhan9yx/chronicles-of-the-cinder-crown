/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/p5p_hematite_vein_outcrop.js
 * Phase 5 (Wave P5B30) Volcanic Desert Biome Prop Upgrade:
 * `c10_dsv_hematite_vein_outcrop` (赤铁裸露矿岩 / Exposed Specular Hematite Vein Outcrop).
 * Pack: `pack_c10_desert_oasis_and_volcanic_landforms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_hematite_vein_outcrop';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_dsv_hematite_vein_outcrop',
    name: '赤铁裸露矿岩',
    nameEn: 'Exposed Specular Hematite Vein Outcrop',
    lore: '火山荒漠边缘棱角嶙峋的赤铁矿裸露巨岩，深褐玄武红岩中纵横穿插着金属银黑与暗红晶面赤铁矿脉，岩底堆满赭黄风沙与矿石碎块；岩壁斜插矿工开山铁镐，旁置铁箍木矿篓、炽热裂隙微光与黄铜安全矿灯，岩肩插随风微摆的勘探风标。',
    category: 'prop',
    functionalSlotType: 'decor',
    actionId: 'prospect_high_grade_specular_hematite_seam',
    tags: Object.freeze(['biomes', 'volcanic_scoria', 'prop', 'hematite_ore', 'mining_outcrop']),
});

const VS = 0.020;
const GRID_W = 97;
const GRID_H = 92;
const GRID_D = 89;

// Exact occupied footprint envelope: X = 6..90 (1.70m), Z = 6..82 (1.54m)
const ENV_X0 = 6;
const ENV_X1 = 90;
const ENV_Z0 = 6;
const ENV_Z1 = 82;
const CX = 48;
const CZ = 44;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 48.5 -> wx(48) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 44.5 -> wz(44) === 0

// Wind-swaying prospector's guild survey marker suspended from claim stake on rear-right shoulder
const VANE_X = 64;
const VANE_Z = 28;
const VANE_PIVOT_Y = 72;
const VANE_NODE = 'prospect_survey_vane';

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PALETTE = Object.freeze({
    sandOchre: 0xc7995c,
    sandDust: 0xd9b075,
    rustSand: 0xa66540,
    basaltDark: 0x2b2422,
    basaltMid: 0x453530,
    rustRock: 0x6e3528,
    crimsonRock: 0x872f26,
    hematiteDark: 0x3b404a,
    hematiteSteel: 0x697382,
    hematiteBright: 0x9aa6b8,
    hematiteRed: 0xa62626,
    woodHandle: 0x8c5e35,
    woodStave: 0x613e24,
    woodDark: 0x3d2616,
    ironDark: 0x22262e,
    steelEdge: 0xbac4d1,
    brassDeep: 0x8f6b24,
    brassGold: 0xdba944,
    brassBright: 0xf7d46c,
    bannerRed: 0xc22929,
    bannerOchre: 0xe3a83b,
    lavaOrange: 0xff6b21,
    amberGlow: 0xffcc57,
    bulbCore: 0xffefad,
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
    shortName: 'hematite_vein_outcrop',
    category: 'prop',
    functionalSlotType: 'decor',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.56,
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.86, y: 0, z: -0.78 }),
        max: Object.freeze({ x: 0.86, y: 1.56, z: 0.78 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'ore_vein_outcrop',
    interactionType: 'prospect_high_grade_specular_hematite_seam',
    wallAffinity: false,
    surfaceTopY: wy(4),
    lightRadiusM: 4.2,
    storageProfile: Object.freeze({
        slots: 4,
        acceptsTags: Object.freeze(['hematite_ore', 'pickaxe', 'mineral_sample']),
    }),
    supportRects: Object.freeze([
        Object.freeze({
            id: 'ore_basket_rim',
            xMin: wx(60),
            xMax: wx(76),
            zMin: wz(48),
            zMax: wz(64),
            y: wy(18),
        }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_mine_seam_front',
            'Mine Specular Hematite Vein',
            [0.18, 0, 1.08],
            [0.14, wy(36), 0.24],
            [0.24, 0, 1.16]
        ),
        makeSocket(
            'sock_ore_basket',
            'Collect Ore from Miner Basket',
            [wx(70) + 0.34, 0, wz(56) + 0.42],
            [wx(70), wy(18), wz(56)],
            [wx(70) + 0.40, 0, wz(56) + 0.48]
        ),
        makeSocket(
            'sock_survey_vane',
            'Prospector Survey Wind-Vane',
            [wx(VANE_X) + 0.36, 0, wz(VANE_Z) - 0.36],
            [wx(VANE_X), wy(VANE_PIVOT_Y), wz(VANE_Z)],
            [wx(VANE_X) + 0.42, 0, wz(VANE_Z) - 0.42],
            VANE_NODE
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: VANE_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitudeRad: 0.20,
        speedRadPerSec: 1.45,
        pivotLocal: Object.freeze({
            x: wx(VANE_X),
            y: wy(VANE_PIVOT_Y),
            z: wz(VANE_Z),
        }),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_hematite_mining_seam',
            kind: 'station',
            domain: 'gathering',
            socket: 'sock_mine_seam_front',
            at: Object.freeze([0.14, wy(36), 0.24]),
        }),
        Object.freeze({
            id: 'storage_ore_basket',
            kind: 'storage',
            socket: 'sock_ore_basket',
            at: Object.freeze([wx(70), wy(18), wz(56)]),
            accepts: Object.freeze(['hematite_ore', 'pickaxe', 'mineral_sample']),
            slots: 4,
        }),
        Object.freeze({
            id: 'control_prospect_survey_vane',
            kind: 'control',
            socket: 'sock_survey_vane',
            node: VANE_NODE,
            at: Object.freeze([wx(VANE_X), wy(VANE_PIVOT_Y), wz(VANE_Z)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setVox(g, x, y, z, surface, hex, mat = 'stone') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, paint(surface, hex)(ix, iy, iz), mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = 'stone') {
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

function buildDesertSandBaseAndOutcrop(g, isLod1) {
    // 1. Grounded wind-blown red-ochre desert sand & gravel base (X = 6..90, Z = 6..82, y = 0..6)
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const nx = (x - CX) / 42;
            const nz = (z - CZ) / 38;
            const ell = nx * nx + nz * nz;
            const edgeWave = 0.08 * Math.sin(x * 0.22 + z * 0.17);
            if (ell > 1.0 + edgeWave) continue;

            const sandH = Math.max(1, Math.round((1.0 - ell) * 5.2 + 0.8 * Math.sin(x * 0.18 - z * 0.21)));
            for (let y = 0; y <= sandH; y++) {
                let hex = PALETTE.sandOchre;
                if (y === sandH) {
                    hex = (Math.sin(x * 0.35 + z * 0.25) > 0.2) ? PALETTE.sandDust : PALETTE.sandOchre;
                    if (ell < 0.45) hex = PALETTE.rustSand;
                } else {
                    hex = PALETTE.rustSand;
                }
                setVox(g, x, y, z, 'plaster', hex, 'sand');
            }
        }
    }
    // Pin exact envelope extremes at y = 0..1 so OCC_MID_X/Z is mathematically exact
    fillBox(g, ENV_X0, 0, CZ - 2, ENV_X0 + 2, 1, CZ + 2, 'plaster', PALETTE.sandOchre, 'sand');
    fillBox(g, ENV_X1 - 2, 0, CZ - 2, ENV_X1, 1, CZ + 2, 'plaster', PALETTE.sandOchre, 'sand');
    fillBox(g, CX - 2, 0, ENV_Z0, CX + 2, 1, ENV_Z0 + 2, 'plaster', PALETTE.sandOchre, 'sand');
    fillBox(g, CX - 2, 0, ENV_Z1 - 2, CX + 2, 1, ENV_Z1, 'plaster', PALETTE.sandOchre, 'sand');

    // 2. Angular Jagged Volcanic Basalt & Hematite-Veined Main Rock Crags
    const crags = [
        { cx: 44, cz: 39, rx: 22, rz: 19, h: 61, leanX: -0.14, leanZ: -0.06 }, // Central towering crag
        { cx: 26, cz: 45, rx: 14, rz: 13, h: 42, leanX: -0.22, leanZ: 0.08 },  // Left jagged spire
        { cx: 58, cz: 29, rx: 15, rz: 13, h: 46, leanX: 0.14, leanZ: -0.10 },  // Rear-right shoulder crag
        { cx: 34, cz: 56, rx: 12, rz: 10, h: 20, leanX: -0.05, leanZ: 0.12 },  // Low front-left basalt ledge
    ];

    for (let z = 14; z <= 70; z++) {
        for (let x = 12; x <= 78; x++) {
            let maxH = 0;
            for (const c of crags) {
                for (let y = 2; y <= c.h; y++) {
                    const t = y / c.h;
                    const shrink = Math.pow(1 - t * 0.84, 0.72);
                    const ox = (x - (c.cx + y * c.leanX)) / (c.rx * shrink);
                    const oz = (z - (c.cz + y * c.leanZ)) / (c.rz * shrink);
                    // Angular faceted basalt cliff distortion
                    const facet = 0.16 * Math.sin(Math.atan2(oz, ox) * 5 + y * 0.06);
                    if (ox * ox + oz * oz <= 1.0 + facet) {
                        if (y > maxH) maxH = y;
                    }
                }
            }
            if (maxH < 3) continue;

            for (let y = 2; y <= maxH; y++) {
                // Two bold diagonal specular hematite ore veins slicing through the basalt
                const vein1 = Math.abs((y - 12) - (x - 24) * 0.82 - (z - 38) * 0.35);
                const vein2 = Math.abs((y - 36) + (x - 52) * 0.65 - (z - 34) * 0.45);
                const isVein = (vein1 < 3.4 || vein2 < 2.8);
                // Glowing molten geothermal fissure deep inside central cleavage
                const isMagmaFissure = (vein1 < 1.15 && y >= 14 && y <= 34 && x >= 32 && x <= 54);

                if (isMagmaFissure) {
                    setVox(g, x, y, z, 'plaster', y % 2 === 0 ? PALETTE.lavaOrange : PALETTE.amberGlow, 'emissive_glow');
                } else if (isVein) {
                    const isCrystalEdge = (vein1 < 1.8 || vein2 < 1.5);
                    const isCrimsonCrystal = ((x + y + z) % 5 === 0);
                    const hex = isCrimsonCrystal
                        ? PALETTE.hematiteRed
                        : (isCrystalEdge ? PALETTE.hematiteBright : PALETTE.hematiteSteel);
                    setVox(g, x, y, z, 'metal', hex, 'forged_metal');
                } else {
                    // Volcanic basalt & rust-red rock strata
                    const strata = (y + Math.round(2 * Math.sin(x * 0.15))) % 11;
                    let hex = PALETTE.basaltMid;
                    if (strata <= 2) hex = PALETTE.basaltDark;
                    else if (strata >= 8) hex = PALETTE.rustRock;
                    else if (strata === 7 && !isLod1) hex = PALETTE.crimsonRock;
                    setVox(g, x, y, z, 'ashlar', hex, 'stone');
                }
            }
        }
    }

    // 3. Jutting Specular Hematite Metallic Crystal Clusters along Front & Rear Veins
    const crystalNodes = [
        [38, 28, 52], [46, 36, 51], [52, 42, 46], [30, 24, 54],
        [44, 34, 24], [54, 40, 22], [36, 46, 28],
    ];
    for (const [kx, ky, kz] of crystalNodes) {
        fillBox(g, kx - 2, ky - 2, kz - 2, kx + 2, ky + 2, kz + 2, 'metal', PALETTE.hematiteSteel, 'forged_metal');
        setVox(g, kx, ky + 3, kz, 'metal', PALETTE.hematiteBright, 'forged_metal');
        setVox(g, kx + 2, ky + 1, kz + 1, 'metal', PALETTE.hematiteRed, 'forged_metal');
    }

    // 4. Scattered Fallen Hematite Ore Chunks around the sandy base
    const screeRocks = [
        [20, 4, 62, 3], [46, 4, 66, 3], [56, 4, 68, 2],
        [76, 3, 44, 3], [22, 4, 24, 3], [42, 4, 16, 3],
    ];
    for (const [rx, ry, rz, rr] of screeRocks) {
        fillBox(g, rx - rr, 1, rz - rr, rx + rr, ry + 1, rz + rr, 'ashlar', PALETTE.rustRock, 'stone');
        fillBox(g, rx - 1, ry + 1, rz - 1, rx + 1, ry + 2, rz + 1, 'metal', PALETTE.hematiteBright, 'forged_metal');
    }
}

function buildMinerPickaxeOreBasketAndLamp(g, isLod1) {
    // 1. Miner's Iron Pickaxe Wedged Diagonally into the Front-Right Hematite Vein (X = 52..68, y = 26..48, Z = 44..54)
    // Steel pickaxe head driven into rock at (52, 32, 48)
    for (let i = -7; i <= 7; i++) {
        const px = 52 + Math.round(i * 0.45);
        const py = 32 - Math.round(i * 0.72);
        const pz = 48 + Math.round(Math.abs(i) * 0.25);
        const isTip = Math.abs(i) >= 5;
        fillBox(g, px, py, pz, px + 1, py + 1, pz + 1, 'metal', isTip ? PALETTE.steelEdge : PALETTE.ironDark, 'forged_metal');
    }
    // Sturdy ash-wood pickaxe handle angling cleanly up & outward from collar (53, 33, 49) to (68, 49, 55)
    for (let s = 0; s <= 18; s++) {
        const hx = 53 + Math.round(s * 0.85);
        const hy = 33 + Math.round(s * 0.88);
        const hz = 49 + Math.round(s * 0.32);
        const hex = (s <= 2) ? PALETTE.ironDark : (s % 4 === 0 ? PALETTE.woodDark : PALETTE.woodHandle);
        const mat = (s <= 2) ? 'forged_metal' : 'timber';
        fillBox(g, hx, hy, hz, hx + 1, hy + 1, hz + 1, s <= 2 ? 'metal' : 'timber', hex, mat);
    }

    // 2. Iron-Hooped Wooden Miner's Ore Basket overflowing with Hematite Chunks (BX = 70, BZ = 56, y = 3..22)
    const bx = 70;
    const bz = 56;
    for (let y = 3; y <= 17; y++) {
        const r = 6.0 + ((y - 3) / 14) * 1.8;
        const ri = Math.ceil(r);
        const isHoop = (y === 6 || y === 7 || y === 14 || y === 15);
        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                const dist = Math.hypot(dx, dz);
                if (dist > r) continue;
                const isWall = (dist >= r - 1.4 || y <= 5);
                if (isWall) {
                    if (isHoop) {
                        setVox(g, bx + dx, y, bz + dz, 'metal', PALETTE.ironDark, 'forged_metal');
                    } else {
                        const stave = ((Math.atan2(dz, dx) * 12) | 0) % 2 === 0;
                        setVox(g, bx + dx, y, bz + dz, 'timber', stave ? PALETTE.woodStave : PALETTE.woodDark, 'timber');
                    }
                } else if (y >= 11) {
                    // Rich heaped hematite ore inside basket
                    const oreHex = ((dx + dz + y) % 3 === 0) ? PALETTE.hematiteBright : PALETTE.hematiteSteel;
                    setVox(g, bx + dx, y, bz + dz, 'metal', oreHex, 'forged_metal');
                } else {
                    setVox(g, bx + dx, y, bz + dz, 'timber', PALETTE.woodDark, 'timber');
                }
            }
        }
    }
    // Heaped gleaming hematite & crimson ore chunks mounded above basket rim (y = 18..22)
    for (let dz = -5; dz <= 5; dz++) {
        for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dz);
            if (d > 5.4) continue;
            const h = 18 + Math.round((1 - d / 5.5) * 4.0);
            for (let y = 18; y <= h; y++) {
                const isRed = ((dx * 3 + dz * 5 + y) % 5 === 0);
                const hex = isRed ? PALETTE.hematiteRed : (y === h ? PALETTE.hematiteBright : PALETTE.hematiteSteel);
                setVox(g, bx + dx, y, bz + dz, 'metal', hex, 'forged_metal');
            }
        }
    }

    // 3. Warm-Glow Brass Miner's Safety Lamp on Front-Left Rock Ledge (LX = 26, LZ = 62, y = 4..20)
    const lx = 26;
    const lz = 62;
    // Flat basalt rock pad supporting lamp solidly down to y = 0
    fillBox(g, lx - 4, 0, lz - 4, lx + 4, 4, lz + 4, 'ashlar', PALETTE.basaltDark, 'stone');
    // Brass oil base (y = 5..8)
    fillBox(g, lx - 3, 5, lz - 3, lx + 3, 7, lz + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(g, lx - 4, 8, lz - 4, lx + 4, 8, lz + 4, 'metal', PALETTE.brassGold, 'forged_metal');
    // Four slender brass protective safety cage bars (y = 9..15)
    for (const dx of [-3, 3]) {
        for (const dz of [-3, 3]) {
            fillBox(g, lx + dx, 9, lz + dz, lx + dx, 15, lz + dz, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }
    // Bright 5x6x5 warm-gold emissive safety lamp core (y = 9..14) glowing 360 degrees at night!
    fillBox(g, lx - 2, 9, lz - 2, lx + 2, 14, lz + 2, 'plaster', PALETTE.amberGlow, 'emissive_glow');
    if (!isLod1) {
        fillBox(g, lx - 1, 10, lz - 1, lx + 1, 13, lz + 1, 'plaster', PALETTE.bulbCore, 'emissive_glow');
    }
    // Vented brass bonnet & top carrying ring (y = 16..20)
    fillBox(g, lx - 4, 16, lz - 4, lx + 4, 16, lz + 4, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, lx - 2, 17, lz - 2, lx + 2, 18, lz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(g, lx - 1, 19, lz, lx + 1, 20, lz, 'metal', PALETTE.brassBright, 'forged_metal');

    // 4. Prospector's Claim Stake & Crossbar on Rear-Right Shoulder (VANE_X = 64, VANE_Z = 28, y = 20..76)
    fillBox(g, VANE_X - 1, 18, VANE_Z - 1, VANE_X + 1, 74, VANE_Z + 1, 'timber', PALETTE.woodDark, 'timber');
    // Brass finial cap on claim stake
    fillBox(g, VANE_X - 1, 75, VANE_Z - 1, VANE_X + 1, 76, VANE_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    // Horizontal wrought-iron crossbar at y = 72..73 for kinetic survey wind-vane
    fillBox(g, VANE_X - 7, 72, VANE_Z, VANE_X + 7, 73, VANE_Z, 'metal', PALETTE.ironDark, 'forged_metal');
    setVox(g, VANE_X - 7, 73, VANE_Z, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(g, VANE_X + 7, 73, VANE_Z, 'metal', PALETTE.brassBright, 'forged_metal');
}

function buildSurveyVaneGrid() {
    // Centered odd grid (15 x 19 x 5, centerX = 7, centerZ = 2, top suspension rings at y = 17..18)
    const sg = new VoxelCraftGrid(15, 19, 5, { voxelSizeMeters: VS });
    const C_X = 7;
    const C_Z = 2;

    // Twin brass suspension loops (X = 3 & X = 11, y = 16..18)
    fillBox(sg, 3, 16, C_Z, 3, 18, C_Z, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(sg, 11, 16, C_Z, 11, 18, C_Z, 'metal', PALETTE.brassGold, 'forged_metal');

    // Rigid brass-trimmed prospecting guild pennant/sign banner (y = 2..15, X = 1..13)
    for (let y = 2; y <= 15; y++) {
        // Swallowtail notch at bottom (y = 2..5)
        for (let x = 1; x <= 13; x++) {
            if (y <= 5 && Math.abs(x - C_X) <= (5 - y)) continue;
            const isBorder = (x === 1 || x === 13 || y === 15);
            if (isBorder) {
                fillBox(sg, x, y, C_Z - 1, x, y, C_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
            } else {
                const hex = (y >= 11) ? PALETTE.bannerOchre : PALETTE.bannerRed;
                fillBox(sg, x, y, C_Z - 1, x, y, C_Z + 1, 'plaster', hex, 'fabric');
            }
        }
    }
    // Golden crossed-pickaxe emblem on both front (Z = 4) and back (Z = 0)
    for (const fz of [0, 4]) {
        fillBox(sg, C_X, 6, fz, C_X, 12, fz, 'metal', PALETTE.brassBright, 'forged_metal');
        fillBox(sg, C_X - 3, 11, fz, C_X + 3, 12, fz, 'metal', PALETTE.steelEdge, 'forged_metal');
    }

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.50,
        metalness: 0.52,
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

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id.length > 0 ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;
    const isLod1 = lodLevel >= 1;

    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
    buildDesertSandBaseAndOutcrop(g, isLod1);
    buildMinerPickaxeOreBasketAndLamp(g, isLod1);

    const vaneGrid = buildSurveyVaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.68,
        metalness: 0.42,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachKineticChild(
        handle,
        VANE_NODE,
        vaneGrid,
        [wx(VANE_X), wy(VANE_PIVOT_Y), wz(VANE_Z)],
        +(-17.5 * VS).toFixed(5),
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
