/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_lute_chord_rack.js
 * Phase 5 (Wave P5B19) Pure-Hard-Voxel Furnishing Upgrade:
 * `c8_shop_furn_lute_chord_rack` (乐器挂弦架 / Luthier Multi-Instrument Rack).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel luthier's multi-instrument display rack:
 * - Sculpted cherrywood scrollwork frame on a grounded brass-footed plinth lined with deep-navy velvet
 * - Three distinct classical instruments on display: pear-shaped Renaissance lute, spruce violin with bow, and gilded Celtic harp
 * - Lower accessory chest displaying amber rosin boxes, coiled spare strings, and ribbon-tied sheet music scrolls
 * - Side pyramidal luthier's metronome housing a kinetic oscillating brass pendulum (`mode: 'oscillate', axis: [0,0,1]`)
 * - Twin top-beam warm petal-glass sconces (`emissive_glow`) illuminating front, back, and side night angles
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_lute_chord_rack';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_lute_chord_rack',
    name: '乐器挂弦架',
    nameEn: 'Luthier Multi-Instrument Rack',
    lore: '樱桃木弧形卷草纹琴行多层展示挂架，底铺深蓝绒毯护垫，架上陈列梨形鲁特琴、云杉小提琴配琴弓与金色凯尔特竖琴，下设松香弦卷抽屉，旁配黄铜节拍摆与琉璃花瓣壁灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'display_shelf',
    interactionActionId: 'select_display_lute',
    tags: Object.freeze(['premises', 'furnishing', 'luthier', 'display_shelf', 'instrument_rack']),
});

const VS = 0.016;
const GRID_W = 104;
const GRID_H = 128;
const GRID_D = 48;

// Exact occupied footprint envelope: X = 6..97 (1.472m), Z = 6..41 (0.576m)
const ENV_X0 = 6;
const ENV_X1 = 97;
const ENV_Z0 = 6;
const ENV_Z1 = 41;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 24.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const METRONOME_NODE = 'luthier_metronome_pendulum';

const PALETTE = Object.freeze({
    cherryDark: 0x4d2219,
    cherryMid: 0x7d3726,
    cherryWarm: 0xa85236,
    spruceGold: 0xd6a65c,
    sprucePale: 0xe8c88c,
    mapleFlame: 0xb56d36,
    ebonyBlack: 0x1b1d22,
    velvetNavy: 0x1a2a47,
    velvetTrim: 0x2d446e,
    sheetParchment: 0xf0e5c8,
    rosinAmber: 0xd48524,
    silkBurgundy: 0x822634,
    brassDark: 0x856224,
    brassMid: 0xc99a3c,
    brassBright: 0xf2d16b,
    stringSilver: 0xdbe4f0,
    petalRoseGlass: 0xf2a785,
    petalAmber: 0xffca5c,
    petalCore: 0xfff5c4,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_CHERRY_DARK = paint('timber', PALETTE.cherryDark);
const P_CHERRY_MID = paint('timber', PALETTE.cherryMid);
const P_CHERRY_WARM = paint('timber', PALETTE.cherryWarm);
const P_SPRUCE_GOLD = paint('timber', PALETTE.spruceGold);
const P_SPRUCE_PALE = paint('timber', PALETTE.sprucePale);
const P_MAPLE = paint('timber', PALETTE.mapleFlame);
const P_EBONY = paint('timber', PALETTE.ebonyBlack);
const P_VELVET_NAVY = paint('silk', PALETTE.velvetNavy);
const P_VELVET_TRIM = paint('silk', PALETTE.velvetTrim);
const P_PARCHMENT = paint('plaster', PALETTE.sheetParchment);
const P_ROSIN = paint('glaze', PALETTE.rosinAmber);
const P_BURGUNDY = paint('silk', PALETTE.silkBurgundy);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_STRING_SILVER = paint('metal', PALETTE.stringSilver);
const P_PETAL_GLASS = paint('glaze', PALETTE.petalRoseGlass);
const P_PETAL_AMBER = paint('metal', PALETTE.petalAmber);
const P_PETAL_CORE = paint('metal', PALETTE.petalCore);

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
    shortName: 'lute_chord_rack',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['display', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.736, y: 0, z: -0.288 }),
        max: Object.freeze({ x: 0.736, y: 2.016, z: 0.288 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'lute_chord_rack',
    functionalSlotType: 'display_shelf',
    interactionType: 'select_display_lute',
    surfaceTopY: wy(35),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(52), z: wz(24), hx: 0.56, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_lute_rack_front', '乐器挂弦架正面赏琴位', [wx(52), 0, wz(52)], [wx(52), wy(68), wz(34)], [wx(52), 0, wz(58)]),
        makeSocket('sock_lute_rack_ledge', '下层绒垫配件与乐谱台', [wx(52), 0, wz(50)], [wx(52), wy(35), wz(34)], [wx(52), 0, wz(56)]),
        makeSocket('sock_lute_metronome', '樱桃木台角黄铜节拍摆', [wx(88), 0, wz(50)], [wx(88), wy(46), wz(36)], [wx(88), 0, wz(56)], METRONOME_NODE),
        makeSocket('sock_lute_sconces', '顶梁两端琉璃花瓣壁灯', [wx(52), 0, wz(52)], [wx(52), wy(108), wz(24)], [wx(52), 0, wz(58)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: METRONOME_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        speed: 3.8,
        amplitude: 0.24,
        pivot: Object.freeze([wx(88), wy(40), wz(36)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'lute_rack_display',
            kind: 'station',
            domain: 'music_craft',
            socket: 'sock_lute_rack_front',
            at: Object.freeze([wx(52), wy(68), wz(26)]),
        }),
        Object.freeze({
            id: 'lute_accessory_ledge',
            kind: 'surface',
            socket: 'sock_lute_rack_ledge',
            at: Object.freeze([wx(52), wy(35), wz(30)]),
            clearanceM: Object.freeze([1.1, 0.28, 0.24]),
            accepts: Object.freeze(['lute', 'violin', 'rosin_box', 'sheet_music', 'instrument', 'musical_instrument', 'parchment', 'scroll']),
        }),
        Object.freeze({
            id: 'control_metronome_pendulum',
            kind: 'control',
            socket: 'sock_lute_metronome',
            node: METRONOME_NODE,
            at: Object.freeze([wx(88), wy(46), wz(36)]),
        }),
        Object.freeze({
            id: 'light_petal_sconces',
            kind: 'light',
            socket: 'sock_lute_sconces',
            at: Object.freeze([wx(52), wy(108), wz(21)]),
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
// KINETIC CHILD: OSCILLATING BRASS METRONOME PENDULUM (mode: 'oscillate', axis: [0,0,1])
// =============================================================================

function buildMetronomePendulumGrid() {
    // 6x18x4 subgrid: slender brass pendulum rod + sliding trapezoidal brass weight + lower pivot bob
    const sx = 6;
    const sy = 18;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    // Lower pivot hub (y = 0..3)
    paintBox(sub, 2, 0, 1, 3, 3, 2, P_BRASS_DARK, 'metal');
    // Slender vertical brass pendulum wand (y = 3..17)
    paintBox(sub, 2, 3, 1, 3, 17, 2, P_STRING_SILVER, 'metal');
    // Sliding trapezoidal brass tempo weight (y = 10..14)
    paintBox(sub, 1, 10, 0, 4, 13, 3, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, 2, 14, 1, 3, 15, 2, P_BRASS_MID, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.62,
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
    // 1. GROUNDED CHERRYWOOD PLINTH, DEEP-NAVY VELVET MAT & ACCESSORY CHEST (Y = 0..35)
    // =========================================================================
    // Full-envelope cherrywood scroll base plinth grounded at Y = 0..5
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 4, ENV_Z1, P_CHERRY_DARK, 'wood');
    for (const [cx, cz] of [[ENV_X0, ENV_Z0], [ENV_X1 - 4, ENV_Z0], [ENV_X0, ENV_Z1 - 4], [ENV_X1 - 4, ENV_Z1 - 4]]) {
        paintBox(g, cx, 0, cz, cx + 4, 5, cz + 4, P_BRASS_DARK, 'metal');
        paintBox(g, cx + 1, 5, cz + 1, cx + 3, 5, cz + 3, P_BRASS_BRIGHT, 'metal');
    }
    // Deep-navy velvet protective display mat inset across the front apron (Y = 4..6, Z = 26..40)
    paintBox(g, 11, 4, 26, 92, 5, 40, P_VELVET_NAVY, 'wood');
    paintBox(g, 11, 5, 39, 92, 5, 39, P_BRASS_MID, 'metal');

    // Lower luthier's accessory chest (X = 10..93, Z = 8..31, Y = 5..33)
    paintBox(g, 10, 5, 8, 93, 33, 31, P_CHERRY_MID, 'wood');
    // Left & Right open-front accessory trays showing rosin cakes, coiled strings & sheet music
    clearBox(g, 14, 12, 12, 48, 28, 31);
    clearBox(g, 55, 12, 12, 89, 28, 31);
    // Pulled-out lower drawer fronts with brass handles (Y = 12..19, Z = 30..36)
    paintBox(g, 14, 12, 13, 48, 18, 36, P_CHERRY_DARK, 'wood');
    clearBox(g, 16, 14, 15, 46, 18, 34);
    paintBox(g, 28, 14, 36, 34, 16, 37, P_BRASS_BRIGHT, 'metal');
    // Amber rosin cake boxes & coiled silver spare strings nestled inside left open drawer!
    paintBox(g, 18, 14, 18, 26, 19, 28, P_SPRUCE_GOLD, 'wood');
    paintBox(g, 20, 15, 20, 24, 20, 26, P_ROSIN, 'stone');
    for (let x = 31; x <= 43; x++) {
        for (let z = 19; z <= 31; z++) {
            const r = Math.hypot(x - 37, z - 25);
            if (r >= 3.2 && r <= 5.4) {
                paintBox(g, x, 14, z, x, 17, z, (r > 4.4 ? P_BRASS_BRIGHT : P_STRING_SILVER), 'metal');
            }
        }
    }
    // Right cubby: rolled parchment sheet music scrolls tied with burgundy silk ribbons
    for (let i = 0; i < 3; i++) {
        const sx = 60 + i * 9;
        paintBox(g, sx, 13, 15, sx + 5, 17, 32, P_PARCHMENT, 'stone');
        paintBox(g, sx, 13, 22, sx + 5, 17, 25, P_BURGUNDY, 'wood');
    }

    // Velvet-lined upper instrument resting ledge (Y = 33..35, X = 9..94, Z = 8..37)
    paintBox(g, 9, 33, 8, 94, 35, 37, P_CHERRY_DARK, 'wood');
    paintBox(g, 12, 35, 12, 91, 35, 35, P_VELVET_NAVY, 'wood');
    paintBox(g, 9, 35, 37, 94, 35, 37, P_BRASS_MID, 'metal');

    // =========================================================================
    // 2. ARCHED CHERRYWOOD SCROLLWORK BACKBOARD & MULTI-TIER HANGING FRAME (Y = 35..124)
    // =========================================================================
    // Twin vertical carved cherrywood side pilasters (X = 10..15 and X = 88..93, Z = 9..18, Y = 35..112)
    for (const px of [10, 88]) {
        paintBox(g, px, 35, 9, px + 5, 112, 17, P_CHERRY_MID, 'wood');
        paintBox(g, px + 1, 38, 17, px + 4, 108, 18, P_BRASS_DARK, 'metal');
        // Sweeping S-scroll cherrywood side buttresses descending down to the ledge (Z = 17..28)
        for (let y = 36; y <= 60; y++) {
            const t = (y - 36) / 24;
            const sz = Math.round(28 - t * 11 + Math.sin(t * Math.PI) * 3);
            paintBox(g, px + 1, y, 16, px + 4, y, sz, P_CHERRY_WARM, 'wood');
        }
    }
    // Recessed paneled cherrywood & navy-velvet acoustic display backboard (X = 15..88, Z = 9..13, Y = 35..112)
    paintBox(g, 15, 35, 9, 88, 110, 12, P_CHERRY_DARK, 'wood');
    paintBox(g, 18, 38, 12, 85, 104, 13, P_VELVET_NAVY, 'wood');
    // Decorative brass filigree lyre medallion on BOTH front (Z=13) and back (Z=9) of backboard
    for (let x = 38; x <= 66; x++) {
        for (let y = 58; y <= 88; y++) {
            const r = Math.hypot(x - 52, y - 73);
            if (r >= 11.5 && r <= 13.0) {
                g.set(x, y, 8, P_BRASS_MID(x, y, 8), 'metal');
            }
        }
    }

    // Arched cathedral cherrywood scroll pediment crown (Y = 108..125, X = 8..95)
    for (let x = 8; x <= 95; x++) {
        const nx = (x - 51.5) / 43.5;
        const archY = Math.round(111 + Math.cos(nx * Math.PI * 0.5) * 12);
        paintBox(g, x, 108, 9, x, archY, 17, P_CHERRY_DARK, 'wood');
        paintBox(g, x, archY, 9, x, archY + 1, 18, P_BRASS_MID, 'metal');
    }
    // Crown central brass lyre crest finial (X = 48..55, Y = 122..127)
    paintBox(g, 50, 122, 12, 53, 127, 15, P_BRASS_BRIGHT, 'metal');

    // Horizontal brass & velvet-padded instrument hanging rail (Y = 93..96, Z = 13..22)
    paintBox(g, 15, 93, 13, 88, 96, 17, P_CHERRY_WARM, 'wood');
    paintBox(g, 15, 94, 17, 88, 95, 19, P_BRASS_BRIGHT, 'metal');
    for (const yx of [28, 52, 75]) {
        paintBox(g, yx - 3, 93, 18, yx + 3, 95, 22, P_BRASS_MID, 'metal');
        paintBox(g, yx - 2, 94, 19, yx + 2, 95, 21, P_VELVET_TRIM, 'wood');
    }

    // =========================================================================
    // 3. THREE SCULPTED CLASSICAL INSTRUMENTS (LUTE, VIOLIN + BOW, CELTIC HARP)
    // =========================================================================
    // A. LEFT: Pear-Shaped Renaissance Lute (cx = 28, Y = 40..101, Z = 17..29)
    const lx = 28;
    for (let y = 40; y <= 73; y++) {
        const ny = (y - 54) / 18;
        const rx = y < 56 ? (9.5 * Math.sqrt(Math.max(0.1, 1 - ((y - 54) / 14) ** 2))) : (9.5 * (1 - (y - 56) / 21));
        const rz = 6.2 * Math.sqrt(Math.max(0.1, 1 - ny * ny * 0.8));
        for (let x = lx - 10; x <= lx + 10; x++) {
            for (let z = 16; z <= 27; z++) {
                const dx = (x - lx) / Math.max(1.5, rx);
                const dz = (z - 22) / Math.max(1.5, rz);
                if (z <= 22 && dx * dx + dz * dz <= 1.0) {
                    // Vaulted ribbed cherry/maple back shell
                    const rib = (Math.abs(x - lx) % 3 === 0) ? P_CHERRY_DARK : P_MAPLE;
                    g.set(x, y, z, rib(x, y, z), 'wood');
                } else if (z === 23 && Math.abs(x - lx) <= rx) {
                    // Pale spruce flat soundboard with dark rosette soundhole
                    const rHole = Math.hypot(x - lx, y - 55);
                    if (rHole <= 2.6) {
                        g.set(x, y, z, ((x + y) % 2 === 0 ? P_BRASS_DARK : P_EBONY)(x, y, z), 'metal');
                    } else {
                        g.set(x, y, z, P_SPRUCE_PALE(x, y, z), 'wood');
                    }
                }
            }
        }
    }
    // Lute neck, ebony fretboard, bent pegbox & taut silver strings (Y = 72..100)
    paintBox(g, lx - 2, 72, 20, lx + 2, 95, 22, P_EBONY, 'wood');
    paintBox(g, lx - 2, 94, 15, lx + 2, 99, 21, P_CHERRY_DARK, 'wood'); // bent pegbox
    paintBox(g, lx - 3, 46, 24, lx + 3, 48, 24, P_EBONY, 'wood'); // bridge
    for (const sx of [lx - 1, lx + 1]) {
        paintBox(g, sx, 48, 24, sx, 94, 24, P_STRING_SILVER, 'metal');
    }

    // B. CENTER: Spruce & Flame-Maple Classical Violin + Horsehair Bow (cx = 52, Y = 44..102, Z = 18..26)
    const vx = 52;
    for (let y = 44; y <= 76; y++) {
        // Hourglass figure-8 bouts: lower bout wide (y=52), C-waist narrow (y=61), upper bout medium (y=69)
        let halfW = 0;
        if (y <= 58) halfW = 7.2 * Math.sqrt(Math.max(0.1, 1 - ((y - 51) / 8) ** 2));
        else if (y <= 64) halfW = 4.0 + Math.abs(y - 61) * 0.6;
        else halfW = 6.0 * Math.sqrt(Math.max(0.1, 1 - ((y - 70) / 7) ** 2));
        for (let x = vx - 8; x <= vx + 8; x++) {
            if (Math.abs(x - vx) <= halfW) {
                paintBox(g, x, y, 19, x, y, 22, P_MAPLE, 'wood');
                const isFhole = (y >= 56 && y <= 63 && (Math.abs(x - (vx - 3)) < 0.6 || Math.abs(x - (vx + 3)) < 0.6));
                g.set(x, y, 23, (isFhole ? P_EBONY : P_SPRUCE_GOLD)(x, y, 23), 'wood');
            }
        }
    }
    // Ebony chinrest, tailpiece, fingerboard, carved scroll volute & strings
    paintBox(g, vx - 5, 45, 24, vx - 1, 50, 24, P_EBONY, 'wood');
    paintBox(g, vx - 1, 47, 24, vx + 1, 54, 24, P_EBONY, 'wood');
    paintBox(g, vx - 1, 66, 23, vx + 1, 96, 24, P_EBONY, 'wood');
    paintBox(g, vx - 1, 96, 21, vx + 1, 102, 24, P_MAPLE, 'wood'); // scroll volute
    paintBox(g, vx, 54, 24, vx, 96, 24, P_STRING_SILVER, 'metal');
    // Slender diagonal violin bow clipped alongside (X = 59..62, Y = 42..96)
    paintBox(g, 60, 42, 21, 61, 96, 21, P_CHERRY_DARK, 'wood');
    paintBox(g, 60, 44, 22, 60, 94, 22, P_PARCHMENT, 'stone');

    // C. RIGHT: Gilded Celtic Frame Harp (X = 67..86, Y = 38..94, Z = 17..26)
    // Tapered spruce soundbox leaning right (Y = 38..84)
    for (let y = 38; y <= 84; y++) {
        const t = (y - 38) / 46;
        const sx = Math.round(70 + t * 13); // 70 -> 83
        paintBox(g, sx - 2, y, 18, sx + 2, y, 24, P_SPRUCE_GOLD, 'wood');
        paintBox(g, sx - 2, y, 24, sx + 2, y, 24, P_BRASS_BRIGHT, 'metal');
    }
    // Carved gilded brass forepillar column on left (X = 68..70, Y = 38..88)
    paintBox(g, 68, 38, 19, 70, 88, 23, P_BRASS_MID, 'metal');
    paintBox(g, 67, 86, 19, 71, 91, 24, P_BRASS_BRIGHT, 'metal');
    // Sweeping gilded harmonic-curve top neck bridging pillar to soundbox (X = 68..85, Y = 82..91)
    for (let x = 68; x <= 85; x++) {
        const t = (x - 68) / 17;
        const ny = Math.round(88 - Math.sin(t * Math.PI) * 5 - t * 4);
        paintBox(g, x, ny, 19, x, ny + 3, 23, P_BRASS_BRIGHT, 'metal');
    }
    // Gilded harp base foot & 7 taut vertical silver/gold strings inside the open harp triangle!
    paintBox(g, 67, 36, 18, 75, 39, 25, P_BRASS_DARK, 'metal');
    for (let i = 0; i < 6; i++) {
        const sx = 72 + i * 2;
        const yBot = 40 + i * 6;
        const yTop = 86 - Math.round(i * 1.1);
        paintBox(g, sx, yBot, 21, sx, yTop, 21, i % 2 === 0 ? P_STRING_SILVER : P_BRASS_BRIGHT, 'metal');
    }

    // =========================================================================
    // 4. FRONT-RIGHT PYRAMIDAL CHERRYWOOD METRONOME HOUSING (X = 83..93, Z = 29..36, Y = 36..54)
    // =========================================================================
    for (let y = 36; y <= 54; y++) {
        const inset = Math.floor(((y - 36) / 18) * 3);
        paintBox(g, 83 + inset, y, 29 + inset, 93 - inset, y, 35, P_CHERRY_DARK, 'wood');
    }
    // Brass tempo scale plate recessed on front face of metronome (Z = 35)
    paintBox(g, 86, 39, 35, 90, 52, 35, P_BRASS_MID, 'metal');

    // =========================================================================
    // 5. TWIN TOP-BEAM WARM PETAL-GLASS WALL SCONCES (BRIGHT FRONT / BACK / SIDE NIGHT!)
    // =========================================================================
    const sconces = [
        { wallX: 10, outDir: -1, lx: 8 },
        { wallX: 93, outDir: 1, lx: 95 },
    ];
    for (const sc of sconces) {
        // Curved brass S-arm bracket bolted to upper side pilaster (Y = 100..105, Z = 14..22)
        paintBox(g, Math.min(sc.wallX, sc.lx), 101, 16, Math.max(sc.wallX, sc.lx), 104, 21, P_BRASS_MID, 'metal');
        paintBox(g, sc.lx - 2, 103, 19, sc.lx + 2, 105, 23, P_BRASS_BRIGHT, 'metal');
        // Sculpted rose-glass petal calyx cradling a bright 4x5x4 warm amber emissive_glow core (Y = 105..112)
        paintBox(g, sc.lx - 2, 105, 19, sc.lx + 2, 107, 23, P_PETAL_GLASS, 'stone');
        paintBox(g, sc.lx - 2, 107, 19, sc.lx + 2, 111, 23, P_PETAL_AMBER, 'emissive_glow');
        paintBox(g, sc.lx - 1, 108, 20, sc.lx + 1, 112, 22, P_PETAL_CORE, 'emissive_glow');
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const metronomeGrid = buildMetronomePendulumGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(metronomeGrid, METRONOME_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.44,
        metalness: 0.34,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic oscillating brass metronome pendulum (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, METRONOME_NODE, metronomeGrid, [wx(88), wy(38), wz(36)], [wx(88), wy(40), wz(36)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
