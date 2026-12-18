/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_pitch_resonance_desk.js
 * Phase 5 (Wave P5B20) Pure-Hard-Voxel Furnishing Upgrade:
 * `c8_shop_furn_pitch_resonance_desk` (调音共鸣台 / Acoustic Pitch Resonance Bench).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel luthier's acoustic pitch & resonance workbench:
 * - Grounded spruce & flamed-maple inlaid luthiery desk with brass leg ferrules and lower tonewood seasoning shelf
 * - Vaulted spruce acoustic monochord soundbox with twin carved F-holes, brass tuning pegs, and taut test strings
 * - Stepped rack of seven graduated brass & steel tuning forks and a flared brass gramophone-style listening horn
 * - Arched brass gallows suspending a kinetic oscillating acoustic resonance pendulum (`mode: 'oscillate', axis: [0,0,1]`)
 * - Unfinished spruce violin belly blank, amber/crimson varnish bottles, and a brass gooseneck green-shade desk lamp (`emissive_glow`)
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_pitch_resonance_desk';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_pitch_resonance_desk',
    name: '调音共鸣台',
    nameEn: 'Acoustic Pitch Resonance Bench',
    lore: '云杉与虎纹枫木镶嵌的制琴师调音共鸣工作桌，桌面固定拱形双 F 孔测音共鸣箱、阶梯黄铜音叉排、黄铜听音喇叭、测音摆锤、小提琴毛坯与鹅颈暖光制琴台灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'workbench_anvil',
    interactionActionId: 'tune_instrument_pitch',
    tags: Object.freeze(['premises', 'furnishing', 'luthier', 'workbench_anvil', 'tuning_bench']),
});

const VS = 0.015;
const GRID_W = 108;
const GRID_H = 92;
const GRID_D = 60;

// Exact occupied footprint envelope: X = 6..101 (1.44m), Z = 6..53 (0.72m)
const ENV_X0 = 6;
const ENV_X1 = 101;
const ENV_Z0 = 6;
const ENV_Z1 = 53;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 54.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 30.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PENDULUM_NODE = 'resonance_tuning_pendulum';

const PALETTE = Object.freeze({
    walnutDark: 0x42291a,
    mahoganyTrim: 0x6b2f20,
    mapleFlame: 0x9e5d32,
    spruceGold: 0xd6a65c,
    sprucePale: 0xebd09a,
    ebonyBlack: 0x1b1d22,
    brassDark: 0x825f24,
    brassMid: 0xc99a3c,
    brassBright: 0xf2d16b,
    steelFork: 0xc8d4e3,
    stringSilver: 0xe2ecf7,
    feltTeal: 0x2c5c55,
    sheetIvory: 0xf2e7cd,
    varnishAmber: 0xc96c22,
    varnishCrimson: 0x8f2424,
    enamelGreen: 0x284d3e,
    lampAmber: 0xffc852,
    lampCore: 0xfff3ba,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_WALNUT = paint('timber', PALETTE.walnutDark);
const P_MAHOGANY = paint('timber', PALETTE.mahoganyTrim);
const P_MAPLE = paint('timber', PALETTE.mapleFlame);
const P_SPRUCE_GOLD = paint('timber', PALETTE.spruceGold);
const P_SPRUCE_PALE = paint('timber', PALETTE.sprucePale);
const P_EBONY = paint('timber', PALETTE.ebonyBlack);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_STEEL = paint('metal', PALETTE.steelFork);
const P_STRING = paint('metal', PALETTE.stringSilver);
const P_FELT = paint('silk', PALETTE.feltTeal);
const P_SHEET = paint('plaster', PALETTE.sheetIvory);
const P_VARNISH_AMBER = paint('glaze', PALETTE.varnishAmber);
const P_VARNISH_RED = paint('glaze', PALETTE.varnishCrimson);
const P_ENAMEL = paint('metal', PALETTE.enamelGreen);
const P_LAMP_AMBER = paint('metal', PALETTE.lampAmber);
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
    shortName: 'pitch_resonance_desk',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.72, y: 0, z: -0.36 }),
        max: Object.freeze({ x: 0.72, y: 1.335, z: 0.36 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'pitch_resonance_desk',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'tune_instrument_pitch',
    surfaceTopY: wy(50),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(44), z: wz(33), hx: 0.34, hz: 0.18 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_resonance_desk_front', '调音共鸣台正面试音位', [wx(48), 0, wz(60)], [wx(48), wy(54), wz(46)], [wx(48), 0, wz(66)]),
        makeSocket('sock_resonance_bench_top', '拱形双F孔测音共鸣工作面', [wx(44), 0, wz(58)], [wx(44), wy(56), wz(33)], [wx(44), 0, wz(64)]),
        makeSocket('sock_resonance_pendulum', '左后测音共鸣黄铜摆锤', [wx(19), 0, wz(58)], [wx(19), wy(64), wz(17)], [wx(19), 0, wz(64)], PENDULUM_NODE),
        makeSocket('sock_resonance_lamp', '右后黄铜鹅颈制琴台灯', [wx(85), 0, wz(58)], [wx(85), wy(76), wz(20)], [wx(85), 0, wz(64)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: PENDULUM_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        speed: 4.2,
        amplitude: 0.22,
        pivot: Object.freeze([wx(19), wy(75), wz(17)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'pitch_resonance_station',
            kind: 'station',
            domain: 'music_craft',
            socket: 'sock_resonance_desk_front',
            at: Object.freeze([wx(48), wy(54), wz(33)]),
        }),
        Object.freeze({
            id: 'resonance_bench_surface',
            kind: 'surface',
            socket: 'sock_resonance_bench_top',
            at: Object.freeze([wx(44), wy(56), wz(33)]),
            clearanceM: Object.freeze([0.64, 0.28, 0.34]),
            accepts: Object.freeze(['violin_blank', 'tuning_fork', 'varnish_bottle', 'instrument', 'musical_instrument', 'tool', 'bottle']),
        }),
        Object.freeze({
            id: 'control_resonance_pendulum',
            kind: 'control',
            socket: 'sock_resonance_pendulum',
            node: PENDULUM_NODE,
            at: Object.freeze([wx(19), wy(64), wz(17)]),
        }),
        Object.freeze({
            id: 'light_luthier_desk_lamp',
            kind: 'light',
            socket: 'sock_resonance_lamp',
            at: Object.freeze([wx(85), wy(76), wz(20)]),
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
// KINETIC CHILD: OSCILLATING BRASS ACOUSTIC RESONANCE PENDULUM (mode: 'oscillate')
// =============================================================================

function buildResonancePendulumGrid() {
    // 8x20x6 subgrid: brass suspension eye, slender steel rod, sculpted lenticular brass bob & pointer tip
    const sx = 8;
    const sy = 20;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    // Top suspension collar (y = 17..19)
    paintBox(sub, 3, 17, 2, 4, 19, 3, P_BRASS_BRIGHT, 'metal');
    // Slender vertical steel pendulum rod (y = 6..17)
    paintBox(sub, 3, 6, 2, 4, 17, 3, P_STEEL, 'metal');
    // Heavy lenticular brass resonance bob (y = 2..8)
    for (let x = 1; x <= 6; x++) {
        for (let y = 2; y <= 8; y++) {
            const r = Math.hypot(x - 3.5, y - 5);
            if (r <= 2.9) {
                paintBox(sub, x, y, 1, x, y, 4, r <= 1.5 ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
            }
        }
    }
    // Fine bottom brass indicator pointer tip (y = 0..2)
    paintBox(sub, 3, 0, 2, 4, 2, 3, P_BRASS_DARK, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.4,
        metalness: 0.64,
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
    // 1. SPRUCE & FLAMED-MAPLE INLAID LUTHIER'S DESK FRAME (Y = 0..50)
    // =========================================================================
    // Four tapered walnut & flamed-maple legs with brass floor ferrules touching full envelope
    const legPos = [
        [ENV_X0 + 1, ENV_Z0 + 1],
        [ENV_X1 - 6, ENV_Z0 + 1],
        [ENV_X0 + 1, ENV_Z1 - 6],
        [ENV_X1 - 6, ENV_Z1 - 6],
    ];
    for (const [lx, lz] of legPos) {
        // Brass floor shoe (Y = 0..4)
        paintBox(g, lx, 0, lz, lx + 5, 4, lz + 5, P_BRASS_DARK, 'metal');
        paintBox(g, lx + 1, 4, lz + 1, lx + 4, 5, lz + 4, P_BRASS_BRIGHT, 'metal');
        // Turned maple & walnut leg column (Y = 5..46)
        paintBox(g, lx + 1, 5, lz + 1, lx + 4, 46, lz + 4, P_MAPLE, 'wood');
        paintBox(g, lx, 12, lz, lx + 5, 16, lz + 5, P_WALNUT, 'wood');
    }
    // Lower H-stretcher frame & tonewood seasoning shelf (Y = 12..15, X = 11..96, Z = 10..49)
    paintBox(g, 11, 12, 10, 96, 15, 49, P_WALNUT, 'wood');
    // Seasoned bookmatched spruce tonewood billets & maple rib strips stacked on lower shelf (Y = 16..24)
    paintBox(g, 16, 16, 16, 46, 20, 32, P_SPRUCE_PALE, 'wood');
    paintBox(g, 18, 21, 18, 44, 24, 30, P_SPRUCE_GOLD, 'wood');
    paintBox(g, 58, 16, 18, 86, 19, 36, P_MAPLE, 'wood');
    paintBox(g, 62, 20, 22, 82, 22, 34, P_MAHOGANY, 'wood');

    // Under-table hollow acoustic resonance apron with brass sound-vent grilles (Y = 38..46)
    paintBox(g, 9, 38, 9, 98, 46, 50, P_MAHOGANY, 'wood');
    clearBox(g, 14, 38, 14, 93, 45, 45);
    for (let x = 22; x <= 84; x += 12) {
        paintBox(g, x, 40, 50, x + 6, 44, 50, P_BRASS_MID, 'metal');
        paintBox(g, x + 1, 41, 50, x + 5, 43, 50, P_EBONY, 'wood');
    }

    // Thick inlaid flamed-maple & pale-spruce tabletop touching full ENV_X0..ENV_X1, ENV_Z0..ENV_Z1 (Y = 46..50)
    paintBox(g, ENV_X0, 46, ENV_Z0, ENV_X1, 49, ENV_Z1, P_MAPLE, 'wood');
    paintBox(g, ENV_X0 + 2, 50, ENV_Z0 + 2, ENV_X1 - 2, 50, ENV_Z1 - 2, P_SPRUCE_GOLD, 'wood');
    // Mahogany & brass inlay purfling border around the tabletop perimeter
    paintBox(g, ENV_X0, 50, ENV_Z0, ENV_X1, 50, ENV_Z0 + 1, P_MAHOGANY, 'wood');
    paintBox(g, ENV_X0, 50, ENV_Z1 - 1, ENV_X1, 50, ENV_Z1, P_MAHOGANY, 'wood');
    paintBox(g, ENV_X0, 50, ENV_Z0, ENV_X0 + 1, 50, ENV_Z1, P_MAHOGANY, 'wood');
    paintBox(g, ENV_X1 - 1, 50, ENV_Z0, ENV_X1, 50, ENV_Z1, P_MAHOGANY, 'wood');
    for (const [cx, cz] of [[ENV_X0, ENV_Z0], [ENV_X1 - 3, ENV_Z0], [ENV_X0, ENV_Z1 - 3], [ENV_X1 - 3, ENV_Z1 - 3]]) {
        paintBox(g, cx, 46, cz, cx + 3, 50, cz + 3, P_BRASS_MID, 'metal');
    }

    // =========================================================================
    // 2. CENTER: VAULTED ACOUSTIC RESONANCE SOUNDBOX WITH TWIN F-HOLES & STRINGS
    // =========================================================================
    // Teal-felt isolation pad under the soundbox (X = 24..64, Z = 23..45, Y = 51)
    paintBox(g, 24, 51, 23, 64, 51, 45, P_FELT, 'wood');
    // Vaulted arched pale-spruce & maple acoustic resonance box (X = 26..62, Z = 25..43, Y = 52..60)
    for (let x = 26; x <= 62; x++) {
        for (let z = 25; z <= 43; z++) {
            const dz = (z - 34) / 9;
            const archH = Math.round(57 + Math.cos(dz * Math.PI * 0.5) * 3);
            paintBox(g, x, 52, z, x, archH - 1, z, P_MAPLE, 'wood');
            g.set(x, archH, z, P_SPRUCE_PALE(x, archH, z), 'wood');
        }
    }
    // Hollow resonance chamber interior & twin sculpted dark F-holes on the vaulted top
    clearBox(g, 29, 53, 28, 59, 57, 40);
    for (const fz of [29, 39]) {
        clearBox(g, 38, 57, fz, 49, 60, fz);
        paintBox(g, 37, 58, fz - 1, 38, 59, fz + 1, P_EBONY, 'wood');
        paintBox(g, 49, 58, fz - 1, 50, 59, fz + 1, P_EBONY, 'wood');
    }
    // Ebony tailpiece (X=27..29), bridge (X=51..52), brass tuning pegs (X=59..62), and 4 taut silver strings!
    paintBox(g, 27, 58, 30, 29, 61, 38, P_EBONY, 'wood');
    paintBox(g, 51, 59, 30, 52, 62, 38, P_EBONY, 'wood');
    for (let i = 0; i < 4; i++) {
        const sz = 31 + i * 2;
        paintBox(g, 59, 58, sz, 61, 62, sz, P_BRASS_BRIGHT, 'metal'); // brass tuning peg
        paintBox(g, 29, 61, sz, 59, 61, sz, P_STRING, 'metal');       // taut test string
    }

    // =========================================================================
    // 3. REAR-CENTER: GRADUATED STEPPED BRASS & STEEL TUNING-FORK RACK
    // =========================================================================
    // Stepped walnut & teal-felt display plinth (X = 30..64, Z = 10..17, Y = 51..56)
    paintBox(g, 30, 51, 10, 64, 54, 17, P_WALNUT, 'wood');
    paintBox(g, 31, 55, 11, 63, 55, 16, P_FELT, 'wood');
    // 7 graduated U-shaped tuning forks ascending in height from right (high pitch) to left (low pitch)
    for (let i = 0; i < 7; i++) {
        const fx = 33 + i * 5;
        const forkTop = 69 - i * 2; // 69 down to 57
        const fp = (i % 2 === 0) ? P_BRASS_BRIGHT : P_STEEL;
        paintBox(g, fx, 55, 13, fx, 57, 14, P_BRASS_DARK, 'metal'); // stem
        paintBox(g, fx - 1, 57, 13, fx + 1, 58, 14, fp, 'metal');   // U-base
        paintBox(g, fx - 1, 58, 13, fx - 1, forkTop, 14, fp, 'metal'); // left tine
        paintBox(g, fx + 1, 58, 13, fx + 1, forkTop, 14, fp, 'metal'); // right tine
    }

    // =========================================================================
    // 4. RIGHT-REAR: MINIATURE FLARED BRASS GRAMOPHONE LISTENING HORN
    // =========================================================================
    // Acoustic walnut pedestal & brass elbow (X = 68..81, Z = 12..24, Y = 51..66)
    paintBox(g, 71, 51, 14, 79, 55, 22, P_WALNUT, 'wood');
    paintBox(g, 73, 55, 16, 77, 62, 20, P_BRASS_DARK, 'metal');
    // Flared octagonal golden-brass horn bell opening forward-left toward the resonance soundbox
    for (let step = 0; step <= 11; step++) {
        const hx = Math.round(75 - step * 0.65);
        const hy = Math.round(62 + step * 0.72);
        const hz = Math.round(18 + step * 0.55);
        const rad = 1.4 + (step / 11) * 4.4;
        for (let dy = -6; dy <= 6; dy++) {
            for (let dx = -6; dx <= 6; dx++) {
                const r = Math.hypot(dx, dy);
                if (r <= rad && r >= Math.max(0, rad - 1.3)) {
                    const px = hx + dx;
                    const py = hy + dy;
                    if (px >= ENV_X0 && px <= ENV_X1 && py >= 52 && py < GRID_H) {
                        g.set(px, py, hz, (step >= 9 ? P_BRASS_BRIGHT : P_BRASS_MID)(px, py, hz), 'metal');
                    }
                }
            }
        }
    }

    // =========================================================================
    // 5. LEFT-REAR: ARCHED BRASS PENDULUM GALLOWS & FRONT-LEFT SHEET MUSIC
    // =========================================================================
    // Grounded walnut base & arched brass gallows frame straddling kinetic pendulum at X = 19, Z = 17
    paintBox(g, 11, 51, 12, 27, 54, 22, P_WALNUT, 'wood');
    paintBox(g, 12, 54, 16, 14, 76, 18, P_BRASS_DARK, 'metal');
    paintBox(g, 24, 54, 16, 26, 76, 18, P_BRASS_DARK, 'metal');
    paintBox(g, 12, 75, 16, 26, 78, 18, P_BRASS_BRIGHT, 'metal');
    // Secondary warm brass tuning-sight lamp jewel on left gallows post (visible in Side Night view too!)
    paintBox(g, 10, 68, 15, 12, 72, 19, P_LAMP_AMBER, 'emissive_glow');

    // Open ivory sheet music folio & small brass tuning hammer on front-left tabletop (X = 10..22, Z = 32..46)
    paintBox(g, 10, 51, 32, 21, 51, 46, P_SHEET, 'stone');
    paintBox(g, 12, 52, 34, 19, 52, 34, P_EBONY, 'wood');
    paintBox(g, 12, 52, 38, 19, 52, 38, P_EBONY, 'wood');
    paintBox(g, 12, 52, 42, 19, 52, 42, P_EBONY, 'wood');
    paintBox(g, 11, 52, 47, 19, 53, 48, P_WALNUT, 'wood'); // tuning hammer handle
    paintBox(g, 18, 52, 45, 20, 54, 49, P_BRASS_BRIGHT, 'metal'); // brass hammer head

    // =========================================================================
    // 6. FRONT-RIGHT: UNFINISHED VIOLIN BELLY BLANK & VARNISH BOTTLES
    // =========================================================================
    // Teal-felt cradle mat & pale-spruce raw violin body blank (X = 68..84, Z = 31..49, Y = 51..54)
    paintBox(g, 68, 51, 31, 84, 51, 49, P_FELT, 'wood');
    for (let z = 33; z <= 47; z++) {
        const halfW = z <= 39 ? 5.2 : (z <= 42 ? 3.2 : 4.4);
        for (let x = 70; x <= 82; x++) {
            if (Math.abs(x - 76) <= halfW) {
                paintBox(g, x, 52, z, x, 53, z, P_SPRUCE_PALE, 'wood');
            }
        }
    }
    // Two glossy amber & crimson varnish apothecary bottles with cork stoppers (X = 87..97, Z = 31..46)
    for (const [bx, bz, bp] of [[91, 35, P_VARNISH_AMBER], [93, 44, P_VARNISH_RED]]) {
        paintBox(g, bx - 2, 51, bz - 2, bx + 2, 57, bz + 2, bp, 'stone');
        paintBox(g, bx - 1, 58, bz - 1, bx + 1, 59, bz + 1, P_BRASS_MID, 'metal');
        paintBox(g, bx - 1, 60, bz - 1, bx + 1, 61, bz + 1, P_SPRUCE_GOLD, 'wood');
    }

    // =========================================================================
    // 7. REAR-RIGHT GOOSENECK BRASS LUTHIER'S DESK LAMP (BRIGHT ALL-ANGLE NIGHT!)
    // =========================================================================
    paintBox(g, 89, 51, 10, 97, 54, 18, P_BRASS_DARK, 'metal');
    paintBox(g, 91, 54, 12, 95, 56, 16, P_BRASS_MID, 'metal');
    for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const mt = 1 - t;
        const lx = Math.round(mt * mt * 93 + 2 * mt * t * 96 + t * t * 85);
        const ly = Math.round(mt * mt * 56 + 2 * mt * t * 90 + t * t * 84);
        const lz = Math.round(mt * mt * 14 + 2 * mt * t * 14 + t * t * 20);
        paintBox(g, lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, (i % 5 === 0) ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
    }
    // Green-enamel & brass banker's domed shade (X = 80..90, Y = 79..84, Z = 15..25)
    paintBox(g, 83, 83, 18, 87, 84, 22, P_BRASS_MID, 'metal');
    paintBox(g, 81, 80, 16, 89, 82, 24, P_ENAMEL, 'metal');
    paintBox(g, 80, 79, 15, 90, 79, 15, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 80, 79, 25, 90, 79, 25, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 80, 79, 15, 80, 79, 25, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 90, 79, 15, 90, 79, 25, P_BRASS_BRIGHT, 'metal');
    // Bright 5x5x5 warm amber emissive_glow bulb shining unobstructed in Front, Back, AND Side (+90°) night views!
    paintBox(g, 83, 74, 18, 87, 78, 22, P_LAMP_AMBER, 'emissive_glow');
    paintBox(g, 84, 75, 19, 86, 77, 21, P_LAMP_CORE, 'emissive_glow');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const pendulumGrid = buildResonancePendulumGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(pendulumGrid, PENDULUM_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.44,
        metalness: 0.36,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic oscillating brass resonance pendulum (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, PENDULUM_NODE, pendulumGrid, [wx(19), wy(56), wz(17)], [wx(19), wy(75), wz(17)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
