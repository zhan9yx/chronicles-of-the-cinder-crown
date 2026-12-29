/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_wood_milking_stand.js
 * Phase 5 (Wave P5B17) Homestead Furnishing Upgrade:
 * `c6_home_wood_milking_stand` (挤奶木台 / Scrubbed-Oak Livestock Milking Stanchion).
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

export const entryId = 'c6_home_wood_milking_stand';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c6_home_wood_milking_stand',
    name: '挤奶木台',
    nameEn: 'Scrubbed-Oak Livestock Milking Stanchion',
    lore: '带防滑横木斜坡踏板的牧场橡木挤奶高台，前端设可开合立式颈夹木栅与干草燕麦饲料箱，台侧配三脚挤奶圆木凳、满盛纯白鲜奶的铁箍红铜奶桶、密封白铁奶罐与木桩暖光牧场马灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    actionId: 'milk_dairy_livestock',
    tags: Object.freeze(['homestead', 'ranch', 'dairy', 'milking_stand', 'neutral_steppe_nomad_khanate']),
});

const VS = 0.02;
const GRID_W = 112;
const GRID_H = 88;
const GRID_D = 68;

// Exact occupied footprint envelope: X = 4..107 (2.08m), Z = 6..61 (1.12m)
const ENV_X0 = 4;
const ENV_X1 = 107;
const ENV_Z0 = 6;
const ENV_Z1 = 61;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 34.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const YOKE_ARM_NODE = 'milking_stanchion_yoke_arm';

const PALETTE = Object.freeze({
    floorDark: 0x5c4632,
    floorMid: 0x755940,
    floorLight: 0x8c6d50,
    oakDeep: 0x4f3521,
    oakDark: 0x6e4b2e,
    oakMid: 0x8c633d,
    oakWarm: 0xa87c50,
    oakLight: 0xc49a6b,
    ironBlack: 0x22262e,
    ironMid: 0x363d47,
    ironLight: 0x4d5663,
    copperDark: 0x8f4529,
    copperMid: 0xb85e38,
    copperBright: 0xd97b4e,
    brassMid: 0xc7963c,
    brassGold: 0xe3b852,
    tinDark: 0x8a95a3,
    tinMid: 0xb0bcc9,
    tinBright: 0xd2dce6,
    milkWhite: 0xf7f5ed,
    milkCream: 0xe8e2d0,
    towelLinen: 0xd9ceb8,
    towelStripeBlue: 0x4a6e8c,
    hayDark: 0xb58e3d,
    hayMid: 0xd4ad53,
    hayLight: 0xebca75,
    oatsWarm: 0xc29954,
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
    shortName: 'wood_milking_stand',
    name: '挤奶木台',
    nameEn: 'Scrubbed-Oak Livestock Milking Stanchion',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.04, y: 0, z: -0.56 }),
        max: Object.freeze({ x: 1.04, y: 1.72, z: 0.56 }),
    }),
    signals: Object.freeze(['station', 'seat', 'light']),
});

export const furnishingMeta = Object.freeze({
  defaultRecipe: 'fresh_farm_milk',
  fluidContainers: Object.freeze([Object.freeze({ id: 'copper_milk_pail', closedShell: true, initialMass: 0, initialVolumeLiters: 0, defaultRecipe: 'fresh_farm_milk' })]),
    role: 'workbench_anvil',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'milk_dairy_livestock',
    wallAffinity: false,
    footprintW: 2,
    footprintD: 1,
    lightRadiusM: 4.0,
    surfaceTopY: wy(21),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(44), z: wz(24), hx: 0.52, hz: 0.28 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c6_home_milking_stand_milker',
            '三脚挤奶圆木凳工位',
            [wx(50), 0, wz(70)],
            [wx(50), wy(20), wz(52)],
            [wx(50), 0, wz(74)],
        ),
        makeSocket(
            'sock_c6_home_milking_stand_yoke',
            '前端立式颈夹木臂开关',
            [wx(22), 0, wz(68)],
            [wx(22), wy(46), wz(29)],
            [wx(22), 0, wz(72)],
            YOKE_ARM_NODE,
        ),
        makeSocket(
            'sock_c6_home_milking_stand_lantern',
            '牧场木桩暖光马灯',
            [wx(22), 0, wz(-2)],
            [wx(22), wy(73), wz(10)],
            [wx(22), 0, wz(-6)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: YOKE_ARM_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        range: Object.freeze([-0.32, 0.32]),
        speed: 0.65,
        phase: 0,
        pivot: Object.freeze([wx(22), wy(21), wz(29)]),
        label: '前端立式颈夹开合木臂',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'milking_stanchion_station',
            kind: 'station',
            domain: 'dairy',
            socket: 'sock_c6_home_milking_stand_milker',
            at: Object.freeze([wx(44), wy(22), wz(32)]),
        }),
        Object.freeze({
            id: 'milker_stool_seat',
            kind: 'seat',
            socket: 'sock_c6_home_milking_stand_milker',
            at: Object.freeze([wx(50), wy(20), wz(52)]),
        }),
        Object.freeze({
            id: 'stanchion_yoke_control',
            kind: 'control',
            node: YOKE_ARM_NODE,
            socket: 'sock_c6_home_milking_stand_yoke',
            at: Object.freeze([wx(22), wy(46), wz(29)]),
        }),
        Object.freeze({
            id: 'barn_post_storm_lantern',
            kind: 'light',
            socket: 'sock_c6_home_milking_stand_lantern',
            at: Object.freeze([wx(21.5), wy(73), wz(9.5)]),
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
// KINETIC CHILD: STANCHION NECK-YOKE LOCKING ARM (AXIS: [0, 0, 1])
// =============================================================================

function buildYokeArmGrid() {
    // 6x39x6 movable oak stanchion yoke arm with lower iron hinge & upper brass latch
    // localMinY === 0 (zero double-offset!)
    const pw = 6;
    const ph = 39;
    const pd = 6;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Lower iron pivot hinge collar (y = 0..4)
    fillBox(pg, 1, 0, 1, 4, 4, 4, 'metal', PALETTE.ironBlack, 'iron');
    setCell(pg, 2, 2, 0, 'metal', PALETTE.brassGold, 'brass');
    setCell(pg, 2, 2, 5, 'metal', PALETTE.brassGold, 'brass');

    // Smoothly beveled vertical oak neck-yoke bar (y = 5..35)
    fillBox(pg, 1, 5, 1, 4, 35, 4, 'timber', PALETTE.oakWarm, 'timber');
    fillBox(pg, 2, 5, 1, 3, 35, 4, 'timber', PALETTE.oakLight, 'timber');

    // Upper forged iron locking latch bar & brass handle knob (y = 35..38)
    fillBox(pg, 1, 35, 1, 4, 37, 4, 'metal', PALETTE.ironMid, 'forged_metal');
    fillBox(pg, 0, 36, 2, 5, 38, 3, 'metal', PALETTE.brassGold, 'brass');

    return pg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.72,
        metalness: 0.24,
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
    // 1. BARN-PLANK FOUNDATION PAD (Y = 0..1, UNITES STAND, RAMP, STOOL & CANS)
    // -------------------------------------------------------------------------
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        const plankCol = (Math.floor(z / 6) % 3 === 0)
            ? PALETTE.floorDark
            : (Math.floor(z / 6) % 3 === 1 ? PALETTE.floorMid : PALETTE.floorLight);
        const isSeam = z % 6 === 0;
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const col = isSeam ? PALETTE.oakDeep : plankCol;
            setCell(g, x, 0, z, 'timber', col);
            setCell(g, x, 1, z, 'timber', col);
        }
    }

    // -------------------------------------------------------------------------
    // 2. RAISED OAK MILKING PLATFORM & CLEATED ENTRY RAMP (X = 16..105, Z = 10..38)
    // -------------------------------------------------------------------------

    // 2a. Six stout chamfered oak platform legs (y = 2..17)
    for (const lx of [17, 42, 65]) {
        for (const lz of [10, 35]) {
            fillBox(g, lx, 2, lz, lx + 3, 17, lz + 3, 'timber', PALETTE.oakDark);
            fillBox(g, lx, 2, lz, lx + 3, 4, lz + 3, 'metal', PALETTE.ironBlack);
        }
    }
    // Lower platform cross-stretchers (y = 6..8)
    fillBox(g, 21, 6, 11, 64, 8, 12, 'timber', PALETTE.oakDeep);
    fillBox(g, 21, 6, 36, 64, 8, 37, 'timber', PALETTE.oakDeep);
    fillBox(g, 18, 6, 14, 19, 8, 34, 'timber', PALETTE.oakDeep);
    fillBox(g, 66, 6, 14, 67, 8, 34, 'timber', PALETTE.oakDeep);

    // 2b. Scrubbed-Oak Milking Deck Planks (X = 16..69, Z = 10..38, Y = 17..20)
    for (let z = 10; z <= 38; z++) {
        const col = z % 5 === 0 ? PALETTE.oakMid : (z % 2 === 0 ? PALETTE.oakWarm : PALETTE.oakLight);
        fillBox(g, 16, 17, z, 69, 20, z, 'timber', col);
    }
    // Rear side-guard rail along back edge of milking deck (z = 10..12, y = 21..46)
    for (const px of [20, 43, 66]) {
        fillBox(g, px, 21, 10, px + 2, 46, 12, 'timber', PALETTE.oakDark);
    }
    fillBox(g, 20, 32, 10, 68, 34, 12, 'timber', PALETTE.oakMid);
    fillBox(g, 20, 44, 10, 68, 46, 12, 'timber', PALETTE.oakWarm);

    // 2c. Cleated Anti-Slip Entry Ramp on Right (X = 70..105, Z = 12..36, sloping y = 19 down to y = 2)
    for (let dx = 0; dx <= 35; dx++) {
        const x = 70 + dx;
        const topY = Math.max(2, Math.round(19 - (dx / 35) * 17));
        // Solid timber stringers along front & back of ramp
        fillBox(g, x, 2, 12, x, topY, 14, 'timber', PALETTE.oakDark);
        fillBox(g, x, 2, 34, x, topY, 36, 'timber', PALETTE.oakDark);
        // Sloped ramp deck boards
        fillBox(g, x, Math.max(2, topY - 2), 15, x, topY, 33, 'timber', PALETTE.oakWarm);
        // Raised horizontal anti-slip cleats every 5 voxels
        if (dx % 5 === 2 && dx < 33) {
            fillBox(g, x, topY + 1, 14, x + 1, topY + 1, 34, 'timber', PALETTE.oakDeep);
        }
    }

    // -------------------------------------------------------------------------
    // 3. FRONT VERTICAL STANCHION HEADGATE, HAY FEED BOX & LINEN TOWEL
    // -------------------------------------------------------------------------

    // 3a. Vertical Oak Stanchion Frame (X = 20..23, Z = 10..38, Y = 21..65)
    fillBox(g, 20, 21, 10, 23, 65, 13, 'timber', PALETTE.oakDark);
    fillBox(g, 20, 21, 35, 23, 65, 38, 'timber', PALETTE.oakDark);
    // Top crossbeam & iron corner straps (y = 61..65)
    fillBox(g, 20, 61, 10, 23, 65, 38, 'timber', PALETTE.oakMid);
    fillBox(g, 19, 61, 10, 24, 65, 13, 'metal', PALETTE.ironBlack);
    fillBox(g, 19, 61, 35, 24, 65, 38, 'metal', PALETTE.ironBlack);
    // Fixed left vertical stanchion neck bar (z = 17..19, y = 21..60); right bar is kinetic!
    fillBox(g, 20, 21, 17, 23, 60, 19, 'timber', PALETTE.oakLight);

    // 3b. Front Hay & Sweet-Oat Feed Manger Box (X = 4..19, Z = 10..38, Y = 2..42, hitting ENV_X0=4!)
    // Four manger legs grounded on barn floor (y = 2..20)
    fillBox(g, ENV_X0, 2, 10, ENV_X0 + 3, 40, 13, 'timber', PALETTE.oakDark);
    fillBox(g, ENV_X0, 2, 35, ENV_X0 + 3, 40, 38, 'timber', PALETTE.oakDark);
    // Manger box floor & perimeter walls (y = 20..38)
    fillBox(g, ENV_X0, 20, 10, 19, 22, 38, 'timber', PALETTE.oakDeep);
    fillBox(g, ENV_X0, 23, 10, ENV_X0 + 2, 39, 38, 'timber', PALETTE.oakMid);
    fillBox(g, ENV_X0, 23, 10, 19, 39, 12, 'timber', PALETTE.oakMid);
    fillBox(g, ENV_X0, 23, 36, 19, 39, 38, 'timber', PALETTE.oakMid);
    fillBox(g, 17, 23, 12, 19, 33, 36, 'timber', PALETTE.oakWarm);
    // Iron manger corner bands
    fillBox(g, ENV_X0, 35, 10, ENV_X0 + 2, 37, 38, 'metal', PALETTE.ironMid);

    // Heaped golden hay tufts & sweet oats feed inside manger (pure solid micro-voxels!)
    fillBox(g, ENV_X0 + 3, 23, 13, 16, 35, 35, 'fur', PALETTE.hayDark);
    for (let z = 14; z <= 34; z++) {
        for (let x = ENV_X0 + 3; x <= 16; x++) {
            const mound = Math.round(4 - Math.hypot(x - 11, z - 24) * 0.25);
            if (mound > 0) {
                for (let dy = 0; dy < mound; dy++) {
                    const hayCol = (x + z + dy) % 3 === 0 ? PALETTE.hayLight : PALETTE.hayMid;
                    setCell(g, x, 36 + dy, z, 'fur', hayCol);
                }
            }
        }
    }
    // Recessed sweet-oats grain scoop box on front corner of manger (z = 26..35)
    fillBox(g, 11, 35, 26, 17, 37, 34, 'thatch', PALETTE.oatsWarm);

    // 3c. Solid-Voxel Folded Barn Linen Towel draped over front stanchion rail (z = 35..39, y = 34..46)
    fillBox(g, 20, 34, 38, 24, 46, 39, 'silk', PALETTE.towelLinen);
    fillBox(g, 20, 37, 39, 24, 38, 39, 'silk', PALETTE.towelStripeBlue);
    fillBox(g, 20, 42, 39, 24, 43, 39, 'silk', PALETTE.towelStripeBlue);

    // -------------------------------------------------------------------------
    // 4. 3-LEGGED MILKING STOOL, COPPER MILK PAIL & SEALED TINPLATE MILK CHURNS
    // -------------------------------------------------------------------------

    // 4a. Three-Legged Round Oak Milking Stool (cx = 50, cz = 52, y = 2..20)
    const stoolLegs = [
        [50, 46],
        [44, 56],
        [56, 56],
    ];
    for (const [lx, lz] of stoolLegs) {
        fillBox(g, lx - 1, 2, lz - 1, lx + 1, 17, lz + 1, 'timber', PALETTE.oakDark);
    }
    // Stool triangular rung braces (y = 7..8)
    fillBox(g, 45, 7, 55, 55, 8, 56, 'timber', PALETTE.oakDeep);
    fillBox(g, 49, 7, 47, 51, 8, 55, 'timber', PALETTE.oakDeep);
    // Thick chamfered round oak seat (r = 8.0, y = 17..20)
    fillCylinderY(g, 50, 17, 19, 52, 8.2, 'timber', PALETTE.oakWarm);
    fillCylinderY(g, 50, 20, 20, 52, 7.5, 'timber', PALETTE.oakLight);

    // 4b. Iron-Hooped Hammered Red-Copper Milk Pail — dry hollow metal shell (cx = 32, cz = 48, zero baked liquid)
    for (let y = 2; y <= 18; y++) {
        const rad = 4.8 + ((y - 2) / 16) * 1.4;
        const isHoop = y === 6 || y === 14;
        fillCylinderY(g, 32, y, y, 48, rad, 'metal', isHoop ? PALETTE.ironBlack : PALETTE.copperMid);
        if (y >= 4) {
            const innerRad = Math.max(0, rad - 1.2);
            for (let dz = -Math.ceil(innerRad); dz <= Math.ceil(innerRad); dz++) {
                for (let dx = -Math.ceil(innerRad); dx <= Math.ceil(innerRad); dx++) {
                    if (dx * dx + dz * dz <= innerRad * innerRad) {
                        g.clear(32 + dx, y, 48 + dz);
                    }
                }
            }
        }
    }
    // Arched iron pail handle resting down over side
    fillBox(g, 26, 17, 48, 27, 20, 48, 'metal', PALETTE.ironLight);
    fillBox(g, 37, 17, 48, 38, 20, 48, 'metal', PALETTE.ironLight);
    fillBox(g, 27, 20, 48, 37, 21, 48, 'metal', PALETTE.ironMid);

    // 4c. Two Sealed Tinplate Dairy Milk Churns (cx = 72, cz = 52 & cx = 86, cz = 51, y = 2..30)
    for (const [cx, cz, hOff] of [[72, 52, 0], [86, 51, -2]]) {
        fillCylinderY(g, cx, 2, 18 + hOff, cz, 5.2, 'metal', PALETTE.tinMid);
        fillCylinderY(g, cx, 8, 9, cz, 5.5, 'metal', PALETTE.tinDark);
        // Tapered neck & domed sealed lid
        fillCylinderY(g, cx, 19 + hOff, 22 + hOff, cz, 4.0, 'metal', PALETTE.tinBright);
        fillCylinderY(g, cx, 23 + hOff, 26 + hOff, cz, 3.0, 'metal', PALETTE.tinMid);
        fillCylinderY(g, cx, 27 + hOff, 29 + hOff, cz, 3.8, 'metal', PALETTE.tinBright);
        fillBox(g, cx - 1, 30 + hOff, cz, cx + 1, 31 + hOff, cz, 'metal', PALETTE.ironDark);
        // Twin side carrying handles
        fillBox(g, cx - 6, 16 + hOff, cz, cx - 5, 20 + hOff, cz, 'metal', PALETTE.ironMid);
        fillBox(g, cx + 5, 16 + hOff, cz, cx + 6, 20 + hOff, cz, 'metal', PALETTE.ironMid);
    }

    // -------------------------------------------------------------------------
    // 5. BARN POST WARM-GLOW STORM LANTERN & FRONT-RIGHT HITCHING LANTERN (360°)
    // -------------------------------------------------------------------------

    // 5a. Back-Left Stanchion Post Hanging Brass Storm Lantern (y = 66..84)
    fillBox(g, 20, 66, 10, 23, 83, 13, 'timber', PALETTE.oakDark);
    fillBox(g, 21, 81, 7, 22, 83, 13, 'metal', PALETTE.ironBlack);
    fillBox(g, 21, 78, 9, 22, 81, 10, 'metal', PALETTE.brassMid);
    fillCylinderY(g, 21.5, 76, 78, 9.5, 3.6, 'metal', PALETTE.brassGold);
    // 4x5x4 solid emissive_glow warm amber core (x = 20..23, y = 71..75, z = 8..11)
    fillEmissiveBox(g, 20, 71, 8, 23, 75, 11, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    for (const [bx, bz] of [[19, 7], [24, 7], [19, 12], [24, 12]]) {
        fillBox(g, bx, 70, bz, bx, 76, bz, 'metal', PALETTE.ironBlack);
    }
    fillCylinderY(g, 21.5, 69, 70, 9.5, 3.4, 'metal', PALETTE.brassMid);

    // 5b. Front-Right Hitching Post Warm-Glow Barn Lantern (bright +X / +Z night views!)
    fillBox(g, 100, 2, 46, 103, 55, 49, 'timber', PALETTE.oakDark);
    fillBox(g, 100, 2, 46, 103, 4, 49, 'metal', PALETTE.ironBlack);
    fillBox(g, 101, 52, 47, ENV_X1, 54, 48, 'metal', PALETTE.ironBlack);
    fillBox(g, 104, 49, 47, 105, 52, 48, 'metal', PALETTE.brassMid);
    fillBox(g, 103, 48, 46, 106, 49, 49, 'metal', PALETTE.brassGold);
    fillEmissiveBox(g, 104, 44, 46, 106, 47, 48, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    fillBox(g, 103, 43, 46, 106, 43, 49, 'metal', PALETTE.brassMid);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const yokeArmGrid = buildYokeArmGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(yokeArmGrid, YOKE_ARM_NODE);

    const lampCx = wx(21.5);
    const lampCy = wy(73.0);
    const lampCz = wz(9.5);
    const paneW = Number((4.6 * VS).toFixed(4));
    const paneH = Number((5.0 * VS).toFixed(4));
    const paneOff = Number((2.5 * VS).toFixed(4));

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
        roughness: 0.74,
        metalness: 0.28,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Movable stanchion neck-yoke arm hinged cleanly at (x=22, y=21, z=29)
    attachKineticChild(handle, YOKE_ARM_NODE, yokeArmGrid, [wx(22), wy(21), wz(29)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
