/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p5f_autumn_strongman_bout_stage.js
 * Phase 5 (Wave P5B22) Autumn Harvest Festival Furnishing Upgrade:
 * `c8_fest_autumn_strongman_bout_stage` (力士角力台 / Harvest Strongman Wrestling Stage).
 * Pack: `pack_c8_seasonal_festivals_and_fairs`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_autumn_strongman_bout_stage';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_fest_autumn_strongman_bout_stage',
    name: '力士角力台',
    nameEn: 'Harvest Strongman Wrestling Stage',
    lore: '秋收节庆木质八角高台角力擂台，前设宽大踏步木阶，四根红白漆角柱绕粗麻绳围栏与节庆彩旗串，台面铺暖黄细沙角力圈并饰金麦穗徽记；台畔陈列锻铁举重石锁、冠军铜腰带酒爵案与可摆动大号铜锣架，四角柱顶悬暖橙丰收南瓜纸灯笼，入夜热闹喜庆。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    actionId: 'act_challenge_harvest_bout_champion',
    tags: Object.freeze(['culture', 'festival', 'autumn_harvest', 'wrestling_stage', 'c8']),
});

const VS = 0.03;
const GRID_W = 96;
const GRID_H = 84;
const GRID_D = 96;

// Exact occupied footprint envelope: X = 6..89 (2.52m), Z = 6..89 (2.52m)
const ENV_X0 = 6;
const ENV_X1 = 89;
const ENV_Z0 = 6;
const ENV_Z1 = 89;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 48.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 48.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const GONG_NODE = 'bout_bronze_gong';

const PALETTE = Object.freeze({
    oakDeep: 0x3c2516,
    oakDark: 0x573620,
    oakMid: 0x784c2d,
    oakWarm: 0x9b663d,
    oakLight: 0xba8454,
    stoneDark: 0x4e5258,
    stoneGrey: 0x6b6f75,
    ironBlack: 0x23272e,
    ironMid: 0x3d434f,
    bronzeDark: 0x7d5820,
    bronzeMid: 0xb88530,
    bronzeGold: 0xe8bc4f,
    festRed: 0xb52424,
    festRedDark: 0x821919,
    festCream: 0xf4ebd6,
    festGold: 0xe8b538,
    festOrange: 0xd96820,
    festTeal: 0x286963,
    sandWarm: 0xe6c88a,
    sandLight: 0xf0d9a3,
    sandEdge: 0xc9a565,
    wheatGold: 0xe8b93c,
    wheatDeep: 0xc28f22,
    hempRope: 0xb89662,
    hempDark: 0x8f7142,
    pumpkinSkin: 0xe06819,
    pumpkinRib: 0xb84810,
    pumpkinStem: 0x3d6328,
    amberCore: 0xffd966,
    amberWarm: 0xff9e2c,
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
const UPSCALE = VS / TARGET_VS; // 1.5x

export const spec = Object.freeze({
    id: entryId,
    shortName: 'autumn_strongman_bout_stage',
    name: '力士角力台',
    nameEn: 'Harvest Strongman Wrestling Stage',
    category: 'furnishing',
    voxelSizeMeters: TARGET_VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.26, y: 0, z: -1.26 }),
        max: Object.freeze({ x: 1.26, y: 2.22, z: 1.26 }),
    }),
    signals: Object.freeze(['station', 'stage', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'decor',
    functionalSlotType: 'decor',
    interactionType: 'act_challenge_harvest_bout_champion',
    wallAffinity: false,
    footprintW: 3,
    footprintD: 3,
    lightRadiusM: 5.5,
    surfaceTopY: wy(16),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(48), z: wz(46), hx: 0.78, hz: 0.78 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c8_fest_strongman_bout_entry',
            '前侧登台角力入口',
            [wx(48), 0, wz(102)],
            [wx(48), wy(16), wz(78)],
            [wx(48), 0, wz(106)],
        ),
        makeSocket(
            'sock_c8_fest_strongman_bout_gong',
            '右侧开赛大铜锣架',
            [wx(98), 0, wz(48)],
            [wx(85), wy(32), wz(48)],
            [wx(102), 0, wz(48)],
            GONG_NODE,
        ),
        makeSocket(
            'sock_c8_fest_strongman_bout_lantern',
            '四角丰收南瓜纸灯笼',
            [wx(23), 0, wz(86)],
            [wx(23), wy(64), wz(70)],
            [wx(23), 0, wz(92)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: GONG_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.22,
        speed: 1.5,
        phase: 0,
        pivot: Object.freeze([wx(84), wy(25), wz(47.5)]),
        label: '开赛大号青铜锣',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'strongman_bout_arena_station',
            kind: 'station',
            domain: 'festival_bout',
            socket: 'sock_c8_fest_strongman_bout_entry',
            at: Object.freeze([wx(48), wy(16), wz(46)]),
        }),
        Object.freeze({
            id: 'strongman_sand_ring_surface',
            kind: 'surface',
            socket: 'sock_c8_fest_strongman_bout_entry',
            at: Object.freeze([wx(48), wy(16), wz(46)]),
            clearanceM: Object.freeze([1.4, 1.5, 1.4]),
            accepts: Object.freeze(['stone_lock', 'champion_belt', 'wine_chalice', 'trophy']),
        }),
        Object.freeze({
            id: 'bout_bronze_gong_control',
            kind: 'control',
            node: GONG_NODE,
            socket: 'sock_c8_fest_strongman_bout_gong',
            at: Object.freeze([wx(84), wy(33), wz(47.5)]),
        }),
        Object.freeze({
            id: 'harvest_pumpkin_lanterns_light',
            kind: 'light',
            socket: 'sock_c8_fest_strongman_bout_lantern',
            at: Object.freeze([wx(23), wy(64), wz(70)]),
        }),
    ]),
});

// =============================================================================
// IMMEDIATE-EVALUATED SURFACE PAINTING HELPERS
// =============================================================================

const _paintFnCache = new Map();
function evalPaint(surface, baseHex, x, y, z) {
    const key = `${surface}:${baseHex}`;
    let fn = _paintFnCache.get(key);
    if (!fn) {
        fn = paint(surface, baseHex);
        _paintFnCache.set(key, fn);
    }
    return fn(x, y, z);
}

function setCell(g, x, y, z, surface, baseHex, matKey = surface) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    if (matKey) {
        g.set(x, y, z, col, matKey);
    } else {
        g.set(x, y, z, col);
    }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, baseHex, matKey = undefined) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let z = az; z <= bz; z++) {
        for (let y = ay; y <= by; y++) {
            for (let x = ax; x <= bx; x++) {
                setCell(g, x, y, z, surface, baseHex, matKey);
            }
        }
    }
}

function fillCylinderY(g, cx, y0, y1, cz, radius, surface, baseHex, matKey = undefined) {
    const r2 = radius * radius;
    const x0 = Math.floor(cx - radius - 1);
    const x1 = Math.ceil(cx + radius + 1);
    const z0 = Math.floor(cz - radius - 1);
    const z1 = Math.ceil(cz + radius + 1);
    for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
            for (let x = x0; x <= x1; x++) {
                const dx = x - cx;
                const dz = z - cz;
                if (dx * dx + dz * dz <= r2) {
                    setCell(g, x, y, z, surface, baseHex, matKey);
                }
            }
        }
    }
}

function fillEmissiveBox(g, x0, y0, z0, x1, y1, z1, hexCore, hexOuter, matKey = 'emissive_glow') {
    for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
                const isEdge = x === x0 || x === x1 || y === y0 || y === y1 || z === z0 || z === z1;
                setCell(g, x, y, z, 'plaster', isEdge ? hexOuter : hexCore, matKey);
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: OSCILLATING EMBOSSED BRONZE BOUT GONG ON TRUNNION CRADLE
// =============================================================================

function buildBronzeGongGrid() {
    // 10 x 18 x 16 embossed bronze gong disc mounted on a rocking brass lower trunnion yoke
    // localMinY === 0 (zero double-offset!); rocks gently around X axis (axis: [1, 0, 0])
    const pw = 10;
    const ph = 18;
    const pd = 16;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Lower rocking bronze yoke saddle & pivot axle at y = 0..2
    fillBox(pg, 3, 0, 5, 6, 2, 10, 'metal', PALETTE.bronzeDark);
    fillBox(pg, 1, 0, 7, 8, 1, 8, 'metal', PALETTE.ironBlack);

    // Massive circular embossed bronze gong disc centered at (x=4.5, y=10, z=7.5), facing +-X!
    const cy = 10;
    const cz = 7.5;
    for (let y = 3; y <= 17; y++) {
        for (let z = 1; z <= 14; z++) {
            const dy = y - cy;
            const dz = z - cz;
            const d2 = dy * dy + dz * dz;
            if (d2 <= 46) {
                const isRim = d2 >= 32;
                const isBoss = d2 <= 9;
                const tone = isBoss ? PALETTE.bronzeGold : (isRim ? PALETTE.bronzeDark : PALETTE.bronzeMid);
                fillBox(pg, 4, y, z, 5, y, z, 'metal', tone);
                if (isBoss) {
                    // Raised golden center boss on both +X and -X faces
                    setCell(pg, 3, y, z, 'metal', PALETTE.bronzeGold);
                    setCell(pg, 6, y, z, 'metal', PALETTE.bronzeGold);
                } else if (isRim) {
                    // Thickened gong outer flange
                    setCell(pg, 3, y, z, 'metal', PALETTE.bronzeDark);
                    setCell(pg, 6, y, z, 'metal', PALETTE.bronzeDark);
                }
            }
        }
    }

    // Crimson silk decorative tassel loops at top of gong rim (y = 16..17)
    fillBox(pg, 4, 16, 4, 5, 17, 5, 'silk', PALETTE.festRed);
    fillBox(pg, 4, 16, 10, 5, 17, 11, 'silk', PALETTE.festRed);

    return pg;
}

function attachOscillatingGongChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
    let minX = subGrid.dimX;
    let maxX = -1;
    let minZ = subGrid.dimZ;
    let maxZ = -1;
    for (let z = 0; z < subGrid.dimZ; z++) {
        for (let y = 0; y < subGrid.dimY; y++) {
            for (let x = 0; x < subGrid.dimX; x++) {
                if (subGrid.get(x, y, z) !== 0) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (z < minZ) minZ = z;
                    if (z > maxZ) maxZ = z;
                }
            }
        }
    }
    const occMidX = (minX + maxX + 1) * 0.5;
    const occMidZ = (minZ + maxZ + 1) * 0.5;
    const shiftX = Number(((pivotVoxelX + 0.5 - occMidX) * VS).toFixed(5));
    const shiftZ = Number(((pivotVoxelZ + 0.5 - occMidZ) * VS).toFixed(5));

    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.65,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 0; i < pos.length; i += 3) {
                pos[i] -= shiftX;
                pos[i + 2] -= shiftZ;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.x = Number((buf.bounds.min.x - shiftX).toFixed(5));
            buf.bounds.max.x = Number((buf.bounds.max.x - shiftX).toFixed(5));
            buf.bounds.min.z = Number((buf.bounds.min.z - shiftZ).toFixed(5));
            buf.bounds.max.z = Number((buf.bounds.max.z - shiftZ).toFixed(5));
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
// REUSABLE FESTIVAL PROP SCULPTORS
// =============================================================================

function sculptStoneLock(g, cx, y0, cz) {
    // Traditional strongman lifting stone-lock (举重石锁): carved granite block + forged-iron grip arch
    fillBox(g, cx - 3, y0, cz - 2, cx + 3, y0 + 3, cz + 2, 'ashlar', PALETTE.stoneGrey);
    fillBox(g, cx - 2, y0 + 1, cz - 2, cx + 2, y0 + 2, cz + 2, 'ashlar', PALETTE.stoneDark);
    // Forged-iron handle pillars & crossbar grip
    fillBox(g, cx - 2, y0 + 4, cz, cx - 2, y0 + 6, cz, 'metal', PALETTE.ironBlack);
    fillBox(g, cx + 2, y0 + 4, cz, cx + 2, y0 + 6, cz, 'metal', PALETTE.ironBlack);
    fillBox(g, cx - 2, y0 + 6, cz, cx + 2, y0 + 6, cz, 'metal', PALETTE.ironMid);
}

function sculptPumpkinLantern(g, cx, yBase, cz) {
    // Brass lantern pedestal saucer atop corner post (yBase..yBase+1)
    fillCylinderY(g, cx, yBase, yBase + 1, cz, 3.2, 'metal', PALETTE.bronzeDark);
    // 3x4x3 solid emissive_glow warm-amber pumpkin core (yBase+2..yBase+5) visible 360°!
    fillEmissiveBox(g, cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 5, cz + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
    // Ribbed orange harvest pumpkin lantern ribs framing the 4 diagonal corners so light pours out all 4 sides!
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        fillBox(g, cx + dx, yBase + 2, cz + dz, cx + dx, yBase + 5, cz + dz, 'plaster', PALETTE.pumpkinRib, 'foliage');
    }
    // Lower & upper carved pumpkin rings
    fillCylinderY(g, cx, yBase + 1, yBase + 2, cz, 2.8, 'plaster', PALETTE.pumpkinSkin, 'foliage');
    fillCylinderY(g, cx, yBase + 6, yBase + 7, cz, 3.0, 'plaster', PALETTE.pumpkinSkin, 'foliage');
    fillCylinderY(g, cx, yBase + 8, yBase + 8, cz, 2.0, 'plaster', PALETTE.pumpkinRib, 'foliage');
    // Re-expose center core cells on yBase+2 so the 3x4x3 emissive core remains unobstructed
    fillEmissiveBox(g, cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 5, cz + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
    // Green curled pumpkin stem finial on top (yBase+9..yBase+11)
    fillBox(g, cx, yBase + 9, cz, cx, yBase + 11, cz, 'timber', PALETTE.pumpkinStem);
    setCell(g, cx + 1, yBase + 11, cz, 'timber', PALETTE.pumpkinStem);
}

function sculptFestiveBuntingSpanX(g, x0, x1, yTop, z) {
    // Horizontal taut hemp suspension line + alternating colorful harvest bunting pennants
    fillBox(g, x0, yTop, z, x1, yTop, z, 'silk', PALETTE.hempRope, 'fabric');
    const colors = [PALETTE.festRed, PALETTE.festGold, PALETTE.festOrange, PALETTE.festCream];
    let idx = 0;
    for (let x = x0 + 3; x <= x1 - 5; x += 5) {
        const col = colors[idx % colors.length];
        idx++;
        fillBox(g, x, yTop - 1, z, x + 2, yTop - 1, z, 'silk', col);
        fillBox(g, x, yTop - 2, z, x + 2, yTop - 2, z, 'silk', col);
        setCell(g, x + 1, yTop - 3, z, 'silk', col);
    }
}

function sculptFestiveBuntingSpanZ(g, x, yTop, z0, z1) {
    fillBox(g, x, yTop, z0, x, yTop, z1, 'silk', PALETTE.hempRope, 'fabric');
    const colors = [PALETTE.festRed, PALETTE.festGold, PALETTE.festOrange, PALETTE.festCream];
    let idx = 0;
    for (let z = z0 + 3; z <= z1 - 5; z += 5) {
        const col = colors[idx % colors.length];
        idx++;
        fillBox(g, x, yTop - 1, z, x, yTop - 1, z + 2, 'silk', col);
        fillBox(g, x, yTop - 2, z, x, yTop - 2, z + 2, 'silk', col);
        setCell(g, x, yTop - 3, z + 1, 'silk', col);
    }
}

// =============================================================================
// MAIN STAGE BODY BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const CX = 47.5;
    const CZ = 46.5;

    // -------------------------------------------------------------------------
    // 1. OCTAGONAL RAISED TIMBER STAGE PLATFORM & STONE FOUNDATION (y = 0..16)
    // -------------------------------------------------------------------------
    for (let z = 12; z <= 80; z++) {
        for (let x = 14; x <= 81; x++) {
            const dx = Math.abs(x - CX);
            const dz = Math.abs(z - CZ);
            // Crisp octagon envelope (half-width 33, diagonal chamfer 49)
            if (dx <= 33 && dz <= 33 && dx + dz <= 49) {
                const isOuterRim = dx >= 31 || dz >= 31 || dx + dz >= 47;
                // Stone base plinth (y = 0..3)
                for (let y = 0; y <= 3; y++) {
                    setCell(g, x, y, z, 'ashlar', isOuterRim ? PALETTE.stoneDark : PALETTE.stoneGrey);
                }
                // Heavy oak stage timber deck body (y = 4..14)
                for (let y = 4; y <= 14; y++) {
                    let tone = PALETTE.oakMid;
                    if (isOuterRim) {
                        // Festive red & gold scalloped bunting trim along outer stage skirt (y = 9..13)
                        if (y >= 10 && y <= 13) {
                            const wave = (x + z) % 6;
                            if (y === 13) tone = PALETTE.festGold;
                            else if (y === 12 || (y === 11 && wave >= 1 && wave <= 4) || (y === 10 && wave >= 2 && wave <= 3)) {
                                setCell(g, x, y, z, 'silk', (Math.floor((x + z) / 6) % 2 === 0) ? PALETTE.festRed : PALETTE.festOrange);
                                continue;
                            } else {
                                tone = PALETTE.oakDark;
                            }
                        } else if (y === 4 || y === 14) {
                            tone = PALETTE.oakDeep;
                        }
                    }
                    setCell(g, x, y, z, 'timber', tone);
                }
                // Stage top deck planks (y = 15..16)
                const dist2 = dx * dx + dz * dz;
                if (dist2 <= 26.5 * 26.5) {
                    // Warm golden fine-sand wrestling ring inside the timber arena
                    const isBoundaryRing = dist2 >= 23.0 * 23.0 && dist2 <= 25.0 * 25.0;
                    const isInnerRing = dist2 >= 11.5 * 11.5 && dist2 <= 12.8 * 12.8;
                    setCell(g, x, 15, z, 'plaster', PALETTE.sandEdge, 'sand');
                    if (isBoundaryRing) {
                        setCell(g, x, 16, z, 'silk', PALETTE.festRed, 'fabric');
                    } else if (isInnerRing) {
                        setCell(g, x, 16, z, 'thatch', PALETTE.wheatDeep, 'thatch');
                    } else {
                        const sandHex = ((x + z) % 5 === 0) ? PALETTE.sandLight : PALETTE.sandWarm;
                        setCell(g, x, 16, z, 'plaster', sandHex, 'sand');
                    }
                } else {
                    // Raised oak octagonal ring curb
                    setCell(g, x, 15, z, 'timber', PALETTE.oakWarm);
                    setCell(g, x, 16, z, 'timber', isOuterRim ? PALETTE.oakDark : PALETTE.oakLight);
                }
            }
        }
    }

    // Golden Wheat-Ear Harvest Crest inlaid at center of sand wrestling circle (y = 16)
    // Crossed wheat stalks + golden grain heads
    for (let k = -8; k <= 8; k++) {
        setCell(g, Math.round(CX + k), 16, Math.round(CZ + k), 'thatch', PALETTE.wheatGold, 'thatch');
        setCell(g, Math.round(CX + k), 16, Math.round(CZ - k), 'thatch', PALETTE.wheatGold, 'thatch');
        if (Math.abs(k) >= 3 && Math.abs(k) <= 7) {
            setCell(g, Math.round(CX + k), 16, Math.round(CZ + k - 1), 'thatch', PALETTE.wheatDeep, 'thatch');
            setCell(g, Math.round(CX + k), 16, Math.round(CZ - k + 1), 'thatch', PALETTE.wheatDeep, 'thatch');
        }
    }
    fillCylinderY(g, CX, 16, 16, CZ, 3.2, 'plaster', PALETTE.festGold, 'sand');
    fillCylinderY(g, CX, 16, 16, CZ, 1.5, 'silk', PALETTE.festRed, 'fabric');

    // -------------------------------------------------------------------------
    // 2. FRONT WOODEN STEPS (+Z ENTRY, x = 39..56, z = 78..89, HITTING ENV_Z1 = 89!)
    // -------------------------------------------------------------------------
    // 4 stepped oak treads climbing from ground y = 0 to stage deck y = 15
    fillBox(g, 39, 0, 86, 56, 3, ENV_Z1, 'timber', PALETTE.oakWarm);
    fillBox(g, 39, 0, 83, 56, 7, 86, 'timber', PALETTE.oakMid);
    fillBox(g, 39, 0, 80, 56, 11, 83, 'timber', PALETTE.oakWarm);
    fillBox(g, 39, 0, 77, 56, 15, 80, 'timber', PALETTE.oakMid);
    // Side oak stringer cheeks & brass step nosing strips
    fillBox(g, 38, 0, 78, 39, 15, ENV_Z1 - 1, 'timber', PALETTE.oakDeep);
    fillBox(g, 56, 0, 78, 57, 15, ENV_Z1 - 1, 'timber', PALETTE.oakDeep);
    fillBox(g, 40, 3, ENV_Z1, 55, 3, ENV_Z1, 'metal', PALETTE.bronzeMid);
    fillBox(g, 40, 7, 86, 55, 7, 86, 'metal', PALETTE.bronzeMid);
    fillBox(g, 40, 11, 83, 55, 11, 83, 'metal', PALETTE.bronzeMid);
    fillBox(g, 40, 15, 80, 55, 15, 80, 'metal', PALETTE.bronzeMid);

    // -------------------------------------------------------------------------
    // 3. FOUR RED-AND-WHITE STRIPED CORNER POSTS, HEMP ROPES & FESTIVE BUNTING
    // -------------------------------------------------------------------------
    const posts = [
        [23, 22], // Rear-Left
        [72, 22], // Rear-Right
        [23, 71], // Front-Left
        [72, 71], // Front-Right
    ];

    for (const [px, pz] of posts) {
        // Heavy brass base collar on stage deck (y = 17..19)
        fillBox(g, px - 2, 17, pz - 2, px + 2, 19, pz + 2, 'metal', PALETTE.bronzeDark);
        // Red & cream horizontally banded festival corner post (y = 20..59)
        for (let y = 20; y <= 59; y++) {
            const band = Math.floor((y - 20) / 4) % 2;
            const tone = band === 0 ? PALETTE.festRed : PALETTE.festCream;
            fillBox(g, px - 1, y, pz - 1, px + 1, y, pz + 1, 'timber', tone);
        }
        // Brass rope-ring collars at y = 28 and y = 40
        fillBox(g, px - 2, 28, pz - 2, px + 2, 29, pz + 2, 'metal', PALETTE.bronzeGold);
        fillBox(g, px - 2, 40, pz - 2, px + 2, 41, pz + 2, 'metal', PALETTE.bronzeGold);
        // Top timber lantern cap & warm glowing harvest pumpkin paper lantern (y = 60..72)
        fillBox(g, px - 2, 58, pz - 2, px + 2, 59, pz + 2, 'timber', PALETTE.oakDark);
        sculptPumpkinLantern(g, px, 60, pz);
    }

    // Double-tier taut thick hemp arena ropes (y = 28..29 and y = 40..41)
    for (const ry of [28, 40]) {
        // Rear span (z = 22)
        fillBox(g, 25, ry, 22, 70, ry + 1, 22, 'silk', PALETTE.hempRope, 'fabric');
        // Left span (x = 23)
        fillBox(g, 23, ry, 24, 23, ry + 1, 69, 'silk', PALETTE.hempRope, 'fabric');
        // Right span (x = 72)
        fillBox(g, 72, ry, 24, 72, ry + 1, 69, 'silk', PALETTE.hempRope, 'fabric');
        // Front entry flanking spans (leaving center steps x = 39..56 open for wrestlers!)
        fillBox(g, 25, ry, 71, 38, ry + 1, 71, 'silk', PALETTE.hempRope, 'fabric');
        fillBox(g, 57, ry, 71, 70, ry + 1, 71, 'silk', PALETTE.hempRope, 'fabric');
    }
    // Front entry flanking short oak gate posts (x = 38 & x = 57, z = 71, y = 17..42)
    for (const gx of [38, 57]) {
        fillBox(g, gx - 1, 17, 70, gx + 1, 41, 72, 'timber', PALETTE.oakDark);
        fillBox(g, gx - 1, 42, 70, gx + 1, 43, 72, 'metal', PALETTE.bronzeGold);
    }

    // Overhead festive bunting pennant garlands connecting all 4 corner posts (y = 55)
    sculptFestiveBuntingSpanX(g, 25, 70, 55, 22);
    sculptFestiveBuntingSpanX(g, 25, 70, 55, 71);
    sculptFestiveBuntingSpanZ(g, 23, 55, 24, 69);
    sculptFestiveBuntingSpanZ(g, 72, 55, 24, 69);

    // Golden Wheat-Ear Harvest Garland Wreaths centered on front & rear overhead crossbeams
    for (const wzBeam of [22, 71]) {
        fillBox(g, 43, 52, wzBeam - 1, 52, 56, wzBeam + 1, 'thatch', PALETTE.wheatGold, 'thatch');
        fillBox(g, 45, 53, wzBeam - 1, 50, 55, wzBeam + 1, 'silk', PALETTE.festRed);
        fillBox(g, 46, 54, wzBeam - 1, 49, 54, wzBeam + 1, 'metal', PALETTE.bronzeGold);
    }

    // -------------------------------------------------------------------------
    // 4. REAR CHAMPION PRIZE PLINTH: BRONZE BELT, GOLDEN CHALICES & BANNER
    // -------------------------------------------------------------------------
    // Placed along rear inner edge of stage (x = 39..56, z = 14..20, y = 17..26)
    fillBox(g, 40, 17, 15, 55, 22, 20, 'timber', PALETTE.oakDark);
    fillBox(g, 41, 20, 16, 54, 23, 21, 'silk', PALETTE.festRed);
    fillBox(g, 41, 22, 21, 54, 22, 21, 'metal', PALETTE.festGold);
    // Champion's heavy brass wrestler belt displayed center-top (x = 45..50, y = 24..27)
    fillBox(g, 45, 24, 17, 50, 27, 19, 'metal', PALETTE.bronzeGold);
    fillBox(g, 47, 25, 19, 48, 26, 19, 'silk', PALETTE.festRed);
    // Twin golden harvest wine chalices flanking the belt
    for (const cxChalice of [42, 53]) {
        fillBox(g, cxChalice, 24, 18, cxChalice + 1, 25, 19, 'metal', PALETTE.bronzeDark);
        fillBox(g, cxChalice, 26, 18, cxChalice + 1, 27, 19, 'metal', PALETTE.bronzeGold);
    }

    // -------------------------------------------------------------------------
    // 5. STRONGMAN STONE-LOCKS & LEFT HARVEST WHEAT-SHEAF BARBELL RACK (HITTING ENV_X0 = 6 & ENV_Z0 = 6!)
    // -------------------------------------------------------------------------
    // Left ground-level oak strongman weight rack + golden wheat-sheaf bundle (x = 6..15, z = 40..54, y = 0..24)
    fillBox(g, ENV_X0, 0, 41, 14, 10, 53, 'timber', PALETTE.oakDark);
    fillBox(g, ENV_X0, 10, 41, 14, 11, 53, 'timber', PALETTE.oakWarm);
    // Heavy forged-iron lifting stone-lock resting on left rack
    sculptStoneLock(g, 10, 12, 47);
    // Standing golden harvest wheat sheaf tied with red ribbon next to rack (x = 7..13, z = 54..61, y = 0..22)
    fillCylinderY(g, 10, 0, 18, 57.5, 3.2, 'thatch', PALETTE.wheatGold, 'thatch');
    fillCylinderY(g, 10, 9, 11, 57.5, 3.4, 'silk', PALETTE.festRed);
    fillCylinderY(g, 10, 19, 22, 57.5, 2.2, 'thatch', PALETTE.wheatDeep, 'thatch');

    // Pair of strongman stone-locks on front-left stage corner deck (y = 17..23)
    sculptStoneLock(g, 28, 17, 65);
    // Rear anchor barrel & strongman wooden mallet rack hitting ENV_Z0 = 6!
    fillCylinderY(g, 47.5, 0, 14, 9, 3.5, 'timber', PALETTE.oakMid);
    fillCylinderY(g, 47.5, 3, 4, 9, 3.7, 'metal', PALETTE.ironBlack);
    fillCylinderY(g, 47.5, 11, 12, 9, 3.7, 'metal', PALETTE.ironBlack);
    fillBox(g, 46, 0, ENV_Z0, 49, 13, 8, 'timber', PALETTE.oakDark);

    // -------------------------------------------------------------------------
    // 6. RIGHT STAGE-SIDE CRIMSON & OAK BRONZE GONG ARCH STAND (x = 79..89, z = 36..59, HITTING ENV_X1 = 89!)
    // -------------------------------------------------------------------------
    // Heavy timber sleeper feet grounded at y = 0..4
    fillBox(g, 80, 0, 36, ENV_X1, 4, 41, 'timber', PALETTE.oakDeep);
    fillBox(g, 80, 0, 54, ENV_X1, 4, 59, 'timber', PALETTE.oakDeep);
    // Twin tall crimson-lacquered oak gong pillars (z = 38..40 & z = 55..57, y = 4..48)
    fillBox(g, 83, 4, 38, 86, 48, 40, 'timber', PALETTE.festRedDark);
    fillBox(g, 83, 4, 55, 86, 48, 57, 'timber', PALETTE.festRedDark);
    // Brass pillar bands
    for (const by of [14, 32, 45]) {
        fillBox(g, 82, by, 37, 87, by + 1, 41, 'metal', PALETTE.bronzeGold);
        fillBox(g, 82, by, 54, 87, by + 1, 58, 'metal', PALETTE.bronzeGold);
    }
    // Lower trunnion support crossbar at y = 22..24 (supports the oscillating bronze gong cradle at y = 25!)
    fillBox(g, 82, 22, 38, 87, 24, 57, 'timber', PALETTE.oakDark);
    fillBox(g, 83, 24, 45, 86, 25, 50, 'metal', PALETTE.bronzeMid);
    // Ornate curved festival arch top beam (y = 47..52) with gold end-caps
    fillBox(g, 82, 47, 35, 87, 50, 60, 'timber', PALETTE.festRed);
    fillBox(g, 83, 51, 37, 86, 52, 58, 'timber', PALETTE.oakDark);
    fillBox(g, 82, 48, 34, 87, 51, 35, 'metal', PALETTE.bronzeGold);
    fillBox(g, 82, 48, 60, 87, 51, 61, 'metal', PALETTE.bronzeGold);
    // Padded wooden gong striker mallet resting on front gong pillar hook (z = 58..60)
    fillBox(g, 84, 24, 58, 85, 36, 59, 'timber', PALETTE.oakWarm);
    fillBox(g, 83, 36, 57, 86, 40, 60, 'silk', PALETTE.festCream);

    return g;
}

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
                const matKey = rawMat || undefined;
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
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = upsampleGridTo020(buildBaseGrid(), UPSCALE, TARGET_VS);
    const gongGrid = upsampleGridTo020(buildBronzeGongGrid(), UPSCALE, TARGET_VS);

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(gongGrid, GONG_NODE);

    // 8 warm-amber translucent lantern panes (front & back on each of the 4 corner pumpkin lanterns)
    const lanternCoords = [
        [23, 22],
        [72, 22],
        [23, 71],
        [72, 71],
    ];
    const paneW = Number((3.6 * VS).toFixed(4));
    const paneH = Number((4.0 * VS).toFixed(4));
    const paneOff = Number((2.1 * VS).toFixed(4));
    const glassPanes = [];
    for (const [lx, lz] of lanternCoords) {
        const cx = wx(lx);
        const cy = wy(63.5);
        const cz = wz(lz);
        glassPanes.push(
            {
                position: [cx, cy, Number((cz + paneOff).toFixed(4))],
                size: [paneW, paneH],
                rotation: [0, 0, 0],
                tint: 0xffb85c,
                opacity: 0.34,
            },
            {
                position: [cx, cy, Number((cz - paneOff).toFixed(4))],
                size: [paneW, paneH],
                rotation: [0, Math.PI, 0],
                tint: 0xffb85c,
                opacity: 0.34,
            },
        );
    }

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.7,
        metalness: 0.24,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Oscillating embossed bronze gong seated on right gong arch crossbar
    attachOscillatingGongChild(handle, GONG_NODE, gongGrid, [wx(84), wy(25), wz(47.5)], 4.5 * UPSCALE, 7.5 * UPSCALE, lodLevel);

    handle.voxelSize = TARGET_VS;
    handle.voxelSizeMeters = TARGET_VS;
    return handle;
}

export const buildVisual = build;
export default build;
