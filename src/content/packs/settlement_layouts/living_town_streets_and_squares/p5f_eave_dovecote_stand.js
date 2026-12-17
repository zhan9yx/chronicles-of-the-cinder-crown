/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p5f_eave_dovecote_stand.js
 * Phase 5 (Wave P5B22) Pure-Hard-Voxel Furnishing Upgrade:
 * `c8_str_eave_dovecote_stand` (屋檐喂鸽台 / Copper-Cap Wooden Dovecote Stand).
 * Pack: `pack_c8_living_town_streets_and_squares`.
 *
 * Pure deterministic hard-voxel street dovecote stand:
 * - Octagonal carved granite plinth with recessed ashlar panels and climbing ivy vines
 * - Fluted white-oak high column with wrought-iron collars, curved corbels, and twin brass street lanterns (`emissive_glow`)
 * - Two-tier octagonal wooden dovecote with hollow arched nesting cubbies, wrap-around perch veranda, three white-gray pigeons, and terracotta grain troughs
 * - Flared oxidized verdigris copper ogee spire with standing-seam hip ribs
 * - Kinetic oscillating gilded-brass rooster weathervane (`mode: 'oscillate', axis: [0, 1, 0]`)
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_eave_dovecote_stand';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_str_eave_dovecote_stand',
    name: '屋檐喂鸽台',
    nameEn: 'Copper-Cap Wooden Dovecote Stand',
    lore: '八角花岗岩石墩托起雕花白橡木高柱与双层八角镂空拱洞木质鸽舍，覆氧化铜绿尖顶与旋转公鸡风向标，檐下木栖台停歇三只白灰信鸽与陶质谷粒食槽，柱身中段悬两盏暖光黄铜街景小提灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'decor',
    interactionActionId: 'feed_dovecote_pigeons',
    tags: Object.freeze(['town_street', 'alley_corner', 'dovecote', 'carrier_pigeon', 'street_lantern']),
});

const VS = 0.018;
const GRID_W = 76;
const GRID_H = 148;
const GRID_D = 76;

// Exact occupied footprint envelope: X = 8..67 (1.08m), Z = 8..67 (1.08m)
// Symmetric center in voxel space: CX = 37.5, CZ = 37.5 -> OCC_MID_X = 38.0, OCC_MID_Z = 38.0
const ENV_X0 = 8;
const ENV_X1 = 67;
const ENV_Z0 = 8;
const ENV_Z1 = 67;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 38.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 38.0
const CX = 37.5;
const CZ = 37.5;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const WEATHERVANE_NODE = 'rooster_weathervane';
const SPIRE_TOP_Y = 136;

const PALETTE = Object.freeze({
    graniteDark: 0x5c6166,
    graniteMid: 0x7d838a,
    graniteLight: 0xa2a8af,
    oakLight: 0xc9a87c,
    oakMid: 0xa68053,
    oakDark: 0x735232,
    walnutTrim: 0x4a321e,
    ironDark: 0x2a2d33,
    brassDark: 0x876224,
    brassMid: 0xc99a3c,
    brassBright: 0xf0cf69,
    copperVerdigris: 0x459481,
    copperPatinaLight: 0x67b5a1,
    copperPatinaDark: 0x2d695b,
    copperBronze: 0x995d36,
    terracotta: 0xb85a3a,
    terracottaDark: 0x873c24,
    grainGold: 0xe6be53,
    strawWarm: 0xc9a34b,
    ivyDark: 0x2f5932,
    ivyMid: 0x477d42,
    ivyBright: 0x68a354,
    pigeonWhite: 0xedeff2,
    pigeonSilver: 0xbec5cf,
    pigeonSlate: 0x6f7885,
    pigeonNeck: 0x3b6e6c,
    pigeonBeak: 0xd97f2b,
    pigeonEye: 0x181a1f,
    lanternAmber: 0xffc64d,
    lanternCore: 0xfff2b8,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_GRANITE_DARK = paint('ashlar', PALETTE.graniteDark);
const P_GRANITE_MID = paint('ashlar', PALETTE.graniteMid);
const P_GRANITE_LIGHT = paint('ashlar', PALETTE.graniteLight);
const P_OAK_LIGHT = paint('timber', PALETTE.oakLight);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_OAK_DARK = paint('timber', PALETTE.oakDark);
const P_OAK_END = paint('endgrain', PALETTE.oakMid);
const P_WALNUT = paint('timber', PALETTE.walnutTrim);
const P_IRON = paint('metal', PALETTE.ironDark);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_VERDIGRIS = paint('metal', PALETTE.copperVerdigris);
const P_PATINA_LIGHT = paint('metal', PALETTE.copperPatinaLight);
const P_PATINA_DARK = paint('metal', PALETTE.copperPatinaDark);
const P_COPPER_BRONZE = paint('metal', PALETTE.copperBronze);
const P_TERRACOTTA = paint('tile', PALETTE.terracotta);
const P_TERRACOTTA_DARK = paint('tile', PALETTE.terracottaDark);
const P_GRAIN = paint('thatch', PALETTE.grainGold);
const P_STRAW = paint('thatch', PALETTE.strawWarm);
const P_IVY_DARK = paint('scale', PALETTE.ivyDark);
const P_IVY_MID = paint('scale', PALETTE.ivyMid);
const P_IVY_BRIGHT = paint('scale', PALETTE.ivyBright);
const P_DOVE_WHITE = paint('feather', PALETTE.pigeonWhite);
const P_DOVE_SILVER = paint('feather', PALETTE.pigeonSilver);
const P_DOVE_SLATE = paint('feather', PALETTE.pigeonSlate);
const P_DOVE_NECK = paint('feather', PALETTE.pigeonNeck);
const P_DOVE_BEAK = paint('glaze', PALETTE.pigeonBeak);
const P_DOVE_EYE = paint('glaze', PALETTE.pigeonEye);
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
    shortName: 'eave_dovecote_stand',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.54, y: 0, z: -0.54 }),
        max: Object.freeze({ x: 0.54, y: 2.826, z: 0.54 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'eave_dovecote_stand',
    functionalSlotType: 'decor',
    interactionType: 'feed_dovecote_pigeons',
    supportsClutter: false,
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_dovecote_feed_front',
            '正面撒谷喂鸽位',
            [0, 0, 1.02],
            [0, wy(84), 0.64],
            [0, 0, 1.24]
        ),
        makeSocket(
            'sock_dovecote_grain_trough',
            '陶质谷粒食槽栖台',
            [0, 0, 0.96],
            [0, wy(84), wz(60)],
            [0, 0, 1.18]
        ),
        makeSocket(
            'sock_dovecote_weathervane',
            '屋顶旋转公鸡风向标',
            [0.86, 0, 0.72],
            [0, wy(SPIRE_TOP_Y + 8), 0],
            [1.06, 0, 0.92],
            WEATHERVANE_NODE
        ),
        makeSocket(
            'sock_dovecote_lantern',
            '柱身暖光黄铜小提灯',
            [0.82, 0, 0.64],
            [wx(58), wy(53), 0],
            [1.02, 0, 0.84]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WEATHERVANE_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.48,
        speed: 0.62,
        pivot: Object.freeze([0, wy(SPIRE_TOP_Y), 0]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'dovecote_feed_station',
            kind: 'station',
            domain: 'animal_care',
            socket: 'sock_dovecote_feed_front',
            at: Object.freeze([0, wy(84), wz(60)]),
        }),
        Object.freeze({
            id: 'dovecote_grain_surface',
            kind: 'surface',
            socket: 'sock_dovecote_grain_trough',
            at: Object.freeze([0, wy(84), wz(60)]),
            clearanceM: Object.freeze([0.24, 0.16, 0.14]),
            accepts: Object.freeze(['millet_grain', 'carrier_note', 'birdseed_pouch']),
        }),
        Object.freeze({
            id: 'control_rooster_weathervane',
            kind: 'control',
            socket: 'sock_dovecote_weathervane',
            node: WEATHERVANE_NODE,
            at: Object.freeze([0, wy(SPIRE_TOP_Y + 8), 0]),
        }),
        Object.freeze({
            id: 'light_dovecote_street_lantern',
            kind: 'light',
            socket: 'sock_dovecote_lantern',
            at: Object.freeze([wx(58), wy(53), 0]),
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

function clearVox(g, x, y, z) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.clear(ix, iy, iz);
}

/**
 * Octagonal distance metric around (CX, CZ):
 * returns <= r inside a regular octagon of apothem r.
 */
function octDist(dx, dz) {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    return Math.max(ax, az, (ax + az) * 0.70710678);
}

function fillOctLayer(g, y, rOuter, rInner, painterFn) {
    const rCeil = Math.ceil(rOuter) + 1;
    const x0 = Math.max(0, Math.floor(CX - rCeil));
    const x1 = Math.min(g.dimX - 1, Math.ceil(CX + rCeil));
    const z0 = Math.max(0, Math.floor(CZ - rCeil));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(CZ + rCeil));
    for (let x = x0; x <= x1; x++) {
        const dx = x - CX;
        for (let z = z0; z <= z1; z++) {
            const dz = z - CZ;
            const od = octDist(dx, dz);
            if (od <= rOuter && od >= rInner) {
                const res = painterFn(x, y, z, dx, dz, od);
                if (res) {
                    g.set(x, y, z, res.painter(x, y, z), res.mat || 'wood');
                }
            }
        }
    }
}

// =============================================================================
// SCULPTED SUB-COMPONENTS (PURE HARD VOXELS)
// =============================================================================

/**
 * Sculpt a solid, 6-connected white-gray pigeon perched at base (bx, by, bz)
 * facing along (fx, fz) cardinal direction.
 */
function sculptPigeon(g, bx, by, bz, fx, fz, pose = 'upright') {
    const rx = -fz;
    const rz = fx;
    const put = (u, v, w, painter, mat = 'wood') => {
        const x = Math.round(bx + u * fx + w * rx);
        const y = Math.round(by + v);
        const z = Math.round(bz + u * fz + w * rz);
        setVox(g, x, y, z, painter, mat);
    };

    // Two orange feet anchored solidly onto perch (v = 0, v = 1)
    put(0, 0, -1, P_DOVE_BEAK);
    put(1, 0, -1, P_DOVE_BEAK);
    put(0, 0, 1, P_DOVE_BEAK);
    put(1, 0, 1, P_DOVE_BEAK);
    put(0, 1, -1, P_DOVE_BEAK);
    put(0, 1, 1, P_DOVE_BEAK);

    // Plump breast & torso (v = 2..4)
    for (let u = -2; u <= 2; u++) {
        for (let v = 2; v <= 4; v++) {
            for (let w = -2; w <= 2; w++) {
                const ell = (u * u) / 6.5 + ((v - 3) * (v - 3)) / 3.0 + (w * w) / 4.5;
                if (ell <= 1.0) {
                    let p = P_DOVE_WHITE;
                    if (Math.abs(w) === 2 && u <= 0) p = P_DOVE_SILVER;
                    else if (Math.abs(w) === 2 && u === -1 && v === 3) p = P_DOVE_SLATE;
                    else if (u <= -1 && v === 4) p = P_DOVE_SILVER;
                    put(u, v, w, p);
                }
            }
        }
    }

    // Folded wing bars (dark slate accent along sides)
    for (let u = -2; u <= 0; u++) {
        put(u, 3, -2, u === -2 ? P_DOVE_SLATE : P_DOVE_SILVER);
        put(u, 3, 2, u === -2 ? P_DOVE_SLATE : P_DOVE_SILVER);
    }

    // Tail feathers sloping back (u = -3..-5, v = 1..2)
    put(-3, 2, -1, P_DOVE_SILVER);
    put(-3, 2, 0, P_DOVE_WHITE);
    put(-3, 2, 1, P_DOVE_SILVER);
    put(-4, 2, -1, P_DOVE_SLATE);
    put(-4, 2, 0, P_DOVE_SLATE);
    put(-4, 2, 1, P_DOVE_SLATE);
    put(-4, 1, 0, P_DOVE_SLATE);
    put(-5, 1, 0, P_DOVE_SLATE);

    if (pose === 'pecking') {
        put(2, 4, 0, P_DOVE_NECK);
        put(2, 4, -1, P_DOVE_NECK);
        put(2, 4, 1, P_DOVE_NECK);
        put(3, 4, 0, P_DOVE_WHITE);
        put(3, 5, 0, P_DOVE_WHITE);
        put(3, 4, -1, P_DOVE_EYE);
        put(3, 4, 1, P_DOVE_EYE);
        put(4, 3, 0, P_DOVE_WHITE);
        put(4, 2, 0, P_DOVE_BEAK);
        put(5, 2, 0, P_DOVE_BEAK);
    } else {
        put(1, 5, 0, P_DOVE_NECK);
        put(2, 5, 0, P_DOVE_NECK);
        put(1, 5, -1, P_DOVE_NECK);
        put(1, 5, 1, P_DOVE_NECK);
        put(1, 6, 0, P_DOVE_WHITE);
        put(2, 6, 0, P_DOVE_WHITE);
        put(1, 7, 0, P_DOVE_WHITE);
        put(2, 7, 0, P_DOVE_WHITE);
        put(2, 6, -1, P_DOVE_EYE);
        put(2, 6, 1, P_DOVE_EYE);
        put(3, 6, 0, P_DOVE_BEAK);
        put(4, 6, 0, P_DOVE_BEAK);
    }
}

/**
 * Sculpt a terracotta grain trough heaped with golden millet grains.
 */
function sculptGrainTrough(g, cx, by, cz, axis = 'x') {
    const hl = 5;
    const hw = 2;
    for (let a = -hl; a <= hl; a++) {
        for (let b = -hw; b <= hw; b++) {
            const x = axis === 'x' ? cx + a : cx + b;
            const z = axis === 'x' ? cz + b : cz + a;
            const isRim = Math.abs(a) === hl || Math.abs(b) === hw;
            setVox(g, x, by, z, P_TERRACOTTA_DARK, 'stone');
            if (isRim) {
                setVox(g, x, by + 1, z, P_TERRACOTTA, 'stone');
                setVox(g, x, by + 2, z, P_TERRACOTTA, 'stone');
            } else {
                setVox(g, x, by + 1, z, P_GRAIN, 'wood');
                setVox(g, x, by + 2, z, (a + b) % 2 === 0 ? P_GRAIN : P_STRAW, 'wood');
                if (Math.abs(a) <= hl - 2 && Math.abs(b) === 0) {
                    setVox(g, x, by + 3, z, P_GRAIN, 'wood');
                }
            }
        }
    }
}

/**
 * Sculpt a mid-column wrought-iron & brass hanging street lantern on side `dir` (-1 or +1 along X).
 * Emissive core is a 4x5x4 warm amber/gold block unobstructed from Front (+Z), Back (-Z), and Side (+X/-X).
 */
function sculptHangingLantern(g, dir) {
    const colEdgeX = Math.round(CX + dir * 8.5);
    const armEndX = Math.round(CX + dir * 20.5);
    const zMid = Math.round(CZ);

    // Vertical iron backplate bolted to column
    for (let y = 55; y <= 65; y++) {
        for (let dz = -1; dz <= 1; dz++) {
            setVox(g, colEdgeX, y, zMid + dz, P_IRON, 'metal');
            setVox(g, colEdgeX - dir, y, zMid + dz, P_IRON, 'metal');
        }
    }

    // Upper horizontal forged-iron swan-neck bracket arm (y = 63..65)
    for (let x = colEdgeX; x !== armEndX + dir; x += dir) {
        const dist = Math.abs(x - colEdgeX);
        const archLift = dist >= 4 && dist <= 9 ? 1 : 0;
        setVox(g, x, 63 + archLift, zMid, P_IRON, 'metal');
        setVox(g, x, 64 + archLift, zMid, P_IRON, 'metal');
        if (dist <= 3) {
            setVox(g, x, 63, zMid - 1, P_IRON, 'metal');
            setVox(g, x, 63, zMid + 1, P_IRON, 'metal');
        }
    }

    // Lower diagonal scroll brace from column (y = 56) up to arm
    for (let i = 0; i <= 7; i++) {
        const bx = colEdgeX + dir * i;
        const by = 56 + i;
        setVox(g, bx, by, zMid, P_IRON, 'metal');
        setVox(g, bx, by + 1, zMid, P_IRON, 'metal');
    }

    // Brass suspension ring & chain stub (y = 60..62)
    setVox(g, armEndX, 62, zMid, P_BRASS_DARK, 'metal');
    setVox(g, armEndX, 61, zMid, P_BRASS_MID, 'metal');
    setVox(g, armEndX, 60, zMid, P_BRASS_MID, 'metal');

    // Peaked brass lantern hood (y = 56..59)
    for (let y = 56; y <= 59; y++) {
        const r = 59 - y + 1;
        for (let dx = -r; dx <= r; dx++) {
            for (let dz = -r; dz <= r; dz++) {
                if (Math.abs(dx) + Math.abs(dz) <= r + 1) {
                    setVox(g, armEndX + dx, y, zMid + dz, y === 56 ? P_BRASS_DARK : P_BRASS_MID, 'metal');
                }
            }
        }
    }

    // Glowing lantern chamber (y = 50..55): 4x5x4 warm amber emissive_glow core framed by 4 corner brass ribs
    for (let y = 50; y <= 55; y++) {
        for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
                const isCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
                if (isCorner) {
                    setVox(g, armEndX + dx, y, zMid + dz, P_BRASS_DARK, 'metal');
                } else if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
                    setVox(g, armEndX + dx, y, zMid + dz, P_LANTERN_CORE, 'emissive_glow');
                } else if (y >= 51 && y <= 54) {
                    setVox(g, armEndX + dx, y, zMid + dz, P_LANTERN_AMBER, 'emissive_glow');
                }
            }
        }
    }

    // Brass lantern base saucer & bottom drop finial (y = 46..49)
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 4) {
                setVox(g, armEndX + dx, 49, zMid + dz, P_BRASS_DARK, 'metal');
            }
        }
    }
    for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
            setVox(g, armEndX + dx, 48, zMid + dz, P_BRASS_MID, 'metal');
        }
    }
    setVox(g, armEndX, 47, zMid, P_BRASS_MID, 'metal');
    setVox(g, armEndX, 46, zMid, P_BRASS_BRIGHT, 'metal');
}

// =============================================================================
// MAIN STATIC GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // -------------------------------------------------------------------------
    // 1. OCTAGONAL GRANITE PLINTH (y = 0..22)
    // -------------------------------------------------------------------------
    for (let y = 0; y <= 22; y++) {
        let rOut = 21;
        if (y <= 5) rOut = 25;
        else if (y <= 15) rOut = 20.5;
        else if (y <= 18) rOut = 22.5 - (y - 16) * 0.6;
        else rOut = 14.5 - (y - 19) * 0.7;

        fillOctLayer(g, y, rOut, 0, (x, yy, z, dx, dz, od) => {
            if (yy >= 7 && yy <= 14 && od > rOut - 1.3) {
                const angle = Math.atan2(dz, dx);
                const octPhase = Math.abs((((angle / (Math.PI / 4)) % 1) + 1) % 1 - 0.5);
                if (octPhase < 0.28) return null;
            }
            if (yy === 0 || yy === 5 || yy === 16 || yy === 18) {
                return { painter: P_GRANITE_LIGHT, mat: 'stone' };
            }
            if (yy >= 19 && yy <= 20 && od > rOut - 1.5) {
                return { painter: P_IRON, mat: 'metal' };
            }
            const course = (Math.floor(yy / 3) + Math.floor((x + z) / 5)) % 3;
            return {
                painter: course === 0 ? P_GRANITE_DARK : (course === 1 ? P_GRANITE_MID : P_GRANITE_LIGHT),
                mat: 'stone',
            };
        });
    }

    // -------------------------------------------------------------------------
    // 2. FLUTED WHITE-OAK HIGH COLUMN (y = 22..77) + BRASS BANDS + CORBELS
    // -------------------------------------------------------------------------
    for (let y = 22; y <= 77; y++) {
        let rCol = 8.4;
        const isRing = (y >= 23 && y <= 25) || (y >= 47 && y <= 49) || (y >= 74 && y <= 76);
        const isBrassBand = y === 24 || y === 48 || y === 75;
        if (isRing) rCol = 9.6;

        fillOctLayer(g, y, rCol, 0, (x, yy, z, dx, dz, od) => {
            if (isBrassBand && od >= rCol - 1.3) {
                return { painter: (x + z) % 3 === 0 ? P_BRASS_BRIGHT : P_BRASS_MID, mat: 'metal' };
            }
            if (isRing && od >= rCol - 1.4) {
                return { painter: P_WALNUT, mat: 'wood' };
            }
            if (!isRing && yy >= 27 && yy <= 72 && od > rCol - 1.1) {
                const flute = (Math.abs(Math.round(dx)) + Math.abs(Math.round(dz))) % 3 === 0;
                if (flute) return { painter: P_OAK_DARK, mat: 'wood' };
            }
            return { painter: (yy + x) % 4 === 0 ? P_OAK_LIGHT : P_OAK_MID, mat: 'wood' };
        });
    }

    // Climbing hard-voxel ivy vines spiraling up the granite plinth & oak column (y = 2..66)
    for (let y = 2; y <= 66; y++) {
        const theta = y * 0.145 + 0.6;
        const octFactor = 1.0 / Math.max(Math.abs(Math.cos(theta)), Math.abs(Math.sin(theta)), (Math.abs(Math.cos(theta)) + Math.abs(Math.sin(theta))) * 0.70710678);
        const baseR = (y <= 5 ? 25.0 : (y <= 15 ? 20.2 : (y <= 18 ? 21.2 : (y <= 22 ? 13.0 : 8.5)))) * Math.min(1.0, octFactor);
        const vx = Math.round(CX + Math.cos(theta) * baseR);
        const vz = Math.round(CZ + Math.sin(theta) * baseR);
        setVox(g, vx, y, vz, P_IVY_DARK, 'wood');
        const inX = Math.round(CX + Math.cos(theta) * (baseR - 1.2));
        const inZ = Math.round(CZ + Math.sin(theta) * (baseR - 1.2));
        setVox(g, inX, y, inZ, P_IVY_DARK, 'wood');
        if (y % 3 === 0) {
            const pLeaf = y % 6 === 0 ? P_IVY_BRIGHT : P_IVY_MID;
            setVox(g, vx + 1, y, vz, pLeaf, 'wood');
            setVox(g, vx, y + 1, vz, pLeaf, 'wood');
            setVox(g, vx, y, vz + 1, P_IVY_MID, 'wood');
        }
    }

    // Twin warm-glow brass street lanterns at mid-column (-X and +X)
    sculptHangingLantern(g, -1);
    sculptHangingLantern(g, 1);

    // Four curved white-oak corbel brackets flaring from column to dovecote deck (y = 66..78)
    const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
    ];
    for (const [dxDir, dzDir] of dirs) {
        const px = -dzDir;
        const pz = dxDir;
        for (let step = 0; step <= 12; step++) {
            const y = 66 + step;
            const reach = Math.round(8 + (step * step) / 10.5);
            for (let r = 8; r <= reach; r++) {
                for (let w = -1; w <= 1; w++) {
                    const x = Math.round(CX + dxDir * r + px * w);
                    const z = Math.round(CZ + dzDir * r + pz * w);
                    const isEdge = Math.abs(w) === 1 || r === reach;
                    setVox(g, x, y, z, isEdge ? P_WALNUT : P_OAK_MID, 'wood');
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 3. TWO-TIER OCTAGONAL ARCHED-APERTURE WOODEN DOVECOTE (y = 78..114)
    // -------------------------------------------------------------------------
    for (let y = 78; y <= 81; y++) {
        const rDeck = y === 78 ? 24.5 : (y === 81 ? 26.5 : 25.8);
        fillOctLayer(g, y, rDeck, 0, (x, yy, z, dx, dz, od) => {
            if (yy === 81 && od >= rDeck - 1.3) {
                const isBrass = (x + z) % 4 === 0;
                return { painter: isBrass ? P_BRASS_MID : P_WALNUT, mat: isBrass ? 'metal' : 'wood' };
            }
            if (yy === 81 && od >= 19.5) {
                return { painter: P_OAK_LIGHT, mat: 'wood' };
            }
            return { painter: yy === 78 ? P_OAK_DARK : P_OAK_MID, mat: 'wood' };
        });
    }

    // Tier 1 octagonal dovecote chamber (y = 82..97, outer R = 19, hollow inner R < 15.2)
    for (let y = 82; y <= 97; y++) {
        fillOctLayer(g, y, 19.0, 0, (x, yy, z, dx, dz, od) => {
            if (yy <= 83 && od < 15.5) {
                return { painter: (x + z + yy) % 2 === 0 ? P_STRAW : P_GRAIN, mat: 'wood' };
            }
            if (od < 15.2) {
                if (Math.abs(dx) <= 1.2 || Math.abs(dz) <= 1.2) {
                    return { painter: P_OAK_DARK, mat: 'wood' };
                }
                return null;
            }
            const ax = Math.abs(dx);
            const az = Math.abs(dz);
            const nearVertex = Math.abs(ax - az * 0.414) < 1.6 || Math.abs(az - ax * 0.414) < 1.6;
            if (nearVertex && od >= 17.8) {
                return { painter: P_WALNUT, mat: 'wood' };
            }
            return { painter: yy % 3 === 0 ? P_OAK_MID : P_OAK_LIGHT, mat: 'wood' };
        });
    }

    // Carve 4 cardinal arched pigeon-hole openings in Tier 1 (y = 84..94)
    const archHolesT1 = [
        { fx: 0, fz: 1 },
        { fx: 0, fz: -1 },
        { fx: 1, fz: 0 },
        { fx: -1, fz: 0 },
    ];
    for (const { fx, fz } of archHolesT1) {
        const rx = -fz;
        const rz = fx;
        for (let y = 84; y <= 94; y++) {
            const halfW = y <= 90 ? 3 : (y <= 92 ? 2 : 1);
            for (let w = -halfW; w <= halfW; w++) {
                for (let d = 14; d <= 20; d++) {
                    clearVox(g, Math.round(CX + fx * d + rx * w), y, Math.round(CZ + fz * d + rz * w));
                }
            }
            for (const side of [-halfW - 1, halfW + 1]) {
                setVox(g, Math.round(CX + fx * 19 + rx * side), y, Math.round(CZ + fz * 19 + rz * side), P_WALNUT, 'wood');
            }
        }
        for (let w = -4; w <= 4; w++) {
            setVox(g, Math.round(CX + fx * 20 + rx * w), 83, Math.round(CZ + fz * 20 + rz * w), P_WALNUT, 'wood');
            setVox(g, Math.round(CX + fx * 21 + rx * w), 83, Math.round(CZ + fz * 21 + rz * w), P_OAK_END, 'wood');
        }
        for (let w = -2; w <= 2; w++) {
            setVox(
                g,
                Math.round(CX + fx * 19 + rx * w),
                95,
                Math.round(CZ + fz * 19 + rz * w),
                w === 0 ? P_BRASS_MID : P_WALNUT,
                w === 0 ? 'metal' : 'wood'
            );
        }
    }

    // Carve 4 diagonal arched openings in Tier 1 (y = 85..92)
    const diagDirs = [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
    ];
    for (const [sx, sz] of diagDirs) {
        for (let y = 85; y <= 92; y++) {
            const span = y <= 90 ? 2 : 1;
            for (let d = 10; d <= 15; d++) {
                for (let w = -span; w <= span; w++) {
                    clearVox(g, Math.round(CX + sx * d + sz * w), y, Math.round(CZ + sz * d - sx * w));
                }
            }
        }
    }

    // Inter-tier cornice & upper perch ring (y = 97..99)
    for (let y = 97; y <= 99; y++) {
        const rCornice = y === 98 ? 21.8 : 20.6;
        fillOctLayer(g, y, rCornice, 0, (x, yy, z, dx, dz, od) => {
            if (yy === 98 && od >= rCornice - 1.3) return { painter: P_WALNUT, mat: 'wood' };
            if (yy === 99 && od >= rCornice - 1.5) return { painter: P_BRASS_DARK, mat: 'metal' };
            return { painter: P_OAK_MID, mat: 'wood' };
        });
    }

    // Tier 2 upper octagonal dovecote gallery (y = 100..113)
    for (let y = 100; y <= 113; y++) {
        fillOctLayer(g, y, 14.5, 0, (x, yy, z, dx, dz, od) => {
            if (yy === 100 && od < 11.5) return { painter: P_STRAW, mat: 'wood' };
            if (od < 11.2) {
                if (Math.abs(dx) <= 1.0 || Math.abs(dz) <= 1.0) return { painter: P_OAK_DARK, mat: 'wood' };
                return null;
            }
            const ax = Math.abs(dx);
            const az = Math.abs(dz);
            const nearVertex = Math.abs(ax - az * 0.414) < 1.4 || Math.abs(az - ax * 0.414) < 1.4;
            if (nearVertex && od >= 13.4) return { painter: P_WALNUT, mat: 'wood' };
            return { painter: yy % 2 === 0 ? P_OAK_LIGHT : P_OAK_MID, mat: 'wood' };
        });
    }

    // Carve 4 cardinal arched openings in Tier 2 (y = 102..110)
    for (const { fx, fz } of archHolesT1) {
        const rx = -fz;
        const rz = fx;
        for (let y = 102; y <= 110; y++) {
            const halfW = y <= 107 ? 2 : 1;
            for (let w = -halfW; w <= halfW; w++) {
                for (let d = 10; d <= 16; d++) {
                    clearVox(g, Math.round(CX + fx * d + rx * w), y, Math.round(CZ + fz * d + rz * w));
                }
            }
        }
        for (let w = -3; w <= 3; w++) {
            setVox(g, Math.round(CX + fx * 15 + rx * w), 101, Math.round(CZ + fz * 15 + rz * w), P_WALNUT, 'wood');
            setVox(g, Math.round(CX + fx * 16 + rx * w), 101, Math.round(CZ + fz * 16 + rz * w), P_OAK_END, 'wood');
        }
    }

    // -------------------------------------------------------------------------
    // 4. THREE WHITE-GRAY PIGEONS & TWO TERRACOTTA GRAIN TROUGHS ON PERCH
    // -------------------------------------------------------------------------
    sculptGrainTrough(g, 38, 82, 60, 'x');
    sculptGrainTrough(g, 15, 82, 38, 'z');

    const strayGrains = [
        [31, 61], [32, 60], [44, 60], [45, 61], [42, 62],
        [15, 45], [16, 31], [59, 41], [58, 35],
    ];
    for (const [gx, gz] of strayGrains) {
        setVox(g, gx, 82, gz, P_GRAIN, 'wood');
    }

    sculptPigeon(g, 29, 82, 58, 1, 0, 'pecking');
    sculptPigeon(g, 48, 82, 57, 0, 1, 'upright');
    sculptPigeon(g, 59, 82, 37, 1, 0, 'upright');

    // -------------------------------------------------------------------------
    // 5. OXIDIZED VERDIGRIS COPPER OGEE SPIRE ROOF (y = 113..136)
    //    Exact outer eave envelope at y = 114: X = 8..67, Z = 8..67 (rOut = 29.5)
    // -------------------------------------------------------------------------
    for (let y = 113; y <= 136; y++) {
        const t = (y - 113) / (136 - 113);
        let rOut;
        if (y === 113) rOut = 27.5;
        else if (y === 114) rOut = 29.5;
        else if (y === 115) rOut = 28.5;
        else {
            const u = (y - 115) / (136 - 115);
            rOut = 2.6 + 25.4 * Math.pow(1 - u, 1.55);
        }
        const rIn = y <= 115 ? 14.0 : Math.max(0, rOut - 2.6);

        fillOctLayer(g, y, rOut, rIn, (x, yy, z, dx, dz, od) => {
            if (yy === 113) {
                return { painter: od > 24 ? P_WALNUT : P_OAK_DARK, mat: 'wood' };
            }
            if (yy === 114 && od >= rOut - 1.5) {
                return { painter: P_COPPER_BRONZE, mat: 'metal' };
            }
            if (yy >= 134) {
                return { painter: yy === 136 ? P_BRASS_BRIGHT : P_BRASS_MID, mat: 'metal' };
            }
            const ax = Math.abs(dx);
            const az = Math.abs(dz);
            const isHipRib = Math.abs(ax - az * 0.414) < 1.15 || Math.abs(az - ax * 0.414) < 1.15;
            if (isHipRib && od >= rOut - 1.5) {
                return { painter: (yy % 4 === 0) ? P_COPPER_BRONZE : P_PATINA_DARK, mat: 'metal' };
            }
            const patinaWave = Math.sin(x * 0.28 + yy * 0.35) + Math.cos(z * 0.31 - yy * 0.22);
            if (patinaWave > 0.65 || t > 0.72) return { painter: P_PATINA_LIGHT, mat: 'metal' };
            if (patinaWave < -0.55) return { painter: P_PATINA_DARK, mat: 'metal' };
            return { painter: P_VERDIGRIS, mat: 'metal' };
        });
    }

    return g;
}

// =============================================================================
// KINETIC CHILD GRID: ROTATING GILDED-BRASS ROOSTER WEATHERVANE
// =============================================================================

function buildRoosterWeathervaneGrid() {
    const gw = 25;
    const gh = 22;
    const gd = 25;
    const cx = 12;
    const cz = 12;
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });

    // Central vertical bronze spindle (y = 0..11)
    for (let y = 0; y <= 11; y++) {
        setVox(g, cx, y, cz, y <= 1 ? P_BRASS_DARK : P_BRASS_MID, 'metal');
    }
    // Decorative brass sphere orb on spindle (y = 4..6)
    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = 4; dy <= 6; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
                if (Math.abs(dx) + Math.abs(dy - 5) + Math.abs(dz) <= 2) {
                    setVox(g, cx + dx, dy, cz + dz, P_BRASS_BRIGHT, 'metal');
                }
            }
        }
    }

    // Compass cross-arms (N/S/E/W bars at y = 2)
    for (let i = -6; i <= 6; i++) {
        setVox(g, cx + i, 2, cz, P_BRASS_DARK, 'metal');
        setVox(g, cx, 2, cz + i, P_BRASS_DARK, 'metal');
    }
    setVox(g, cx + 6, 3, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, cx - 6, 3, cz, P_BRASS_MID, 'metal');
    setVox(g, cx, 3, cz + 6, P_BRASS_MID, 'metal');
    setVox(g, cx, 3, cz - 6, P_BRASS_MID, 'metal');

    // Horizontal weathervane arrow shaft (y = 9, X = 2..22)
    for (let x = 2; x <= 22; x++) {
        setVox(g, x, 9, cz, P_BRASS_MID, 'metal');
    }
    setVox(g, 23, 9, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, 21, 10, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, 21, 8, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, 20, 11, cz, P_BRASS_MID, 'metal');
    setVox(g, 20, 7, cz, P_BRASS_MID, 'metal');
    for (let x = 1; x <= 4; x++) {
        setVox(g, x, 10, cz, P_BRASS_MID, 'metal');
        setVox(g, x, 8, cz, P_BRASS_MID, 'metal');
    }
    setVox(g, 1, 11, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, 1, 7, cz, P_BRASS_BRIGHT, 'metal');

    // Stylized gilded-brass rooster perched atop arrow shaft (y = 10..20)
    setVox(g, 11, 10, cz, P_BRASS_DARK, 'metal');
    setVox(g, 13, 10, cz, P_BRASS_DARK, 'metal');
    for (let x = 9; x <= 15; x++) {
        for (let y = 11; y <= 14; y++) {
            for (let dz = -1; dz <= 1; dz++) {
                if (Math.abs(dz) === 1 && (x === 9 || x === 15 || y === 14)) continue;
                setVox(g, x, y, cz + dz, y === 14 ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
            }
        }
    }
    for (let y = 15; y <= 17; y++) {
        setVox(g, 15, y, cz, P_BRASS_BRIGHT, 'metal');
        setVox(g, 16, y, cz, P_BRASS_MID, 'metal');
    }
    setVox(g, 16, 18, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, 17, 17, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, 18, 17, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, 15, 19, cz, P_TERRACOTTA, 'metal');
    setVox(g, 16, 19, cz, P_TERRACOTTA, 'metal');
    setVox(g, 16, 20, cz, P_BRASS_BRIGHT, 'metal');

    const tailPlumes = [
        [8, 14], [8, 15], [7, 16], [6, 17], [5, 17], [5, 16],
        [7, 15], [6, 15], [5, 14],
        [8, 16], [7, 17], [6, 18], [5, 18],
    ];
    for (const [tx, ty] of tailPlumes) {
        setVox(g, tx, ty, cz, ty >= 17 ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
    }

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
    const vaneGrid = buildRoosterWeathervaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(vaneGrid, WEATHERVANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.52,
        metalness: 0.28,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach centered rotating rooster weathervane atop the copper spire finial (zero double-offset)
    attachKineticChild(handle, WEATHERVANE_NODE, vaneGrid, [0, wy(SPIRE_TOP_Y), 0], [0, wy(SPIRE_TOP_Y), 0], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
