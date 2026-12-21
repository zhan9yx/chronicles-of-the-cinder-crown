/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_cane_iron_roller_crusher.js
 * Phase 5 (Wave P5B05) Artisan Machine Upgrade:
 * `c11_mch_cane_iron_roller_crusher` (甘蔗铁辊榨机 / Three-Roller Fluted Iron Sugarcane Crusher).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_cane_iron_roller_crusher';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c11_mch_cane_iron_roller_crusher',
    name: '甘蔗铁辊榨机',
    nameEn: 'Three-Roller Fluted Iron Sugarcane Crusher',
    lore: '三根刻槽铸铁重辊由啮合铜齿圈与侧置手摇飞轮同步带动，塞入新鲜青皮甘蔗连轧压榨，蔗汁顺倾斜紫铜集液盘汇入箍铜木桶。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    actionId: 'crush_sugarcane_in_iron_rollers',
    tags: Object.freeze(['premises', 'workshop', 'sugar_mill', 'roller_crusher', 'processing']),
});

const VS = 0.02;
const GRID_W = 76;
const GRID_H = 72;
const GRID_D = 64;

// Exact occupied footprint envelope: X = 4..71 (1.36m), Z = 4..59 (1.12m)
const ENV_X0 = 4;
const ENV_X1 = 71;
const ENV_Z0 = 4;
const ENV_Z1 = 59;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 38.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 32.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const FLYWHEEL_NODE = 'crusher_spoked_flywheel';
const GEAR_NODE = 'crusher_drive_spur_gear';

const PALETTE = Object.freeze({
    stoneDark: 0x474b52,
    stoneMid: 0x626770,
    stoneLight: 0x808690,
    stoneJoint: 0x32353b,
    woodDark: 0x472f1e,
    woodMid: 0x6e4a2e,
    woodLight: 0x946842,
    woodHandle: 0xb08454,
    ironDark: 0x252930,
    ironMid: 0x3e444f,
    ironLight: 0x5c6573,
    copperDark: 0x8c4d2e,
    copperMid: 0xb86b42,
    copperBright: 0xd98756,
    brassGold: 0xd4a442,
    brassDeep: 0x8f6b24,
    caneGreen: 0x5d823a,
    caneLight: 0x7fa652,
    caneNode: 0xb8ad5a,
    bagassePale: 0xd4c594,
    wickerMid: 0xa6814e,
    hempRope: 0xb89660,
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
    shortName: 'cane_iron_roller_crusher',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.68, y: 0, z: -0.56 }),
        max: Object.freeze({ x: 0.68, y: 1.38, z: 0.56 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'workbench_anvil',
    interactionType: 'crush_sugarcane_in_iron_rollers',
    wallAffinity: false,
    surfaceTopY: wy(30),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(35), z: wz(18), hx: 0.22, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_crusher_operator', '前侧榨汁接桶工位', [wx(35), 0, wz(68)], [wx(35), wy(20), wz(50)], [wx(35), 0, wz(72)]),
        makeSocket('sock_crusher_feed', '后侧倾斜铜槽进料台', [wx(35), 0, wz(-4)], [wx(35), wy(30), wz(16)], [wx(35), 0, wz(-8)]),
        makeSocket('sock_flywheel_crank', '右侧铸铁手摇飞轮', [wx(76), 0, wz(31)], [wx(58), wy(36), wz(31)], [wx(80), 0, wz(31)], FLYWHEEL_NODE),
        makeSocket('sock_spur_gear', '左侧黄铜啮合大齿轮', [wx(-2), 0, wz(31)], [wx(15), wy(36), wz(31)], [wx(-6), 0, wz(31)], GEAR_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: FLYWHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 1.1,
        pivot: Object.freeze([wx(56.5), wy(36), wz(31)]),
    }),
    Object.freeze({
        node: GEAR_NODE,
        mode: 'gear',
        source: FLYWHEEL_NODE,
        ratio: -1.0,
        axis: Object.freeze([1, 0, 0]),
        speed: -1.1,
        teeth: 12,
        pivot: Object.freeze([wx(15.5), wy(36), wz(31)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_cane_crusher',
            kind: 'station',
            domain: 'sugar_milling',
            socket: 'sock_crusher_operator',
            at: Object.freeze([wx(35), wy(32), wz(31)]),
        }),
        Object.freeze({
            id: 'surface_cane_feed',
            kind: 'surface',
            socket: 'sock_crusher_feed',
            at: Object.freeze([wx(35), wy(30), wz(18)]),
            clearanceM: Object.freeze([0.48, 0.28, 0.34]),
            accepts: Object.freeze(['sugar_cane', 'juice_bucket', 'bagasse_bundle', 'wooden_bucket', 'herb_bundle', 'basket']),
        }),
        Object.freeze({
            id: 'control_flywheel_crank',
            kind: 'control',
            socket: 'sock_flywheel_crank',
            node: FLYWHEEL_NODE,
            at: Object.freeze([wx(56.5), wy(36), wz(31)]),
        }),
        Object.freeze({
            id: 'control_spur_gear',
            kind: 'control',
            socket: 'sock_spur_gear',
            node: GEAR_NODE,
            at: Object.freeze([wx(15.5), wy(36), wz(31)]),
        }),
    ]),
});

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function stoneTone(x, y, z) {
    if (y === 3 && ((x % 8 === 0) || (z % 7 === 0))) return PALETTE.stoneJoint;
    const n = hash3(x, y, z);
    if (n < 0.32) return PALETTE.stoneDark;
    if (n > 0.72) return PALETTE.stoneLight;
    return PALETTE.stoneMid;
}

function woodTone(x, y, z) {
    if (((x + y * 2) % 6) === 0) return PALETTE.woodDark;
    return hash3(x, y, z) > 0.65 ? PALETTE.woodLight : PALETTE.woodMid;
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

function paintFlutedRollerX(g, x0, x1, cy, cz, radius) {
    for (let y = cy - radius; y <= cy + radius; y++) {
        for (let z = cz - radius; z <= cz + radius; z++) {
            const dist = Math.hypot(y - cy, z - cz);
            if (dist <= radius + 0.25) {
                const ang = Math.atan2(y - cy, z - cz);
                const flute = Math.sin(ang * 10) > 0.25 && dist >= radius - 0.9;
                const hex = flute ? PALETTE.ironLight : (dist < radius - 1.5 ? PALETTE.ironDark : PALETTE.ironMid);
                paintBox(g, x0, y, z, x1, y, z, 'metal', hex, 'forged_metal');
            }
        }
    }
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Workshop Dressed-Stone Floor Plinth (exact envelope X=4..71, Z=4..59, y=0..3)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 3, ENV_Z1, 'ashlar', stoneTone, 'default');

    // 2. Heavy Hardwood Bed Frame & Cast-Iron Side Cheek-Plates (X=16..54, Z=17..45, y=4..55)
    // Four sturdy hardwood corner legs & cross-sills
    for (const lx of [16, 49]) {
        for (const lz of [18, 41]) {
            paintBox(g, lx, 4, lz, lx + 4, 24, lz + 4, 'timber', woodTone, 'default');
        }
        // Longitudinal timber bed runners
        paintBox(g, lx, 6, 18, lx + 4, 10, 45, 'timber', PALETTE.woodDark, 'default');
        paintBox(g, lx, 18, 18, lx + 4, 22, 45, 'timber', woodTone, 'default');
    }
    paintBox(g, 16, 6, 18, 53, 10, 22, 'timber', PALETTE.woodDark, 'default');
    paintBox(g, 16, 6, 41, 53, 10, 45, 'timber', PALETTE.woodDark, 'default');

    // Heavy cast-iron side cheek-plates (x=18..21 and x=49..52, y=22..52, z=22..40)
    for (const cx of [18, 49]) {
        paintBox(g, cx, 22, 22, cx + 3, 52, 40, 'metal', PALETTE.ironDark, 'forged_metal');
        // Raised cast-iron bearing housings & brass bushings
        paintBox(g, cx - 1, 33, 28, cx + 4, 39, 34, 'metal', PALETTE.ironMid, 'forged_metal');
        paintBox(g, cx - 1, 35, 30, cx + 4, 37, 32, 'metal', PALETTE.brassGold, 'forged_metal');
        paintBox(g, cx - 1, 24, 24, cx + 4, 29, 38, 'metal', PALETTE.ironMid, 'forged_metal');
    }
    // Top forged-iron tension bridge & dual brass pressure hand-screws (y=51..59)
    paintBox(g, 17, 51, 28, 53, 54, 34, 'metal', PALETTE.ironMid, 'forged_metal');
    for (const sx of [23, 47]) {
        paintBox(g, sx, 55, 30, sx + 1, 59, 32, 'metal', PALETTE.brassGold, 'forged_metal');
        paintBox(g, sx - 2, 58, 30, sx + 3, 59, 32, 'metal', PALETTE.brassDeep, 'forged_metal');
    }

    // 3. Three Parallel Fluted Cast-Iron Crushing Rollers (x=22..48)
    // Upper main drive roller (cy=36, cz=31, r=4) + drive shaft extending to kinetic wheel/gear
    paintFlutedRollerX(g, 22, 48, 36, 31, 4);
    paintBox(g, 15, 35, 30, 56, 37, 32, 'metal', PALETTE.ironLight, 'forged_metal');
    // Lower rear roller (cy=26, cz=26, r=3.5)
    paintFlutedRollerX(g, 22, 48, 26, 26, 3.5);
    // Lower front roller (cy=26, cz=36, r=3.5)
    paintFlutedRollerX(g, 22, 48, 26, 36, 3.5);
    // Fixed lower meshing brass pinion gear on left cheek-plate (x=15..17, cy=26, cz=26)
    paintBox(g, 15, 23, 23, 17, 29, 29, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 15, 25, 25, 17, 27, 27, 'metal', PALETTE.ironDark, 'forged_metal');

    // 4. Rear Slanted Hammered-Copper Cane Feed Chute with Fresh Green Cane Stalks (z=10..24)
    for (let s = 0; s < 14; s++) {
        const z = 11 + s;
        const y = 32 - Math.floor(s * 0.25);
        paintBox(g, 24, y, z, 46, y + 1, z, 'metal', PALETTE.copperMid, 'forged_metal');
        paintBox(g, 24, y + 1, z, 25, y + 4, z, 'metal', PALETTE.copperBright, 'forged_metal');
        paintBox(g, 45, y + 1, z, 46, y + 4, z, 'metal', PALETTE.copperBright, 'forged_metal');
    }
    // Chute support legs grounded to stone plinth
    paintBox(g, 24, 4, 11, 26, 32, 13, 'timber', PALETTE.woodDark, 'default');
    paintBox(g, 44, 4, 11, 46, 32, 13, 'timber', PALETTE.woodDark, 'default');
    // Three segmented green sugarcane stalks feeding down the copper chute into the rollers
    for (const cx of [29, 35, 41]) {
        for (let s = 0; s < 16; s++) {
            const z = 11 + s;
            const y = 34 - Math.floor(s * 0.25);
            const hex = (s % 5 === 0) ? PALETTE.caneNode : ((cx & 1) === 0 ? PALETTE.caneLight : PALETTE.caneGreen);
            paintBox(g, cx - 1, y, z, cx + 1, y + 1, z, 'tile', hex, 'default');
        }
    }

    // 5. Slanted Hammered-Copper Juice Collection Pan & Coopered Oak Juice Bucket (pure hard voxels)
    for (let s = 0; s < 22; s++) {
        const z = 23 + s;
        const y = 21 - Math.floor(s * 0.18);
        paintBox(g, 23, y, z, 47, y + 1, z, 'metal', PALETTE.copperDark, 'forged_metal');
        paintBox(g, 23, y + 1, z, 24, y + 2, z, 'metal', PALETTE.copperBright, 'forged_metal');
        paintBox(g, 46, y + 1, z, 47, y + 2, z, 'metal', PALETTE.copperBright, 'forged_metal');
    }
    // Copper juice pouring spout lip at z=45..48
    paintBox(g, 32, 17, 45, 38, 18, 48, 'metal', PALETTE.copperBright, 'forged_metal');

    // Coopered Oak & Brass-Hooped Juice Collection Bucket (center x=35, z=51, y=4..16, dry carved solid)
    for (let y = 4; y <= 16; y++) {
        const r = y < 8 ? 5.5 : 6.2;
        for (let dz = -7; dz <= 7; dz++) {
            for (let dx = -7; dx <= 7; dx++) {
                const d = Math.hypot(dx, dz);
                if (d <= r && (y <= 6 || d >= r - 1.5)) {
                    const isHoop = y === 7 || y === 14;
                    const hex = isHoop ? PALETTE.brassGold : woodTone(35 + dx, y, 51 + dz);
                    g.set(35 + dx, y, 51 + dz, paint(isHoop ? 'metal' : 'timber', hex)(35 + dx, y, 51 + dz), isHoop ? 'forged_metal' : 'default');
                }
            }
        }
    }

    // 6. Front-Left Woven Wicker Bagasse Basket filled with Crushed Cane Fiber (X=8..22, Z=45..57, y=4..14)
    paintBox(g, 8, 4, 45, 22, 13, 57, 'timber', (x, y, z) => (((x + y + z) & 1) === 0 ? PALETTE.wickerMid : PALETTE.woodLight), 'default');
    clearBox(g, 10, 6, 47, 20, 13, 55);
    paintBox(g, 10, 6, 47, 20, 12, 55, 'plaster', (x, y, z) => (((x + z) & 2) === 0 ? PALETTE.bagassePale : PALETTE.caneNode), 'default');
    paintBox(g, 12, 13, 49, 18, 14, 53, 'plaster', PALETTE.bagassePale, 'default');

    // 7. Right-Rear Bound Bundle of Hard-Voxel Green Sugarcane Stalks in Timber Rack (X=57..69, Z=8..22, y=4..38)
    paintBox(g, 57, 4, 8, 69, 12, 22, 'timber', PALETTE.woodDark, 'default');
    clearBox(g, 59, 6, 10, 67, 12, 20);
    // 6 Tall upright segmented sugarcane stalks bound together with hemp rope
    const stalks = [[60, 12, 36], [63, 12, 39], [66, 12, 35], [60, 17, 38], [63, 17, 41], [66, 17, 37]];
    for (const [sx, sz, sh] of stalks) {
        for (let y = 6; y <= sh; y++) {
            const hex = (y % 6 === 0) ? PALETTE.caneNode : ((sx & 1) === 0 ? PALETTE.caneGreen : PALETTE.caneLight);
            paintBox(g, sx, y, sz, sx + 1, y, sz + 1, 'tile', hex, 'default');
        }
    }
    // Hemp rope binding collar around the upright cane bundle (y=22..24)
    paintBox(g, 59, 22, 11, 68, 24, 19, 'timber', PALETTE.hempRope, 'default');

    // 8. Workshop Warm-Amber Gooseneck Work-Lamp on Top-Left Frame (emissive_glow 3x3x3 >= 2x2x2)
    paintBox(g, 19, 55, 30, 20, 66, 31, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 20, 65, 30, 26, 66, 31, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 24, 63, 29, 28, 64, 33, 'metal', PALETTE.copperBright, 'forged_metal');
    paintBox(g, 25, 60, 30, 27, 62, 32, 'plaster', PALETTE.amberGlow, 'emissive_glow');

    return g;
}

function buildSpokedFlywheelGrid() {
    // 6 x 26 x 26 heavy spoked cast-iron flywheel with wooden crank handle; centered on X shaft
    const g = new VoxelCraftGrid(6, 26, 26, { voxelSizeMeters: VS });
    const c = 12.5;
    for (let y = 0; y < 26; y++) {
        for (let z = 0; z < 26; z++) {
            const r = Math.hypot(y - c, z - c);
            if (r >= 9.2 && r <= 12.2) {
                paintBox(g, 1, y, z, 3, y, z, 'metal', (r > 11.2 ? PALETTE.ironLight : PALETTE.ironDark), 'forged_metal');
            } else if (r <= 3.2) {
                paintBox(g, 0, y, z, 3, y, z, 'metal', PALETTE.brassGold, 'forged_metal');
            } else if (r < 9.5 && (Math.abs(y - c) <= 1.2 || Math.abs(z - c) <= 1.2)) {
                paintBox(g, 1, y, z, 2, y, z, 'metal', PALETTE.ironMid, 'forged_metal');
            }
        }
    }
    // Protruding wooden hand-crank grip on outer rim (+X side)
    paintBox(g, 3, 12, 22, 5, 13, 23, 'timber', PALETTE.woodHandle, 'default');
    return g;
}

function buildSpurGearGrid() {
    // 4 x 18 x 18 bronze-and-iron 12-tooth meshing spur gear; centered on X shaft
    const g = new VoxelCraftGrid(4, 18, 18, { voxelSizeMeters: VS });
    const c = 8.5;
    for (let y = 0; y < 18; y++) {
        for (let z = 0; z < 18; z++) {
            const r = Math.hypot(y - c, z - c);
            const ang = Math.atan2(y - c, z - c);
            const tooth = Math.sin(ang * 12) > 0.15;
            if (r <= 2.4) {
                paintBox(g, 1, y, z, 2, y, z, 'metal', PALETTE.ironDark, 'forged_metal');
            } else if (r <= 6.5 || (tooth && r <= 8.5)) {
                paintBox(g, 1, y, z, 2, y, z, 'metal', (r > 6.5 ? PALETTE.brassGold : PALETTE.brassDeep), 'forged_metal');
            }
        }
    }
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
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
            for (let i = 1; i < pos.length; i += 3) {
                pos[i] -= pivotLocalY;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y - pivotLocalY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y - pivotLocalY).toFixed(5);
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

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const flywheelGrid = buildSpokedFlywheelGrid();
    const gearGrid = buildSpurGearGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(flywheelGrid, FLYWHEEL_NODE);
    effectiveCtx?.inspectGrid?.(gearGrid, GEAR_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.34,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Pivot-centered kinetic attachments (ZERO double offset)
    attachKineticChild(handle, FLYWHEEL_NODE, flywheelGrid, [wx(56.5), wy(36), wz(31)], +(13.0 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, GEAR_NODE, gearGrid, [wx(15.5), wy(36), wz(31)], +(9.0 * VS).toFixed(5), lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
