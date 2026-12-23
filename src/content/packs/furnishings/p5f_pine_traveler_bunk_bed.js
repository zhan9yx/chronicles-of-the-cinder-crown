/**
 * @file src/content/packs/furnishings/p5f_pine_traveler_bunk_bed.js
 * Phase 5 (Wave P5B08) Furnishing Upgrade:
 * `c1_furn_pine_traveler_bunk_bed` (边塞厚松木双层歇脚床 / Frontier Heavy Pine Two-Tier Traveler Bunk Bed).
 * Pack: `pack_c1_furnishings_interior_fixtures`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

function Vector3(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
Vector3.prototype.set = function (x, y, z) { this.x = x; this.y = y; this.z = z; return this; };
Vector3.prototype.copy = function (v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; };
Vector3.prototype.clone = function () { return new Vector3(this.x, this.y, this.z); };
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
Euler.prototype.set = function (x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; };
Euler.prototype.copy = function (e) { this.x = e.x; this.y = e.y; this.z = e.z; this.order = e.order ?? 'XYZ'; return this; };
Euler.prototype.clone = function () { return new Euler(this.x, this.y, this.z, this.order); };
function Quaternion(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
Quaternion.prototype.set = function (x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; };
Quaternion.prototype.copy = function (q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; };
Quaternion.prototype.clone = function () { return new Quaternion(this.x, this.y, this.z, this.w); };
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_pine_traveler_bunk_bed';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c1_furn_pine_traveler_bunk_bed',
    name: '边塞厚松木双层歇脚床',
    nameEn: 'Frontier Heavy Pine Two-Tier Traveler Bunk Bed',
    lore: '铁荆北境驿站与商队宿舍常见的耐寒厚松木双层床，四角包覆熟铁护靴与铆钉角码，前侧设集成登梯与上铺护栏，上下铺叠饱满草垫与格纹羊毛折叠被，床底藏铁拉手旅人储物滑屉，床柱悬暖光旅人床头提灯。',
    category: 'furnishing',
    functionalSlotType: 'bed_rest',
    actionId: 'sleep_in_lower_bunk',
    tags: Object.freeze(['furnishing', 'bed_rest', 'bunk_bed', 'pine', 'inn', 'marches_ironthorn']),
});

const VS = 0.02;
const GRID_W = 112;
const GRID_H = 108;
const GRID_D = 64;

// Exact occupied footprint envelope: X = 4..107 (2.08m), Z = 6..57 (1.04m)
const ENV_X0 = 4;
const ENV_X1 = 107;
const ENV_Z0 = 6;
const ENV_Z1 = 57;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 32.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DRAWER_NODE = 'bunk_underbed_storage_drawer';

const PALETTE = Object.freeze({
    pineDeep: 0x4f351e,
    pineDark: 0x69482a,
    pineMid: 0x875f39,
    pineWarm: 0xa37649,
    pineLight: 0xbd905e,
    ironBlack: 0x1d2127,
    ironDark: 0x2e343e,
    ironMid: 0x47505e,
    brassGold: 0xd4a442,
    brassDark: 0x8f6b24,
    strawDark: 0x9c824c,
    strawMid: 0xbaa064,
    strawLight: 0xd4be82,
    linenCream: 0xe8e0cc,
    linenShadow: 0xcfc4ab,
    crimsonDark: 0x6e2323,
    crimsonMid: 0x94322e,
    slateNavy: 0x2c3b4d,
    mossDark: 0x2f4a32,
    mossMid: 0x446945,
    ochreStripe: 0xc99640,
    leatherDark: 0x422618,
    leatherMid: 0x663b24,
    leatherLight: 0x855033,
    tunicBlue: 0x3b4f6b,
    amberGlowCore: 0xffe08a,
    amberGlowWarm: 0xffba4d,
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
    shortName: 'pine_traveler_bunk_bed',
    name: '边塞厚松木双层歇脚床',
    nameEn: 'Frontier Heavy Pine Two-Tier Traveler Bunk Bed',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.04, y: 0, z: -0.52 }),
        max: Object.freeze({ x: 1.04, y: 2.08, z: 0.52 }),
    }),
    signals: Object.freeze(['rest', 'storage', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'bed_rest',
    functionalSlotType: 'bed_rest',
    interactionType: 'sleep_in_lower_bunk',
    wallAffinity: true,
    footprintW: 1,
    footprintD: 3,
    lightRadiusM: 3.5,
    surfaceTopY: wy(30),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(56), z: wz(30), hx: 0.84, hz: 0.36 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c1_furn_pine_traveler_bunk_bed_lower_berth',
            '下铺歇脚床位',
            [wx(44), 0, wz(68)],
            [wx(44), wy(29), wz(32)],
            [wx(44), 0, wz(72)],
        ),
        makeSocket(
            'sock_c1_furn_pine_traveler_bunk_bed_upper_ladder',
            '上铺登梯入口',
            [wx(86), 0, wz(68)],
            [wx(86), wy(14), wz(55)],
            [wx(86), 0, wz(72)],
        ),
        makeSocket(
            'sock_c1_furn_pine_traveler_bunk_bed_drawer',
            '床底旅人储物滑屉',
            [wx(42), 0, wz(66)],
            [wx(42), wy(10), wz(52)],
            [wx(42), 0, wz(70)],
            DRAWER_NODE,
        ),
        makeSocket(
            'sock_c1_furn_pine_traveler_bunk_bed_lantern',
            '床柱旅人暖光提灯',
            [wx(6), 0, wz(66)],
            [wx(6), wy(50), wz(54)],
            [wx(6), 0, wz(70)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DRAWER_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 0, 1]),
        range: Object.freeze([0, 0.34]),
        speed: 0.55,
        phase: 0,
        pivot: Object.freeze([wx(42), wy(2), wz(34)]),
        label: '床底铁拉手旅人储物滑屉',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'lower_bunk_rest_station',
            kind: 'station',
            domain: 'rest',
            socket: 'sock_c1_furn_pine_traveler_bunk_bed_lower_berth',
            at: Object.freeze([wx(48), wy(30), wz(30)]),
        }),
        Object.freeze({
            id: 'upper_bunk_ladder_station',
            kind: 'station',
            domain: 'rest',
            socket: 'sock_c1_furn_pine_traveler_bunk_bed_upper_ladder',
            at: Object.freeze([wx(86), wy(76), wz(30)]),
        }),
        Object.freeze({
            id: 'underbed_drawer_control',
            kind: 'control',
            node: DRAWER_NODE,
            socket: 'sock_c1_furn_pine_traveler_bunk_bed_drawer',
            at: Object.freeze([wx(42), wy(10), wz(52)]),
        }),
        Object.freeze({
            id: 'bedside_traveler_lantern',
            kind: 'light',
            socket: 'sock_c1_furn_pine_traveler_bunk_bed_lantern',
            at: Object.freeze([wx(6), wy(50), wz(53)]),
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

function setCell(g, x, y, z, surface, baseHex, _jitter = 0, matKey = undefined) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    if (matKey) {
        g.set(x, y, z, col, matKey);
    } else {
        g.set(x, y, z, col);
    }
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

function fillPineBeam(g, x0, y0, z0, x1, y1, z1, baseHex = PALETTE.pineMid, grainAxis = 'y') {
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
                    ? ((x * 3 + z * 5) % 4 === 0 ? -11 : 6)
                    : grainAxis === 'x'
                        ? ((y * 3 + z * 5) % 4 === 0 ? -11 : 6)
                        : ((x * 3 + y * 5) % 4 === 0 ? -11 : 6);
                const r = Math.max(0, Math.min(255, ((baseHex >> 16) & 255) + stripe));
                const gr = Math.max(0, Math.min(255, ((baseHex >> 8) & 255) + Math.round(stripe * 0.78)));
                const b = Math.max(0, Math.min(255, (baseHex & 255) + Math.round(stripe * 0.58)));
                const col = evalPaint('timber', baseHex, x, y, z);
                g.set(x, y, z, col);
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
// SOLID-VOXEL BEDDING SCULPTING HELPERS (ZERO CLOTH CHANNEL)
// =============================================================================

function sculptStrawMattress(g, x0, x1, yBase, z0, z1) {
    // 6-voxel thick tufted woven straw mattress with subtle central crown
    for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
            const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
            const h = edgeDist >= 3 ? 6 : edgeDist >= 1 ? 5 : 4;
            for (let dy = 0; dy < h; dy++) {
                const y = yBase + dy;
                const weave = ((x + z * 2 + dy) % 3 === 0)
                    ? PALETTE.strawDark
                    : ((x * 2 + z) % 4 === 0 ? PALETTE.strawLight : PALETTE.strawMid);
                setCell(g, x, y, z, 'fur', weave, 8);
            }
        }
    }
}

function sculptPlumpPillow(g, x0, x1, yBase, z0, z1) {
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    const rx = (x1 - x0) * 0.5;
    const rz = (z1 - z0) * 0.5;
    for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
            const nx = (x - cx) / rx;
            const nz = (z - cz) / rz;
            const d2 = nx * nx + nz * nz;
            if (d2 > 1.12) continue;
            // Plump bolster profile with gentle center head indentation
            const dome = Math.max(1, Math.round((1 - d2 * 0.62) * 5.2));
            const indent = d2 < 0.16 ? 1 : 0;
            const h = Math.max(1, dome - indent);
            for (let dy = 0; dy < h; dy++) {
                const isSeam = dy === 1 && d2 > 0.85;
                setCell(g, x, yBase + dy, z, 'silk', isSeam ? PALETTE.linenShadow : PALETTE.linenCream, 5);
            }
        }
    }
}

function sculptPlaidBlanket(g, x0, x1, yBase, z0, z1, mainDark, mainMid, accentStripe, foldedRollAtFoot = false) {
    for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
            const isCuff = x <= x0 + 6;
            const thick = isCuff ? 3 : 2;
            for (let dy = 0; dy < thick; dy++) {
                let col;
                if (isCuff) {
                    col = dy === thick - 1 ? PALETTE.linenCream : PALETTE.linenShadow;
                } else {
                    const gx = x % 6 === 0;
                    const gz = z % 6 === 0;
                    const sub = (x % 6 === 3) || (z % 6 === 3);
                    if (gx && gz) col = accentStripe;
                    else if (gx || gz) col = mainDark;
                    else if (sub) col = accentStripe;
                    else col = mainMid;
                }
                setCell(g, x, yBase + dy, z, 'fur', col, 6);
            }
        }
    }
    // Optional thick folded wool roll resting at the foot of the bed
    if (foldedRollAtFoot) {
        for (let z = z0 + 1; z <= z1 - 1; z++) {
            for (let x = x1 - 16; x <= x1 - 1; x++) {
                const edge = Math.min(x - (x1 - 16), x1 - 1 - x);
                const h = edge >= 2 ? 3 : 2;
                for (let dy = 0; dy < h; dy++) {
                    const stripe = (x % 5 === 0) || (z % 5 === 0);
                    setCell(g, x, yBase + 2 + dy, z, 'fur', stripe ? accentStripe : mainDark, 6);
                }
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: UNDER-BED SLIDING TRAVELER STORAGE DRAWER (AXIS: [0, 0, 1])
// =============================================================================

function buildUnderbedDrawerGrid() {
    // Fits neatly in X = 18..66 (49v), Y = 2..17 (16v), Z = 16..52 (37v)
    // localMinY === 0 (zero double-offset!)
    const pw = 49;
    const ph = 16;
    const pd = 37;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS, materialKeys: ['timber', 'stone', 'iron', 'fabric', 'brass', 'snow', 'foliage', 'emissive_rune'] });

    // Bottom pine floorboard (y = 0..1)
    fillPineBeam(pg, 0, 0, 0, pw - 1, 1, pd - 1, PALETTE.pineDeep, 'x');
    // Side & back walls (y = 2..13)
    fillPineBeam(pg, 0, 2, 0, 2, 13, pd - 4, PALETTE.pineDark, 'z');
    fillPineBeam(pg, pw - 3, 2, 0, pw - 1, 13, pd - 4, PALETTE.pineDark, 'z');
    fillPineBeam(pg, 3, 2, 0, pw - 4, 13, 2, PALETTE.pineDark, 'x');

    // Thick beveled pine drawer front fascia (z = pd - 3..pd - 1, y = 0..15)
    fillPineBeam(pg, 0, 0, pd - 3, pw - 1, 15, pd - 2, PALETTE.pineMid, 'x');
    fillPineBeam(pg, 2, 2, pd - 1, pw - 3, 13, pd - 1, PALETTE.pineWarm, 'x');
    // Black-iron corner reinforcement plates on drawer front
    fillBox(pg, 0, 0, pd - 3, 3, 3, pd - 1, 'metal', PALETTE.ironDark, 5);
    fillBox(pg, pw - 4, 0, pd - 3, pw - 1, 3, pd - 1, 'metal', PALETTE.ironDark, 5);
    fillBox(pg, 0, 12, pd - 3, 3, 15, pd - 1, 'metal', PALETTE.ironDark, 5);
    fillBox(pg, pw - 4, 12, pd - 3, pw - 1, 15, pd - 1, 'metal', PALETTE.ironDark, 5);

    // Twin forged-iron & brass pull handles protruding on front fascia (z = pd - 1)
    for (const hx of [13, 35]) {
        fillBox(pg, hx - 3, 7, pd - 1, hx + 3, 9, pd - 1, 'metal', PALETTE.ironBlack, 4);
        fillBox(pg, hx - 2, 8, pd - 1, hx + 2, 8, pd - 1, 'metal', PALETTE.brassGold, 4);
    }

    // Stored traveler gear inside drawer (visible when drawer translates out along +Z):
    // 1. Folded blue wool travel tunic
    fillBox(pg, 5, 2, 6, 22, 10, 28, 'fur', PALETTE.tunicBlue, 7);
    fillBox(pg, 7, 11, 8, 20, 12, 26, 'fur', PALETTE.linenCream, 5);
    // 2. Leather-bound route journal & brass canteen
    fillBox(pg, 26, 2, 8, 37, 6, 24, 'timber', PALETTE.leatherMid, 7);
    fillBox(pg, 27, 7, 10, 36, 8, 22, 'plaster', PALETTE.linenCream, 4);
    fillBox(pg, 39, 2, 10, 44, 10, 17, 'metal', PALETTE.brassGold, 6);
    fillBox(pg, 41, 11, 13, 42, 12, 14, 'metal', PALETTE.brassDark, 4);

    return pg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.72,
        metalness: 0.25,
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
// MAIN GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const POST_L0 = 6;
    const POST_L1 = 11;
    const POST_R0 = 100;
    const POST_R1 = 105;
    const POST_B0 = 6;
    const POST_B1 = 11;
    const POST_F0 = 49;
    const POST_F1 = 54;

    // -------------------------------------------------------------------------
    // 1. FOUR MASSIVE FRONTIER HEAVY-PINE CORNER POSTS & BLACK-IRON HARDWARE
    // -------------------------------------------------------------------------
    const postCoords = [
        [POST_L0, POST_L1, POST_B0, POST_B1],
        [POST_R0, POST_R1, POST_B0, POST_B1],
        [POST_L0, POST_L1, POST_F0, POST_F1],
        [POST_R0, POST_R1, POST_F0, POST_F1],
    ];
    for (const [x0, x1, z0, z1] of postCoords) {
        // Main heavy pine post (y = 0..100)
        fillPineBeam(g, x0, 0, z0, x1, 100, z1, PALETTE.pineDark, 'y');
        // Forged black-iron floor anchor boot (y = 0..4)
        fillBox(g, x0, 0, z0, x1, 4, z1, 'metal', PALETTE.ironDark, 6);
        // Brass anchor rivets on iron boot
        setCell(g, x0, 2, z0 + 2, 'metal', PALETTE.brassGold, 4);
        setCell(g, x1, 2, z1 - 2, 'metal', PALETTE.brassGold, 4);
        // Heavy black-iron corner straps & rivets at lower bunk (y = 18..25) and upper bunk (y = 64..71)
        fillBox(g, x0, 18, z0, x1, 25, z1, 'metal', PALETTE.ironDark, 6);
        fillBox(g, x0, 64, z0, x1, 71, z1, 'metal', PALETTE.ironDark, 6);
        setCell(g, x0 + 2, 21, z1, 'metal', PALETTE.brassGold, 4);
        setCell(g, x0 + 2, 67, z1, 'metal', PALETTE.brassGold, 4);
        setCell(g, x0 + 2, 21, z0, 'metal', PALETTE.brassGold, 4);
        setCell(g, x0 + 2, 67, z0, 'metal', PALETTE.brassGold, 4);
        // Stepped carved pine post finial cap (y = 101..103)
        fillPineBeam(g, x0 + 1, 101, z0 + 1, x1 - 1, 102, z1 - 1, PALETTE.pineWarm, 'y');
        fillBox(g, x0 + 2, 103, z0 + 2, x1 - 2, 103, z1 - 2, 'metal', PALETTE.brassGold, 4);
    }

    // -------------------------------------------------------------------------
    // 2. LOWER & UPPER BUNK FRAME RAILS, SLATS, HEADBOARD & FOOTBOARD
    // -------------------------------------------------------------------------
    for (const railY of [19, 65]) {
        // Front & back long heavy pine rails
        fillPineBeam(g, POST_L1 + 1, railY, POST_B0 + 1, POST_R0 - 1, railY + 5, POST_B1 - 1, PALETTE.pineMid, 'x');
        fillPineBeam(g, POST_L1 + 1, railY, POST_F0 + 1, POST_R0 - 1, railY + 5, POST_F1 - 1, PALETTE.pineMid, 'x');
        // End cross-rails at head and foot
        fillPineBeam(g, POST_L0 + 1, railY, POST_B1 + 1, POST_L1 - 1, railY + 5, POST_F0 - 1, PALETTE.pineDark, 'z');
        fillPineBeam(g, POST_R0 + 1, railY, POST_B1 + 1, POST_R1 - 1, railY + 5, POST_F0 - 1, PALETTE.pineDark, 'z');
        // Heavy pine bed slats supporting mattress
        for (let sx = 14; sx <= 98; sx += 7) {
            fillPineBeam(g, sx, railY + 1, POST_B1, sx + 3, railY + 3, POST_F0, PALETTE.pineWarm, 'z');
        }
        // Forged iron mending plates on mid-span of front & back rails
        fillBox(g, 52, railY + 1, POST_F1 - 1, 59, railY + 4, POST_F1, 'metal', PALETTE.ironMid, 5);
        fillBox(g, 52, railY + 1, POST_B0, 59, railY + 4, POST_B0 + 1, 'metal', PALETTE.ironMid, 5);
    }

    // Slatted pine headboards (left) & footboards (right) for both bunks
    for (const [endX0, endX1] of [[POST_L0 + 1, POST_L1 - 1], [POST_R0 + 1, POST_R1 - 1]]) {
        // Lower bunk headboard/footboard top rail & slats (y = 25..44)
        fillPineBeam(g, endX0, 41, POST_B1 + 1, endX1, 44, POST_F0 - 1, PALETTE.pineMid, 'z');
        for (let sz = 14; sz <= 46; sz += 5) {
            fillPineBeam(g, endX0 + 1, 25, sz, endX1 - 1, 40, sz + 2, PALETTE.pineWarm, 'y');
        }
        // Upper bunk headboard/footboard top rail & slats (y = 71..94)
        fillPineBeam(g, endX0, 91, POST_B1 + 1, endX1, 94, POST_F0 - 1, PALETTE.pineMid, 'z');
        for (let sz = 14; sz <= 46; sz += 5) {
            fillPineBeam(g, endX0 + 1, 71, sz, endX1 - 1, 90, sz + 2, PALETTE.pineWarm, 'y');
        }
    }

    // -------------------------------------------------------------------------
    // 3. UPPER BUNK SAFETY GUARDRAILS & INTEGRATED FRONT CLIMBING LADDER
    // -------------------------------------------------------------------------
    // Full-length back guardrail (z = 7..10, y = 76..89)
    fillPineBeam(g, POST_L1 + 1, 86, POST_B0 + 1, POST_R0 - 1, 89, POST_B1 - 1, PALETTE.pineMid, 'x');
    fillPineBeam(g, POST_L1 + 1, 77, POST_B0 + 1, POST_R0 - 1, 79, POST_B1 - 1, PALETTE.pineDark, 'x');
    for (let bx = 20; bx <= 92; bx += 12) {
        fillPineBeam(g, bx, 71, POST_B0 + 2, bx + 2, 85, POST_B1 - 2, PALETTE.pineWarm, 'y');
    }

    // Front safety guardrail covering left two-thirds (x = 12..75, z = 50..53, y = 76..89)
    fillPineBeam(g, POST_L1 + 1, 86, POST_F0 + 1, 75, 89, POST_F1 - 1, PALETTE.pineMid, 'x');
    fillPineBeam(g, POST_L1 + 1, 77, POST_F0 + 1, 75, 79, POST_F1 - 1, PALETTE.pineDark, 'x');
    fillPineBeam(g, 73, 71, POST_F0 + 1, 75, 89, POST_F1 - 1, PALETTE.pineDark, 'y');
    for (let bx = 22; bx <= 64; bx += 10) {
        fillPineBeam(g, bx, 71, POST_F0 + 2, bx + 2, 85, POST_F1 - 2, PALETTE.pineWarm, 'y');
    }

    // Integrated 5-rung front climbing ladder (x = 78..95, z = 54..57, y = 0..86, hitting ENV_Z1 = 57!)
    for (const lx of [78, 93]) {
        fillPineBeam(g, lx, 0, 54, lx + 2, 86, ENV_Z1, PALETTE.pineDark, 'y');
        fillBox(g, lx, 0, 54, lx + 2, 3, ENV_Z1, 'metal', PALETTE.ironDark, 5);
        // Iron mounting straps fastening ladder stiles to lower & upper front rails
        fillBox(g, lx, 20, 53, lx + 2, 23, ENV_Z1, 'metal', PALETTE.ironMid, 5);
        fillBox(g, lx, 66, 53, lx + 2, 69, ENV_Z1, 'metal', PALETTE.ironMid, 5);
    }
    for (const ry of [13, 27, 41, 55, 69]) {
        fillPineBeam(g, 81, ry, 54, 92, ry + 2, ENV_Z1 - 1, PALETTE.pineLight, 'x');
        setCell(g, 79, ry + 1, ENV_Z1, 'metal', PALETTE.brassGold, 4);
        setCell(g, 94, ry + 1, ENV_Z1, 'metal', PALETTE.brassGold, 4);
    }

    // -------------------------------------------------------------------------
    // 4. UNDER-BED STORAGE BAY, RUNNER RAILS & TRAVELER BOOT CUBBY
    // -------------------------------------------------------------------------
    // Grounded under-bed base stretcher rails & drawer guide tracks (y = 0..18)
    fillPineBeam(g, POST_L1 + 1, 0, POST_B0 + 1, POST_R0 - 1, 3, POST_B1 - 1, PALETTE.pineDeep, 'x');
    fillPineBeam(g, 14, 0, 12, 16, 18, 52, PALETTE.pineDark, 'z');
    fillPineBeam(g, 68, 0, 12, 70, 18, 52, PALETTE.pineDark, 'z');
    // Right-side boot cubby floorboard (x = 71..99, z = 12..50, y = 0..2)
    fillPineBeam(g, 71, 0, 12, 99, 2, 50, PALETTE.pineDeep, 'x');
    // Pair of sculpted frontier leather travel boots resting neatly in right cubby
    for (const bz of [24, 34]) {
        fillBox(g, 77, 3, bz, 88, 6, bz + 5, 'timber', PALETTE.leatherDark, 6);
        fillBox(g, 82, 7, bz + 1, 88, 13, bz + 4, 'timber', PALETTE.leatherMid, 7);
        fillBox(g, 82, 12, bz + 1, 88, 13, bz + 4, 'fur', PALETTE.linenShadow, 5);
    }

    // -------------------------------------------------------------------------
    // 5. SOLID-VOXEL STRAW MATTRESSES, PLAID WOOL BLANKETS, PILLOWS & SATCHEL
    // -------------------------------------------------------------------------
    // Lower bunk bedding (yBase = 23)
    sculptStrawMattress(g, 12, 99, 23, 12, 48);
    sculptPlumpPillow(g, 14, 29, 29, 15, 45);
    sculptPlaidBlanket(g, 33, 98, 29, 12, 49, PALETTE.crimsonDark, PALETTE.crimsonMid, PALETTE.slateNavy, false);

    // Upper bunk bedding (yBase = 69)
    sculptStrawMattress(g, 12, 99, 69, 12, 48);
    sculptPlumpPillow(g, 14, 29, 75, 15, 45);
    sculptPlaidBlanket(g, 35, 98, 75, 12, 49, PALETTE.mossDark, PALETTE.mossMid, PALETTE.ochreStripe, true);

    // Traveler's leather knapsack & rolled cloak hanging on right footboard (x = 105..107, hitting ENV_X1 = 107!)
    fillBox(g, 105, 56, 29, 106, 57, 31, 'metal', PALETTE.ironDark, 4);
    fillBox(g, 105, 42, 23, ENV_X1, 55, 37, 'timber', PALETTE.leatherMid, 7);
    fillBox(g, 106, 48, 24, ENV_X1, 54, 36, 'timber', PALETTE.leatherLight, 6);
    // Brass buckle clasps on satchel flap
    setCell(g, ENV_X1, 48, 27, 'metal', PALETTE.brassGold, 4);
    setCell(g, ENV_X1, 48, 33, 'metal', PALETTE.brassGold, 4);
    // Rolled blanket strapped above knapsack
    fillBox(g, 105, 56, 24, ENV_X1, 59, 36, 'fur', PALETTE.crimsonDark, 7);

    // -------------------------------------------------------------------------
    // 6. WARM-GLOW BEDSIDE TRAVELER LANTERNS (360° NIGHT VISIBILITY)
    // -------------------------------------------------------------------------

    // 6a. Front-Left Corner Post Hanging Brass Traveler Lantern (x = 4..8, z = 51..55, y = 45..58, hitting ENV_X0 = 4!)
    fillBox(g, ENV_X0 + 1, 56, 52, POST_L0, 57, 53, 'metal', PALETTE.ironDark, 5);
    fillBox(g, ENV_X0 + 1, 54, 52, ENV_X0 + 2, 56, 53, 'metal', PALETTE.brassDark, 5);
    // Flared brass lantern cap (y = 52..53)
    fillBox(g, ENV_X0, 52, 51, ENV_X0 + 4, 53, 55, 'metal', PALETTE.brassGold, 6);
    // 3x4x3 solid emissive_glow warm amber core (x = 5..7, y = 48..51, z = 52..54)
    fillEmissiveBox(g, ENV_X0 + 1, 48, 52, ENV_X0 + 3, 51, 54, PALETTE.amberGlowCore, PALETTE.amberGlowWarm);
    // Four slender brass corner bars & bottom oil reservoir base (y = 46..52)
    for (const [bx, bz] of [[ENV_X0, 51], [ENV_X0 + 4, 51], [ENV_X0, 55], [ENV_X0 + 4, 55]]) {
        fillBox(g, bx, 47, bz, bx, 52, bz, 'metal', PALETTE.brassDark, 5);
    }
    fillBox(g, ENV_X0, 46, 51, ENV_X0 + 4, 47, 55, 'metal', PALETTE.brassGold, 5);
    fillBox(g, ENV_X0 + 2, 45, 53, ENV_X0 + 2, 45, 53, 'metal', PALETTE.ironDark, 4);

    // 6b. Upper-Right Rear Corner Reading Lantern (ensures bright -Z back & +X right night views)
    fillBox(g, POST_R1, 91, ENV_Z0 + 1, ENV_X1 - 1, 92, ENV_Z0 + 2, 'metal', PALETTE.ironDark, 5);
    fillBox(g, ENV_X1 - 3, 89, ENV_Z0, ENV_X1, 90, ENV_Z0 + 3, 'metal', PALETTE.brassGold, 6);
    fillEmissiveBox(g, ENV_X1 - 2, 86, ENV_Z0 + 1, ENV_X1, 88, ENV_Z0 + 3, PALETTE.amberGlowCore, PALETTE.amberGlowWarm);
    fillBox(g, ENV_X1 - 3, 85, ENV_Z0, ENV_X1, 85, ENV_Z0 + 3, 'metal', PALETTE.brassDark, 5);
    fillBox(g, POST_R1, 85, ENV_Z0 + 1, ENV_X1 - 2, 86, ENV_Z0 + 2, 'metal', PALETTE.ironDark, 5);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const drawerGrid = buildUnderbedDrawerGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(drawerGrid, DRAWER_NODE);

    const lampCx = wx(6);
    const lampCy = wy(50);
    const lampCz = wz(53);
    const paneW = Number((4 * VS).toFixed(4));
    const paneH = Number((4 * VS).toFixed(4));
    const paneOff = Number((2.1 * VS).toFixed(4));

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
        roughness: 0.78,
        metalness: 0.24,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Under-bed sliding drawer centered in X=18..66 (mid 42), Z=16..52 (mid 34), bottom Y=2
    attachKineticChild(handle, DRAWER_NODE, drawerGrid, [wx(42), wy(2), wz(34)], lodLevel);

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
        __w25bRule('emissive_rune', (r,g,b,h,s,v) => h >= 25 && h <= 55 && s > 0.55 && v > 0.78),
        __w25bRule('fabric', (r,g,b,h,s,v) => (h <= 18 || h >= 330) && s > 0.35),
        __w25bRule('fabric', (r,g,b,h,s,v) => h >= 85 && h <= 165 && s > 0.25),
        __w25bRule('fabric', (r,g,b,h,s,v) => v > 0.80 && s < 0.18),
        __w25bRule('iron', (r,g,b,h,s,v) => v < 0.25 && s < 0.25),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 38 && h <= 58 && s > 0.45 && v > 0.50),
      ]; rules.fallback = 'timber'; return rules;
    })();
