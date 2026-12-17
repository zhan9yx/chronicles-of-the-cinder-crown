/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p5f_celestial_scroll_pigeonhole_rack.js
 * Phase 5 (Wave P5B09) Pure-Hard-Voxel Furnishing Upgrade:
 * `c3_as_furn_celestial_scroll_pigeonhole_rack` (星象羊皮卷宗九宫博古柜 / Nine-Palace Celestial Vellum Scroll Pigeonhole Cabinet).
 * Pack: `pack_c3_culture_astral_monastic_order`.
 *
 * Pure deterministic hard-voxel astral archive cabinet:
 * - Stepped deep-blue obsidian plinth grounded strictly at y = 0 with brass corner brackets
 * - Lower walnut archive chest with twin kinetic sliding brass-handled drawers (`mode: 'actuator', travel: 'slide'`)
 * - Middle 3x3 nine-palace walnut & brass star-track pigeonhole rack filled with crimson/cobalt/gold wax-sealed vellum scrolls & astrolabe caskets
 * - Arched brass astrolabe crown crest with glowing astral star-prism rune core (`emissive_rune`)
 * - Twin side-mounted brass celestial reading lamps (`emissive_glow`) illuminating front, back, and side night silhouettes
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_as_furn_celestial_scroll_pigeonhole_rack';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c3_as_furn_celestial_scroll_pigeonhole_rack',
    name: '星象羊皮卷宗九宫博古柜',
    nameEn: 'Nine-Palace Celestial Vellum Scroll Pigeonhole Cabinet',
    lore: '深蓝黑曜石踢脚托起胡桃木镶铜九宫博古高柜，九格内错落陈列红蓝金漆封蜡羊皮星图卷轴与星盘小匣，下设黄铜拉手双抽屉，顶冠弧形星盘并配双侧星象阅读灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'display_shelf',
    interactionActionId: 'inspect_display_goods',
    tags: Object.freeze(['cultures', 'neutral_astral_monastic_order', 'furnishing', 'display_shelf', 'scroll_rack']),
});

const VS = 0.017;
const GRID_W = 92;
const GRID_H = 128;
const GRID_D = 48;

// Exact occupied footprint envelope: X = 6..85 (1.36m), Z = 6..41 (0.612m)
const ENV_X0 = 6;
const ENV_X1 = 85;
const ENV_Z0 = 6;
const ENV_Z1 = 41;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 46.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 24.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DRAWER_LEFT_NODE = 'scroll_drawer_left';
const DRAWER_RIGHT_NODE = 'scroll_drawer_right';

const PALETTE = Object.freeze({
    obsidianDeep: 0x111726,
    obsidianBlue: 0x1e2b45,
    obsidianSheen: 0x314569,
    walnutDark: 0x3b271c,
    walnutMid: 0x5d3e2c,
    walnutWarm: 0x7d563c,
    velvetIndigo: 0x1c2c4d,
    brassDark: 0x826026,
    brassMid: 0xc6983e,
    brassBright: 0xedd072,
    alabaster: 0xe2ddd2,
    vellumCream: 0xede0be,
    vellumAged: 0xd6c396,
    vellumIvory: 0xf7efd8,
    sealCrimson: 0xb52b2b,
    sealCobalt: 0x2658a6,
    sealGold: 0xdca62c,
    ribbonBurgundy: 0x7d1e2b,
    astralRuneCyan: 0x82e6ff,
    astralCoreWhite: 0xe8f9ff,
    warmLampAmber: 0xffc857,
    warmLampCore: 0xfff2b8,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_OBS_DEEP = paint('ashlar', PALETTE.obsidianDeep);
const P_OBS_BLUE = paint('ashlar', PALETTE.obsidianBlue);
const P_OBS_SHEEN = paint('ashlar', PALETTE.obsidianSheen);
const P_WALNUT_DARK = paint('timber', PALETTE.walnutDark);
const P_WALNUT_MID = paint('timber', PALETTE.walnutMid);
const P_WALNUT_WARM = paint('timber', PALETTE.walnutWarm);
const P_VELVET = paint('silk', PALETTE.velvetIndigo);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_ALABASTER = paint('ashlar', PALETTE.alabaster);
const P_VELLUM_CREAM = paint('plaster', PALETTE.vellumCream);
const P_VELLUM_AGED = paint('plaster', PALETTE.vellumAged);
const P_VELLUM_IVORY = paint('plaster', PALETTE.vellumIvory);
const P_SEAL_CRIMSON = paint('glaze', PALETTE.sealCrimson);
const P_SEAL_COBALT = paint('glaze', PALETTE.sealCobalt);
const P_SEAL_GOLD = paint('metal', PALETTE.sealGold);
const P_RIBBON = paint('silk', PALETTE.ribbonBurgundy);
const P_RUNE_CYAN = paint('glaze', PALETTE.astralRuneCyan);
const P_RUNE_WHITE = paint('glaze', PALETTE.astralCoreWhite);
const P_LAMP_AMBER = paint('metal', PALETTE.warmLampAmber);
const P_LAMP_CORE = paint('metal', PALETTE.warmLampCore);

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
    shortName: 'celestial_scroll_pigeonhole_rack',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['display', 'storage']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.68, y: 0, z: -0.306 }),
        max: Object.freeze({ x: 0.68, y: 2.125, z: 0.306 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'celestial_scroll_pigeonhole_rack',
    functionalSlotType: 'display_shelf',
    interactionType: 'inspect_display_goods',
    surfaceTopY: wy(37),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(46), z: wz(35), hx: 0.52, hz: 0.1 }),
    ]),
    storageProfile: Object.freeze({
        slots: 9,
        categories: Object.freeze(['scroll', 'chart', 'tome']),
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_scroll_rack_reader', '九宫星图卷宗查阅位', [wx(46), 0, wz(52)], [wx(46), wy(68), wz(39)], [wx(46), 0, wz(58)]),
        makeSocket('sock_scroll_rack_ledge', '中段胡桃木展卷台沿', [wx(46), 0, wz(50)], [wx(46), wy(37), wz(38)], [wx(46), 0, wz(56)]),
        makeSocket('sock_scroll_drawer_left', '左下黄铜拉手卷宗抽屉', [wx(28), 0, wz(50)], [wx(28), wy(21), wz(40)], [wx(28), 0, wz(56)], DRAWER_LEFT_NODE),
        makeSocket('sock_scroll_drawer_right', '右下黄铜拉手卷宗抽屉', [wx(63), 0, wz(50)], [wx(63), wy(21), wz(40)], [wx(63), 0, wz(56)], DRAWER_RIGHT_NODE),
        makeSocket('sock_scroll_lamps', '双侧暖光星象阅读灯', [wx(46), 0, wz(52)], [wx(46), wy(78), wz(32)], [wx(46), 0, wz(58)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DRAWER_LEFT_NODE,
        mode: 'actuator',
        travel: 'slide',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.22,
        pivot: Object.freeze([wx(28), wy(21), wz(26)]),
    }),
    Object.freeze({
        node: DRAWER_RIGHT_NODE,
        mode: 'actuator',
        travel: 'slide',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.22,
        pivot: Object.freeze([wx(63), wy(21), wz(26)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'celestial_scroll_archive',
            kind: 'station',
            domain: 'astral_study',
            socket: 'sock_scroll_rack_reader',
            at: Object.freeze([wx(46), wy(68), wz(36)]),
        }),
        Object.freeze({
            id: 'scroll_pigeonhole_storage',
            kind: 'storage',
            socket: 'sock_scroll_rack_reader',
            at: Object.freeze([wx(46), wy(68), wz(28)]),
            slots: 9,
            accepts: Object.freeze(['star_scroll', 'vellum_folio', 'celestial_chart']),
        }),
        Object.freeze({
            id: 'scroll_waist_ledge',
            kind: 'surface',
            socket: 'sock_scroll_rack_ledge',
            at: Object.freeze([wx(46), wy(37), wz(36)]),
            clearanceM: Object.freeze([0.96, 0.24, 0.22]),
            accepts: Object.freeze(['star_scroll', 'astrolabe_case', 'vellum_folio']),
        }),
        Object.freeze({
            id: 'control_drawer_left',
            kind: 'control',
            socket: 'sock_scroll_drawer_left',
            node: DRAWER_LEFT_NODE,
            at: Object.freeze([wx(28), wy(21), wz(39)]),
        }),
        Object.freeze({
            id: 'control_drawer_right',
            kind: 'control',
            socket: 'sock_scroll_drawer_right',
            node: DRAWER_RIGHT_NODE,
            at: Object.freeze([wx(63), wy(21), wz(39)]),
        }),
        Object.freeze({
            id: 'light_celestial_lamps',
            kind: 'light',
            socket: 'sock_scroll_lamps',
            at: Object.freeze([wx(46), wy(78), wz(25)]),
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

// =============================================================================
// KINETIC CHILDREN: TWIN WALNUT & BRASS-HANDLED ARCHIVE DRAWERS (travel: 'slide')
// =============================================================================

function buildArchiveDrawerGrid(waxPainter) {
    // 30x16x26 subgrid: dovetailed walnut drawer box, brass inlaid fascia, crescent brass pull, inner scrolls
    const sx = 30;
    const sy = 16;
    const sz = 26;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    // Outer walnut drawer carcass (z = 0..22)
    paintBox(sub, 0, 0, 0, sx - 1, sy - 1, 22, P_WALNUT_MID, 'wood');
    clearBox(sub, 2, 2, 2, sx - 3, sy - 1, 20);
    // Indigo velvet lining on drawer floor
    paintBox(sub, 2, 2, 2, sx - 3, 2, 20, P_VELVET, 'wood');
    // Decorative walnut front face & inlaid brass rectangular molding (z = 21..22)
    paintBox(sub, 0, 0, 21, sx - 1, sy - 1, 22, P_WALNUT_DARK, 'wood');
    paintBox(sub, 2, 2, 22, sx - 3, 2, 22, P_BRASS_MID, 'metal');
    paintBox(sub, 2, sy - 3, 22, sx - 3, sy - 3, 22, P_BRASS_MID, 'metal');
    paintBox(sub, 2, 2, 22, 2, sy - 3, 22, P_BRASS_MID, 'metal');
    paintBox(sub, sx - 3, 2, 22, sx - 3, sy - 3, 22, P_BRASS_MID, 'metal');

    // Sculpted brass crescent drawer pull handle projecting forward (+Z: z = 23..25)
    paintBox(sub, 10, 6, 23, 19, 9, 23, P_BRASS_DARK, 'metal');
    paintBox(sub, 11, 7, 24, 12, 8, 25, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, 17, 7, 24, 18, 8, 25, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, 11, 7, 25, 18, 8, 25, P_BRASS_BRIGHT, 'metal');

    // Rolled parchment folios & wax seal resting inside the drawer cavity
    paintBox(sub, 4, 3, 5, 25, 6, 9, P_VELLUM_CREAM, 'stone');
    paintBox(sub, 13, 3, 5, 16, 6, 9, waxPainter, 'stone');
    paintBox(sub, 5, 3, 12, 24, 6, 16, P_VELLUM_AGED, 'stone');
    paintBox(sub, 14, 3, 12, 16, 6, 16, P_SEAL_GOLD, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.5,
        metalness: 0.42,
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

function drawScrollRoll(g, cx, cy, z0, z1, rad, vellumPainter, sealPainter, hasBrassEnds = true) {
    for (let x = cx - rad; x <= cx + rad; x++) {
        for (let y = cy - rad; y <= cy + rad; y++) {
            const d = Math.hypot(x - cx, y - cy);
            if (d <= rad + 0.15) {
                for (let z = z0; z <= z1; z++) {
                    const isEnd = hasBrassEnds && (z === z0 || z === z1);
                    const isRibbon = (z === z1 - 4 || z === z1 - 5);
                    if (isEnd && d <= rad * 0.65) {
                        g.set(x, y, z, P_BRASS_BRIGHT(x, y, z), 'metal');
                    } else if (isRibbon) {
                        g.set(x, y, z, sealPainter(x, y, z), 'stone');
                    } else {
                        g.set(x, y, z, vellumPainter(x, y, z), 'stone');
                    }
                }
            }
        }
    }
    // Raised wax seal medallion on front-top of the rolled scroll
    paintBox(g, cx - 1, cy + rad - 1, z1 - 5, cx + 1, cy + rad, z1 - 3, sealPainter, 'stone');
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. DEEP-BLUE OBSIDIAN STEPPED PLINTH BASE (Y = 0..8, FULL ENVELOPE)
    // =========================================================================
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 4, ENV_Z1, P_OBS_DEEP, 'stone');
    paintBox(g, ENV_X0 + 1, 5, ENV_Z0 + 1, ENV_X1 - 1, 8, ENV_Z1 - 1, P_OBS_BLUE, 'stone');
    // Brass star-track kickplate trim around obsidian plinth (Y = 3..4)
    paintBox(g, ENV_X0, 3, ENV_Z1, ENV_X1, 4, ENV_Z1, P_BRASS_DARK, 'metal');
    paintBox(g, ENV_X0, 3, ENV_Z0, ENV_X1, 4, ENV_Z0, P_BRASS_DARK, 'metal');
    paintBox(g, ENV_X0, 3, ENV_Z0, ENV_X0, 4, ENV_Z1, P_BRASS_DARK, 'metal');
    paintBox(g, ENV_X1, 3, ENV_Z0, ENV_X1, 4, ENV_Z1, P_BRASS_DARK, 'metal');
    // Corner obsidian-and-brass guard brackets
    for (const [cx, cz] of [[ENV_X0, ENV_Z0], [ENV_X1 - 3, ENV_Z0], [ENV_X0, ENV_Z1 - 3], [ENV_X1 - 3, ENV_Z1 - 3]]) {
        paintBox(g, cx, 0, cz, cx + 3, 7, cz + 3, P_OBS_SHEEN, 'stone');
        paintBox(g, cx, 5, cz, cx + 3, 6, cz + 3, P_BRASS_MID, 'metal');
    }

    // =========================================================================
    // 2. LOWER WALNUT ARCHIVE CHEST WITH TWIN RECESSED DRAWER BAYS (Y = 8..36)
    // =========================================================================
    paintBox(g, 8, 8, 8, 83, 36, 39, P_WALNUT_DARK, 'wood');
    // Recessed pockets for left (X = 13..42) and right (X = 49..78) kinetic sliding drawers
    clearBox(g, 13, 13, 12, 42, 29, 39);
    clearBox(g, 49, 13, 12, 78, 29, 39);
    // Molded brass-edged waist ledge separating lower chest from nine-palace shelves (Y = 34..37)
    paintBox(g, 7, 34, 7, 84, 36, 40, P_WALNUT_MID, 'wood');
    paintBox(g, 7, 36, 40, 84, 37, 40, P_BRASS_MID, 'metal');
    paintBox(g, 7, 36, 7, 84, 37, 7, P_BRASS_DARK, 'metal');
    // Central vertical brass star-inlay pilaster between the two drawers
    paintBox(g, 44, 10, 39, 47, 33, 39, P_BRASS_DARK, 'metal');
    paintBox(g, 45, 14, 39, 46, 29, 39, P_BRASS_BRIGHT, 'metal');

    // =========================================================================
    // 3. MIDDLE NINE-PALACE (3x3) WALNUT & BRASS STAR-TRACK CABINET (Y = 37..102)
    // =========================================================================
    // Outer walnut cabinet frame (X = 9..82, Z = 9..38, Y = 37..101)
    paintBox(g, 9, 37, 9, 82, 101, 38, P_WALNUT_MID, 'wood');
    // Carve the 3x3 nine-palace pigeonhole cubbies cleanly with clearBox
    const cols = [
        [12, 32],
        [35, 56],
        [59, 79],
    ];
    const rows = [
        [39, 56],
        [59, 77],
        [80, 98],
    ];
    for (const [x0, x1] of cols) {
        for (const [y0, y1] of rows) {
            clearBox(g, x0, y0, 12, x1, y1, 38);
            // Deep indigo velvet rear cubby lining (Z = 11)
            paintBox(g, x0, y0, 11, x1, y1, 11, P_VELVET, 'wood');
        }
    }

    // Brass celestial star-track inlay strips along all 3x3 front divider edges (Z = 38)
    for (const dx of [10, 33, 57, 81]) {
        paintBox(g, dx, 37, 38, dx + 1, 101, 38, P_BRASS_MID, 'metal');
    }
    for (const dy of [37, 57, 78, 99]) {
        paintBox(g, 9, dy, 38, 82, dy + 1, 38, P_BRASS_MID, 'metal');
    }
    // Bright brass star-cross rosettes at the 4 interior nine-palace grid intersections
    for (const ix of [33, 57]) {
        for (const iy of [57, 78]) {
            paintBox(g, ix - 1, iy - 1, 38, ix + 2, iy + 2, 39, P_BRASS_BRIGHT, 'metal');
        }
    }

    // Exterior rear walnut & inlaid brass celestial chart backplate (Z = 9) so Back 3/4 looks sculptural
    paintBox(g, 13, 42, 9, 78, 96, 9, P_WALNUT_DARK, 'wood');
    for (let x = 22; x <= 70; x++) {
        for (let y = 48; y <= 90; y++) {
            const r = Math.hypot(x - 46, y - 69);
            if ((r >= 17.5 && r <= 19.2) || (r >= 9.5 && r <= 11.0)) {
                g.set(x, y, 8, P_BRASS_MID(x, y, 8), 'metal');
            }
        }
    }
    // Subtle glowing astral rune diamond embedded on the rear star-chart center (visible in Back 3/4 night!)
    paintBox(g, 44, 67, 8, 47, 71, 9, P_RUNE_CYAN, 'emissive_rune');
    paintBox(g, 45, 68, 8, 46, 70, 8, P_RUNE_WHITE, 'emissive_rune');

    // =========================================================================
    // 4. POPULATE ALL 9 PIGEONHOLE CUBBIES WITH WAX-SEALED SCROLLS & ASTROLABE BOXES
    // =========================================================================
    const vellumSet = [P_VELLUM_CREAM, P_VELLUM_AGED, P_VELLUM_IVORY];
    const sealSet = [P_SEAL_CRIMSON, P_SEAL_COBALT, P_SEAL_GOLD, P_RIBBON];

    for (let ci = 0; ci < 3; ci++) {
        for (let ri = 0; ri < 3; ri++) {
            const [x0, x1] = cols[ci];
            const [y0, y1] = rows[ri];
            const midX = Math.floor((x0 + x1) * 0.5);

            // Center palace (ci === 1, ri === 1): Brass & Alabaster Astrolabe Instrument Casket
            if (ci === 1 && ri === 1) {
                paintBox(g, x0 + 3, y0, 16, x1 - 3, y0 + 7, 34, P_OBS_BLUE, 'stone');
                paintBox(g, x0 + 3, y0 + 7, 16, x1 - 3, y0 + 8, 34, P_BRASS_BRIGHT, 'metal');
                paintBox(g, midX - 2, y0 + 4, 34, midX + 2, y0 + 6, 35, P_BRASS_BRIGHT, 'metal');
                // Mini upright brass armillary ring & glowing cyan star-prism resting atop the casket
                for (let x = midX - 5; x <= midX + 5; x++) {
                    for (let y = y0 + 9; y <= y0 + 17; y++) {
                        const r = Math.hypot(x - midX, y - (y0 + 13));
                        if (r >= 3.4 && r <= 4.6) {
                            paintBox(g, x, y, 24, x, y, 27, P_BRASS_BRIGHT, 'metal');
                        }
                    }
                }
                paintBox(g, midX - 1, y0 + 12, 24, midX + 1, y0 + 14, 27, P_RUNE_CYAN, 'emissive_rune');
                continue;
            }

            // Bottom-right palace (ci === 2, ri === 0): Stacked Astral Codices + Brass Compass Box
            if (ci === 2 && ri === 0) {
                paintBox(g, x0 + 2, y0, 15, x1 - 2, y0 + 3, 35, P_OBS_BLUE, 'stone');
                paintBox(g, x0 + 3, y0 + 1, 35, x1 - 3, y0 + 2, 35, P_BRASS_BRIGHT, 'metal');
                paintBox(g, x0 + 2, y0 + 4, 16, x1 - 3, y0 + 7, 34, P_RIBBON, 'wood');
                paintBox(g, x0 + 3, y0 + 5, 34, x1 - 4, y0 + 6, 34, P_VELLUM_IVORY, 'stone');
                paintBox(g, x0 + 4, y0 + 8, 18, x1 - 4, y0 + 12, 32, P_ALABASTER, 'stone');
                paintBox(g, x0 + 4, y0 + 12, 18, x1 - 4, y0 + 13, 32, P_BRASS_MID, 'metal');
                continue;
            }

            // All other 7 cubbies: staggered pyramid stacks of 5 wax-sealed vellum star-chart scrolls
            const seed = ci * 7 + ri * 13;
            // Bottom row of 3 scrolls resting squarely on shelf y0
            drawScrollRoll(g, x0 + 4, y0 + 2, 14, 37 + (seed % 2), 2, vellumSet[seed % 3], sealSet[seed % 4]);
            drawScrollRoll(g, midX, y0 + 2, 13, 38 - (seed % 2), 2, vellumSet[(seed + 1) % 3], sealSet[(seed + 1) % 4]);
            drawScrollRoll(g, x1 - 4, y0 + 2, 15, 36 + ((seed + 1) % 3), 2, vellumSet[(seed + 2) % 3], sealSet[(seed + 2) % 4]);
            // Second stacked layer of 2 scrolls nestled in the valleys above
            drawScrollRoll(g, x0 + 7, y0 + 7, 14, 37 + ((seed + 2) % 2), 2, vellumSet[(seed + 2) % 3], sealSet[(seed + 3) % 4]);
            drawScrollRoll(g, x1 - 7, y0 + 7, 15, 36 + (seed % 2), 2, vellumSet[seed % 3], sealSet[(seed + 1) % 4]);
            // Top keystone scroll in upper row cubbies
            if (ri !== 1 || ci === 0) {
                drawScrollRoll(g, midX, y0 + 12, 16, 36, 2, vellumSet[(seed + 1) % 3], sealSet[(seed + 2) % 4]);
            }
        }
    }

    // =========================================================================
    // 5. CORNICE & ARCHED BRASS ASTROLABE CROWN CREST WITH STAR-PRISM RUNE CORE
    // =========================================================================
    // Heavy stepped walnut & alabaster cornice (Y = 100..105)
    paintBox(g, 7, 100, 7, 84, 102, 40, P_WALNUT_DARK, 'wood');
    paintBox(g, 6, 103, 6, 85, 104, 41, P_WALNUT_WARM, 'wood');
    paintBox(g, 6, 104, 41, 85, 104, 41, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 6, 104, 6, 85, 104, 6, P_BRASS_MID, 'metal');
    // Corner alabaster & brass finial pedestals on cornice ends
    for (const fx of [10, 78]) {
        paintBox(g, fx, 105, 19, fx + 4, 110, 27, P_ALABASTER, 'stone');
        paintBox(g, fx + 1, 111, 21, fx + 3, 115, 25, P_BRASS_BRIGHT, 'metal');
    }

    // Arched brass astrolabe crest frame (X = 24..68, Y = 105..125, Z = 20..27)
    paintBox(g, 24, 105, 19, 68, 107, 28, P_OBS_BLUE, 'stone');
    paintBox(g, 26, 107, 20, 66, 108, 27, P_BRASS_MID, 'metal');
    const crX = 46;
    const crY = 114;
    for (let x = 34; x <= 58; x++) {
        for (let y = 107; y <= 125; y++) {
            const dx = x - crX;
            const dy = y - crY;
            const r = Math.hypot(dx, dy);
            // Outer brass zodiac arch ring & inner meridian ring
            if ((r >= 8.8 && r <= 10.6) || (r >= 5.2 && r <= 6.2)) {
                paintBox(g, x, y, 22, x, y, 25, r > 8.5 ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
            }
            // Diagonal ecliptic brass bar & vertical axis rod
            if (r < 9.5 && (Math.abs(dx - dy * 0.85) < 0.95 || Math.abs(dx) < 0.85)) {
                paintBox(g, x, y, 23, x, y, 24, P_BRASS_DARK, 'metal');
            }
        }
    }
    // Crown top brass spire finial
    paintBox(g, crX - 1, 124, 22, crX + 1, 127, 25, P_BRASS_BRIGHT, 'metal');
    // Glowing 4x4x4 cyan astral star-prism core inside the astrolabe crest (visible Front, Back, Side!)
    paintBox(g, crX - 2, crY - 2, 22, crX + 2, crY + 2, 25, P_RUNE_CYAN, 'emissive_rune');
    paintBox(g, crX - 1, crY - 1, 23, crX + 1, crY + 1, 24, P_RUNE_WHITE, 'emissive_rune');

    // =========================================================================
    // 6. TWIN SIDE-MOUNTED WARM BRASS CELESTIAL READING LAMPS (LEFT & RIGHT FLANKS)
    // =========================================================================
    const lampSides = [
        { wallX: 9, outDir: -1, coreX0: ENV_X0, coreX1: ENV_X0 + 2 },
        { wallX: 82, outDir: 1, coreX0: ENV_X1 - 2, coreX1: ENV_X1 },
    ];
    for (const ls of lampSides) {
        const bx = ls.wallX;
        const tipX = bx + ls.outDir * 2;
        // Brass wall mounting rosette & swan-neck bracket (Y = 82..90, Z = 22..26)
        paintBox(g, bx, 82, 22, bx, 89, 26, P_BRASS_DARK, 'metal');
        paintBox(g, Math.min(bx, tipX), 87, 23, Math.max(bx, tipX), 89, 25, P_BRASS_BRIGHT, 'metal');
        // Stepped brass lantern hood & bottom cap (Y = 74..86, Z = 21..27)
        paintBox(g, ls.coreX0, 84, 21, ls.coreX1, 86, 27, P_BRASS_MID, 'metal');
        paintBox(g, ls.coreX0, 74, 21, ls.coreX1, 76, 27, P_BRASS_MID, 'metal');
        // Bright 3x7x5 warm amber emissive_glow reading lamp core (open on outer flank, front, and back!)
        paintBox(g, ls.coreX0, 77, 22, ls.coreX1, 83, 26, P_LAMP_AMBER, 'emissive_glow');
        paintBox(g, ls.coreX0 + 1, 78, 23, ls.coreX1 - 1, 82, 25, P_LAMP_CORE, 'emissive_glow');
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const drawerLeftGrid = buildArchiveDrawerGrid(P_SEAL_CRIMSON);
    const drawerRightGrid = buildArchiveDrawerGrid(P_SEAL_COBALT);

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(drawerLeftGrid, DRAWER_LEFT_NODE);
    effectiveCtx?.inspectGrid?.(drawerRightGrid, DRAWER_RIGHT_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.48,
        metalness: 0.36,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic sliding drawers (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, DRAWER_LEFT_NODE, drawerLeftGrid, [wx(27.5), wy(13), wz(26)], [wx(27.5), wy(21), wz(26)], lodLevel);
    attachKineticChild(handle, DRAWER_RIGHT_NODE, drawerRightGrid, [wx(63.5), wy(13), wz(26)], [wx(63.5), wy(21), wz(26)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
