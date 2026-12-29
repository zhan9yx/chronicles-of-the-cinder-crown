/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_carpenter_planing_bench.js
 * Phase 5 (Wave P5B14) Homestead Furnishing Upgrade:
 * `c6_home_carpenter_planing_bench` (木工刨料台 / Beechwood Joiner Vise and Planing Workbench).
 * Pack: `pack_c6_isekai_slow_life_homestead`.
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
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_carpenter_planing_bench';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c6_home_carpenter_planing_bench',
    name: '木工刨料台',
    nameEn: 'Beechwood Joiner Vise and Planing Workbench',
    lore: '厚重山毛榉榫卯木工刨料长台，前端装配木螺旋夹紧虎钳与手摇杠，台面嵌黄铜顶木挡销与后置工具槽，停着红木长手刨、卷曲金黄刨花、木锤、手锯与角尺，台下堆叠松木板材，台角悬工坊暖光提灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    actionId: 'plane_lumber_at_bench',
    tags: Object.freeze(['homestead', 'workshop', 'carpentry', 'planing_bench', 'kingdom_morningstar']),
});

const VS = 0.02;
const GRID_W = 108;
const GRID_H = 88;
const GRID_D = 56;

// Exact occupied footprint envelope: X = 4..103 (2.00m), Z = 6..49 (0.88m)
const ENV_X0 = 4;
const ENV_X1 = 103;
const ENV_Z0 = 6;
const ENV_Z1 = 49;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 54.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 28.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const VISE_HANDLE_NODE = 'bench_vise_screw_handle';

const PALETTE = Object.freeze({
    beechDeep: 0x6b4728,
    beechDark: 0x875c36,
    beechMid: 0xa37345,
    beechWarm: 0xbd8b57,
    beechLight: 0xd4a46e,
    rosewoodDark: 0x4d221c,
    rosewoodMid: 0x6e3128,
    walnutDark: 0x3d2416,
    pineMid: 0xd4aa68,
    pineLight: 0xe6c485,
    shavingGold: 0xf2d9a0,
    shavingPale: 0xfae8ba,
    ironDark: 0x22262e,
    ironMid: 0x3a404a,
    steelBlade: 0x7a8594,
    steelEdge: 0xa3aebd,
    brassDark: 0x8c6324,
    brassMid: 0xc7963c,
    brassBright: 0xe3b852,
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
    shortName: 'carpenter_planing_bench',
    name: '木工刨料台',
    nameEn: 'Beechwood Joiner Vise and Planing Workbench',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.0, y: 0, z: -0.44 }),
        max: Object.freeze({ x: 1.0, y: 1.72, z: 0.44 }),
    }),
    signals: Object.freeze(['station', 'craft', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'workbench_anvil',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'plane_lumber_at_bench',
    wallAffinity: true,
    footprintW: 3,
    footprintD: 1,
    lightRadiusM: 4.0,
    surfaceTopY: wy(45),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(54), z: wz(29), hx: 0.86, hz: 0.28 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c6_home_planing_bench_joiner',
            '前侧推刨加工主工位',
            [wx(54), 0, wz(62)],
            [wx(54), wy(45), wz(34)],
            [wx(54), 0, wz(66)],
        ),
        makeSocket(
            'sock_c6_home_planing_bench_vise',
            '前端木螺旋夹紧虎钳手摇杠',
            [wx(27), 0, wz(62)],
            [wx(27), wy(38), wz(49)],
            [wx(27), 0, wz(66)],
            VISE_HANDLE_NODE,
        ),
        makeSocket(
            'sock_c6_home_planing_bench_lantern',
            '台角工坊暖光提灯',
            [wx(98), 0, wz(60)],
            [wx(98), wy(72), wz(16)],
            [wx(98), 0, wz(64)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: VISE_HANDLE_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 0.9,
        pivot: Object.freeze([wx(27), wy(31), wz(49)]),
        label: '前端木螺旋虎钳手摇杠',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'carpentry_planing_station',
            kind: 'station',
            domain: 'carpentry',
            socket: 'sock_c6_home_planing_bench_joiner',
            at: Object.freeze([wx(50), wy(46), wz(29)]),
        }),
        Object.freeze({
            id: 'benchtop_work_surface',
            kind: 'surface',
            socket: 'sock_c6_home_planing_bench_joiner',
            at: Object.freeze([wx(62), wy(45), wz(28)]),
            clearanceM: Object.freeze([1.4, 0.36, 0.56]),
            accepts: Object.freeze(['carpentry_tool', 'frame_saw', 'ashwood_board', 'board', 'crafting_tool']),
        }),
        Object.freeze({
            id: 'front_vise_handle_control',
            kind: 'control',
            node: VISE_HANDLE_NODE,
            socket: 'sock_c6_home_planing_bench_vise',
            at: Object.freeze([wx(27), wy(38), wz(49)]),
        }),
        Object.freeze({
            id: 'corner_workshop_lantern',
            kind: 'light',
            socket: 'sock_c6_home_planing_bench_lantern',
            at: Object.freeze([wx(98.5), wy(72), wz(14.5)]),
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

const DEFAULT_MAT_BY_SURFACE = Object.freeze({
    timber: 'timber',
    endgrain: 'endgrain',
    metal: 'forged_metal',
    ashlar: 'ashlar',
    stone: 'stone',
    tile: 'tile',
    plaster: 'plaster',
    silk: 'fabric',
    fur: 'thatch',
    thatch: 'thatch',
    foliage: 'foliage',
    glaze: 'glaze',
    glass: 'glass',
});

function setCell(g, x, y, z, surface, baseHex, matKey = undefined) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    const resolvedMat = matKey || DEFAULT_MAT_BY_SURFACE[surface] || 'timber';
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

// =============================================================================
// KINETIC CHILD: FRONT WOODEN VISE SCREW LEVER HANDLE (AXIS: [0, 0, 1])
// =============================================================================

function buildViseHandleGrid() {
    // 15x15x6 wooden vise screw hub + transverse turned lever bar
    // localMinY === 0 (zero double-offset!)
    const pw = 15;
    const ph = 15;
    const pd = 6;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Central wooden screw boss & iron collar (x = 5..9, y = 5..9, z = 0..4)
    fillBox(pg, 5, 5, 0, 9, 9, 3, 'timber', PALETTE.beechDeep, 'timber');
    fillBox(pg, 6, 6, 3, 8, 8, 5, 'metal', PALETTE.ironDark, 'iron');
    setCell(pg, 7, 7, 5, 'metal', PALETTE.brassBright, 'brass');

    // Long turned beechwood vise lever bar passing through hub (x = 1..13, y = 7, z = 3..4)
    fillBox(pg, 2, 7, 3, 12, 7, 4, 'timber', PALETTE.beechLight, 'timber');
    // Bulbous rosewood end-knobs with brass ferrules at both ends
    fillBox(pg, 0, 6, 3, 2, 8, 4, 'timber', PALETTE.rosewoodMid, 'endgrain');
    fillBox(pg, 12, 6, 3, 14, 8, 4, 'timber', PALETTE.rosewoodMid, 'endgrain');
    fillBox(pg, 2, 6, 3, 2, 8, 4, 'metal', PALETTE.brassMid, 'brass');
    fillBox(pg, 12, 6, 3, 12, 8, 4, 'metal', PALETTE.brassMid, 'brass');

    // Vertical cross-spoke bar with brass end-caps down to y = 0 so localMinY === 0 cleanly
    fillBox(pg, 7, 1, 3, 7, 13, 4, 'timber', PALETTE.beechWarm, 'timber');
    fillBox(pg, 6, 0, 3, 8, 1, 4, 'timber', PALETTE.rosewoodDark, 'endgrain');
    fillBox(pg, 6, 13, 3, 8, 14, 4, 'timber', PALETTE.rosewoodDark, 'endgrain');

    return pg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.62,
        metalness: 0.28,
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

    // -------------------------------------------------------------------------
    // 1. HEAVY MORTISE-AND-TENON BEECHWOOD WORKBENCH LEGS & LUMBER RACK
    // -------------------------------------------------------------------------
    const legs = [
        [10, 15, 8, 13],
        [92, 97, 8, 13],
        [10, 15, 36, 41],
        [92, 97, 36, 41],
    ];
    for (const [lx0, lx1, lz0, lz1] of legs) {
        fillBox(g, lx0, 0, lz0, lx1, 39, lz1, 'timber', PALETTE.beechDark);
        // Forged iron floor anchor shoes (y = 0..2)
        fillBox(g, lx0, 0, lz0, lx1, 2, lz1, 'metal', PALETTE.ironDark);
        // Contrasting walnut mortise wedges at stretcher joints
        fillBox(g, lx0, 12, lz0 + 2, lx1, 13, lz1 - 2, 'timber', PALETTE.walnutDark);
    }

    // Lower heavy cross-stretchers & end trestle feet (y = 10..14)
    fillBox(g, 10, 10, 14, 15, 14, 35, 'timber', PALETTE.beechDeep);
    fillBox(g, 92, 10, 14, 97, 14, 35, 'timber', PALETTE.beechDeep);
    fillBox(g, 16, 10, 10, 91, 14, 13, 'timber', PALETTE.beechMid);
    fillBox(g, 16, 10, 36, 91, 14, 39, 'timber', PALETTE.beechMid);

    // Lower under-bench lumber storage shelf planks (x = 16..91, z = 14..35, y = 12..14)
    fillBox(g, 16, 12, 14, 91, 14, 35, 'timber', PALETTE.beechDark);

    // Stacked seasoned pine lumber planks & square timber beams on lower rack (y = 15..25)
    fillBox(g, 18, 15, 15, 86, 17, 23, 'timber', PALETTE.pineMid);
    fillBox(g, 20, 18, 16, 89, 20, 23, 'timber', PALETTE.pineLight);
    fillBox(g, 22, 21, 17, 82, 23, 22, 'timber', PALETTE.pineMid);
    // Square pine rafters stacked alongside
    fillBox(g, 19, 15, 25, 72, 18, 29, 'timber', PALETTE.pineLight);
    fillBox(g, 21, 19, 26, 68, 22, 30, 'timber', PALETTE.beechLight);
    // Joiner's oak tool caddy box sitting at right end of lower shelf (x = 75..90, z = 25..35, y = 15..23)
    fillBox(g, 75, 15, 25, 90, 22, 35, 'timber', PALETTE.walnutDark);
    fillBox(g, 77, 17, 27, 88, 22, 33, 'timber', PALETTE.beechDeep);
    fillBox(g, 75, 22, 29, 90, 24, 31, 'metal', PALETTE.ironMid);

    // Upper apron skirts under benchtop (y = 35..39)
    fillBox(g, 10, 35, 8, 97, 39, 10, 'timber', PALETTE.beechDeep);
    fillBox(g, 10, 35, 39, 97, 39, 41, 'timber', PALETTE.beechDeep);

    // -------------------------------------------------------------------------
    // 2. SOLID LAMINATED BEECHWOOD BENCHTOP, TOOL WELL, BENCH DOGS & FRONT VISE
    // -------------------------------------------------------------------------

    // 2a. Thick 5-voxel butcher-block beechwood benchtop (X = 6..101, Z = 6..44, Y = 40..44)
    for (let z = ENV_Z0; z <= 44; z++) {
        const col = z % 4 === 0
            ? PALETTE.beechMid
            : z % 4 === 2
                ? PALETTE.beechWarm
                : PALETTE.beechLight;
        fillBox(g, 6, 40, z, 101, 44, z, 'timber', col);
    }
    // Dark rosewood end-cap breadboard trim on left & right ends of benchtop
    fillBox(g, 6, 40, ENV_Z0, 8, 44, 44, 'timber', PALETTE.beechDeep);
    fillBox(g, 99, 40, ENV_Z0, 101, 44, 44, 'timber', PALETTE.beechDeep);

    // 2b. Recessed rear tool well / trough (X = 11..90, Z = 9..14, Y = 42..44 cleared via g.clear!)
    for (let z = 9; z <= 14; z++) {
        for (let y = 42; y <= 44; y++) {
            for (let x = 11; x <= 90; x++) {
                g.clear(x, y, z);
            }
        }
    }

    // 2c. Row of square brass-capped hardwood bench dogs along front apron (z = 38..39)
    for (const dx of [22, 38, 54, 70, 86]) {
        fillBox(g, dx, 45, 38, dx + 1, 46, 39, 'timber', PALETTE.walnutDark);
        fillBox(g, dx, 47, 38, dx + 1, 47, 39, 'metal', PALETTE.brassBright);
    }

    // 2d. Front Wooden Screw Clamping Vise Jaw (X = 17..37, Z = 44..49, Y = 34..44, hitting ENV_Z1=49!)
    // Steel guide rails connecting vise jaw to bench apron
    fillBox(g, 20, 36, 42, 21, 37, 47, 'metal', PALETTE.ironMid);
    fillBox(g, 33, 36, 42, 34, 37, 47, 'metal', PALETTE.ironMid);
    // Heavy beechwood movable vise jaw with chamfered iron-bound face
    fillBox(g, 17, 34, 45, 37, 44, 48, 'timber', PALETTE.beechDark);
    fillBox(g, 17, 43, 45, 37, 44, 48, 'metal', PALETTE.ironDark);
    // Wooden screw housing neck protruding cleanly to z = 49 where kinetic handle mounts
    fillBox(g, 25, 36, 44, 29, 40, ENV_Z1, 'timber', PALETTE.beechDeep);
    // Clamped vertical pine workpiece board held in vise jaw (x = 29..36, z = 44..45, y = 32..50)
    fillBox(g, 30, 34, 44, 36, 49, 45, 'timber', PALETTE.pineLight);

    // -------------------------------------------------------------------------
    // 3. BENCHTOP WORKPIECE, HAND PLANE, CURLED SHAVINGS, MALLET, SAW & CHISELS
    // -------------------------------------------------------------------------

    // 3a. Fresh pine timber beam being planed on benchtop (X = 24..72, Z = 23..33, Y = 45..48)
    fillBox(g, 24, 45, 23, 72, 48, 33, 'timber', PALETTE.pineMid);
    fillBox(g, 24, 48, 24, 72, 48, 32, 'timber', PALETTE.pineLight);

    // 3b. Rosewood & Brass Smoothing Hand Plane resting on pine beam (X = 40..58, Z = 25..31, Y = 49..55)
    fillBox(g, 40, 49, 25, 58, 51, 31, 'timber', PALETTE.rosewoodDark);
    fillBox(g, 41, 51, 26, 57, 52, 30, 'timber', PALETTE.rosewoodMid);
    // Steel plane iron & brass cap-iron emerging at 45 degrees
    fillBox(g, 48, 51, 26, 50, 54, 30, 'metal', PALETTE.steelBlade);
    fillBox(g, 47, 52, 26, 48, 55, 30, 'metal', PALETTE.brassBright);
    // Front turned knob & curved rear tote handle
    fillCylinderY(g, 43, 52, 55, 28, 1.5, 'timber', PALETTE.rosewoodMid);
    fillBox(g, 54, 52, 27, 56, 55, 29, 'timber', PALETTE.rosewoodDark);
    fillBox(g, 55, 55, 27, 57, 56, 29, 'timber', PALETTE.rosewoodMid);

    // 3c. Curled Pale-Golden Solid-Voxel Wood Shavings (pure solid micro-voxels, zero detached!)
    const curlSeeds = [
        [45, 49, 25],
        [43, 49, 31],
        [36, 49, 27],
        [32, 45, 35],
        [52, 45, 35],
        [61, 49, 28],
    ];
    for (const [cx, cy, cz] of curlSeeds) {
        fillBox(g, cx, cy, cz, cx + 2, cy, cz + 1, 'timber', PALETTE.shavingGold);
        setCell(g, cx + 2, cy + 1, cz + 1, 'timber', PALETTE.shavingPale);
        setCell(g, cx + 1, cy + 2, cz + 1, 'timber', PALETTE.shavingGold);
        setCell(g, cx, cy + 2, cz, 'timber', PALETTE.shavingPale);
        setCell(g, cx, cy + 1, cz, 'timber', PALETTE.shavingGold);
    }

    // 3d. Joiner's Wooden Mallet resting on right benchtop (X = 76..89, Z = 25..36, Y = 45..50)
    fillBox(g, 77, 45, 25, 83, 49, 31, 'timber', PALETTE.rosewoodMid);
    fillBox(g, 78, 46, 24, 82, 48, 32, 'timber', PALETTE.rosewoodDark);
    fillBox(g, 83, 46, 27, 92, 47, 29, 'timber', PALETTE.beechLight);

    // 3e. Brass & Rosewood Try-Square (X = 68..80, Z = 16..22, Y = 45..46)
    fillBox(g, 68, 45, 16, 70, 46, 22, 'timber', PALETTE.rosewoodDark);
    fillBox(g, 70, 45, 16, 70, 46, 22, 'metal', PALETTE.brassBright);
    fillBox(g, 70, 45, 16, 81, 45, 18, 'metal', PALETTE.steelEdge);

    // 3f. Back-Saw / Tenon Saw resting in rear tool well (X = 20..44, Z = 10..14, Y = 42..47)
    fillBox(g, 20, 42, 11, 38, 45, 12, 'metal', PALETTE.steelBlade);
    fillBox(g, 20, 45, 11, 38, 46, 12, 'metal', PALETTE.brassMid);
    fillBox(g, 38, 42, 10, 44, 47, 13, 'timber', PALETTE.walnutDark);

    // 3g. Back Chisel Rack Rail with 5 Upright Steel Chisels (X = 48..78, Z = 6..8, Y = 45..56)
    fillBox(g, 48, 45, ENV_Z0, 78, 48, 8, 'timber', PALETTE.beechDark);
    for (let ci = 0; ci < 5; ci++) {
        const cx = 51 + ci * 6;
        fillBox(g, cx, 45, 7, cx + 1, 50, 7, 'metal', PALETTE.steelEdge);
        fillBox(g, cx, 50, 7, cx + 1, 51, 7, 'metal', PALETTE.brassBright);
        fillBox(g, cx, 52, 7, cx + 1, 56, 7, 'timber', PALETTE.rosewoodMid);
    }

    // -------------------------------------------------------------------------
    // 4. CORNER WORKSHOP WARM-GLOW LANTERN STAND & LEFT WORK-LAMP (360° GLOW)
    // -------------------------------------------------------------------------

    // 4a. Back-Right Corner Brass Workshop Lantern Post (X = 95..103, Z = 8..18, Y = 45..84, hitting ENV_X1=103!)
    fillBox(g, 96, 45, 8, 99, 47, 11, 'metal', PALETTE.ironDark);
    fillBox(g, 97, 48, 9, 98, 82, 10, 'metal', PALETTE.ironMid);
    // Curved iron & brass gooseneck arm reaching forward to (x = 99, z = 15)
    for (let step = 0; step <= 6; step++) {
        const az = 10 + step;
        const ay = Math.round(81 + Math.sin((step / 6) * Math.PI) * 3);
        fillBox(g, 98, ay, az, 99, ay + 1, az, 'metal', PALETTE.brassMid);
    }
    fillBox(g, 98, 77, 14, 99, 81, 15, 'metal', PALETTE.brassDark);
    // Flared brass lantern hood (y = 75..77)
    fillCylinderY(g, 98.5, 75, 77, 14.5, 4.2, 'metal', PALETTE.brassBright);
    // 4x5x4 solid emissive_glow warm amber lantern core (x = 97..100, y = 70..74, z = 13..16)
    fillEmissiveBox(g, 97, 70, 13, 100, 74, 16, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    // Four brass corner cage bars & lower oil reservoir base (y = 67..75)
    for (const [bx, bz] of [[96, 12], [101, 12], [96, 17], [101, 17]]) {
        fillBox(g, bx, 69, bz, bx, 75, bz, 'metal', PALETTE.brassDark);
    }
    fillCylinderY(g, 98.5, 68, 69, 14.5, 3.8, 'metal', PALETTE.brassMid);
    fillBox(g, 98, 67, 14, 99, 67, 15, 'metal', PALETTE.ironDark);
    // Outer brass bumper ring hitting ENV_X1 = 103 cleanly
    fillBox(g, 101, 75, 14, ENV_X1, 76, 15, 'metal', PALETTE.brassDark);

    // 4b. Left-End Compact Brass Candle-Block Work-Lamp (hitting ENV_X0 = 4, bright -X left night view!)
    fillBox(g, ENV_X0, 44, 10, 9, 46, 15, 'metal', PALETTE.brassDark);
    fillBox(g, ENV_X0 + 1, 47, 11, 8, 47, 14, 'metal', PALETTE.brassMid);
    fillEmissiveBox(g, ENV_X0 + 2, 48, 11, ENV_X0 + 4, 51, 13, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    // Brass corner cage & hooded cap over left work-lamp
    fillBox(g, ENV_X0 + 1, 48, 10, ENV_X0 + 1, 52, 10, 'metal', PALETTE.brassDark);
    fillBox(g, ENV_X0 + 5, 48, 14, ENV_X0 + 5, 52, 14, 'metal', PALETTE.brassDark);
    fillBox(g, ENV_X0 + 1, 52, 10, ENV_X0 + 5, 53, 14, 'metal', PALETTE.brassBright);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const viseHandleGrid = buildViseHandleGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(viseHandleGrid, VISE_HANDLE_NODE);

    const lampCx = wx(98.5);
    const lampCy = wy(72.0);
    const lampCz = wz(14.5);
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

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.25,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Vise screw lever handle centered on front vise screw neck (x=27, y=38 -> bottom y=31, z=49)
    attachKineticChild(handle, VISE_HANDLE_NODE, viseHandleGrid, [wx(27), wy(31), wz(49)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
