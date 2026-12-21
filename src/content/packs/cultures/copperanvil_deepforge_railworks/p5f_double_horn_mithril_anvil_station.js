/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/p5f_double_horn_mithril_anvil_station.js
 * Phase 5 (Wave P5B12) Pure-Hard-Voxel Furnishing Upgrade:
 * `c4_ca_furn_double_horn_mithril_anvil_station` (秘银嵌面双角重型铁砧锻台 / Veinsilver-Faced Double-Horn Heavy Smithing Anvil Station).
 * Pack: `pack_c4_culture_copperanvil_deepforge_railworks`.
 *
 * Pure deterministic hard-voxel Copperanvil deepforge mithril-smithing station:
 * - Chamfered dark basalt & riveted red-copper foundry platform grounded strictly at y = 0
 * - Twin copper-hooped seasoned oak stump carrying a massive double-horn steel anvil with gleaming veinsilver strike face, hardy hole & hot billet
 * - Rear mechanical foot-treadle trip-hammer frame with kinetic oscillating fuller hammer arm (`mode: 'oscillate', axis: [1,0,0]`)
 * - Left octagonal deep-vein runic heater brazier (`emissive_rune` + `emissive_glow`) illuminating front, back, and side night silhouettes
 * - Right riveted copper oil-quench trough (solid micro-voxel oil surface) and wrought-iron hammers & tongs rack
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ca_furn_double_horn_mithril_anvil_station';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c4_ca_furn_double_horn_mithril_anvil_station',
    name: '秘银嵌面双角重型铁砧锻台',
    nameEn: 'Veinsilver-Faced Double-Horn Heavy Smithing Anvil Station',
    lore: '黑玄武岩铆铜矮人锻造地台上，双铜箍老橡木墩托举亮银秘银嵌面双角重砧与炽热锻坯，后接机械脚踏压锤摆臂，左右分置深脉符文加热炉与红铜淬火油槽。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'workbench_anvil',
    interactionActionId: 'forge_at_mithril_anvil_station',
    tags: Object.freeze(['culture', 'commonwealth_copperanvil', 'furnishing', 'workbench_anvil', 'mithril_anvil']),
});

const VS = 0.016;
const GRID_W = 124;
const GRID_H = 88;
const GRID_D = 68;

// Exact occupied footprint envelope: X = 6..117 (1.792m), Z = 6..61 (0.896m)
const ENV_X0 = 6;
const ENV_X1 = 117;
const ENV_Z0 = 6;
const ENV_Z1 = 61;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 62.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 34.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const HAMMER_ARM_NODE = 'mithril_trip_hammer_arm';

const PALETTE = Object.freeze({
    basaltDeep: 0x1b2028,
    basaltMid: 0x303845,
    basaltEdge: 0x4b5668,
    ironBlack: 0x222730,
    anvilDark: 0x3b4452,
    steelMid: 0x6b7788,
    mithrilEdge: 0x8ea9c4,
    mithrilMid: 0xbfd4e6,
    mithrilMirror: 0xe8f4ff,
    copperDark: 0x7d3b22,
    copperMid: 0xba5d34,
    copperBright: 0xde7c4a,
    brassGold: 0xd6a642,
    oakDark: 0x452b1a,
    oakMid: 0x6e462b,
    oakEndgrain: 0x966844,
    oilDeep: 0x1e2524,
    oilSheen: 0x394a47,
    oilAmberRim: 0x6b5638,
    forgeCrimson: 0xd93814,
    forgeOrange: 0xff7f24,
    forgeGold: 0xffd04a,
    billetHot: 0xfff2a8,
    deepRuneCyan: 0x5ce1ff,
    deepRuneCore: 0xe0f8ff,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_BASALT_DEEP = paint('ashlar', PALETTE.basaltDeep);
const P_BASALT_MID = paint('ashlar', PALETTE.basaltMid);
const P_BASALT_EDGE = paint('ashlar', PALETTE.basaltEdge);
const P_IRON_BLACK = paint('metal', PALETTE.ironBlack);
const P_ANVIL_DARK = paint('metal', PALETTE.anvilDark);
const P_STEEL_MID = paint('metal', PALETTE.steelMid);
const P_MITHRIL_EDGE = paint('metal', PALETTE.mithrilEdge);
const P_MITHRIL_MID = paint('metal', PALETTE.mithrilMid);
const P_MITHRIL_MIRROR = paint('metal', PALETTE.mithrilMirror);
const P_COPPER_DARK = paint('metal', PALETTE.copperDark);
const P_COPPER_MID = paint('metal', PALETTE.copperMid);
const P_COPPER_BRIGHT = paint('metal', PALETTE.copperBright);
const P_BRASS = paint('metal', PALETTE.brassGold);
const P_OAK_DARK = paint('timber', PALETTE.oakDark);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_OAK_END = paint('endgrain', PALETTE.oakEndgrain);
const P_OIL_DEEP = paint('glaze', PALETTE.oilDeep);
const P_OIL_SHEEN = paint('glaze', PALETTE.oilSheen);
const P_OIL_RIM = paint('glaze', PALETTE.oilAmberRim);
const P_FORGE_CRIMSON = paint('ashlar', PALETTE.forgeCrimson);
const P_FORGE_ORANGE = paint('ashlar', PALETTE.forgeOrange);
const P_FORGE_GOLD = paint('ashlar', PALETTE.forgeGold);
const P_BILLET_HOT = paint('metal', PALETTE.billetHot);
const P_RUNE_CYAN = paint('glaze', PALETTE.deepRuneCyan);
const P_RUNE_CORE = paint('glaze', PALETTE.deepRuneCore);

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
    shortName: 'double_horn_mithril_anvil_station',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'fire']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.896, y: 0, z: -0.448 }),
        max: Object.freeze({ x: 0.896, y: 1.248, z: 0.448 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'double_horn_mithril_anvil_station',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'forge_at_mithril_anvil_station',
    surfaceTopY: wy(52),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(62), z: wz(34), hx: 0.24, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_mithril_anvil_smith', '秘银双角铁砧正面锻打位', [wx(62), 0, wz(68)], [wx(62), wy(52), wz(44)], [wx(62), 0, wz(74)]),
        makeSocket('sock_mithril_anvil_face', '亮银秘银嵌面击打平台', [wx(62), 0, wz(66)], [wx(62), wy(52), wz(34)], [wx(62), 0, wz(72)]),
        makeSocket('sock_mithril_heater_fuel', '深脉符文加热炉添炭位', [wx(22), 0, wz(64)], [wx(22), wy(44), wz(34)], [wx(22), 0, wz(70)]),
        makeSocket('sock_mithril_trip_hammer', '机械脚踏压锤摆臂连杆', [wx(50), 0, wz(66)], [wx(50), wy(8), wz(54)], [wx(50), 0, wz(72)], HAMMER_ARM_NODE),
        makeSocket('sock_mithril_heater_light', '深脉符文加热炉热源位', [wx(22), 0, wz(64)], [wx(22), wy(46), wz(34)], [wx(22), 0, wz(70)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: HAMMER_ARM_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        speed: 3.4,
        amplitude: 0.18,
        pivot: Object.freeze([wx(62), wy(63), wz(17)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'mithril_anvil_station',
            kind: 'station',
            domain: 'smithing',
            socket: 'sock_mithril_anvil_smith',
            at: Object.freeze([wx(62), wy(52), wz(34)]),
        }),
        Object.freeze({
            id: 'mithril_anvil_surface',
            kind: 'surface',
            socket: 'sock_mithril_anvil_face',
            at: Object.freeze([wx(62), wy(52), wz(34)]),
            clearanceM: Object.freeze([0.56, 0.34, 0.28]),
            accepts: Object.freeze(['mithril_ingot', 'steel_billet', 'forge_hammer', 'mithril', 'smith_hammer', 'tongs', 'crafting_tool', 'copperanvil']),
        }),
        Object.freeze({
            id: 'deepvein_heater_fuel',
            kind: 'fuel',
            socket: 'sock_mithril_heater_fuel',
            at: Object.freeze([wx(22), wy(44), wz(34)]),
            slots: 2,
            accepts: Object.freeze(['deep_coal', 'runic_coke', 'charcoal_bundle']),
        }),
        Object.freeze({
            id: 'control_trip_hammer',
            kind: 'control',
            socket: 'sock_mithril_trip_hammer',
            node: HAMMER_ARM_NODE,
            at: Object.freeze([wx(62), wy(63), wz(17)]),
        }),
        Object.freeze({
            id: 'light_deepvein_heater',
            kind: 'light',
            socket: 'sock_mithril_heater_light',
            at: Object.freeze([wx(22), wy(46), wz(34)]),
        }),
    ]),
});

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'stone') {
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

// =============================================================================
// KINETIC CHILD: MECHANICAL TRIP-HAMMER OSCILLATING ARM (mode: 'oscillate', axis: [1,0,0])
// =============================================================================

function buildTripHammerArmGrid() {
    // 10x14x24 subgrid: rear iron counterweight + copper pivot collar + forged beam + heavy mithril-faced drop hammer head
    const sx = 10;
    const sy = 14;
    const sz = 24;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    // Rear cast-iron counterweight & linkage clevis (z = 0..5, y = 7..12)
    paintBox(sub, 2, 7, 0, 7, 12, 4, P_IRON_BLACK, 'metal');
    paintBox(sub, 3, 8, 0, 6, 11, 1, P_COPPER_BRIGHT, 'metal');
    // Central copper & brass pivot collar (z = 5..9, y = 7..12)
    paintBox(sub, 1, 7, 5, 8, 12, 9, P_COPPER_MID, 'metal');
    paintBox(sub, 0, 8, 6, 9, 11, 8, P_BRASS, 'metal');
    // Forward oak & iron-strapped helve beam extending toward the anvil (+Z: z = 9..20, y = 8..11)
    paintBox(sub, 3, 8, 9, 6, 11, 20, P_OAK_MID, 'wood');
    paintBox(sub, 2, 8, 12, 7, 11, 13, P_IRON_BLACK, 'metal');
    paintBox(sub, 2, 8, 17, 7, 11, 18, P_COPPER_DARK, 'metal');
    // Massive forged-steel & mithril-faced drop hammer head (z = 18..23, y = 0..13)
    paintBox(sub, 1, 2, 18, 8, 13, 23, P_ANVIL_DARK, 'metal');
    paintBox(sub, 2, 0, 19, 7, 2, 22, P_MITHRIL_MIRROR, 'metal');
    paintBox(sub, 1, 11, 18, 8, 12, 23, P_COPPER_BRIGHT, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.44,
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
        position: { x: px, y: py, z: pz },
        pivot: Object.freeze([...pivotLocal]),
        rotation: { x: 0, y: 0, z: 0 },
        quaternion: { x: 0, y: 0, z: 0, w: 1 },
        scale: { x: 1, y: 1, z: 1 },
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
    // 1. BLACK BASALT & RIVETED RED-COPPER HEAVY DWARVEN PLATFORM (Y = 0..5)
    // =========================================================================
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 3, ENV_Z1, P_BASALT_DEEP, 'stone');
    paintBox(g, ENV_X0 + 2, 4, ENV_Z0 + 2, ENV_X1 - 2, 5, ENV_Z1 - 2, P_BASALT_MID, 'stone');
    // Riveted red-copper bevel molding framing all four edges of the platform
    paintBox(g, ENV_X0, 3, ENV_Z0, ENV_X1, 4, ENV_Z0 + 1, P_COPPER_DARK, 'metal');
    paintBox(g, ENV_X0, 3, ENV_Z1 - 1, ENV_X1, 4, ENV_Z1, P_COPPER_DARK, 'metal');
    paintBox(g, ENV_X0, 3, ENV_Z0, ENV_X0 + 1, 4, ENV_Z1, P_COPPER_DARK, 'metal');
    paintBox(g, ENV_X1 - 1, 3, ENV_Z0, ENV_X1, 4, ENV_Z1, P_COPPER_DARK, 'metal');
    for (let x = ENV_X0 + 4; x <= ENV_X1 - 4; x += 8) {
        g.set(x, 4, ENV_Z1, P_BRASS(x, 4, ENV_Z1), 'metal');
        g.set(x, 4, ENV_Z0, P_BRASS(x, 4, ENV_Z0), 'metal');
    }
    for (const [cx, cz] of [[ENV_X0, ENV_Z0], [ENV_X1 - 4, ENV_Z0], [ENV_X0, ENV_Z1 - 4], [ENV_X1 - 4, ENV_Z1 - 4]]) {
        paintBox(g, cx, 0, cz, cx + 4, 5, cz + 4, P_COPPER_MID, 'metal');
        paintBox(g, cx + 1, 5, cz + 1, cx + 3, 5, cz + 3, P_BRASS, 'metal');
    }

    // =========================================================================
    // 2. CENTER: TWIN COPPER-HOOPED OAK STUMP & DOUBLE-HORN MITHRIL-FACED ANVIL
    // =========================================================================
    const ax = 62;
    const az = 34;
    // Heavy cylindrical seasoned oak stump (Y = 5..35, radius 11.5) bound with twin riveted copper hoops
    for (let y = 5; y <= 35; y++) {
        const isHoop = (y >= 11 && y <= 14) || (y >= 26 && y <= 29);
        const rad = y <= 8 ? 12.2 : (isHoop ? 11.7 : 11.1);
        for (let x = ax - 13; x <= ax + 13; x++) {
            for (let z = az - 13; z <= az + 13; z++) {
                const r = Math.hypot(x - ax, z - az);
                if (r <= rad) {
                    if (isHoop && r >= rad - 1.4) {
                        const isRivet = (y === 12 || y === 27) && (Math.abs(x - ax) <= 1 || Math.abs(z - az) <= 1);
                        g.set(x, y, z, (isRivet ? P_BRASS : P_COPPER_BRIGHT)(x, y, z), 'metal');
                    } else if (y === 35) {
                        g.set(x, y, z, P_OAK_END(x, y, z), 'wood');
                    } else {
                        g.set(x, y, z, (r >= rad - 1.5 ? P_OAK_DARK : P_OAK_MID)(x, y, z), 'wood');
                    }
                }
            }
        }
    }
    // Four iron floor anchor claws bolting the oak stump down to the basalt plinth
    for (const [dx, dz] of [[-12, 0], [12, 0], [0, -12], [0, 12]]) {
        paintBox(g, ax + dx - 1, 5, az + dz - 1, ax + dx + 1, 9, az + dz + 1, P_IRON_BLACK, 'metal');
        g.set(ax + dx, 9, az + dz, P_BRASS(ax + dx, 9, az + dz), 'metal');
    }

    // Colossal Double-Horn Mithril-Faced Anvil (X = 36..88, Z = 25..43, Y = 36..52)
    // Splayed stepped foot with riveted copper trim (Y = 36..39)
    paintBox(g, 50, 36, 25, 74, 38, 43, P_IRON_BLACK, 'metal');
    paintBox(g, 52, 39, 27, 72, 40, 41, P_COPPER_DARK, 'metal');
    // Narrow sculpted dark-steel anvil waist (Y = 40..44) with glowing cyan deep-vein rune inlays (Front & Back!)
    paintBox(g, 53, 40, 28, 71, 44, 40, P_ANVIL_DARK, 'metal');
    paintBox(g, 57, 41, 40, 67, 43, 40, P_RUNE_CYAN, 'emissive_rune');
    paintBox(g, 57, 41, 28, 67, 43, 28, P_RUNE_CYAN, 'emissive_rune');
    paintBox(g, 60, 42, 40, 64, 42, 40, P_RUNE_CORE, 'emissive_rune');
    paintBox(g, 60, 42, 28, 64, 42, 28, P_RUNE_CORE, 'emissive_rune');

    // Heavy forged-steel anvil chest (Y = 45..49) + gleaming bright veinsilver/mithril inlaid strike face (Y = 50..52)
    paintBox(g, 50, 45, 26, 74, 49, 42, P_ANVIL_DARK, 'metal');
    paintBox(g, 50, 50, 26, 74, 51, 42, P_MITHRIL_MID, 'metal');
    paintBox(g, 51, 52, 27, 73, 52, 41, P_MITHRIL_MIRROR, 'metal');
    // Copper-and-mithril beveled collar rim under strike plate
    paintBox(g, 50, 49, 26, 74, 49, 26, P_MITHRIL_EDGE, 'metal');
    paintBox(g, 50, 49, 42, 74, 49, 42, P_MITHRIL_EDGE, 'metal');

    // Left Conical Round Bick Horn tapering cleanly to X = 36 (Y = 45..52)
    for (let x = 36; x <= 50; x++) {
        const t = (x - 36) / 14;
        const rad = 1.1 + t * 4.8;
        for (let y = 44; y <= 52; y++) {
            for (let z = 27; z <= 41; z++) {
                if (Math.hypot((y - 49.5) * 1.15, z - az) <= rad) {
                    const painter = y >= 51 ? P_MITHRIL_MIRROR : (y >= 49 ? P_MITHRIL_MID : P_STEEL_MID);
                    g.set(x, y, z, painter(x, y, z), 'metal');
                }
            }
        }
    }
    // Right Pyramidal Square Horn extending to X = 88 (Y = 46..52)
    for (let x = 74; x <= 88; x++) {
        const t = 1 - (x - 74) / 14;
        const hz = Math.max(1, Math.round(t * 6.5));
        const yBot = Math.round(45 + (1 - t) * 5);
        paintBox(g, x, yBot, az - hz, x, 50, az + hz, P_ANVIL_DARK, 'metal');
        paintBox(g, x, 51, az - hz, x, 52, az + hz, P_MITHRIL_MID, 'metal');
        paintBox(g, x, 52, az - Math.max(0, hz - 1), x, 52, az + Math.max(0, hz - 1), P_MITHRIL_MIRROR, 'metal');
    }
    // Punched square hardy hole & round pritchel hole in the mithril heel face
    clearBox(g, 69, 50, 33, 71, 52, 35);
    clearBox(g, 75, 51, 34, 75, 52, 34);

    // Glowing white-hot forged mithril-steel blade billet resting across the mithril strike face
    paintBox(g, 54, 53, 32, 66, 54, 35, P_FORGE_ORANGE, 'emissive_glow');
    paintBox(g, 56, 53, 33, 64, 54, 34, P_BILLET_HOT, 'emissive_glow');

    // =========================================================================
    // 3. REAR MECHANICAL FOOT-TREADLE TRIP-HAMMER TOWER & LINKAGE (Z = 8..22)
    // =========================================================================
    // Twin forged-iron A-frame stanchion columns flanking the rear pivot at X = 54..57 and X = 67..70
    for (const sx of [54, 67]) {
        paintBox(g, sx, 5, 11, sx + 3, 66, 20, P_IRON_BLACK, 'metal');
        paintBox(g, sx, 5, 8, sx + 3, 24, 14, P_BASALT_EDGE, 'stone');
        paintBox(g, sx - 1, 58, 12, sx + 4, 65, 20, P_COPPER_MID, 'metal');
    }
    // Horizontal iron pivot axle & rear spring-guide crossbar
    paintBox(g, 54, 61, 15, 70, 64, 18, P_STEEL_MID, 'metal');
    paintBox(g, 54, 36, 12, 70, 40, 16, P_IRON_BLACK, 'metal');
    // Vertical mechanical push-rod connecting rear counterweight down to floor treadle lever
    paintBox(g, 61, 8, 11, 63, 56, 13, P_STEEL_MID, 'metal');
    paintBox(g, 60, 26, 10, 64, 30, 14, P_COPPER_BRIGHT, 'metal');
    // Floor foot-treadle bar routing cleanly around left side of oak stump to front operator step (X = 44..56, Z = 48..57)
    paintBox(g, 47, 6, 12, 63, 8, 15, P_IRON_BLACK, 'metal');
    paintBox(g, 47, 6, 12, 50, 8, 55, P_IRON_BLACK, 'metal');
    paintBox(g, 44, 6, 52, 55, 9, 57, P_COPPER_MID, 'metal');
    paintBox(g, 45, 9, 53, 54, 9, 56, P_BRASS, 'metal');

    // =========================================================================
    // 4. LEFT-FLANK DEEP-VEIN RUNIC HEATER BRAZIER (X = 10..34, Z = 16..50, Y = 5..56)
    // =========================================================================
    const hx = 22;
    const hz = 34;
    // Octagonal dark basalt & riveted-copper stove pedestal (Y = 5..36)
    for (let y = 5; y <= 36; y++) {
        const isTrim = (y <= 8 || y >= 33 || y === 20);
        const rad = y <= 8 ? 12.2 : (y >= 33 ? 11.8 : 10.6);
        for (let x = hx - 12; x <= hx + 12; x++) {
            for (let z = hz - 12; z <= hz + 12; z++) {
                const dx = Math.abs(x - hx);
                const dz = Math.abs(z - hz);
                // Octagonal Chebyshev + Manhattan norm
                const oct = Math.max(dx, dz, (dx + dz) * 0.72);
                if (oct <= rad) {
                    const painter = isTrim ? P_COPPER_DARK : P_BASALT_DEEP;
                    const mat = isTrim ? 'metal' : 'stone';
                    g.set(x, y, z, painter(x, y, z), mat);
                }
            }
        }
    }
    // Glowing cyan deep-vein runes inlaid on ALL 4 cardinal sides of the heater pedestal (Front, Back, Left, Right!)
    paintBox(g, hx - 3, 14, hz + 10, hx + 3, 28, hz + 11, P_RUNE_CYAN, 'emissive_rune');
    paintBox(g, hx - 1, 16, hz + 11, hx + 1, 26, hz + 11, P_RUNE_CORE, 'emissive_rune');
    paintBox(g, hx - 3, 14, hz - 11, hx + 3, 28, hz - 10, P_RUNE_CYAN, 'emissive_rune');
    paintBox(g, hx - 1, 16, hz - 11, hx + 1, 26, hz - 11, P_RUNE_CORE, 'emissive_rune');
    paintBox(g, hx - 11, 14, hz - 3, hx - 10, 28, hz + 3, P_RUNE_CYAN, 'emissive_rune');
    paintBox(g, hx - 11, 16, hz - 1, hx - 11, 26, hz + 1, P_RUNE_CORE, 'emissive_rune');
    paintBox(g, hx + 10, 14, hz - 3, hx + 11, 28, hz + 3, P_RUNE_CYAN, 'emissive_rune');

    // Open riveted-copper firebowl rim (Y = 36..42) + mounded glowing crimson/orange/gold coals (Y = 39..50)
    for (let x = hx - 11; x <= hx + 11; x++) {
        for (let z = hz - 11; z <= hz + 11; z++) {
            const r = Math.hypot(x - hx, z - hz);
            if (r <= 11.2 && r >= 8.5) {
                paintBox(g, x, 36, z, x, 41, z, P_COPPER_MID, 'metal');
            } else if (r < 8.6) {
                const dome = Math.max(0, 1 - (r / 8.6) * (r / 8.6));
                const peakY = Math.round(41 + dome * 9 + ((x * 5 + z * 7) & 1));
                for (let y = 37; y <= peakY; y++) {
                    const isPeak = dome > 0.55 && y >= peakY - 2;
                    const isMid = dome > 0.22 && y >= peakY - 2;
                    const p = isPeak ? P_FORGE_GOLD : (isMid ? P_FORGE_ORANGE : P_FORGE_CRIMSON);
                    g.set(x, y, z, p(x, y, z), 'emissive_glow');
                }
            }
        }
    }
    // Four slender copper heat-crown struts & riveted top ring framing the open firebowl (Y = 41..56)
    for (const [dx, dz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
        paintBox(g, hx + dx - 1, 41, hz + dz - 1, hx + dx + 1, 55, hz + dz + 1, P_COPPER_BRIGHT, 'metal');
    }
    for (let x = hx - 9; x <= hx + 9; x++) {
        for (let z = hz - 9; z <= hz + 9; z++) {
            const r = Math.hypot(x - hx, z - hz);
            if (r >= 7.6 && r <= 9.4) {
                paintBox(g, x, 54, z, x, 56, z, P_COPPER_DARK, 'metal');
                if (r >= 8.8) g.set(x, 55, z, P_BRASS(x, 55, z), 'metal');
            }
        }
    }

    // =========================================================================
    // 5. RIGHT-FLANK RIVETED COPPER OIL-QUENCH TROUGH & HAMMER/TONGS RACK
    // =========================================================================
    // Riveted red-copper quenching trough (X = 90..113, Z = 12..36, Y = 5..33)
    paintBox(g, 90, 5, 12, 113, 33, 36, P_COPPER_MID, 'metal');
    // Iron stiffening hoops & brass corner rivets
    paintBox(g, 89, 10, 11, 114, 13, 37, P_IRON_BLACK, 'metal');
    paintBox(g, 89, 29, 11, 114, 33, 37, P_COPPER_BRIGHT, 'metal');
    clearBox(g, 93, 12, 15, 110, 33, 33);
    // Pure deterministic hard-voxel dark quenching oil surface (Y = 12..27, zero fluid channel)
    for (let x = 93; x <= 110; x++) {
        for (let z = 15; z <= 33; z++) {
            const d = Math.hypot(x - 101.5, z - 24);
            const isEdge = (x <= 94 || x >= 109 || z <= 16 || z >= 32);
            const isSheen = Math.abs(Math.sin(d * 0.8)) > 0.7;
            paintBox(g, x, 12, z, x, 26, z, P_OIL_DEEP, 'stone');
            g.set(x, 27, z, (isEdge ? P_OIL_RIM : (isSheen ? P_OIL_SHEEN : P_OIL_DEEP))(x, 27, z), 'stone');
        }
    }
    // Forged tongs resting across the front rim of the copper oil trough
    paintBox(g, 91, 34, 28, 105, 35, 29, P_IRON_BLACK, 'metal');
    paintBox(g, 91, 34, 31, 105, 35, 32, P_IRON_BLACK, 'metal');
    paintBox(g, 97, 34, 28, 99, 35, 32, P_BRASS, 'metal');

    // Wrought-iron smithing hammers & tongs rack (X = 91..113, Z = 42..56, Y = 5..56)
    paintBox(g, 92, 5, 45, 95, 54, 48, P_IRON_BLACK, 'metal');
    paintBox(g, 109, 5, 45, 112, 54, 48, P_IRON_BLACK, 'metal');
    paintBox(g, 91, 5, 42, 96, 8, 54, P_IRON_BLACK, 'metal');
    paintBox(g, 108, 5, 42, 113, 8, 54, P_IRON_BLACK, 'metal');
    paintBox(g, 91, 44, 44, 113, 47, 49, P_OAK_DARK, 'wood');
    paintBox(g, 91, 53, 45, 113, 56, 48, P_COPPER_BRIGHT, 'metal');
    // Hanging mithril rounding hammer, cross-peen hammer & heavy tongs
    paintBox(g, 97, 20, 46, 99, 46, 47, P_OAK_MID, 'wood');
    paintBox(g, 95, 45, 44, 101, 49, 49, P_MITHRIL_MID, 'metal');
    paintBox(g, 103, 24, 46, 105, 46, 47, P_OAK_MID, 'wood');
    paintBox(g, 102, 45, 45, 107, 48, 48, P_STEEL_MID, 'metal');
    paintBox(g, 107, 16, 46, 108, 48, 47, P_IRON_BLACK, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const hammerArmGrid = buildTripHammerArmGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(hammerArmGrid, HAMMER_ARM_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.48,
        metalness: 0.56,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic trip-hammer arm (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, HAMMER_ARM_NODE, hammerArmGrid, [wx(62), wy(55), wz(21)], [wx(62), wy(63), wz(17)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
