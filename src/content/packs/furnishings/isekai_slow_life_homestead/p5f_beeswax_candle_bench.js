/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_beeswax_candle_bench.js
 * Phase 5 (Wave P5B13) Homestead Workshop Furnishing Upgrade:
 * `c6_home_beeswax_candle_bench` (蜂蜡浇烛台 / Beeswax Candlemaker Bench).
 * Pack: `pack_c6_isekai_slow_life_homestead`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

function Vector3(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
Vector3.prototype.set = function (x, y, z) { this.x = x; this.y = y; this.z = z; return this; };
Vector3.prototype.copy = function (v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; };
Vector3.prototype.clone = function () { return new Vector3(this.x, this.y, this.z); };
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
Euler.prototype.set = function (x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; };
Euler.prototype.copy = function (e) { this.x = e.x; this.y = e.y; this.z = e.z; this.order = e.order ?? 'XYZ'; return this; };
Euler.prototype.clone = function () { return new Euler(this.x, this.y, this.z, this.order); };
function Quaternion(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
Quaternion.prototype.set = function (x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; };
Quaternion.prototype.copy = function (q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; };
Quaternion.prototype.clone = function () { return new Quaternion(this.x, this.y, this.z, this.w); };
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_beeswax_candle_bench';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c6_home_beeswax_candle_bench',
    name: '蜂蜡浇烛台',
    nameEn: 'Beeswax Candlemaker Dipping Bench',
    lore: '田园松木与橡木手工浇烛长台，左端砖砌炭火小灶托举红铜熔蜡大锅，中段高架木轮浸蜡吊架悬垂成排金黄与乳白蜂蜡烛，右端堆叠六角蜂巢蜡砖与点亮的试烧蜂蜡烛。',
    category: 'furnishing',
    functionalSlotType: 'workbench_craft',
    actionId: 'dip_beeswax_taper_candles',
    tags: Object.freeze(['furnishing', 'homestead', 'candlemaking', 'beeswax', 'workshop']),
});

const VS = 0.018;
const GRID_W = 109;
const GRID_H = 96;
const GRID_D = 61;

// Exact occupied footprint envelope: X = 4..104 (1.818m), Z = 4..56 (0.954m)
const ENV_X0 = 4;
const ENV_X1 = 104;
const ENV_Z0 = 4;
const ENV_Z1 = 56;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 54.5 -> wx(54) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 30.5 -> wz(30) === 0

const STOVE_CX = 23;
const STOVE_CZ = 30;
const WHEEL_CX = 58;
const WHEEL_CZ = 30;
const WHEEL_PIVOT_Y = 81;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const WHEEL_NODE = 'candle_dipping_wheel';

const PALETTE = Object.freeze({
    stoneDark: 0x4c5159,
    stoneMid: 0x676d75,
    stoneLight: 0x858b94,
    pineLight: 0xc2935b,
    pineMid: 0xa67642,
    oakDark: 0x523520,
    oakMid: 0x734d30,
    brickRed: 0x8f3c2d,
    brickDark: 0x69291e,
    mortarPale: 0xb0a492,
    copperDark: 0x854326,
    copperMid: 0xb86239,
    copperBright: 0xd98050,
    brassGold: 0xd9aa45,
    brassDeep: 0x8f6b24,
    ironDark: 0x262930,
    waxGold: 0xe6ad35,
    waxHoney: 0xd18f24,
    waxCream: 0xf2e8cc,
    waxWarm: 0xe3cf9d,
    wickDark: 0x3b3026,
    emberRed: 0xff4d1a,
    emberOrange: 0xff8c24,
    flameCore: 0xffe485,
    flameGold: 0xffba3d,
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
    shortName: 'beeswax_candle_bench',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.91, y: 0, z: -0.48 }),
        max: Object.freeze({ x: 0.91, y: 1.66, z: 0.48 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'workbench_craft',
    interactionType: 'dip_beeswax_taper_candles',
    wallAffinity: false,
    surfaceTopY: wy(43),
    lightRadiusM: 5.0,
    storageProfile: Object.freeze({
        slots: 8,
        acceptsTags: Object.freeze(['beeswax', 'candle', 'wick', 'crafting']),
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(88), z: wz(30), hx: 0.18, hz: 0.24 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_candle_bench_front', '前侧手工浇烛作业位', [wx(58), 0, wz(66)], [wx(58), wy(43), wz(48)], [wx(58), 0, wz(72)]),
        makeSocket('sock_candle_dipping_wheel', '中段木轮浸蜡吊架操控位', [wx(58), 0, wz(64)], [wx(WHEEL_CX), wy(WHEEL_PIVOT_Y), wz(WHEEL_CZ)], [wx(58), 0, wz(70)], WHEEL_NODE),
        makeSocket('sock_candle_wax_stove', '左端炭火熔蜡灶添火位', [wx(STOVE_CX), 0, wz(64)], [wx(STOVE_CX), wy(50), wz(42)], [wx(STOVE_CX), 0, wz(70)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.45,
        pivot: Object.freeze([wx(WHEEL_CX), wy(WHEEL_PIVOT_Y), wz(WHEEL_CZ)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_beeswax_candlemaker',
            kind: 'station',
            domain: 'crafting',
            socket: 'sock_candle_bench_front',
            at: Object.freeze([wx(58), wy(43), wz(30)]),
        }),
        Object.freeze({
            id: 'storage_candle_supply_drawers',
            kind: 'storage',
            socket: 'sock_candle_bench_front',
            at: Object.freeze([wx(66), wy(34), wz(44)]),
            accepts: Object.freeze(['beeswax_cake', 'wick_spool', 'taper_candle', 'herb_oil']),
            slots: 8,
        }),
        Object.freeze({
            id: 'surface_wax_molding_right',
            kind: 'surface',
            socket: 'sock_candle_bench_front',
            at: Object.freeze([wx(88), wy(43), wz(30)]),
            clearanceM: Object.freeze([0.36, 0.32, 0.48]),
            accepts: Object.freeze(['beeswax', 'candle', 'crimson_wax', 'apothecary_jar', 'honey']),
        }),
        Object.freeze({
            id: 'control_dipping_wheel',
            kind: 'control',
            socket: 'sock_candle_dipping_wheel',
            node: WHEEL_NODE,
            at: Object.freeze([wx(WHEEL_CX), wy(WHEEL_PIVOT_Y), wz(WHEEL_CZ)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setPainted(g, x, y, z, surface, baseHex, mat = 'default') {
    if (x < 0 || y < 0 || z < 0 || x >= g.dimX || y >= g.dimY || z >= g.dimZ) return;
    g.set(x, y, z, paint(surface, baseHex)(x, y, z), mat);
}

function fillPaintedBox(g, x0, y0, z0, x1, y1, z1, surface, baseHex, mat = 'default') {
    const painter = paint(surface, baseHex);
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

function buildStoneFloorAndWoodenBench(g, isLod1) {
    // 1. Grounded rustic stone workshop slab (y = 0..2, X = 4..104, Z = 4..56)
    for (let y = 0; y <= 2; y++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            for (let x = ENV_X0; x <= ENV_X1; x++) {
                const isJoint = !isLod1 && y === 2 && ((x % 9 === 0) || (z % 9 === 0));
                const hex = isJoint ? PALETTE.stoneDark : ((Math.floor(x / 9) + Math.floor(z / 9)) % 2 === 0 ? PALETTE.stoneMid : PALETTE.stoneLight);
                setPainted(g, x, y, z, 'ashlar', hex, 'default');
            }
        }
    }

    // 2. Six sturdy oak bench legs (y = 3..39)
    for (const lx of [9, 44, 96]) {
        for (const lz of [11, 45]) {
            fillPaintedBox(g, lx, 3, lz, lx + 4, 39, lz + 4, 'timber', PALETTE.oakDark);
        }
    }

    // Lower oak storage stretcher rails & slatted plank shelf (y = 11..13)
    fillPaintedBox(g, 9, 11, 11, 100, 13, 49, 'timber', PALETTE.oakMid);
    // Stored golden beeswax loaves & cotton wick spools on lower shelf (y = 14..22)
    fillPaintedBox(g, 18, 14, 18, 34, 20, 32, 'plaster', PALETTE.waxGold);
    fillPaintedBox(g, 20, 21, 20, 32, 24, 30, 'plaster', PALETTE.waxHoney);
    // Stacked wick spools & cream wax blocks on middle/right lower shelf
    fillPaintedBox(g, 52, 14, 20, 68, 21, 36, 'plaster', PALETTE.waxCream);
    fillPaintedBox(g, 76, 14, 22, 86, 22, 32, 'timber', PALETTE.pineMid);
    fillPaintedBox(g, 78, 16, 24, 84, 20, 30, 'plaster', PALETTE.waxCream);

    // 3. Under-table honey-pine apron frame & twin front drawers with brass pulls (y = 30..39)
    fillPaintedBox(g, 10, 30, 12, 99, 39, 48, 'timber', PALETTE.oakMid);
    // Two framed drawer fronts on front (+Z) apron
    for (const [dx0, dx1] of [[46, 68], [72, 94]]) {
        fillPaintedBox(g, dx0, 31, 48, dx1, 37, 49, 'timber', PALETTE.pineLight);
        const mx = Math.round((dx0 + dx1) * 0.5);
        fillPaintedBox(g, mx - 2, 34, 50, mx + 2, 35, 50, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 4. Thick honey-pine plank tabletop (y = 39..42, X = 7..101, Z = 9..51)
    for (let y = 39; y <= 42; y++) {
        for (let z = 9; z <= 51; z++) {
            for (let x = 7; x <= 101; x++) {
                const isSeam = y === 42 && (z % 7 === 0);
                const hex = isSeam ? PALETTE.oakDark : ((z % 14 < 7) ? PALETTE.pineLight : PALETTE.pineMid);
                setPainted(g, x, y, z, 'timber', hex, 'default');
            }
        }
    }
    // Subtle warm melted-wax drip spots on tabletop under the dipping wheel
    fillPaintedBox(g, 54, 43, 26, 62, 43, 34, 'plaster', PALETTE.waxWarm);
}

function buildBrickStoveAndCopperCauldron(g) {
    // 1. Left-end red-brick charcoal firebox stove resting on tabletop (X = 11..35, Z = 18..42, y = 43..55)
    for (let y = 43; y <= 55; y++) {
        for (let z = 18; z <= 42; z++) {
            for (let x = 11; x <= 35; x++) {
                const isMortar = (y % 3 === 0) || ((x + (Math.floor(y / 3) % 2) * 3) % 6 === 0);
                const hex = isMortar ? PALETTE.mortarPale : ((x + z + y) % 2 === 0 ? PALETTE.brickRed : PALETTE.brickDark);
                setPainted(g, x, y, z, 'ashlar', hex, 'default');
            }
        }
    }
    // Iron reinforcement band around brick stove top
    fillPaintedBox(g, 10, 54, 17, 36, 55, 43, 'metal', PALETTE.ironDark, 'forged_metal');

    // Open through-cavity stoke firebox (open front & back so glowing charcoal embers shine on both sides!)
    g.clearBox(17, 44, 18, 29, 51, 42);
    // Glowing warm-red charcoal ember bed inside stove firebox (emissive_glow >> 2x2x2!)
    for (let z = 20; z <= 40; z++) {
        for (let x = 18; x <= 28; x++) {
            const mound = 47 + ((x * 3 + z * 5) % 2);
            for (let y = 44; y <= mound; y++) {
                const hex = (x + y + z) % 2 === 0 ? PALETTE.emberRed : PALETTE.emberOrange;
                setPainted(g, x, y, z, 'tile', hex, 'emissive_glow');
            }
        }
    }
    // Forged-iron stove grate bars across front & back openings
    for (const gz of [19, 41]) {
        for (let x = 19; x <= 27; x += 4) {
            fillPaintedBox(g, x, 44, gz, x, 50, gz, 'metal', PALETTE.ironDark, 'forged_metal');
        }
    }

    // 2. Hammered red-copper wax-melting cauldron seated on stove (cx = 23, cz = 30, y = 53..66)
    for (let y = 53; y <= 66; y++) {
        const bulge = Math.sin(((y - 53) / 13) * Math.PI) * 1.4;
        const outerR = (y === 66 ? 11.4 : 9.6 + bulge);
        const innerR = outerR - 1.7;
        for (let dz = -12; dz <= 12; dz++) {
            for (let dx = -12; dx <= 12; dx++) {
                const d = Math.hypot(dx, dz);
                const vx = STOVE_CX + dx;
                const vz = STOVE_CZ + dz;
                if (d <= outerR && d >= innerR) {
                    const hex = y === 66 ? PALETTE.copperBright : (y % 3 === 0 ? PALETTE.copperDark : PALETTE.copperMid);
                    setPainted(g, vx, y, vz, 'metal', hex, 'forged_metal');
                } else if (d < innerR && y <= 63) {
                    // Solid-voxel molten golden beeswax fill inside cauldron (ZERO fluid channel!)
                    const hex = y >= 62 ? PALETTE.waxGold : PALETTE.waxHoney;
                    setPainted(g, vx, y, vz, 'plaster', hex, 'default');
                }
            }
        }
    }
    // Forged-iron cauldron side handles
    fillPaintedBox(g, STOVE_CX - 13, 61, STOVE_CZ - 2, STOVE_CX - 11, 63, STOVE_CZ + 2, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(g, STOVE_CX + 11, 61, STOVE_CZ - 2, STOVE_CX + 13, 63, STOVE_CZ + 2, 'metal', PALETTE.ironDark, 'forged_metal');

    // Copper pouring ladle resting on right cauldron rim
    for (let s = 0; s <= 10; s++) {
        setPainted(g, STOVE_CX + 7 + Math.round(s * 0.6), 63 + s, STOVE_CZ, 'metal', PALETTE.copperBright, 'forged_metal');
        setPainted(g, STOVE_CX + 8 + Math.round(s * 0.6), 63 + s, STOVE_CZ, 'metal', PALETTE.copperDark, 'forged_metal');
    }
}

function buildDippingGantryFrame(g) {
    // Twin oak gantry posts flanking the rotating dipping wheel (x = 42..45 & 71..74, z = 28..32, y = 42..90)
    for (const [px0, px1] of [[41, 44], [72, 75]]) {
        fillPaintedBox(g, px0, 42, WHEEL_CZ - 2, px1, 90, WHEEL_CZ + 2, 'timber', PALETTE.oakMid);
        // Forged-iron base brackets & upper tie-straps
        fillPaintedBox(g, px0 - 1, 43, WHEEL_CZ - 3, px1 + 1, 45, WHEEL_CZ + 3, 'metal', PALETTE.ironDark, 'forged_metal');
        fillPaintedBox(g, px0 - 1, 86, WHEEL_CZ - 3, px1 + 1, 89, WHEEL_CZ + 3, 'metal', PALETTE.ironDark, 'forged_metal');
    }
    // Overhead oak crossbeam (x = 39..77, y = 86..90, z = 27..33)
    fillPaintedBox(g, 39, 86, WHEEL_CZ - 3, 77, 90, WHEEL_CZ + 3, 'timber', PALETTE.oakDark);
    // Diagonal oak knee braces under crossbeam
    for (let s = 0; s <= 4; s++) {
        fillPaintedBox(g, 45 + s, 81 + s, WHEEL_CZ - 1, 46 + s, 82 + s, WHEEL_CZ + 1, 'timber', PALETTE.oakMid);
        fillPaintedBox(g, 70 - s, 81 + s, WHEEL_CZ - 1, 71 - s, 82 + s, WHEEL_CZ + 1, 'timber', PALETTE.oakMid);
    }
    // Central brass & iron swivel axle dropping to WHEEL_PIVOT_Y = 81
    fillPaintedBox(g, WHEEL_CX - 2, 85, WHEEL_CZ - 2, WHEEL_CX + 2, 91, WHEEL_CZ + 2, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, WHEEL_CX - 1, WHEEL_PIVOT_Y, WHEEL_CZ - 1, WHEEL_CX + 1, 85, WHEEL_CZ + 1, 'metal', PALETTE.ironDark, 'forged_metal');
}

function buildRightWaxBricksAndLitCandles(g) {
    // 1. Stacked Hexagonal Raw Beeswax Honeycomb Bricks (back-right tabletop: cx = 86, cz = 20, y = 43..52)
    for (const [bx, bz, y0, y1, hex] of [
        [86, 20, 43, 47, PALETTE.waxHoney],
        [93, 24, 43, 46, PALETTE.waxGold],
        [88, 21, 48, 52, PALETTE.waxGold],
    ]) {
        for (let y = y0; y <= y1; y++) {
            for (let dz = -5; dz <= 5; dz++) {
                for (let dx = -5; dx <= 5; dx++) {
                    if (Math.abs(dx) + Math.abs(dz) > 7) continue;
                    const isCell = y === y1 && ((dx + dz) % 2 === 0);
                    setPainted(g, bx + dx, y, bz + dz, 'plaster', isCell ? PALETTE.waxHoney : hex, 'default');
                }
            }
        }
    }

    // 2. Brass candle tray & 3 Lit Test-Burn Beeswax Pillar Candles (front-right: cx = 89, cz = 39, y = 43..64)
    for (let dz = -7; dz <= 7; dz++) {
        for (let dx = -7; dx <= 7; dx++) {
            const d = Math.hypot(dx, dz);
            if (d <= 7.2) {
                const isRim = d >= 6.0;
                setPainted(g, 89 + dx, 43, 39 + dz, 'metal', isRim ? PALETTE.brassGold : PALETTE.brassDeep, 'forged_metal');
                if (isRim) setPainted(g, 89 + dx, 44, 39 + dz, 'metal', PALETTE.brassGold, 'forged_metal');
            }
        }
    }

    // 3 staggered-height lit beeswax candles with bright warm-gold emissive_glow flames (>= 2x2x2 each!)
    const litCandles = [
        [87, 37, 59, PALETTE.waxGold],
        [92, 41, 55, PALETTE.waxCream],
        [86, 42, 52, PALETTE.waxWarm],
    ];
    for (const [cx, cz, topY, waxHex] of litCandles) {
        // 3x3 beeswax pillar body
        fillPaintedBox(g, cx - 1, 44, cz - 1, cx + 1, topY, cz + 1, 'plaster', waxHex);
        // Sculpted solid-voxel melted wax drip shoulder
        setPainted(g, cx + 1, topY - 2, cz + 1, 'plaster', PALETTE.waxCream, 'default');
        // Bright 2x4x2 warm-gold emissive flame visible from front, side & rear at night!
        fillPaintedBox(g, cx - 1, topY + 1, cz - 1, cx, topY + 3, cz, 'tile', PALETTE.flameGold, 'emissive_glow');
        fillPaintedBox(g, cx - 1, topY + 2, cz - 1, cx, topY + 4, cz, 'tile', PALETTE.flameCore, 'emissive_glow');
    }
}

function buildDippingWheelGrid() {
    // Symmetric 27x23x27 wooden candle-dipping wheel with 8 suspended golden & cream beeswax taper candles
    const sg = new VoxelCraftGrid(27, 23, 27, { voxelSizeMeters: VS });
    const cx = 13;
    const cz = 13;

    // Top brass swivel hub (y = 18..22)
    fillPaintedBox(sg, cx - 2, 18, cz - 2, cx + 2, 21, cz + 2, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(sg, cx - 1, 21, cz - 1, cx + 1, 22, cz + 1, 'metal', PALETTE.ironDark, 'forged_metal');

    // Circular oak dipping wheel rim (y = 18..20, r = 9.2..11.8)
    for (let dz = -12; dz <= 12; dz++) {
        for (let dx = -12; dx <= 12; dx++) {
            const r = Math.hypot(dx, dz);
            if (r >= 9.2 && r <= 11.8) {
                for (let y = 18; y <= 20; y++) {
                    const hex = y === 19 ? PALETTE.pineLight : PALETTE.oakMid;
                    setPainted(sg, cx + dx, y, cz + dz, 'timber', hex, 'default');
                }
            }
        }
    }

    // 4 radial oak spokes connecting hub to wheel rim (y = 19)
    fillPaintedBox(sg, cx - 10, 19, cz - 1, cx + 10, 19, cz + 1, 'timber', PALETTE.oakDark);
    fillPaintedBox(sg, cx - 1, 19, cz - 10, cx + 1, 19, cz + 10, 'timber', PALETTE.oakDark);

    // 8 suspended freshly-dipped golden & cream beeswax taper candles hanging from the wheel rim (y = 2..17)
    for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const kx = Math.round(cx + Math.cos(ang) * 10.5);
        const kz = Math.round(cz + Math.sin(ang) * 10.5);
        const waxHex = (i % 2 === 0) ? PALETTE.waxGold : PALETTE.waxCream;
        const botY = (i % 3 === 0) ? 2 : 4;

        // Dark cotton wick cord hooking candle to wooden wheel rim (y = 15..18)
        fillPaintedBox(sg, kx, 15, kz, kx, 18, kz, 'timber', PALETTE.wickDark);
        // Tapered hand-dipped beeswax candle body (2x2 thick from y = botY..14)
        fillPaintedBox(sg, kx - 1, botY + 1, kz - 1, kx, 14, kz, 'plaster', waxHex);
        // Tapered wax drip tip at bottom
        setPainted(sg, kx, botY, kz, 'plaster', PALETTE.waxWarm, 'default');
    }

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.62,
        metalness: 0.25,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 1; i < pos.length; i += 3) {
                pos[i] += shiftY;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + shiftY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + shiftY).toFixed(5);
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

// =============================================================================
// MAIN BUILD ENTRYPOINT
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id.length > 0 ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;
    const isLod1 = lodLevel >= 1;

    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    buildStoneFloorAndWoodenBench(g, isLod1);
    buildBrickStoveAndCopperCauldron(g);
    buildDippingGantryFrame(g);
    buildRightWaxBricksAndLitCandles(g);

    const wheelGrid = buildDippingWheelGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(wheelGrid, WHEEL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.68,
        metalness: 0.28,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Rotating wooden candle-dipping wheel suspended cleanly from overhead swivel (ZERO double offset)
    attachKineticChild(
        handle,
        WHEEL_NODE,
        wheelGrid,
        [wx(WHEEL_CX), wy(WHEEL_PIVOT_Y), wz(WHEEL_CZ)],
        +(-20.5 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
