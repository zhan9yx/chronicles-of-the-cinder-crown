/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_pelt_stretcher_frame.js
 * Phase 5 (Wave P5B20) Interior Shop Furnishing Upgrade:
 * `c8_shop_furn_pelt_stretcher_frame` (兽皮绷晒架 / Hunter Shop Twin-Bay Stepped Pelt Stretcher).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_pelt_stretcher_frame';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_pelt_stretcher_frame',
    name: '兽皮绷晒架',
    nameEn: 'Hunter Timber Pelt Stretcher',
    lore: '猎人铺双框阶梯式深橡木绷皮展示架，左侧以皮绳放射拉紧银灰雪狼皮、右侧绷赤红山狐皮，底座货台叠放毛皮卷、桦皮硝粉桶、铁柄剥皮刮刀与骨梳，旁装可旋毛皮检视吊臂，顶角双悬铁艺暖光玻璃马灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    actionId: 'scrape_and_cure_pelt',
    tags: Object.freeze(['premises', 'furnishing', 'hunter_shop', 'pelt_frame', 'workbench_anvil']),
});

const VS = 0.02;
const GRID_W = 104;
const GRID_H = 104;
const GRID_D = 52;

// Exact occupied footprint envelope: X = 4..97 (1.88m), Z = 6..45 (0.80m)
const ENV_X0 = 4;
const ENV_X1 = 97;
const ENV_Z0 = 6;
const ENV_Z1 = 45;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 51.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 26.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SWIVEL_ARM_NODE = 'pelt_inspection_swivel_arm';

const PALETTE = Object.freeze({
    oakDeep: 0x3b2618,
    oakDark: 0x523622,
    oakMid: 0x6d492e,
    oakWarm: 0x875d3d,
    oakLight: 0xa17450,
    ironBlack: 0x1e2228,
    ironMid: 0x323842,
    steelBlade: 0x8a95a3,
    steelEdge: 0xb4c0cf,
    brassDark: 0x8c6324,
    brassMid: 0xc7953c,
    brassGold: 0xe3b852,
    wolfSpineDark: 0x4e555e,
    wolfMid: 0x828c96,
    wolfSilver: 0xb8c0c7,
    wolfBellyWhite: 0xe0e4e8,
    foxDeepRusset: 0x8f331c,
    foxFlame: 0xc44d25,
    foxGold: 0xe07838,
    foxTailTipWhite: 0xf2ebe0,
    foxPawDark: 0x2b2320,
    leatherBack: 0x9e7450,
    cordTan: 0xb8935c,
    rolledBear: 0x52392b,
    rolledMink: 0x7d5336,
    boneIvory: 0xe8dec5,
    tanningPowder: 0xd9ccb0,
    amberCore: 0xffcc55,
    amberWarm: 0xffaa33,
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
    shortName: 'pelt_stretcher_frame',
    name: '兽皮绷晒架',
    nameEn: 'Hunter Timber Pelt Stretcher',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.94, y: 0, z: -0.4 }),
        max: Object.freeze({ x: 0.94, y: 2.02, z: 0.4 }),
    }),
    signals: Object.freeze(['station', 'storage', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'workbench_anvil',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'scrape_and_cure_pelt',
    wallAffinity: true,
    footprintW: 2,
    footprintD: 1,
    lightRadiusM: 4.5,
    surfaceTopY: wy(25),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(51), z: wz(34), hx: 0.84, hz: 0.2 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c8_shop_pelt_stretcher_curer',
            '前侧绷皮刮脂与验货工位',
            [wx(48), 0, wz(58)],
            [wx(48), wy(30), wz(38)],
            [wx(48), 0, wz(62)],
        ),
        makeSocket(
            'sock_c8_shop_pelt_stretcher_boom',
            '侧置可旋毛皮检视吊臂',
            [wx(96), 0, wz(52)],
            [wx(94), wy(68), wz(20)],
            [wx(98), 0, wz(56)],
            SWIVEL_ARM_NODE,
        ),
        makeSocket(
            'sock_c8_shop_pelt_stretcher_lanterns',
            '顶角双悬猎户暖光马灯',
            [wx(10), 0, wz(52)],
            [wx(6), wy(90), wz(20)],
            [wx(10), 0, wz(56)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SWIVEL_ARM_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.42,
        speed: 0.7,
        phase: 0,
        pivot: Object.freeze([wx(91), wy(50), wz(20)]),
        label: '侧置可旋毛皮检视吊臂',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'pelt_curing_station',
            kind: 'station',
            domain: 'leathercraft',
            socket: 'sock_c8_shop_pelt_stretcher_curer',
            at: Object.freeze([wx(48), wy(46), wz(20)]),
        }),
        Object.freeze({
            id: 'pelt_counter_surface',
            kind: 'surface',
            socket: 'sock_c8_shop_pelt_stretcher_curer',
            at: Object.freeze([wx(51), wy(25), wz(34)]),
            clearanceM: Object.freeze([1.56, 0.28, 0.36]),
            accepts: Object.freeze(['rolled_pelt', 'fleshing_knife', 'tanning_jar', 'tool', 'tailor_shears', 'jar', 'apothecary_jar']),
        }),
        Object.freeze({
            id: 'pelt_inspection_boom_control',
            kind: 'control',
            node: SWIVEL_ARM_NODE,
            socket: 'sock_c8_shop_pelt_stretcher_boom',
            at: Object.freeze([wx(94), wy(68), wz(20)]),
        }),
        Object.freeze({
            id: 'hunter_twin_lantern_light',
            kind: 'light',
            socket: 'sock_c8_shop_pelt_stretcher_lanterns',
            at: Object.freeze([wx(6), wy(90), wz(20)]),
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
    const resolvedMat = matKey || surface;
    g.set(x, y, z, col, resolvedMat);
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

function fillEmissiveBox(g, x0, y0, z0, x1, y1, z1, hexCore, hexOuter, matKey = 'emissive_rune') {
    for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
                const isEdge = x === x0 || x === x1 || y === y0 || y === y1 || z === z0 || z === z1;
                setCell(g, x, y, z, 'plaster', isEdge ? hexOuter : hexCore, matKey);
            }
        }
    }
}

function drawCordLine(g, x0, y0, x1, y1, z) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = Math.round(x0 + (x1 - x0) * t);
        const y = Math.round(y0 + (y1 - y0) * t);
        setCell(g, x, y, z, 'thatch', PALETTE.cordTan, 'fabric');
    }
}

// =============================================================================
// SOLID-VOXEL SPLAYED PELT SCULPTOR (SNOW WOLF & MOUNTAIN FOX, ZERO CLOTH!)
// =============================================================================

function sculptStretchedPelt(g, x0, x1, y0, y1, zCenter, kind) {
    const cx = (x0 + x1) * 0.5;
    const cy = (y0 + y1) * 0.5;
    const rx = (x1 - x0) * 0.5;
    const ry = (y1 - y0) * 0.5;

    for (let y = y0; y <= y1; y++) {
        const ny = (y - cy) / ry; // -1 (bottom tail) .. +1 (top head)
        // Organic splayed hide silhouette: wide at shoulders (+0.55) & hips (-0.42), pinched waist (0.0), narrow tail (-0.85)
        let halfW;
        if (ny > 0.72) {
            // Snout / head & ears
            const t = (1 - ny) / 0.28;
            halfW = rx * (0.22 + 0.45 * t);
        } else if (ny >= -0.68) {
            const shoulderBulge = Math.exp(-Math.pow((ny - 0.48) / 0.26, 2)) * 0.34;
            const hipBulge = Math.exp(-Math.pow((ny + 0.45) / 0.26, 2)) * 0.32;
            halfW = rx * Math.min(0.96, 0.56 + shoulderBulge + hipBulge);
        } else {
            // Bushy tail tapering cleanly downward
            const t = (ny + 1.0) / 0.32;
            halfW = rx * (0.14 + 0.16 * Math.sin(t * Math.PI));
        }

        for (let x = x0; x <= x1; x++) {
            const dx = Math.abs(x - cx);
            if (dx > halfW) continue;
            const normX = halfW > 0.01 ? dx / halfW : 0;

            let furHex;
            if (kind === 'wolf') {
                if (ny < -0.78) {
                    furHex = PALETTE.wolfSpineDark;
                } else if (normX < 0.26) {
                    furHex = PALETTE.wolfSpineDark;
                } else if (normX < 0.58) {
                    furHex = PALETTE.wolfMid;
                } else if (normX < 0.84) {
                    furHex = PALETTE.wolfSilver;
                } else {
                    furHex = PALETTE.wolfBellyWhite;
                }
            } else {
                // Mountain Red Fox
                if (ny < -0.82) {
                    furHex = PALETTE.foxTailTipWhite;
                } else if (normX > 0.86 && (Math.abs(ny - 0.5) < 0.16 || Math.abs(ny + 0.45) < 0.16)) {
                    furHex = PALETTE.foxPawDark;
                } else if (normX < 0.28) {
                    furHex = PALETTE.foxDeepRusset;
                } else if (normX < 0.72) {
                    furHex = PALETTE.foxFlame;
                } else {
                    furHex = PALETTE.foxGold;
                }
            }
            // Front (+Z) shows lush fur coat; rear (-Z) shows tanned suede hide backing!
            setCell(g, x, y, zCenter + 1, 'fur', furHex);
            setCell(g, x, y, zCenter, 'fur', furHex);
            setCell(g, x, y, zCenter - 1, 'timber', PALETTE.leatherBack);
        }
    }
}

// =============================================================================
// KINETIC CHILD: SIDE ROTATING PELT-INSPECTION SWIVEL BOOM (AXIS: [0, 1, 0])
// =============================================================================

function buildSwivelBoomGrid() {
    // 14x24x5 iron pintle post (x=1..2) + oak display crossbar + hanging white ermine sample pelt
    // localMinY === 0 (zero double-offset!)
    const pw = 14;
    const ph = 24;
    const pd = 5;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Vertical forged-iron pivot spindle (x = 1..2, y = 0..23, z = 2)
    fillBox(pg, 1, 0, 2, 2, 23, 2, 'metal', PALETTE.ironBlack);
    fillBox(pg, 0, 2, 1, 3, 4, 3, 'metal', PALETTE.brassMid);
    fillBox(pg, 0, 19, 1, 3, 21, 3, 'metal', PALETTE.brassMid);

    // Horizontal oak & brass inspection crossbar extending out to x = 13 (y = 20..22)
    fillBox(pg, 2, 20, 1, 13, 22, 3, 'timber', PALETTE.oakWarm);
    fillBox(pg, 12, 20, 1, 13, 22, 3, 'metal', PALETTE.brassGold);
    // Diagonal iron brace supporting boom arm
    for (let step = 0; step <= 8; step++) {
        setCell(pg, 2 + step, 11 + step, 2, 'metal', PALETTE.ironMid);
    }

    // Hanging sample snow-ermine / silver-marten pelt suspended solidly from brass clips (y = 3..19)
    fillBox(pg, 6, 18, 2, 7, 19, 2, 'metal', PALETTE.brassGold);
    fillBox(pg, 10, 18, 2, 11, 19, 2, 'metal', PALETTE.brassGold);
    fillBox(pg, 6, 5, 1, 11, 17, 3, 'fur', PALETTE.wolfBellyWhite);
    fillBox(pg, 8, 5, 1, 9, 17, 3, 'fur', PALETTE.wolfSilver);
    fillBox(pg, 8, 2, 2, 9, 4, 2, 'fur', PALETTE.foxPawDark);

    return pg;
}

function attachSwivelChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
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
        roughness: 0.65,
        metalness: 0.35,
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
// MAIN GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const FZ = 18; // Plane of stretched pelts

    // -------------------------------------------------------------------------
    // 1. FURRIER-SHOP MERCHANDISING BASE COUNTER & LOWER PELT STORAGE CUBBY
    // -------------------------------------------------------------------------

    // Grounded heavy dark-oak floor runners (X = 8..13, 47..52, 86..91, Z = 6..45, Y = 0..4)
    for (const rx0 of [8, 47, 86]) {
        fillBox(g, rx0, 0, ENV_Z0, rx0 + 4, 4, ENV_Z1, 'timber', PALETTE.oakDeep);
        fillBox(g, rx0, 0, ENV_Z0, rx0 + 4, 2, ENV_Z0 + 3, 'metal', PALETTE.ironBlack);
        fillBox(g, rx0, 0, ENV_Z1 - 3, rx0 + 4, 2, ENV_Z1, 'metal', PALETTE.ironBlack);
    }

    // Lower display shelf deck (X = 9..90, Z = 10..42, Y = 4..6)
    fillBox(g, 9, 4, 10, 90, 6, 42, 'timber', PALETTE.oakDark);
    // Six stout counter support legs (y = 5..21)
    for (const lx of [9, 47, 86]) {
        fillBox(g, lx, 5, 11, lx + 3, 21, 15, 'timber', PALETTE.oakDark);
        fillBox(g, lx, 5, 38, lx + 3, 21, 42, 'timber', PALETTE.oakDark);
    }

    // Lower cubby goods: stacked rolled pelts & birch-bark tanning powder wooden tub (y = 7..19)
    // Left cubby: wooden tub of birch tanning powder
    fillCylinderY(g, 20, 7, 15, 28, 6.2, 'timber', PALETTE.oakMid);
    fillCylinderY(g, 20, 10, 11, 28, 6.5, 'metal', PALETTE.ironBlack);
    fillCylinderY(g, 20, 15, 16, 28, 5.2, 'plaster', PALETTE.tanningPowder);
    // Stacked rolled cured pelts beside tub (x = 30..44)
    for (let row = 0; row < 2; row++) {
        const ry = 7 + row * 5;
        fillBox(g, 30, ry, 20, 44, ry + 3, 36, 'fur', row === 0 ? PALETTE.rolledBear : PALETTE.wolfSilver);
        fillBox(g, 36, ry, 20, 38, ry + 4, 36, 'timber', PALETTE.cordTan, 'fabric');
    }
    // Right cubby: rolled russet fox & dark mink pelt bundles (x = 56..82)
    for (let row = 0; row < 2; row++) {
        const ry = 7 + row * 5;
        fillBox(g, 56, ry, 20, 82, ry + 3, 36, 'fur', row === 0 ? PALETTE.rolledMink : PALETTE.foxFlame);
        fillBox(g, 63, ry, 20, 65, ry + 4, 36, 'timber', PALETTE.cordTan, 'fabric');
        fillBox(g, 74, ry, 20, 76, ry + 4, 36, 'timber', PALETTE.cordTan, 'fabric');
    }

    // Thick Dark-Oak Merchandising Countertop Deck (X = 7..92, Z = 10..45, Y = 21..24, hitting ENV_Z1 = 45!)
    fillBox(g, 7, 21, 10, 92, 24, ENV_Z1, 'timber', PALETTE.oakMid);
    fillBox(g, 7, 23, ENV_Z1 - 1, 92, 24, ENV_Z1, 'timber', PALETTE.oakWarm);
    // Brass shop edge plates
    fillBox(g, 7, 21, ENV_Z1 - 1, 10, 24, ENV_Z1, 'metal', PALETTE.brassDark);
    fillBox(g, 89, 21, ENV_Z1 - 1, 92, 24, ENV_Z1, 'metal', PALETTE.brassDark);

    // Countertop furrier tools & rolled pelts (y = 25..31)
    // 1. Two-handled curved steel fleshing knife (剥皮刮刀, x = 14..32, z = 32..38)
    fillBox(g, 14, 25, 34, 17, 26, 37, 'timber', PALETTE.oakDeep);
    fillBox(g, 29, 25, 34, 32, 26, 37, 'timber', PALETTE.oakDeep);
    fillBox(g, 17, 25, 33, 29, 26, 35, 'metal', PALETTE.steelBlade);
    fillBox(g, 18, 25, 32, 28, 25, 32, 'metal', PALETTE.steelEdge);
    // 2. Ivory bone pelt comb (骨梳, x = 37..46, z = 34..40)
    fillBox(g, 37, 25, 35, 46, 26, 37, 'plaster', PALETTE.boneIvory);
    for (let tx = 38; tx <= 45; tx += 2) {
        fillBox(g, tx, 25, 38, tx, 25, 40, 'plaster', PALETTE.boneIvory);
    }
    // 3. Rolled display pelts on right counter deck (x = 58..85, z = 31..42)
    fillBox(g, 58, 25, 32, 74, 28, 40, 'fur', PALETTE.wolfSilver);
    fillBox(g, 65, 25, 32, 67, 29, 40, 'timber', PALETTE.cordTan, 'fabric');
    fillBox(g, 76, 25, 32, 86, 28, 41, 'fur', PALETTE.foxGold);
    fillBox(g, 80, 25, 32, 82, 29, 41, 'timber', PALETTE.cordTan, 'fabric');

    // -------------------------------------------------------------------------
    // 2. TWIN STEPPED DARK-OAK PELT STRETCHER FRAMES (LEFT WOLF + RIGHT FOX)
    // -------------------------------------------------------------------------

    // Left outer post (x=8..11, y=24..93), Center shared post (x=47..51, y=24..94), Right stepped post (x=87..90, y=24..85)
    fillBox(g, 8, 24, FZ - 2, 11, 93, FZ + 2, 'timber', PALETTE.oakDark);
    fillBox(g, 47, 24, FZ - 2, 51, 94, FZ + 2, 'timber', PALETTE.oakDark);
    fillBox(g, 87, 24, FZ - 2, 90, 85, FZ + 2, 'timber', PALETTE.oakDark);

    // Rear angled A-frame stabilizer braces down to rear skids (z = 6..16)
    for (const bx of [9, 48, 88]) {
        for (let step = 0; step <= 11; step++) {
            const bz = 16 - step;
            const by = 52 - step * 4;
            fillBox(g, bx, Math.max(4, by), bz, bx + 2, Math.max(7, by + 3), bz, 'timber', PALETTE.oakMid);
        }
    }

    // Left taller bay top & bottom horizontal stretcher beams (x = 8..51, y = 26..29 & y = 89..93)
    fillBox(g, 8, 26, FZ - 2, 51, 29, FZ + 2, 'timber', PALETTE.oakMid);
    fillBox(g, 7, 89, FZ - 2, 52, 93, FZ + 2, 'timber', PALETTE.oakMid);
    // Right stepped bay top & bottom horizontal stretcher beams (x = 47..90, y = 26..29 & y = 81..85)
    fillBox(g, 47, 26, FZ - 2, 90, 29, FZ + 2, 'timber', PALETTE.oakMid);
    fillBox(g, 47, 81, FZ - 2, 91, 85, FZ + 2, 'timber', PALETTE.oakMid);

    // Forged iron corner L-brackets & brass rivets at frame joints
    for (const [jx, jy] of [[8, 89], [47, 89], [47, 81], [87, 81]]) {
        fillBox(g, jx, jy, FZ - 2, jx + 3, jy + 4, FZ + 2, 'metal', PALETTE.ironBlack);
        setCell(g, jx + 1, jy + 2, FZ + 2, 'metal', PALETTE.brassGold);
        setCell(g, jx + 1, jy + 2, FZ - 2, 'metal', PALETTE.brassGold);
    }

    // 2a. Left Bay: Silver-Gray Snow-Wolf Pelt (x = 15..43, y = 34..84) + Radial Tension Cords
    sculptStretchedPelt(g, 15, 43, 34, 84, FZ, 'wolf');
    // Radial rawhide tension cords tying wolf hide tautly to all 4 sides of left frame
    drawCordLine(g, 11, 82, 19, 76, FZ);
    drawCordLine(g, 47, 82, 39, 76, FZ);
    drawCordLine(g, 11, 70, 16, 70, FZ);
    drawCordLine(g, 47, 70, 42, 70, FZ);
    drawCordLine(g, 11, 58, 19, 58, FZ);
    drawCordLine(g, 47, 58, 39, 58, FZ);
    drawCordLine(g, 11, 46, 16, 46, FZ);
    drawCordLine(g, 47, 46, 42, 46, FZ);
    drawCordLine(g, 11, 35, 20, 41, FZ);
    drawCordLine(g, 47, 35, 38, 41, FZ);
    drawCordLine(g, 29, 89, 29, 83, FZ);
    drawCordLine(g, 29, 29, 29, 35, FZ);

    // 2b. Right Bay: Russet Mountain-Fox Pelt (x = 55..83, y = 33..77) + Radial Tension Cords
    sculptStretchedPelt(g, 55, 83, 33, 77, FZ, 'fox');
    drawCordLine(g, 51, 75, 59, 69, FZ);
    drawCordLine(g, 87, 75, 79, 69, FZ);
    drawCordLine(g, 51, 64, 56, 64, FZ);
    drawCordLine(g, 87, 64, 82, 64, FZ);
    drawCordLine(g, 51, 54, 59, 54, FZ);
    drawCordLine(g, 87, 54, 79, 54, FZ);
    drawCordLine(g, 51, 43, 56, 43, FZ);
    drawCordLine(g, 87, 43, 82, 43, FZ);
    drawCordLine(g, 51, 34, 60, 39, FZ);
    drawCordLine(g, 87, 34, 78, 39, FZ);
    drawCordLine(g, 69, 81, 69, 76, FZ);
    drawCordLine(g, 69, 29, 69, 34, FZ);

    // Iron pintle mounting brackets on right outer post for kinetic swivel boom (y = 52 & y = 70)
    fillBox(g, 90, 51, FZ + 1, 92, 53, FZ + 3, 'metal', PALETTE.ironBlack);
    fillBox(g, 90, 69, FZ + 1, 92, 71, FZ + 3, 'metal', PALETTE.ironBlack);

    // -------------------------------------------------------------------------
    // 3. TWIN TOP-CORNER HUNTER WROUGHT-IRON WARM-GLOW LANTERNS (360° NIGHT GLOW)
    // -------------------------------------------------------------------------

    // Left top-corner lantern (x = 4..8, y = 87..99, z = 18..22, hitting ENV_X0 = 4!)
    fillBox(g, ENV_X0 + 1, 96, FZ, 9, 98, FZ + 1, 'metal', PALETTE.ironBlack);
    fillBox(g, ENV_X0 + 2, 94, FZ, ENV_X0 + 2, 96, FZ + 1, 'metal', PALETTE.brassDark);
    fillBox(g, ENV_X0, 93, FZ - 2, ENV_X0 + 4, 94, FZ + 2, 'metal', PALETTE.ironBlack);
    fillEmissiveBox(g, ENV_X0 + 1, 89, FZ - 1, ENV_X0 + 3, 92, FZ + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    for (const [bx, bz] of [[ENV_X0, FZ - 2], [ENV_X0 + 4, FZ - 2], [ENV_X0, FZ + 2], [ENV_X0 + 4, FZ + 2]]) {
        fillBox(g, bx, 88, bz, bx, 93, bz, 'metal', PALETTE.ironBlack);
    }
    fillBox(g, ENV_X0, 87, FZ - 2, ENV_X0 + 4, 88, FZ + 2, 'metal', PALETTE.brassMid);

    // Right top-corner stepped lantern (x = 93..97, y = 79..91, z = 18..22, hitting ENV_X1 = 97!)
    fillBox(g, 89, 88, FZ, ENV_X1 - 1, 90, FZ + 1, 'metal', PALETTE.ironBlack);
    fillBox(g, ENV_X1 - 2, 86, FZ, ENV_X1 - 2, 88, FZ + 1, 'metal', PALETTE.brassDark);
    fillBox(g, ENV_X1 - 4, 85, FZ - 2, ENV_X1, 86, FZ + 2, 'metal', PALETTE.ironBlack);
    fillEmissiveBox(g, ENV_X1 - 3, 81, FZ - 1, ENV_X1 - 1, 84, FZ + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    for (const [bx, bz] of [[ENV_X1 - 4, FZ - 2], [ENV_X1, FZ - 2], [ENV_X1 - 4, FZ + 2], [ENV_X1, FZ + 2]]) {
        fillBox(g, bx, 80, bz, bx, 85, bz, 'metal', PALETTE.ironBlack);
    }
    fillBox(g, ENV_X1 - 4, 79, FZ - 2, ENV_X1, 80, FZ + 2, 'metal', PALETTE.brassMid);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const swivelGrid = buildSwivelBoomGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(swivelGrid, SWIVEL_ARM_NODE);

    const glassPanes = [];
    const paneW = Number((4.0 * VS).toFixed(4));
    const paneH = Number((4.2 * VS).toFixed(4));
    const paneOff = Number((2.1 * VS).toFixed(4));
    for (const [lcxVox, lcyVox] of [[6.0, 90.5], [95.0, 82.5]]) {
        const lcx = wx(lcxVox);
        const lcy = wy(lcyVox);
        const lcz = wz(18.0);
        glassPanes.push(
            {
                position: [lcx, lcy, Number((lcz + paneOff).toFixed(4))],
                size: [paneW, paneH],
                rotation: [0, 0, 0],
                tint: 0xffe8b0,
                opacity: 0.34,
            },
            {
                position: [lcx, lcy, Number((lcz - paneOff).toFixed(4))],
                size: [paneW, paneH],
                rotation: [0, Math.PI, 0],
                tint: 0xffe8b0,
                opacity: 0.34,
            },
            {
                position: [Number((lcx + paneOff).toFixed(4)), lcy, lcz],
                size: [paneW, paneH],
                rotation: [0, Math.PI * 0.5, 0],
                tint: 0xffe8b0,
                opacity: 0.34,
            },
            {
                position: [Number((lcx - paneOff).toFixed(4)), lcy, lcz],
                size: [paneW, paneH],
                rotation: [0, -Math.PI * 0.5, 0],
                tint: 0xffe8b0,
                opacity: 0.34,
            },
        );
    }

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.24,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Side rotating pelt-inspection swivel boom pivoted on right post pintle (x=91, y=50, z=20)
    attachSwivelChild(handle, SWIVEL_ARM_NODE, swivelGrid, [wx(91), wy(50), wz(20)], 1.5, 2.0, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
