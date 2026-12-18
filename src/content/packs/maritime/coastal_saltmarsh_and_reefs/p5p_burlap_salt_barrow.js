/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/p5p_burlap_salt_barrow.js
 * Phase 5 (Wave P5B28) Pure-Hard-Voxel Prop Upgrade:
 * `c10_cst_burlap_salt_barrow` (运盐独轮车 / Burlap Salt-Sack Wheelbarrow).
 * Pack: `pack_c10_coastal_saltmarsh_and_reefs`.
 *
 * Pure deterministic hard-voxel coastal saltfield wheelbarrow prop:
 * - Heavy weathered-oak wheelbarrow frame with grounded iron-shod rear support legs, twin rear handles, and salt-frosted lower rails
 * - Kinetic rotating iron-shod 8-spoked wooden front wheel (`mode: 'rotate', axis: [1, 0, 0]`) grounded flush at Y = 0
 * - Sloped iron-strapped oak hopper loaded with three hemp-tied burlap sea-salt sacks, one open sack overflowing with crystalline white coarse sea salt, and a broad wooden salt shovel plunged into the salt mound
 * - Side-hung saltworker's warm-glow storm lantern on a forged-iron crook (`emissive_glow`) and opposite-side wooden canteen & tally sticks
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

export const entryId = 'c10_cst_burlap_salt_barrow';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_cst_burlap_salt_barrow',
    name: '运盐独轮车',
    nameEn: 'Burlap Salt-Sack Wheelbarrow',
    lore: '盐场晒盐工使用的重型橡木独轮手推运盐车，前装铁箍八辐大木轮，后配着地双撑腿与双握柄，木斗满载麻绳扎口粗亚麻海盐袋、敞口雪白粗盐丘与盐工大木铲，车侧挂暖光防风马灯与记数竹筹水壶，车底与轮缘覆淡淡白色盐霜。',
    category: 'prop',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'decor',
    interactionActionId: 'inspect_salt_barrow',
    tags: Object.freeze(['maritime', 'coastal_saltmarsh', 'wheelbarrow', 'salt_sack', 'prop']),
});

const VS = 0.018;
const GRID_W = 68;
const GRID_H = 74;
const GRID_D = 120;

// Exact occupied footprint envelope: X = 8..59 (0.936m), Z = 6..113 (1.944m)
const ENV_X0 = 8;
const ENV_X1 = 59;
const ENV_Z0 = 6;
const ENV_Z1 = 113;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 34.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 60.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const WHEEL_NODE = 'front_barrow_wheel';
const WHEEL_Z = 20;
const WHEEL_AXLE_Y = 14;

const PALETTE = Object.freeze({
    oakDeep: 0x4a311e,
    oakMid: 0x785334,
    oakWeathered: 0x997754,
    oakFrost: 0xbab3a4,
    ironDark: 0x262930,
    ironRust: 0x4c3c35,
    brassDark: 0x855e22,
    brassMid: 0xc9993a,
    brassBright: 0xf2d16b,
    burlapDark: 0x8f754d,
    burlapMid: 0xb89b6a,
    burlapLight: 0xd4bb8c,
    hempRope: 0xa6874e,
    stencilBlue: 0x2f5382,
    saltBright: 0xf7f9fc,
    saltCrystal: 0xe2ebf2,
    saltShadow: 0xc5d3de,
    shovelWood: 0xc49c68,
    canteenLeather: 0x734227,
    bambooTally: 0xc9b468,
    lanternAmber: 0xffc64d,
    lanternCore: 0xfff3ba,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_OAK_DEEP = paint('timber', PALETTE.oakDeep);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_OAK_WEATHERED = paint('timber', PALETTE.oakWeathered);
const P_OAK_FROST = paint('plaster', PALETTE.oakFrost);
const P_IRON_DARK = paint('metal', PALETTE.ironDark);
const P_IRON_RUST = paint('metal', PALETTE.ironRust);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_BURLAP_DARK = paint('thatch', PALETTE.burlapDark);
const P_BURLAP_MID = paint('thatch', PALETTE.burlapMid);
const P_BURLAP_LIGHT = paint('thatch', PALETTE.burlapLight);
const P_ROPE = paint('thatch', PALETTE.hempRope);
const P_STENCIL = paint('silk', PALETTE.stencilBlue);
const P_SALT_BRIGHT = paint('glaze', PALETTE.saltBright);
const P_SALT_CRYSTAL = paint('glaze', PALETTE.saltCrystal);
const P_SALT_SHADOW = paint('plaster', PALETTE.saltShadow);
const P_SHOVEL = paint('timber', PALETTE.shovelWood);
const P_CANTEEN = paint('fur', PALETTE.canteenLeather);
const P_BAMBOO = paint('timber', PALETTE.bambooTally);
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
    shortName: 'burlap_salt_barrow',
    category: 'prop',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'storage', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.468, y: 0, z: -0.972 }),
        max: Object.freeze({ x: 0.468, y: 1.242, z: 0.972 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'burlap_salt_barrow',
    functionalSlotType: 'decor',
    interactionType: 'inspect_salt_barrow',
    surfaceTopY: wy(44),
    storageProfile: Object.freeze({
        slots: 4,
        capacityKg: 120,
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: 0, z: wz(56), hx: 0.32, hz: 0.42 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_barrow_handles',
            '运盐独轮车后把推运位',
            [0, 0, 1.34],
            [0, wy(28), 0.98],
            [0, 0, 1.54]
        ),
        makeSocket(
            'sock_barrow_salt_tray',
            '海盐麻袋货斗装载位',
            [0.86, 0, 0],
            [0.42, wy(42), 0],
            [1.06, 0, 0]
        ),
        makeSocket(
            'sock_barrow_front_wheel',
            '前铁箍八辐大木轮',
            [0, 0, -1.28],
            [0, wy(WHEEL_AXLE_Y), wz(WHEEL_Z)],
            [0, 0, -1.48],
            WHEEL_NODE
        ),
        makeSocket(
            'sock_barrow_storm_lantern',
            '车辕侧挂盐工暖光马灯',
            [-0.84, 0, 0.24],
            [wx(11), wy(46), wz(72)],
            [-1.04, 0, 0.24]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 0.55,
        pivot: Object.freeze([0, wy(WHEEL_AXLE_Y), wz(WHEEL_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'salt_barrow_haul_station',
            kind: 'station',
            domain: 'salt_harvest',
            socket: 'sock_barrow_handles',
            at: Object.freeze([0, wy(28), wz(108)]),
        }),
        Object.freeze({
            id: 'salt_barrow_sack_storage',
            kind: 'storage',
            socket: 'sock_barrow_salt_tray',
            at: Object.freeze([0, wy(42), wz(56)]),
            slots: 4,
            accepts: Object.freeze(['salt_sack', 'raw_salt', 'salt_shovel']),
        }),
        Object.freeze({
            id: 'control_barrow_front_wheel',
            kind: 'control',
            socket: 'sock_barrow_front_wheel',
            node: WHEEL_NODE,
            at: Object.freeze([0, wy(WHEEL_AXLE_Y), wz(WHEEL_Z)]),
        }),
        Object.freeze({
            id: 'light_barrow_storm_lantern',
            kind: 'light',
            socket: 'sock_barrow_storm_lantern',
            at: Object.freeze([wx(11), wy(46), wz(72)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL HELPERS (STRICT g.dimX / g.dimY / g.dimZ BOUNDS)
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
 * Sculpt a plump hemp-tied coarse burlap sea-salt sack anchored solidly inside the hopper.
 */
function sculptTiedSaltSack(g, cx, by, cz, rx, ry, rz, hasStencil = true) {
    // Plump organic ellipsoid sack body
    for (let dx = -rx; dx <= rx; dx++) {
        for (let dy = 0; dy <= ry * 2; dy++) {
            const ny = (dy - ry) / ry;
            for (let dz = -rz; dz <= rz; dz++) {
                const ell = (dx * dx) / (rx * rx) + ny * ny + (dz * dz) / (rz * rz);
                // Slight gravity bulge near bottom
                const bulge = dy < ry ? 1.08 : 0.96;
                if (ell <= bulge) {
                    const weave = (dx + dy + dz) % 3;
                    const isStencil = hasStencil && Math.abs(dx) <= 2 && Math.abs(dy - ry) <= 2 && dz >= rz - 2;
                    const p = isStencil
                        ? P_STENCIL
                        : (weave === 0 ? P_BURLAP_DARK : (weave === 1 ? P_BURLAP_MID : P_BURLAP_LIGHT));
                    setVox(g, cx + dx, by + dy, cz + dz, p, 'wood');
                }
            }
        }
    }
    // Hemp rope cinch collar & flared sack-neck frill at top (y = by + ry * 2)
    const neckY = by + ry * 2;
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            const d = Math.hypot(dx, dz);
            if (d <= 2.8) setVox(g, cx + dx, neckY, cz + dz, P_ROPE, 'wood');
            if (d <= 2.2) setVox(g, cx + dx, neckY + 1, cz + dz, P_ROPE, 'wood');
            if (d >= 1.2 && d <= 3.3) setVox(g, cx + dx, neckY + 2, cz + dz, P_BURLAP_LIGHT, 'wood');
            if (d >= 1.8 && d <= 3.6 && (dx + dz) % 2 === 0) {
                setVox(g, cx + dx, neckY + 3, cz + dz, P_BURLAP_MID, 'wood');
            }
        }
    }
}

/**
 * Sculpt an open rolled-collar burlap sack overflowing with sparkling white coarse sea salt.
 */
function sculptOpenSaltSack(g, cx, by, cz, rx, ry, rz) {
    // Lower burlap sack body (y = by..by + ry + 3)
    for (let dx = -rx; dx <= rx; dx++) {
        for (let dy = 0; dy <= ry + 3; dy++) {
            const ny = (dy - ry * 0.75) / ry;
            for (let dz = -rz; dz <= rz; dz++) {
                const ell = (dx * dx) / (rx * rx) + ny * ny * 0.7 + (dz * dz) / (rz * rz);
                if (ell <= 1.05) {
                    const isCollar = dy >= ry + 1 && ell >= 0.62;
                    const p = isCollar ? P_BURLAP_LIGHT : ((dx + dy + dz) % 2 === 0 ? P_BURLAP_MID : P_BURLAP_DARK);
                    setVox(g, cx + dx, by + dy, cz + dz, p, 'wood');
                }
            }
        }
    }
    // Heaped crystalline snowy-white coarse sea-salt mound rising out of the open sack
    const saltBaseY = by + ry + 1;
    for (let dy = 0; dy <= 9; dy++) {
        const shrink = dy / 9;
        const srX = (rx - 1.5) * (1 - shrink * 0.85);
        const srZ = (rz - 1.5) * (1 - shrink * 0.85);
        for (let dx = -rx; dx <= rx; dx++) {
            for (let dz = -rz; dz <= rz; dz++) {
                const d = (dx * dx) / Math.max(0.5, srX * srX) + (dz * dz) / Math.max(0.5, srZ * srZ);
                if (d <= 1.0) {
                    const sparkle = (dx * 5 + dy * 3 + dz * 7) % 5;
                    const p = sparkle <= 1 ? P_SALT_BRIGHT : (sparkle <= 3 ? P_SALT_CRYSTAL : P_SALT_SHADOW);
                    setVox(g, cx + dx, saltBaseY + dy, cz + dz, p, sparkle === 0 ? 'metal' : 'stone');
                }
            }
        }
    }
}

/**
 * Sculpt the saltworker's warm-glow storm lantern suspended from a curved iron crook on the left shaft.
 * Positioned at X = 11, Z = 72, y = 41..58 so the 4x5x4 emissive_glow core is unobstructed in Front, Back, AND Side +90°!
 */
function sculptSideStormLantern(g) {
    const lx = 11;
    const lz = 72;

    // Curved forged-iron lantern pole rising from left hopper edge (X = 14, Z = 72, y = 34..58)
    for (let y = 34; y <= 58; y++) {
        setVox(g, 14, y, lz, P_IRON_DARK, 'metal');
        setVox(g, 15, y, lz, P_IRON_RUST, 'metal');
    }
    // Top crook curving outward to lx = 11 (y = 57..59)
    paintBox(g, lx, 58, lz, 15, 59, lz, P_IRON_DARK, 'metal');
    setVox(g, lx, 57, lz, P_BRASS_DARK, 'metal');
    setVox(g, lx, 56, lz, P_BRASS_MID, 'metal');

    // Peaked brass storm lantern hood (y = 52..55)
    for (let y = 52; y <= 55; y++) {
        const r = 55 - y + 1;
        for (let dx = -r; dx <= r; dx++) {
            for (let dz = -r; dz <= r; dz++) {
                if (Math.abs(dx) + Math.abs(dz) <= r + 1) {
                    setVox(g, lx + dx, y, lz + dz, y === 52 ? P_IRON_DARK : P_BRASS_MID, 'metal');
                }
            }
        }
    }

    // Glowing 4x5x4 warm amber/gold emissive_glow lantern glass chamber (y = 46..51)
    for (let y = 46; y <= 51; y++) {
        for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
                const isCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
                if (isCorner) {
                    setVox(g, lx + dx, y, lz + dz, P_IRON_DARK, 'metal');
                } else if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
                    setVox(g, lx + dx, y, lz + dz, P_LANTERN_CORE, 'emissive_glow');
                } else if (y >= 47 && y <= 50) {
                    setVox(g, lx + dx, y, lz + dz, P_LANTERN_AMBER, 'emissive_glow');
                }
            }
        }
    }

    // Brass oil-font base & bottom ring (y = 42..45)
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 4) {
                setVox(g, lx + dx, 45, lz + dz, P_BRASS_DARK, 'metal');
                if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2) {
                    setVox(g, lx + dx, 44, lz + dz, P_BRASS_MID, 'metal');
                }
            }
        }
    }
    paintBox(g, lx - 1, 43, lz - 1, lx + 1, 43, lz + 1, P_IRON_DARK, 'metal');
    setVox(g, lx, 42, lz, P_BRASS_BRIGHT, 'metal');
}

// =============================================================================
// MAIN STATIC GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // -------------------------------------------------------------------------
    // 1. HEAVY OAK WHEELBARROW CHASSIS, FRONT FORK, REAR LEGS & HANDLES
    // -------------------------------------------------------------------------
    // Front iron wheel-fork arms extending forward from Z = 36 to Z = 16 (cradling kinetic wheel at Z = 20)
    // Left fork at X = 26..28, Right fork at X = 39..41; front protective iron bumper arch at Z = 6 (exact envelope Z = 6..113)
    for (let z = 18; z <= 38; z++) {
        const t = (z - 18) / 20; // 0 at front axle -> 1 at hopper front
        const yShaft = Math.round(14 + t * 11);
        const spread = Math.round(t * 9); // widens from X=27/40 to X=18/49
        paintBox(g, 26 - spread, yShaft - 1, z, 28 - spread, yShaft + 1, z, z <= 24 ? P_IRON_DARK : P_OAK_MID, z <= 24 ? 'metal' : 'wood');
        paintBox(g, 39 + spread, yShaft - 1, z, 41 + spread, yShaft + 1, z, z <= 24 ? P_IRON_DARK : P_OAK_MID, z <= 24 ? 'metal' : 'wood');
    }
    // Forged-iron axle journal bearings at Z = 19..21, y = 13..15
    paintBox(g, 25, 13, 19, 28, 15, 21, P_IRON_DARK, 'metal');
    paintBox(g, 39, 13, 19, 42, 15, 21, P_IRON_DARK, 'metal');
    // Front iron wheel-guard arch looping around front of wheel to Z = 6 (protects wheel on narrow salt dikes)
    for (let z = 6; z <= 19; z++) {
        paintBox(g, 26, 14, z, 27, 15, z, P_IRON_DARK, 'metal');
        paintBox(g, 40, 14, z, 41, 15, z, P_IRON_DARK, 'metal');
    }
    paintBox(g, 26, 14, 6, 41, 15, 7, P_IRON_RUST, 'metal');

    // Main twin longitudinal oak chassis shafts running from Z = 36 to rear handle tips at Z = 113
    for (const sx of [16, 48]) {
        paintBox(g, sx, 24, 36, sx + 3, 27, 96, P_OAK_DEEP, 'wood');
        // Tapered rounded rear handle grips (Z = 97..113, y = 26..29) with rope wrap & brass end caps
        paintBox(g, sx + 1, 26, 97, sx + 2, 28, 112, P_OAK_WEATHERED, 'wood');
        paintBox(g, sx + 1, 26, 102, sx + 2, 28, 108, P_ROPE, 'wood'); // hemp grip wrap
        paintBox(g, sx + 1, 26, 113, sx + 2, 28, 113, P_BRASS_MID, 'metal');
    }
    // Cross-beams tying chassis shafts under hopper (Z = 42, 60, 78)
    for (const cz of [42, 60, 78]) {
        paintBox(g, 16, 24, cz, 51, 26, cz + 2, P_OAK_DEEP, 'wood');
    }

    // Twin Grounded Rear Support Legs (X = 16..20 & X = 47..51, Z = 74..78, y = 0..24)
    for (const lx of [16, 47]) {
        // Iron-shod foot pad flush at y = 0..2 with white sea-salt frost dusting
        paintBox(g, lx, 0, 74, lx + 4, 2, 78, P_IRON_DARK, 'metal');
        paintBox(g, lx + 1, 3, 75, lx + 3, 24, 77, P_OAK_DEEP, 'wood');
        // Salt frost crust along bottom 6 voxels of legs
        for (let y = 1; y <= 6; y++) {
            setVox(g, lx, y, 76, P_OAK_FROST, 'stone');
            setVox(g, lx + 4, y, 76, P_OAK_FROST, 'stone');
        }
        // Diagonal forward & rearward oak knee braces
        for (let i = 0; i <= 7; i++) {
            paintBox(g, lx + 1, 16 + i, 74 - i, lx + 3, 18 + i, 75 - i, P_OAK_MID, 'wood');
            paintBox(g, lx + 1, 16 + i, 78 + i, lx + 3, 18 + i, 79 + i, P_OAK_MID, 'wood');
        }
    }
    // Horizontal lower leg cross-stretcher (y = 10..12, Z = 75..77)
    paintBox(g, 19, 10, 75, 48, 12, 77, P_OAK_MID, 'wood');

    // -------------------------------------------------------------------------
    // 2. SLOPED IRON-STRAPPED OAK SALT HOPPER TRAY (X = 12..55, Z = 32..84, y = 27..45)
    // -------------------------------------------------------------------------
    // Sloped solid oak hopper floor (y = 27..29)
    paintBox(g, 14, 27, 34, 53, 29, 82, P_OAK_MID, 'wood');
    // Subtle white dried salt dust scattered across hopper floor & lower exterior planks
    for (let x = 16; x <= 51; x += 3) {
        for (let z = 36; z <= 80; z += 4) {
            setVox(g, x, 29, z, P_SALT_SHADOW, 'stone');
        }
    }

    // Flared sloped oak side walls (flaring outward as y rises from 28 to 43)
    for (let y = 28; y <= 43; y++) {
        const flare = Math.floor((y - 28) / 5); // 0..3
        const xl = 15 - flare; // 15 -> 12
        const xr = 52 + flare; // 52 -> 55
        const zf = 34 - Math.floor(flare * 0.7); // 34 -> 32
        const zr = 82 + Math.floor(flare * 0.7); // 82 -> 84
        const pWall = y <= 30 ? P_OAK_FROST : (y % 4 === 0 ? P_OAK_DEEP : P_OAK_WEATHERED);
        const mWall = y <= 30 ? 'stone' : 'wood';

        // Left & right side walls (higher toward front, tapering slightly toward rear)
        const maxZ = y >= 40 ? 74 : zr;
        paintBox(g, xl, y, zf, xl + 1, y, maxZ, pWall, mWall);
        paintBox(g, xr - 1, y, zf, xr, y, maxZ, pWall, mWall);
        // Tall sloped front headboard bulkhead (Z = zf..zf + 1)
        paintBox(g, xl, y, zf, xr, y, zf + 1, pWall, mWall);
        // Lower rear retaining lip (y <= 37)
        if (y <= 37) {
            paintBox(g, xl, y, zr - 1, xr, y, zr, pWall, mWall);
        }
        // Forged-iron vertical corner straps & top rim reinforcement
        if (y === 43 || y === 35) {
            paintBox(g, xl, y, zf, xr, y, zf, P_IRON_DARK, 'metal');
        }
        setVox(g, xl, y, zf, P_IRON_DARK, 'metal');
        setVox(g, xr, y, zf, P_IRON_DARK, 'metal');
    }

    // -------------------------------------------------------------------------
    // 3. THREE BURLAP SEA-SALT SACKS, CRYSTALLINE SALT MOUND & WOODEN SHOVEL
    // -------------------------------------------------------------------------
    // Sack 1: Front-left hemp-tied coarse burlap salt sack
    sculptTiedSaltSack(g, 25, 30, 48, 8, 8, 11, true);
    // Sack 2: Rear-center hemp-tied coarse burlap salt sack resting higher
    sculptTiedSaltSack(g, 34, 30, 69, 11, 8, 9, true);
    // Sack 3: Front-right open burlap sack overflowing with sparkling white coarse sea salt
    sculptOpenSaltSack(g, 43, 30, 47, 8, 7, 10);

    // Stray coarse salt crystals spilled on hopper rim & rear sacks
    const spilledSalt = [
        [36, 46, 56], [37, 46, 55], [49, 44, 42], [50, 44, 43],
        [34, 47, 63], [42, 38, 81], [20, 44, 35],
    ];
    for (const [sx, sy, sz] of spilledSalt) {
        setVox(g, sx, sy, sz, P_SALT_BRIGHT, 'stone');
    }

    // Saltworker's Broad Wooden Shovel plunged into the open white salt mound (y = 43..68)
    // Broad scooped oak blade (X = 40..48, Z = 44..48, y = 43..50)
    paintBox(g, 40, 43, 45, 48, 49, 46, P_SHOVEL, 'wood');
    paintBox(g, 40, 44, 47, 41, 49, 47, P_OAK_MID, 'wood'); // raised scoop side lips
    paintBox(g, 47, 44, 47, 48, 49, 47, P_OAK_MID, 'wood');
    paintBox(g, 42, 43, 45, 46, 45, 47, P_SALT_BRIGHT, 'stone'); // salt clinging to blade tip
    // Shovel shaft angling upward-rearward from (44, 49, 46) to (44, 67, 62)
    for (let i = 0; i <= 18; i++) {
        const sy = 49 + i;
        const sz = 46 + Math.round(i * 0.85);
        paintBox(g, 43, sy, sz, 45, sy + 1, sz + 1, i % 4 === 0 ? P_OAK_MID : P_SHOVEL, 'wood');
    }
    // T-shaped wooden shovel grip handle at top (y = 66..68, Z = 61..63, X = 40..48)
    paintBox(g, 40, 66, 61, 48, 68, 63, P_OAK_DEEP, 'wood');
    paintBox(g, 43, 65, 61, 45, 66, 63, P_IRON_DARK, 'metal');

    // -------------------------------------------------------------------------
    // 4. SIDE-HUNG WARM-GLOW STORM LANTERN (LEFT) & CANTEEN/TALLY STICKS (RIGHT)
    // -------------------------------------------------------------------------
    sculptSideStormLantern(g);

    // Right side: leather water canteen & bundle of bamboo salt-tally sticks hanging from right shaft (X = 52..59, Z = 72..82)
    paintBox(g, 51, 34, 75, 56, 36, 77, P_IRON_DARK, 'metal'); // side iron hook
    // Round leather saltworker's canteen (X = 55..59, Z = 73..79, y = 25..33)
    for (let dy = -4; dy <= 4; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
            if (Math.hypot(dy, dz) <= 3.8) {
                paintBox(g, 55, 29 + dy, 76 + dz, 58, 29 + dy, 76 + dz, P_CANTEEN, 'wood');
            }
        }
    }
    paintBox(g, 56, 33, 75, 57, 35, 77, P_OAK_DEEP, 'wood'); // corked neck
    paintBox(g, 59, 28, 75, 59, 30, 77, P_BRASS_MID, 'metal'); // canteen boss (exact envelope X = 8..59)
    // Bundle of 3 bamboo salt-tally sticks tucked beside canteen (Z = 80..83, y = 26..38)
    paintBox(g, 53, 26, 80, 54, 38, 81, P_BAMBOO, 'wood');
    paintBox(g, 55, 27, 81, 56, 39, 82, P_BAMBOO, 'wood');
    paintBox(g, 52, 31, 80, 57, 32, 82, P_ROPE, 'wood');

    return g;
}

// =============================================================================
// KINETIC CHILD GRID: ROTATING IRON-SHOD 8-SPOKED WOODEN FRONT WHEEL
// =============================================================================

function buildFrontWheelGrid() {
    // Diameter 29 voxels (y = 0..28, z = 0..28, center at y = 14, z = 14), width 11 (x = 0..10)
    // Grounded flush at localMinY = 0 -> worldMinY = 0!
    const gw = 11;
    const gh = 29;
    const gd = 29;
    const cx = 5;
    const cy = 14;
    const cz = 14;
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });

    for (let y = 0; y <= 28; y++) {
        const dy = y - cy;
        for (let z = 0; z <= 28; z++) {
            const dz = z - cz;
            const r = Math.hypot(dy, dz);
            if (r > 14.3) continue;

            // Outer forged-iron tire rim with subtle white sea-salt frost along tread edges
            if (r >= 12.6) {
                for (let x = 3; x <= 7; x++) {
                    const isSaltDust = (x === 3 || x === 7) && (y + z) % 4 === 0;
                    setVox(g, x, y, z, isSaltDust ? P_OAK_FROST : P_IRON_DARK, isSaltDust ? 'stone' : 'metal');
                }
                continue;
            }
            // Oak wooden felloe ring
            if (r >= 10.2) {
                paintBox(g, 4, y, z, 6, y, z, P_OAK_MID, 'wood');
                continue;
            }
            // Heavy iron-banded central hub & axle stub extending to forks (X = 0..10)
            if (r <= 3.2) {
                const isAxlePin = r <= 1.5;
                paintBox(
                    g,
                    isAxlePin ? 0 : 2,
                    y,
                    z,
                    isAxlePin ? 10 : 8,
                    y,
                    z,
                    isAxlePin ? P_IRON_DARK : (r >= 2.4 ? P_IRON_RUST : P_OAK_DEEP),
                    isAxlePin || r >= 2.4 ? 'metal' : 'wood'
                );
                continue;
            }
            // 8 radial oak spokes
            const ady = Math.abs(dy);
            const adz = Math.abs(dz);
            const onCardinal = ady <= 1.0 || adz <= 1.0;
            const onDiagonal = Math.abs(ady - adz) <= 1.25;
            if (onCardinal || onDiagonal) {
                paintBox(g, 4, y, z, 6, y, z, P_OAK_WEATHERED, 'wood');
            }
        }
    }

    return g;
}

// =============================================================================
// KINETIC CHILD ATTACHMENT HELPER (ZERO DOUBLE-OFFSET, VECTOR3 POSITION)
// =============================================================================

function attachKineticChild(handle, nodeName, grid, posArr, pivotArr, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}_${nodeName}`, grid, {
        roughness: 0.48,
        metalness: 0.42,
        groundOffsetY: 0,
        lodLevel,
    });
    const childObj = childHandle.object3D;
    childObj.name = nodeName;
    childObj.isBone = true;
    childObj.position = new Vector3(posArr[0], posArr[1], posArr[2]);
    childObj.pivot = new Vector3(pivotArr[0], pivotArr[1], pivotArr[2]);
    childObj.rotation = new Euler(0, 0, 0);
    childObj.quaternion = new Quaternion();
    childObj.scale = new Vector3(1, 1, 1);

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
    const wheelGrid = buildFrontWheelGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(wheelGrid, WHEEL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.54,
        metalness: 0.28,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach rotating iron-shod 8-spoked front wheel grounded flush at y = 0 (zero double-offset)
    attachKineticChild(
        handle,
        WHEEL_NODE,
        wheelGrid,
        [0, 0, wz(WHEEL_Z)],
        [0, wy(WHEEL_AXLE_Y), wz(WHEEL_Z)],
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
