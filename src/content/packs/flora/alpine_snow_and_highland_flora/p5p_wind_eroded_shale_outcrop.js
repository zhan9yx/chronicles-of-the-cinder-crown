/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/p5p_wind_eroded_shale_outcrop.js
 * Phase 5 (Wave P5B28) Alpine Highland Geology Prop Upgrade:
 * `c10_alp_wind_eroded_shale_outcrop` (风蚀层页岩 / Wind-Scoured Stratified Shale Outcrop).
 * Pack: `pack_c10_alpine_snow_and_highland_flora`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_wind_eroded_shale_outcrop';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_alp_wind_eroded_shale_outcrop',
    name: '风蚀层页岩',
    nameEn: 'Wind-Scoured Stratified Shale Outcrop',
    lore: '高海拔寒风长期雕琢出的斜向层状风蚀页岩露头，深灰青、铁锈褐与银灰岩片交错层叠，迎风面蚀出水平凹槽与悬挑薄檐，檐下垂挂淡蓝冰凌、岩脊积聚风吹雪脊、岩隙生高山地衣与耐寒矮松，岩腹深裂隙嵌微光冰蓝萤石晶脉，旁立旅人雪地风标木桩。',
    category: 'prop',
    functionalSlotType: 'landmark',
    actionId: 'inspect_stratified_shale_landmark',
    tags: Object.freeze(['alpine_flora', 'highland_rock', 'shale_outcrop', 'wind_eroded', 'c10']),
});

const VS = 0.025;
const GRID_W = 88;
const GRID_H = 88;
const GRID_D = 76;

// Exact occupied footprint envelope: X = 6..81 (1.90m), Z = 6..69 (1.60m)
const ENV_X0 = 6;
const ENV_X1 = 81;
const ENV_Z0 = 6;
const ENV_Z1 = 69;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 44.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 38.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const VANE_NODE = 'alpine_snow_wind_vane';

const PALETTE = Object.freeze({
    shaleBlueDeep: 0x2c3642,
    shaleBlueMid: 0x3e4c5c,
    shaleSilver: 0x6b7785,
    shaleRustDark: 0x5c3b2a,
    shaleRustMid: 0x7d5139,
    shaleOchre: 0x9c724b,
    shaleDarkCrevice: 0x1e242c,
    snowBright: 0xf2f7fc,
    snowShadow: 0xcadced,
    icePale: 0x9ed8f0,
    iceDeep: 0x64b3db,
    lichenDeep: 0x2c5234,
    lichenSage: 0x4b734e,
    lichenGold: 0x8f8a3e,
    dryGrass: 0x9e824c,
    pineBark: 0x4a3324,
    pineNeedle: 0x1f472b,
    fluoriteCore: 0x8cf4ff,
    fluoriteOuter: 0x2eb8e6,
    stakeWood: 0x5c3c24,
    stakeDark: 0x3b2516,
    ironRing: 0x282d36,
    brassCap: 0xd4a438,
    flagRed: 0xb52b2b,
    flagBlue: 0x255a9c,
    flagGold: 0xe8b93c,
    flagWhite: 0xf2eee4,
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
    shortName: 'wind_eroded_shale_outcrop',
    name: '风蚀层页岩',
    nameEn: 'Wind-Scoured Stratified Shale Outcrop',
    category: 'prop',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.95, y: 0, z: -0.8 }),
        max: Object.freeze({ x: 0.95, y: 2.08, z: 0.8 }),
    }),
    signals: Object.freeze(['landmark', 'geology', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'landmark',
    functionalSlotType: 'landmark',
    interactionType: 'inspect_stratified_shale_landmark',
    wallAffinity: false,
    footprintW: 2,
    footprintD: 2,
    lightRadiusM: 4.4,
    surfaceTopY: wy(48),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(40), z: wz(36), hx: 0.52, hz: 0.44 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c10_alp_shale_inspect',
            '前侧勘察风蚀页岩与萤石晶脉',
            [wx(42), 0, wz(80)],
            [wx(42), wy(28), wz(60)],
            [wx(42), 0, wz(84)],
        ),
        makeSocket(
            'sock_c10_alp_shale_wind_vane',
            '岩畔旅人雪地风标木桩',
            [wx(74), 0, wz(72)],
            [wx(74), wy(58), wz(50)],
            [wx(74), 0, wz(76)],
            VANE_NODE,
        ),
        makeSocket(
            'sock_c10_alp_shale_fluorite',
            '岩腹冰蓝萤石晶脉微光',
            [wx(42), 0, wz(78)],
            [wx(42), wy(26), wz(56)],
            [wx(42), 0, wz(82)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: VANE_NODE,
        mode: 'wind',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.18,
        speed: 1.8,
        phase: 0,
        pivot: Object.freeze([wx(74), wy(57), wz(50)]),
        label: '寒风轻晃雪地风标与经幡',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'shale_outcrop_landmark_station',
            kind: 'station',
            domain: 'highland_geology',
            socket: 'sock_c10_alp_shale_inspect',
            at: Object.freeze([wx(42), wy(28), wz(54)]),
        }),
        Object.freeze({
            id: 'shale_ledge_shelf_surface',
            kind: 'surface',
            socket: 'sock_c10_alp_shale_inspect',
            at: Object.freeze([wx(40), wy(48), wz(36)]),
            clearanceM: Object.freeze([0.75, 0.5, 0.65]),
            accepts: Object.freeze(['lantern', 'geology_pick', 'geology_tool', 'amber_crystal', 'compass']),
        }),
        Object.freeze({
            id: 'alpine_wind_vane_control',
            kind: 'control',
            node: VANE_NODE,
            socket: 'sock_c10_alp_shale_wind_vane',
            at: Object.freeze([wx(74), wy(65), wz(50)]),
        }),
        Object.freeze({
            id: 'fluorite_crystal_vein_light',
            kind: 'light',
            socket: 'sock_c10_alp_shale_fluorite',
            at: Object.freeze([wx(42), wy(26), wz(52)]),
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

function setCell(g, x, y, z, surface, baseHex, matKey = undefined) {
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
// KINETIC CHILD: WIND-SWAYING ALPINE SNOW WIND-VANE & PRAYER BANNER TOP
// =============================================================================

function buildWindVaneGrid() {
    // 18 x 25 x 6 wooden highland wind-vane & fluttering colorful prayer banners; localMinY === 0!
    const pw = 18;
    const ph = 25;
    const pd = 6;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS, materialKeys: ['timber', 'stone', 'iron', 'fabric', 'brass', 'snow', 'foliage', 'emissive_rune'] });

    // Central weathered timber mast top & brass ferrule (x = 8..9, z = 2..3, y = 0..22)
    fillBox(pg, 8, 0, 2, 9, 2, 3, 'metal', PALETTE.ironRing);
    fillBox(pg, 8, 3, 2, 9, 21, 3, 'timber', PALETTE.stakeWood);
    fillBox(pg, 7, 22, 2, 10, 24, 3, 'metal', PALETTE.brassCap);

    // Carved directional wind-vane arrow crossarm (y = 17..19)
    fillBox(pg, 1, 18, 2, 16, 19, 3, 'timber', PALETTE.stakeDark);
    fillBox(pg, 15, 17, 2, 17, 20, 3, 'metal', PALETTE.brassCap); // Arrowhead tip
    fillBox(pg, 0, 17, 2, 3, 20, 3, 'metal', PALETTE.ironRing);    // Tail fin

    // Colorful sculpted hard-voxel highland prayer banners fluttering along the crossarm (y = 6..17)
    // Four staggered vertical cloth-style rigid pennants (blue, white, red, gold)
    fillBox(pg, 2, 9, 2, 4, 17, 3, 'silk', PALETTE.flagBlue);
    fillBox(pg, 5, 7, 2, 7, 17, 3, 'silk', PALETTE.flagWhite);
    fillBox(pg, 10, 8, 2, 12, 17, 3, 'silk', PALETTE.flagRed);
    fillBox(pg, 13, 10, 2, 15, 17, 3, 'silk', PALETTE.flagGold);

    // Small brass trail bell suspended under lower cross-peg (y = 10..13)
    fillBox(pg, 8, 12, 4, 9, 13, 5, 'metal', PALETTE.brassCap);
    fillBox(pg, 8, 10, 4, 9, 11, 5, 'metal', PALETTE.brassCap);

    return pg;
}

function attachWindVaneChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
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
        roughness: 0.68,
        metalness: 0.24,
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
// REUSABLE ALPINE GEOLOGY SCULPTORS
// =============================================================================

function sculptIcicle(g, x, yTop, z, len) {
    for (let dy = 0; dy < len; dy++) {
        const y = yTop - dy;
        const tone = dy < Math.floor(len * 0.45) ? PALETTE.iceDeep : PALETTE.icePale;
        setCell(g, x, y, z, 'tile', tone);
        if (dy < 2) {
            setCell(g, x + 1, y, z, 'tile', PALETTE.icePale);
        }
    }
}

function sculptFluoriteCluster(g, cx, cy, cz) {
    // 3x4x3 central glowing fluorite crystal + 2 angled side crystal spires (pure hard micro-voxels!)
    fillEmissiveBox(g, cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.fluoriteCore, PALETTE.fluoriteOuter, 'emissive_glow');
    fillEmissiveBox(g, cx - 2, cy - 1, cz, cx - 1, cy + 1, cz + 1, PALETTE.fluoriteCore, PALETTE.fluoriteOuter, 'emissive_glow');
    fillEmissiveBox(g, cx + 1, cy, cz - 1, cx + 2, cy + 2, cz, PALETTE.fluoriteCore, PALETTE.fluoriteOuter, 'emissive_glow');
}

// =============================================================================
// MAIN WIND-ERODED STRATIFIED SHALE OUTCROP BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const CX = 41.0;
    const CZ = 36.0;

    // Strata color & erosion-resistance sequence (slanting upward from -X to +X!)
    const strataPalette = [
        PALETTE.shaleBlueDeep,
        PALETTE.shaleRustDark,
        PALETTE.shaleSilver,
        PALETTE.shaleBlueMid,
        PALETTE.shaleRustMid,
        PALETTE.shaleOchre,
        PALETTE.shaleBlueDeep,
        PALETTE.shaleSilver,
    ];
    // Alternating hard overhanging shale ledges (+3..5) vs wind-scoured undercut grooves (-4..-2)
    const strataErosion = [4.0, -3.2, 3.6, -2.6, 4.4, -3.5, 2.8, -2.0];

    // -------------------------------------------------------------------------
    // 1. SLANTED STRATIFIED WIND-ERODED SHALE OUTCROP MASSIF (y = 0..64)
    // -------------------------------------------------------------------------
    // Broad grounded talus & snow-packed highland apron hitting ENV_X0..ENV_X1 & ENV_Z0..ENV_Z1
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const dx = x - CX;
            const dz = z - CZ;
            const ell = Math.hypot(dx / 35.0, dz / 29.5);
            if (ell <= 1.04) {
                const hBase = Math.max(1, Math.round((1.04 - ell) * 8.0 + Math.sin(x * 0.21 + z * 0.17) * 1.4));
                for (let y = 0; y <= hBase; y++) {
                    const isSnowPatch = y === hBase && ((x + z * 2) % 7 <= 2 || ell > 0.72);
                    if (isSnowPatch) {
                        setCell(g, x, y, z, 'plaster', ((x + z) % 3 === 0) ? PALETTE.snowShadow : PALETTE.snowBright);
                    } else {
                        const sTone = ((x + y * 3) % 5 === 0) ? PALETTE.shaleRustDark : PALETTE.shaleBlueDeep;
                        setCell(g, x, y, z, 'ashlar', sTone);
                    }
                }
            }
        }
    }

    // Main sculpted slanted shale massif with dramatic wind-scoured horizontal grooves & overhangs
    for (let y = 4; y <= 63; y++) {
        const ty = y / 63.0;
        // Outcrop leans slightly toward +X as it rises, forming a wind-carved crag crest!
        const shiftX = ty * 9.5 - 3.5;
        const shiftZ = -ty * 4.5 + 2.0;
        // Tapered silhouette with two distinct shoulder ledges
        const baseRx = (26.5 - ty * 15.5) + Math.sin(ty * Math.PI * 2.2) * 2.2;
        const baseRz = (21.5 - ty * 12.5) + Math.cos(ty * Math.PI * 1.8) * 1.8;

        for (let z = 10; z <= 64; z++) {
            for (let x = 10; x <= 74; x++) {
                // Slanted geological bedding plane coordinate!
                const bedCoord = y + (x - 40) * 0.24 + (z - 36) * 0.1;
                const strataIdx = ((Math.floor(bedCoord / 3.6) % strataPalette.length) + strataPalette.length) % strataPalette.length;
                const erosionDelta = strataErosion[strataIdx];

                const dx = x - (CX + shiftX);
                const dz = z - (CZ + shiftZ);
                const ang = Math.atan2(dz, dx);
                // Natural craggy angularity along the perimeter
                const cragNoise = Math.sin(ang * 3.0 + y * 0.14) * 2.6 + Math.cos(ang * 5.0 - bedCoord * 0.25) * 1.4;
                // Windward grooves carve deeper on front (+Z) and left (-X) faces
                const windExposure = (dz > 0 ? 1.0 : 0.72) * (dx < 0 ? 1.05 : 0.85);
                const effRx = Math.max(3.0, baseRx + erosionDelta * windExposure + cragNoise);
                const effRz = Math.max(3.0, baseRz + erosionDelta * windExposure * 0.85 + cragNoise * 0.8);

                const normD = Math.hypot(dx / effRx, dz / effRz);
                if (normD <= 1.0) {
                    const isCrevice = erosionDelta < 0 && normD > 0.82;
                    const tone = isCrevice ? PALETTE.shaleDarkCrevice : strataPalette[strataIdx];
                    setCell(g, x, y, z, 'ashlar', tone);
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 2. WIND-SWEPT SNOW RIDGES ON UPPER LEDGES & OVERHANGING GLACIAL ICICLES
    // -------------------------------------------------------------------------
    // Deposit wind-packed snow caps on exposed upward-facing shale shelves (y = 14..64)
    for (let z = 12; z <= 62; z++) {
        for (let x = 12; x <= 72; x++) {
            for (let y = 63; y >= 14; y--) {
                if (g.get(x, y, z) !== 0 && g.get(x, y + 1, z) === 0) {
                    // Upper shelf exposed to sky!
                    const snowDepth = y >= 48 ? 3 : (y >= 28 ? 2 : 1);
                    const hasSnow = ((x * 3 + z * 5) % 11) <= 7 || y >= 46;
                    if (hasSnow) {
                        for (let sy = 1; sy <= snowDepth; sy++) {
                            const sHex = (sy === snowDepth) ? PALETTE.snowBright : PALETTE.snowShadow;
                            setCell(g, x, y + sy, z, 'plaster', sHex);
                        }
                    }
                    break;
                }
            }
        }
    }

    // Hang translucent pale-blue glacial icicles beneath overhanging shale eaves (zero detached_cells!)
    const icicleScanStride = 5;
    for (let z = 14; z <= 60; z += icicleScanStride) {
        for (let x = 14; x <= 68; x += icicleScanStride) {
            for (let y = 24; y <= 54; y++) {
                // Overhang underside: solid rock at y, empty air from y-1 down to y-7
                if (g.get(x, y, z) !== 0 && g.get(x, y - 1, z) === 0 && g.get(x, y - 4, z) === 0 && g.get(x, y - 7, z) === 0) {
                    const iLen = 4 + ((x * 7 + z * 3) % 5);
                    sculptIcicle(g, x, y - 1, z, iLen);
                    break;
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 3. HARDY ALPINE LICHEN, DWARF CREVICE PINE & HIGHLAND DRY GRASS (SOLID MICRO-VOXELS)
    // -------------------------------------------------------------------------
    // Deep-green & sage alpine lichen patches clinging to sheltered lower rock shoulders
    const lichenSpots = [
        [20, 14, 48], [26, 18, 52], [56, 15, 46], [52, 22, 22], [24, 24, 24],
    ];
    for (const [lx, ly, lz] of lichenSpots) {
        fillBox(g, lx - 2, ly, lz - 2, lx + 2, ly + 1, lz + 2, 'fur', PALETTE.lichenDeep);
        fillBox(g, lx - 1, ly + 1, lz - 1, lx + 1, ly + 2, lz + 1, 'fur', PALETTE.lichenSage);
        setCell(g, lx, ly + 2, lz, 'fur', PALETTE.lichenGold);
    }

    // Wind-twisted hardy dwarf pine clinging to left-front mid shale ledge (x = 18..28, y = 26..39, z = 40..50)
    fillBox(g, 22, 25, 44, 24, 31, 46, 'timber', PALETTE.pineBark);
    fillBox(g, 20, 31, 43, 25, 33, 47, 'timber', PALETTE.pineBark);
    fillBox(g, 17, 32, 41, 27, 36, 49, 'fur', PALETTE.pineNeedle);
    fillBox(g, 19, 36, 43, 26, 38, 48, 'fur', PALETTE.lichenDeep);
    // Light snow dusting on dwarf pine needles
    fillBox(g, 20, 39, 44, 24, 39, 47, 'plaster', PALETTE.snowBright);

    // Tufts of hardy golden dry highland grass around rock foot crevices
    for (const [gx, gz] of [[18, 56], [34, 62], [58, 58], [24, 15], [56, 14]]) {
        fillBox(g, gx, 0, gz, gx + 1, 10, gz + 1, 'fur', PALETTE.dryGrass);
        setCell(g, gx - 1, 8, gz, 'fur', PALETTE.dryGrass);
        setCell(g, gx + 2, 9, gz + 1, 'fur', PALETTE.dryGrass);
    }

    // -------------------------------------------------------------------------
    // 4. LUMINOUS ICE-BLUE FLUORITE CRYSTAL VEINS IN ROCK CREVICES (360° NIGHT GLOW!)
    // -------------------------------------------------------------------------
    // Front deep shale fissure (+Z)
    sculptFluoriteCluster(g, 42, 24, 52);
    sculptFluoriteCluster(g, 33, 34, 49);
    // Rear deep shale fissure (-Z)
    sculptFluoriteCluster(g, 44, 28, 19);
    // Left wind-scoured flank cleft (-X)
    sculptFluoriteCluster(g, 19, 20, 36);

    // -------------------------------------------------------------------------
    // 5. TRAVELER'S ALPINE TRAIL STAKE & STONE CAIRN BASE (x = 69..81, z = 45..55, y = 0..57)
    // -------------------------------------------------------------------------
    // Grounded stone cairn collar bracing the trail stake (hitting ENV_X1 = 81!)
    fillCylinderY(g, 74, 0, 5, 50, 6.2, 'ashlar', PALETTE.shaleBlueMid);
    fillCylinderY(g, 74, 6, 9, 50, 4.4, 'ashlar', PALETTE.shaleSilver);
    fillCylinderY(g, 74, 10, 11, 50, 2.8, 'plaster', PALETTE.snowBright);
    // Sturdy weathered timber trail stake rising to y = 57 (where the swaying wind-vane attaches!)
    fillBox(g, 73, 4, 49, 75, 56, 51, 'timber', PALETTE.stakeWood);
    for (const ry of [18, 36, 52]) {
        fillBox(g, 72, ry, 48, 76, ry + 1, 52, 'metal', PALETTE.ironRing);
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const vaneGrid = buildWindVaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    // 3 translucent pale-cyan crystal facet panes framing the glowing fluorite veins
    const glassPanes = [
        {
            position: [wx(42), wy(25), wz(54.2)],
            size: [Number((5.2 * VS).toFixed(4)), Number((5.2 * VS).toFixed(4))],
            rotation: [0, 0, 0],
            tint: 0x9cf4ff,
            opacity: 0.34,
        },
        {
            position: [wx(44), wy(29), wz(16.8)],
            size: [Number((5.2 * VS).toFixed(4)), Number((5.2 * VS).toFixed(4))],
            rotation: [0, Math.PI, 0],
            tint: 0x9cf4ff,
            opacity: 0.34,
        },
        {
            position: [wx(16.8), wy(21), wz(36)],
            size: [Number((4.8 * VS).toFixed(4)), Number((4.8 * VS).toFixed(4))],
            rotation: [0, -Math.PI * 0.5, 0],
            tint: 0x9cf4ff,
            opacity: 0.34,
        },
    ];

    const handle = finish(resolvedId, __w25bTagGrid(g, __W25B_RULES), effectiveCtx, {
        roughness: 0.76,
        metalness: 0.14,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Wind-swaying alpine trail wind-vane & prayer banners mounted atop the timber stake (x=74, y=57, z=50; local center 8.5, 2.5)
    attachWindVaneChild(handle, VANE_NODE, vaneGrid, [wx(74), wy(57), wz(50)], 8.5, 2.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && node.userData.materialKey === 'matte_voxel') {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('snow', (r,g,b,h,s,v) => v > 0.78 && s < 0.16),
        __w25bRule('emissive_rune', (r,g,b,h,s,v) => h >= 165 && h <= 220 && s > 0.35 && v > 0.45),
        __w25bRule('foliage', (r,g,b,h,s,v) => h >= 75 && h <= 165 && s > 0.2),
        __w25bRule('fabric', (r,g,b,h,s,v) => (h <= 25 || h >= 330 || (h >= 38 && h <= 65 && v > 0.65) || (h >= 200 && h <= 255)) && s > 0.42),
        __w25bRule('timber', (r,g,b,h,s,v) => h >= 15 && h <= 45 && s >= 0.22 && v < 0.68),
      ]; rules.fallback = 'stone'; return rules;
    })();
