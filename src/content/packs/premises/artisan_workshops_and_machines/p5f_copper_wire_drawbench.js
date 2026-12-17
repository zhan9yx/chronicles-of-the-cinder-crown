/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_copper_wire_drawbench.js
 * Phase 5 (Wave P5B05) Furnishing/Machine Upgrade:
 * `c11_mch_copper_wire_drawbench` (铜丝拉拔绞机 / Geared Capstan Copper-Wire Drawbench).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_copper_wire_drawbench';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '铜丝拉拔绞机',
    nameEn: 'Geared Capstan Copper-Wire Drawbench',
    lore: '铸铁重腿与榫卯硬橡木长条拉拔机台，左端立红铜线坯盘与多级锥孔淬硬钢拉丝模座，中段设双钢导轨与咬丝夹钳滑车，右端接齿轮减速箱、立式缠丝绞盘鼓与侧置黄铜手轮，台角附设退火炭火小炉与鹅颈工坊铜灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    tags: Object.freeze(['premises', 'workshop', 'metallurgy', 'wire_drawing', 'winch', 'phase5']),
});

const VS = 0.018; // 18mm micro-voxel
const GRID_W = 112; // 2.016m
const GRID_H = 80;  // 1.440m
const GRID_D = 50;  // 0.900m

const ENV_X0 = 8;
const ENV_X1 = 103;
const ENV_Z0 = 10;
const ENV_Z1 = 39;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 25.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const CAPSTAN_NODE = 'drawbench_capstan_drum';
const FLYWHEEL_NODE = 'drawbench_drive_flywheel';

const PAL = Object.freeze({
    oakDeep: 0x3b2617,
    oakDark: 0x523520,
    oakMid: 0x6e4a2e,
    oakWarm: 0x875d3a,
    ironDeep: 0x1c2028,
    ironCast: 0x2f3540,
    ironMid: 0x454e5d,
    steelBright: 0x828d9e,
    steelEdge: 0xa4afbf,
    copperDark: 0x8f4722,
    copperMid: 0xc46935,
    copperBright: 0xe3884d,
    brassDark: 0x9e7932,
    brassGold: 0xd6a749,
    tallowCream: 0xd9cfa8,
    emberOrange: 0xff8524,
    lampAmber: 0xffc654,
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
    shortName: 'copper_wire_drawbench',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    footprintW: 3,
    footprintD: 2,
    purchaseCostGp: 86,
    signals: Object.freeze(['station']),
    minY: 0,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'workbench_anvil',
    interactionSockets: Object.freeze([
        makeSocket('sock_c11_mch_copper_wire_drawbench_operator', '正面拉丝工位操作点', [0, 0, 0.86], [0, wy(46), 0.28], [0, 0, 0.94]),
        makeSocket('sock_c11_mch_copper_wire_drawbench_assistant', '背面铜坯与线轴托盘位', [0, 0, -0.86], [0.42, wy(44), -0.28], [0, 0, -0.94]),
        makeSocket('sock_drawbench_capstan', '右端立式缠丝绞盘鼓控制点', [wx(82), 0, 0.84], [wx(82), wy(62), wz(25)], [wx(82), 0, 0.92], CAPSTAN_NODE),
        makeSocket('sock_drawbench_flywheel', '侧置黄铜驱动手轮摇柄位', [wx(88), 0, 0.88], [wx(88), wy(46), wz(39)], [wx(88), 0, 0.96], FLYWHEEL_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: CAPSTAN_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.95,
        pivot: Object.freeze([wx(82), wy(55), wz(25)]),
    }),
    Object.freeze({
        node: FLYWHEEL_NODE,
        mode: 'gear',
        driver: CAPSTAN_NODE,
        ratio: -2.0,
        axis: Object.freeze([0, 0, 1]),
        pivot: Object.freeze([wx(88), wy(45), wz(38)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'wire_drawbench_station',
            kind: 'station',
            domain: 'metalworking',
            socket: 'sock_c11_mch_copper_wire_drawbench_operator',
            at: Object.freeze([0, wy(46), 0]),
        }),
        Object.freeze({
            id: 'spool_tray_surface',
            kind: 'surface',
            socket: 'sock_c11_mch_copper_wire_drawbench_assistant',
            at: Object.freeze([0.42, wy(44), 0]),
            clearanceM: Object.freeze([0.46, 0.28, 0.42]),
            accepts: Object.freeze(['copper_rod', 'copper_wire_spool', 'draw_plate']),
        }),
        Object.freeze({
            id: 'control_capstan_drum',
            kind: 'control',
            socket: 'sock_drawbench_capstan',
            node: CAPSTAN_NODE,
            at: Object.freeze([wx(82), wy(62), wz(25)]),
        }),
        Object.freeze({
            id: 'control_drive_flywheel',
            kind: 'control',
            socket: 'sock_drawbench_flywheel',
            node: FLYWHEEL_NODE,
            at: Object.freeze([wx(88), wy(46), wz(38)]),
        }),
        Object.freeze({
            id: 'light_workshop_gooseneck_lamp',
            kind: 'light',
            socket: 'sock_c11_mch_copper_wire_drawbench_operator',
            at: Object.freeze([wx(95), wy(71), wz(17)]),
        }),
    ]),
});

const _PAINTER_CACHE = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    return fn(x, y, z);
}

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
                const hex = fn ? fn(x, y, z) : colorOrFn;
                g.set(x, y, z, evalPaint(surface, hex, x, y, z), matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
                g.clear(x, y, z);
            }
        }
    }
}

function paintCylinderY(g, cx, y0, y1, cz, r, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + r));
    const z0 = Math.max(0, Math.floor(cz - r));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + r));
    for (let x = x0; x <= x1; x++) {
        for (let z = z0; z <= z1; z++) {
            if (Math.hypot(x - cx, z - cz) <= r) {
                for (let y = y0; y <= y1; y++) {
                    const hex = fn ? fn(x, y, z) : colorOrFn;
                    g.set(x, y, z, evalPaint(surface, hex, x, y, z), matKey);
                }
            }
        }
    }
}

function buildCapstanDrumGrid() {
    // Vertical flanged iron-and-brass capstan drum tightly wound with bright red copper wire (18 x 16 x 18)
    const sub = new VoxelCraftGrid(18, 16, 18, { voxelSizeMeters: VS });
    const c = 8.5;
    // Lower iron ratchet gear flange (y = 0..2)
    paintCylinderY(sub, c, 0, 2, c, 8.2, 'metal', (x, y, z) =>
        (Math.hypot(x - c, z - c) > 6.6 ? PAL.ironCast : PAL.brassDark),
        'metal',
    );
    // Wound copper wire coils barrel (y = 3..12, horizontal coil striations)
    paintCylinderY(sub, c, 3, 12, c, 6.4, 'metal', (x, y, z) =>
        (y & 1) === 0 ? PAL.copperBright : PAL.copperMid,
        'metal',
    );
    // Upper brass retaining flange & capstan spindle nut (y = 13..15)
    paintCylinderY(sub, c, 13, 14, c, 7.6, 'metal', PAL.brassGold, 'metal');
    paintCylinderY(sub, c, 15, 15, c, 3.0, 'metal', PAL.ironDeep, 'metal');
    return sub;
}

function buildDriveFlywheelGrid() {
    // Spoked brass & cast-iron drive flywheel with projecting oak crank handle (16 x 16 x 6)
    const sub = new VoxelCraftGrid(16, 16, 6, { voxelSizeMeters: VS });
    const c = 7.5;
    for (let x = 0; x < 16; x++) {
        for (let y = 0; y < 16; y++) {
            const dx = x - c;
            const dy = y - c;
            const r = Math.hypot(dx, dy);
            if (r <= 2.3) {
                paintBox(sub, x, y, 0, x, y, 3, 'metal', PAL.ironDeep, 'metal');
            } else if (r >= 5.6 && r <= 7.4) {
                paintBox(sub, x, y, 1, x, y, 2, 'metal', (r > 6.5 ? PAL.brassGold : PAL.ironCast), 'metal');
            } else if (r < 5.6 && (Math.abs(dx) < 0.95 || Math.abs(dy) < 0.95)) {
                paintBox(sub, x, y, 1, x, y, 2, 'metal', PAL.ironMid, 'metal');
            }
        }
    }
    // Turned oak crank handle protruding along +Z at rim top
    paintBox(sub, 7, 13, 3, 8, 14, 5, 'timber', PAL.oakWarm, 'timber');
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.45,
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

    // 1. Four Heavy Cast-Iron Pedestal Legs with Bolted Floor Flanges (y = 0..39)
    const legPairs = [[10, 16], [52, 58], [94, 100]];
    for (const [lx0, lx1] of legPairs) {
        // Flared iron floor foot plates (y = 0..2, z = 10..39)
        paintBox(g, lx0 - 1, 0, 10, lx1 + 1, 2, 17, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, lx0 - 1, 0, 32, lx1 + 1, 2, 39, 'metal', PAL.ironDeep, 'metal');
        // Brass anchor bolts at foot corners
        for (const [bx, bz] of [[lx0 - 1, 10], [lx1 + 1, 10], [lx0 - 1, 39], [lx1 + 1, 39]]) {
            g.set(bx, 2, bz, evalPaint('metal', PAL.brassGold, bx, 2, bz), 'metal');
        }
        // Sturdy twin vertical iron columns (y = 3..39)
        paintBox(g, lx0, 3, 12, lx1, 39, 16, 'metal', (x, y, z) =>
            (y % 8 === 0 ? PAL.ironDeep : PAL.ironCast),
            'metal',
        );
        paintBox(g, lx0, 3, 33, lx1, 39, 37, 'metal', (x, y, z) =>
            (y % 8 === 0 ? PAL.ironDeep : PAL.ironCast),
            'metal',
        );
        // Cross-tie cast-iron webs connecting front & rear columns
        paintBox(g, lx0 + 1, 10, 16, lx1 - 1, 13, 33, 'metal', PAL.ironMid, 'metal');
        paintBox(g, lx0 + 1, 34, 16, lx1 - 1, 38, 33, 'metal', PAL.ironCast, 'metal');
    }

    // Longitudinal oak lower cross-stretcher shelf (X = 12..98, Y = 11..13, Z = 15..34)
    paintBox(g, 12, 11, 15, 98, 13, 34, 'timber', (x, y, z) =>
        (z % 5 === 0 ? PAL.oakDeep : PAL.oakDark),
        'timber',
    );
    // Spare coiled copper wire spools & iron-bound tool chest resting on lower shelf
    paintCylinderY(g, 28, 14, 19, 24, 5.5, 'metal', (x, y, z) =>
        (y === 14 || y === 19) ? PAL.ironMid : ((y & 1) === 0 ? PAL.copperBright : PAL.copperMid),
        'metal',
    );
    paintCylinderY(g, 42, 14, 19, 25, 5.2, 'metal', (x, y, z) =>
        (y === 14 || y === 19) ? PAL.ironMid : ((y & 1) === 0 ? PAL.copperMid : PAL.copperDark),
        'metal',
    );
    paintBox(g, 66, 14, 18, 86, 22, 31, 'timber', PAL.oakMid, 'timber');
    paintBox(g, 66, 21, 18, 86, 22, 31, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 74, 18, 31, 78, 20, 32, 'metal', PAL.brassGold, 'metal');

    // 2. Heavy Mortise-and-Tenon Hard-Oak Drawbench Bed (X = 8..103, Y = 40..44, Z = 10..39)
    paintBox(g, 8, 40, 10, 103, 44, 39, 'timber', (x, y, z) => {
        const plank = Math.floor(z / 4);
        const h = hash3(Math.floor(x / 8), y, plank);
        if (z % 4 === 0) return PAL.oakDeep;
        if (h < 90) return PAL.oakDark;
        if (h < 200) return PAL.oakMid;
        return PAL.oakWarm;
    }, 'timber');
    // Riveted cast-iron apron rails along front & back bench edges (y = 39..43)
    paintBox(g, 8, 39, 10, 103, 41, 10, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 8, 39, 39, 103, 41, 39, 'metal', PAL.ironDeep, 'metal');
    for (let x = 12; x <= 100; x += 8) {
        g.set(x, 40, 10, evalPaint('metal', PAL.brassGold, x, 40, 10), 'metal');
        g.set(x, 40, 39, evalPaint('metal', PAL.brassGold, x, 40, 39), 'metal');
    }

    // 3. Left End: Copper Rod Pay-Off Reel Cradle & Multi-Hole Steel Drawplate Die Mount
    // Pay-off reel iron A-frame brackets (X = 12..24, Z = 22..36, Y = 45..58)
    paintBox(g, 13, 45, 22, 23, 47, 36, 'metal', PAL.ironCast, 'metal');
    paintBox(g, 17, 48, 22, 19, 58, 23, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 17, 48, 35, 19, 58, 36, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 17, 55, 23, 19, 57, 35, 'metal', PAL.steelBright, 'metal');
    // Raw copper rod pay-off coil mounted on axle
    for (let x = 14; x <= 22; x++) {
        for (let y = 50; y <= 62; y++) {
            const r = Math.hypot(x - 18, y - 56);
            if (r >= 2.2 && r <= 5.4) {
                paintBox(g, x, y, 25, x, y, 33, 'metal', (z) =>
                    ((x + y) & 1) === 0 ? PAL.copperBright : PAL.copperMid,
                    'metal',
                );
            }
        }
    }

    // Heavy bolted multi-hole hardened steel drawplate die stand (X = 31..36, Y = 45..61, Z = 18..32)
    paintBox(g, 31, 45, 18, 36, 48, 32, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 32, 49, 19, 35, 60, 31, 'metal', PAL.steelBright, 'metal');
    paintBox(g, 31, 60, 18, 36, 61, 32, 'metal', PAL.ironCast, 'metal');
    // Brass locking thumb-bolts atop drawplate mount
    paintBox(g, 33, 62, 20, 34, 64, 21, 'metal', PAL.brassGold, 'metal');
    paintBox(g, 33, 62, 29, 34, 64, 30, 'metal', PAL.brassGold, 'metal');
    // Recessed progressive conical die holes in steel drawplate
    for (const [dy, dz] of [[53, 22], [53, 25], [53, 28], [57, 23], [57, 27]]) {
        clearBox(g, 32, dy, dz, 35, dy, dz);
    }
    // Small copper tallow-lubricant pot right in front of drawplate (X = 27..30, Z = 33..37, Y = 45..50)
    paintCylinderY(g, 28.5, 45, 49, 35, 2.2, 'metal', PAL.copperMid, 'metal');
    paintBox(g, 28, 50, 34, 29, 50, 36, 'plaster', PAL.tallowCream, 'plaster');

    // 4. Mid-Section: Twin Machined Steel Guide Rails & Sliding Wire-Gripping Tongs Carriage
    paintBox(g, 37, 45, 20, 74, 46, 21, 'metal', PAL.steelEdge, 'metal');
    paintBox(g, 37, 45, 29, 74, 46, 30, 'metal', PAL.steelEdge, 'metal');
    // Sliding iron carriage straddling twin rails (X = 48..60, Y = 46..53, Z = 19..31)
    paintBox(g, 48, 46, 19, 60, 49, 31, 'metal', PAL.ironCast, 'metal');
    paintBox(g, 50, 50, 22, 58, 53, 28, 'metal', PAL.ironMid, 'metal');
    // Forged steel alligator clamping jaws & brass tension pin gripping wire
    paintBox(g, 45, 51, 24, 52, 54, 26, 'metal', PAL.steelBright, 'metal');
    paintBox(g, 54, 54, 24, 55, 56, 26, 'metal', PAL.brassGold, 'metal');
    // Taut gleaming red-copper wire stretched continuously from pay-off reel -> die -> tongs -> capstan drum!
    paintBox(g, 22, 53, 25, 81, 53, 25, 'metal', PAL.copperBright, 'metal');

    // 5. Right End: Cast-Iron Reduction Gearbox Housing & Exposed Meshing Gears (X = 73..94, Y = 45..54, Z = 14..35)
    paintBox(g, 73, 45, 14, 94, 54, 35, 'metal', (x, y, z) => {
        if (y === 45 || y === 54) return PAL.ironDeep;
        return (x === 73 || x === 94 || z === 14 || z === 35) ? PAL.ironCast : PAL.ironMid;
    }, 'metal');
    // Brass inspection plates & oil-cup lubricators on gearbox
    paintBox(g, 76, 48, 35, 83, 52, 36, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 76, 48, 13, 83, 52, 14, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 75, 55, 16, 77, 57, 18, 'metal', PAL.brassGold, 'metal');
    // Front horizontal steel drive shaft protruding toward flywheel (X = 87..89, Y = 44..46, Z = 35..38)
    paintBox(g, 87, 44, 35, 89, 46, 38, 'metal', PAL.steelBright, 'metal');
    // Vertical steel spindle stub for capstan drum (X = 81..83, Y = 54..56, Z = 24..26)
    paintBox(g, 81, 54, 24, 83, 56, 26, 'metal', PAL.steelBright, 'metal');

    // 6. Left-Rear Annealing Charcoal Brazier (X = 11..22, Y = 45..56, Z = 11..19, emissive_glow 4x3x4)
    paintBox(g, 11, 45, 11, 22, 50, 19, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 12, 49, 12, 21, 51, 18, 'metal', PAL.copperDark, 'metal');
    // Glowing amber-orange annealing embers (4x3x4, visible from Front, Back, and Left/Side)
    paintBox(g, 14, 50, 13, 19, 52, 17, 'tile', PAL.emberOrange, 'emissive_glow');
    // Iron corner posts supporting small brass spark hood (y = 51..56)
    paintBox(g, 11, 51, 11, 12, 55, 12, 'metal', PAL.ironCast, 'metal');
    paintBox(g, 21, 51, 11, 22, 55, 12, 'metal', PAL.ironCast, 'metal');
    paintBox(g, 11, 55, 11, 22, 56, 15, 'metal', PAL.brassDark, 'metal');

    // 7. Right-Rear Tall Brass Gooseneck Workshop Task Lamp (X = 95..102, Y = 45..76, Z = 12..20)
    // Grounded cast-iron lamp base & tall brass mast
    paintBox(g, 97, 45, 13, 102, 47, 18, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 99, 48, 15, 100, 74, 16, 'metal', PAL.brassDark, 'metal');
    // Arched gooseneck arm extending inward over gearbox (x = 93..100, y = 73..75)
    paintBox(g, 93, 74, 15, 100, 75, 16, 'metal', PAL.brassGold, 'metal');
    // Peaked brass lamp shade & warm amber 4x4x4 glowing lantern globe (y = 68..73)
    paintBox(g, 92, 72, 13, 97, 73, 18, 'metal', PAL.brassGold, 'metal');
    paintBox(g, 93, 68, 14, 96, 71, 17, 'tile', PAL.lampAmber, 'emissive_glow');
    // Slender iron guard ring under globe
    paintBox(g, 93, 67, 14, 96, 67, 17, 'metal', PAL.ironDeep, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const capstanGrid = buildCapstanDrumGrid();
    const flywheelGrid = buildDriveFlywheelGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(capstanGrid, CAPSTAN_NODE);
    effectiveCtx?.inspectGrid?.(flywheelGrid, FLYWHEEL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.68,
        metalness: 0.48,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachKineticChild(handle, CAPSTAN_NODE, capstanGrid, [wx(82), wy(55), wz(25)], [wx(82), wy(55), wz(25)], lodLevel);
    attachKineticChild(handle, FLYWHEEL_NODE, flywheelGrid, [wx(88), wy(37), wz(38)], [wx(88), wy(45), wz(38)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
