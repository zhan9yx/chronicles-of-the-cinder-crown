/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_myconid_grove_bazaar.js
 * Phase 4 (Wave P4B31) Building Upgrade:
 * `c9_dws_enc_myconid_grove_bazaar` (地底菌林小市 / Myconid Grove Underground Bazaar Pavilion).
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_myconid_grove_bazaar';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_enc_myconid_grove_bazaar',
    name: '地底菌林小市',
    nameEn: 'Subterranean Spore-Grove Barter Stallhouse',
    lore: '荧光伞菌林缓坡上由条石与硬化菌盖搭起的静谧易物石庐，蕈人药师常在此陈列抗毒干粮与夜光药膏。',
    category: 'building',
    baseClass: 'SubterraneanSparseEnclaveBase',
    buildingRole: 'labyrinth_myconid_bazaar',
    tags: Object.freeze(['labyrinth_structures', 'c9_lost_enclave', 'barter_market', 'spore_grove']),
});

const VS = 0.1;
const GRID_W = 112;
const GRID_H = 104;
const GRID_D = 112;

// Exact occupied footprint envelope: X = 10..101 (9.2m), Z = 10..101 (9.2m)
const ENV_X0 = 10;
const ENV_X1 = 101;
const ENV_Z0 = 10;
const ENV_Z1 = 101;
const BODY_X0 = 22;
const BODY_X1 = 89;
const BODY_Z0 = 22;
const BODY_Z1 = 89;
const GRADE = 0;
const FLOOR1 = 4;
const PLATE = 38;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 56.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SIGN_NODE = 'bazaar_hanging_sign';
const CHIME_NODE = 'bazaar_spore_windchime';
const VANE_NODE = 'bazaar_roof_spore_vane';

const PALETTE = Object.freeze({
    stoneDark: 0x3b4240,
    stoneMid: 0x565f5c,
    stoneLight: 0x77807c,
    stoneJoint: 0x2e3533,
    mossStone: 0x436149,
    mossBright: 0x587d59,
    fungalWoodDark: 0x4a3630,
    fungalWoodMid: 0x6b4f45,
    fungalPlaster: 0x8f8878,
    fungalStalk: 0xc2b69b,
    gillCream: 0xd9cfa8,
    capPlum: 0x5c3663,
    capPlumDark: 0x45274b,
    capTeal: 0x34696e,
    capTealBright: 0x46888d,
    capSpot: 0x8ad4cf,
    basketWicker: 0xa68353,
    driedCapRed: 0xa64b3c,
    driedCapGold: 0xc99642,
    brassGold: 0xc49c48,
    ironDark: 0x2c3238,
    sporeGlow: 0x8ae8ff,
    violetGlow: 0xc49eff,
    amberGlow: 0xffd07a,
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
    shortName: 'myconid_grove_bazaar',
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
        widthMeters: Number((20 * VS).toFixed(4)),
        heightMeters: Number((25 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'myconid_bazaar_hall',
            name: '地底菌林小市主厅',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(BODY_X0 + 3),
                maxX: wx(BODY_X1 - 3),
                minZ: wz(BODY_Z0 + 3),
                maxZ: wz(BODY_Z1 - 3),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_myconid_bazaar',
    storageProfile: Object.freeze({
        kind: 'spore_barter_crates',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_bazaar_door', '南侧石拱菌市正门', [wx(55.5), wy(FLOOR1), wz(95)], [wx(55.5), wy(FLOOR1), wz(89)], [wx(55.5), wy(FLOOR1), wz(80)]),
        makeSocket('sock_barter_counter', '蕈人药师易物长台', [wx(55.5), wy(FLOOR1), wz(52)], [wx(55.5), wy(12), wz(43)], [wx(55.5), wy(FLOOR1), wz(55)]),
        makeSocket('sock_dew_basin', '西侧菌丝净水露槽', [wx(15), wy(FLOOR1), wz(76)], [wx(15), wy(6), wz(55.5)], [wx(15), wy(FLOOR1), wz(80)]),
        makeSocket('sock_fungal_stool', '伞菌木凳客座', [wx(45), wy(FLOOR1), wz(59)], [wx(45), wy(8), wz(54)], [wx(45), wy(FLOOR1), wz(62)]),
        makeSocket('sock_supply_crates', '藤编干菌补给箱', [wx(76), wy(FLOOR1), wz(56)], [wx(81), wy(10), wz(56)], [wx(74), wy(FLOOR1), wz(58)]),
        makeSocket('sock_hanging_sign', '门廊夜光菌纹招牌', [wx(72), wy(FLOOR1), wz(95)], [wx(72), wy(27), wz(93)], [wx(72), wy(FLOOR1), wz(97)], SIGN_NODE),
        makeSocket('sock_spore_windchime', '西檐荧光孢子风铃', [wx(39), wy(FLOOR1), wz(95)], [wx(39), wy(30), wz(92)], [wx(39), wy(FLOOR1), wz(97)], CHIME_NODE),
        makeSocket('sock_roof_spore_vane', '菌盖顶风向孢子转轮', [wx(55.5), wy(FLOOR1), wz(95)], [wx(55.5), wy(93), wz(55.5)], [wx(55.5), wy(FLOOR1), wz(97)], VANE_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SIGN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.14,
        speed: 1.3,
        pivot: Object.freeze([wx(72), wy(31), wz(93)]),
    }),
    Object.freeze({
        node: CHIME_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.16,
        speed: 1.15,
        pivot: Object.freeze([wx(39), wy(34.5), wz(92.5)]),
    }),
    Object.freeze({
        node: VANE_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.65,
        pivot: Object.freeze([wx(55.5), wy(93.5), wz(55.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_bazaar_main',
            kind: 'door',
            socket: 'sock_bazaar_door',
            at: Object.freeze([wx(55.5), wy(15), wz(89)]),
        }),
        Object.freeze({
            id: 'station_barter_counter',
            kind: 'station',
            domain: 'alchemy',
            socket: 'sock_barter_counter',
            at: Object.freeze([wx(55.5), wy(12), wz(43)]),
        }),
        Object.freeze({
            id: 'water_mycelium_dew_basin',
            kind: 'water',
            socket: 'sock_dew_basin',
            at: Object.freeze([wx(15), wy(5.5), wz(55.5)]),
        }),
        Object.freeze({
            id: 'seat_fungal_stool',
            kind: 'seat',
            socket: 'sock_fungal_stool',
            at: Object.freeze([wx(45), wy(8), wz(54)]),
        }),
        Object.freeze({
            id: 'storage_spore_crates',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['herb', 'potion', 'food', 'reagent']),
            socket: 'sock_supply_crates',
            at: Object.freeze([wx(81), wy(10), wz(56)]),
        }),
        Object.freeze({
            id: 'control_hanging_sign',
            kind: 'control',
            socket: 'sock_hanging_sign',
            node: SIGN_NODE,
            at: Object.freeze([wx(72), wy(27), wz(93)]),
        }),
        Object.freeze({
            id: 'control_spore_windchime',
            kind: 'control',
            socket: 'sock_spore_windchime',
            node: CHIME_NODE,
            at: Object.freeze([wx(39), wy(30), wz(92.5)]),
        }),
        Object.freeze({
            id: 'control_roof_spore_vane',
            kind: 'control',
            socket: 'sock_roof_spore_vane',
            node: VANE_NODE,
            at: Object.freeze([wx(55.5), wy(93.5), wz(55.5)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // +Z Front flanking showcase windows
    Object.freeze({ position: Object.freeze([wx(33.5), wy(20), wz(88)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(77.5), wy(20), wz(88)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    // -Z Rear apothecary windows
    Object.freeze({ position: Object.freeze([wx(36.5), wy(22), wz(23)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8f2, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(74.5), wy(22), wz(23)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xb6e8f2, opacity: 0.44 }),
    // -X West facade windows
    Object.freeze({ position: Object.freeze([wx(23), wy(22), wz(36.5)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(23), wy(22), wz(74.5)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    // +X East facade windows
    Object.freeze({ position: Object.freeze([wx(88), wy(22), wz(36.5)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(88), wy(22), wz(74.5)]), size: Object.freeze([1.15, 1.15]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x8ae8ff, opacity: 0.44 }),
    // Clerestory cap-drum glowing vents (+Z and -Z)
    Object.freeze({ position: Object.freeze([wx(55.5), wy(70), wz(74.5)]), size: Object.freeze([1.1, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xc49eff, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(55.5), wy(70), wz(36.5)]), size: Object.freeze([1.1, 0.7]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xc49eff, opacity: 0.5 }),
]);

export const clothParts = Object.freeze([
    // +Z Front flanking fungal-guild banners
    Object.freeze({ position: Object.freeze([wx(43), wy(29), wz(90.6)]), size: Object.freeze([0.55, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b7a78, pin: 'top', amplitude: 0.07, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([wx(68), wy(29), wz(90.6)]), size: Object.freeze([0.55, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b7a78, pin: 'top', amplitude: 0.07, phase: 1.4 }),
    // +Z Front barter stall awnings
    Object.freeze({ position: Object.freeze([wx(33.5), wy(28.5), wz(92)]), size: Object.freeze([1.3, 0.65]), rotation: Object.freeze([-0.35, 0, 0]), tint: 0x4b7f7c, pin: 'top', amplitude: 0.05, phase: 0.6 }),
    Object.freeze({ position: Object.freeze([wx(77.5), wy(28.5), wz(92)]), size: Object.freeze([1.3, 0.65]), rotation: Object.freeze([-0.35, 0, 0]), tint: 0x6f4b7a, pin: 'top', amplitude: 0.05, phase: 1.9 }),
    // +X East exterior stall awning
    Object.freeze({ position: Object.freeze([wx(92), wy(21), wz(55.5)]), size: Object.freeze([1.9, 0.65]), rotation: Object.freeze([-0.35, Math.PI / 2, 0]), tint: 0x6f4b7a, pin: 'top', amplitude: 0.05, phase: 2.5 }),
    // -Z Rear apothecary pennant
    Object.freeze({ position: Object.freeze([wx(55.5), wy(30), wz(20.6)]), size: Object.freeze([0.75, 1.0]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x4b7f7c, pin: 'top', amplitude: 0.07, phase: 3.1 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'mycelium_dew_basin',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(13) - 0.05).toFixed(4)), Number((wz(40) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(17) + 0.05).toFixed(4)), Number((wz(40) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(17) + 0.05).toFixed(4)), Number((wz(71) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(13) - 0.05).toFixed(4)), Number((wz(71) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.52,
            rimY: 0.7,
            waveM: 0.02,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'mushroom_spout_dew_pour',
            kind: 'pour',
            source: Object.freeze([wx(16), wy(20.5), wz(55.5)]),
            receiver: 'mycelium_dew_basin',
            landingXZ: Object.freeze([wx(15), wz(55.5)]),
            widthM: 0.16,
        }),
    ]),
});

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function stoneTone(x, y, z, mossy = false) {
    const course = (y % 4) === 0;
    const joint = ((x + (Math.floor(y / 4) & 1) * 3 + z) % 7) === 0;
    if (course || joint) return PALETTE.stoneJoint;
    const n = hash3(x, y, z);
    if (mossy && n > 0.66) return n > 0.85 ? PALETTE.mossBright : PALETTE.mossStone;
    if (n < 0.34) return PALETTE.stoneDark;
    if (n > 0.72) return PALETTE.stoneLight;
    return PALETTE.stoneMid;
}

function woodTone(x, y, z) {
    const n = hash3(x, y, z);
    return n > 0.45 ? PALETTE.fungalWoodMid : PALETTE.fungalWoodDark;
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

function buildCornerMiniMushroom(g, cx, cz, height) {
    for (let y = 2; y <= 2 + height; y++) {
        const r = y < 6 ? 2 : 1;
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                if (dx * dx + dz * dz <= r * r + 1) {
                    const col = paint('plaster', PALETTE.fungalStalk)(cx + dx, y, cz + dz);
                    g.set(cx + dx, y, cz + dz, col, 'default');
                }
            }
        }
    }
    const capBaseY = 2 + height;
    // Bioluminescent gill core directly attached to stalk (4x2x4 >= 2x2x2)
    paintBox(g, cx - 2, capBaseY - 2, cz - 2, cx + 1, capBaseY - 1, cz + 1, 'plaster', PALETTE.sporeGlow, 'emissive_glow');
    for (let dy = 0; dy <= 4; dy++) {
        const r = Math.max(1, Math.round(4.2 * Math.cos((dy / 4.5) * Math.PI * 0.5)));
        const y = capBaseY + dy;
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                const d2 = dx * dx + dz * dz;
                if (d2 <= r * r + 1) {
                    const isSpot = dy >= 1 && dy <= 3 && ((dx + dz * 3) & 3) === 0 && d2 >= (r - 1) * (r - 1);
                    const base = isSpot ? PALETTE.capSpot : (dy < 2 ? PALETTE.capTeal : PALETTE.capPlum);
                    const col = paint('tile', base)(cx + dx, y, cz + dz);
                    g.set(cx + dx, y, cz + dz, col, 'default');
                }
            }
        }
    }
}

function buildWickerBasket(g, x0, y0, z0, x1, y1, z1, capHex) {
    paintBox(g, x0, y0, z0, x1, y1 - 1, z1, 'timber', PALETTE.basketWicker, 'default');
    paintBox(g, x0 + 1, y1, z0 + 1, x1 - 1, y1, z1 - 1, 'tile', capHex, 'default');
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Mossy Dressed-Stone Plinth (exact envelope X=10..101, Z=10..101, y=0..1)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 1, ENV_Z1, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'default');
    // Raised bazaar terrace floor (X=16..95, Z=16..95, y=2..3)
    paintBox(g, 16, 2, 16, 95, 3, 95, 'ashlar', (x, y, z) => {
        if (y === 3 && x >= BODY_X0 && x <= BODY_X1 && z >= BODY_Z0 && z <= BODY_Z1) {
            return ((x + z) & 3) === 0 ? PALETTE.stoneLight : PALETTE.stoneMid;
        }
        return stoneTone(x, y, z, true);
    }, 'default');

    // 4-way entry steps on plinth apron
    paintBox(g, 45, 2, 96, 66, 2, 99, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'default');
    paintBox(g, 47, 3, 95, 64, 3, 97, 'ashlar', PALETTE.stoneLight, 'default');
    paintBox(g, 48, 2, 12, 63, 2, 15, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'default');
    paintBox(g, 96, 2, 46, 99, 2, 65, 'ashlar', (x, y, z) => stoneTone(x, y, z, true), 'default');

    // 2. West Flank Dry-Carved Mycelium Dew-Collection Basin (X=11..19, Z=38..73, y=2..6, ZERO baked water)
    paintBox(g, 11, 2, 38, 19, 6, 73, 'ashlar', (x, y, z) => (y === 6 ? PALETTE.stoneLight : stoneTone(x, y, z, true)), 'default');
    clearBox(g, 13, 2, 40, 17, 6, 71);

    // 3. Main Bazaar Hall Walls (BODY_X0=22..BODY_X1=89, BODY_Z0=22..BODY_Z1=89, y=4..37)
    paintBox(g, BODY_X0, 4, BODY_Z0, BODY_X1, 18, BODY_Z1, 'ashlar', (x, y, z) => stoneTone(x, y, z, y < 12), 'default');
    paintBox(g, BODY_X0 - 1, 19, BODY_Z0 - 1, BODY_X1 + 1, 20, BODY_Z1 + 1, 'timber', woodTone, 'default');
    paintBox(g, BODY_X0, 21, BODY_Z0, BODY_X1, 35, BODY_Z1, 'plaster', (x, y, z) => {
        const isPost = (x <= BODY_X0 + 2 || x >= BODY_X1 - 2 || z <= BODY_Z0 + 2 || z >= BODY_Z1 - 2)
            && (((x - BODY_X0) % 11 < 2) || ((z - BODY_Z0) % 11 < 2));
        return isPost ? PALETTE.fungalWoodMid : PALETTE.fungalPlaster;
    }, 'default');
    paintBox(g, BODY_X0 - 1, 36, BODY_Z0 - 1, BODY_X1 + 1, 37, BODY_Z1 + 1, 'timber', PALETTE.fungalWoodDark, 'default');

    // Hollow main interior hall (y=4..37)
    clearBox(g, BODY_X0 + 3, 4, BODY_Z0 + 3, BODY_X1 - 3, 37, BODY_Z1 - 3);

    // Corner engaged stone buttresses on main hall
    const hallCorners = [
        [20, 25, 86, 91],
        [86, 91, 86, 91],
        [20, 25, 20, 25],
        [86, 91, 20, 25],
    ];
    for (const [bx0, bx1, bz0, bz1] of hallCorners) {
        paintBox(g, bx0, 4, bz0, bx1, 36, bz1, 'ashlar', (x, y, z) => stoneTone(x, y, z, y < 14), 'default');
        paintBox(g, bx0 - 1, 19, bz0 - 1, bx1 + 1, 20, bz1 + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 4. +Z Main Arched Entrance Portal (x=46..65, y=4..29, z=87..89)
    clearBox(g, 46, 4, 86, 65, 20, 90);
    for (let y = 21; y <= 29; y++) {
        const dy = y - 20;
        const span = Math.floor(Math.sqrt(Math.max(0, 10 * 10 - dy * dy)));
        if (span > 0) {
            clearBox(g, 56 - span, y, 86, 55 + span, y, 90);
        }
        const outerSpan = Math.floor(Math.sqrt(Math.max(0, 12.5 * 12.5 - dy * dy)));
        for (let sx = -outerSpan; sx <= outerSpan; sx++) {
            const r2 = sx * sx + dy * dy;
            if (r2 >= 10 * 10 && r2 <= 12.5 * 12.5) {
                const vx = 55 + sx;
                const isKeystone = Math.abs(sx) <= 1 && dy >= 9;
                const col = paint('ashlar', isKeystone ? PALETTE.brassGold : PALETTE.stoneLight)(vx, y, 90);
                g.set(vx, y, 90, col, isKeystone ? 'forged_metal' : 'default');
            }
        }
    }
    paintBox(g, 43, 4, 89, 45, 21, 91, 'ashlar', (x, y, z) => stoneTone(x, y, z, y < 12), 'default');
    paintBox(g, 66, 4, 89, 68, 21, 91, 'ashlar', (x, y, z) => stoneTone(x, y, z, y < 12), 'default');

    // 5. Window Openings on All 4 Facades (aligned with glassPanes)
    // +Z Front flanking barter windows (x=28..39, 72..83, y=14..25)
    for (const [wx0, wx1] of [[28, 39], [72, 83]]) {
        clearBox(g, wx0, 14, 87, wx1, 25, 89);
        paintBox(g, wx0 - 1, 12, 90, wx1 + 1, 13, 93, 'timber', woodTone, 'default');
        paintBox(g, wx0, 4, 90, wx0 + 1, 11, 92, 'timber', PALETTE.fungalWoodDark, 'default');
        paintBox(g, wx1 - 1, 4, 90, wx1, 11, 92, 'timber', PALETTE.fungalWoodDark, 'default');
        paintBox(g, wx0 - 1, 29, 89, wx1 + 1, 30, 93, 'timber', PALETTE.fungalWoodDark, 'default');
        buildWickerBasket(g, wx0 + 1, 14, 90, wx0 + 4, 16, 92, PALETTE.driedCapRed);
        buildWickerBasket(g, wx1 - 4, 14, 90, wx1 - 1, 16, 92, PALETTE.driedCapGold);
    }

    // -Z Rear apothecary windows (x=31..42, 69..80, y=16..27)
    for (const [wx0, wx1] of [[31, 42], [69, 80]]) {
        clearBox(g, wx0, 16, 22, wx1, 27, 24);
        paintBox(g, wx0 - 1, 14, 21, wx1 + 1, 15, 22, 'ashlar', PALETTE.stoneLight, 'default');
        paintBox(g, wx0 - 1, 28, 21, wx1 + 1, 29, 22, 'timber', PALETTE.fungalWoodDark, 'default');
    }
    paintBox(g, 52, 20, 20, 59, 27, 21, 'ashlar', PALETTE.stoneDark, 'default');
    paintBox(g, 54, 22, 20, 57, 25, 21, 'plaster', PALETTE.violetGlow, 'emissive_rune');
    paintBox(g, 51, 34, 20, 60, 35, 22, 'timber', PALETTE.fungalWoodDark, 'default');
    buildWickerBasket(g, 31, 4, 17, 36, 9, 21, PALETTE.driedCapGold);
    buildWickerBasket(g, 75, 4, 17, 80, 9, 21, PALETTE.driedCapRed);

    // -X West facade windows (z=31..42, 69..80, y=16..27)
    for (const [wz0, wz1] of [[31, 42], [69, 80]]) {
        clearBox(g, 22, 16, wz0, 24, 27, wz1);
        paintBox(g, 21, 14, wz0 - 1, 22, 15, wz1 + 1, 'ashlar', PALETTE.stoneLight, 'default');
        paintBox(g, 21, 28, wz0 - 1, 22, 29, wz1 + 1, 'timber', PALETTE.fungalWoodDark, 'default');
    }
    // West overhanging mushroom-cap dew spout feeding mycelium_dew_basin (x=15..22, y=20..24, z=53..58)
    paintBox(g, 17, 20, 54, 22, 22, 57, 'ashlar', PALETTE.stoneMid, 'default');
    paintBox(g, 15, 23, 53, 22, 24, 58, 'tile', PALETTE.capTeal, 'default');
    paintBox(g, 15, 21, 55, 16, 22, 56, 'plaster', PALETTE.sporeGlow, 'emissive_rune');

    // +X East facade windows (z=31..42, 69..80, y=16..27)
    for (const [wz0, wz1] of [[31, 42], [69, 80]]) {
        clearBox(g, 87, 16, wz0, 89, 27, wz1);
        paintBox(g, 89, 14, wz0 - 1, 90, 15, wz1 + 1, 'ashlar', PALETTE.stoneLight, 'default');
        paintBox(g, 89, 28, wz0 - 1, 90, 29, wz1 + 1, 'timber', PALETTE.fungalWoodDark, 'default');
    }
    // East exterior barter stall & awning beam (x=90..94, z=46..65)
    paintBox(g, 90, 11, 46, 94, 12, 65, 'timber', woodTone, 'default');
    paintBox(g, 90, 4, 47, 93, 10, 49, 'timber', PALETTE.fungalWoodDark, 'default');
    paintBox(g, 90, 4, 62, 93, 10, 64, 'timber', PALETTE.fungalWoodDark, 'default');
    paintBox(g, 89, 23, 46, 94, 24, 65, 'timber', PALETTE.fungalWoodDark, 'default');
    buildWickerBasket(g, 90, 13, 49, 93, 16, 53, PALETTE.driedCapRed);
    buildWickerBasket(g, 90, 13, 58, 93, 16, 62, PALETTE.driedCapGold);

    // 6. Front Portal Twin Spore Lanterns, Banner Crossbars & Kinetic Mounting Brackets
    for (const lx of [42, 67]) {
        paintBox(g, lx, 21, 89, lx + 2, 22, 92, 'metal', PALETTE.ironDark, 'forged_metal');
        paintBox(g, lx, 23, 90, lx + 2, 25, 92, 'plaster', PALETTE.sporeGlow, 'emissive_glow');
        paintBox(g, lx, 26, 90, lx + 2, 27, 92, 'tile', PALETTE.capTeal, 'default');
        paintBox(g, lx - 1, 34, 89, lx + 3, 35, 91, 'timber', PALETTE.fungalWoodDark, 'default');
    }
    // East-front cantilevered sign arm for SIGN_NODE (x=71..73, y=32..33, z=89..94)
    paintBox(g, 71, 32, 89, 73, 33, 94, 'timber', PALETTE.fungalWoodDark, 'default');
    paintBox(g, 71, 31, 92, 73, 31, 93, 'metal', PALETTE.brassGold, 'forged_metal');
    // West-front eave bracket for CHIME_NODE (x=38..40, y=35..36, z=89..93)
    paintBox(g, 38, 35, 89, 40, 36, 93, 'timber', PALETTE.fungalWoodDark, 'default');
    paintBox(g, 38, 34, 92, 40, 34, 93, 'metal', PALETTE.brassGold, 'forged_metal');

    // 7. Four Corner Glowing Mini-Mushroom Cluster Pillars (grounded at plinth corners)
    buildCornerMiniMushroom(g, 15, 96, 18);
    buildCornerMiniMushroom(g, 96, 96, 18);
    buildCornerMiniMushroom(g, 15, 15, 18);
    buildCornerMiniMushroom(g, 96, 15, 18);

    // 8. Giant Multi-Tiered Spotted Mushroom-Cap Dome Roof (y=38..93, strictly inside 12..99)
    const cx = 55.5;
    const cz = 55.5;

    // 8a. Radial Cream Gill Underside Canopy (y=38..44)
    for (let y = 38; y <= 44; y++) {
        const t = (y - 38) / 6;
        const rOuter = 36 + Math.round(8 * Math.sin(t * Math.PI * 0.5)); // 36..44 (stays inside 11..100)
        const rInner = y < 43 ? 30 : 26;
        const rOut2 = rOuter * rOuter;
        const rIn2 = rInner * rInner;
        for (let z = 11; z <= 100; z++) {
            const dz = z - cz;
            for (let x = 11; x <= 100; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dz * dz;
                if (d2 <= rOut2 && d2 >= rIn2) {
                    const ang = Math.atan2(dz, dx);
                    const rib = Math.sin(ang * 20) > 0.2;
                    const base = d2 > (rOuter - 3) * (rOuter - 3)
                        ? PALETTE.capTeal
                        : (rib ? PALETTE.gillCream : PALETTE.fungalStalk);
                    const col = paint('plaster', base)(x, y, z);
                    g.set(x, y, z, col, 'default');
                }
            }
        }
    }
    // 8 radial bioluminescent spore-nodes under gill eaves (2x2x2 each, attached to gill y=41)
    for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
        const gx = Math.round(cx + Math.cos(ang) * 37);
        const gz = Math.round(cz + Math.sin(ang) * 37);
        paintBox(g, gx, 40, gz, gx + 1, 41, gz + 1, 'plaster', (k & 1) === 0 ? PALETTE.sporeGlow : PALETTE.violetGlow, 'emissive_glow');
    }

    // 8b. Primary Spotted Mushroom Cap Dome (y=45..64)
    for (let y = 45; y <= 64; y++) {
        const t = (y - 45) / 20;
        const rOuter = Math.max(20, Math.round(44 * Math.cos(t * Math.PI * 0.36)));
        const rInner = Math.max(16, rOuter - 4);
        const rOut2 = rOuter * rOuter;
        const rIn2 = rInner * rInner;
        for (let z = 11; z <= 100; z++) {
            const dz = z - cz;
            for (let x = 11; x <= 100; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dz * dz;
                if (d2 <= rOut2 && (y >= 50 || d2 >= rIn2)) {
                    const ang = Math.atan2(dz, dx);
                    const spotPhase = Math.sin(ang * 8 + y * 0.4) * Math.cos(y * 0.5);
                    let base;
                    if (y < 50) {
                        base = spotPhase > 0.72 ? PALETTE.capSpot : (y < 47 ? PALETTE.capTealBright : PALETTE.capTeal);
                    } else if (spotPhase > 0.78) {
                        base = PALETTE.capSpot;
                    } else {
                        base = ((x + y + z) & 3) === 0 ? PALETTE.capPlumDark : PALETTE.capPlum;
                    }
                    const col = paint('tile', base)(x, y, z);
                    g.set(x, y, z, col, 'default');
                }
            }
        }
    }

    // 8c. Clerestory Fungal-Stalk Cap Drum (y=65..74, r=20)
    for (let y = 65; y <= 74; y++) {
        for (let z = 35; z <= 76; z++) {
            const dz = z - cz;
            for (let x = 35; x <= 76; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dz * dz;
                if (d2 <= 20 * 20 && (y === 65 || d2 >= 16 * 16)) {
                    const col = paint('plaster', y === 74 ? PALETTE.gillCream : PALETTE.fungalStalk)(x, y, z);
                    g.set(x, y, z, col, 'default');
                }
            }
        }
    }
    clearBox(g, 50, 66, 71, 61, 72, 76);
    clearBox(g, 50, 66, 35, 61, 72, 40);
    // Grounded glowing spore-lantern column inside clerestory drum (4x5x4 on drum floor y=65)
    paintBox(g, 54, 66, 54, 57, 70, 57, 'plaster', PALETTE.violetGlow, 'emissive_glow');

    // 8d. Upper Crown Mushroom Cap & Brass Finial Pedestal (y=75..93)
    for (let y = 75; y <= 89; y++) {
        const t = (y - 75) / 14;
        const rOuter = Math.max(4, Math.round(25 * Math.cos(t * Math.PI * 0.46)));
        const rOut2 = rOuter * rOuter;
        for (let z = 30; z <= 81; z++) {
            const dz = z - cz;
            for (let x = 30; x <= 81; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dz * dz;
                if (d2 <= rOut2) {
                    const ang = Math.atan2(dz, dx);
                    const isSpot = Math.sin(ang * 6 + y * 0.45) > 0.82 && y >= 78 && y <= 86;
                    const base = isSpot ? PALETTE.capSpot : (y < 78 ? PALETTE.capTeal : PALETTE.capPlum);
                    const col = paint('tile', base)(x, y, z);
                    g.set(x, y, z, col, 'default');
                }
            }
        }
    }
    paintBox(g, 53, 89, 53, 58, 91, 58, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 55, 92, 55, 56, 93, 56, 'metal', PALETTE.ironDark, 'forged_metal');

    // 9. Interior Bazaar Furnishings (strictly grounded at y = FLOOR1 = 4)
    paintBox(g, 38, 4, 39, 73, 11, 45, 'ashlar', (x, y, z) => stoneTone(x, y, z, false), 'default');
    paintBox(g, 37, 12, 38, 74, 12, 46, 'timber', PALETTE.fungalWoodMid, 'default');
    paintBox(g, 43, 13, 41, 44, 14, 42, 'plaster', PALETTE.sporeGlow, 'emissive_glow');
    paintBox(g, 67, 13, 41, 68, 14, 42, 'plaster', PALETTE.amberGlow, 'emissive_glow');
    paintBox(g, 55, 13, 41, 56, 17, 42, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 52, 16, 41, 59, 16, 42, 'metal', PALETTE.brassGold, 'forged_metal');

    // Rear apothecary shelving (x=30..81, z=26..29, y=4..20)
    paintBox(g, 30, 4, 26, 81, 20, 29, 'timber', woodTone, 'default');
    clearBox(g, 32, 6, 27, 79, 11, 29);
    clearBox(g, 32, 13, 27, 79, 18, 29);
    paintBox(g, 40, 13, 27, 41, 14, 28, 'plaster', PALETTE.violetGlow, 'emissive_rune');
    paintBox(g, 70, 13, 27, 71, 14, 28, 'plaster', PALETTE.sporeGlow, 'emissive_rune');

    // Three fungal-cap stools in front of counter (grounded y=4..8)
    for (const sx of [45, 55, 66]) {
        paintBox(g, sx - 1, 4, 53, sx + 1, 6, 55, 'plaster', PALETTE.fungalStalk, 'default');
        paintBox(g, sx - 2, 7, 52, sx + 2, 8, 56, 'tile', PALETTE.capPlum, 'default');
    }

    // Interior east wicker supply crates (x=78..84, z=51..61, y=4..10)
    buildWickerBasket(g, 78, 4, 51, 84, 9, 55, PALETTE.driedCapGold);
    buildWickerBasket(g, 78, 4, 57, 84, 9, 61, PALETTE.driedCapRed);

    return g;
}

function buildHangingSignGrid() {
    const g = new VoxelCraftGrid(12, 12, 4, { voxelSizeMeters: VS });
    paintBox(g, 2, 9, 1, 3, 11, 2, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 8, 9, 1, 9, 11, 2, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 1, 1, 1, 10, 8, 2, 'timber', PALETTE.fungalWoodDark, 'default');
    paintBox(g, 2, 2, 1, 9, 7, 2, 'ashlar', PALETTE.stoneDark, 'default');
    paintBox(g, 4, 3, 1, 7, 6, 2, 'plaster', PALETTE.sporeGlow, 'emissive_rune');
    return g;
}

function buildSporeWindchimeGrid() {
    const g = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
    paintBox(g, 3, 9, 3, 4, 11, 4, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 1, 6, 1, 6, 8, 6, 'tile', PALETTE.capTeal, 'default');
    paintBox(g, 2, 9, 2, 5, 9, 5, 'tile', PALETTE.capPlum, 'default');
    paintBox(g, 3, 2, 3, 4, 5, 4, 'plaster', PALETTE.sporeGlow, 'emissive_glow');
    paintBox(g, 1, 2, 3, 1, 5, 4, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 6, 2, 3, 6, 5, 4, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 3, 2, 1, 4, 5, 1, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 3, 2, 6, 4, 5, 6, 'metal', PALETTE.brassGold, 'forged_metal');
    return g;
}

function buildRoofSporeVaneGrid() {
    const g = new VoxelCraftGrid(14, 10, 14, { voxelSizeMeters: VS });
    paintBox(g, 6, 1, 6, 7, 8, 7, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 6, 4, 6, 7, 5, 7, 'plaster', PALETTE.violetGlow, 'emissive_rune');
    paintBox(g, 1, 4, 6, 5, 6, 7, 'tile', PALETTE.capTealBright, 'default');
    paintBox(g, 8, 4, 6, 12, 6, 7, 'tile', PALETTE.capTealBright, 'default');
    paintBox(g, 6, 4, 1, 7, 6, 5, 'tile', PALETTE.capPlum, 'default');
    paintBox(g, 6, 4, 8, 7, 6, 12, 'tile', PALETTE.capPlum, 'default');
    paintBox(g, 1, 3, 6, 2, 7, 7, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 11, 3, 6, 12, 7, 7, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 6, 3, 1, 7, 7, 2, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 6, 3, 11, 7, 7, 12, 'metal', PALETTE.brassGold, 'forged_metal');
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.65,
        metalness: 0.35,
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
    const signGrid = buildHangingSignGrid();
    const chimeGrid = buildSporeWindchimeGrid();
    const vaneGrid = buildRoofSporeVaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(signGrid, SIGN_NODE);
    effectiveCtx?.inspectGrid?.(chimeGrid, CHIME_NODE);
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.82,
        metalness: 0.18,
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
    attachKineticChild(handle, SIGN_NODE, signGrid, [wx(72), wy(31), wz(93)], +(10.5 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, CHIME_NODE, chimeGrid, [wx(39), wy(34.5), wz(92.5)], +(10.5 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, VANE_NODE, vaneGrid, [wx(55.5), wy(93.5), wz(55.5)], +(4.5 * VS).toFixed(5), lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
