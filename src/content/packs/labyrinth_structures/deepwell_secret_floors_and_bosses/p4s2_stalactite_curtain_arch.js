/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_stalactite_curtain_arch.js
 * Phase 4 (Wave P4B35) Building Upgrade:
 * `c9_dws_str_stalactite_curtain_arch` (钟乳石帘秘拱 / Stalactite Curtain Arch Pavilion).
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_stalactite_curtain_arch';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_str_stalactite_curtain_arch',
    name: '钟乳石帘秘拱',
    nameEn: 'Stalactite Drapery Hidden Archway',
    lore: '密集钙化钟乳石柱交错遮掩的天然溶洞矮拱，敲碎两根中空薄壁石笋即可容小队弯腰钻入晶窟侧厅。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_stalactite_arch',
    tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'karst_arch', 'hidden_alcove']),
});

const VS = 0.1;
const GRID_W = 112;
const GRID_H = 102;
const GRID_D = 96;

// Exact occupied footprint envelope: X = 10..101 (9.2m), Z = 10..85 (7.6m)
const ENV_X0 = 10;
const ENV_X1 = 101;
const ENV_Z0 = 10;
const ENV_Z1 = 85;
const BODY_X0 = 22;
const BODY_X1 = 89;
const BODY_Z0 = 20;
const BODY_Z1 = 75;
const GRADE = 0;
const FLOOR1 = 4;
const PLATE = 44;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 48.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const CHANDELIER_NODE = 'curtain_crystal_chandelier';
const LANTERN_NODE = 'curtain_front_lantern_west';
const SPINNER_NODE = 'curtain_ridge_wind_spinner';

const PALETTE = Object.freeze({
    karstDark: 0x5c574d,
    karstMid: 0x827b6d,
    karstLight: 0xa8a08f,
    karstCream: 0xc9c0ad,
    karstJoint: 0x454139,
    dripStone: 0xb5aa94,
    mossAccent: 0x4b6953,
    bronzeDark: 0x5e4731,
    bronzeMid: 0x8f6e44,
    bronzeBright: 0xc49c52,
    ironDark: 0x2b2f36,
    ironMid: 0x424852,
    slateCap: 0x434a54,
    slateLight: 0x5d6673,
    drapeTeal: 0x3b6e6c,
    drapeOchre: 0x8c6b3e,
    crystalGlow: 0x9de6f5,
    amberLamp: 0xffbf59,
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
    shortName: 'stalactite_curtain_arch',
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: Object.freeze([BODY_X0, BODY_X1, BODY_Z0, BODY_Z1]),
    minY: 0,
});

export const facadePlan = Object.freeze({
    a: BODY_X0,
    b: BODY_X1,
    c: BODY_Z0,
    d: BODY_Z1,
    grade: GRADE,
    plate: PLATE,
    voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([Number(((PLATE - FLOOR1) * VS).toFixed(4))]),
    door: Object.freeze({
        x: wx(55.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((22 * VS).toFixed(4)),
        heightMeters: Number((26 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'stalactite_curtain_gallery',
            name: '钟乳石帘穹廊厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(BODY_X0 + 4),
                maxX: wx(BODY_X1 - 4),
                minZ: wz(BODY_Z0 + 4),
                maxZ: wz(BODY_Z1 - 4),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_stalactite_arch',
    storageProfile: Object.freeze({
        kind: 'karst_expedition_chest',
        slots: 14,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_curtain_portal', '南侧钟乳石帘秘拱门', [wx(55.5), wy(FLOOR1), wz(82)], [wx(55.5), wy(FLOOR1), wz(75)], [wx(55.5), wy(FLOOR1), wz(66)]),
        makeSocket('sock_survey_table', '厅内勘探石案', [wx(55.5), wy(FLOOR1), wz(44)], [wx(55.5), wy(11), wz(35)], [wx(55.5), wy(FLOOR1), wz(47)]),
        makeSocket('sock_drip_basin', '西侧石灰岩接水滴池', [wx(14), wy(FLOOR1), wz(47.5)], [wx(16), wy(5.5), wz(47.5)], [wx(13), wy(FLOOR1), wz(50)]),
        makeSocket('sock_alcove_bench', '东龛溶岩歇脚石凳', [wx(74), wy(FLOOR1), wz(47.5)], [wx(79), wy(8), wz(47.5)], [wx(72), wy(FLOOR1), wz(49)]),
        makeSocket('sock_expedition_chest', '西龛铁箍探险补给箱', [wx(36), wy(FLOOR1), wz(47.5)], [wx(31), wy(9), wz(47.5)], [wx(38), wy(FLOOR1), wz(49)]),
        makeSocket('sock_crystal_chandelier', '穹顶悬垂钟乳晶灯', [wx(55.5), wy(FLOOR1), wz(54)], [wx(55.5), wy(33), wz(47.5)], [wx(55.5), wy(FLOOR1), wz(57)], CHANDELIER_NODE),
        makeSocket('sock_front_lantern', '前檐青铜晶石风灯', [wx(36), wy(FLOOR1), wz(81)], [wx(36), wy(28), wz(78.5)], [wx(36), wy(FLOOR1), wz(83)], LANTERN_NODE),
        makeSocket('sock_ridge_spinner', '屋脊洞风测速转轮', [wx(55.5), wy(FLOOR1), wz(81)], [wx(55.5), wy(91), wz(47.5)], [wx(55.5), wy(FLOOR1), wz(83)], SPINNER_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: CHANDELIER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.14,
        speed: 1.05,
        pivot: Object.freeze([wx(55.5), wy(41), wz(47.5)]),
    }),
    Object.freeze({
        node: LANTERN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.16,
        speed: 1.25,
        pivot: Object.freeze([wx(36), wy(33.5), wz(78.5)]),
    }),
    Object.freeze({
        node: SPINNER_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.7,
        pivot: Object.freeze([wx(55.5), wy(91.5), wz(47.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_curtain_portal',
            kind: 'door',
            socket: 'sock_curtain_portal',
            at: Object.freeze([wx(55.5), wy(15), wz(75)]),
        }),
        Object.freeze({
            id: 'station_survey_table',
            kind: 'station',
            domain: 'cartography',
            socket: 'sock_survey_table',
            at: Object.freeze([wx(55.5), wy(11), wz(35)]),
        }),
        Object.freeze({
            id: 'water_karst_drip_basin',
            kind: 'water',
            socket: 'sock_drip_basin',
            at: Object.freeze([wx(15), wy(4.5), wz(47.5)]),
        }),
        Object.freeze({
            id: 'seat_alcove_bench',
            kind: 'seat',
            socket: 'sock_alcove_bench',
            at: Object.freeze([wx(79), wy(8), wz(47.5)]),
        }),
        Object.freeze({
            id: 'storage_expedition_chest',
            kind: 'storage',
            slots: 14,
            accepts: Object.freeze(['crystal', 'tool', 'map', 'ration']),
            socket: 'sock_expedition_chest',
            at: Object.freeze([wx(31), wy(9), wz(47.5)]),
        }),
        Object.freeze({
            id: 'control_crystal_chandelier',
            kind: 'control',
            socket: 'sock_crystal_chandelier',
            node: CHANDELIER_NODE,
            at: Object.freeze([wx(55.5), wy(33), wz(47.5)]),
        }),
        Object.freeze({
            id: 'control_front_lantern',
            kind: 'control',
            socket: 'sock_front_lantern',
            node: LANTERN_NODE,
            at: Object.freeze([wx(36), wy(28), wz(78.5)]),
        }),
        Object.freeze({
            id: 'control_ridge_spinner',
            kind: 'control',
            socket: 'sock_ridge_spinner',
            node: SPINNER_NODE,
            at: Object.freeze([wx(55.5), wy(91.5), wz(47.5)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // +Z Front flanking iron-mullioned windows
    Object.freeze({ position: Object.freeze([wx(32.5), wy(20), wz(73.5)]), size: Object.freeze([1.1, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9de6f5, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(78.5), wy(20), wz(73.5)]), size: Object.freeze([1.1, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9de6f5, opacity: 0.44 }),
    // -Z Rear arched windows
    Object.freeze({ position: Object.freeze([wx(36.5), wy(22), wz(21.5)]), size: Object.freeze([1.1, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd28a, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(74.5), wy(22), wz(21.5)]), size: Object.freeze([1.1, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd28a, opacity: 0.44 }),
    // -X & +X Side gallery windows
    Object.freeze({ position: Object.freeze([wx(23.5), wy(22), wz(47.5)]), size: Object.freeze([1.5, 1.2]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9de6f5, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(87.5), wy(22), wz(47.5)]), size: Object.freeze([1.5, 1.2]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9de6f5, opacity: 0.44 }),
    // Upper clerestory monitor windows (all 4 sides)
    Object.freeze({ position: Object.freeze([wx(55.5), wy(70), wz(60.5)]), size: Object.freeze([1.4, 0.75]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd28a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(55.5), wy(70), wz(34.5)]), size: Object.freeze([1.4, 0.75]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd28a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(38.5), wy(70), wz(47.5)]), size: Object.freeze([1.1, 0.75]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9de6f5, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(72.5), wy(70), wz(47.5)]), size: Object.freeze([1.1, 0.75]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9de6f5, opacity: 0.5 }),
]);

export const clothParts = Object.freeze([
    // +Z Front flanking moisture-proof expedition drapes
    Object.freeze({ position: Object.freeze([wx(42.5), wy(30), wz(76.6)]), size: Object.freeze([0.65, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.drapeTeal, pin: 'top', amplitude: 0.07, phase: 0.3 }),
    Object.freeze({ position: Object.freeze([wx(68.5), wy(30), wz(76.6)]), size: Object.freeze([0.65, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.drapeTeal, pin: 'top', amplitude: 0.07, phase: 1.7 }),
    // -Z Rear banner
    Object.freeze({ position: Object.freeze([wx(55.5), wy(31), wz(18.6)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.drapeOchre, pin: 'top', amplitude: 0.07, phase: 2.4 }),
    // +X East side expedition flags
    Object.freeze({ position: Object.freeze([wx(90.6), wy(30), wz(32)]), size: Object.freeze([0.65, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: PALETTE.drapeOchre, pin: 'top', amplitude: 0.06, phase: 1.1 }),
    Object.freeze({ position: Object.freeze([wx(90.6), wy(30), wz(63)]), size: Object.freeze([0.65, 1.4]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: PALETTE.drapeTeal, pin: 'top', amplitude: 0.06, phase: 2.9 }),
    // -X West eave drape
    Object.freeze({ position: Object.freeze([wx(20.4), wy(31), wz(32)]), size: Object.freeze([0.65, 1.4]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: PALETTE.drapeTeal, pin: 'top', amplitude: 0.06, phase: 0.8 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'karst_drip_catch_basin',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(13) - 0.05).toFixed(4)), Number((wz(32) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(17) + 0.05).toFixed(4)), Number((wz(32) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(17) + 0.05).toFixed(4)), Number((wz(63) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(13) - 0.05).toFixed(4)), Number((wz(63) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.48,
            rimY: 0.65,
            waveM: 0.025,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'west_stalactite_drip_north',
            kind: 'pour',
            source: Object.freeze([wx(16), wy(28.5), wz(41)]),
            receiver: 'karst_drip_catch_basin',
            landingXZ: Object.freeze([wx(15), wz(41)]),
            widthM: 0.14,
        }),
        Object.freeze({
            id: 'west_stalactite_drip_south',
            kind: 'pour',
            source: Object.freeze([wx(16), wy(28.5), wz(54)]),
            receiver: 'karst_drip_catch_basin',
            landingXZ: Object.freeze([wx(15), wz(54)]),
            widthM: 0.14,
        }),
    ]),
});

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function karstTone(x, y, z, mossy = false) {
    const course = (y % 4) === 0;
    const joint = ((x + (Math.floor(y / 4) & 1) * 3 + z) % 7) === 0;
    if (course || joint) return PALETTE.karstJoint;
    const n = hash3(x, y, z);
    if (mossy && n > 0.72) return PALETTE.mossAccent;
    if (n < 0.3) return PALETTE.karstDark;
    if (n > 0.75) return PALETTE.karstCream;
    if (n > 0.5) return PALETTE.karstLight;
    return PALETTE.karstMid;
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

function buildStalagmitePillar(g, cx, cz, height) {
    for (let y = 2; y <= 2 + height; y++) {
        const t = (y - 2) / height;
        const r = t < 0.35 ? 2 : (t < 0.78 ? 1 : 0);
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                if (dx * dx + dz * dz <= r * r + 1) {
                    const isRing = y === 8 || y === 15;
                    const base = isRing ? PALETTE.bronzeBright : (t > 0.65 ? PALETTE.karstCream : PALETTE.dripStone);
                    const col = paint(isRing ? 'metal' : 'ashlar', base)(cx + dx, y, cz + dz);
                    g.set(cx + dx, y, cz + dz, col, isRing ? 'forged_metal' : 'default');
                }
            }
        }
    }
}

function buildHangingStalactite(g, cx, topY, cz, len) {
    for (let dy = 0; dy < len; dy++) {
        const y = topY - dy;
        const r = dy < Math.floor(len * 0.45) ? 1 : 0;
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                if (dx * dx + dz * dz <= r * r) {
                    const col = paint('ashlar', dy > len - 3 ? PALETTE.karstCream : PALETTE.dripStone)(cx + dx, y, cz + dz);
                    g.set(cx + dx, y, cz + dz, col, 'default');
                }
            }
        }
    }
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Grounded Travertine & Karst Limestone Plinth (exact envelope X=10..101, Z=10..85, y=0..1)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 1, ENV_Z1, 'ashlar', (x, y, z) => karstTone(x, y, z, true), 'default');
    // Raised gallery terrace floor (X=18..93, Z=16..79, y=2..3)
    paintBox(g, 18, 2, 16, 93, 3, 79, 'ashlar', (x, y, z) => {
        if (y === 3 && x >= BODY_X0 && x <= BODY_X1 && z >= BODY_Z0 && z <= BODY_Z1) {
            return ((x + z) & 3) === 0 ? PALETTE.karstCream : PALETTE.karstLight;
        }
        return karstTone(x, y, z, true);
    }, 'default');

    // 4-way entry steps
    paintBox(g, 43, 2, 80, 68, 2, 83, 'ashlar', (x, y, z) => karstTone(x, y, z, true), 'default');
    paintBox(g, 45, 3, 79, 66, 3, 81, 'ashlar', PALETTE.karstCream, 'default');
    paintBox(g, 46, 2, 12, 65, 2, 15, 'ashlar', (x, y, z) => karstTone(x, y, z, true), 'default');
    paintBox(g, 94, 2, 39, 98, 2, 56, 'ashlar', (x, y, z) => karstTone(x, y, z, true), 'default');

    // 2. West Flank Dry-Carved Limestone Drip-Catch Basin (X=11..19, Z=30..65, y=2..5, ZERO baked water)
    paintBox(g, 11, 2, 30, 19, 5, 65, 'ashlar', (x, y, z) => (y === 5 ? PALETTE.karstCream : karstTone(x, y, z, true)), 'default');
    clearBox(g, 13, 2, 32, 17, 5, 63);

    // 4 Corner Stalagmite Guard Pillars on plinth corners
    buildStalagmitePillar(g, 14, 81, 20);
    buildStalagmitePillar(g, 97, 81, 20);
    buildStalagmitePillar(g, 14, 14, 20);
    buildStalagmitePillar(g, 97, 14, 20);

    // 3. Main Karst Limestone Gallery Pavilion Walls (BODY_X=22..89, BODY_Z=20..75, y=4..43)
    paintBox(g, BODY_X0, 4, BODY_Z0, BODY_X1, 41, BODY_Z1, 'ashlar', (x, y, z) => karstTone(x, y, z, y < 14), 'default');
    // Horizontal bronze reinforcement hoops (y=18..19 and y=35..36)
    paintBox(g, BODY_X0 - 1, 18, BODY_Z0 - 1, BODY_X1 + 1, 19, BODY_Z1 + 1, 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, BODY_X0 - 1, 35, BODY_Z0 - 1, BODY_X1 + 1, 36, BODY_Z1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
    // Vault cornice eave plate (y=42..43)
    paintBox(g, BODY_X0 - 2, 42, BODY_Z0 - 2, BODY_X1 + 2, 43, BODY_Z1 + 2, 'ashlar', PALETTE.karstCream, 'default');

    // Hollow main walkable vaulted gallery interior (y=4..43)
    clearBox(g, BODY_X0 + 4, 4, BODY_Z0 + 4, BODY_X1 - 4, 43, BODY_Z1 - 4);

    // 4 Corner Engaged Karst Buttresses with Bronze Bands
    const corners = [
        [20, 26, 71, 77],
        [85, 91, 71, 77],
        [20, 26, 18, 24],
        [85, 91, 18, 24],
    ];
    for (const [bx0, bx1, bz0, bz1] of corners) {
        paintBox(g, bx0, 4, bz0, bx1, 42, bz1, 'ashlar', (x, y, z) => karstTone(x, y, z, y < 16), 'default');
        paintBox(g, bx0 - 1, 18, bz0 - 1, bx1 + 1, 19, bz1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, bx0 - 1, 35, bz0 - 1, bx1 + 1, 36, bz1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // 4. +Z Main Karst Stalactite-Curtain Arched Portal (x=45..66, y=4..30, z=72..76)
    clearBox(g, 45, 4, 71, 66, 20, 77);
    for (let y = 21; y <= 31; y++) {
        const dy = y - 20;
        const span = Math.floor(Math.sqrt(Math.max(0, 11 * 11 - dy * dy)));
        if (span > 0) {
            clearBox(g, 56 - span, y, 71, 55 + span, y, 77);
        }
        const outerSpan = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dy * dy)));
        for (let sx = -outerSpan; sx <= outerSpan; sx++) {
            const r2 = sx * sx + dy * dy;
            if (r2 >= 11 * 11 && r2 <= 14 * 14) {
                const vx = 55 + sx;
                const isKey = Math.abs(sx) <= 2 && dy >= 10;
                const col = paint(isKey ? 'metal' : 'ashlar', isKey ? PALETTE.bronzeBright : PALETTE.karstCream)(vx, y, 76);
                g.set(vx, y, 76, col, isKey ? 'forged_metal' : 'default');
            }
        }
    }
    // Signature Hanging Stalactite Curtain Teeth along the +Z front eave & upper portal arch
    const frontTeeth = [
        [27, 42, 77, 9], [33, 42, 77, 7], [40, 42, 77, 10],
        [48, 42, 77, 8], [55, 42, 77, 10], [63, 42, 77, 8],
        [71, 42, 77, 10], [78, 42, 77, 7], [84, 42, 77, 9],
    ];
    for (const [tx, ty, tz, tlen] of frontTeeth) {
        buildHangingStalactite(g, tx, ty, tz, tlen);
    }
    // Flanking bronze-caged crystal wall sconces on +Z portal (emissive_glow 3x3x3)
    for (const lx of [41, 68]) {
        paintBox(g, lx, 16, 75, lx + 2, 17, 78, 'metal', PALETTE.bronzeDark, 'forged_metal');
        paintBox(g, lx, 18, 76, lx + 2, 20, 78, 'plaster', PALETTE.crystalGlow, 'emissive_glow');
        paintBox(g, lx, 21, 76, lx + 2, 22, 78, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // Front-west cantilevered bronze lantern arm for LANTERN_NODE (x=35..37, y=34..35, z=75..79)
    paintBox(g, 35, 34, 75, 37, 35, 79, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 35, 33, 78, 37, 33, 79, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // 5. Window Openings on All 4 Facades (aligned with glassPanes)
    // +Z Front flanking windows (x=27..38, 73..84, y=14..26)
    for (const [wx0, wx1] of [[27, 38], [73, 84]]) {
        clearBox(g, wx0, 14, 72, wx1, 26, 75);
        paintBox(g, wx0 - 1, 13, 75, wx1 + 1, 13, 76, 'ashlar', PALETTE.karstCream, 'default');
        paintBox(g, wx0 - 1, 27, 75, wx1 + 1, 27, 76, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }
    // -Z Rear arched windows (x=31..42, 69..80, y=16..28)
    for (const [wx0, wx1] of [[31, 42], [69, 80]]) {
        clearBox(g, wx0, 16, 20, wx1, 28, 23);
        paintBox(g, wx0 - 1, 15, 19, wx1 + 1, 15, 21, 'ashlar', PALETTE.karstCream, 'default');
        paintBox(g, wx0 - 1, 29, 19, wx1 + 1, 29, 21, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }
    // Rear central bronze-framed cyan crystal prism niche (emissive_rune 4x4x2)
    paintBox(g, 52, 18, 18, 59, 25, 20, 'metal', PALETTE.bronzeDark, 'forged_metal');
    paintBox(g, 54, 20, 18, 57, 23, 19, 'plaster', PALETTE.crystalGlow, 'emissive_rune');
    // Rear hanging stalactite curtain eaves
    for (const tx of [28, 38, 49, 62, 73, 83]) {
        buildHangingStalactite(g, tx, 42, 18, 8);
    }

    // -X West & +X East gallery windows (z=40..55, y=16..28)
    clearBox(g, 22, 16, 40, 25, 28, 55);
    paintBox(g, 21, 15, 39, 23, 15, 56, 'ashlar', PALETTE.karstCream, 'default');
    clearBox(g, 86, 16, 40, 89, 28, 55);
    paintBox(g, 88, 15, 39, 90, 15, 56, 'ashlar', PALETTE.karstCream, 'default');

    // West overhanging natural stalactite drip-spouts feeding karst_drip_catch_basin (z=41 & z=54)
    for (const sz of [41, 54]) {
        paintBox(g, 15, 36, sz - 2, 22, 41, sz + 2, 'ashlar', PALETTE.dripStone, 'default');
        buildHangingStalactite(g, 16, 36, sz, 9);
    }
    // East overhanging karst stalactite eaves
    for (const sz of [28, 41, 54, 67]) {
        buildHangingStalactite(g, 91, 42, sz, 8);
    }

    // Banner crossbars on all 4 facades
    paintBox(g, 39, 37, 75, 46, 38, 77, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 65, 37, 75, 72, 38, 77, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 51, 38, 18, 60, 39, 20, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 89, 37, 29, 91, 38, 35, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 89, 37, 60, 91, 38, 66, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 20, 38, 29, 22, 39, 35, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // 6. Stepped Slate & Karst Vault Roof + Clerestory Monitor + Stalagmite Ridge Crest (y=44..91)
    for (let s = 0; s < 10; s++) {
        const y0 = 44 + s * 2;
        const insetX = s * 2;
        const insetZ = Math.floor(s * 1.5);
        const x0 = 20 + insetX;
        const x1 = 91 - insetX;
        const z0 = 18 + insetZ;
        const z1 = 77 - insetZ;
        if (x0 >= x1 || z0 >= z1) break;
        paintBox(g, x0, y0, z0, x1, y0 + 1, z1, 'tile', (px, py, pz) => {
            if (px === x0 || px === x1 || pz === z0 || pz === z1) return PALETTE.slateLight;
            return PALETTE.slateCap;
        }, 'default');
        // Bronze transverse vault ribs
        for (const rx of [39, 55, 72]) {
            if (rx >= x0 && rx <= x1) {
                paintBox(g, rx, y0, z0, rx + 1, y0 + 1, z0 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
                paintBox(g, rx, y0, z1 - 1, rx + 1, y0 + 1, z1, 'metal', PALETTE.bronzeBright, 'forged_metal');
            }
        }
    }

    // Upper Clerestory Monitor (x=38..73, z=34..61, y=64..75)
    paintBox(g, 38, 64, 34, 73, 75, 61, 'ashlar', (x, y, z) => karstTone(x, y, z, false), 'default');
    clearBox(g, 42, 65, 38, 69, 73, 57);
    // 4-sided clerestory openings (aligned with upper glassPanes)
    clearBox(g, 48, 66, 57, 63, 73, 61);
    clearBox(g, 48, 66, 34, 63, 73, 38);
    clearBox(g, 38, 66, 42, 42, 73, 53);
    clearBox(g, 69, 66, 42, 73, 73, 53);
    // Grounded glowing amber crystal monitor core (4x5x4 on monitor floor y=64)
    paintBox(g, 54, 65, 46, 57, 71, 49, 'plaster', PALETTE.amberLamp, 'emissive_glow');

    // Stepped Slate Monitor Cap & Karst Limestone Spire Ridge (y=76..91)
    for (let s = 0; s < 5; s++) {
        const y0 = 76 + s * 2;
        const insetX = s * 3;
        const insetZ = s * 2;
        paintBox(g, 37 + insetX, y0, 33 + insetZ, 74 - insetX, y0 + 1, 62 - insetZ, 'tile', (s & 1) === 0 ? PALETTE.slateLight : PALETTE.slateCap, 'default');
    }
    // Natural stalagmite crest spires flanking central bronze anemometer pedestal
    paintBox(g, 45, 85, 46, 48, 91, 49, 'ashlar', PALETTE.karstCream, 'default');
    paintBox(g, 63, 85, 46, 66, 91, 49, 'ashlar', PALETTE.karstCream, 'default');
    paintBox(g, 52, 86, 44, 59, 89, 51, 'metal', PALETTE.bronzeDark, 'forged_metal');
    paintBox(g, 55, 90, 47, 56, 91, 48, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // 7. Interior Walkable Gallery Furnishings (all strictly grounded at y = FLOOR1 = 4)
    // Central stone survey table (x=47..64, z=32..38, y=4..10) with grounded amber crystal lamp
    paintBox(g, 48, 4, 33, 51, 9, 37, 'ashlar', PALETTE.karstDark, 'default');
    paintBox(g, 60, 4, 33, 63, 9, 37, 'ashlar', PALETTE.karstDark, 'default');
    paintBox(g, 47, 10, 32, 64, 10, 38, 'ashlar', PALETTE.karstCream, 'default');
    paintBox(g, 55, 11, 34, 56, 12, 35, 'plaster', PALETTE.amberLamp, 'emissive_glow');

    // East alcove carved travertine rest bench (x=76..82, z=41..54, y=4..8)
    paintBox(g, 77, 4, 42, 81, 7, 44, 'ashlar', PALETTE.karstDark, 'default');
    paintBox(g, 77, 4, 51, 81, 7, 53, 'ashlar', PALETTE.karstDark, 'default');
    paintBox(g, 76, 8, 41, 82, 8, 54, 'ashlar', PALETTE.karstCream, 'default');

    // West alcove iron-banded expedition supply chest (x=28..34, z=43..52, y=4..9)
    paintBox(g, 28, 4, 43, 34, 9, 52, 'timber', PALETTE.bronzeDark, 'default');
    paintBox(g, 28, 6, 43, 34, 6, 52, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 28, 9, 43, 34, 9, 52, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // Interior ceiling hanging boss for CHANDELIER_NODE (x=54..57, y=41..44, z=46..49)
    paintBox(g, 54, 41, 46, 57, 44, 49, 'metal', PALETTE.bronzeDark, 'forged_metal');

    return g;
}

function buildChandelierGrid() {
    const g = new VoxelCraftGrid(12, 12, 12, { voxelSizeMeters: VS });
    // Central iron chain & bronze hoop
    paintBox(g, 5, 5, 5, 6, 11, 6, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 2, 4, 2, 9, 5, 9, 'metal', PALETTE.bronzeBright, 'forged_metal');
    clearBox(g, 4, 4, 4, 7, 5, 7);
    // 4 hanging crystal stalactite lamp tips (2x3x2 each)
    paintBox(g, 2, 1, 5, 3, 3, 6, 'plaster', PALETTE.crystalGlow, 'emissive_glow');
    paintBox(g, 8, 1, 5, 9, 3, 6, 'plaster', PALETTE.crystalGlow, 'emissive_glow');
    paintBox(g, 5, 1, 2, 6, 3, 3, 'plaster', PALETTE.amberLamp, 'emissive_glow');
    paintBox(g, 5, 1, 8, 6, 3, 9, 'plaster', PALETTE.amberLamp, 'emissive_glow');
    return g;
}

function buildFrontLanternGrid() {
    const g = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
    paintBox(g, 2, 7, 2, 3, 9, 3, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 1, 5, 1, 4, 6, 4, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 2, 2, 2, 3, 4, 3, 'plaster', PALETTE.amberLamp, 'emissive_glow');
    paintBox(g, 1, 1, 1, 4, 1, 4, 'metal', PALETTE.bronzeDark, 'forged_metal');
    return g;
}

function buildRidgeSpinnerGrid() {
    const g = new VoxelCraftGrid(14, 10, 14, { voxelSizeMeters: VS });
    paintBox(g, 6, 1, 6, 7, 8, 7, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 6, 4, 6, 7, 5, 7, 'plaster', PALETTE.crystalGlow, 'emissive_rune');
    // 4 bronze cave-draft anemometer arms & cups
    paintBox(g, 1, 4, 6, 5, 5, 7, 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, 8, 4, 6, 12, 5, 7, 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, 6, 4, 1, 7, 5, 5, 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, 6, 4, 8, 7, 5, 12, 'metal', PALETTE.bronzeMid, 'forged_metal');
    paintBox(g, 1, 3, 6, 2, 6, 7, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 11, 3, 6, 12, 6, 7, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 6, 3, 1, 7, 6, 2, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 6, 3, 11, 7, 6, 12, 'metal', PALETTE.bronzeBright, 'forged_metal');
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.45,
        metalness: 0.68,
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
    const chandelierGrid = buildChandelierGrid();
    const lanternGrid = buildFrontLanternGrid();
    const spinnerGrid = buildRidgeSpinnerGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(chandelierGrid, CHANDELIER_NODE);
    effectiveCtx?.inspectGrid?.(lanternGrid, LANTERN_NODE);
    effectiveCtx?.inspectGrid?.(spinnerGrid, SPINNER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.24,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        clothParts,
        waterLayout,
        kineticParts,
    });

    // Pivot-centered kinetic attachments (ZERO double offset)
    attachKineticChild(handle, CHANDELIER_NODE, chandelierGrid, [wx(55.5), wy(41), wz(47.5)], +(10.5 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, LANTERN_NODE, lanternGrid, [wx(36), wy(33.5), wz(78.5)], +(8.5 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, SPINNER_NODE, spinnerGrid, [wx(55.5), wy(91.5), wz(47.5)], +(4.5 * VS).toFixed(5), lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
