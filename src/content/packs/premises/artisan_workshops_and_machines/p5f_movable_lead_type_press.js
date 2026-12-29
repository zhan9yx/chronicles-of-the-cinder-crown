/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_movable_lead_type_press.js
 * Phase 5 (Wave P5B06) Artisan Machine Upgrade:
 * `c11_mch_movable_lead_type_press` (活字铅版印架 / Movable Lead-Type Platen Printing Press).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_movable_lead_type_press';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c11_mch_movable_lead_type_press',
    name: '活字铅版印架',
    nameEn: 'Movable Lead-Type Platen Printing Press',
    lore: '重型橡木双柱龙门印架内嵌导轨滑动铅字排版床，中央青铜大螺旋压杆与铁拉杆旋压印板，旁设倾斜活字分格检字盘、松烟墨盆与印刷纸叠，架侧悬黄铜暖光工坊吊灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    actionId: 'pull_impression_on_type_press',
    tags: Object.freeze(['premises', 'workshop', 'printing', 'movable_type', 'bookcraft']),
});

const VS = 0.02;
const GRID_W = 104;
const GRID_H = 108;
const GRID_D = 64;

// Exact occupied footprint envelope: X = 4..99 (1.92m), Z = 4..59 (1.12m)
const ENV_X0 = 4;
const ENV_X1 = 99;
const ENV_Z0 = 4;
const ENV_Z1 = 59;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 32.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SCREW_BAR_NODE = 'press_bronze_screw_bar';

const PALETTE = Object.freeze({
    oakDeep: 0x472c18,
    oakDark: 0x5a3a22,
    oakMid: 0x6d472b,
    oakWarm: 0x845735,
    oakLight: 0x9e6e46,
    walnutGrip: 0x3e2214,
    ironBlack: 0x1f2329,
    ironDark: 0x2c3036,
    ironMid: 0x3a4048,
    ironBright: 0x5b6470,
    bronzeDark: 0x765024,
    bronzeMid: 0x9a6d38,
    bronzeBright: 0xb88642,
    brassGold: 0xc89a4a,
    brassShade: 0xa67a34,
    leadDark: 0x3e444f,
    leadMid: 0x626b78,
    leadBright: 0x8994a3,
    inkBlack: 0x1b1d20,
    inkSheen: 0x2c3038,
    vermilionDark: 0x8c231b,
    vermilionBright: 0xa82e24,
    leatherDark: 0x522316,
    leatherMid: 0x6e3222,
    parchmentCream: 0xefe4cc,
    parchmentWarm: 0xe3d3b3,
    parchmentEdge: 0xcbb894,
    amberGlowCore: 0xffcc55,
    amberGlowWarm: 0xffaa33,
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
    shortName: 'movable_lead_type_press',
    name: '活字铅版印架',
    nameEn: 'Movable Lead-Type Platen Printing Press',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.96, y: 0, z: -0.56 }),
        max: Object.freeze({ x: 0.96, y: 2.08, z: 0.56 }),
    }),
    signals: Object.freeze(['station', 'light', 'craft']),
});

export const furnishingMeta = Object.freeze({
    role: 'workbench_anvil',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'pull_impression_on_type_press',
    wallAffinity: false,
    footprintW: 2,
    footprintD: 2,
    lightRadiusM: 4.5,
    surfaceTopY: wy(43),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(80), z: wz(45), hx: 0.3, hz: 0.16 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c11_mch_movable_lead_type_press_operator',
            '前侧压印排版工位',
            [wx(32), 0, wz(68)],
            [wx(32), wy(46), wz(46)],
            [wx(32), 0, wz(72)],
        ),
        makeSocket(
            'sock_c11_mch_movable_lead_type_press_pullbar',
            '青铜螺旋压杆铁拉杆',
            [wx(36), 0, wz(66)],
            [wx(38), wy(62), wz(44)],
            [wx(36), 0, wz(70)],
            SCREW_BAR_NODE,
        ),
        makeSocket(
            'sock_c11_mch_movable_lead_type_press_typesetter',
            '活字检字排版工位',
            [wx(78), 0, wz(68)],
            [wx(78), wy(46), wz(48)],
            [wx(78), 0, wz(72)],
        ),
        makeSocket(
            'sock_c11_mch_movable_lead_type_press_assistant',
            '后侧取张校样工位',
            [wx(32), 0, wz(-4)],
            [wx(32), wy(46), wz(18)],
            [wx(32), 0, wz(-8)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SCREW_BAR_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        range: Object.freeze([-1.15, 1.15]),
        speed: 0.95,
        phase: 0,
        pivot: Object.freeze([wx(32), wy(53), wz(32)]),
        label: '青铜螺旋压杆与铁拉杆',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'printing_press_station',
            kind: 'station',
            domain: 'printing',
            socket: 'sock_c11_mch_movable_lead_type_press_operator',
            at: Object.freeze([wx(32), wy(46), wz(32)]),
        }),
        Object.freeze({
            id: 'typesetting_case_station',
            kind: 'station',
            domain: 'typesetting',
            socket: 'sock_c11_mch_movable_lead_type_press_typesetter',
            at: Object.freeze([wx(75), wy(48), wz(23)]),
        }),
        Object.freeze({
            id: 'printed_sheet_surface',
            kind: 'surface',
            socket: 'sock_c11_mch_movable_lead_type_press_assistant',
            at: Object.freeze([wx(80), wy(49), wz(45)]),
            clearanceM: Object.freeze([0.52, 0.28, 0.36]),
            accepts: Object.freeze(['parchment_sheet', 'ink_pot', 'lead_type_tray']),
        }),
        Object.freeze({
            id: 'screw_pull_bar_control',
            kind: 'control',
            node: SCREW_BAR_NODE,
            socket: 'sock_c11_mch_movable_lead_type_press_pullbar',
            at: Object.freeze([wx(32), wy(62), wz(44)]),
        }),
        Object.freeze({
            id: 'workshop_pendant_lamp',
            kind: 'light',
            socket: 'sock_c11_mch_movable_lead_type_press_typesetter',
            at: Object.freeze([wx(69.5), wy(82), wz(31.5)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC COLOR / VOXEL HELPERS
// =============================================================================

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function jitterColor(baseHex, amount, x, y, z) {
    const t = (hash3(x, y, z) - 0.5) * 2 * amount;
    const r = Math.max(0, Math.min(255, Math.round(((baseHex >> 16) & 255) + t)));
    const g = Math.max(0, Math.min(255, Math.round(((baseHex >> 8) & 255) + t)));
    const b = Math.max(0, Math.min(255, Math.round((baseHex & 255) + t)));
    return (r << 16) | (g << 8) | b;
}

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

function inferMatKey(surface, baseHex) {
    if (surface === 'metal') {
        if (baseHex === PALETTE.brassGold || baseHex === PALETTE.brassShade || baseHex === PALETTE.bronzeBright || baseHex === PALETTE.bronzeMid || baseHex === PALETTE.bronzeDark) {
            return 'brass';
        }
        if (baseHex === PALETTE.ironDark || baseHex === PALETTE.ironMid) return 'iron';
        if (baseHex === PALETTE.ironBright) return 'forged_metal';
        return 'metal';
    }
    if (surface === 'timber') {
        if (baseHex === PALETTE.leatherDark || baseHex === PALETTE.leatherMid) return 'fur';
        return 'timber';
    }
    if (surface === 'plaster') return 'plaster';
    if (surface === 'ashlar') return 'ashlar';
    if (surface === 'stone') return 'stone';
    return 'timber';
}

function setCell(g, x, y, z, surface, baseHex, _jitter = 0, matKey = undefined) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    const resolvedMat = matKey || inferMatKey(surface, baseHex);
    g.set(x, y, z, col, resolvedMat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, baseHex, jitter = 10, matKey = undefined) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let z = az; z <= bz; z++) {
        for (let y = ay; y <= by; y++) {
            for (let x = ax; x <= bx; x++) {
                setCell(g, x, y, z, surface, baseHex, jitter, matKey);
            }
        }
    }
}

function fillOakBeam(g, x0, y0, z0, x1, y1, z1, baseHex = PALETTE.oakMid, grainAxis = 'y') {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let z = az; z <= bz; z++) {
        for (let y = ay; y <= by; y++) {
            for (let x = ax; x <= bx; x++) {
                const stripe = grainAxis === 'y'
                    ? ((x * 3 + z * 5) % 4 === 0 ? -12 : 6)
                    : grainAxis === 'x'
                        ? ((y * 3 + z * 5) % 4 === 0 ? -12 : 6)
                        : ((x * 3 + y * 5) % 4 === 0 ? -12 : 6);
                const r = Math.max(0, Math.min(255, ((baseHex >> 16) & 255) + stripe));
                const gr = Math.max(0, Math.min(255, ((baseHex >> 8) & 255) + Math.round(stripe * 0.75)));
                const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(stripe * 0.55)));
                const col = evalPaint('timber', baseHex, x, y, z);
                g.set(x, y, z, col, 'timber');
            }
        }
    }
}

function fillCylinderY(g, cx, y0, y1, cz, radius, surface, baseHex, jitter = 8, matKey = undefined) {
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
                    setCell(g, x, y, z, surface, baseHex, jitter, matKey);
                }
            }
        }
    }
}

function fillEmissiveBox(g, x0, y0, z0, x1, y1, z1, hexCore = PALETTE.amberGlowCore, hexOuter = PALETTE.amberGlowWarm) {
    for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
                const isEdge = x === x0 || x === x1 || y === y0 || y === y1 || z === z0 || z === z1;
                const eCol = evalPaint('plaster', isEdge ? hexOuter : hexCore, x, y, z);
                g.set(x, y, z, eCol, 'emissive_glow');
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: CENTRAL BRONZE HELICAL SCREW & IRON PULL-BAR ACTUATOR
// =============================================================================

function buildScrewAndPullBarGrid() {
    // Pivot center in local grid: (14, 0, 14) -> localMinY === 0 (zero double-offset).
    const pw = 29;
    const ph = 33;
    const pd = 29;
    const cx = 14;
    const cz = 14;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // 1. Lower bronze toe-cap & thrust collar resting on platen top (y = 0..5)
    fillCylinderY(pg, cx, 0, 2, cz, 3.2, 'metal', PALETTE.bronzeDark, 8);
    fillCylinderY(pg, cx, 3, 5, cz, 2.4, 'metal', PALETTE.bronzeMid, 8);

    // 2. Square-shouldered iron/bronze spindle hose block (y = 6..13) where pull-bar mounts
    fillBox(pg, cx - 3, 6, cz - 3, cx + 3, 13, cz + 3, 'metal', PALETTE.bronzeMid, 10);
    fillBox(pg, cx - 3, 6, cz - 3, cx + 3, 6, cz + 3, 'metal', PALETTE.brassGold, 6);
    fillBox(pg, cx - 3, 13, cz - 3, cx + 3, 13, cz + 3, 'metal', PALETTE.brassGold, 6);
    setCell(pg, cx - 3, 9, cz - 3, 'metal', PALETTE.ironDark, 4);
    setCell(pg, cx + 3, 9, cz - 3, 'metal', PALETTE.ironDark, 4);
    setCell(pg, cx - 3, 9, cz + 3, 'metal', PALETTE.ironDark, 4);
    setCell(pg, cx + 3, 9, cz + 3, 'metal', PALETTE.ironDark, 4);

    // 3. Heavy Bronze Helical Screw Shaft rising into crown beam nut (y = 14..32)
    fillCylinderY(pg, cx, 14, 32, cz, 2.3, 'metal', PALETTE.bronzeDark, 8);
    for (let y = 14; y <= 31; y++) {
        const phase = y * 0.85;
        for (let a = 0; a < 16; a++) {
            const ang = (a / 16) * Math.PI * 2;
            const threadWave = Math.sin(ang + phase);
            if (threadWave > -0.15) {
                const rx = Math.round(cx + Math.cos(ang) * 3.1);
                const rz = Math.round(cz + Math.sin(ang) * 3.1);
                setCell(pg, rx, y, rz, 'metal', threadWave > 0.45 ? PALETTE.brassGold : PALETTE.bronzeBright, 6);
            }
        }
    }

    // 4. Forged Iron Pull-Bar curving toward operator (+Z, slightly angled +X)
    fillBox(pg, cx - 1, 8, cz + 3, cx + 1, 11, cz + 6, 'metal', PALETTE.ironDark, 6);
    for (let step = 0; step <= 13; step++) {
        const t = step / 13;
        const bx = Math.round(cx + t * t * 9);
        const bz = Math.round(cz + 4 + t * 9);
        const by = Math.round(9 + Math.sin(t * Math.PI) * 1.5);
        fillBox(pg, bx - 1, by, bz - 1, bx + 1, by + 1, bz + 1, 'metal', step % 3 === 0 ? PALETTE.ironMid : PALETTE.ironDark, 6);
    }
    // Turned walnut wooden grip handle at the tip of the iron pull-bar
    fillBox(pg, cx + 8, 8, cz + 11, cx + 12, 11, cz + 14, 'timber', PALETTE.walnutGrip, 8);
    fillBox(pg, cx + 12, 9, cz + 12, cx + 13, 10, cz + 13, 'metal', PALETTE.brassGold, 4);

    // Opposite short counterweight balance stub (-Z)
    fillBox(pg, cx - 1, 9, cz - 7, cx + 1, 10, cz - 3, 'metal', PALETTE.ironMid, 6);
    fillBox(pg, cx - 2, 8, cz - 9, cx + 2, 11, cz - 7, 'metal', PALETTE.ironDark, 6);

    return pg;
}

function attachScrewChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
    // Measure subGrid occupied XZ bounds so we align the screw rotation axis exactly to local (0, y, 0)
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
        metalness: 0.72,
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

    const PCX = 32; // Press central X
    const PCZ = 32; // Press central Z
    const CHEEK_L0 = 10;
    const CHEEK_L1 = 15;
    const CHEEK_R0 = 49;
    const CHEEK_R1 = 54;

    // -------------------------------------------------------------------------
    // 1. GUTENBERG HEAVY OAK TWIN-CHEEK PRINTING PRESS (X = 4..58, Z = 4..59)
    // -------------------------------------------------------------------------

    // 1a. Heavy grounded oak floor skids & forged iron anchor shoes (y = 0..5, z = 4..59)
    for (const [c0, c1] of [[CHEEK_L0, CHEEK_L1], [CHEEK_R0, CHEEK_R1]]) {
        fillOakBeam(g, c0 - 1, 0, ENV_Z0, c1 + 1, 5, ENV_Z1, PALETTE.oakDeep, 'z');
        fillBox(g, c0 - 2, 0, ENV_Z0, c1 + 2, 2, ENV_Z0 + 5, 'metal', PALETTE.ironDark, 7);
        fillBox(g, c0 - 2, 0, ENV_Z1 - 5, c1 + 2, 2, ENV_Z1, 'metal', PALETTE.ironDark, 7);
        setCell(g, c0 - 1, 3, ENV_Z0 + 2, 'metal', PALETTE.brassGold, 4);
        setCell(g, c1 + 1, 3, ENV_Z0 + 2, 'metal', PALETTE.brassGold, 4);
        setCell(g, c0 - 1, 3, ENV_Z1 - 2, 'metal', PALETTE.brassGold, 4);
        setCell(g, c1 + 1, 3, ENV_Z1 - 2, 'metal', PALETTE.brassGold, 4);

        // Massive vertical oak cheek pillars (y = 5..92, z = 27..36)
        fillOakBeam(g, c0, 5, PCZ - 5, c1, 92, PCZ + 4, PALETTE.oakMid, 'y');
        // Forged iron binding collars on cheek pillars
        fillBox(g, c0 - 1, 28, PCZ - 6, c1 + 1, 30, PCZ + 5, 'metal', PALETTE.ironDark, 6);
        fillBox(g, c0 - 1, 67, PCZ - 6, c1 + 1, 69, PCZ + 5, 'metal', PALETTE.ironDark, 6);
        fillBox(g, c0 - 1, 84, PCZ - 6, c1 + 1, 86, PCZ + 5, 'metal', PALETTE.ironDark, 6);

        // Angled fore-and-aft oak knee braces (y = 5..29)
        for (let step = 0; step <= 18; step++) {
            const by = 6 + Math.round(step * 1.25);
            const bzF = PCZ + 5 + (18 - step);
            const bzB = PCZ - 6 - (18 - step);
            fillOakBeam(g, c0 + 1, by, bzF - 2, c1 - 1, by + 3, bzF + 1, PALETTE.oakDark, 'y');
            fillOakBeam(g, c0 + 1, by, bzB - 1, c1 - 1, by + 3, bzB + 2, PALETTE.oakDark, 'y');
        }
        fillBox(g, c0, 5, ENV_Z0 + 7, c1, 8, ENV_Z0 + 11, 'metal', PALETTE.ironMid, 6);
        fillBox(g, c0, 5, ENV_Z1 - 11, c1, 8, ENV_Z1 - 7, 'metal', PALETTE.ironMid, 6);
    }

    // 1b. Transverse oak sill beams & lower paper/chase storage shelf (y = 0..12)
    fillOakBeam(g, CHEEK_L1 + 1, 0, 12, CHEEK_R0 - 1, 4, 17, PALETTE.oakDark, 'x');
    fillOakBeam(g, CHEEK_L1 + 1, 0, 46, CHEEK_R0 - 1, 4, 51, PALETTE.oakDark, 'x');
    fillOakBeam(g, CHEEK_L1 + 1, 9, 18, CHEEK_R0 - 1, 11, 45, PALETTE.oakWarm, 'x');
    // Stacked spare paper bundles & iron chase frame on under-press shelf (y = 12..19)
    fillBox(g, 19, 12, 22, 31, 18, 38, 'plaster', PALETTE.parchmentWarm, 6, 'fabric');
    fillBox(g, 20, 12, 23, 30, 19, 37, 'plaster', PALETTE.parchmentCream, 5, 'fabric');
    fillBox(g, 24, 12, 22, 26, 19, 38, 'timber', PALETTE.oakLight, 5);
    fillBox(g, 35, 12, 22, 46, 14, 40, 'metal', PALETTE.ironDark, 6);
    fillBox(g, 37, 13, 24, 44, 14, 38, 'metal', PALETTE.leadDark, 8);

    // 1c. Heavy winter beam (bed support, y = 32..39) & till crossbeam (spindle guide, y = 66..71)
    fillOakBeam(g, CHEEK_L0, 32, PCZ - 6, CHEEK_R1, 39, PCZ + 5, PALETTE.oakDark, 'x');
    fillOakBeam(g, CHEEK_L1 + 1, 26, PCZ - 4, CHEEK_L1 + 5, 31, PCZ + 3, PALETTE.oakDeep, 'x');
    fillOakBeam(g, CHEEK_R0 - 5, 26, PCZ - 4, CHEEK_R0 - 1, 31, PCZ + 3, PALETTE.oakDeep, 'x');

    // Till crossbeam with central bronze guide bushing (y = 66..71)
    fillOakBeam(g, CHEEK_L1 + 1, 66, PCZ - 5, CHEEK_R0 - 1, 71, PCZ + 4, PALETTE.oakWarm, 'x');
    fillCylinderY(g, PCX, 65, 72, PCZ, 4.2, 'metal', PALETTE.bronzeDark, 8);
    fillCylinderY(g, PCX, 66, 71, PCZ, 4.6, 'metal', PALETTE.brassGold, 6);

    // 1d. Massive Crown / Cap Beam & Stepped Cornice (y = 82..94)
    fillOakBeam(g, CHEEK_L0 - 3, 82, PCZ - 7, CHEEK_R1 + 3, 91, PCZ + 6, PALETTE.oakDark, 'x');
    fillOakBeam(g, CHEEK_L0 - 4, 91, PCZ - 8, CHEEK_R1 + 4, 94, PCZ + 7, PALETTE.oakMid, 'x');
    // Decorative brass guild crest plates on front (+Z) and back (-Z) of crown beam
    fillBox(g, PCX - 5, 84, PCZ + 6, PCX + 5, 89, PCZ + 7, 'metal', PALETTE.brassGold, 6);
    fillBox(g, PCX - 3, 85, PCZ + 7, PCX + 3, 88, PCZ + 7, 'metal', PALETTE.bronzeDark, 5);
    fillBox(g, PCX - 5, 84, PCZ - 8, PCX + 5, 89, PCZ - 7, 'metal', PALETTE.brassGold, 6);
    fillBox(g, PCX - 3, 85, PCZ - 8, PCX + 3, 88, PCZ - 8, 'metal', PALETTE.bronzeDark, 5);
    // Top bronze screw nut housing protruding cleanly above cornice (y = 94..98)
    fillCylinderY(g, PCX, 94, 97, PCZ, 4.4, 'metal', PALETTE.bronzeMid, 8);
    fillCylinderY(g, PCX, 97, 98, PCZ, 3.0, 'metal', PALETTE.brassGold, 6);

    // 1e. Heavy Cast-Iron & Oak Platen suspended from till beam by 4 brass rods (y = 50..66)
    fillBox(g, PCX - 10, 50, PCZ - 9, PCX + 10, 51, PCZ + 8, 'metal', PALETTE.ironDark, 6);
    fillOakBeam(g, PCX - 9, 52, PCZ - 8, PCX + 9, 53, PCZ + 7, PALETTE.oakWarm, 'x');
    fillBox(g, PCX - 3, 52, PCZ - 3, PCX + 3, 54, PCZ + 3, 'metal', PALETTE.bronzeBright, 6);
    for (const [rx, rz] of [
        [PCX - 8, PCZ - 6],
        [PCX + 8, PCZ - 6],
        [PCX - 8, PCZ + 5],
        [PCX + 8, PCZ + 5],
    ]) {
        fillBox(g, rx, 53, rz, rx, 66, rz, 'metal', PALETTE.brassGold, 5);
    }

    // -------------------------------------------------------------------------
    // 2. SLIDING RAIL LEAD-TYPE PRINTING BED, TYPE GRID, INK ROLLER & TYMPAN
    // -------------------------------------------------------------------------

    // 2a. Grounded left trestle leg (X = 4..7, hitting ENV_X0 = 4 solidly!)
    fillOakBeam(g, ENV_X0, 0, 19, ENV_X0 + 3, 39, 23, PALETTE.oakDark, 'y');
    fillOakBeam(g, ENV_X0, 0, 40, ENV_X0 + 3, 39, 44, PALETTE.oakDark, 'y');
    fillOakBeam(g, ENV_X0, 10, 23, ENV_X0 + 3, 13, 40, PALETTE.oakMid, 'z');
    fillOakBeam(g, ENV_X0, 35, 19, ENV_X0 + 3, 39, 44, PALETTE.oakMid, 'z');
    fillBox(g, ENV_X0, 0, 19, ENV_X0 + 3, 2, 23, 'metal', PALETTE.ironDark, 5);
    fillBox(g, ENV_X0, 0, 40, ENV_X0 + 3, 2, 44, 'metal', PALETTE.ironDark, 5);

    // 2b. Twin Oak & Steel-Capped Slide Rails (x = 4..64, z = 20..22 & z = 41..43, y = 38..41)
    fillOakBeam(g, ENV_X0, 38, 20, 64, 40, 22, PALETTE.oakMid, 'x');
    fillOakBeam(g, ENV_X0, 38, 41, 64, 40, 43, PALETTE.oakMid, 'x');
    fillBox(g, ENV_X0, 41, 20, 63, 41, 22, 'metal', PALETTE.ironBright, 6);
    fillBox(g, ENV_X0, 41, 41, 63, 41, 43, 'metal', PALETTE.ironBright, 6);
    fillOakBeam(g, 8, 38, 23, 11, 40, 40, PALETTE.oakDark, 'z');
    fillOakBeam(g, 56, 38, 23, 59, 40, 40, PALETTE.oakDark, 'z');

    // 2c. Rounce Hand-Crank on operator side of rail (z = 44..50, x = 30..33, y = 34..40)
    fillBox(g, 30, 37, 43, 33, 40, 46, 'metal', PALETTE.ironDark, 5);
    fillBox(g, 31, 34, 46, 32, 39, 47, 'metal', PALETTE.ironMid, 5);
    fillBox(g, 31, 34, 47, 32, 35, 50, 'timber', PALETTE.walnutGrip, 7);

    // 2d. Sliding Oak Coffin & Iron Chase with Movable Lead Type Grid (x = 18..46, z = 21..42, y = 42..47)
    fillOakBeam(g, 18, 42, 21, 46, 45, 42, PALETTE.oakWarm, 'x');
    fillBox(g, 18, 42, 21, 20, 46, 23, 'metal', PALETTE.ironDark, 6);
    fillBox(g, 44, 42, 21, 46, 46, 23, 'metal', PALETTE.ironDark, 6);
    fillBox(g, 18, 42, 40, 20, 46, 42, 'metal', PALETTE.ironDark, 6);
    fillBox(g, 44, 42, 40, 46, 46, 42, 'metal', PALETTE.ironDark, 6);

    // Iron Chase perimeter frame (x = 20..44, z = 23..40, y = 45..47)
    fillBox(g, 20, 45, 23, 44, 47, 24, 'metal', PALETTE.ironDark, 5);
    fillBox(g, 20, 45, 39, 44, 47, 40, 'metal', PALETTE.ironDark, 5);
    fillBox(g, 20, 45, 23, 21, 47, 40, 'metal', PALETTE.ironDark, 5);
    fillBox(g, 43, 45, 23, 44, 47, 40, 'metal', PALETTE.ironDark, 5);

    // Movable Lead-Type Forme Matrix (sculpted rows of pewter/lead type blocks & inked relief)
    fillBox(g, 22, 45, 25, 42, 46, 38, 'metal', PALETTE.leadDark, 8);
    for (let lz = 26; lz <= 37; lz += 2) {
        for (let lx = 23; lx <= 41; lx++) {
            const isGap = (lx - 23) % 4 === 3;
            if (!isGap) {
                const isDropCap = lx <= 26 && lz <= 29;
                const col = isDropCap
                    ? PALETTE.vermilionBright
                    : ((lx + lz) % 3 === 0 ? PALETTE.leadBright : PALETTE.leadMid);
                setCell(g, lx, 47, lz, 'metal', col, 6);
            }
        }
    }

    // 2e. Inking Brayer Roller resting on steel cradle at front end of bed (x = 13..16, z = 21..42, y = 42..46)
    fillBox(g, 14, 42, 21, 15, 45, 22, 'metal', PALETTE.ironMid, 5);
    fillBox(g, 14, 42, 41, 15, 45, 42, 'metal', PALETTE.ironMid, 5);
    fillBox(g, 14, 45, 21, 15, 45, 42, 'metal', PALETTE.ironBright, 4);
    for (let rz = 23; rz <= 40; rz++) {
        fillBox(g, 13, 44, rz, 16, 46, rz, 'metal', rz % 3 === 0 ? PALETTE.inkSheen : PALETTE.inkBlack, 4);
    }

    // 2f. Angled Hinged Tympan Frame & Freshly Pressed Proof Sheet (pure solid micro-voxels)
    for (let step = 0; step <= 11; step++) {
        const tx = 18 - step;
        const ty = 45 + step;
        fillOakBeam(g, tx, ty, 22, tx + 1, ty + 1, 23, PALETTE.oakLight, 'x');
        fillOakBeam(g, tx, ty, 40, tx + 1, ty + 1, 41, PALETTE.oakLight, 'x');
        for (let tz = 24; tz <= 39; tz++) {
            const isInkLine = step >= 2 && step <= 9 && step % 2 === 0 && tz >= 26 && tz <= 37;
            const isRubric = step === 2 && tz >= 26 && tz <= 29;
            const col = isRubric
                ? PALETTE.vermilionDark
                : isInkLine
                    ? PALETTE.inkBlack
                    : PALETTE.parchmentCream;
            setCell(g, tx, ty, tz, 'plaster', col, 4, 'fabric');
        }
    }
    fillOakBeam(g, 6, 56, 22, 8, 57, 41, PALETTE.oakLight, 'z');
    fillBox(g, 18, 45, 22, 19, 46, 23, 'metal', PALETTE.brassGold, 4);
    fillBox(g, 18, 45, 40, 19, 46, 41, 'metal', PALETTE.brassGold, 4);

    // -------------------------------------------------------------------------
    // 3. CONNECTED TYPESETTING BENCH, SLANTED TYPE CASE, INK BASIN & PAPER STACKS
    // -------------------------------------------------------------------------

    fillOakBeam(g, CHEEK_R1 + 1, 9, 15, 64, 12, 18, PALETTE.oakDark, 'x');
    fillOakBeam(g, CHEEK_R1 + 1, 9, 45, 64, 12, 48, PALETTE.oakDark, 'x');

    // 3a. Heavy Oak Typesetting Workbench (X = 62..99, Z = 10..54, Y = 0..42, hitting ENV_X1 = 99)
    const legs = [
        [63, 66, 11, 14],
        [95, 98, 11, 14],
        [63, 66, 50, 53],
        [95, 98, 50, 53],
    ];
    for (const [lx0, lx1, lz0, lz1] of legs) {
        fillOakBeam(g, lx0, 0, lz0, lx1, 39, lz1, PALETTE.oakDark, 'y');
        fillBox(g, lx0, 0, lz0, lx1, 2, lz1, 'metal', PALETTE.ironDark, 5);
    }
    fillOakBeam(g, 63, 10, 11, 98, 12, 53, PALETTE.oakMid, 'x');
    fillOakBeam(g, 63, 35, 11, 98, 38, 13, PALETTE.oakDark, 'x');
    fillOakBeam(g, 63, 35, 51, 98, 38, 53, PALETTE.oakDark, 'x');
    fillOakBeam(g, 63, 35, 13, 65, 38, 51, PALETTE.oakDark, 'z');
    fillOakBeam(g, 96, 35, 13, 98, 38, 51, PALETTE.oakDark, 'z');
    fillOakBeam(g, 62, 39, 10, ENV_X1, 42, 54, PALETTE.oakWarm, 'x');
    fillBox(g, ENV_X1 - 2, 40, 10, ENV_X1, 42, 12, 'metal', PALETTE.brassGold, 5);
    fillBox(g, ENV_X1 - 2, 40, 52, ENV_X1, 42, 54, 'metal', PALETTE.brassGold, 5);

    // Lower shelf props: bound folio stacks & spare lead ingot bars (y = 13..20)
    fillBox(g, 68, 13, 18, 80, 17, 30, 'plaster', PALETTE.parchmentEdge, 6, 'fabric');
    fillBox(g, 69, 18, 19, 79, 20, 29, 'timber', PALETTE.leatherDark, 6);
    for (let ib = 0; ib < 3; ib++) {
        fillBox(g, 84, 13, 20 + ib * 6, 93, 16, 24 + ib * 6, 'metal', PALETTE.leadMid, 7);
    }

    // 3b. Slanted Divided Movable-Type Sorting Case (倾斜活字分格检字盘, X = 64..86, Z = 12..34, Y = 43..56)
    for (let dz = 0; dz <= 22; dz++) {
        const z = 12 + dz;
        const topY = Math.round(54 - (dz / 22) * 9);
        fillOakBeam(g, 64, 43, z, 86, topY - 1, z, PALETTE.oakDark, 'x');
        for (let x = 64; x <= 86; x++) {
            const isOuterWall = x === 64 || x === 86 || dz === 0 || dz === 22;
            const isColDiv = x === 70 || x === 75 || x === 80;
            const isRowDiv = dz === 7 || dz === 14;
            if (isOuterWall || isColDiv || isRowDiv) {
                setCell(g, x, topY, z, 'timber', PALETTE.oakLight, 7);
                setCell(g, x, topY + 1, z, 'timber', isOuterWall ? PALETTE.oakWarm : PALETTE.oakLight, 7);
            } else {
                const colIdx = x < 70 ? 0 : x < 75 ? 1 : x < 80 ? 2 : 3;
                const rowIdx = dz < 7 ? 0 : dz < 14 ? 1 : 2;
                const filled = (colIdx + rowIdx) % 5 !== 4;
                setCell(g, x, topY, z, 'metal', filled ? PALETTE.leadMid : PALETTE.leadDark, 9);
                if (filled && hash3(x, topY, z) > 0.35) {
                    setCell(g, x, topY + 1, z, 'metal', PALETTE.leadBright, 8);
                }
            }
        }
    }
    fillBox(g, 69, 46, 35, 81, 47, 36, 'metal', PALETTE.brassGold, 5);

    // 3c. Cast-Iron Ink Basin, Vermilion Pot & Pair of Leather Ink Balls (X = 87..97, Z = 14..37, Y = 43..52)
    fillBox(g, 88, 43, 14, 97, 47, 23, 'metal', PALETTE.ironDark, 6);
    fillBox(g, 89, 46, 15, 96, 47, 22, 'metal', PALETTE.inkBlack, 3);
    fillBox(g, 90, 47, 16, 94, 47, 19, 'metal', PALETTE.inkSheen, 3);
    fillBox(g, 87, 48, 17, 94, 48, 18, 'metal', PALETTE.brassGold, 5);

    fillCylinderY(g, 92, 43, 46, 27, 2.8, 'metal', PALETTE.bronzeDark, 6);
    fillCylinderY(g, 92, 46, 47, 27, 2.0, 'plaster', PALETTE.vermilionBright, 5, 'glaze');

    fillOakBeam(g, 88, 43, 31, 97, 44, 37, PALETTE.oakDark, 'x');
    for (const bx of [90, 95]) {
        fillCylinderY(g, bx, 45, 47, 34, 2.2, 'timber', PALETTE.leatherMid, 7);
        fillCylinderY(g, bx, 44, 45, 34, 1.9, 'metal', PALETTE.inkBlack, 3);
        fillBox(g, bx, 48, 34, bx, 51, 34, 'timber', PALETTE.oakLight, 6);
        setCell(g, bx, 52, 34, 'timber', PALETTE.walnutGrip, 5);
    }

    // 3d. Stacked Printed & Blank Paper Reams (印刷纸叠, X = 65..95, Z = 39..51, Y = 43..51)
    for (let sy = 43; sy <= 50; sy++) {
        const shift = sy % 3 === 0 ? 1 : 0;
        const col = sy % 2 === 0 ? PALETTE.parchmentCream : PALETTE.parchmentWarm;
        fillBox(g, 65 + shift, sy, 39, 78 + shift, sy, 51, 'plaster', col, 4, 'fabric');
    }
    for (let pz = 41; pz <= 49; pz += 2) {
        for (let px = 67; px <= 76; px++) {
            setCell(g, px, 51, pz, 'plaster', (px <= 69 && pz === 41) ? PALETTE.vermilionBright : PALETTE.inkBlack, 4, 'fabric');
        }
    }
    for (let sy = 43; sy <= 48; sy++) {
        const col = sy % 2 === 0 ? PALETTE.parchmentWarm : PALETTE.parchmentEdge;
        fillBox(g, 82, sy, 40, 95, sy, 51, 'plaster', col, 4, 'fabric');
    }
    fillBox(g, 87, 49, 44, 90, 50, 47, 'metal', PALETTE.brassGold, 5);
    fillBox(g, 88, 51, 45, 89, 51, 46, 'metal', PALETTE.bronzeBright, 4);

    // -------------------------------------------------------------------------
    // 4. BRASS WARM-GLOW WORKSHOP PENDANT LAMP & LEFT PROOFING SCONCE (360° NIGHT GLOW)
    // -------------------------------------------------------------------------

    // 4a. Side-mounted brass crane bracket rising from right cheek pillar (x = 54..70, z = 31..32, y = 76..104)
    fillBox(g, CHEEK_R1, 76, PCZ - 2, CHEEK_R1 + 2, 82, PCZ + 1, 'metal', PALETTE.ironDark, 6);
    fillBox(g, CHEEK_R1 + 1, 78, PCZ - 1, CHEEK_R1 + 2, 102, PCZ, 'metal', PALETTE.bronzeMid, 6);
    for (let sx = CHEEK_R1 + 1; sx <= 70; sx++) {
        const t = (sx - (CHEEK_R1 + 1)) / (70 - (CHEEK_R1 + 1));
        const ay = Math.round(101 + Math.sin(t * Math.PI) * 2.5);
        fillBox(g, sx, ay, PCZ - 1, sx, ay + 1, PCZ, 'metal', PALETTE.brassGold, 5);
    }
    for (let step = 0; step <= 8; step++) {
        setCell(g, CHEEK_R1 + 2 + step, 92 + step, PCZ - 1, 'metal', PALETTE.bronzeBright, 5);
        setCell(g, CHEEK_R1 + 2 + step, 92 + step, PCZ, 'metal', PALETTE.bronzeBright, 5);
    }
    fillBox(g, 69, 93, PCZ - 1, 70, 101, PCZ, 'metal', PALETTE.bronzeDark, 6);

    // Flared conical brass pendant shade (center x = 70, z = 32, y = 85..93)
    fillCylinderY(g, 70, 91, 93, PCZ, 2.2, 'metal', PALETTE.brassGold, 6);
    fillCylinderY(g, 70, 89, 90, PCZ, 4.0, 'metal', PALETTE.brassShade, 7);
    fillCylinderY(g, 70, 87, 88, PCZ, 5.8, 'metal', PALETTE.brassGold, 7);
    fillCylinderY(g, 70, 85, 86, PCZ, 7.0, 'metal', PALETTE.bronzeMid, 7);

    // 4x5x4 solid emissive_glow warm amber core (x = 68..71, y = 80..84, z = 30..33)
    fillEmissiveBox(g, 68, 80, 30, 71, 84, 33, PALETTE.amberGlowCore, PALETTE.amberGlowWarm);
    for (const [bx, bz] of [[67, 29], [72, 29], [67, 34], [72, 34]]) {
        fillBox(g, bx, 79, bz, bx, 85, bz, 'metal', PALETTE.bronzeDark, 5);
    }
    fillBox(g, 67, 79, 29, 72, 79, 34, 'metal', PALETTE.brassGold, 5);
    fillBox(g, 69, 77, 31, 70, 78, 32, 'metal', PALETTE.bronzeBright, 4);

    // 4b. Compact brass proofing sconce on left cheek pillar (bright -X night view)
    fillBox(g, CHEEK_L0 - 4, 69, PCZ - 1, CHEEK_L0, 70, PCZ, 'metal', PALETTE.bronzeMid, 6);
    fillBox(g, CHEEK_L0 - 5, 68, PCZ - 2, CHEEK_L0 - 2, 71, PCZ + 1, 'metal', PALETTE.brassGold, 6);
    fillEmissiveBox(g, CHEEK_L0 - 5, 65, PCZ - 2, CHEEK_L0 - 3, 67, PCZ, PALETTE.amberGlowCore, PALETTE.amberGlowWarm);
    fillBox(g, CHEEK_L0 - 5, 64, PCZ - 2, CHEEK_L0 - 3, 64, PCZ, 'metal', PALETTE.bronzeDark, 5);
    fillBox(g, CHEEK_L0 - 3, 64, PCZ - 1, CHEEK_L0, 65, PCZ, 'metal', PALETTE.bronzeMid, 5);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const screwBarGrid = buildScrewAndPullBarGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(screwBarGrid, SCREW_BAR_NODE);

    const lampCx = wx(69.5);
    const lampCy = wy(82.0);
    const lampCz = wz(31.5);
    const paneW = Number((5 * VS).toFixed(4));
    const paneH = Number((5 * VS).toFixed(4));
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

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.32,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachScrewChild(handle, SCREW_BAR_NODE, screwBarGrid, [wx(32), wy(53), wz(32)], 14, 14, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
