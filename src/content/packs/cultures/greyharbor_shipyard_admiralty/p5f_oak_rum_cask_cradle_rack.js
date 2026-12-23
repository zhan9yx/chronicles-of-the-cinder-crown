/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/p5f_oak_rum_cask_cradle_rack.js
 * Phase 5 (Wave P5B12) Culture Furnishing Upgrade:
 * `c4_gh_furn_oak_rum_cask_cradle_rack` (铁箍橡木陈年朗姆酒双层横桶架 / Iron-Hooped Oak Aged Rum Double-Tier Cask Cradle Rack).
 * Pack: `pack_c4_culture_greyharbor_shipyard_admiralty`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_gh_furn_oak_rum_cask_cradle_rack';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c4_gh_furn_oak_rum_cask_cradle_rack',
    name: '铁箍橡木陈年朗姆酒双层横桶架',
    nameEn: 'Iron-Hooped Oak Aged Rum Double-Tier Cask Cradle Rack',
    lore: '灰港船厂与远洋商船底舱通用的船木卯榫重型双层斜撑酒桶摇篮架，上下并列四只黑铁箍焦香橡木大朗姆酒横桶，桶首烙灰港绯红火漆印并装黄铜放酒龙头，下设接酒木滴槽与锡制量酒杯，架顶悬黄铜船舱防风提灯。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    actionId: 'tap_or_store_aged_rum_cask',
    tags: Object.freeze(['furnishing', 'storage_chest', 'rum_cask_rack', 'kingdom_greyharbor_south']),
});

const VS = 0.02;
const GRID_W = 88;
const GRID_H = 104;
const GRID_D = 56;

// Exact occupied footprint envelope: X = 6..81 (1.52m), Z = 6..49 (0.88m)
const ENV_X0 = 6;
const ENV_X1 = 81;
const ENV_Z0 = 6;
const ENV_Z1 = 49;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 44.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 28.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SPIGOT_NODE = 'rum_cask_brass_spigot_valve';

const PALETTE = Object.freeze({
    timberDeep: 0x422a18,
    timberDark: 0x593920,
    timberMid: 0x734b2b,
    timberWarm: 0x8c5e38,
    timberLight: 0xa8764b,
    staveDeep: 0x4d2e1b,
    staveMid: 0x693f24,
    staveLight: 0x82512f,
    caskHead: 0x9c673e,
    ironBlack: 0x1e2228,
    ironDark: 0x2d323b,
    ironMid: 0x434b57,
    brassDark: 0x875f22,
    brassMid: 0xc29138,
    brassBright: 0xe3b852,
    waxCrimson: 0xa82422,
    waxHighlight: 0xd43832,
    admiraltyNavy: 0x203554,
    pewterMid: 0x707985,
    pewterBright: 0x98a3b0,
    rumAmber: 0xa65418,
    rumGlow: 0xd47a24,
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
    shortName: 'oak_rum_cask_cradle_rack',
    name: '铁箍橡木陈年朗姆酒双层横桶架',
    nameEn: 'Iron-Hooped Oak Aged Rum Double-Tier Cask Cradle Rack',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.76, y: 0, z: -0.44 }),
        max: Object.freeze({ x: 0.76, y: 2.0, z: 0.44 }),
    }),
    signals: Object.freeze(['storage', 'station', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'storage_chest',
    functionalSlotType: 'storage_chest',
    interactionType: 'tap_or_store_aged_rum_cask',
    wallAffinity: true,
    footprintW: 2,
    footprintD: 1,
    lightRadiusM: 4.0,
    surfaceTopY: wy(37),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(9), z: wz(28), hx: 0.08, hz: 0.24 }),
        Object.freeze({ x: wx(78), z: wz(28), hx: 0.08, hz: 0.24 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c4_gh_rum_rack_tapper',
            '前侧接酒与量杯工位',
            [wx(44), 0, wz(62)],
            [wx(44), wy(24), wz(46)],
            [wx(44), 0, wz(66)],
        ),
        makeSocket(
            'sock_c4_gh_rum_rack_spigot',
            '右下陈酿桶黄铜龙头开关',
            [wx(60), 0, wz(60)],
            [wx(60), wy(23), wz(47)],
            [wx(60), 0, wz(64)],
            SPIGOT_NODE,
        ),
        makeSocket(
            'sock_c4_gh_rum_rack_lantern',
            '架顶黄铜船舱防风提灯',
            [wx(44), 0, wz(60)],
            [wx(44), wy(85), wz(36)],
            [wx(44), 0, wz(64)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SPIGOT_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        range: Object.freeze([-1.15, 1.15]),
        speed: 1.0,
        phase: 0,
        pivot: Object.freeze([wx(60), wy(20), wz(46)]),
        label: '黄铜放酒龙头旋阀',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'rum_cask_dispense_station',
            kind: 'station',
            domain: 'brewing',
            socket: 'sock_c4_gh_rum_rack_tapper',
            at: Object.freeze([wx(44), wy(24), wz(44)]),
        }),
        Object.freeze({
            id: 'pewter_tankard_surface',
            kind: 'surface',
            socket: 'sock_c4_gh_rum_rack_tapper',
            at: Object.freeze([wx(78), wy(37), wz(28)]),
            clearanceM: Object.freeze([0.18, 0.24, 0.44]),
            accepts: Object.freeze(['tankard', 'rum_bottle', 'bung_mallet']),
        }),
        Object.freeze({
            id: 'brass_spigot_valve_control',
            kind: 'control',
            node: SPIGOT_NODE,
            socket: 'sock_c4_gh_rum_rack_spigot',
            at: Object.freeze([wx(60), wy(23), wz(46)]),
        }),
        Object.freeze({
            id: 'ship_hurricane_lantern_light',
            kind: 'light',
            socket: 'sock_c4_gh_rum_rack_lantern',
            at: Object.freeze([wx(43.5), wy(85), wz(35.5)]),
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
// HORIZONTAL IRON-HOOPED RUM CASK SCULPTOR
// =============================================================================

function sculptRumCask(g, cx, cy, z0, z1, includeStaticSpigotHandle = true) {
    const zMid = (z0 + z1) * 0.5;
    const halfLen = (z1 - z0) * 0.5;
    const hoopZs = [z0 + 2, z0 + 3, z0 + 9, z0 + 10, z1 - 10, z1 - 9, z1 - 3, z1 - 2];

    for (let z = z0; z <= z1; z++) {
        const nz = (z - zMid) / halfLen; // -1..1
        // Authentic bulging barrel bilge profile: R = 10.3 at ends, 12.2 at middle
        const rOuter = 12.2 - 1.9 * nz * nz;
        const rInner = rOuter - 1.5;
        const isHoop = hoopZs.includes(z);
        const isHead = z === z0 + 1 || z === z1 - 1;
        const isRimOnly = z === z0 || z === z1;

        const rScan = Math.ceil(rOuter + 1);
        for (let dy = -rScan; dy <= rScan; dy++) {
            for (let dx = -rScan; dx <= rScan; dx++) {
                const r = Math.hypot(dx, dy);
                if (r > rOuter) continue;
                const x = cx + dx;
                const y = cy + dy;

                if (isRimOnly) {
                    if (r >= rInner) {
                        setCell(g, x, y, z, 'timber', PALETTE.staveDeep);
                    }
                    continue;
                }

                if (isHead) {
                    const isFront = z === z1 - 1;
                    if (r >= rInner) {
                        setCell(g, x, y, z, 'timber', PALETTE.staveDeep);
                    } else if (isFront && Math.hypot(dx, dy - 3) <= 2.4) {
                        // Greyharbor crimson wax seal on upper front head
                        const sealHex = Math.hypot(dx, dy - 3) <= 1.2 ? PALETTE.waxHighlight : PALETTE.waxCrimson;
                        setCell(g, x, y, z, 'plaster', sealHex);
                    } else if (isFront && dy === -1 && Math.abs(dx) <= 6) {
                        // Admiralty navy vintage stripe across barrel head
                        setCell(g, x, y, z, 'plaster', PALETTE.admiraltyNavy);
                    } else {
                        const plankHex = Math.abs(dx) % 4 === 0 ? PALETTE.staveMid : PALETTE.caskHead;
                        setCell(g, x, y, z, 'timber', plankHex);
                    }
                    continue;
                }

                if (isHoop && r >= rOuter - 1.3) {
                    const ang = Math.atan2(dy, dx);
                    const isRivet = Math.abs(Math.sin(ang * 4)) > 0.96 && (z === z0 + 2 || z === z1 - 2);
                    setCell(g, x, y, z, 'metal', isRivet ? PALETTE.brassMid : PALETTE.ironBlack);
                } else {
                    const ang = Math.atan2(dy, dx);
                    const staveIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 18);
                    const staveHex = staveIdx % 3 === 0
                        ? PALETTE.staveDeep
                        : staveIdx % 3 === 1
                            ? PALETTE.staveMid
                            : PALETTE.staveLight;
                    setCell(g, x, y, z, 'timber', staveHex);
                }
            }
        }
    }

    // Brass spigot collar & spout projecting from lower front head (z = z1 - 1..z1 + 4, y = cy - 5)
    const sy = cy - 5;
    fillBox(g, cx - 1, sy - 1, z1 - 1, cx + 1, sy + 1, z1 + 1, 'metal', PALETTE.brassDark);
    fillBox(g, cx, sy, z1 + 1, cx, sy, z1 + 4, 'metal', PALETTE.brassMid);
    // Downward curved pour tip
    fillBox(g, cx, sy - 2, z1 + 4, cx, sy, z1 + 4, 'metal', PALETTE.brassBright);
    if (includeStaticSpigotHandle) {
        fillBox(g, cx - 2, sy + 1, z1 + 2, cx + 2, sy + 2, z1 + 3, 'metal', PALETTE.brassBright);
    }
}

// =============================================================================
// KINETIC CHILD: ROTATING BRASS SPIGOT VALVE HANDLE (AXIS: [0, 0, 1])
// =============================================================================

function buildSpigotValveGrid() {
    // 9x9x5 compact brass T-valve mounted on lower-right cask spigot nozzle
    // localMinY === 0 (zero double-offset!)
    const pw = 9;
    const ph = 9;
    const pd = 5;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS, materialKeys: ['timber', 'iron', 'brass', 'fabric', 'metal'] });

    // Central octagonal valve hub (x = 3..5, y = 3..5, z = 0..3)
    fillBox(pg, 3, 3, 0, 5, 5, 3, 'metal', PALETTE.brassDark);
    fillBox(pg, 4, 4, 3, 4, 4, 4, 'metal', PALETTE.brassBright);
    // Horizontal cross-bar & decorative end knobs (x = 0..8, y = 4, z = 2..3)
    fillBox(pg, 1, 4, 2, 7, 4, 3, 'metal', PALETTE.brassMid);
    fillBox(pg, 0, 3, 2, 1, 5, 3, 'metal', PALETTE.brassBright);
    fillBox(pg, 7, 3, 2, 8, 5, 3, 'metal', PALETTE.brassBright);
    // Upper thumb lever tab (x = 4, y = 6..8, z = 2..3)
    fillBox(pg, 3, 6, 2, 5, 7, 3, 'metal', PALETTE.brassMid);
    fillBox(pg, 4, 8, 2, 4, 8, 3, 'metal', PALETTE.brassBright);
    // Lower valve pin stem down to y = 0 so localMinY === 0 cleanly
    fillBox(pg, 4, 0, 2, 4, 2, 3, 'metal', PALETTE.brassMid);

    return pg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.35,
        metalness: 0.78,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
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

    // -------------------------------------------------------------------------
    // 1. SHIP-TIMBER MORTISE-AND-TENON DOUBLE-TIER CRADLE RACK FRAME
    // -------------------------------------------------------------------------

    // 1a. Grounded ship-timber floor skids (left, center, right) hitting ENV_Z0=6..ENV_Z1=49
    for (const sx0 of [8, 41, 74]) {
        fillBox(g, sx0, 0, ENV_Z0, sx0 + 5, 4, ENV_Z1, 'timber', PALETTE.timberDeep);
        // Forged iron floor anchor plates & brass bolts at front/back ends
        fillBox(g, sx0, 0, ENV_Z0, sx0 + 5, 2, ENV_Z0 + 3, 'metal', PALETTE.ironDark);
        fillBox(g, sx0, 0, ENV_Z1 - 3, sx0 + 5, 2, ENV_Z1, 'metal', PALETTE.ironDark);
        setCell(g, sx0 + 2, 3, ENV_Z0 + 1, 'metal', PALETTE.brassMid);
        setCell(g, sx0 + 2, 3, ENV_Z1 - 1, 'metal', PALETTE.brassMid);
    }

    // Transverse floor cross-sills tying skids together (y = 0..3)
    fillBox(g, 14, 0, 11, 73, 3, 15, 'timber', PALETTE.timberDark);
    fillBox(g, 14, 0, 35, 73, 3, 39, 'timber', PALETTE.timberDark);

    // 1b. Six stout vertical ship-timber rack posts (y = 4..78)
    const postXs = [9, 42, 75];
    const postZs = [8, 37];
    for (const px of postXs) {
        for (const pz of postZs) {
            fillBox(g, px, 4, pz, px + 3, 78, pz + 3, 'timber', PALETTE.timberDark);
            // Forged iron corner straps at lower & upper cradle joints
            fillBox(g, px, 14, pz, px + 3, 17, pz + 3, 'metal', PALETTE.ironDark);
            fillBox(g, px, 44, pz, px + 3, 47, pz + 3, 'metal', PALETTE.ironDark);
            fillBox(g, px, 74, pz, px + 3, 77, pz + 3, 'metal', PALETTE.ironDark);
        }
    }

    // Diagonal ship-timber X-bracing on left & right flanks (z = 12..36, y = 18..43 & 48..72)
    for (const fx of [10, 76]) {
        for (let step = 0; step <= 24; step++) {
            const bz = 12 + step;
            const y1 = 18 + step;
            const y2 = 42 - step;
            fillBox(g, fx, y1, bz, fx + 1, y1 + 1, bz, 'timber', PALETTE.timberMid);
            fillBox(g, fx, y2, bz, fx + 1, y2 + 1, bz, 'timber', PALETTE.timberMid);
            const y3 = 48 + step;
            const y4 = 72 - step;
            fillBox(g, fx, y3, bz, fx + 1, y3 + 1, bz, 'timber', PALETTE.timberMid);
            fillBox(g, fx, y4, bz, fx + 1, y4 + 1, bz, 'timber', PALETTE.timberMid);
        }
    }

    // Rear horizontal & diagonal tie-rails (z = 8..10) so back view is richly framed
    fillBox(g, 13, 15, 8, 74, 18, 10, 'timber', PALETTE.timberMid);
    fillBox(g, 13, 45, 8, 74, 48, 10, 'timber', PALETTE.timberMid);
    fillBox(g, 13, 74, 8, 74, 78, 11, 'timber', PALETTE.timberMid);

    // 1c. Four Deeply Carved Concave Saddle Cradles (lower y = 13..21, upper y = 43..51)
    for (const [tierY, caskCy] of [[13, 28], [43, 58]]) {
        // Long horizontal front & back cradle support beams
        fillBox(g, 10, tierY, 13, 77, tierY + 3, 17, 'timber', PALETTE.timberWarm);
        fillBox(g, 10, tierY, 34, 77, tierY + 3, 38, 'timber', PALETTE.timberWarm);
        // Concave cradle chocks sculpted directly under each barrel belly
        for (const caskCx of [27, 60]) {
            for (const cz of [14, 15, 16, 35, 36, 37]) {
                for (let dx = -12; dx <= 12; dx++) {
                    const x = caskCx + dx;
                    const dyCircle = Math.sqrt(Math.max(0, 12.6 * 12.6 - dx * dx));
                    const cradleTop = Math.min(tierY + 9, Math.round(caskCy - dyCircle) + 1);
                    if (cradleTop >= tierY + 4) {
                        fillBox(g, x, tierY + 4, cz, x, cradleTop, cz, 'timber', PALETTE.timberLight);
                    }
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 2. LOWER DRIP-CATCH WOODEN TROUGH & SIDE PEWTER MEASURE SHELVES
    // -------------------------------------------------------------------------

    // 2a. Front Wooden Drip-Catch Trough (X = 14..73, Z = 40..49, Y = 2..8)
    fillBox(g, 14, 2, 40, 73, 4, ENV_Z1, 'timber', PALETTE.timberDeep);
    // Raised trough walls
    fillBox(g, 14, 5, 40, 73, 8, 41, 'timber', PALETTE.timberMid);
    fillBox(g, 14, 5, ENV_Z1 - 1, 73, 8, ENV_Z1, 'timber', PALETTE.timberMid);
    fillBox(g, 14, 5, 40, 15, 8, ENV_Z1, 'timber', PALETTE.timberMid);
    fillBox(g, 72, 5, 40, 73, 8, ENV_Z1, 'timber', PALETTE.timberMid);
    // Forged iron trough corner straps
    fillBox(g, 14, 5, ENV_Z1 - 1, 16, 8, ENV_Z1, 'metal', PALETTE.ironDark);
    fillBox(g, 71, 5, ENV_Z1 - 1, 73, 8, ENV_Z1, 'metal', PALETTE.ironDark);
    // Dark rum-stained interior floor & slatted wooden drip grate (pure solid micro-voxels)
    fillBox(g, 16, 5, 42, 71, 5, ENV_Z1 - 2, 'timber', PALETTE.rumAmber);
    for (let gx = 18; gx <= 70; gx += 3) {
        fillBox(g, gx, 6, 42, gx + 1, 6, ENV_Z1 - 2, 'timber', PALETTE.timberWarm);
    }

    // 2b. Left & Right Side Pewter Measure & Mallet Shelves (hitting ENV_X0=6 & ENV_X1=81!)
    // Left flank shelf (x = 6..11, z = 17..37, y = 32..36)
    fillBox(g, ENV_X0, 32, 17, 11, 35, 37, 'timber', PALETTE.timberWarm);
    fillBox(g, ENV_X0 + 1, 28, 19, 10, 31, 21, 'timber', PALETTE.timberDark);
    fillBox(g, ENV_X0 + 1, 28, 33, 10, 31, 35, 'timber', PALETTE.timberDark);
    // Wooden bung mallet resting on left shelf
    fillBox(g, ENV_X0 + 1, 36, 20, ENV_X0 + 4, 38, 25, 'timber', PALETTE.timberDeep);
    fillBox(g, ENV_X0 + 2, 37, 26, ENV_X0 + 3, 37, 35, 'timber', PALETTE.timberLight);

    // Right flank shelf (x = 76..81, z = 17..37, y = 32..36) with 2 pewter measuring tankards
    fillBox(g, 76, 32, 17, ENV_X1, 35, 37, 'timber', PALETTE.timberWarm);
    fillBox(g, 77, 28, 19, ENV_X1 - 1, 31, 21, 'timber', PALETTE.timberDark);
    fillBox(g, 77, 28, 33, ENV_X1 - 1, 31, 35, 'timber', PALETTE.timberDark);
    for (const tz of [22, 32]) {
        fillCylinderY(g, 78.5, 36, 42, tz, 2.3, 'metal', PALETTE.pewterMid);
        fillCylinderY(g, 78.5, 42, 42, tz, 1.8, 'plaster', PALETTE.rumGlow);
        // Tankard handle
        fillBox(g, 80, 37, tz, ENV_X1, 41, tz, 'metal', PALETTE.pewterBright);
    }
    // Third pewter tankard resting on front drip grate directly under lower-left spigot!
    fillCylinderY(g, 27, 7, 14, 45, 2.4, 'metal', PALETTE.pewterMid);
    fillCylinderY(g, 27, 14, 14, 45, 1.8, 'plaster', PALETTE.rumGlow);
    fillBox(g, 29, 8, 45, 30, 12, 45, 'metal', PALETTE.pewterBright);

    // -------------------------------------------------------------------------
    // 3. FOUR IRON-HOOPED OAK AGED RUM HORIZONTAL CASKS (2x2 TIERS)
    // -------------------------------------------------------------------------
    // Lower-left (static spigot), Lower-right (kinetic spigot valve attached on nozzle)
    sculptRumCask(g, 27, 28, 10, 42, true);
    sculptRumCask(g, 60, 28, 10, 42, false);
    // Upper-left & Upper-right (static brass spigots)
    sculptRumCask(g, 27, 58, 10, 42, true);
    sculptRumCask(g, 60, 58, 10, 42, true);

    // -------------------------------------------------------------------------
    // 4. TOP LINTEL ARCH & HANGING BRASS SHIP'S HURRICANE STORM LANTERN (360° GLOW)
    // -------------------------------------------------------------------------
    // Heavy ship-timber top lintel beam spanning all 3 post pairs (y = 75..79, z = 24..30)
    fillBox(g, 9, 75, 24, 78, 79, 30, 'timber', PALETTE.timberMid);
    // Transverse tie-beams connecting front/back posts to central top lintel
    for (const px of postXs) {
        fillBox(g, px, 75, 11, px + 3, 78, 37, 'timber', PALETTE.timberDark);
    }
    // Decorative brass Admiralty crest plate on front of top lintel
    fillBox(g, 38, 75, 30, 49, 79, 31, 'metal', PALETTE.brassMid);
    fillBox(g, 40, 76, 31, 47, 78, 31, 'plaster', PALETTE.admiraltyNavy);

    // Forged iron & brass ship's lantern davit arching up from lintel center (y = 79..99)
    fillBox(g, 42, 79, 26, 45, 97, 28, 'metal', PALETTE.ironDark);
    for (let dz = 0; dz <= 9; dz++) {
        const z = 27 + dz;
        const ay = Math.round(96 + Math.sin((dz / 9) * Math.PI) * 3);
        fillBox(g, 43, ay, z, 44, ay + 1, z, 'metal', PALETTE.brassMid);
    }
    // Suspension brass chain & vent chimney down to hurricane lantern hood (y = 91..97, z = 35..36)
    fillBox(g, 43, 91, 35, 44, 96, 36, 'metal', PALETTE.brassDark);
    fillCylinderY(g, 43.5, 89, 91, 35.5, 3.2, 'metal', PALETTE.brassBright);
    fillCylinderY(g, 43.5, 88, 88, 35.5, 4.6, 'metal', PALETTE.brassMid);

    // 4x5x4 solid emissive_glow warm amber ship's lantern core (x = 42..45, y = 83..87, z = 34..37)
    fillEmissiveBox(g, 42, 83, 34, 45, 87, 37, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');

    // Four vertical brass hurricane guard ribs & heavy lower oil reservoir base (y = 80..88)
    for (const [bx, bz] of [[41, 33], [46, 33], [41, 38], [46, 38]]) {
        fillBox(g, bx, 82, bz, bx, 88, bz, 'metal', PALETTE.brassDark);
    }
    fillCylinderY(g, 43.5, 81, 82, 35.5, 4.2, 'metal', PALETTE.brassMid);
    fillCylinderY(g, 43.5, 80, 80, 35.5, 2.6, 'metal', PALETTE.brassDark);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const spigotGrid = buildSpigotValveGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(spigotGrid, SPIGOT_NODE);

    const lampCx = wx(43.5);
    const lampCy = wy(85.0);
    const lampCz = wz(35.5);
    const paneW = Number((4.8 * VS).toFixed(4));
    const paneH = Number((5.2 * VS).toFixed(4));
    const paneOff = Number((2.6 * VS).toFixed(4));

    const glassPanes = [
        {
            position: [lampCx, lampCy, Number((lampCz + paneOff).toFixed(4))],
            size: [paneW, paneH],
            rotation: [0, 0, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [lampCx, lampCy, Number((lampCz - paneOff).toFixed(4))],
            size: [paneW, paneH],
            rotation: [0, Math.PI, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [Number((lampCx + paneOff).toFixed(4)), lampCy, lampCz],
            size: [paneW, paneH],
            rotation: [0, Math.PI * 0.5, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
        {
            position: [Number((lampCx - paneOff).toFixed(4)), lampCy, lampCz],
            size: [paneW, paneH],
            rotation: [0, -Math.PI * 0.5, 0],
            tint: 0xffe8b0,
            opacity: 0.34,
        },
    ];

    const handle = finish(resolvedId, __w25bTagGrid(g, __W25B_RULES), effectiveCtx, {
        roughness: 0.72,
        metalness: 0.3,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Brass spigot valve mounted cleanly onto lower-right cask tap nozzle (cx=60, cy-5=23 -> bottom y=20, z=46)
    attachKineticChild(handle, SPIGOT_NODE, spigotGrid, [wx(60), wy(20), wz(46)], lodLevel);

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
        __w25bRule('fabric', (r,g,b,h,s,v) => (h <= 16 || h >= 335) && s > 0.42),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 34 && h <= 58 && s > 0.42 && v > 0.48),
        __w25bRule('iron', (r,g,b,h,s,v) => v < 0.27 && s < 0.22),
        __w25bRule('metal', (r,g,b,h,s,v) => s < 0.14 && v >= 0.42 && v <= 0.80),
      ]; rules.fallback = 'timber'; return rules;
    })();
