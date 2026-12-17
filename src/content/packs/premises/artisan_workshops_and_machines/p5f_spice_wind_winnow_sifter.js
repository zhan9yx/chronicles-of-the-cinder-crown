/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_spice_wind_winnow_sifter.js
 * Phase 5 (Wave P5B07) Pure-Hard-Voxel Workshop Machine Upgrade:
 * `c11_mch_spice_wind_winnow_sifter` (香料风选筛机 / Rotary-Fan Spice Winnower & Vibrating Sifter).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Pure deterministic hard-voxel spice winnowing & grading machine:
 * - Grounded four-post mortised oak frame with iron foot brackets and heavy ground runners
 * - Left octagonal hardwood volute blower scroll drum with iron straps and kinetic wood impeller & hand crank
 * - Top inverted-trapezoidal feed hopper heaped with golden turmeric, saffron, and cinnamon granules + brass slide gate
 * - Central open winnowing bay housing a kinetic inclined dual-tier perforated brass vibrating sifter bed
 * - Right tiered pine-and-brass discharge chutes feeding twin grounded walnut spice crates + rear woven chaff basket
 * - Hard-voxel tied burlap spice sacks on a left timber pallet and a side-mounted warm brass workshop lantern
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_spice_wind_winnow_sifter';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c11_mch_spice_wind_winnow_sifter',
    name: '香料风选筛机',
    nameEn: 'Rotary-Fan Spice Winnower & Vibrating Sifter',
    lore: '梯形木斗漏下混壳胡椒与干香料，手摇左侧叶轮鼓风箱吹走轻浮碎壳入藤筐，重实饱满的香辛籽粒经双层黄铜振筛落入胡桃木匣。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'workbench_anvil',
    interactionActionId: 'winnow_and_sift_dried_spices',
    tags: Object.freeze(['premises', 'workshop', 'spices', 'winnow_sifter', 'processing']),
});

const VS = 0.016;
const GRID_W = 112;
const GRID_H = 104;
const GRID_D = 68;

// Exact occupied footprint envelope: X = 8..103 (1.536m), Z = 8..59 (0.832m)
const ENV_X0 = 8;
const ENV_X1 = 103;
const ENV_Z0 = 8;
const ENV_Z1 = 59;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 56.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 34.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const BLOWER_NODE = 'winnow_blower_crank';
const SIFTER_NODE = 'winnow_sifter_bed';

const PALETTE = Object.freeze({
    oakDark: 0x462d1c,
    oakMid: 0x744d30,
    oakLight: 0x9e6f46,
    walnutBox: 0x5c3923,
    pineChute: 0xb88c5a,
    ironDeep: 0x21262d,
    ironMid: 0x3d4652,
    steelBright: 0x9aa6b5,
    brassDark: 0x7c5922,
    brassMid: 0xc29137,
    brassBright: 0xe8bc52,
    copperMesh: 0xb86b3a,
    copperPatina: 0x4d7d6e,
    turmericGold: 0xe5a922,
    saffronRed: 0xc94922,
    cinnamonBrown: 0x8a3d1f,
    cardamomOlive: 0x7c8a45,
    burlapTan: 0xc4a97d,
    burlapShadow: 0x8e7450,
    hempCord: 0x9a7e53,
    wickerLight: 0xb58d58,
    wickerDark: 0x7c5c34,
    amberGlow: 0xffc852,
    lampCore: 0xfff2b0,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_OAK_DARK = paint('timber', PALETTE.oakDark);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_OAK_LIGHT = paint('timber', PALETTE.oakLight);
const P_WALNUT = paint('timber', PALETTE.walnutBox);
const P_PINE = paint('timber', PALETTE.pineChute);
const P_IRON_DEEP = paint('metal', PALETTE.ironDeep);
const P_IRON_MID = paint('metal', PALETTE.ironMid);
const P_STEEL = paint('metal', PALETTE.steelBright);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_COPPER = paint('metal', PALETTE.copperMesh);
const P_PATINA = paint('metal', PALETTE.copperPatina);
const P_TURMERIC = paint('ashlar', PALETTE.turmericGold);
const P_SAFFRON = paint('ashlar', PALETTE.saffronRed);
const P_CINNAMON = paint('ashlar', PALETTE.cinnamonBrown);
const P_CARDAMOM = paint('ashlar', PALETTE.cardamomOlive);
const P_BURLAP = paint('silk', PALETTE.burlapTan);
const P_BURLAP_DARK = paint('silk', PALETTE.burlapShadow);
const P_HEMP = paint('timber', PALETTE.hempCord);
const P_WICKER_LIGHT = paint('timber', PALETTE.wickerLight);
const P_WICKER_DARK = paint('timber', PALETTE.wickerDark);
const P_AMBER_GLOW = paint('metal', PALETTE.amberGlow);
const P_LAMP_CORE = paint('metal', PALETTE.lampCore);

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
    shortName: 'spice_wind_winnow_sifter',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.768, y: 0, z: -0.416 }),
        max: Object.freeze({ x: 0.768, y: 1.568, z: 0.416 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'spice_wind_winnow_sifter',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'winnow_and_sift_dried_spices',
    surfaceTopY: wy(90),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(54), z: wz(33.5), hx: 0.22, hz: 0.18 }),
        Object.freeze({ x: wx(90), z: wz(33.5), hx: 0.18, hz: 0.26 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_winnow_operator', '风选筛机正面操作位', [wx(54), 0, wz(64)], [wx(54), wy(56), wz(49)], [wx(54), 0, wz(68)]),
        makeSocket('sock_winnow_hopper', '顶部倒梯形香料投料斗', [wx(54), 0, wz(62)], [wx(54), wy(88), wz(33.5)], [wx(54), 0, wz(66)]),
        makeSocket('sock_winnow_crank', '左侧鼓风叶轮手摇曲柄', [wx(30), 0, wz(64)], [wx(30), wy(38), wz(54)], [wx(30), 0, wz(68)], BLOWER_NODE),
        makeSocket('sock_winnow_sifter', '双层黄铜细孔振动筛床', [wx(63), 0, wz(64)], [wx(63), wy(33), wz(46)], [wx(63), 0, wz(68)], SIFTER_NODE),
        makeSocket('sock_winnow_lantern', '机侧暖光黄铜工坊灯', [wx(53), 0, wz(64)], [wx(53), wy(80), wz(54)], [wx(53), 0, wz(68)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: BLOWER_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 3.6,
        pivot: Object.freeze([wx(30), wy(38), wz(51.5)]),
    }),
    Object.freeze({
        node: SIFTER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        speed: 6.2,
        amplitude: 0.025,
        pivot: Object.freeze([wx(63), wy(33), wz(33.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'spice_winnow_station',
            kind: 'station',
            domain: 'spice_milling',
            socket: 'sock_winnow_operator',
            at: Object.freeze([wx(54), wy(56), wz(33.5)]),
        }),
        Object.freeze({
            id: 'spice_hopper_feed',
            kind: 'surface',
            socket: 'sock_winnow_hopper',
            at: Object.freeze([wx(54), wy(90), wz(33.5)]),
            clearanceM: Object.freeze([0.42, 0.28, 0.36]),
            accepts: Object.freeze(['spice_sack', 'herb_bundle', 'spice_scoop']),
        }),
        Object.freeze({
            id: 'control_blower_crank',
            kind: 'control',
            socket: 'sock_winnow_crank',
            node: BLOWER_NODE,
            at: Object.freeze([wx(30), wy(38), wz(54)]),
        }),
        Object.freeze({
            id: 'control_sifter_bed',
            kind: 'control',
            socket: 'sock_winnow_sifter',
            node: SIFTER_NODE,
            at: Object.freeze([wx(63), wy(33), wz(33.5)]),
        }),
        Object.freeze({
            id: 'light_workshop_lantern',
            kind: 'light',
            socket: 'sock_winnow_lantern',
            at: Object.freeze([wx(53), wy(80), wz(54)]),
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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

function spiceGrainColor(x, y, z) {
    const h = ((x * 73 + y * 31 + z * 19) & 15);
    if (h < 7) return P_TURMERIC(x, y, z);
    if (h < 11) return P_SAFFRON(x, y, z);
    if (h < 14) return P_CINNAMON(x, y, z);
    return P_CARDAMOM(x, y, z);
}

// =============================================================================
// KINETIC CHILD 1: WOODEN IMPELLER DRUM WHEEL & HAND CRANK (mode: 'rotate')
// =============================================================================

function buildBlowerCrankGrid() {
    // 24x24x9 subgrid: spoked wooden blower wheel with 6 radial blades + iron hub + brass crank handle
    const sx = 24;
    const sy = 24;
    const sz = 9;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 11.5;

    for (let x = 0; x < sx; x++) {
        for (let y = 0; y < sy; y++) {
            const dx = x - c;
            const dy = y - c;
            const r = Math.hypot(dx, dy);
            // Outer oak rim with brass reinforcement band (z = 1..3)
            if (r >= 9.6 && r <= 11.4) {
                paintBox(sub, x, y, 1, x, y, 3, r >= 10.7 ? P_BRASS_MID : P_OAK_DARK, r >= 10.7 ? 'metal' : 'wood');
            }
            // Central iron & brass axle hub (z = 0..4)
            if (r <= 3.1) {
                paintBox(sub, x, y, 0, x, y, 4, r <= 1.6 ? P_BRASS_BRIGHT : P_IRON_DEEP, 'metal');
            }
            // 6 radial wooden impeller fan blades angled inside the rim (z = 0..3)
            if (r > 2.6 && r < 9.9) {
                const ang = Math.atan2(dy, dx);
                const sector = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - (Math.PI / 6));
                if (sector < 0.14) {
                    paintBox(sub, x, y, 0, x, y, 2, (r > 6.2 ? P_OAK_LIGHT : P_OAK_MID), 'wood');
                }
            }
        }
    }

    // External forged iron crank arm extending upward-right from hub (z = 4..5)
    for (let i = 0; i <= 9; i++) {
        const cx = Math.round(11 + i * 0.72);
        const cy = Math.round(11 + i * 0.56);
        paintBox(sub, cx - 1, cy - 1, 4, cx + 1, cy + 1, 5, P_IRON_MID, 'metal');
    }
    // Turned oak & brass hand crank grip projecting forward (+Z: z = 5..8)
    paintBox(sub, 17, 15, 5, 19, 17, 7, P_OAK_LIGHT, 'wood');
    paintBox(sub, 17, 15, 8, 19, 17, 8, P_BRASS_BRIGHT, 'metal');

    return sub;
}

// =============================================================================
// KINETIC CHILD 2: INCLINED DUAL-TIER BRASS VIBRATING SIFTER BED (mode: 'oscillate')
// =============================================================================

function buildSifterBedGrid() {
    // 28x16x24 subgrid: oak outer shaker frame + upper coarse & lower fine perforated brass screens
    const sx = 28;
    const sy = 16;
    const sz = 24;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    for (let x = 0; x < sx; x++) {
        // Gentle downward inclination from left (inlet) to right (discharge)
        const drop = Math.floor((x * 5) / sx);
        const yBot = 5 - drop;       // 5 -> 0
        const yMid = 10 - drop;      // 10 -> 5
        const yTop = 15 - drop;      // 15 -> 10

        // Oak side rails along Z = 0..1 and Z = 22..23
        paintBox(sub, x, yBot, 0, x, yTop, 1, P_OAK_MID, 'wood');
        paintBox(sub, x, yBot, sz - 2, x, yTop, sz - 1, P_OAK_MID, 'wood');
        // Brass top rail trim
        paintBox(sub, x, yTop, 0, x, yTop, 1, P_BRASS_MID, 'metal');
        paintBox(sub, x, yTop, sz - 2, x, yTop, sz - 1, P_BRASS_MID, 'metal');

        // Upper coarse perforated brass screen (y = yMid + 1)
        for (let z = 2; z <= sz - 3; z++) {
            const isGridBar = (x % 3 === 0) || (z % 3 === 0);
            if (isGridBar) {
                sub.set(x, yMid + 1, z, P_BRASS_BRIGHT(x, yMid + 1, z), 'metal');
            } else if ((x + z) % 5 === 0) {
                // Resting spice grains riding the upper sieve
                sub.set(x, yMid + 2, z, spiceGrainColor(x, yMid + 2, z), 'stone');
                sub.set(x, yMid + 1, z, P_BRASS_DARK(x, yMid + 1, z), 'metal');
            }
        }

        // Lower fine perforated copper-brass screen (y = yBot + 1)
        for (let z = 2; z <= sz - 3; z++) {
            const isFineBar = (x % 2 === 0) || (z % 2 === 0);
            if (isFineBar) {
                sub.set(x, yBot + 1, z, P_COPPER(x, yBot + 1, z), 'metal');
            }
        }
    }

    // Front & back wooden end-plates tying the two side rails together solidly
    paintBox(sub, 0, 5, 0, 1, 15, sz - 1, P_OAK_DARK, 'wood');
    paintBox(sub, sx - 2, 0, 0, sx - 1, 10, 4, P_OAK_DARK, 'wood');
    paintBox(sub, sx - 2, 0, sz - 5, sx - 1, 10, sz - 1, P_OAK_DARK, 'wood');
    // Brass rocker pivot pins on left & right sides
    paintBox(sub, 3, 12, 0, 5, 13, 1, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, 3, 12, sz - 2, 5, 13, sz - 1, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, sx - 6, 8, 0, sx - 4, 9, 1, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, sx - 6, 8, sz - 2, sx - 4, 9, sz - 1, P_BRASS_BRIGHT, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.46,
        metalness: 0.48,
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
    // 1. GROUNDED HEAVY TIMBER RUNNERS & FOUR-POST MORTISED OAK FRAME (Y = 0..58)
    // =========================================================================
    // Twin oak ground skids (X = 12..84, Z = 14..18 and Z = 49..53, Y = 0..3)
    paintBox(g, 12, 0, 14, 84, 3, 18, P_OAK_DARK, 'wood');
    paintBox(g, 12, 0, 49, 84, 3, 53, P_OAK_DARK, 'wood');
    // Cross ground ties linking the two skids solidly
    for (const tx of [14, 46, 78]) {
        paintBox(g, tx, 0, 18, tx + 4, 2, 49, P_OAK_DARK, 'wood');
    }

    // Four heavy corner oak posts (Y = 0..58) + iron foot brackets + brass rivets
    const postCoords = [
        [14, 15],
        [78, 15],
        [14, 48],
        [78, 48],
    ];
    for (const [px, pz] of postCoords) {
        paintBox(g, px, 0, pz, px + 4, 58, pz + 4, P_OAK_DARK, 'wood');
        // Iron ground shoe collar (Y = 0..4)
        paintBox(g, px - 1, 0, pz - 1, px + 5, 4, pz + 5, P_IRON_DEEP, 'metal');
        paintBox(g, px, 5, pz, px + 4, 57, pz + 4, P_OAK_MID, 'wood');
        // Brass mortise-tenon pin accents
        paintBox(g, px + 1, 14, pz - 1, px + 3, 15, pz + 5, P_BRASS_DARK, 'metal');
        paintBox(g, px + 1, 54, pz - 1, px + 3, 55, pz + 5, P_BRASS_DARK, 'metal');
    }

    // Lower & upper horizontal frame rails
    paintBox(g, 14, 12, 16, 82, 15, 18, P_OAK_MID, 'wood');
    paintBox(g, 14, 12, 49, 82, 15, 51, P_OAK_MID, 'wood');
    paintBox(g, 15, 12, 18, 17, 15, 49, P_OAK_MID, 'wood');
    paintBox(g, 79, 12, 18, 81, 15, 49, P_OAK_MID, 'wood');

    // Upper deck beam frame (Y = 54..58)
    paintBox(g, 14, 54, 15, 82, 58, 19, P_OAK_DARK, 'wood');
    paintBox(g, 14, 54, 48, 82, 58, 52, P_OAK_DARK, 'wood');
    paintBox(g, 14, 54, 19, 18, 58, 48, P_OAK_DARK, 'wood');
    paintBox(g, 78, 54, 19, 82, 58, 48, P_OAK_DARK, 'wood');
    paintBox(g, 46, 54, 19, 50, 58, 48, P_OAK_MID, 'wood');

    // Front operator inspection step & brass spice sample tray (touches Z = ENV_Z1 = 59)
    paintBox(g, 38, 0, 53, 56, 3, ENV_Z1, P_OAK_DARK, 'wood');
    paintBox(g, 40, 4, 54, 54, 5, ENV_Z1 - 1, P_OAK_LIGHT, 'wood');
    paintBox(g, 40, 0, ENV_Z1, 42, 3, ENV_Z1, P_IRON_DEEP, 'metal');
    paintBox(g, 52, 0, ENV_Z1, 54, 3, ENV_Z1, P_IRON_DEEP, 'metal');

    // =========================================================================
    // 2. HARDWOOD VOLUTE SCROLL BLOWER HOUSING (X = 14..48, Y = 18..56, Z = 18..49)
    // =========================================================================
    const bx = 30;
    const by = 38;
    for (let x = 14; x <= 48; x++) {
        for (let y = 18; y <= 56; y++) {
            const dx = x - bx;
            const dy = y - by;
            const r = Math.hypot(dx, dy);
            // Scroll radius expands slightly toward the upper-right discharge neck
            const scrollR = (dx > 0 && dy > -6) ? 18.2 : 16.4;
            if (r <= scrollR) {
                const isRim = r >= scrollR - 2.3;
                const isOuterIron = r >= scrollR - 1.0 && (x % 5 === 0 || y % 5 === 0);
                // Solid oak scroll shell along Z = 18..49
                for (let z = 18; z <= 49; z++) {
                    const isFrontBackWall = (z <= 20 || z >= 47);
                    if (isRim || isFrontBackWall) {
                        const painter = isOuterIron
                            ? P_IRON_DEEP
                            : (isRim ? P_OAK_DARK : P_OAK_MID);
                        const mat = isOuterIron ? 'metal' : 'wood';
                        g.set(x, y, z, painter(x, y, z), mat);
                    }
                }
            }
        }
    }
    // Iron hoop bands & brass rivets strapping the scroll housing
    for (let x = 14; x <= 47; x++) {
        for (let y = 19; y <= 55; y++) {
            const r = Math.hypot(x - bx, y - by);
            if (r >= 15.6 && r <= 17.0) {
                g.set(x, y, 22, P_IRON_MID(x, y, 22), 'metal');
                g.set(x, y, 45, P_IRON_MID(x, y, 45), 'metal');
                if ((x + y) % 6 === 0) {
                    g.set(x, y, 21, P_BRASS_BRIGHT(x, y, 21), 'metal');
                    g.set(x, y, 46, P_BRASS_BRIGHT(x, y, 46), 'metal');
                }
            }
        }
    }
    // Rear copper air-intake circular grille (Z = 18..19)
    for (let x = 22; x <= 38; x++) {
        for (let y = 30; y <= 46; y++) {
            const r = Math.hypot(x - bx, y - by);
            if (r <= 7.8) {
                if (r >= 6.6) {
                    paintBox(g, x, y, 17, x, y, 19, P_BRASS_MID, 'metal');
                } else if ((x % 2 === 0) || (y % 2 === 0)) {
                    g.set(x, y, 18, P_COPPER(x, y, 18), 'metal');
                } else {
                    clearBox(g, x, y, 18, x, y, 20);
                }
            }
        }
    }
    // Central horizontal blower axle shaft protruding forward to meet kinetic crank (Z = 18..51)
    paintBox(g, bx - 1, by - 1, 18, bx + 1, by + 1, 51, P_STEEL, 'metal');
    paintBox(g, bx - 2, by - 2, 47, bx + 2, by + 2, 50, P_BRASS_DARK, 'metal');

    // Horizontal wind-tunnel duct neck connecting scroll to central sifter bay (X = 44..54, Y = 34..52)
    paintBox(g, 44, 34, 19, 54, 52, 48, P_OAK_MID, 'wood');
    clearBox(g, 45, 36, 21, 54, 50, 46);
    // Brass air-damper slide gate on top of the wind tunnel (X = 47..50, Y = 52..62)
    paintBox(g, 47, 52, 24, 50, 59, 43, P_BRASS_MID, 'metal');
    paintBox(g, 48, 59, 31, 49, 63, 36, P_BRASS_BRIGHT, 'metal');

    // =========================================================================
    // 3. TOP INVERTED-TRAPEZOIDAL FEED HOPPER WITH SPICE MOUND (Y = 58..94)
    // =========================================================================
    for (let y = 58; y <= 90; y++) {
        const t = (y - 58) / 32; // 0 at throat -> 1 at wide flared rim
        const x0 = Math.round(48 - t * 13); // 48 -> 35
        const x1 = Math.round(62 + t * 13); // 62 -> 75
        const z0 = Math.round(25 - t * 7);  // 25 -> 18
        const z1 = Math.round(42 + t * 7);  // 42 -> 49
        // Outer oak hopper walls (2 voxels thick)
        paintBox(g, x0, y, z0, x1, y, z0 + 1, P_OAK_LIGHT, 'wood');
        paintBox(g, x0, y, z1 - 1, x1, y, z1, P_OAK_LIGHT, 'wood');
        paintBox(g, x0, y, z0, x0 + 1, y, z1, P_OAK_MID, 'wood');
        paintBox(g, x1 - 1, y, z0, x1, y, z1, P_OAK_MID, 'wood');

        // Corner forged-iron reinforcement strips & brass rivets
        for (const [cx, cz] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) {
            paintBox(g, cx, y, cz, cx + 1, y, cz + 1, (y % 6 === 0) ? P_BRASS_BRIGHT : P_IRON_DEEP, 'metal');
        }
    }
    // Thick chamfered oak & brass top rim collar (Y = 90..92)
    paintBox(g, 34, 90, 17, 76, 91, 19, P_OAK_DARK, 'wood');
    paintBox(g, 34, 90, 48, 76, 91, 50, P_OAK_DARK, 'wood');
    paintBox(g, 34, 90, 17, 36, 91, 50, P_OAK_DARK, 'wood');
    paintBox(g, 74, 90, 17, 76, 91, 50, P_OAK_DARK, 'wood');
    paintBox(g, 35, 92, 18, 75, 92, 18, P_BRASS_MID, 'metal');
    paintBox(g, 35, 92, 49, 75, 92, 49, P_BRASS_MID, 'metal');
    paintBox(g, 35, 92, 18, 35, 92, 49, P_BRASS_MID, 'metal');
    paintBox(g, 75, 92, 18, 75, 92, 49, P_BRASS_MID, 'metal');

    // Brass throat slide-gate handle protruding on front of hopper neck (Y = 60..63, Z = 43..48)
    paintBox(g, 52, 60, 42, 58, 63, 47, P_BRASS_MID, 'metal');
    paintBox(g, 53, 61, 47, 57, 62, 49, P_BRASS_BRIGHT, 'metal');

    // Rich organic heaped spice grain mound inside the hopper (golden turmeric, saffron red, cinnamon)
    for (let x = 37; x <= 73; x++) {
        for (let z = 20; z <= 47; z++) {
            const dx = (x - 55) / 18;
            const dz = (z - 33.5) / 13.5;
            const dome = Math.max(0, 1 - (dx * dx * 0.85 + dz * dz * 0.85));
            const peakY = Math.round(86 + dome * 8 + Math.sin(x * 0.45) * Math.cos(z * 0.45));
            for (let y = 78; y <= peakY; y++) {
                g.set(x, y, z, spiceGrainColor(x, y, z), 'stone');
            }
        }
    }

    // =========================================================================
    // 4. CENTRAL WINNOWING CHAMBER, CHAFF HOOD & TIERED DISCHARGE CHUTES
    // =========================================================================
    // Back timber panel & upper chaff-deflector canopy enclosing the sifter bay (X = 50..82, Y = 44..56)
    paintBox(g, 50, 18, 17, 82, 55, 19, P_OAK_MID, 'wood');
    paintBox(g, 50, 52, 18, 82, 55, 49, P_OAK_DARK, 'wood');
    // Brass rocker hanger brackets descending from upper deck to flank the oscillating sifter bed
    for (const rx of [52, 74]) {
        paintBox(g, rx, 35, 19, rx + 2, 54, 21, P_IRON_MID, 'metal');
        paintBox(g, rx, 35, 46, rx + 2, 54, 48, P_IRON_MID, 'metal');
        paintBox(g, rx, 34, 19, rx + 2, 36, 22, P_BRASS_BRIGHT, 'metal');
        paintBox(g, rx, 34, 45, rx + 2, 36, 48, P_BRASS_BRIGHT, 'metal');
    }

    // Upper right chaff-blow exhaust hood directing light hulls toward the rear chaff basket (X = 78..92, Y = 38..52)
    for (let i = 0; i <= 12; i++) {
        const x = 80 + i;
        const yBot = 40 - Math.floor(i * 0.55);
        const yTop = yBot + 10;
        paintBox(g, x, yTop, 22, x, yTop + 1, 44, P_PINE, 'wood');
        paintBox(g, x, yBot, 22, x, yBot + 1, 44, P_PINE, 'wood');
        paintBox(g, x, yBot, 22, x, yTop, 23, P_OAK_LIGHT, 'wood');
        paintBox(g, x, yBot, 43, x, yTop, 44, P_OAK_LIGHT, 'wood');
    }
    paintBox(g, 91, 34, 22, 92, 45, 44, P_BRASS_MID, 'metal');
    clearBox(g, 91, 36, 24, 92, 43, 42);

    // Lower front-right graded spice discharge chute pouring directly into the twin walnut crates (X = 72..94, Y = 16..31)
    for (let i = 0; i <= 20; i++) {
        const x = 72 + i;
        const yFloor = 29 - Math.floor(i * 0.65);
        paintBox(g, x, yFloor, 22, x, yFloor + 1, 45, P_PINE, 'wood');
        // Side guard lips & central grade divider bar
        paintBox(g, x, yFloor + 1, 22, x, yFloor + 5, 23, P_OAK_LIGHT, 'wood');
        paintBox(g, x, yFloor + 1, 44, x, yFloor + 5, 45, P_OAK_LIGHT, 'wood');
        paintBox(g, x, yFloor + 1, 33, x, yFloor + 4, 34, P_BRASS_MID, 'metal');
        // Flowing spice streams inside the two chute lanes
        paintBox(g, x, yFloor + 2, 25, x, yFloor + 2, 31, P_TURMERIC, 'stone');
        paintBox(g, x, yFloor + 2, 36, x, yFloor + 2, 42, P_SAFFRON, 'stone');
    }

    // =========================================================================
    // 5. GROUNDED TWIN WALNUT SPICE CRATES (X = 80..103, Z = 16..51, Y = 0..19)
    // =========================================================================
    // Grounded crate base pallet extending right to ENV_X1 = 103
    paintBox(g, 80, 0, 16, ENV_X1, 2, 51, P_OAK_DARK, 'wood');
    // Twin divided walnut collection crates
    const crateBands = [
        { z0: 17, z1: 33, spice: P_TURMERIC, accent: P_CARDAMOM },
        { z0: 35, z1: 50, spice: P_SAFFRON, accent: P_CINNAMON },
    ];
    for (const cb of crateBands) {
        paintBox(g, 83, 2, cb.z0, ENV_X1 - 1, 16, cb.z1, P_WALNUT, 'wood');
        clearBox(g, 85, 5, cb.z0 + 2, ENV_X1 - 3, 16, cb.z1 - 2);
        // Brass corner bindings
        for (const [cx, cz] of [[83, cb.z0], [ENV_X1 - 2, cb.z0], [83, cb.z1 - 1], [ENV_X1 - 2, cb.z1 - 1]]) {
            paintBox(g, cx, 3, cz, cx + 1, 16, cz + 1, P_BRASS_DARK, 'metal');
        }
        // Heaped graded spice inside each crate
        const midX = (85 + ENV_X1 - 3) * 0.5;
        const midZ = (cb.z0 + 2 + cb.z1 - 2) * 0.5;
        for (let x = 85; x <= ENV_X1 - 3; x++) {
            for (let z = cb.z0 + 2; z <= cb.z1 - 2; z++) {
                const dist = Math.hypot((x - midX) / 8, (z - midZ) / 6);
                const topY = Math.round(13 + Math.max(0, 1 - dist * dist) * 6);
                for (let y = 5; y <= topY; y++) {
                    const useAccent = ((x * 13 + z * 7 + y * 5) & 7) === 0;
                    g.set(x, y, z, (useAccent ? cb.accent : cb.spice)(x, y, z), 'stone');
                }
            }
        }
    }

    // =========================================================================
    // 6. HARD-VOXEL BURLAP SPICE SACKS (LEFT, X = 8..22) & REAR CHAFF BASKET (Z = 8..16)
    // =========================================================================
    // Low oak pallet on left-front touching ENV_X0 = 8 (connected to main skid)
    paintBox(g, ENV_X0, 0, 42, 22, 2, 55, P_OAK_DARK, 'wood');
    // Plump tied hard-voxel burlap sack #1 (closed, X = 9..19, Z = 43..54, Y = 3..24)
    for (let y = 3; y <= 23; y++) {
        const ny = (y - 12) / 11;
        const rad = y >= 19 ? (2.2 + (y - 19) * 0.65) : (5.4 * Math.sqrt(Math.max(0.15, 1 - ny * ny * 0.72)));
        for (let x = ENV_X0 + 1; x <= 20; x++) {
            for (let z = 43; z <= 54; z++) {
                const d = Math.hypot(x - 14.5, z - 48.5);
                if (d <= rad) {
                    const isCord = (y === 19 || y === 20);
                    const painter = isCord ? P_HEMP : (((x + z) % 3 === 0) ? P_BURLAP_DARK : P_BURLAP);
                    g.set(x, y, z, painter(x, y, z), 'wood');
                }
            }
        }
    }
    // Open burlap spice sack #2 leaning beside it (X = 10..20, Z = 32..42, Y = 0..17, brimming with golden turmeric)
    paintBox(g, 10, 0, 32, 20, 2, 42, P_OAK_DARK, 'wood');
    for (let y = 3; y <= 15; y++) {
        const rad = 4.8 - Math.abs(y - 9) * 0.14;
        for (let x = 10; x <= 20; x++) {
            for (let z = 32; z <= 42; z++) {
                const d = Math.hypot(x - 15, z - 37);
                if (d <= rad && d >= rad - 1.5) {
                    g.set(x, y, z, ((y === 15) ? P_BURLAP_DARK : P_BURLAP)(x, y, z), 'wood');
                } else if (d < rad - 1.5 && y <= 14) {
                    g.set(x, y, z, spiceGrainColor(x, y, z), 'stone');
                }
            }
        }
    }

    // Rear woven wicker chaff basket touching ENV_Z0 = 8 (X = 68..84, Z = 8..16, Y = 0..20)
    paintBox(g, 68, 0, ENV_Z0, 84, 2, 16, P_OAK_DARK, 'wood');
    for (let y = 2; y <= 19; y++) {
        const t = (y - 2) / 17;
        const rx = 6.2 + t * 1.4;
        const rz = 3.5 + t * 0.6;
        for (let x = 68; x <= 84; x++) {
            for (let z = ENV_Z0; z <= 16; z++) {
                const nd = Math.hypot((x - 76) / rx, (z - 12) / rz);
                if (nd <= 1.0 && nd >= 0.72) {
                    const weave = ((x + y) % 2 === 0) ? P_WICKER_LIGHT : P_WICKER_DARK;
                    g.set(x, y, z, weave(x, y, z), 'wood');
                } else if (nd < 0.72 && y <= 14) {
                    g.set(x, y, z, P_CARDAMOM(x, y, z), 'stone');
                }
            }
        }
    }

    // =========================================================================
    // 7. SIDE-MOUNTED WARM BRASS WORKSHOP LANTERN (BRIGHT FRONT / BACK / SIDE NIGHT!)
    // =========================================================================
    // Forged iron & brass vertical stanchion + curved swan-neck arm mounted on upper front post (X = 50..54, Z = 48..54)
    paintBox(g, 51, 54, 49, 54, 92, 52, P_IRON_DEEP, 'metal');
    paintBox(g, 51, 56, 48, 54, 58, 53, P_BRASS_DARK, 'metal');
    // Curved overhanging lantern hook arm reaching Z = 55, Y = 96
    for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const ly = Math.round(91 + Math.sin(t * Math.PI) * 5);
        const lz = Math.round(50 + t * 5);
        paintBox(g, 52, ly, lz, 53, ly + 1, lz + 1, P_BRASS_MID, 'metal');
    }
    // Suspension brass rod & copper-patina stepped lantern cap (X = 49..56, Y = 85..90, Z = 50..57)
    paintBox(g, 52, 88, 53, 53, 92, 54, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 50, 86, 51, 55, 88, 56, P_PATINA, 'metal');
    paintBox(g, 49, 85, 50, 56, 85, 57, P_BRASS_MID, 'metal');
    // Lantern bottom brass base dish (Y = 76..77)
    paintBox(g, 49, 76, 50, 56, 77, 57, P_BRASS_MID, 'metal');
    paintBox(g, 51, 75, 52, 54, 75, 55, P_BRASS_DARK, 'metal');
    // Four slender corner brass cage ribs (Y = 78..84)
    for (const [cx, cz] of [[49, 50], [56, 50], [49, 57], [56, 57]]) {
        paintBox(g, cx, 78, cz, cx, 84, cz, P_BRASS_BRIGHT, 'metal');
    }
    // Bright 5x6x5 warm amber emissive_glow lantern core (X = 50..55, Y = 78..84, Z = 51..56)
    // Open on all 4 horizontal sides so Front, Back, and Side (+90°) night views shine vividly!
    paintBox(g, 50, 78, 51, 55, 84, 56, P_AMBER_GLOW, 'emissive_glow');
    paintBox(g, 51, 79, 52, 54, 83, 55, P_LAMP_CORE, 'emissive_glow');

    // Secondary warm brass chute inspection lamp jewel on right discharge arch (X = 82..85, Y = 51..54, Z = 32..35)
    paintBox(g, 81, 50, 31, 83, 55, 36, P_BRASS_DARK, 'metal');
    paintBox(g, 83, 51, 32, 85, 54, 35, P_AMBER_GLOW, 'emissive_glow');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const blowerGrid = buildBlowerCrankGrid();
    const sifterGrid = buildSifterBedGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(blowerGrid, BLOWER_NODE);
    effectiveCtx?.inspectGrid?.(sifterGrid, SIFTER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.56,
        metalness: 0.34,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic assemblies (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, BLOWER_NODE, blowerGrid, [wx(30), wy(26), wz(51.5)], [wx(30), wy(38), wz(51.5)], lodLevel);
    attachKineticChild(handle, SIFTER_NODE, sifterGrid, [wx(63), wy(25), wz(33.5)], [wx(63), wy(33), wz(33.5)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
