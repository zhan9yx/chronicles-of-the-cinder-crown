/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_bootblack_footrest.js
 * Phase 5 (Wave P5B03) Pure-Hard-Voxel Furnishing Upgrade:
 * `c10_urb_bootblack_footrest` (擦鞋匠脚凳 / Street Bootblack Footrest Stand).
 * Pack: `pack_c10_urban_streets_lanterns_and_clutter`.
 *
 * Pure deterministic hard-voxel street furnishing (zero dynamic cloth, water, or flora):
 * - Grounded cobblestone base pad & dovetailed walnut shoeshine chest (y = 0, groundOffsetY = 0)
 * - Iconic slanted ribbed cast-iron boot footrest with twin scrolled stanchions & brass heel cup
 * - Sculpted hard-voxel beeswax polish tins, folded buffing rag, and horsehair/boar-bristle brushes
 * - Corner forged-iron & brass street work lantern with warm emissive_glow core visible from all angles
 * - Two pivot-centered kinetic actuator assemblies (sliding polish drawer + hinged wax compartment lid)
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

export const entryId = 'c10_urb_bootblack_footrest';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_urb_bootblack_footrest',
    name: '擦鞋匠脚凳',
    nameEn: 'Street Bootblack Footrest Stand',
    lore: '带斜向铸铁靴托的胡桃木擦鞋踏箱，两侧暗格摆着黑褐蜂蜡鞋油扁盒、折叠绒布抛光条与猪鬃长柄刷，角立铜框小工作灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    interactionActionId: 'polish_travel_boots',
    tags: Object.freeze(['furnishing', 'urban', 'bootblack', 'shoeshine', 'street_service']),
});

const VS = 0.012;
const GRID_W = 72;
const GRID_H = 54;
const GRID_D = 54;

// Exact occupied footprint envelope: X = 4..67 (0.768m), Z = 6..47 (0.504m)
const ENV_X0 = 4;
const ENV_X1 = 67;
const ENV_Z0 = 6;
const ENV_Z1 = 47;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 36.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DRAWER_NODE = 'bootblack_polish_drawer';
const WAXLID_NODE = 'bootblack_wax_lid';

const PALETTE = Object.freeze({
    cobbleDark: 0x3b4048,
    cobbleMid: 0x545b66,
    cobbleLight: 0x6f7785,
    walnutDeep: 0x3b2416,
    walnutMid: 0x5e3a23,
    walnutWarm: 0x875635,
    beechHandle: 0xb07c4b,
    ironDark: 0x1e222a,
    ironMid: 0x3c4350,
    ironHighlight: 0x5d6678,
    brassDark: 0x7c5b22,
    brassMid: 0xb88a36,
    brassBright: 0xe3b64d,
    waxBlack: 0x222026,
    waxMahogany: 0x6e291e,
    waxTan: 0xc28a46,
    ragBurgundy: 0x7d262b,
    ragCream: 0xd9cbb4,
    bristleDark: 0x2d241d,
    bristleCream: 0xc7b494,
    amberLamp: 0xffc65c,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_COBBLE_DARK = paint('ashlar', PALETTE.cobbleDark);
const P_COBBLE_MID = paint('ashlar', PALETTE.cobbleMid);
const P_COBBLE_LIGHT = paint('ashlar', PALETTE.cobbleLight);
const P_WALNUT_DEEP = paint('timber', PALETTE.walnutDeep);
const P_WALNUT_MID = paint('timber', PALETTE.walnutMid);
const P_WALNUT_WARM = paint('timber', PALETTE.walnutWarm);
const P_BEECH = paint('timber', PALETTE.beechHandle);
const P_IRON_DARK = paint('metal', PALETTE.ironDark);
const P_IRON_MID = paint('metal', PALETTE.ironMid);
const P_IRON_LIGHT = paint('metal', PALETTE.ironHighlight);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_WAX_BLACK = paint('glaze', PALETTE.waxBlack);
const P_WAX_MAHOGANY = paint('glaze', PALETTE.waxMahogany);
const P_WAX_TAN = paint('glaze', PALETTE.waxTan);
const P_RAG_BURGUNDY = paint('silk', PALETTE.ragBurgundy);
const P_RAG_CREAM = paint('silk', PALETTE.ragCream);
const P_BRISTLE_DARK = paint('fur', PALETTE.bristleDark);
const P_BRISTLE_CREAM = paint('fur', PALETTE.bristleCream);
const P_AMBER_LAMP = paint('metal', PALETTE.amberLamp);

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
    shortName: 'bootblack_footrest',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.384, y: 0, z: -0.252 }),
        max: Object.freeze({ x: 0.384, y: 0.624, z: 0.252 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'bootblack_footrest',
    interactionType: 'polish_travel_boots',
    wallAffinity: false,
    surfaceTopY: wy(25),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(16), z: wz(26), hx: 0.08, hz: 0.11 }),
        Object.freeze({ x: wx(53), z: wz(30), hx: 0.07, hz: 0.09 }),
    ]),
    storageProfile: Object.freeze({
        kind: 'bootblack_supply_drawer',
        slots: 4,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_boot_footrest', '斜向铸铁靴托工位', [wx(35.5), 0, wz(52)], [wx(35.5), wy(36), wz(26)], [wx(35.5), 0, wz(56)]),
        makeSocket('sock_polish_drawer', '前置胡桃木鞋油工具抽屉', [wx(35.5), 0, wz(52)], [wx(35.5), wy(10), wz(43)], [wx(35.5), 0, wz(56)], DRAWER_NODE),
        makeSocket('sock_wax_lid', '左侧蜂蜡鞋油翻盖盒', [wx(16), 0, wz(50)], [wx(16), wy(26), wz(26)], [wx(16), 0, wz(54)], WAXLID_NODE),
        makeSocket('sock_work_lantern', '角立铜框擦鞋工作灯', [wx(58), 0, wz(48)], [wx(58), wy(38), wz(17)], [wx(62), 0, wz(52)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DRAWER_NODE,
        mode: 'actuator',
        travel: 'slide',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.14,
        speed: 1.4,
        pivot: Object.freeze([wx(35.5), wy(10), wz(40)]),
    }),
    Object.freeze({
        node: WAXLID_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        amplitude: -1.45,
        speed: 1.6,
        pivot: Object.freeze([wx(16), wy(25), wz(18)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_boot_polish',
            kind: 'station',
            domain: 'leatherworking',
            socket: 'sock_boot_footrest',
            at: Object.freeze([wx(35.5), wy(36), wz(26)]),
        }),
        Object.freeze({
            id: 'storage_polish_drawer',
            kind: 'storage',
            slots: 4,
            accepts: Object.freeze(['polish', 'wax', 'brush', 'cloth']),
            socket: 'sock_polish_drawer',
            node: DRAWER_NODE,
            at: Object.freeze([wx(35.5), wy(10), wz(41)]),
        }),
        Object.freeze({
            id: 'control_polish_drawer',
            kind: 'control',
            socket: 'sock_polish_drawer',
            node: DRAWER_NODE,
            at: Object.freeze([wx(35.5), wy(10), wz(43)]),
        }),
        Object.freeze({
            id: 'control_wax_lid',
            kind: 'control',
            socket: 'sock_wax_lid',
            node: WAXLID_NODE,
            at: Object.freeze([wx(16), wy(26), wz(26)]),
        }),
        Object.freeze({
            id: 'light_work_lantern',
            kind: 'light',
            socket: 'sock_work_lantern',
            at: Object.freeze([wx(58), wy(38), wz(17)]),
        }),
    ]),
});

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function cobbleTone(x, y, z) {
    const bx = Math.floor(x / 5);
    const bz = Math.floor(z / 5);
    if (x % 5 === 0 || z % 5 === 0) return P_COBBLE_DARK(x, y, z);
    const h = hash3(bx, y, bz);
    if (h < 100) return P_COBBLE_DARK(x, y, z);
    if (h < 200) return P_COBBLE_MID(x, y, z);
    return P_COBBLE_LIGHT(x, y, z);
}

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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

function buildPolishDrawerGrid() {
    const sx = 32;
    const sy = 9;
    const sz = 14;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    // Drawer box bottom & walls
    paintBox(sub, 0, 0, 0, sx - 1, 1, sz - 3, P_WALNUT_DEEP, 'wood');
    paintBox(sub, 0, 2, 0, 1, sy - 2, sz - 3, P_WALNUT_MID, 'wood');
    paintBox(sub, sx - 2, 2, 0, sx - 1, sy - 2, sz - 3, P_WALNUT_MID, 'wood');
    paintBox(sub, 0, 2, 0, sx - 1, sy - 2, 1, P_WALNUT_MID, 'wood');
    // Front walnut face with brass pull handle
    paintBox(sub, 0, 0, sz - 4, sx - 1, sy - 1, sz - 3, P_WALNUT_WARM, 'wood');
    paintBox(sub, 1, 1, sz - 4, sx - 2, sy - 2, sz - 4, P_WALNUT_MID, 'wood');
    // Brass cup-pull handle on +Z face
    paintBox(sub, 12, 4, sz - 2, 19, 5, sz - 1, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, 12, 3, sz - 3, 13, 5, sz - 2, P_BRASS_DARK, 'metal');
    paintBox(sub, 18, 3, sz - 3, 19, 5, sz - 2, P_BRASS_DARK, 'metal');
    // Interior compartmentalized wax tins inside drawer
    paintBox(sub, 15, 2, 2, 16, 6, sz - 5, P_WALNUT_DEEP, 'wood');
    paintBox(sub, 4, 2, 3, 11, 5, 8, P_BRASS_MID, 'metal');
    paintBox(sub, 5, 5, 4, 10, 6, 7, P_WAX_BLACK, 'metal');
    paintBox(sub, 20, 2, 3, 27, 5, 8, P_BRASS_MID, 'metal');
    paintBox(sub, 21, 5, 4, 26, 6, 7, P_WAX_MAHOGANY, 'metal');
    return sub;
}

function buildWaxLidGrid() {
    const sx = 12;
    const sy = 3;
    const sz = 16;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 0, 0, 0, sx - 1, 1, sz - 1, P_WALNUT_WARM, 'wood');
    paintBox(sub, 0, 2, 0, sx - 1, 2, 1, P_WALNUT_DEEP, 'wood');
    paintBox(sub, 0, 2, sz - 2, sx - 1, 2, sz - 1, P_WALNUT_DEEP, 'wood');
    // Brass hinge straps & front clasp
    paintBox(sub, 2, 1, 0, 3, 2, 4, P_BRASS_MID, 'metal');
    paintBox(sub, sx - 4, 1, 0, sx - 3, 2, 4, P_BRASS_MID, 'metal');
    paintBox(sub, 4, 0, sz - 1, 7, 2, sz - 1, P_BRASS_BRIGHT, 'metal');
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.54,
        metalness: 0.38,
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

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. GROUNDED STREET COBBLESTONE BASE PAD (y = 0..2, X = 4..67, Z = 6..47)
    // =========================================================================
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 1, ENV_Z1, cobbleTone, 'stone');
    paintBox(g, ENV_X0 + 1, 2, ENV_Z0 + 1, ENV_X1 - 1, 2, ENV_Z1 - 1, cobbleTone, 'stone');

    // =========================================================================
    // 2. DOVETAILED WALNUT SHOESHINE CHEST & FEET (X = 11..60, Z = 12..41, Y = 3..24)
    // =========================================================================
    // Four sturdy splayed walnut corner feet resting solidly on cobble pad (y = 3..5)
    for (const fx of [11, 55]) {
        for (const fz of [12, 36]) {
            paintBox(g, fx, 3, fz, fx + 5, 5, fz + 5, P_WALNUT_DEEP, 'wood');
            paintBox(g, fx, 3, fz, fx + 5, 3, fz + 5, P_IRON_DARK, 'metal'); // Iron foot glides
        }
    }

    // Main chest body (y = 5..23)
    paintBox(g, 11, 5, 12, 60, 23, 41, (x, y, z) => {
        const edgeX = (x <= 13 || x >= 58);
        const edgeZ = (z <= 14 || z >= 39);
        const edgeY = (y <= 6 || y >= 22);
        if ((edgeX && edgeZ) || (edgeX && edgeY) || (edgeZ && edgeY)) return P_WALNUT_DEEP(x, y, z);
        return P_WALNUT_MID(x, y, z);
    }, 'wood');

    // Molded overhanging walnut top deck (y = 24..25, X = 10..61, Z = 11..42)
    paintBox(g, 10, 24, 11, 61, 24, 42, P_WALNUT_DEEP, 'wood');
    paintBox(g, 10, 25, 11, 61, 25, 42, P_WALNUT_WARM, 'wood');

    // Forged brass corner reinforcement brackets & rivets on all 4 vertical corners
    for (const [bx0, bx1] of [[10, 14], [57, 61]]) {
        for (const [bz0, bz1] of [[11, 15], [38, 42]]) {
            paintBox(g, bx0, 6, bz0, bx1, 8, bz1, P_BRASS_MID, 'metal');
            paintBox(g, bx0, 21, bz0, bx1, 23, bz1, P_BRASS_BRIGHT, 'metal');
        }
    }

    // Recessed drawer bay on Front (+Z) face (X = 20..51, Y = 6..15, Z = 30..41)
    clearBox(g, 20, 6, 30, 51, 15, 41);
    paintBox(g, 19, 16, 40, 52, 17, 42, P_WALNUT_DEEP, 'wood'); // Drawer surround trim
    // Recessed side decorative panel relief on Back (-Z) face (Z = 12)
    clearBox(g, 18, 9, 12, 53, 19, 12);
    paintBox(g, 20, 11, 13, 51, 17, 13, P_WALNUT_WARM, 'wood');
    // Brass workshop nameplate mounted on rear panel (Back 3/4 craft detail)
    paintBox(g, 28, 13, 12, 43, 16, 13, P_BRASS_MID, 'metal');
    paintBox(g, 30, 14, 12, 41, 15, 12, P_BRASS_BRIGHT, 'metal');

    // =========================================================================
    // 3. ICONIC SLANTED CAST-IRON BOOT FOOTREST (X = 25..46, Z = 15..37, Y = 26..42)
    // =========================================================================
    // Base mounting flange & brass anchor bolts on chest lid (y = 26)
    paintBox(g, 26, 26, 16, 45, 26, 36, P_IRON_DARK, 'metal');
    for (const bx of [27, 44]) {
        for (const bz of [17, 35]) {
            paintBox(g, bx, 26, bz, bx, 27, bz, P_BRASS_BRIGHT, 'metal');
        }
    }

    // Twin arched scrolled cast-iron stanchions (Front heel post & Rear tall toe post)
    // Front lower pillar (z = 30..34, y = 27..33)
    paintBox(g, 31, 27, 30, 40, 32, 34, P_IRON_DARK, 'metal');
    paintBox(g, 33, 28, 29, 38, 31, 35, P_IRON_MID, 'metal');
    // Rear taller pillar (z = 17..21, y = 27..38)
    paintBox(g, 31, 27, 17, 40, 38, 21, P_IRON_DARK, 'metal');
    paintBox(g, 33, 28, 16, 38, 37, 22, P_IRON_MID, 'metal');
    // Connecting arched iron truss rib between front and rear stanchions
    for (let z = 21; z <= 30; z++) {
        const t = (z - 21) / 9;
        const archY = Math.round(32 - 3 * Math.sin(t * Math.PI) + (1 - t) * 2);
        paintBox(g, 34, archY, z, 37, archY + 2, z, P_IRON_MID, 'metal');
    }

    // Slanted ribbed cast-iron boot sole plate (sloping from Z=37, Y=33 up to Z=15, Y=41)
    for (let z = 15; z <= 37; z++) {
        const t = (37 - z) / 22; // 0 at heel (front +Z), 1 at toe (rear -Z)
        const y = Math.round(33 + t * 7);
        // Contoured boot-sole width: narrower at arch, wider at forefoot
        const halfW = (z >= 25 && z <= 30) ? 5 : ((z >= 18 && z <= 24) ? 7 : 6);
        const x0 = 36 - halfW;
        const x1 = 35 + halfW;
        paintBox(g, x0, y, z, x1, y + 1, z, P_IRON_DARK, 'metal');
        // Raised anti-slip sole grip ribs every 3 voxels
        if (z % 3 === 0) {
            paintBox(g, x0 + 1, y + 2, z, x1 - 1, y + 2, z, P_IRON_LIGHT, 'metal');
        }
        // Brass decorative edge beading
        g.set(x0, y + 1, z, P_BRASS_MID(x0, y + 1, z), 'metal');
        g.set(x1, y + 1, z, P_BRASS_MID(x1, y + 1, z), 'metal');
    }
    // Raised brass heel-catch lip at front (+Z, z = 36..37, y = 35..36)
    paintBox(g, 30, 35, 36, 41, 36, 37, P_BRASS_BRIGHT, 'metal');

    // =========================================================================
    // 4. LEFT WING (-X): WAX TINS CADDY & FOLDED HARD-VOXEL BUFFING CLOTH
    // =========================================================================
    // Side walnut shelf caddy mounted on West (-X) chest face (X = 5..11, Z = 15..38, Y = 12..19)
    paintBox(g, 5, 12, 15, 11, 13, 38, P_WALNUT_DEEP, 'wood');
    paintBox(g, 5, 14, 15, 6, 17, 38, P_WALNUT_WARM, 'wood');
    paintBox(g, 5, 14, 15, 11, 17, 16, P_WALNUT_WARM, 'wood');
    paintBox(g, 5, 14, 37, 11, 17, 38, P_WALNUT_WARM, 'wood');
    // Support corbels under left caddy
    paintBox(g, 7, 9, 17, 11, 11, 19, P_WALNUT_DEEP, 'wood');
    paintBox(g, 7, 9, 34, 11, 11, 36, P_WALNUT_DEEP, 'wood');

    // Three round beeswax polish tins sitting inside left caddy (Black, Mahogany, Tan)
    paintBox(g, 7, 14, 18, 10, 17, 21, P_BRASS_MID, 'metal');
    paintBox(g, 7, 18, 18, 10, 18, 21, P_WAX_BLACK, 'metal');
    paintBox(g, 7, 14, 24, 10, 17, 27, P_BRASS_MID, 'metal');
    paintBox(g, 7, 18, 24, 10, 18, 27, P_WAX_MAHOGANY, 'metal');
    paintBox(g, 7, 14, 30, 10, 17, 33, P_BRASS_MID, 'metal');
    paintBox(g, 7, 18, 30, 10, 18, 33, P_WAX_TAN, 'metal');

    // Sculpted hard-voxel folded burgundy & cream buffing cloth draped neatly on chest top-left (X = 11..22, Z = 34..42, Y = 26..28)
    paintBox(g, 12, 26, 34, 21, 27, 42, P_RAG_BURGUNDY, 'wood');
    paintBox(g, 13, 28, 35, 20, 28, 40, P_RAG_CREAM, 'wood');
    // Draped front overhang fold (connected solidly to chest edge z = 42)
    paintBox(g, 13, 21, 42, 20, 26, 42, P_RAG_BURGUNDY, 'wood');

    // =========================================================================
    // 5. RIGHT WING (+X): BRUSH RACK & HORSEHAIR / BOAR-BRISTLE BRUSHES
    // =========================================================================
    paintBox(g, 60, 12, 15, 66, 13, 38, P_WALNUT_DEEP, 'wood');
    paintBox(g, 65, 14, 15, 66, 17, 38, P_WALNUT_WARM, 'wood');
    paintBox(g, 60, 14, 15, 66, 17, 16, P_WALNUT_WARM, 'wood');
    paintBox(g, 60, 14, 37, 66, 17, 38, P_WALNUT_WARM, 'wood');
    paintBox(g, 60, 9, 17, 64, 11, 19, P_WALNUT_DEEP, 'wood');
    paintBox(g, 60, 9, 34, 64, 11, 36, P_WALNUT_DEEP, 'wood');

    // Large dark-bristle buffing brush resting on right caddy (Z = 18..27)
    paintBox(g, 61, 14, 18, 64, 16, 26, P_BRISTLE_DARK, 'wood');
    paintBox(g, 61, 17, 18, 64, 19, 26, P_WALNUT_WARM, 'wood');
    paintBox(g, 62, 20, 20, 63, 21, 24, P_BEECH, 'wood');
    // Long-handled cream-bristle dauber brush standing upright in right caddy (Z = 30..34, Y = 14..30)
    paintBox(g, 61, 14, 30, 64, 17, 34, P_BRISTLE_CREAM, 'wood');
    paintBox(g, 62, 18, 31, 63, 29, 33, P_BEECH, 'wood');
    paintBox(g, 62, 28, 31, 63, 29, 33, P_BRASS_BRIGHT, 'metal');

    // =========================================================================
    // 6. CORNER BRASS STREET WORK LANTERN (X = 54..61, Z = 13..20, Y = 26..51)
    // =========================================================================
    // Heavy bolted brass base plate & forged-iron vertical lamp post
    paintBox(g, 55, 26, 14, 60, 27, 19, P_BRASS_DARK, 'metal');
    paintBox(g, 57, 28, 16, 58, 49, 17, P_IRON_DARK, 'metal');
    // Gooseneck arm extending forward-left over the bootrest
    paintBox(g, 55, 48, 16, 58, 49, 17, P_IRON_DARK, 'metal');
    paintBox(g, 54, 46, 16, 56, 48, 17, P_BRASS_MID, 'metal');
    // Brass lantern cap, corner cage bars & bright 4x6x4 emissive_glow core (visible Front/Back/Side Night!)
    paintBox(g, 53, 44, 14, 58, 45, 19, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 53, 37, 14, 58, 37, 19, P_BRASS_DARK, 'metal');
    paintBox(g, 54, 38, 15, 57, 43, 18, P_AMBER_LAMP, 'emissive_glow');
    // Four dark iron lantern corner mullions
    for (const lx of [53, 58]) {
        for (const lz of [14, 19]) {
            paintBox(g, lx, 38, lz, lx, 43, lz, P_IRON_DARK, 'metal');
        }
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const drawerGrid = buildPolishDrawerGrid();
    const waxLidGrid = buildWaxLidGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(drawerGrid, DRAWER_NODE);
    effectiveCtx?.inspectGrid?.(waxLidGrid, WAXLID_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.62,
        metalness: 0.34,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic assemblies (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, DRAWER_NODE, drawerGrid, [wx(35.5), wy(6), wz(39)], [wx(35.5), wy(10), wz(40)], lodLevel);
    attachKineticChild(handle, WAXLID_NODE, waxLidGrid, [wx(16), wy(25.5), wz(25)], [wx(16), wy(25.5), wz(18)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
