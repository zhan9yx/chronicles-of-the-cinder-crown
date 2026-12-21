/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_courtyard_wood_swing.js
 * Phase 5 (Wave P5B15) Pure-Hard-Voxel Furnishing Upgrade:
 * `c6_home_courtyard_wood_swing` (庭院木秋千 / Ivy-Twined Cedar A-Frame Courtyard Porch Swing).
 * Pack: `pack_c6_isekai_slow_life_homestead`.
 *
 * Pure deterministic hard-voxel homestead garden swing:
 * - Four mossy bluestone footing piers grounded strictly at y = 0 supporting heavy cedar A-frame trestles
 * - Overhanging staggered cedar-shingle gabled shade canopy with solid micro-voxel climbing ivy & buttercup blossoms
 * - Heavy notched ridge crossbeam & iron eye-hooks suspending a kinetic oscillating two-seater curved-back bench (`mode: 'oscillate', axis: [1,0,0]`)
 * - Sculpted hemp suspension ropes, striped linen seat cushion, throw pillows, and scrolled cedar armrests
 * - Twin side-hung warm brass-and-iron courtyard lanterns (`emissive_glow`) illuminating front, back, and side night silhouettes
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

export const entryId = 'c6_home_courtyard_wood_swing';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c6_home_courtyard_wood_swing',
    name: '庭院木秋千',
    nameEn: 'Ivy-Twined Cedar A-Frame Courtyard Porch Swing',
    lore: '青石墩垫脚的原木人字架上覆木瓦小遮阳顶檐，檐角缠绕常春藤与小黄花，横梁铁环吊挂双人弧背条纹软垫木秋千椅，左右柱挂暖光玻璃庭院提灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'dining_table',
    interactionActionId: 'sway_on_courtyard_swing',
    tags: Object.freeze(['homestead', 'living', 'courtyard_swing', 'garden_seat', 'concord_emerald_bough']),
});

const VS = 0.018;
const GRID_W = 136;
const GRID_H = 130;
const GRID_D = 84;

// Exact occupied footprint envelope: X = 6..129 (2.232m), Z = 6..77 (1.296m)
const ENV_X0 = 6;
const ENV_X1 = 129;
const ENV_Z0 = 6;
const ENV_Z1 = 77;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 68.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 42.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SWING_NODE = 'courtyard_swing_bench';

const PALETTE = Object.freeze({
    stoneDeep: 0x4b535c,
    stoneMid: 0x6b747d,
    stoneLight: 0x8e969e,
    mossGreen: 0x4e6e3a,
    cedarDark: 0x543521,
    cedarMid: 0x825536,
    cedarWarm: 0xaa744a,
    shingleRed: 0x78432d,
    shingleWeathered: 0x614433,
    shingleLight: 0x96603e,
    ironBlack: 0x22262e,
    brassMid: 0xc6963e,
    brassBright: 0xe8be58,
    hempRope: 0xb59563,
    hempShadow: 0x8a6d42,
    ivyDeep: 0x2b542c,
    ivyMid: 0x427a3d,
    ivyBright: 0x68a354,
    flowerYellow: 0xf5cf3d,
    flowerCream: 0xfff2b2,
    flowerCoral: 0xe87b64,
    linenCream: 0xefe5cc,
    stripeSage: 0x5b7d60,
    stripeTerracotta: 0xb85842,
    pillowMustard: 0xdca43a,
    lanternAmber: 0xffc852,
    lanternCore: 0xfff3ba,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_STONE_DEEP = paint('ashlar', PALETTE.stoneDeep);
const P_STONE_MID = paint('ashlar', PALETTE.stoneMid);
const P_STONE_LIGHT = paint('ashlar', PALETTE.stoneLight);
const P_MOSS = paint('ashlar', PALETTE.mossGreen);
const P_CEDAR_DARK = paint('timber', PALETTE.cedarDark);
const P_CEDAR_MID = paint('timber', PALETTE.cedarMid);
const P_CEDAR_WARM = paint('timber', PALETTE.cedarWarm);
const P_SHINGLE_RED = paint('tile', PALETTE.shingleRed);
const P_SHINGLE_DARK = paint('tile', PALETTE.shingleWeathered);
const P_SHINGLE_LIGHT = paint('tile', PALETTE.shingleLight);
const P_IRON = paint('metal', PALETTE.ironBlack);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_HEMP = paint('timber', PALETTE.hempRope);
const P_HEMP_DARK = paint('timber', PALETTE.hempShadow);
const P_IVY_DEEP = paint('ashlar', PALETTE.ivyDeep);
const P_IVY_MID = paint('ashlar', PALETTE.ivyMid);
const P_IVY_BRIGHT = paint('ashlar', PALETTE.ivyBright);
const P_FLOWER_YEL = paint('plaster', PALETTE.flowerYellow);
const P_FLOWER_CREAM = paint('plaster', PALETTE.flowerCream);
const P_FLOWER_CORAL = paint('plaster', PALETTE.flowerCoral);
const P_LINEN = paint('silk', PALETTE.linenCream);
const P_SAGE = paint('silk', PALETTE.stripeSage);
const P_TERRACOTTA = paint('silk', PALETTE.stripeTerracotta);
const P_PILLOW_GOLD = paint('silk', PALETTE.pillowMustard);
const P_LANTERN_AMBER = paint('metal', PALETTE.lanternAmber);
const P_LANTERN_CORE = paint('metal', PALETTE.lanternCore);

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
    shortName: 'courtyard_wood_swing',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['seat', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.116, y: 0, z: -0.648 }),
        max: Object.freeze({ x: 1.116, y: 2.268, z: 0.648 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'courtyard_wood_swing',
    functionalSlotType: 'dining_table',
    interactionType: 'sway_on_courtyard_swing',
    surfaceTopY: wy(35),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(68), z: wz(42), hx: 0.56, hz: 0.24 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_swing_seat_west', '木秋千左侧双人软垫坐席', [wx(54), 0, wz(84)], [wx(54), wy(34), wz(44)], [wx(54), 0, wz(90)]),
        makeSocket('sock_swing_seat_east', '木秋千右侧双人软垫坐席', [wx(82), 0, wz(84)], [wx(82), wy(34), wz(44)], [wx(82), 0, wz(90)]),
        makeSocket('sock_swing_oscillate', '麻绳吊挂双人弧背木秋千椅', [wx(68), 0, wz(84)], [wx(68), wy(36), wz(46)], [wx(68), 0, wz(90)], SWING_NODE),
        makeSocket('sock_swing_lanterns', '左右柱暖光玻璃庭院提灯', [wx(22), 0, wz(82)], [wx(22), wy(74), wz(60)], [wx(22), 0, wz(88)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SWING_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        speed: 1.6,
        amplitude: 0.14,
        pivot: Object.freeze([wx(68), wy(100), wz(42)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'swing_seat_west',
            kind: 'seat',
            socket: 'sock_swing_seat_west',
            at: Object.freeze([wx(54), wy(34), wz(44)]),
        }),
        Object.freeze({
            id: 'swing_seat_east',
            kind: 'seat',
            socket: 'sock_swing_seat_east',
            at: Object.freeze([wx(82), wy(34), wz(44)]),
        }),
        Object.freeze({
            id: 'control_swing_bench',
            kind: 'control',
            socket: 'sock_swing_oscillate',
            node: SWING_NODE,
            at: Object.freeze([wx(68), wy(36), wz(46)]),
        }),
        Object.freeze({
            id: 'light_courtyard_lanterns',
            kind: 'light',
            socket: 'sock_swing_lanterns',
            at: Object.freeze([wx(22), wy(74), wz(60)]),
        }),
        Object.freeze({
            id: 'surface_swing_bench_rest',
            kind: 'surface',
            socket: 'sock_swing_seat_west',
            at: Object.freeze([0.009, 0.63, 0.009]),
            clearanceM: Object.freeze([0.48, 0.32, 0.48]),
            accepts: Object.freeze(['bowl', 'cup', 'teapot', 'tea', 'lantern']),
        }),
    ]),
});

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'wood') {
    const fn = typeof painterOrHex === 'function' ? painterOrHex : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.set(x, y, z, fn ? fn(x, y, z) : painterOrHex, matKey);
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: TWO-SEATER CURVED-BACK CEDAR SWING BENCH & HEMP ROPES (oscillate)
// =============================================================================

function buildSwingBenchGrid() {
    // 74x74x34 subgrid: twin iron clevises + twisted hemp V-ropes + curved-back slatted bench + striped cushion & pillows
    const sx = 74;
    const sy = 74;
    const sz = 34;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    // 1. Two-seater cedar bench seat base frame (x = 4..69, y = 0..5, z = 6..31)
    paintBox(sub, 4, 0, 6, 69, 2, 31, P_CEDAR_DARK, 'wood');
    // Slatted ergonomic seat planks (y = 3..4)
    for (let z = 7; z <= 30; z += 4) {
        paintBox(sub, 5, 3, z, 68, 4, Math.min(30, z + 2), P_CEDAR_MID, 'wood');
    }

    // 2. Curved ergonomic slatted backrest rising gently backward (y = 5..30, z = 2..9)
    for (let y = 5; y <= 30; y++) {
        const t = (y - 5) / 25;
        const bz = Math.round(7 - t * 4); // tilts gently backward
        // Outer backrest side stiles & center brace
        paintBox(sub, 5, y, bz, 8, y, bz + 2, P_CEDAR_DARK, 'wood');
        paintBox(sub, 65, y, bz, 68, y, bz + 2, P_CEDAR_DARK, 'wood');
        paintBox(sub, 35, y, bz, 38, y, bz + 2, P_CEDAR_DARK, 'wood');
        // Arched crown top rail (y = 26..30)
        if (y >= 26) {
            paintBox(sub, 5, y, bz, 68, y, bz + 2, P_CEDAR_WARM, 'wood');
        }
    }
    // Vertical slatted cedar backrest pickets (x = 11..62)
    for (let x = 11; x <= 62; x += 5) {
        for (let y = 6; y <= 27; y++) {
            const t = (y - 5) / 25;
            const bz = Math.round(7 - t * 4);
            paintBox(sub, x, y, bz, x + 2, y, bz + 1, P_CEDAR_MID, 'wood');
        }
    }

    // 3. Scrolled cedar armrests & side rope anchor cleats (x = 2..7 and x = 66..71, y = 3..16)
    for (const ax of [2, 66]) {
        paintBox(sub, ax + 1, 3, 25, ax + 4, 14, 28, P_CEDAR_DARK, 'wood');
        paintBox(sub, ax, 14, 6, ax + 5, 16, 30, P_CEDAR_WARM, 'wood');
        // Iron rope-anchor eye-rings at front & rear of armrest
        paintBox(sub, ax + 1, 15, 7, ax + 4, 17, 10, P_IRON, 'metal');
        paintBox(sub, ax + 1, 15, 26, ax + 4, 17, 29, P_IRON, 'metal');
    }

    // 4. Solid hard-voxel striped linen seat cushion & two cozy corner throw pillows
    for (let x = 9; x <= 64; x++) {
        const stripeBand = Math.floor((x - 9) / 4) % 3;
        const p = stripeBand === 0 ? P_LINEN : (stripeBand === 1 ? P_SAGE : P_TERRACOTTA);
        paintBox(sub, x, 5, 10, x, 8, 29, p, 'wood');
    }
    // Left mustard throw pillow & right terracotta throw pillow nestled in corners
    paintBox(sub, 9, 9, 8, 20, 19, 15, P_PILLOW_GOLD, 'wood');
    paintBox(sub, 11, 11, 15, 18, 17, 16, P_LINEN, 'wood');
    paintBox(sub, 53, 9, 8, 64, 19, 15, P_TERRACOTTA, 'wood');
    paintBox(sub, 55, 11, 15, 62, 17, 16, P_LINEN, 'wood');

    // 5. Twin twisted hemp suspension ropes with lower V-bridles & top iron clevis shackles (y = 17..73)
    for (const rx of [4, 69]) {
        // Lower V-bridle ropes rising from front (z=27) & rear (z=8) armrest cleats to meet at z=17, y=42
        for (let y = 17; y <= 42; y++) {
            const t = (y - 17) / 25;
            const zFront = Math.round(27 - t * 10);
            const zBack = Math.round(8 + t * 9);
            const rp = (y % 2 === 0) ? P_HEMP : P_HEMP_DARK;
            paintBox(sub, rx - 1, y, zFront - 1, rx, y, zFront, rp, 'wood');
            paintBox(sub, rx - 1, y, zBack - 1, rx, y, zBack, rp, 'wood');
        }
        // Brass rope-splice collar at V-junction (y = 41..44)
        paintBox(sub, rx - 1, 41, 15, rx + 1, 44, 18, P_BRASS_MID, 'metal');
        // Main upper vertical twisted hemp suspension rope rising to top shackle (y = 45..70)
        for (let y = 45; y <= 70; y++) {
            const rp = (y % 2 === 0) ? P_HEMP : P_HEMP_DARK;
            paintBox(sub, rx - 1, y, 16, rx, y, 17, rp, 'wood');
        }
        // Top forged-iron suspension clevis shackle hooking onto crossbeam ring (y = 70..73)
        paintBox(sub, rx - 2, 70, 15, rx + 1, 73, 18, P_IRON, 'metal');
    }

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.62,
        metalness: 0.22,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        buf.materialKey = nodeName;
        buf.name = nodeName;
    }
    const [px, py, pz] = worldPos;
    const childGroup = {
        isObject3D: true,
        isGroup: true,
        isBone: true,
        type: 'Group',
        name: nodeName,
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([...pivotLocal]),
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(0, 0, 0, 1),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
        userData: Object.freeze({
            kineticNode: nodeName,
            localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
        }),
    };
    if (!Array.isArray(handle.object3D.children)) {
        handle.object3D.children = [];
    }
    handle.object3D.children.push(childGroup);
    handle.object3D.getObjectByName = (name) => {
        if (name === handle.object3D.name) return handle.object3D;
        return handle.object3D.children.find((c) => c && c.name === name) || null;
    };
}

function drawIvyCluster(g, cx, cy, cz, radius, withFlower = false, flowerColor = P_FLOWER_YEL) {
    for (let x = cx - radius; x <= cx + radius; x++) {
        for (let y = cy - radius; y <= cy + radius; y++) {
            for (let z = cz - radius; z <= cz + radius; z++) {
                if (x < ENV_X0 || x > ENV_X1 || z < ENV_Z0 || z > ENV_Z1 || y < 2 || y >= GRID_H) continue;
                const d = Math.hypot(x - cx, y - cy, z - cz);
                if (d <= radius + 0.15) {
                    const h = (x * 17 + y * 13 + z * 7) & 7;
                    const p = h < 3 ? P_IVY_DEEP : (h < 6 ? P_IVY_MID : P_IVY_BRIGHT);
                    g.set(x, y, z, p(x, y, z), 'stone');
                }
            }
        }
    }
    if (withFlower) {
        paintBox(
            g,
            Math.max(ENV_X0, cx - 1),
            Math.max(2, cy),
            Math.max(ENV_Z0, cz - 1),
            Math.min(ENV_X1, cx + 1),
            Math.min(GRID_H - 1, cy + 1),
            Math.min(ENV_Z1, cz + 1),
            flowerColor,
            'stone',
        );
    }
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. FOUR MOSSY BLUESTONE FOOTING PIERS (Y = 0..7) & CEDAR A-FRAME TRESTLES
    // =========================================================================
    const frameXs = [15, 114];
    for (const fx of frameXs) {
        // Front (Z = 66..75) & Back (Z = 8..17) mossy bluestone footing blocks grounded at Y = 0
        for (const fz of [8, 66]) {
            paintBox(g, fx - 2, 0, fz, fx + 8, 4, fz + 9, P_STONE_DEEP, 'stone');
            paintBox(g, fx - 1, 5, fz + 1, fx + 7, 7, fz + 8, P_STONE_MID, 'stone');
            // Moss patches hugging the stone corners
            paintBox(g, fx - 2, 4, fz, fx, 5, fz + 2, P_MOSS, 'stone');
            paintBox(g, fx + 6, 4, fz + 7, fx + 8, 5, fz + 9, P_MOSS, 'stone');
            // Iron base shoe anchoring the A-frame timber foot into the stone pier
            paintBox(g, fx, 7, fz + 2, fx + 6, 10, fz + 7, P_IRON, 'metal');
        }

        // Heavy splayed cedar A-frame legs rising from Z=12 & Z=71 (Y=8) to apex Z=42 (Y=109)
        for (let y = 8; y <= 109; y++) {
            const t = (y - 8) / 101;
            const zBack = Math.round(12 + t * 28);  // 12 -> 40
            const zFront = Math.round(71 - t * 28); // 71 -> 43
            paintBox(g, fx + 1, y, zBack - 2, fx + 5, y, zBack + 2, P_CEDAR_MID, 'wood');
            paintBox(g, fx + 1, y, zFront - 2, fx + 5, y, zFront + 2, P_CEDAR_MID, 'wood');
        }

        // Lower & upper horizontal cedar A-frame cross-ties + iron gusset straps & brass bolts
        paintBox(g, fx, 36, 18, fx + 6, 40, 65, P_CEDAR_DARK, 'wood');
        paintBox(g, fx, 78, 28, fx + 6, 82, 55, P_CEDAR_DARK, 'wood');
        paintBox(g, fx, 102, 37, fx + 6, 110, 46, P_CEDAR_DARK, 'wood');
        // Forged iron reinforcement straps at joints
        paintBox(g, fx, 37, 21, fx + 6, 39, 25, P_IRON, 'metal');
        paintBox(g, fx, 37, 58, fx + 6, 39, 62, P_IRON, 'metal');
        paintBox(g, fx, 104, 39, fx + 6, 108, 44, P_IRON, 'metal');
        g.set(fx, 106, 41, P_BRASS_BRIGHT(fx, 106, 41), 'metal');
        g.set(fx + 6, 106, 41, P_BRASS_BRIGHT(fx + 6, 106, 41), 'metal');
    }

    // =========================================================================
    // 2. MAIN NOTCHED CEDAR RIDGE CROSSBEAM, KNEE BRACES & IRON SUSPENSION RINGS
    // =========================================================================
    // Main horizontal load-bearing beam (X = 10..125, Z = 39..45, Y = 102..108)
    paintBox(g, 10, 102, 39, 125, 108, 45, P_CEDAR_DARK, 'wood');
    paintBox(g, 11, 103, 40, 124, 107, 44, P_CEDAR_WARM, 'wood');
    // Curved diagonal corner knee-braces locking the crossbeam into both A-frames
    for (let i = 0; i <= 14; i++) {
        const y = 88 + i;
        paintBox(g, 20 + i, y, 40, 23 + i, y + 2, 43, P_CEDAR_MID, 'wood');
        paintBox(g, 112 - i, y, 40, 115 - i, y + 2, 43, P_CEDAR_MID, 'wood');
    }
    // Twin heavy wrought-iron suspension collars & eye-rings at X = 35..38 and X = 98..101 (Y = 98..109)
    for (const hx of [36, 99]) {
        paintBox(g, hx - 1, 101, 38, hx + 2, 109, 46, P_IRON, 'metal');
        paintBox(g, hx - 1, 98, 40, hx + 2, 101, 43, P_IRON, 'metal');
        g.set(hx, 105, 46, P_BRASS_BRIGHT(hx, 105, 46), 'metal');
        g.set(hx, 105, 38, P_BRASS_BRIGHT(hx, 105, 38), 'metal');
    }

    // =========================================================================
    // 3. OVERHANGING STAGGERED CEDAR-SHINGLE GABLED SHADE CANOPY (Y = 108..126)
    // =========================================================================
    // Sloping roof rafters & staggered wood shingles spanning full ENV_X0 (6) .. ENV_X1 (129) & ENV_Z0 (6) .. ENV_Z1 (77)
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        const distRidge = Math.abs(z - 41.5); // 0 at ridge -> 35.5 at eaves
        const roofY = Math.round(125 - distRidge * 0.48); // 125 at peak -> 108 at eaves
        // Roof deck boards & rafters underneath
        paintBox(g, ENV_X0 + 2, roofY - 2, z, ENV_X1 - 2, roofY - 1, z, P_CEDAR_DARK, 'wood');
        // Overlapping staggered cedar roof shingles on top surface
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const tileRow = Math.floor(distRidge / 3);
            const tileCol = Math.floor((x + (tileRow % 2) * 3) / 6);
            const p = ((tileRow + tileCol) % 3 === 0)
                ? P_SHINGLE_RED
                : (((tileRow + tileCol) % 3 === 1) ? P_SHINGLE_DARK : P_SHINGLE_LIGHT);
            g.set(x, roofY, z, p(x, roofY, z), 'wood');
            if (distRidge % 3 < 1.2) {
                g.set(x, roofY + 1, z, p(x, roofY + 1, z), 'wood');
            }
        }
    }
    // Decorative scalloped cedar gable bargeboards at left (X = 6..8) and right (X = 127..129) ends
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        const distRidge = Math.abs(z - 41.5);
        const roofY = Math.round(125 - distRidge * 0.48);
        paintBox(g, ENV_X0, roofY - 2, z, ENV_X0 + 1, roofY + 1, z, P_CEDAR_WARM, 'wood');
        paintBox(g, ENV_X1 - 1, roofY - 2, z, ENV_X1, roofY + 1, z, P_CEDAR_WARM, 'wood');
    }
    // Carved ridge beam cap & brass finial peaks at ridge ends
    paintBox(g, ENV_X0, 125, 40, ENV_X1, 127, 43, P_CEDAR_DARK, 'wood');
    paintBox(g, ENV_X0, 126, 41, ENV_X0 + 2, 129, 42, P_BRASS_MID, 'metal');
    paintBox(g, ENV_X1 - 2, 126, 41, ENV_X1, 129, 42, P_BRASS_MID, 'metal');
    // Support purlins tying the roof rafters down cleanly onto the A-frame legs (Z = 20..63, Y = 109..115)
    for (const fx of frameXs) {
        paintBox(g, fx + 1, 108, 22, fx + 5, 114, 61, P_CEDAR_DARK, 'wood');
    }

    // =========================================================================
    // 4. SOLID HARD-VOXEL CLIMBING IVY VINES & BUTTERCUP BLOSSOMS (ZERO DETACHED CELLS!)
    // =========================================================================
    // Ivy spiraling up all 4 A-frame legs from stone piers up into the canopy eaves
    for (const fx of frameXs) {
        for (let i = 0; i <= 14; i++) {
            const t = i / 14;
            const y = Math.round(12 + t * 94);
            const zFront = Math.round(70 - t * 27);
            const zBack = Math.round(13 + t * 27);
            const xOff = Math.round(Math.sin(i * 1.1) * 2);
            const hasFlower = (i % 3 === 1);
            const flColor = (i % 6 === 1) ? P_FLOWER_YEL : (i % 6 === 4 ? P_FLOWER_CREAM : P_FLOWER_CORAL);
            drawIvyCluster(g, fx + 3 + xOff, y, zFront, 2, hasFlower, flColor);
            if (i % 2 === 0) {
                drawIvyCluster(g, fx + 3 - xOff, y, zBack, 2, i % 4 === 0, P_FLOWER_YEL);
            }
        }
    }
    // Trailing ivy garlands draped along the front & back canopy eaves (attached directly to roof fascia!)
    for (let x = ENV_X0 + 4; x <= ENV_X1 - 4; x += 8) {
        const isCorner = (x < 30 || x > 105);
        if (isCorner || x % 16 === 6) {
            drawIvyCluster(g, x, 108, ENV_Z1 - 1, 2, true, x % 16 === 6 ? P_FLOWER_YEL : P_FLOWER_CREAM);
            drawIvyCluster(g, x, 108, ENV_Z0 + 1, 2, isCorner, P_FLOWER_YEL);
        }
    }

    // =========================================================================
    // 5. TWIN SIDE-HUNG WARM COURTYARD GLASS LANTERNS (BRIGHT FRONT / BACK / SIDE NIGHT!)
    // =========================================================================
    // Mounted on forged iron scroll hooks on both Left (X = 22) and Right (X = 113) A-frame front/side pillars
    const lanternMounts = [
        { postX: 20, hookDir: 1, lx: 25, lz: 57 },
        { postX: 115, hookDir: -1, lx: 110, lz: 57 },
    ];
    for (const lm of lanternMounts) {
        // Forged iron horizontal hook bracket bolted to A-frame leg at Y = 79..82, Z = 55..59
        paintBox(
            g,
            Math.min(lm.postX, lm.lx),
            79,
            56,
            Math.max(lm.postX, lm.lx),
            81,
            58,
            P_IRON,
            'metal',
        );
        // Short iron suspension chain link (Y = 76..79)
        paintBox(g, lm.lx, 76, lm.lz, lm.lx + 1, 79, lm.lz + 1, P_IRON, 'metal');
        // Stepped brass lantern cap & bottom pan (Y = 65..76)
        paintBox(g, lm.lx - 2, 74, lm.lz - 2, lm.lx + 3, 76, lm.lz + 3, P_BRASS_MID, 'metal');
        paintBox(g, lm.lx - 2, 65, lm.lz - 2, lm.lx + 3, 66, lm.lz + 3, P_BRASS_MID, 'metal');
        paintBox(g, lm.lx - 1, 64, lm.lz - 1, lm.lx + 2, 64, lm.lz + 2, P_IRON, 'metal');
        // Four slender corner brass lantern ribs (Y = 67..73)
        for (const [cx, cz] of [[lm.lx - 2, lm.lz - 2], [lm.lx + 3, lm.lz - 2], [lm.lx - 2, lm.lz + 3], [lm.lx + 3, lm.lz + 3]]) {
            paintBox(g, cx, 67, cz, cx, 73, cz, P_BRASS_BRIGHT, 'metal');
        }
        // Bright 4x7x4 warm amber emissive_glow courtyard lantern core (unobstructed 360°!)
        paintBox(g, lm.lx - 1, 67, lm.lz - 1, lm.lx + 2, 73, lm.lz + 2, P_LANTERN_AMBER, 'emissive_glow');
        paintBox(g, lm.lx, 68, lm.lz, lm.lx + 1, 72, lm.lz + 1, P_LANTERN_CORE, 'emissive_glow');
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const swingGrid = buildSwingBenchGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(swingGrid, SWING_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.64,
        metalness: 0.22,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic oscillating swing bench (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, SWING_NODE, swingGrid, [wx(68), wy(26), wz(42)], [wx(68), wy(100), wz(42)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
