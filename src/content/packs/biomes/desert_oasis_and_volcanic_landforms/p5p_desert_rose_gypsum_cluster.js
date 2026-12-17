/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/p5p_desert_rose_gypsum_cluster.js
 * Phase 5 (Wave P5B30) Pure-Hard-Voxel Prop Upgrade:
 * `c10_dsv_desert_rose_gypsum_cluster` (沙漠玫瑰石簇 / Desert Rose Gypsum Crystal Cluster).
 * Pack: `pack_c10_desert_oasis_and_volcanic_landforms`.
 *
 * Pure deterministic hard-voxel desert mineral landmark prop:
 * - Layered weathered red-ochre sandstone outcrop and golden drifting sand base grounded flush at Y = 0
 * - Five blooming desert-rose gypsum crystal rosettes composed of intersecting tabular rose-terracotta, cream-ivory, and sand-gold crystal petals
 * - Warm amber-gold luminescent crystal hearts (`emissive_glow`) gleaming from the rose cores in every night angle
 * - Geologist's oak specimen box with harvested gypsum samples, leaning forged-iron rock pick, and a kinetic wind-driven expedition survey pennant (`mode: 'wind', axis: [1, 0, 0]`)
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_desert_rose_gypsum_cluster';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_dsv_desert_rose_gypsum_cluster',
    name: '沙漠玫瑰石簇',
    nameEn: 'Desert Rose Gypsum Crystal Cluster',
    lore: '大漠盐碱洼地自然结晶出的瑰丽巨型沙漠玫瑰石膏晶簇，赭红风化砂岩与金黄流沙基座上盛放五朵错落层叠的板状石膏晶体玫瑰花瓣，花心嵌温润琥珀金微光结晶体，旁置勘探铁镐、标本木匣与随风轻摆的勘探标旗。',
    category: 'prop',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'decor',
    interactionActionId: 'harvest_desert_rose_sample',
    tags: Object.freeze(['biomes', 'desert_oasis', 'desert_rose', 'gypsum_cluster', 'prop']),
});

const VS = 0.012;
const GRID_W = 104;
const GRID_H = 88;
const GRID_D = 96;

// Exact occupied footprint envelope: X = 8..95 (1.056m), Z = 8..87 (0.960m)
const ENV_X0 = 8;
const ENV_X1 = 95;
const ENV_Z0 = 8;
const ENV_Z1 = 87;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 48.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PENNANT_NODE = 'survey_wind_pennant';
const POLE_X = 82;
const POLE_Z = 68;
const PENNANT_BASE_Y = 54;
const PENNANT_PIVOT_Y = 62;

const PALETTE = Object.freeze({
    redrockDeep: 0x732e1a,
    redrockMid: 0xa34c2b,
    redrockOchre: 0xc77644,
    sandGold: 0xdfb177,
    sandBright: 0xedd19d,
    gypsumRoseDeep: 0xb5654a,
    gypsumRoseMid: 0xd48e6a,
    gypsumCream: 0xebd3b7,
    gypsumIvory: 0xf7ece0,
    gypsumAmber: 0xd99b4e,
    glowAmber: 0xffb840,
    glowCore: 0xfff0b0,
    oakDark: 0x4d321e,
    oakMid: 0x7d5536,
    ironDark: 0x2b2f38,
    ironMid: 0x525966,
    brassMid: 0xc9993a,
    brassBright: 0xf2d16b,
    pennantCrimson: 0xb52b2b,
    pennantGold: 0xebd167,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_REDROCK_DEEP = paint('ashlar', PALETTE.redrockDeep);
const P_REDROCK_MID = paint('ashlar', PALETTE.redrockMid);
const P_REDROCK_OCHRE = paint('ashlar', PALETTE.redrockOchre);
const P_SAND_GOLD = paint('plaster', PALETTE.sandGold);
const P_SAND_BRIGHT = paint('plaster', PALETTE.sandBright);
const P_GYPSUM_DEEP = paint('glaze', PALETTE.gypsumRoseDeep);
const P_GYPSUM_MID = paint('glaze', PALETTE.gypsumRoseMid);
const P_GYPSUM_CREAM = paint('plaster', PALETTE.gypsumCream);
const P_GYPSUM_IVORY = paint('plaster', PALETTE.gypsumIvory);
const P_GYPSUM_AMBER = paint('glaze', PALETTE.gypsumAmber);
const P_GLOW_AMBER = paint('metal', PALETTE.glowAmber);
const P_GLOW_CORE = paint('metal', PALETTE.glowCore);
const P_OAK_DARK = paint('timber', PALETTE.oakDark);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_IRON_DARK = paint('metal', PALETTE.ironDark);
const P_IRON_MID = paint('metal', PALETTE.ironMid);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_PENNANT_RED = paint('silk', PALETTE.pennantCrimson);
const P_PENNANT_GOLD = paint('silk', PALETTE.pennantGold);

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
    shortName: 'desert_rose_gypsum_cluster',
    category: 'prop',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'storage', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.528, y: 0, z: -0.48 }),
        max: Object.freeze({ x: 0.528, y: 0.96, z: 0.48 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'desert_rose_gypsum_cluster',
    functionalSlotType: 'decor',
    interactionType: 'harvest_desert_rose_sample',
    surfaceTopY: wy(24),
    storageProfile: Object.freeze({
        slots: 3,
        capacityKg: 18,
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(23), z: wz(74), hx: 0.14, hz: 0.12 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_desert_rose_inspect',
            '沙漠玫瑰石簇勘探采样位',
            [0, 0, 0.96],
            [0, wy(28), 0.56],
            [0, 0, 1.14]
        ),
        makeSocket(
            'sock_desert_rose_crate',
            '矿工标本木匣存放位',
            [wx(23), 0, 0.92],
            [wx(23), wy(12), wz(74)],
            [wx(23), 0, 1.1]
        ),
        makeSocket(
            'sock_desert_rose_pennant',
            '勘探矿石标旗风向标',
            [wx(POLE_X), 0, 0.92],
            [wx(POLE_X), wy(PENNANT_PIVOT_Y), wz(POLE_Z)],
            [wx(POLE_X), 0, 1.1],
            PENNANT_NODE
        ),
        makeSocket(
            'sock_desert_rose_glow',
            '琥珀金微光晶簇核心',
            [0, 0, 0.96],
            [0, wy(44), 0],
            [0, 0, 1.14]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: PENNANT_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        speed: 2.6,
        amplitude: 0.24,
        pivot: Object.freeze([wx(POLE_X), wy(PENNANT_PIVOT_Y), wz(POLE_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'desert_rose_survey_station',
            kind: 'station',
            domain: 'mineral_survey',
            socket: 'sock_desert_rose_inspect',
            at: Object.freeze([0, wy(32), 0]),
        }),
        Object.freeze({
            id: 'desert_rose_sample_storage',
            kind: 'storage',
            socket: 'sock_desert_rose_crate',
            at: Object.freeze([wx(23), wy(12), wz(74)]),
            slots: 3,
            accepts: Object.freeze(['gypsum_crystal', 'mineral_sample', 'survey_note']),
        }),
        Object.freeze({
            id: 'control_survey_wind_pennant',
            kind: 'control',
            socket: 'sock_desert_rose_pennant',
            node: PENNANT_NODE,
            at: Object.freeze([wx(POLE_X), wy(PENNANT_PIVOT_Y), wz(POLE_Z)]),
        }),
        Object.freeze({
            id: 'light_desert_rose_amber_core',
            kind: 'light',
            socket: 'sock_desert_rose_glow',
            at: Object.freeze([0, wy(44), 0]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL HELPERS (STRICT g.dimX / g.dimY / g.dimZ BOUNDS)
// =============================================================================

function setVox(g, x, y, z, painter, mat = 'stone') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, painter(ix, iy, iz), mat);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, painter, mat = 'stone') {
    const xa = Math.max(0, Math.min(x0, x1));
    const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ya = Math.max(0, Math.min(y0, y1));
    const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
    const za = Math.max(0, Math.min(z0, z1));
    const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let x = xa; x <= xb; x++) {
        for (let y = ya; y <= yb; y++) {
            for (let z = za; z <= zb; z++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const xa = Math.max(0, Math.min(x0, x1));
    const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ya = Math.max(0, Math.min(y0, y1));
    const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
    const za = Math.max(0, Math.min(z0, z1));
    const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let x = xa; x <= xb; x++) {
        for (let y = ya; y <= yb; y++) {
            for (let z = za; z <= zb; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

// =============================================================================
// SCULPTED SUB-COMPONENTS: TABULAR DESERT ROSE GYPSUM CRYSTALS
// =============================================================================

/**
 * Sculpt a single tilted, fan-shaped tabular gypsum crystal "rose petal" radiating from (cx, cy, cz).
 * Guaranteed thick enough (2-3 voxels) to remain 100% 6-connected to the blossom heart.
 */
function sculptTabularPetal(g, cx, cy, cz, yaw, pitch, length, width, thickness = 1.15) {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    // Local petal axes:
    // U = outward radial growth axis
    // V = lateral petal blade width axis (horizontal tangent)
    // N = normal to crystal plate (thickness)
    const ux = cosY * cosP;
    const uy = sinP;
    const uz = sinY * cosP;

    const vx = -sinY;
    const vy = 0;
    const vz = cosY;

    const nx = -cosY * sinP;
    const ny = cosP;
    const nz = -sinY * sinP;

    const uSteps = Math.ceil(length * 1.45);
    const vSteps = Math.ceil(width * 1.35);

    for (let iu = 0; iu <= uSteps; iu++) {
        const uFrac = iu / uSteps; // 0 at base -> 1 at outer rounded crystal rim
        const u = uFrac * length;
        // Lenticular / obovate desert-rose petal width profile (widest around uFrac = 0.65)
        const halfW = width * Math.sin(Math.pow(uFrac, 0.72) * Math.PI * 0.92);
        const halfT = thickness * (1.0 - 0.35 * uFrac);

        for (let iv = -vSteps; iv <= vSteps; iv++) {
            const v = (iv / Math.max(1, vSteps)) * width;
            if (Math.abs(v) > halfW) continue;
            const vRatio = Math.abs(v) / Math.max(0.5, halfW);
            const rimDist = Math.max(uFrac, vRatio);

            for (let nStep = -1; nStep <= 1; nStep++) {
                const n = nStep * halfT;
                const px = Math.round(cx + u * ux + v * vx + n * nx);
                const py = Math.round(cy + u * uy + v * vy + n * ny);
                const pz = Math.round(cz + u * uz + v * vz + n * nz);

                // Warm rose-terracotta core -> amber/cream mid-blade -> frosted sand-ivory outer rim
                let painter = P_GYPSUM_MID;
                let mat = 'stone';
                if (rimDist >= 0.84) {
                    painter = (px + py + pz) % 2 === 0 ? P_GYPSUM_IVORY : P_SAND_BRIGHT;
                    mat = 'stone';
                } else if (rimDist >= 0.56) {
                    painter = (px + pz) % 3 === 0 ? P_GYPSUM_AMBER : P_GYPSUM_CREAM;
                    mat = 'metal';
                } else if (uFrac < 0.28) {
                    painter = P_GYPSUM_DEEP;
                    mat = 'stone';
                }
                setVox(g, px, py, pz, painter, mat);
            }
        }
    }
}

/**
 * Sculpt a complete multi-whorl desert rose gypsum rosette with a solid mineral heart
 * and optional glowing warm amber-gold crystal core (`emissive_glow >= 2x2x2`).
 */
function sculptDesertRoseBlossom(g, cx, cy, cz, scale, hasGlowCore = true) {
    // Solid gypsum core stem anchoring blossom seamlessly down into the sandstone base
    const heartR = Math.max(3, Math.round(scale * 0.28));
    for (let dx = -heartR; dx <= heartR; dx++) {
        for (let dy = -heartR - 4; dy <= heartR; dy++) {
            for (let dz = -heartR; dz <= heartR; dz++) {
                if (Math.hypot(dx, dy * 0.7, dz) <= heartR + 0.5) {
                    setVox(g, cx + dx, cy + dy, cz + dz, P_GYPSUM_DEEP, 'stone');
                }
            }
        }
    }

    // Outer lower whorl: 7 broad low-pitch spreading crystal petals
    const outerCount = 7;
    for (let i = 0; i < outerCount; i++) {
        const yaw = (i / outerCount) * Math.PI * 2 + 0.2;
        const pitch = 0.22 + (i % 2) * 0.14;
        sculptTabularPetal(g, cx, cy, cz, yaw, pitch, scale * 1.0, scale * 0.44, 1.2);
    }

    // Middle whorl: 6 elevated medium-pitch overlapping petals
    const midCount = 6;
    for (let i = 0; i < midCount; i++) {
        const yaw = (i / midCount) * Math.PI * 2 + 0.65;
        const pitch = 0.62 + (i % 2) * 0.14;
        sculptTabularPetal(g, cx, cy + 2, cz, yaw, pitch, scale * 0.82, scale * 0.36, 1.1);
    }

    // Inner crown whorl: 4 steep upright central crystal blades framing the glowing heart
    const innerCount = 4;
    for (let i = 0; i < innerCount; i++) {
        const yaw = (i / innerCount) * Math.PI * 2 + 0.35;
        const pitch = 1.08;
        sculptTabularPetal(g, cx, cy + 3, cz, yaw, pitch, scale * 0.58, scale * 0.26, 1.0);
    }

    // Warm amber-gold luminescent gypsum crystal heart rising from blossom center
    if (hasGlowCore) {
        const glowH = Math.max(5, Math.round(scale * 0.55));
        for (let dy = 0; dy <= glowH; dy++) {
            const r = dy >= glowH - 1 ? 1.2 : 2.1;
            for (let dx = -2; dx <= 2; dx++) {
                for (let dz = -2; dz <= 2; dz++) {
                    if (Math.hypot(dx, dz) <= r) {
                        const isInner = Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && dy >= 2 && dy <= glowH - 2;
                        setVox(g, cx + dx, cy + 3 + dy, cz + dz, isInner ? P_GLOW_CORE : P_GLOW_AMBER, 'emissive_glow');
                    }
                }
            }
        }
    }
}

// =============================================================================
// MAIN STATIC GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // -------------------------------------------------------------------------
    // 1. WEATHERED RED-OCHRE SANDSTONE OUTCROP & GOLDEN DRIFTING SAND BASE (y = 0..22)
    //    Organic jagged desert strata spanning X = 8..95, Z = 8..87, grounded flush at y = 0
    // -------------------------------------------------------------------------
    for (let x = 8; x <= 95; x++) {
        const dx = (x - 52) / 43.5;
        for (let z = 8; z <= 87; z++) {
            const dz = (z - 48) / 39.5;
            const ang = Math.atan2(dz, dx);
            // Multi-lobed organic desert outcrop contour (zero artificial circle!)
            const lobe = 0.86 + 0.14 * Math.cos(ang * 3 + 0.4) + 0.08 * Math.sin(ang * 5 - 0.8);
            const rNorm = Math.hypot(dx, dz) / lobe;
            if (rNorm > 1.0) continue;

            // Layered wind-carved sandstone mesa elevation with sand-filled hollows
            const strataWave = Math.sin(x * 0.14 + z * 0.08) * 2.5 + Math.cos(z * 0.18 - x * 0.06) * 2.0;
            const maxH = Math.max(2, Math.round((1.0 - rNorm * rNorm) * 19 + strataWave));

            for (let y = 0; y <= maxH; y++) {
                // Golden drifting sand pooling in lower aprons and top crevices
                const isSandDrift = (y === maxH && rNorm > 0.52) || (y <= 3 && rNorm > 0.78);
                let p;
                if (isSandDrift) {
                    p = (x + z) % 3 === 0 ? P_SAND_BRIGHT : P_SAND_GOLD;
                } else {
                    const band = Math.floor((y + Math.sin(x * 0.12) * 1.5) / 3) % 4;
                    p = band === 0 ? P_REDROCK_DEEP : (band === 1 ? P_REDROCK_MID : (band === 2 ? P_REDROCK_OCHRE : P_SAND_GOLD));
                }
                setVox(g, x, y, z, p, 'stone');
            }
        }
    }

    // Ensure exact symmetric envelope anchors on X = 8..95 and Z = 8..87 at y = 0..2
    paintBox(g, 8, 0, 44, 15, 2, 52, P_SAND_GOLD, 'stone');
    paintBox(g, 88, 0, 44, 95, 2, 52, P_SAND_GOLD, 'stone');
    paintBox(g, 48, 0, 8, 56, 2, 15, P_REDROCK_OCHRE, 'stone');
    paintBox(g, 48, 0, 80, 56, 2, 87, P_SAND_GOLD, 'stone');

    // -------------------------------------------------------------------------
    // 2. FIVE BLOOMING DESERT-ROSE GYPSUM CRYSTAL ROSETTES (y = 14..66)
    // -------------------------------------------------------------------------
    // Grand Central Desert Rose (tallest, 23-voxel spread, prominent glowing amber crystal crown)
    sculptDesertRoseBlossom(g, 52, 23, 46, 22, true);
    // Left-Front Medium Desert Rose
    sculptDesertRoseBlossom(g, 31, 17, 54, 14, true);
    // Right-Back Medium Desert Rose
    sculptDesertRoseBlossom(g, 71, 19, 36, 15, true);
    // Front-Right Smaller Desert Rose
    sculptDesertRoseBlossom(g, 63, 15, 64, 11, false);
    // Left-Back Smaller Desert Rose
    sculptDesertRoseBlossom(g, 35, 16, 29, 11, false);

    // Tall central luminous amber gypsum crystal spire rising cleanly from the main rose heart (y = 32..56)
    // Guarantees brilliant warm amber-gold night visibility from Front, Back, and Side +90°!
    for (let y = 32; y <= 55; y++) {
        const r = y >= 52 ? 1.2 : (y >= 46 ? 2.1 : 2.8);
        for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
                if (Math.hypot(dx, dz) <= r) {
                    const isCore = Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && y >= 36 && y <= 51;
                    setVox(g, 52 + dx, y, 46 + dz, isCore ? P_GLOW_CORE : P_GLOW_AMBER, 'emissive_glow');
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 3. GEOLOGIST'S OAK SPECIMEN CRATE & LEANING IRON ROCK-PICK (FRONT-LEFT)
    // -------------------------------------------------------------------------
    // Grounded oak specimen crate (X = 14..32, Z = 66..80, y = 0..12)
    paintBox(g, 14, 0, 66, 32, 10, 80, P_OAK_DARK, 'wood');
    clearBox(g, 16, 4, 68, 30, 10, 78);
    // Iron corner bands on specimen crate
    for (const [cx, cz] of [[14, 66], [32, 66], [14, 80], [32, 80]]) {
        paintBox(g, cx, 0, cz, cx, 10, cz, P_IRON_DARK, 'metal');
    }
    // Sand cushion & two harvested miniature pink gypsum rosettes inside crate
    paintBox(g, 16, 3, 68, 30, 5, 78, P_SAND_BRIGHT, 'stone');
    sculptTabularPetal(g, 21, 6, 73, 0.4, 0.5, 5, 2.4, 0.9);
    sculptTabularPetal(g, 21, 6, 73, 2.5, 0.55, 5, 2.4, 0.9);
    sculptTabularPetal(g, 27, 6, 74, 1.2, 0.45, 4.5, 2.2, 0.9);
    sculptTabularPetal(g, 27, 6, 74, 4.1, 0.55, 4.5, 2.2, 0.9);

    // Prospector's forged-iron rock pick leaning against front sandstone shelf (X = 36..44, Z = 68..76, y = 0..24)
    for (let i = 0; i <= 20; i++) {
        const py = 2 + i;
        const pz = 76 - Math.round(i * 0.35);
        paintBox(g, 39, py, pz, 40, py + 1, pz + 1, i % 4 === 0 ? P_OAK_DARK : P_OAK_MID, 'wood');
    }
    // Forged steel pickaxe head at top of handle (y = 20..23, Z = 68..70, X = 33..46)
    paintBox(g, 38, 20, 68, 41, 23, 71, P_IRON_DARK, 'metal');
    for (let dx = 1; dx <= 6; dx++) {
        setVox(g, 41 + dx, 22 - Math.floor(dx * 0.35), 69, P_IRON_MID, 'metal'); // tapered pick point
        setVox(g, 41 + dx, 21 - Math.floor(dx * 0.35), 69, P_IRON_DARK, 'metal');
        setVox(g, 38 - dx, 22 - Math.floor(dx * 0.2), 69, P_IRON_MID, 'metal'); // flat hammer poll
        setVox(g, 38 - dx, 21 - Math.floor(dx * 0.2), 69, P_IRON_DARK, 'metal');
    }

    // -------------------------------------------------------------------------
    // 4. EXPEDITION GEOLOGICAL SURVEY POLE (FRONT-RIGHT, POLE_X = 82, POLE_Z = 68)
    // -------------------------------------------------------------------------
    // Stone cairn collar stabilizing survey pole at y = 0..10
    for (let y = 0; y <= 10; y++) {
        const r = Math.max(2, 5.5 - y * 0.35);
        for (let dx = -5; dx <= 5; dx++) {
            for (let dz = -5; dz <= 5; dz++) {
                if (Math.hypot(dx, dz) <= r) {
                    setVox(g, POLE_X + dx, y, POLE_Z + dz, y % 3 === 0 ? P_REDROCK_DEEP : P_REDROCK_MID, 'stone');
                }
            }
        }
    }
    // Slender brass-banded oak survey pole rising to y = 68
    for (let y = 8; y <= 68; y++) {
        const isBand = y === 24 || y === 44 || y === 62 || y === 68;
        paintBox(
            g,
            POLE_X,
            y,
            POLE_Z,
            POLE_X + 1,
            y,
            POLE_Z + 1,
            isBand ? P_BRASS_BRIGHT : P_OAK_DARK,
            isBand ? 'metal' : 'wood'
        );
    }
    // Top brass spear finial on pole (y = 69..72)
    paintBox(g, POLE_X, 69, POLE_Z, POLE_X + 1, 71, POLE_Z + 1, P_BRASS_MID, 'metal');
    setVox(g, POLE_X, 72, POLE_Z, P_BRASS_BRIGHT, 'metal');

    return g;
}

// =============================================================================
// KINETIC CHILD GRID: WIND-FLUTTERING EXPEDITION SURVEY PENNANT
// =============================================================================

function buildSurveyPennantGrid() {
    // Centered symmetrically around the pole mount at X = 12, Z = 4, height 14 (y = 0..13)
    // Main crimson-gold pennant streams to -X (X = 0..11) and brass counterweight arrow to +X (X = 13..24)
    // so the occupied X/Z box is 100% symmetric around the pole!
    const gw = 25;
    const gh = 14;
    const gd = 7;
    const cx = 12;
    const cz = 3;
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });

    // Brass swivel collar sleeve around pole (X = 11..13, y = 3..12, Z = 2..4)
    paintBox(g, cx - 1, 3, cz - 1, cx + 1, 12, cz + 1, P_BRASS_MID, 'metal');
    paintBox(g, cx - 1, 12, cz - 1, cx + 1, 13, cz + 1, P_BRASS_BRIGHT, 'metal');

    // Horizontal brass crossbar arm (X = 1..23, y = 11)
    paintBox(g, 1, 11, cz, 23, 11, cz, P_BRASS_MID, 'metal');
    setVox(g, 24, 11, cz, P_BRASS_BRIGHT, 'metal'); // brass pointer tip (+X)
    setVox(g, 22, 12, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, 22, 10, cz, P_BRASS_BRIGHT, 'metal');

    // Waving crimson & gold expedition survey pennant banner streaming toward -X (X = 0..11, y = 2..11)
    for (let x = 0; x <= 11; x++) {
        const distFromPole = 11 - x; // 0..11
        const waveZ = cz + Math.round(Math.sin(distFromPole * 0.55) * 1.2);
        const drop = Math.max(2, Math.round(9 - distFromPole * 0.55));
        for (let dy = 0; dy <= drop; dy++) {
            const y = 11 - dy;
            const isGoldTrim = dy === 0 || dy === drop || (distFromPole >= 3 && distFromPole <= 5 && dy >= 2 && dy <= 4);
            setVox(g, x, y, waveZ, isGoldTrim ? P_PENNANT_GOLD : P_PENNANT_RED, isGoldTrim ? 'metal' : 'wood');
        }
    }

    return g;
}

// =============================================================================
// KINETIC CHILD ATTACHMENT HELPER (ZERO DOUBLE-OFFSET, VECTOR3 POSITION)
// =============================================================================

function attachKineticChild(handle, nodeName, grid, posArr, pivotArr, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}_${nodeName}`, grid, {
        roughness: 0.42,
        metalness: 0.45,
        groundOffsetY: 0,
        lodLevel,
    });
    const childObj = childHandle.object3D;
    childObj.name = nodeName;
    childObj.isBone = true;
    childObj.position = new Vector3(posArr[0], posArr[1], posArr[2]);
    childObj.pivot = new Vector3(pivotArr[0], pivotArr[1], pivotArr[2]);
    childObj.rotation = new Euler(0, 0, 0);
    childObj.quaternion = new Quaternion();
    childObj.scale = new Vector3(1, 1, 1);

    if (Array.isArray(childObj.buffers)) {
        for (const buf of childObj.buffers) {
            if (buf && buf.materialKey) buf.name = buf.materialKey;
        }
    }

    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(childObj);
    return childObj;
}

// =============================================================================
// ENTRYPOINT: build(id, ctx)
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
    const resolvedId = typeof id === 'string' && id.length > 0 ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const pennantGrid = buildSurveyPennantGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(pennantGrid, PENNANT_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.56,
        metalness: 0.24,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach wind-driven expedition survey pennant on the geological pole (zero double-offset)
    attachKineticChild(
        handle,
        PENNANT_NODE,
        pennantGrid,
        [wx(POLE_X), wy(PENNANT_BASE_Y), wz(POLE_Z)],
        [wx(POLE_X), wy(PENNANT_PIVOT_Y), wz(POLE_Z)],
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
