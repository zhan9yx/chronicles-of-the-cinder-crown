/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_leadscrew_precision_lathe.js
 * Phase 5 (Wave P5B05) Pure-Hard-Voxel Workshop Machine Upgrade:
 * `c11_mch_leadscrew_precision_lathe` (走刀精密车床 / Leadscrew Precision Turning Lathe).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Pure deterministic hard-voxel horology & machining lathe:
 * - Twin flared cast-iron A-frame pedestal legs, swarf chip pan, and machined twin-V steel bed ways
 * - Left geared headstock with exposed brass/steel change-gear train & kinetic 3-jaw brass chuck
 * - Center cross-slide carriage with compound tool post, front leadscrew, and kinetic brass handwheel
 * - Right tailstock with steel live center, brass wheel, and rear hardwood machinist gauge tray
 * - Lower oak foot-treadle bar, pitman linkage, leather drive belt, and kinetic spoked flywheel
 * - Headstock-mounted gooseneck brass workshop task lamp with warm emissive_glow core
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_leadscrew_precision_lathe';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c11_mch_leadscrew_precision_lathe',
    name: '走刀精密车床',
    nameEn: 'Leadscrew Precision Turning Lathe',
    lore: '脚踏连杆与床头变速齿轮同步驱动主轴与黄铜丝杠，刀架沿精磨钢导轨匀速横向走刀，车削出严丝合缝的铜轴螺母。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'workbench_anvil',
    interactionActionId: 'turn_spindle_on_precision_lathe',
    tags: Object.freeze(['premises', 'workshop', 'machining', 'lathe', 'horology']),
});

const VS = 0.016;
const GRID_W = 124;
const GRID_H = 104;
const GRID_D = 58;

// Exact occupied footprint envelope: X = 6..117 (1.792m), Z = 6..51 (0.736m)
const ENV_X0 = 6;
const ENV_X1 = 117;
const ENV_Z0 = 6;
const ENV_Z1 = 51;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 62.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 29.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const CHUCK_NODE = 'lathe_spindle_chuck';
const FLYWHEEL_NODE = 'lathe_treadle_flywheel';
const HANDWHEEL_NODE = 'lathe_carriage_handwheel';

const PALETTE = Object.freeze({
    castIronDeep: 0x1e242b,
    castIronMid: 0x333c47,
    enamelGreen: 0x29423b,
    enamelDark: 0x1d302b,
    steelDark: 0x5c6673,
    steelBright: 0xaab5c4,
    steelMirror: 0xd0d9e6,
    brassDark: 0x7d5c24,
    brassMid: 0xbd8d38,
    brassBright: 0xe6b94e,
    copperAccent: 0xa85e38,
    oakDark: 0x4f3420,
    oakMid: 0x7d5536,
    walnutTray: 0x5e3b24,
    leatherBelt: 0x6b3f24,
    amberGlow: 0xffc857,
    bulbCore: 0xfff0a8,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_IRON_DEEP = paint('metal', PALETTE.castIronDeep);
const P_IRON_MID = paint('metal', PALETTE.castIronMid);
const P_ENAMEL = paint('metal', PALETTE.enamelGreen);
const P_ENAMEL_DARK = paint('metal', PALETTE.enamelDark);
const P_STEEL_DARK = paint('metal', PALETTE.steelDark);
const P_STEEL_BRIGHT = paint('metal', PALETTE.steelBright);
const P_STEEL_MIRROR = paint('metal', PALETTE.steelMirror);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_COPPER = paint('metal', PALETTE.copperAccent);
const P_OAK_DARK = paint('timber', PALETTE.oakDark);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_WALNUT = paint('timber', PALETTE.walnutTray);
const P_LEATHER = paint('fur', PALETTE.leatherBelt);
const P_AMBER_GLOW = paint('metal', PALETTE.amberGlow);
const P_BULB_CORE = paint('metal', PALETTE.bulbCore);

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
    shortName: 'leadscrew_precision_lathe',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.896, y: 0, z: -0.368 }),
        max: Object.freeze({ x: 0.896, y: 1.616, z: 0.368 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'precision_turning_lathe',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'turn_spindle_on_precision_lathe',
    surfaceTopY: wy(52),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(103), z: wz(15.5), hx: 0.14, hz: 0.06 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_lathe_operator', '车床正面走刀操作位', [wx(62), 0, wz(56)], [wx(62), wy(56), wz(41)], [wx(62), 0, wz(60)]),
        makeSocket('sock_lathe_carriage_wheel', '刀架拖板黄铜进给手轮', [wx(64), 0, wz(56)], [wx(64), wy(51), wz(43)], [wx(64), 0, wz(60)], HANDWHEEL_NODE),
        makeSocket('sock_lathe_chuck', '主轴箱三爪黄铜卡盘', [wx(40), 0, wz(54)], [wx(40), wy(64), wz(28.5)], [wx(40), 0, wz(58)], CHUCK_NODE),
        makeSocket('sock_lathe_tool_tray', '右后方胡桃木量具工具盘', [wx(103), 0, wz(2)], [wx(103), wy(52), wz(15.5)], [wx(103), 0, wz(-2)]),
        makeSocket('sock_lathe_worklamp', '床头鹅颈黄铜工坊灯', [wx(33), 0, wz(54)], [wx(33), wy(88), wz(28.5)], [wx(33), 0, wz(58)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: CHUCK_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 3.2,
        pivot: Object.freeze([wx(41), wy(64), wz(28.5)]),
    }),
    Object.freeze({
        node: FLYWHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 2.1,
        pivot: Object.freeze([wx(30), wy(21), wz(28.5)]),
    }),
    Object.freeze({
        node: HANDWHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 1.4,
        pivot: Object.freeze([wx(64), wy(51), wz(42)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'precision_lathe_station',
            kind: 'station',
            domain: 'machining',
            socket: 'sock_lathe_operator',
            at: Object.freeze([wx(62), wy(60), wz(28.5)]),
        }),
        Object.freeze({
            id: 'lathe_tool_tray_surface',
            kind: 'surface',
            socket: 'sock_lathe_tool_tray',
            at: Object.freeze([wx(103), wy(52), wz(15.5)]),
            clearanceM: Object.freeze([0.32, 0.22, 0.16]),
            accepts: Object.freeze(['brass_rod', 'clockwork_gear', 'chisel_tool']),
        }),
        Object.freeze({
            id: 'control_carriage_handwheel',
            kind: 'control',
            socket: 'sock_lathe_carriage_wheel',
            node: HANDWHEEL_NODE,
            at: Object.freeze([wx(64), wy(51), wz(43)]),
        }),
        Object.freeze({
            id: 'control_spindle_chuck',
            kind: 'control',
            socket: 'sock_lathe_chuck',
            node: CHUCK_NODE,
            at: Object.freeze([wx(41), wy(64), wz(28.5)]),
        }),
        Object.freeze({
            id: 'light_headstock_worklamp',
            kind: 'light',
            socket: 'sock_lathe_worklamp',
            at: Object.freeze([wx(33), wy(88), wz(28.5)]),
        }),
    ]),
});

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'metal') {
    const fn = typeof painterOrHex === 'function' ? painterOrHex : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.set(x, y, z, fn ? fn(x, y, z) : painterOrHex, matKey);
            }
        }
    }
}

function buildSpindleChuckGrid() {
    // 3-jaw brass chuck + stepped steel jaws + turned brass horology shaft (16x12x12)
    const sx = 16;
    const sy = 12;
    const sz = 12;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const cy = 5.5;
    const cz = 5.5;
    // Cylindrical brass chuck body (x = 0..4)
    for (let y = 0; y < sy; y++) {
        for (let z = 0; z < sz; z++) {
            const r = Math.hypot(y - cy, z - cz);
            if (r <= 5.2) {
                paintBox(sub, 0, y, z, 4, y, z, r >= 4.2 ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
            }
        }
    }
    // Three stepped steel jaws gripping workpiece (x = 5..7)
    paintBox(sub, 5, 8, 5, 7, 10, 6, P_STEEL_BRIGHT, 'metal');
    paintBox(sub, 5, 2, 2, 7, 4, 4, P_STEEL_BRIGHT, 'metal');
    paintBox(sub, 5, 2, 7, 7, 4, 9, P_STEEL_BRIGHT, 'metal');
    // Turned brass workpiece shaft extending right (x = 5..15)
    for (let x = 5; x < sx; x++) {
        const rad = (x >= 10 && x <= 13) ? 1.5 : 2.1;
        for (let y = 3; y <= 8; y++) {
            for (let z = 3; z <= 8; z++) {
                if (Math.hypot(y - cy, z - cz) <= rad) {
                    sub.set(x, y, z, (x % 2 === 0 ? P_BRASS_BRIGHT : P_COPPER)(x, y, z), 'metal');
                }
            }
        }
    }
    return sub;
}

function buildFlywheelGrid() {
    // Spoked cast-iron & brass-rimmed lower treadle flywheel (6x28x28)
    const sx = 6;
    const sy = 28;
    const sz = 28;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 13.5;
    for (let y = 0; y < sy; y++) {
        for (let z = 0; z < sz; z++) {
            const dy = y - c;
            const dz = z - c;
            const r = Math.hypot(dy, dz);
            // Outer heavy cast-iron & brass rim
            if (r >= 11.2 && r <= 13.5) {
                paintBox(sub, 1, y, z, 4, y, z, r >= 12.6 ? P_BRASS_MID : P_IRON_DEEP, 'metal');
            }
            // Central hub
            if (r <= 3.4) {
                paintBox(sub, 0, y, z, 5, y, z, P_BRASS_BRIGHT, 'metal');
            }
            // 6 radial spokes
            if (r > 3.0 && r < 11.6) {
                const ang = Math.atan2(dy, dz);
                const sector = Math.abs(((ang * 3 / Math.PI) % 1 + 1) % 1 - 0.5);
                if (sector < 0.085) {
                    paintBox(sub, 2, y, z, 3, y, z, P_IRON_MID, 'metal');
                }
            }
        }
    }
    return sub;
}

function buildHandwheelGrid() {
    // Spoked brass carriage feed handwheel with walnut crank knob (10x10x5)
    const sx = 10;
    const sy = 10;
    const sz = 5;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 4.5;
    for (let x = 0; x < sx; x++) {
        for (let y = 0; y < sy; y++) {
            const r = Math.hypot(x - c, y - c);
            if (r >= 3.4 && r <= 4.7) {
                paintBox(sub, x, y, 1, x, y, 2, P_BRASS_BRIGHT, 'metal');
            }
            if (r <= 1.6) {
                paintBox(sub, x, y, 0, x, y, 2, P_STEEL_BRIGHT, 'metal');
            }
            if (r > 1.3 && r < 3.6 && (Math.abs(x - c) < 0.9 || Math.abs(y - c) < 0.9)) {
                sub.set(x, y, 1, P_BRASS_MID(x, y, 1), 'metal');
            }
        }
    }
    // Walnut handle grip projecting forward (+Z)
    paintBox(sub, 8, 4, 2, 9, 5, 4, P_OAK_MID, 'wood');
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.68,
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
    // 1. TWIN FLARED CAST-IRON A-FRAME PEDESTAL LEGS & GROUNDED FEET (Y = 0..45)
    // =========================================================================
    for (const [lx0, lx1] of [[8, 22], [101, 115]]) {
        // Wide flared cast-iron base skids (Z = 6..51, Y = 0..4)
        paintBox(g, lx0 - 2, 0, ENV_Z0, lx1 + 2, 3, ENV_Z1, P_IRON_DEEP, 'metal');
        paintBox(g, lx0, 4, 8, lx1, 5, 49, P_IRON_MID, 'metal');
        // Brass anchor bolts on all 4 corners of each foot
        for (const bz of [7, 49]) {
            paintBox(g, lx0 - 1, 4, bz, lx0, 5, bz + 1, P_BRASS_BRIGHT, 'metal');
            paintBox(g, lx1, 4, bz, lx1 + 1, 5, bz + 1, P_BRASS_BRIGHT, 'metal');
        }
        // Tapered A-frame front & rear leg columns rising to bed underside (Y = 6..45)
        for (let y = 6; y <= 45; y++) {
            const t = (y - 6) / 39;
            const zFront = Math.round(44 - t * 10);
            const zRear = Math.round(13 + t * 10);
            paintBox(g, lx0 + 2, y, zFront - 3, lx1 - 2, y, zFront + 2, P_ENAMEL, 'metal');
            paintBox(g, lx0 + 2, y, zRear - 2, lx1 - 2, y, zRear + 3, P_ENAMEL, 'metal');
            // Recessed inner iron flange web
            if (y >= 18 && y <= 23) {
                paintBox(g, lx0 + 3, y, zRear + 3, lx1 - 3, y, zFront - 3, P_IRON_DEEP, 'metal');
            }
            if (y >= 36 && y <= 45) {
                paintBox(g, lx0 + 1, y, zRear - 1, lx1 - 1, y, zFront + 1, P_ENAMEL_DARK, 'metal');
            }
        }
    }

    // Lower horizontal steel crankshaft & wrought-iron rear stretcher bar (X = 18..105)
    paintBox(g, 18, 20, 27, 105, 22, 29, P_STEEL_DARK, 'metal');
    paintBox(g, 18, 17, 15, 105, 20, 18, P_IRON_DEEP, 'metal');
    // Oak foot-treadle bar spanning front base + forged pitman connecting rod to crankshaft
    paintBox(g, 20, 6, 43, 103, 8, 47, P_OAK_MID, 'wood');
    paintBox(g, 18, 4, 44, 21, 9, 46, P_IRON_MID, 'metal');
    paintBox(g, 102, 4, 44, 105, 9, 46, P_IRON_MID, 'metal');
    // Forged-iron pitman link rising from treadle (z=43, y=8) to crankshaft crank-throw (z=29, y=21)
    for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const y = Math.round(8 + t * 13);
        const z = Math.round(43 - t * 14);
        paintBox(g, 42, y, z, 44, y + 1, z + 1, P_IRON_MID, 'metal');
    }
    paintBox(g, 41, 19, 27, 45, 23, 30, P_BRASS_MID, 'metal'); // Crank-pin journal

    // =========================================================================
    // 2. SWARF CHIP PAN, CAST-IRON LONG BED & MACHINED TWIN-V STEEL WAYS (Y = 45..56)
    // =========================================================================
    // Deep cast-iron swarf chip-pan tray (X = 8..115, Z = 15..42, Y = 45..48)
    paintBox(g, 8, 45, 15, 115, 46, 42, P_IRON_DEEP, 'metal');
    paintBox(g, 8, 47, 15, 115, 48, 16, P_ENAMEL_DARK, 'metal');
    paintBox(g, 8, 47, 41, 115, 48, 42, P_ENAMEL_DARK, 'metal');
    paintBox(g, 8, 47, 15, 9, 48, 42, P_ENAMEL_DARK, 'metal');
    paintBox(g, 114, 47, 15, 115, 48, 42, P_ENAMEL_DARK, 'metal');
    // Scattered brass turning shavings in chip pan
    for (let sx = 46; sx <= 76; sx += 7) {
        paintBox(g, sx, 47, 25, sx + 2, 47, 31, P_BRASS_BRIGHT, 'metal');
    }

    // Cast-iron long bed beam with cross ribs (X = 12..111, Z = 20..37, Y = 48..53)
    paintBox(g, 12, 48, 20, 111, 53, 24, P_ENAMEL, 'metal');
    paintBox(g, 12, 48, 33, 111, 53, 37, P_ENAMEL, 'metal');
    for (let rx = 16; rx <= 108; rx += 12) {
        paintBox(g, rx, 48, 24, rx + 3, 52, 33, P_IRON_MID, 'metal');
    }
    // Precision-ground twin-V steel bed ways (Y = 54..56)
    paintBox(g, 12, 54, 21, 111, 55, 25, P_STEEL_BRIGHT, 'metal');
    paintBox(g, 12, 56, 22, 111, 56, 24, P_STEEL_MIRROR, 'metal');
    paintBox(g, 12, 54, 32, 111, 55, 36, P_STEEL_BRIGHT, 'metal');
    paintBox(g, 12, 56, 33, 111, 56, 35, P_STEEL_MIRROR, 'metal');

    // Full-length front machined brass leadscrew & end pillow blocks (X = 10..112, Y = 50..51, Z = 38..39)
    paintBox(g, 10, 49, 37, 14, 52, 40, P_BRASS_DARK, 'metal');
    paintBox(g, 109, 49, 37, 113, 52, 40, P_BRASS_DARK, 'metal');
    for (let x = 14; x <= 109; x++) {
        const p = (x % 2 === 0) ? P_BRASS_BRIGHT : P_BRASS_MID;
        paintBox(g, x, 50, 38, x, 51, 39, p, 'metal');
    }

    // =========================================================================
    // 3. LEFT GEARED HEADSTOCK, CHANGE GEARS & LEATHER DRIVE BELT (X = 9..36)
    // =========================================================================
    // Heavy cast-iron headstock housing (X = 14..35, Z = 20..37, Y = 56..72)
    paintBox(g, 14, 56, 20, 35, 62, 37, P_ENAMEL, 'metal');
    paintBox(g, 15, 63, 22, 20, 71, 35, P_ENAMEL, 'metal');
    paintBox(g, 30, 63, 22, 35, 71, 35, P_ENAMEL, 'metal');
    // Bronze spindle bearing caps & brass oil cups on top of headstock
    paintBox(g, 15, 72, 25, 20, 73, 32, P_BRASS_MID, 'metal');
    paintBox(g, 30, 72, 25, 35, 73, 32, P_BRASS_MID, 'metal');
    paintBox(g, 17, 74, 28, 18, 75, 29, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 32, 74, 28, 33, 75, 29, P_BRASS_BRIGHT, 'metal');
    // Stepped V-belt cone pulley inside headstock bay (X = 21..29, centered at Y=64, Z=28.5)
    for (let x = 21; x <= 29; x++) {
        const rad = x < 24 ? 5.2 : (x < 27 ? 4.2 : 3.2);
        for (let y = 58; y <= 70; y++) {
            for (let z = 23; z <= 34; z++) {
                if (Math.hypot(y - 64, z - 28.5) <= rad) {
                    g.set(x, y, z, (x % 3 === 0 ? P_STEEL_BRIGHT : P_IRON_MID)(x, y, z), 'metal');
                }
            }
        }
    }
    // Main horizontal steel spindle shaft projecting out both ends of headstock (X = 11..36)
    paintBox(g, 11, 63, 27, 36, 65, 30, P_STEEL_MIRROR, 'metal');

    // Hard-voxel leather drive belt rising from lower flywheel up to headstock pulley (X = 24..25)
    for (let y = 34; y <= 63; y++) {
        paintBox(g, 24, y, 23, 25, y, 24, P_LEATHER, 'wood');
        paintBox(g, 24, y, 33, 25, y, 34, P_LEATHER, 'wood');
    }

    // Exposed brass & steel change-gear train on outer left (-X) headstock face (X = 10..13)
    const gears = [
        { cy: 64, cz: 28.5, r: 4.5, p: P_BRASS_BRIGHT },
        { cy: 57, cz: 34.0, r: 4.0, p: P_STEEL_BRIGHT },
        { cy: 50.5, cz: 38.5, r: 3.6, p: P_BRASS_MID },
    ];
    for (const gr of gears) {
        for (let y = Math.floor(gr.cy - gr.r - 1); y <= Math.ceil(gr.cy + gr.r + 1); y++) {
            for (let z = Math.floor(gr.cz - gr.r - 1); z <= Math.ceil(gr.cz + gr.r + 1); z++) {
                const r = Math.hypot(y - gr.cy, z - gr.cz);
                if (r <= gr.r) {
                    paintBox(g, 10, y, z, 12, y, z, r < 1.5 ? P_IRON_DEEP : gr.p, 'metal');
                }
            }
        }
    }
    // Steel banjo gear-bracket arm tying change gears solidly to headstock
    paintBox(g, 12, 50, 28, 14, 64, 39, P_IRON_MID, 'metal');

    // =========================================================================
    // 4. CENTER CROSS-SLIDE CARRIAGE & COMPOUND TOOL POST (X = 55..73, Y = 47..72)
    // =========================================================================
    // Saddle straddling bed ways (Y = 56..60)
    paintBox(g, 55, 56, 19, 73, 59, 38, P_ENAMEL, 'metal');
    paintBox(g, 57, 60, 21, 71, 61, 36, P_STEEL_DARK, 'metal');
    // Front carriage apron box engaging the leadscrew (Z = 37..40, Y = 47..56)
    paintBox(g, 56, 47, 37, 72, 56, 40, P_ENAMEL_DARK, 'metal');
    paintBox(g, 58, 49, 40, 70, 54, 40, P_IRON_MID, 'metal');
    // Brass carriage lock lever & micrometer dial on apron
    paintBox(g, 69, 51, 41, 71, 53, 42, P_BRASS_BRIGHT, 'metal');
    // Cross-slide dovetail & compound tool post holding forged cutting bit (Y = 62..71)
    paintBox(g, 60, 62, 24, 68, 65, 34, P_STEEL_BRIGHT, 'metal');
    paintBox(g, 62, 66, 27, 66, 71, 31, P_IRON_DEEP, 'metal');
    paintBox(g, 63, 72, 28, 65, 73, 30, P_BRASS_BRIGHT, 'metal'); // Tool-post clamp screw
    // Forged steel cutting tool bit extending left toward the workpiece
    paintBox(g, 55, 67, 28, 62, 69, 30, P_STEEL_MIRROR, 'metal');

    // =========================================================================
    // 5. RIGHT TAILSTOCK WITH LIVE CENTER & REAR GAUGE TRAY (X = 78..113)
    // =========================================================================
    // Tailstock base & casting (X = 84..104, Z = 21..36, Y = 56..70)
    paintBox(g, 84, 56, 21, 104, 60, 36, P_ENAMEL, 'metal');
    paintBox(g, 86, 61, 24, 102, 69, 33, P_ENAMEL_DARK, 'metal');
    paintBox(g, 92, 70, 27, 96, 72, 30, P_BRASS_BRIGHT, 'metal'); // Quill lock lever
    // Precision steel tailstock quill & conical live center pointing left (X = 77..86, Y = 64, Z = 28.5)
    paintBox(g, 80, 63, 27, 86, 65, 30, P_STEEL_BRIGHT, 'metal');
    paintBox(g, 77, 64, 28, 79, 64, 29, P_STEEL_MIRROR, 'metal');
    // Right-end brass tailstock handwheel (X = 105..109, centered at Y=64, Z=28.5)
    paintBox(g, 102, 63, 27, 107, 65, 30, P_STEEL_DARK, 'metal');
    for (let y = 59; y <= 69; y++) {
        for (let z = 24; z <= 33; z++) {
            const r = Math.hypot(y - 64, z - 28.5);
            if ((r >= 3.4 && r <= 4.8) || (r < 3.6 && (Math.abs(y - 64) < 1 || Math.abs(z - 28.5) < 1))) {
                paintBox(g, 107, y, z, 108, y, z, P_BRASS_BRIGHT, 'metal');
            }
        }
    }
    paintBox(g, 109, 68, 28, 111, 69, 29, P_OAK_MID, 'wood');

    // Integrated rear-right walnut & brass machinist gauge tray (X = 94..113, Z = 11..20, Y = 48..52)
    paintBox(g, 94, 48, 11, 113, 51, 20, P_WALNUT, 'wood');
    paintBox(g, 94, 52, 11, 113, 52, 12, P_BRASS_DARK, 'metal');
    paintBox(g, 94, 52, 19, 113, 52, 20, P_BRASS_DARK, 'metal');
    paintBox(g, 94, 52, 11, 95, 52, 20, P_BRASS_DARK, 'metal');
    paintBox(g, 112, 52, 11, 113, 52, 20, P_BRASS_DARK, 'metal');

    // =========================================================================
    // 6. HEADSTOCK GOOSENECK BRASS WORKSHOP TASK LAMP (BRIGHT ALL-ANGLE NIGHT!)
    // =========================================================================
    // Brass mounting boss on rear of headstock (X = 22..25, Z = 20..22, Y = 72..74)
    paintBox(g, 22, 72, 20, 25, 74, 23, P_BRASS_DARK, 'metal');
    // Curved gooseneck brass lamp arm rising to Y = 100 and curving forward over chuck (X = 33, Z = 28)
    for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const mt = 1 - t;
        const x = Math.round(mt * mt * 23 + 2 * mt * t * 23 + t * t * 34);
        const y = Math.round(mt * mt * 74 + 2 * mt * t * 102 + t * t * 96);
        const z = Math.round(mt * mt * 21 + 2 * mt * t * 23 + t * t * 28);
        paintBox(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, (i % 5 === 0) ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
    }
    // Enamelled green & brass domed workshop lamp shade (X = 29..39, Z = 23..33, Y = 91..95)
    paintBox(g, 31, 94, 25, 37, 95, 31, P_BRASS_MID, 'metal');
    paintBox(g, 29, 91, 23, 39, 93, 33, P_ENAMEL, 'metal');
    paintBox(g, 29, 91, 23, 39, 91, 23, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 29, 91, 33, 39, 91, 33, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 29, 91, 23, 29, 91, 33, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 39, 91, 23, 39, 91, 33, P_BRASS_BRIGHT, 'metal');
    // Bright 5x5x5 warm amber emissive_glow workshop bulb protruding cleanly below shade (Y = 86..90)
    // Clearly visible from Front 3/4, Back 3/4, AND Side / Night (+90°)!
    paintBox(g, 32, 86, 26, 36, 90, 30, P_AMBER_GLOW, 'emissive_glow');
    paintBox(g, 33, 87, 27, 35, 89, 29, P_BULB_CORE, 'emissive_glow');

    // Compact brass oil-sight & tailstock alignment lamp jewel on right end (X = 104..106, Y = 58..60, Z = 27..30)
    // Ensures Side / Night (+90°) has a second warm worklight accent on the tailstock end too!
    paintBox(g, 103, 57, 27, 105, 60, 30, P_AMBER_GLOW, 'emissive_glow');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const chuckGrid = buildSpindleChuckGrid();
    const flywheelGrid = buildFlywheelGrid();
    const handwheelGrid = buildHandwheelGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(chuckGrid, CHUCK_NODE);
    effectiveCtx?.inspectGrid?.(flywheelGrid, FLYWHEEL_NODE);
    effectiveCtx?.inspectGrid?.(handwheelGrid, HANDWHEEL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.48,
        metalness: 0.64,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic assemblies (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, CHUCK_NODE, chuckGrid, [wx(43), wy(58), wz(28.5)], [wx(41), wy(64), wz(28.5)], lodLevel);
    attachKineticChild(handle, FLYWHEEL_NODE, flywheelGrid, [wx(30), wy(7), wz(28.5)], [wx(30), wy(21), wz(28.5)], lodLevel);
    attachKineticChild(handle, HANDWHEEL_NODE, handwheelGrid, [wx(64), wy(46), wz(42)], [wx(64), wy(51), wz(42)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
