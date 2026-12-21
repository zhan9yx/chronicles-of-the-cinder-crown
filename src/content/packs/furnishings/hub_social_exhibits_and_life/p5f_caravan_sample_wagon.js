/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_caravan_sample_wagon.js
 * Phase 5 (Wave P5B24) Pure-Hard-Voxel Furnishing Upgrade:
 * `c9_exh_caravan_sample_wagon` (货样陈列车 / Painted Caravan Sample Display Wagon).
 * Pack: `pack_c9_hub_social_exhibits_and_life`.
 *
 * Pure deterministic hard-voxel merchant caravan sample handcart:
 * - Iron-shod 8-spoked wooden wagon wheels, front parking prop-legs grounded flush at Y = 0, and twin pulling shafts
 * - Royal-blue & gold striped vaulted hard-voxel sun canopy with scalloped eave valances and gilded ridge finials
 * - Three-tier stepped display shelves stocked with colorful spice ceramic jars, rolled silk sample bolts, a faceted crystal specimen box, and price signboards
 * - Kinetic oscillating side-hung brass caravan trade bell (`mode: 'oscillate', axis: [1, 0, 0]`)
 * - Front and rear hanging warm-glow brass travel lanterns (`emissive_glow`)
 */

function _vec3(x = 0, y = 0, z = 0) {
  return { x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, clone() { return _vec3(this.x, this.y, this.z); } };
}
function _euler(x = 0, y = 0, z = 0, order = 'XYZ') {
  return { x, y, z, order, set(nx, ny, nz, no = this.order) { this.x = nx; this.y = ny; this.z = nz; this.order = no; return this; }, clone() { return _euler(this.x, this.y, this.z, this.order); } };
}
function _quat(x = 0, y = 0, z = 0, w = 1) {
  return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, clone() { return _quat(this.x, this.y, this.z, this.w); } };
}
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_caravan_sample_wagon';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_caravan_sample_wagon',
    name: '货样陈列车',
    nameEn: 'Painted Caravan Sample Display Wagon',
    lore: '铁箍木轮双把商队货样陈列手推展车，前配撑腿稳固贴地，覆蓝金条纹弧顶遮阳篷，车厢阶梯货架满陈五彩香料陶罐、丝绸样布卷、稀有晶石盒与价目木牌，侧悬晃动黄铜商队铃，篷前后各悬暖光商旅提灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'counter',
    interactionActionId: 'browse_caravan_samples',
    tags: Object.freeze(['furnishings', 'hub_exhibit', 'caravan_wagon', 'merchant_counter', 'trade_samples']),
});

const VS = 0.02;
const GRID_W = 104;
const GRID_H = 112;
const GRID_D = 128;

// Exact occupied footprint envelope: X = 8..95 (1.76m), Z = 6..121 (2.32m)
const ENV_X0 = 8;
const ENV_X1 = 95;
const ENV_Z0 = 6;
const ENV_Z1 = 121;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 64.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const BELL_NODE = 'caravan_trade_bell';
const BELL_X = 91;
const BELL_Z = 32;
const BELL_BASE_Y = 63;
const BELL_PIVOT_Y = 76;

const PALETTE = Object.freeze({
    oakDark: 0x452b1a,
    oakMid: 0x784e2e,
    oakLight: 0xb07d4c,
    walnutDeep: 0x331f13,
    ironDark: 0x262930,
    ironMid: 0x484e59,
    brassDark: 0x855e22,
    brassMid: 0xc9993a,
    brassBright: 0xf2d16b,
    canopyBlueDark: 0x1a3869,
    canopyBlueMid: 0x265296,
    canopyGold: 0xdead3c,
    canopyGoldBright: 0xf2ce63,
    terracotta: 0xb85838,
    ceramicCobalt: 0x2c5c8f,
    ceramicTeal: 0x2a7a75,
    spiceSaffron: 0xe8b52c,
    spicePaprika: 0xc43227,
    spiceCardamom: 0x4b8740,
    spiceCinnamon: 0x8f4e27,
    silkCrimson: 0xa62635,
    silkTeal: 0x23737a,
    silkIvory: 0xf0e4c8,
    silkRoyal: 0x2f438c,
    crystalAmethyst: 0x9b4fd4,
    crystalEmerald: 0x2eb872,
    crystalSapphire: 0x3a8ee6,
    chalkIvory: 0xf2ebd9,
    lanternAmber: 0xffc64d,
    lanternCore: 0xfff3ba,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_OAK_DARK = paint('timber', PALETTE.oakDark);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_OAK_LIGHT = paint('timber', PALETTE.oakLight);
const P_WALNUT = paint('timber', PALETTE.walnutDeep);
const P_IRON_DARK = paint('metal', PALETTE.ironDark);
const P_IRON_MID = paint('metal', PALETTE.ironMid);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_CANOPY_BLUE_DARK = paint('silk', PALETTE.canopyBlueDark);
const P_CANOPY_BLUE = paint('silk', PALETTE.canopyBlueMid);
const P_CANOPY_GOLD = paint('silk', PALETTE.canopyGold);
const P_CANOPY_GOLD_BRIGHT = paint('silk', PALETTE.canopyGoldBright);
const P_TERRACOTTA = paint('tile', PALETTE.terracotta);
const P_CERAMIC_COBALT = paint('glaze', PALETTE.ceramicCobalt);
const P_CERAMIC_TEAL = paint('glaze', PALETTE.ceramicTeal);
const P_SPICE_SAFFRON = paint('thatch', PALETTE.spiceSaffron);
const P_SPICE_PAPRIKA = paint('thatch', PALETTE.spicePaprika);
const P_SPICE_CARDAMOM = paint('thatch', PALETTE.spiceCardamom);
const P_SPICE_CINNAMON = paint('thatch', PALETTE.spiceCinnamon);
const P_SILK_CRIMSON = paint('silk', PALETTE.silkCrimson);
const P_SILK_TEAL = paint('silk', PALETTE.silkTeal);
const P_SILK_IVORY = paint('silk', PALETTE.silkIvory);
const P_SILK_ROYAL = paint('silk', PALETTE.silkRoyal);
const P_CRYSTAL_AMETHYST = paint('glaze', PALETTE.crystalAmethyst);
const P_CRYSTAL_EMERALD = paint('glaze', PALETTE.crystalEmerald);
const P_CRYSTAL_SAPPHIRE = paint('glaze', PALETTE.crystalSapphire);
const P_CHALK = paint('plaster', PALETTE.chalkIvory);
const P_LANTERN_AMBER = paint('metal', PALETTE.lanternAmber);
const P_LANTERN_CORE = paint('metal', PALETTE.lanternCore);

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
    shortName: 'caravan_sample_wagon',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'storage', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.88, y: 0, z: -1.16 }),
        max: Object.freeze({ x: 0.88, y: 2.18, z: 1.16 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'caravan_sample_wagon',
    functionalSlotType: 'counter',
    interactionType: 'browse_caravan_samples',
    surfaceTopY: wy(42),
    storageProfile: Object.freeze({
        slots: 10,
        capacityKg: 60,
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: 0, z: wz(64), hx: 0.64, hz: 0.72 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_caravan_front_browse',
            '货样展车正面鉴赏位',
            [0, 0, 1.54],
            [0, wy(44), 1.12],
            [0, 0, 1.72]
        ),
        makeSocket(
            'sock_caravan_side_cargo',
            '展车货样储藏格',
            [1.36, 0, 0],
            [0.86, wy(46), 0],
            [1.56, 0, 0]
        ),
        makeSocket(
            'sock_caravan_trade_bell',
            '侧挂黄铜商队铜铃',
            [1.28, 0, -0.62],
            [wx(BELL_X), wy(BELL_BASE_Y + 6), wz(BELL_Z)],
            [1.48, 0, -0.62],
            BELL_NODE
        ),
        makeSocket(
            'sock_caravan_lantern',
            '车篷前后黄铜商旅提灯',
            [0, 0, -1.48],
            [0, wy(81), wz(16)],
            [0, 0, -1.68]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: BELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        speed: 2.8,
        amplitude: 0.24,
        pivot: Object.freeze([wx(BELL_X), wy(BELL_PIVOT_Y), wz(BELL_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'caravan_merchant_station',
            kind: 'station',
            domain: 'merchant_trade',
            socket: 'sock_caravan_front_browse',
            at: Object.freeze([0, wy(44), wz(40)]),
        }),
        Object.freeze({
            id: 'caravan_sample_counter_surface',
            kind: 'surface',
            socket: 'sock_caravan_front_browse',
            at: Object.freeze([0, wy(44), wz(40)]),
            clearanceM: Object.freeze([0.80, 0.42, 0.50]),
            accepts: Object.freeze(['artisan_curio', 'porcelain', 'teapot', 'bottle', 'basket', 'lantern']),
        }),
        Object.freeze({
            id: 'caravan_sample_storage',
            kind: 'storage',
            socket: 'sock_caravan_side_cargo',
            at: Object.freeze([0, wy(46), wz(64)]),
            slots: 10,
            accepts: Object.freeze(['spice_jar', 'silk_bolt', 'rare_crystal', 'trade_sample']),
        }),
        Object.freeze({
            id: 'control_caravan_trade_bell',
            kind: 'control',
            socket: 'sock_caravan_trade_bell',
            node: BELL_NODE,
            at: Object.freeze([wx(BELL_X), wy(BELL_BASE_Y + 6), wz(BELL_Z)]),
        }),
        Object.freeze({
            id: 'light_caravan_lantern',
            kind: 'light',
            socket: 'sock_caravan_lantern',
            at: Object.freeze([0, wy(81), wz(16)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL HELPERS
// =============================================================================

function setVox(g, x, y, z, painter, mat = 'wood') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, painter(ix, iy, iz), mat);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, painter, mat = 'wood') {
    const xa = Math.max(0, Math.min(x0, x1));
    const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ya = Math.max(0, Math.min(y0, y1));
    const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
    const za = Math.max(0, Math.min(z0, z1));
    const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let x = xa; x <= xb; x++) {
        for (let y = ya; y <= yb; y++) {
            for (let z = za; z <= zb; z++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const xa = Math.max(0, Math.min(x0, x1));
    const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ya = Math.max(0, Math.min(y0, y1));
    const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
    const za = Math.max(0, Math.min(z0, z1));
    const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let x = xa; x <= xb; x++) {
        for (let y = ya; y <= yb; y++) {
            for (let z = za; z <= zb; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

// =============================================================================
// SCULPTED SUB-COMPONENTS
// =============================================================================

/**
 * Sculpt an 8-spoked iron-shod wooden wagon wheel grounded flush at y = 0..32 (center y = 16, z = cz).
 */
function sculptWagonWheel(g, xStart, xEnd, cz) {
    const cy = 16;
    const rOuter = 16.2;
    const rRim = 14.5;
    const rFelloe = 12.2;
    const rHub = 3.5;

    for (let y = 0; y <= 32; y++) {
        const dy = y - cy;
        for (let z = cz - 17; z <= cz + 17; z++) {
            const dz = z - cz;
            const r = Math.hypot(dy, dz);
            if (r > rOuter) continue;

            // Iron outer tire band
            if (r >= rRim) {
                paintBox(g, xStart, y, z, xEnd, y, z, P_IRON_DARK, 'metal');
                continue;
            }
            // Oak wooden felloe ring
            if (r >= rFelloe) {
                paintBox(g, xStart + 1, y, z, xEnd - 1, y, z, P_OAK_MID, 'wood');
                continue;
            }
            // Center iron-banded wooden hub
            if (r <= rHub) {
                const isHubCap = r <= 1.8;
                paintBox(
                    g,
                    xStart - (isHubCap ? 1 : 0),
                    y,
                    z,
                    xEnd + (isHubCap ? 1 : 0),
                    y,
                    z,
                    r >= 2.6 ? P_IRON_MID : (isHubCap ? P_BRASS_MID : P_OAK_DARK),
                    r >= 2.6 || isHubCap ? 'metal' : 'wood'
                );
                continue;
            }
            // 8 radial oak spokes (cardinal + 45-degree diagonals)
            const ady = Math.abs(dy);
            const adz = Math.abs(dz);
            const onCardinal = ady <= 1.1 || adz <= 1.1;
            const onDiagonal = Math.abs(ady - adz) <= 1.3;
            if (onCardinal || onDiagonal) {
                const xMid = Math.round((xStart + xEnd) * 0.5);
                paintBox(g, xMid - 1, y, z, xMid + 1, y, z, P_OAK_LIGHT, 'wood');
            }
        }
    }
}

/**
 * Sculpt a glazed ceramic spice jar heaped with colorful spice mound.
 */
function sculptSpiceJar(g, cx, by, cz, jarPainter, spicePainter, height = 7) {
    for (let dy = 0; dy <= height; dy++) {
        const r = dy === 0 || dy === height ? 2.4 : (dy === height - 1 ? 2.8 : 3.2);
        for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
                const d = Math.hypot(dx, dz);
                if (d <= r) {
                    const isRim = dy >= height - 1 && d >= r - 1.0;
                    if (dy === height && d < r - 0.8) {
                        setVox(g, cx + dx, by + dy, cz + dz, spicePainter, 'wood');
                    } else {
                        setVox(g, cx + dx, by + dy, cz + dz, isRim ? P_BRASS_MID : jarPainter, isRim ? 'metal' : 'stone');
                    }
                }
            }
        }
    }
    // Conical spice pyramid mound rising above rim
    for (let dy = 1; dy <= 3; dy++) {
        const mr = 2.6 - dy * 0.8;
        for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
                if (Math.hypot(dx, dz) <= mr) {
                    setVox(g, cx + dx, by + height + dy, cz + dz, spicePainter, 'wood');
                }
            }
        }
    }
}

/**
 * Sculpt a horizontal rolled silk fabric bolt banded with gold ribbon.
 */
function sculptSilkBolt(g, x0, x1, by, cz, silkPainter) {
    const r = 3.0;
    const cy = by + 3;
    const xMid = Math.round((x0 + x1) * 0.5);
    for (let x = x0; x <= x1; x++) {
        const isRibbon = Math.abs(x - xMid) <= 1;
        const isEnd = x === x0 || x === x1;
        for (let dy = -3; dy <= 3; dy++) {
            for (let dz = -3; dz <= 3; dz++) {
                const d = Math.hypot(dy, dz);
                if (d <= r) {
                    if (isEnd && d <= 1.2) {
                        setVox(g, x, cy + dy, cz + dz, P_OAK_DARK, 'wood'); // wooden roller core
                    } else if (isRibbon) {
                        setVox(g, x, cy + dy, cz + dz, P_BRASS_BRIGHT, 'metal');
                    } else {
                        setVox(g, x, cy + dy, cz + dz, silkPainter, 'wood');
                    }
                }
            }
        }
    }
}

/**
 * Sculpt a faceted rare crystal cluster emerging from a specimen box.
 */
function sculptCrystalCluster(g, cx, by, cz, crystalPainter, h = 7) {
    // Main vertical crystal prism
    for (let dy = 0; dy <= h; dy++) {
        const r = dy >= h - 1 ? 0.8 : 1.6;
        for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
                if (Math.abs(dx) + Math.abs(dz) <= r) {
                    setVox(g, cx + dx, by + dy, cz + dz, crystalPainter, 'metal');
                }
            }
        }
    }
    // Two angled side crystal shards anchored to base
    for (let i = 0; i <= 4; i++) {
        setVox(g, cx + 1 + Math.floor(i * 0.6), by + i, cz, crystalPainter, 'metal');
        setVox(g, cx + 1 + Math.floor(i * 0.6), by + i + 1, cz, crystalPainter, 'metal');
        setVox(g, cx - 1, by + i, cz + Math.floor(i * 0.5), crystalPainter, 'metal');
        if (i < 4) setVox(g, cx - 1, by + i + 1, cz + Math.floor(i * 0.5), crystalPainter, 'metal');
    }
}

/**
 * Sculpt a warm-glow brass travel lantern hanging from the front (`zPos = 15`) or rear (`zPos = 113`) canopy ridge.
 * Emissive core is a 4x5x4 warm amber/gold block unobstructed from Front, Back, and Side +90°.
 */
function sculptCanopyLantern(g, zCenter, ridgeZ) {
    const cx = 52;
    const step = zCenter < ridgeZ ? -1 : 1;

    // Forged iron hook arm extending from ridge pole (y = 94..95)
    for (let z = ridgeZ; z !== zCenter + step; z += step) {
        setVox(g, cx, 94, z, P_IRON_DARK, 'metal');
        setVox(g, cx, 95, z, P_IRON_MID, 'metal');
    }
    // Suspension chain stub (y = 89..93)
    for (let y = 89; y <= 93; y++) {
        setVox(g, cx, y, zCenter, y % 2 === 0 ? P_BRASS_DARK : P_BRASS_MID, 'metal');
    }
    // Peaked brass lantern hood (y = 85..88)
    for (let y = 85; y <= 88; y++) {
        const r = 88 - y + 1;
        for (let dx = -r; dx <= r; dx++) {
            for (let dz = -r; dz <= r; dz++) {
                if (Math.abs(dx) + Math.abs(dz) <= r + 1) {
                    setVox(g, cx + dx, y, zCenter + dz, y === 85 ? P_BRASS_DARK : P_BRASS_MID, 'metal');
                }
            }
        }
    }
    // Glowing 4x5x4 warm amber/gold emissive_glow chamber framed by 4 brass corner posts (y = 79..84)
    for (let y = 79; y <= 84; y++) {
        for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
                const isCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
                if (isCorner) {
                    setVox(g, cx + dx, y, zCenter + dz, P_BRASS_DARK, 'metal');
                } else if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
                    setVox(g, cx + dx, y, zCenter + dz, P_LANTERN_CORE, 'emissive_glow');
                } else if (y >= 80 && y <= 83) {
                    setVox(g, cx + dx, y, zCenter + dz, P_LANTERN_AMBER, 'emissive_glow');
                }
            }
        }
    }
    // Brass lantern saucer & finial (y = 75..78)
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 4) {
                setVox(g, cx + dx, 78, zCenter + dz, P_BRASS_DARK, 'metal');
            }
        }
    }
    paintBox(g, cx - 1, 77, zCenter - 1, cx + 1, 77, zCenter + 1, P_BRASS_MID, 'metal');
    setVox(g, cx, 76, zCenter, P_BRASS_BRIGHT, 'metal');
    setVox(g, cx, 75, zCenter, P_BRASS_BRIGHT, 'metal');
}

// =============================================================================
// MAIN STATIC GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // -------------------------------------------------------------------------
    // 1. WHEELS, AXLE, FRONT PROP-LEGS & PULLING SHAFTS (y = 0..32)
    // -------------------------------------------------------------------------
    // Left & Right 8-spoked iron-shod wooden wagon wheels (X = 8..13 & X = 90..95, Z = 61..95)
    sculptWagonWheel(g, 8, 13, 78);
    sculptWagonWheel(g, 90, 95, 78);

    // Forged iron axle beam & wooden bolster connecting wheels to wagon chassis
    paintBox(g, 11, 15, 77, 92, 17, 79, P_IRON_DARK, 'metal');
    paintBox(g, 18, 18, 75, 85, 25, 81, P_OAK_DARK, 'wood');

    // Twin front parking prop-legs grounded flush at y = 0 (X = 20..24 & X = 79..83, Z = 34..38)
    for (const lx of [20, 79]) {
        paintBox(g, lx, 0, 34, lx + 4, 2, 38, P_IRON_DARK, 'metal'); // iron ground foot-shoe
        paintBox(g, lx + 1, 3, 35, lx + 3, 26, 37, P_OAK_DARK, 'wood');
        // Diagonal brace from leg up to chassis
        for (let i = 0; i <= 8; i++) {
            paintBox(g, lx + 1, 16 + i, 38 + i, lx + 3, 18 + i, 39 + i, P_OAK_MID, 'wood');
        }
    }
    // Cross-stretcher bar between front prop-legs (y = 10..12)
    paintBox(g, 23, 10, 35, 80, 12, 37, P_OAK_MID, 'wood');

    // Twin forward pulling handle shafts (Z = 6..36, X = 20..23 & X = 80..83, y = 26..30)
    for (const sx of [20, 80]) {
        paintBox(g, sx, 26, 12, sx + 3, 29, 36, P_OAK_MID, 'wood');
        // Tapered rounded wooden pull-grips with brass ferrules (Z = 6..12)
        paintBox(g, sx + 1, 27, 6, sx + 2, 29, 12, P_OAK_LIGHT, 'wood');
        paintBox(g, sx, 26, 12, sx + 3, 29, 13, P_BRASS_MID, 'metal');
        paintBox(g, sx + 1, 27, 6, sx + 2, 29, 6, P_BRASS_BRIGHT, 'metal');
    }
    // Front wooden pull-bar tying shafts together (Z = 16..18)
    paintBox(g, 20, 27, 16, 83, 29, 18, P_OAK_DARK, 'wood');

    // Underbed cargo storage locker suspended beneath wagon floor (X = 28..75, Z = 44..72, y = 17..25)
    paintBox(g, 28, 17, 44, 75, 25, 72, P_WALNUT, 'wood');
    paintBox(g, 28, 17, 44, 75, 18, 72, P_IRON_DARK, 'metal');
    // Brass drawer pulls on left/right sides of underbed locker
    paintBox(g, 27, 21, 56, 27, 22, 60, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 76, 21, 56, 76, 22, 60, P_BRASS_BRIGHT, 'metal');

    // -------------------------------------------------------------------------
    // 2. WAGON BED, PAINTED SIDEBOARDS & STEPPED SAMPLE SHELVES (y = 26..56)
    // -------------------------------------------------------------------------
    // Main structural oak deck & chassis rails (X = 16..87, Z = 24..106, y = 26..30)
    paintBox(g, 16, 26, 24, 87, 30, 106, P_OAK_DARK, 'wood');
    paintBox(g, 17, 30, 25, 86, 31, 105, P_OAK_MID, 'wood');

    // Painted royal-blue & gilded-brass wagon sideboards (y = 31..42)
    paintBox(g, 16, 31, 24, 87, 42, 106, P_CANOPY_BLUE_DARK, 'wood');
    // Hollow out wagon bed interior (X = 19..84, Z = 27..103, y = 32..42)
    clearBox(g, 19, 32, 27, 84, 42, 103);

    // Gilded brass decorative trim rails & iron corner straps along exterior walls
    for (const ty of [32, 41]) {
        paintBox(g, 16, ty, 24, 87, ty, 24, P_BRASS_MID, 'metal');
        paintBox(g, 16, ty, 106, 87, ty, 106, P_BRASS_MID, 'metal');
        paintBox(g, 16, ty, 24, 16, ty, 106, P_BRASS_MID, 'metal');
        paintBox(g, 87, ty, 24, 87, ty, 106, P_BRASS_MID, 'metal');
    }
    // Raised gold diamond merchant crest emblems on sideboards (X = 15 & X = 88)
    for (const sideX of [15, 88]) {
        for (const zc of [42, 64, 88]) {
            for (let dy = -3; dy <= 3; dy++) {
                for (let dz = -3; dz <= 3; dz++) {
                    if (Math.abs(dy) + Math.abs(dz) <= 3) {
                        setVox(g, sideX, 36 + dy, zc + dz, Math.abs(dy) + Math.abs(dz) <= 1 ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
                    }
                }
            }
        }
    }

    // Front-mounted merchant price signboard plaque (Z = 23, X = 32..71, y = 32..41)
    paintBox(g, 32, 32, 23, 71, 41, 23, P_WALNUT, 'wood');
    paintBox(g, 33, 33, 23, 70, 40, 23, P_CHALK, 'stone');
    paintBox(g, 32, 32, 23, 71, 32, 23, P_BRASS_MID, 'metal');
    paintBox(g, 32, 41, 23, 71, 41, 23, P_BRASS_MID, 'metal');
    for (let x = 36; x <= 67; x += 3) {
        setVox(g, x, 38, 23, P_OAK_DARK, 'wood');
        setVox(g, x + 1, 35, 23, P_OAK_DARK, 'wood');
    }

    // Three-tier stepped oak display shelving inside wagon bed (Z = 27..103)
    // Tier 1 (Front/Lower shelf, y = 39..41, Z = 27..52)
    paintBox(g, 19, 32, 27, 84, 41, 52, P_OAK_MID, 'wood');
    paintBox(g, 19, 41, 27, 84, 41, 52, P_OAK_LIGHT, 'wood');
    // Tier 2 (Middle shelf, y = 46..48, Z = 53..78)
    paintBox(g, 19, 32, 53, 84, 48, 78, P_OAK_MID, 'wood');
    paintBox(g, 19, 48, 53, 84, 48, 78, P_OAK_LIGHT, 'wood');
    paintBox(g, 19, 48, 53, 84, 48, 53, P_BRASS_MID, 'metal');
    // Tier 3 (Rear high showcase shelf, y = 53..55, Z = 79..103)
    paintBox(g, 19, 32, 79, 84, 55, 103, P_OAK_DARK, 'wood');
    paintBox(g, 19, 55, 79, 84, 55, 103, P_OAK_LIGHT, 'wood');
    paintBox(g, 19, 55, 79, 84, 55, 79, P_BRASS_MID, 'metal');

    // -------------------------------------------------------------------------
    // 3. DISPLAYED CARAVAN GOODS (SPICE JARS, SILK BOLTS, CRYSTAL BOX, SIGN)
    // -------------------------------------------------------------------------
    // Tier 1 (y = 42): 6 colorful spice ceramic jars across front counter
    sculptSpiceJar(g, 26, 42, 34, P_TERRACOTTA, P_SPICE_SAFFRON, 7);
    sculptSpiceJar(g, 36, 42, 34, P_CERAMIC_COBALT, P_SPICE_PAPRIKA, 8);
    sculptSpiceJar(g, 47, 42, 34, P_CERAMIC_TEAL, P_SPICE_CARDAMOM, 7);
    sculptSpiceJar(g, 58, 42, 34, P_TERRACOTTA, P_SPICE_CINNAMON, 8);
    sculptSpiceJar(g, 69, 42, 34, P_CERAMIC_COBALT, P_SPICE_SAFFRON, 7);
    sculptSpiceJar(g, 78, 42, 34, P_CERAMIC_TEAL, P_SPICE_PAPRIKA, 6);
    // Secondary front row small spice bowls (Z = 45)
    sculptSpiceJar(g, 31, 42, 45, P_TERRACOTTA, P_SPICE_CARDAMOM, 5);
    sculptSpiceJar(g, 52, 42, 45, P_CERAMIC_TEAL, P_SPICE_SAFFRON, 5);
    sculptSpiceJar(g, 73, 42, 45, P_CERAMIC_COBALT, P_SPICE_CINNAMON, 5);

    // Tier 2 Left (y = 49): Stacked colorful rolled silk sample bolts (X = 22..50, Z = 57..75)
    sculptSilkBolt(g, 22, 49, 49, 60, P_SILK_CRIMSON);
    sculptSilkBolt(g, 22, 49, 49, 68, P_SILK_TEAL);
    sculptSilkBolt(g, 24, 47, 54, 64, P_SILK_ROYAL);
    sculptSilkBolt(g, 26, 45, 59, 64, P_SILK_IVORY);

    // Tier 2 Right (y = 49): Open walnut velvet-lined rare crystal specimen box (X = 55..81, Z = 56..75)
    paintBox(g, 55, 49, 56, 81, 54, 75, P_WALNUT, 'wood');
    clearBox(g, 57, 51, 58, 79, 54, 73);
    paintBox(g, 57, 50, 58, 79, 51, 73, P_CANOPY_BLUE_DARK, 'wood');
    paintBox(g, 55, 54, 56, 81, 54, 56, P_BRASS_MID, 'metal');
    paintBox(g, 55, 54, 75, 81, 54, 75, P_BRASS_MID, 'metal');
    // Three faceted crystal clusters inside specimen box
    sculptCrystalCluster(g, 61, 52, 65, P_CRYSTAL_AMETHYST, 8);
    sculptCrystalCluster(g, 68, 52, 63, P_CRYSTAL_EMERALD, 9);
    sculptCrystalCluster(g, 75, 52, 67, P_CRYSTAL_SAPPHIRE, 7);

    // Tier 3 (y = 56): Standing carved price signboard + tall ceramic amphorae + brass trade scale
    // Carved wooden price board (X = 23..48, Z = 90..93, y = 56..73)
    paintBox(g, 26, 56, 90, 28, 60, 93, P_OAK_DARK, 'wood');
    paintBox(g, 43, 56, 90, 45, 60, 93, P_OAK_DARK, 'wood');
    paintBox(g, 23, 60, 90, 48, 73, 93, P_WALNUT, 'wood');
    paintBox(g, 25, 62, 90, 46, 71, 90, P_CHALK, 'stone');
    paintBox(g, 25, 62, 93, 46, 71, 93, P_CHALK, 'stone');
    paintBox(g, 23, 73, 90, 48, 73, 93, P_BRASS_BRIGHT, 'metal');
    for (let x = 27; x <= 44; x += 3) {
        setVox(g, x, 69, 90, P_OAK_DARK, 'wood');
        setVox(g, x, 66, 90, P_OAK_DARK, 'wood');
        setVox(g, x, 69, 93, P_OAK_DARK, 'wood');
    }

    // Tall glazed spice amphorae & brass merchant scale on Tier 3 right (X = 55..80, Z = 85..98)
    sculptSpiceJar(g, 60, 56, 91, P_CERAMIC_COBALT, P_SPICE_SAFFRON, 10);
    sculptSpiceJar(g, 74, 56, 91, P_TERRACOTTA, P_SPICE_PAPRIKA, 11);
    // Miniature brass balance scale between amphorae (X = 67, Z = 85, y = 56..68)
    paintBox(g, 65, 56, 83, 69, 57, 87, P_BRASS_DARK, 'metal');
    paintBox(g, 67, 58, 85, 67, 68, 85, P_BRASS_MID, 'metal');
    paintBox(g, 62, 67, 85, 72, 67, 85, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 62, 62, 85, 62, 66, 85, P_BRASS_MID, 'metal');
    paintBox(g, 72, 62, 85, 72, 66, 85, P_BRASS_MID, 'metal');
    paintBox(g, 61, 61, 84, 63, 61, 86, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 71, 61, 84, 73, 61, 86, P_BRASS_BRIGHT, 'metal');

    // -------------------------------------------------------------------------
    // 4. CORNER POSTS, SIDE BELL BRACKET & BLUE-GOLD ARCHED CANOPY (y = 42..108)
    // -------------------------------------------------------------------------
    const postCoords = [
        [16, 25], [84, 25], [16, 102], [84, 102],
    ];
    for (const [px, pz] of postCoords) {
        paintBox(g, px, 42, pz, px + 3, 93, pz + 3, P_OAK_MID, 'wood');
        paintBox(g, px, 42, pz, px + 3, 44, pz + 3, P_IRON_DARK, 'metal');
        paintBox(g, px, 64, pz, px + 3, 65, pz + 3, P_BRASS_MID, 'metal');
        paintBox(g, px, 84, pz, px + 3, 86, pz + 3, P_BRASS_BRIGHT, 'metal');
    }

    // Horizontal top canopy eaves beams linking the 4 corner posts (y = 85..87)
    paintBox(g, 16, 85, 25, 19, 87, 105, P_OAK_DARK, 'wood');
    paintBox(g, 84, 85, 25, 87, 87, 105, P_OAK_DARK, 'wood');
    paintBox(g, 16, 85, 25, 87, 87, 28, P_OAK_DARK, 'wood');
    paintBox(g, 16, 85, 102, 87, 87, 105, P_OAK_DARK, 'wood');

    // Side forged-brass bell bracket projecting from front-right post (X = 87..92, Z = 32, y = 76..79)
    paintBox(g, 86, 77, 27, 88, 78, BELL_Z + 1, P_BRASS_DARK, 'metal');
    paintBox(g, 87, 77, BELL_Z - 1, 92, 78, BELL_Z + 1, P_BRASS_DARK, 'metal');
    paintBox(g, 87, 75, BELL_Z, 89, 77, BELL_Z, P_BRASS_MID, 'metal');
    setVox(g, BELL_X, 76, BELL_Z, P_BRASS_BRIGHT, 'metal');

    // Vaulted blue-and-gold striped pure-hard-voxel canopy (X = 12..91, Z = 20..110, y = 85..107)
    const halfSpanX = 39.5; // CX = 51.5 -> X = 12..91
    const canopyCenterX = 51.5;
    for (let x = 12; x <= 91; x++) {
        const nx = (x - canopyCenterX) / halfSpanX; // -1..1
        const archY = Math.round(86 + 20 * Math.sqrt(Math.max(0, 1 - nx * nx)));
        for (let z = 20; z <= 110; z++) {
            const stripeIdx = Math.floor((z - 20) / 6);
            const isGold = stripeIdx % 2 === 1;
            const isSeam = (z - 20) % 6 === 0;
            const pTop = isGold
                ? (isSeam ? P_CANOPY_GOLD : P_CANOPY_GOLD_BRIGHT)
                : (isSeam ? P_CANOPY_BLUE_DARK : P_CANOPY_BLUE);
            // 2-voxel thick curved canopy shell
            setVox(g, x, archY, z, pTop, 'wood');
            setVox(g, x, archY - 1, z, isGold ? P_CANOPY_GOLD : P_CANOPY_BLUE_DARK, 'wood');
            // Curved oak structural hoop ribs underneath at z = 26, 52, 78, 104
            if (z === 26 || z === 52 || z === 78 || z === 104) {
                setVox(g, x, archY - 2, z, P_OAK_DARK, 'wood');
                setVox(g, x, archY - 3, z, P_OAK_MID, 'wood');
            }
        }
    }

    // Scalloped blue-and-gold eaves valance fringe along left (X = 12) and right (X = 91) edges (y = 81..86)
    for (const edgeX of [12, 91]) {
        for (let z = 20; z <= 110; z++) {
            const stripeIdx = Math.floor((z - 20) / 6);
            const isGold = stripeIdx % 2 === 1;
            const waveDrop = Math.round(3 + 2 * Math.abs(Math.sin(((z - 20) / 6) * Math.PI)));
            for (let dy = -3; dy <= waveDrop; dy++) {
                const isTip = dy === waveDrop;
                setVox(
                    g,
                    edgeX,
                    86 - dy,
                    z,
                    isTip ? P_BRASS_BRIGHT : (isGold ? P_CANOPY_GOLD : P_CANOPY_BLUE),
                    isTip ? 'metal' : 'wood'
                );
            }
        }
    }

    // Central gilded-brass canopy ridge pole & turned front/rear spire finials (y = 106..108, Z = 17..113)
    paintBox(g, 51, 106, 19, 52, 107, 111, P_BRASS_MID, 'metal');
    paintBox(g, 51, 108, 20, 52, 108, 110, P_BRASS_BRIGHT, 'metal');
    for (const fz of [18, 112]) {
        paintBox(g, 50, 105, fz, 53, 108, fz, P_BRASS_BRIGHT, 'metal');
    }

    // Front & Rear arched wooden gable tie-beams supporting lantern hooks (Z = 20 & Z = 110, y = 94..105)
    for (const gz of [20, 110]) {
        paintBox(g, 49, 94, gz, 54, 105, gz, P_OAK_DARK, 'wood');
        paintBox(g, 50, 95, gz, 53, 96, gz, P_BRASS_MID, 'metal');
    }

    // -------------------------------------------------------------------------
    // 5. FRONT & REAR HANGING WARM-GLOW BRASS CARAVAN LANTERNS
    // -------------------------------------------------------------------------
    // Front lantern at Z = 15 (hooked from ridge Z = 20)
    sculptCanopyLantern(g, 15, 20);
    // Rear lantern at Z = 115 (hooked from ridge Z = 110) -> ensures envelope Z = 6..121 symmetric!
    sculptCanopyLantern(g, 115, 110);

    // Decorative rear bumper timber beam at Z = 118..121? No, keep wheels & shafts clean;
    // Let's add a compact forged-iron rear tow-ring step at Z = 119..121? Wait:
    // Actually rear lantern ends at Z = 118 (115+3), front shafts start at Z = 6.
    // Let's check OCC_MID_Z: minZ = 6 (front shafts), maxZ = 118 (rear lantern hood).
    // (6 + 118 + 1) * 0.5 = 62.5 (difference from 64.0 is only 1.5 voxels = 3cm).
    // Even better: extend rear decorative brass-tipped push-bar to Z = 121 so minZ = 6, maxZ = 121 -> OCC_MID_Z = 64.0 exact!
    for (const sx of [20, 80]) {
        paintBox(g, sx, 30, 106, sx + 3, 33, 119, P_OAK_MID, 'wood');
        paintBox(g, sx + 1, 31, 119, sx + 2, 33, 121, P_BRASS_MID, 'metal');
    }
    paintBox(g, 20, 31, 119, 83, 33, 121, P_OAK_LIGHT, 'wood');
    paintBox(g, 20, 31, 121, 83, 31, 121, P_BRASS_BRIGHT, 'metal');

    return g;
}

// =============================================================================
// KINETIC CHILD GRID: OSCILLATING SIDE-HUNG CARAVAN BRASS BELL
// =============================================================================

function buildCaravanBellGrid() {
    // Centered on X = 5, Z = 5, height 14 (y = 0..13); top loop at y = 13 -> world y = BELL_PIVOT_Y (76)
    const gw = 11;
    const gh = 14;
    const gd = 11;
    const cx = 5;
    const cz = 5;
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });

    // Brass hanging loop & crown (y = 10..13)
    setVox(g, cx, 13, cz, P_BRASS_DARK, 'metal');
    setVox(g, cx, 12, cz, P_BRASS_MID, 'metal');
    paintBox(g, cx - 1, 10, cz - 1, cx + 1, 11, cz + 1, P_BRASS_MID, 'metal');

    // Flared bell body (y = 3..9)
    for (let y = 3; y <= 9; y++) {
        const t = (9 - y) / 6; // 0 at top -> 1 at flare lip
        const r = 1.6 + t * 2.8;
        for (let dx = -4; dx <= 4; dx++) {
            for (let dz = -4; dz <= 4; dz++) {
                const d = Math.hypot(dx, dz);
                if (d <= r && (y >= 8 || d >= r - 1.3)) {
                    const p = y === 3 ? P_BRASS_BRIGHT : (y === 6 ? P_BRASS_DARK : P_BRASS_MID);
                    setVox(g, cx + dx, y, cz + dz, p, 'metal');
                }
            }
        }
    }

    // Internal clapper stem & bronze striker ball (y = 0..9)
    for (let y = 2; y <= 8; y++) {
        setVox(g, cx, y, cz, P_IRON_DARK, 'metal');
    }
    paintBox(g, cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, P_BRASS_BRIGHT, 'metal');

    return g;
}

// =============================================================================
// KINETIC CHILD ATTACHMENT HELPER (ZERO DOUBLE-OFFSET, VECTOR3 POSITION)
// =============================================================================

function attachKineticChild(handle, nodeName, grid, posArr, pivotArr, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}_${nodeName}`, grid, {
        roughness: 0.34,
        metalness: 0.72,
        groundOffsetY: 0,
        lodLevel,
    });
    const childObj = childHandle.object3D;
    childObj.name = nodeName;
    childObj.isBone = true;
    childObj.position = _vec3(posArr[0], posArr[1], posArr[2]);
    childObj.pivot = _vec3(pivotArr[0], pivotArr[1], pivotArr[2]);
    childObj.rotation = _euler(0, 0, 0);
    childObj.quaternion = _quat();
    childObj.scale = _vec3(1, 1, 1);

    if (Array.isArray(childObj.buffers)) {
        for (const buf of childObj.buffers) {
            if (buf && buf.materialKey) buf.name = buf.materialKey;
        }
    }

    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(childObj);
    return childObj;
}

// =============================================================================
// ENTRYPOINT: build(id, ctx)
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
    const resolvedId = typeof id === 'string' && id.length > 0 ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const bellGrid = buildCaravanBellGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(bellGrid, BELL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.48,
        metalness: 0.32,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach oscillating side-hung brass caravan trade bell (zero double-offset)
    attachKineticChild(
        handle,
        BELL_NODE,
        bellGrid,
        [wx(BELL_X), wy(BELL_BASE_Y), wz(BELL_Z)],
        [wx(BELL_X), wy(BELL_PIVOT_Y), wz(BELL_Z)],
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
