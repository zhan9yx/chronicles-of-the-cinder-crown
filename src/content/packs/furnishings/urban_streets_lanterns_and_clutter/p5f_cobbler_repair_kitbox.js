/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_cobbler_repair_kitbox.js
 * Phase 5 (Wave P5B03) Furnishing/Workbench Upgrade:
 * `c10_urb_cobbler_repair_kitbox` (修鞋小木箱 / Street Cobbler Tool & Last Box).
 * Pack: `pack_c10_urban_streets_lanterns_and_clutter`.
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

export const entryId = 'c10_urb_cobbler_repair_kitbox';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_urb_cobbler_repair_kitbox',
    name: '修鞋小木箱',
    nameEn: 'Street Cobbler Tool & Last Box',
    lore: '带提把的多屉槐木工具箱配铸铁修鞋脚铁砧与矮马扎，箱顶整齐摆放黄铜鞋钉碟、蜡线团、皮锤与棕毛刷。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    interactionActionId: 'mend_boots_at_cobbler_stand',
    tags: Object.freeze(['furnishing', 'urban', 'cobbler', 'workbench', 'artisan']),
});

const VS = 0.012;
const GRID_W = 68;
const GRID_H = 56;
const GRID_D = 54;

// Exact occupied footprint envelope: X = 4..63 (0.72m), Z = 5..48 (0.528m)
const ENV_X0 = 4;
const ENV_X1 = 63;
const ENV_Z0 = 5;
const ENV_Z1 = 48;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 34.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DRAWER_NODE = 'cobbler_thread_drawer';
const LID_NODE = 'cobbler_top_flap_lid';

const PALETTE = Object.freeze({
    bluestoneDark: 0x3b414a,
    cobbleMid: 0x5d646e,
    cobbleLight: 0x7a828e,
    cobbleJoint: 0x2c3038,
    woodDark: 0x52341c,
    elmWood: 0x875833,
    beechWood: 0xb07d4c,
    ashWood: 0xc9a373,
    canvasCream: 0xe2d6bc,
    canvasShade: 0xc7b99b,
    ironDark: 0x22262e,
    ironMid: 0x454d5c,
    steelBright: 0x9aa4b5,
    brassGold: 0xe3b244,
    brassDeep: 0x946b1e,
    leatherBrown: 0x7a4224,
    leatherLight: 0x9e5932,
    leatherBlack: 0x241c1a,
    spoolIndigo: 0x38668c,
    spoolCrimson: 0xa6442e,
    spoolSaffron: 0xd9a13b,
    amberGlow: 0xffcf70,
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
    shortName: 'cobbler_repair_kitbox',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.36, y: 0, z: -0.264 }),
        max: Object.freeze({ x: 0.36, y: 0.636, z: 0.264 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'workbench_anvil',
    interactionType: 'mend_boots_at_cobbler_stand',
    wallAffinity: true,
    surfaceTopY: wy(27),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(15), z: wz(29), hx: 0.08, hz: 0.12 }),
    ]),
    storageProfile: Object.freeze({
        kind: 'cobbler_drawer_kit',
        slots: 4,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_shoe_last', '铸铁修鞋脚铁砧', [wx(50), 0, wz(54)], [wx(50), wy(35), wz(36)], [wx(50), 0, wz(58)]),
        makeSocket('sock_cobbler_stool', '矮木马扎工座', [wx(49), 0, wz(2)], [wx(49), wy(23), wz(15)], [wx(49), 0, wz(-2)]),
        makeSocket('sock_thread_drawer', '下层蜡线与鞋钉抽屉', [wx(23), 0, wz(54)], [wx(23), wy(11), wz(42)], [wx(23), 0, wz(58)], DRAWER_NODE),
        makeSocket('sock_top_lid', '槐木翻盖工具箱盖', [wx(15), 0, wz(54)], [wx(15), wy(27), wz(29)], [wx(15), 0, wz(58)], LID_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DRAWER_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 0, 1]),
        distance: 0.11,
        pivot: Object.freeze([wx(23), wy(11), wz(36.5)]),
    }),
    Object.freeze({
        node: LID_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        angle: -1.15,
        pivot: Object.freeze([wx(14.5), wy(27.5), wz(17.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_cobbler_last',
            kind: 'station',
            domain: 'leatherworking',
            socket: 'sock_shoe_last',
            at: Object.freeze([wx(50), wy(35), wz(36)]),
        }),
        Object.freeze({
            id: 'seat_cobbler_stool',
            kind: 'seat',
            socket: 'sock_cobbler_stool',
            at: Object.freeze([wx(49), wy(23), wz(15)]),
        }),
        Object.freeze({
            id: 'storage_thread_drawer',
            kind: 'storage',
            slots: 4,
            accepts: Object.freeze(['leather', 'thread', 'tool', 'dye']),
            socket: 'sock_thread_drawer',
            node: DRAWER_NODE,
            at: Object.freeze([wx(23), wy(11), wz(42)]),
        }),
        Object.freeze({
            id: 'control_top_flap_lid',
            kind: 'control',
            socket: 'sock_top_lid',
            node: LID_NODE,
            at: Object.freeze([wx(14.5), wy(27.5), wz(29)]),
        }),
    ]),
});

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function cobbleTone(x, y, z) {
    if (y === 4 && ((x % 7 === 0) || (z % 6 === 0))) return PALETTE.cobbleJoint;
    const n = hash3(x, y, z);
    if (n < 0.34) return PALETTE.bluestoneDark;
    if (n > 0.7) return PALETTE.cobbleLight;
    return PALETTE.cobbleMid;
}

function woodTone(x, y, z) {
    if (((x + y * 2) % 5) === 0) return PALETTE.woodDark;
    return hash3(x, y, z) > 0.6 ? PALETTE.beechWood : PALETTE.elmWood;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = 'default') {
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof colorOrFn === 'function';
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                const baseHex = isFn ? colorOrFn(x, y, z) : colorOrFn;
                const col = paint(surface, baseHex)(x, y, z);
                g.set(x, y, z, col, matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    g.clearBox(
        Math.max(0, Math.floor(Math.min(x0, x1))),
        Math.max(0, Math.floor(Math.min(y0, y1))),
        Math.max(0, Math.floor(Math.min(z0, z1))),
        Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1))),
        Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1))),
        Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1))),
    );
}

function paintLine(g, p0, p1, radius, surface, hex, matKey = 'default') {
    const steps = Math.max(10, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 2.5));
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = Math.round(p0[0] + (p1[0] - p0[0]) * t);
        const cy = Math.round(p0[1] + (p1[1] - p0[1]) * t);
        const cz = Math.round(p0[2] + (p1[2] - p0[2]) * t);
        paintBox(g, cx - radius, cy - radius, cz - radius, cx + radius, cy + radius, cz + radius, surface, hex, matKey);
    }
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Grounded Bluestone Street Cobbler Work Mat (exact envelope X=4..63, Z=5..48, y=0..4)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 3, ENV_Z1, 'ashlar', PALETTE.bluestoneDark, 'default');
    paintBox(g, ENV_X0 + 2, 4, ENV_Z0 + 2, ENV_X1 - 2, 4, ENV_Z1 - 2, 'ashlar', cobbleTone, 'default');

    // 2. Left: Multi-Drawer Locust-Wood Carry Toolbox (X=8..38, Z=16..42, y=5..26)
    paintBox(g, 8, 5, 16, 38, 26, 42, 'timber', woodTone, 'default');
    // Brass corner protection brackets
    for (const bx of [8, 36]) {
        for (const bz of [16, 40]) {
            paintBox(g, bx, 5, bz, bx + 2, 26, bz + 2, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }
    // Upper recessed drawer face & brass pull knob on +Z front (y=17..23)
    paintBox(g, 12, 17, 42, 34, 23, 42, 'timber', PALETTE.woodDark, 'default');
    paintBox(g, 22, 19, 43, 24, 21, 44, 'metal', PALETTE.brassGold, 'forged_metal');

    // Lower drawer cavity hollowed out for kinetic DRAWER_NODE (x=11..35, y=7..15, z=30..42)
    clearBox(g, 11, 7, 30, 35, 15, 42);

    // Recessed right tool tray on top of box (x=26..36, y=24..26, z=19..39)
    clearBox(g, 26, 24, 19, 36, 26, 39);
    // Brass hobnail dish, steel cobbler hammer & leather bristle brush inside tray
    paintBox(g, 29, 24, 21, 33, 26, 25, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 30, 25, 22, 32, 26, 24, 'metal', PALETTE.steelBright, 'forged_metal');
    paintBox(g, 27, 24, 28, 29, 25, 38, 'timber', PALETTE.ashWood, 'default');
    paintBox(g, 26, 24, 27, 30, 27, 30, 'metal', PALETTE.steelBright, 'forged_metal');
    paintBox(g, 32, 24, 30, 35, 27, 38, 'timber', PALETTE.leatherBrown, 'default');

    // Arched Dark-Oak Carry Handle Bar over Toolbox Center (x=22..24, y=27..44, z=17..41)
    paintBox(g, 22, 27, 17, 24, 43, 19, 'timber', PALETTE.woodDark, 'default');
    paintBox(g, 22, 27, 39, 24, 43, 41, 'timber', PALETTE.woodDark, 'default');
    paintBox(g, 21, 41, 17, 25, 44, 41, 'timber', PALETTE.ashWood, 'default');
    paintBox(g, 21, 41, 27, 25, 44, 31, 'metal', PALETTE.brassDeep, 'forged_metal');

    // Grounded Tiny Brass Cobbler Bench Candle-Lamp at Rear-Left Corner (emissive_glow 2x3x2)
    paintBox(g, 10, 27, 18, 13, 28, 21, 'metal', PALETTE.brassDeep, 'forged_metal');
    paintBox(g, 11, 29, 19, 12, 31, 20, 'plaster', PALETTE.amberGlow, 'emissive_glow');
    paintBox(g, 10, 32, 18, 13, 33, 21, 'metal', PALETTE.brassGold, 'forged_metal');

    // 3. Rear-Right: Low X-Frame Folding Wooden Cobbler Stool (X=41..59, Z=8..23, y=5..24)
    paintLine(g, [42, 6, 9], [58, 21, 9], 1, 'timber', PALETTE.beechWood);
    paintLine(g, [58, 6, 9], [42, 21, 9], 1, 'timber', PALETTE.beechWood);
    paintLine(g, [42, 6, 22], [58, 21, 22], 1, 'timber', PALETTE.beechWood);
    paintLine(g, [58, 6, 22], [42, 21, 22], 1, 'timber', PALETTE.beechWood);
    // Horizontal crossbars & top rails
    paintBox(g, 41, 21, 8, 59, 23, 10, 'timber', PALETTE.woodDark, 'default');
    paintBox(g, 41, 21, 21, 59, 23, 23, 'timber', PALETTE.woodDark, 'default');
    paintBox(g, 49, 13, 9, 51, 14, 22, 'metal', PALETTE.ironDark, 'forged_metal');
    // Taut hard-voxel woven cream canvas seat
    for (let x = 42; x <= 58; x++) {
        const sag = Math.round(Math.sin(((x - 42) / 16) * Math.PI) * 1.4);
        paintBox(g, x, 22 - sag, 10, x, 23 - sag, 21, 'plaster', ((x & 1) === 0 ? PALETTE.canvasCream : PALETTE.canvasShade), 'default');
    }

    // 4. Front-Right: Cast-Iron Cobbler's Shoe-Last Anvil & Inverted Resoled Leather Boot (cx=50, cz=35)
    // Heavy cast-iron stepped base & shaft (y=5..32)
    paintBox(g, 44, 5, 29, 56, 8, 41, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 46, 9, 31, 54, 12, 39, 'metal', PALETTE.ironMid, 'forged_metal');
    paintBox(g, 48, 13, 33, 52, 32, 37, 'metal', PALETTE.ironDark, 'forged_metal');
    // Secondary side heel-last branch arm
    paintLine(g, [49, 21, 35], [43, 27, 35], 1, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 40, 27, 33, 45, 29, 37, 'metal', PALETTE.ironMid, 'forged_metal');
    // Inverted brown leather ankle boot fitted onto main top iron last (y=32..51)
    paintBox(g, 46, 32, 31, 54, 44, 39, 'timber', PALETTE.leatherBrown, 'default');
    paintBox(g, 46, 42, 30, 60, 48, 40, 'timber', PALETTE.leatherLight, 'default');
    // Upturned black leather sole studded with gleaming brass hobnails (y=49..52)
    paintBox(g, 45, 49, 30, 61, 50, 40, 'metal', PALETTE.leatherBlack, 'default');
    for (let nx = 47; nx <= 59; nx += 3) {
        paintBox(g, nx, 51, 32, nx, 51, 32, 'metal', PALETTE.brassGold, 'forged_metal');
        paintBox(g, nx, 51, 38, nx, 51, 38, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    return g;
}

function buildThreadDrawerGrid() {
    // 24 x 8 x 14 wooden drawer packed with colorful waxed-thread spools & brass tacks
    const g = new VoxelCraftGrid(24, 8, 14, { voxelSizeMeters: VS });
    paintBox(g, 0, 0, 0, 23, 7, 13, 'timber', PALETTE.beechWood, 'default');
    clearBox(g, 2, 2, 2, 21, 7, 11);
    // Front brass handle pull on +Z face
    paintBox(g, 10, 3, 13, 13, 5, 13, 'metal', PALETTE.brassGold, 'forged_metal');
    // 4 Waxed thread spools & brass tack cup seated inside drawer
    paintBox(g, 4, 2, 4, 6, 6, 8, 'tile', PALETTE.spoolIndigo, 'default');
    paintBox(g, 9, 2, 4, 11, 6, 8, 'tile', PALETTE.spoolCrimson, 'default');
    paintBox(g, 14, 2, 4, 16, 6, 8, 'tile', PALETTE.spoolSaffron, 'default');
    paintBox(g, 18, 2, 4, 20, 5, 8, 'metal', PALETTE.brassGold, 'forged_metal');
    return g;
}

function buildTopFlapLidGrid() {
    // 12 x 3 x 24 beechwood work-lid hinged at its rear edge (z=0..1)
    const g = new VoxelCraftGrid(12, 3, 24, { voxelSizeMeters: VS });
    paintBox(g, 0, 0, 0, 11, 1, 23, 'timber', PALETTE.beechWood, 'default');
    paintBox(g, 0, 1, 0, 11, 2, 1, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 4, 2, 21, 7, 2, 22, 'metal', PALETTE.brassDeep, 'forged_metal');
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.65,
        metalness: 0.3,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    const [sx, sy, sz] = shiftLocal;
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 0; i < pos.length; i += 3) {
                pos[i] -= sx;
                pos[i + 1] -= sy;
                pos[i + 2] -= sz;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.x = +(buf.bounds.min.x - sx).toFixed(5);
            buf.bounds.max.x = +(buf.bounds.max.x - sx).toFixed(5);
            buf.bounds.min.y = +(buf.bounds.min.y - sy).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y - sy).toFixed(5);
            buf.bounds.min.z = +(buf.bounds.min.z - sz).toFixed(5);
            buf.bounds.max.z = +(buf.bounds.max.z - sz).toFixed(5);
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

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const drawerGrid = buildThreadDrawerGrid();
    const lidGrid = buildTopFlapLidGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(drawerGrid, DRAWER_NODE);
    effectiveCtx?.inspectGrid?.(lidGrid, LID_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.74,
        metalness: 0.28,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Pivot-centered kinetic attachments (ZERO double offset)
    attachKineticChild(handle, DRAWER_NODE, drawerGrid, [wx(23), wy(11), wz(38.5)], [0, +(4.0 * VS).toFixed(5), 0], lodLevel);
    attachKineticChild(handle, LID_NODE, lidGrid, [wx(14.5), wy(27.5), wz(17.5)], [0, +(1.0 * VS).toFixed(5), +(-11.5 * VS).toFixed(5)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
