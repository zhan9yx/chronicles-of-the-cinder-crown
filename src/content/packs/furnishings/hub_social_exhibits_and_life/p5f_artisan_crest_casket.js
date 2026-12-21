/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_artisan_crest_casket.js
 * Phase 5 (Wave P5B23) Pure-Hard-Voxel Furnishing Upgrade:
 * `c9_exh_artisan_crest_casket` (匠师徽章匣 / Master Artisan Crest Casket).
 * Pack: `pack_c9_hub_social_exhibits_and_life`.
 *
 * Pure deterministic hard-voxel museum exhibition stand & crest casket:
 * - Carved dark-walnut relief pedestal with fluted corner pilasters, brass foot trim, and front engraved nameplate
 * - Gilded-trim rosewood presentation casket lined with deep-navy velvet in six brass-divided wells
 * - Six sculpted gold, silver, and copper guild crests (anvil, gear, mortar & pestle, wheat sheaf, tuning fork, compass)
 * - Kinetic articulated crystal-framed hinged casket lid (`mode: 'actuator', travel: 'rotate', axis: [1, 0, 0]`)
 * - Twin slender brass gallery warm-glow spotlights flanking the casket (`emissive_glow`)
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

export const entryId = 'c9_exh_artisan_crest_casket';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_artisan_crest_casket',
    name: '匠师徽章匣',
    nameEn: 'Master Artisan Crest Casket',
    lore: '典雅胡桃木浮雕展台高座托举精工镶金边红木匠师徽章珍宝匣，深蓝天鹅绒匣内分格陈列铁砧、齿轮、药杵、麦穗、音叉与罗盘六枚金银铜公会徽章，配带晶窗可翻折匣盖与两侧细长黄铜展厅暖光射灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'display_shelf',
    interactionActionId: 'inspect_artisan_hallmarks',
    tags: Object.freeze(['furnishings', 'hub_exhibit', 'artisan_casket', 'display_shelf', 'guild_crests']),
});

const VS = 0.015;
const GRID_W = 88;
const GRID_H = 96;
const GRID_D = 64;

// Exact occupied footprint envelope: X = 6..81 (1.14m), Z = 6..57 (0.78m)
const ENV_X0 = 6;
const ENV_X1 = 81;
const ENV_Z0 = 6;
const ENV_Z1 = 57;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 44.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 32.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LID_NODE = 'lid_crest_casket';
const LID_HINGE_Y = 61;
const LID_HINGE_Z = 16;

const PALETTE = Object.freeze({
    walnutDeep: 0x362115,
    walnutMid: 0x523421,
    walnutLight: 0x6e472d,
    ebonyTrim: 0x1f1c1d,
    rosewoodDark: 0x591e1a,
    rosewoodMid: 0x7d2d25,
    rosewoodBright: 0x9e3f32,
    velvetDeep: 0x17294a,
    velvetMid: 0x223d6e,
    velvetBright: 0x31548f,
    ribbonCrimson: 0x9c222e,
    brassDark: 0x825d22,
    brassMid: 0xc9993a,
    brassBright: 0xf2d16b,
    goldCrest: 0xf5c84c,
    silverCrest: 0xd5e0ed,
    steelAnvil: 0x6f7c8c,
    copperCrest: 0xc46d3b,
    emeraldTie: 0x2f7d58,
    crystalTint: 0xb8dcf0,
    spotAmber: 0xffc852,
    spotCore: 0xfff4bd,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_WALNUT_DEEP = paint('timber', PALETTE.walnutDeep);
const P_WALNUT_MID = paint('timber', PALETTE.walnutMid);
const P_WALNUT_LIGHT = paint('timber', PALETTE.walnutLight);
const P_EBONY = paint('timber', PALETTE.ebonyTrim);
const P_ROSEWOOD_DARK = paint('timber', PALETTE.rosewoodDark);
const P_ROSEWOOD_MID = paint('timber', PALETTE.rosewoodMid);
const P_ROSEWOOD_BRIGHT = paint('timber', PALETTE.rosewoodBright);
const P_VELVET_DEEP = paint('silk', PALETTE.velvetDeep);
const P_VELVET_MID = paint('silk', PALETTE.velvetMid);
const P_VELVET_BRIGHT = paint('silk', PALETTE.velvetBright);
const P_RIBBON = paint('silk', PALETTE.ribbonCrimson);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_GOLD = paint('metal', PALETTE.goldCrest);
const P_SILVER = paint('metal', PALETTE.silverCrest);
const P_STEEL = paint('metal', PALETTE.steelAnvil);
const P_COPPER = paint('metal', PALETTE.copperCrest);
const P_EMERALD = paint('silk', PALETTE.emeraldTie);
const P_CRYSTAL = paint('glaze', PALETTE.crystalTint);
const P_SPOT_AMBER = paint('metal', PALETTE.spotAmber);
const P_SPOT_CORE = paint('metal', PALETTE.spotCore);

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
    shortName: 'artisan_crest_casket',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'storage', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.57, y: 0, z: -0.39 }),
        max: Object.freeze({ x: 0.57, y: 1.44, z: 0.39 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'artisan_crest_casket',
    functionalSlotType: 'display_shelf',
    interactionType: 'inspect_artisan_hallmarks',
    surfaceTopY: wy(48),
    storageProfile: Object.freeze({
        slots: 6,
        capacityKg: 12,
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: 0, z: wz(33), hx: 0.34, hz: 0.22 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_crest_casket_front',
            '展台正面观礼位',
            [0, 0, 0.92],
            [0, wy(56), 0.52],
            [0, 0, 1.08]
        ),
        makeSocket(
            'sock_crest_casket_tray',
            '六格天鹅绒徽章陈列槽',
            [0, 0, 0.88],
            [0, wy(56), wz(33)],
            [0, 0, 1.04]
        ),
        makeSocket(
            'sock_crest_casket_lid',
            '红木晶窗翻盖匣盖',
            [0, 0, 0.92],
            [0, wy(LID_HINGE_Y), wz(LID_HINGE_Z)],
            [0, 0, 1.08],
            LID_NODE
        ),
        makeSocket(
            'sock_gallery_spotlight',
            '展台黄铜暖光射灯',
            [0.74, 0, 0.72],
            [wx(76), wy(81), 0],
            [0.92, 0, 0.88]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LID_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        speed: 0.55,
        amplitude: 0.42,
        pivot: Object.freeze([0, wy(LID_HINGE_Y), wz(LID_HINGE_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'artisan_crest_exhibit_station',
            kind: 'station',
            domain: 'exhibit_display',
            socket: 'sock_crest_casket_front',
            at: Object.freeze([0, wy(56), wz(33)]),
        }),
        Object.freeze({
            id: 'artisan_crest_display',
            kind: 'display',
            socket: 'sock_crest_casket_front',
            at: Object.freeze([0, wy(56), wz(33)]),
            clearanceM: Object.freeze([0.56, 0.22, 0.28]),
            accepts: Object.freeze(['signature_relic', 'artisan_curio', 'iron_medal', 'gold_ring', 'wax_seal', 'relic']),
        }),
        Object.freeze({
            id: 'artisan_crest_velvet_storage',
            kind: 'storage',
            socket: 'sock_crest_casket_tray',
            at: Object.freeze([0, wy(56), wz(33)]),
            slots: 6,
            accepts: Object.freeze(['artisan_crest', 'guild_medal', 'charter_scroll']),
        }),
        Object.freeze({
            id: 'control_crest_casket_lid',
            kind: 'control',
            socket: 'sock_crest_casket_lid',
            node: LID_NODE,
            at: Object.freeze([0, wy(LID_HINGE_Y), wz(LID_HINGE_Z)]),
        }),
        Object.freeze({
            id: 'light_gallery_spotlight',
            kind: 'light',
            socket: 'sock_gallery_spotlight',
            at: Object.freeze([wx(76), wy(81), 0]),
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
// SCULPTED SUB-COMPONENTS (SIX GUILD CRESTS & GALLERY SPOTLIGHTS)
// =============================================================================

/**
 * Draw a round beveled medal backing disc + crimson presentation ribbon tail inside a velvet well.
 */
function sculptCrestMedallionBase(g, cx, by, cz, rimPainter, facePainter) {
    // Crimson silk ribbon strip tucked beneath medallion (y = by)
    for (let dz = -4; dz <= 4; dz++) {
        setVox(g, cx - 1, by, cz + dz, P_RIBBON, 'wood');
        setVox(g, cx, by, cz + dz, P_RIBBON, 'wood');
        setVox(g, cx + 1, by, cz + dz, P_RIBBON, 'wood');
    }
    // Circular medallion plaque (radius 4.2, y = by..by + 1)
    for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
            const d2 = dx * dx + dz * dz;
            if (d2 <= 18) {
                const isRim = d2 >= 11;
                setVox(g, cx + dx, by, cz + dz, isRim ? rimPainter : facePainter, 'metal');
                if (isRim) {
                    setVox(g, cx + dx, by + 1, cz + dz, rimPainter, 'metal');
                }
            }
        }
    }
}

/**
 * Sculpt the 6 distinct gold, silver, and copper artisan guild crests in the 3x2 velvet compartments.
 * Velvet floor is at y = 55; crests sit solidly on y = 56..60.
 */
function sculptSixGuildCrests(g) {
    const by = 56;
    const cols = [29, 44, 58]; // Left, Center, Right compartment centers
    const rowBackZ = 26;
    const rowFrontZ = 39;

    // 1. Back-Left: Blacksmith Anvil (铁砧) - Silver/Steel anvil on gold-rimmed medallion
    {
        const cx = cols[0];
        const cz = rowBackZ;
        sculptCrestMedallionBase(g, cx, by, cz, P_GOLD, P_VELVET_DEEP);
        // Anvil foot base (y = by + 1)
        paintBox(g, cx - 2, by + 1, cz - 1, cx + 2, by + 1, cz + 1, P_STEEL, 'metal');
        // Anvil waist (y = by + 2)
        paintBox(g, cx - 1, by + 2, cz - 1, cx + 1, by + 2, cz + 1, P_STEEL, 'metal');
        // Anvil face & horn (y = by + 3)
        paintBox(g, cx - 3, by + 3, cz - 1, cx + 2, by + 3, cz + 1, P_SILVER, 'metal');
        setVox(g, cx + 3, by + 3, cz, P_SILVER, 'metal'); // tapered horn
        setVox(g, cx - 3, by + 4, cz, P_GOLD, 'metal'); // heel accent
    }

    // 2. Back-Center: Artificer Gear (齿轮) - Gilded brass 8-tooth cogwheel with silver hub
    {
        const cx = cols[1];
        const cz = rowBackZ;
        sculptCrestMedallionBase(g, cx, by, cz, P_BRASS_DARK, P_VELVET_DEEP);
        for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
                const d2 = dx * dx + dz * dz;
                if (d2 >= 4 && d2 <= 10) {
                    setVox(g, cx + dx, by + 1, cz + dz, P_GOLD, 'metal');
                    setVox(g, cx + dx, by + 2, cz + dz, P_BRASS_BRIGHT, 'metal');
                }
            }
        }
        // 8 protruding gear teeth
        const teeth = [
            [4, 0], [-4, 0], [0, 4], [0, -4],
            [3, 3], [-3, 3], [3, -3], [-3, -3],
        ];
        for (const [tx, tz] of teeth) {
            setVox(g, cx + tx, by + 1, cz + tz, P_GOLD, 'metal');
            setVox(g, cx + tx, by + 2, cz + tz, P_BRASS_BRIGHT, 'metal');
        }
        // Silver hub & spokes
        paintBox(g, cx - 1, by + 1, cz - 1, cx + 1, by + 3, cz + 1, P_SILVER, 'metal');
        setVox(g, cx, by + 3, cz, P_GOLD, 'metal');
    }

    // 3. Back-Right: Alchemist Mortar & Pestle (药杵) - Burnished copper bowl with silver pestle
    {
        const cx = cols[2];
        const cz = rowBackZ;
        sculptCrestMedallionBase(g, cx, by, cz, P_COPPER, P_VELVET_DEEP);
        // Copper mortar bowl (y = by + 1..by + 3)
        paintBox(g, cx - 2, by + 1, cz - 2, cx + 2, by + 1, cz + 2, P_COPPER, 'metal');
        for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
                const d2 = dx * dx + dz * dz;
                if (d2 >= 3 && d2 <= 9) {
                    setVox(g, cx + dx, by + 2, cz + dz, P_COPPER, 'metal');
                    if (d2 >= 5) setVox(g, cx + dx, by + 3, cz + dz, P_BRASS_MID, 'metal');
                }
            }
        }
        // Diagonal silver pestle rising from bowl center
        setVox(g, cx, by + 2, cz, P_SILVER, 'metal');
        setVox(g, cx + 1, by + 3, cz - 1, P_SILVER, 'metal');
        setVox(g, cx + 2, by + 4, cz - 2, P_SILVER, 'metal');
    }

    // 4. Front-Left: Harvest Wheat Sheaf (麦穗) - Braided golden grain ear with emerald tie
    {
        const cx = cols[0];
        const cz = rowFrontZ;
        sculptCrestMedallionBase(g, cx, by, cz, P_BRASS_MID, P_VELVET_DEEP);
        // Central stalk (z = cz - 3..cz + 3)
        for (let dz = -3; dz <= 3; dz++) {
            setVox(g, cx, by + 1, cz + dz, P_GOLD, 'metal');
            setVox(g, cx, by + 2, cz + dz, P_BRASS_BRIGHT, 'metal');
        }
        // Alternating golden wheat kernels along both sides
        for (let dz = -3; dz <= 1; dz += 2) {
            setVox(g, cx - 1, by + 2, cz + dz, P_GOLD, 'metal');
            setVox(g, cx + 1, by + 2, cz + dz, P_GOLD, 'metal');
            setVox(g, cx - 2, by + 1, cz + dz - 1, P_BRASS_MID, 'metal');
            setVox(g, cx + 2, by + 1, cz + dz - 1, P_BRASS_MID, 'metal');
        }
        // Emerald ribbon bow near base of sheaf
        paintBox(g, cx - 2, by + 2, cz + 2, cx + 2, by + 2, cz + 2, P_EMERALD, 'wood');
        setVox(g, cx, by + 3, cz + 2, P_GOLD, 'metal');
    }

    // 5. Front-Center: Luthier Tuning Fork (音叉) - Gleaming silver U-fork on gold medallion
    {
        const cx = cols[1];
        const cz = rowFrontZ;
        sculptCrestMedallionBase(g, cx, by, cz, P_GOLD, P_VELVET_DEEP);
        // Handle stem (+Z)
        for (let dz = 1; dz <= 3; dz++) {
            setVox(g, cx, by + 1, cz + dz, P_SILVER, 'metal');
            setVox(g, cx, by + 2, cz + dz, P_SILVER, 'metal');
        }
        // Curved U-shoulder (dz = 0)
        for (let dx = -2; dx <= 2; dx++) {
            setVox(g, cx + dx, by + 1, cz, P_SILVER, 'metal');
            setVox(g, cx + dx, by + 2, cz, P_SILVER, 'metal');
        }
        // Twin resonant silver prongs (-Z, dz = -3..-1)
        for (let dz = -3; dz <= -1; dz++) {
            setVox(g, cx - 2, by + 1, cz + dz, P_SILVER, 'metal');
            setVox(g, cx - 2, by + 2, cz + dz, P_SILVER, 'metal');
            setVox(g, cx + 2, by + 1, cz + dz, P_SILVER, 'metal');
            setVox(g, cx + 2, by + 2, cz + dz, P_SILVER, 'metal');
        }
        // Golden acoustic pearl between prongs
        setVox(g, cx, by + 1, cz - 2, P_GOLD, 'metal');
        setVox(g, cx, by + 2, cz - 2, P_GOLD, 'metal');
    }

    // 6. Front-Right: Navigator Compass (罗盘) - Brass compass rose with crimson-tipped needle
    {
        const cx = cols[2];
        const cz = rowFrontZ;
        sculptCrestMedallionBase(g, cx, by, cz, P_BRASS_BRIGHT, P_VELVET_MID);
        // 4 cardinal brass rose rays
        for (let i = -3; i <= 3; i++) {
            setVox(g, cx + i, by + 1, cz, P_GOLD, 'metal');
            setVox(g, cx, by + 1, cz + i, P_GOLD, 'metal');
        }
        // Raised diagonal compass needle (crimson north tip, silver south tip)
        setVox(g, cx, by + 2, cz, P_BRASS_BRIGHT, 'metal');
        setVox(g, cx, by + 3, cz, P_GOLD, 'metal');
        setVox(g, cx - 1, by + 1, cz - 1, P_RIBBON, 'metal');
        setVox(g, cx - 2, by + 1, cz - 2, P_RIBBON, 'metal');
        setVox(g, cx + 1, by + 1, cz + 1, P_SILVER, 'metal');
        setVox(g, cx + 2, by + 1, cz + 2, P_SILVER, 'metal');
        setVox(g, cx - 1, by + 2, cz - 1, P_RIBBON, 'metal');
        setVox(g, cx - 2, by + 2, cz - 2, P_RIBBON, 'metal');
        setVox(g, cx + 1, by + 2, cz + 1, P_SILVER, 'metal');
        setVox(g, cx + 2, by + 2, cz + 2, P_SILVER, 'metal');
    }
}

/**
 * Sculpt a slender brass gallery warm-glow spotlight on pedestal tabletop (y = 49..86).
 * `side` = -1 (left, X = 11) or +1 (right, X = 76).
 * Contains a 3x4x3 warm amber/gold emissive_glow core visible from Front, Back, and Side +90°.
 */
function sculptGallerySpotlight(g, side) {
    const baseX = side < 0 ? 11 : 76;
    const baseZ = 32;
    const inward = -side; // points toward casket center

    // Weighted circular brass base (y = 49..51)
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            if (dx * dx + dz * dz <= 10) {
                setVox(g, baseX + dx, 49, baseZ + dz, P_BRASS_DARK, 'metal');
                if (dx * dx + dz * dz <= 5) {
                    setVox(g, baseX + dx, 50, baseZ + dz, P_BRASS_MID, 'metal');
                }
            }
        }
    }
    paintBox(g, baseX - 1, 51, baseZ - 1, baseX + 1, 51, baseZ + 1, P_BRASS_BRIGHT, 'metal');

    // Slender brass vertical post with decorative collars (y = 52..80)
    for (let y = 52; y <= 80; y++) {
        const isCollar = y === 58 || y === 68 || y === 78;
        setVox(g, baseX, y, baseZ, isCollar ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
        setVox(g, baseX + inward, y, baseZ, P_BRASS_DARK, 'metal');
        if (isCollar) {
            setVox(g, baseX, y, baseZ - 1, P_BRASS_BRIGHT, 'metal');
            setVox(g, baseX, y, baseZ + 1, P_BRASS_BRIGHT, 'metal');
        }
    }

    // Graceful curved gooseneck arch reaching inward toward the casket (y = 81..86)
    const archPts = [
        [0, 81], [0, 82], [1, 83], [2, 84], [3, 85], [4, 85], [5, 84], [6, 83],
    ];
    for (const [step, y] of archPts) {
        const ax = baseX + inward * step;
        setVox(g, ax, y, baseZ, P_BRASS_MID, 'metal');
        setVox(g, ax, y + 1, baseZ, P_BRASS_BRIGHT, 'metal');
    }

    // Flared brass spotlight shade hood (centered at hoodX, y = 79..83)
    const hoodX = baseX + inward * 6;
    for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 3) {
                setVox(g, hoodX + dx, 83, baseZ + dz, P_BRASS_DARK, 'metal');
                if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
                    setVox(g, hoodX + dx, 82, baseZ + dz, P_BRASS_MID, 'metal');
                }
            }
        }
    }

    // Bright 3x4x3 warm amber/gold emissive_glow spotlight bulb (y = 78..81)
    // Completely unobstructed in Front (+Z), Back (-Z), and Side (+90°) views!
    setVox(g, hoodX, 82, baseZ, P_BRASS_DARK, 'metal');
    for (let y = 78; y <= 81; y++) {
        for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
                const isCore = y >= 79 && y <= 80 && dx === 0 && dz === 0;
                setVox(g, hoodX + dx, y, baseZ + dz, isCore ? P_SPOT_CORE : P_SPOT_AMBER, 'emissive_glow');
            }
        }
    }
}

// =============================================================================
// MAIN STATIC GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // -------------------------------------------------------------------------
    // 1. CARVED WALNUT RELIEF EXHIBITION PEDESTAL (y = 0..48)
    // -------------------------------------------------------------------------
    // Grounded stepped plinth base (X = 6..81, Z = 6..57, y = 0..5)
    paintBox(g, 6, 0, 6, 81, 2, 57, P_EBONY, 'wood');
    paintBox(g, 8, 3, 8, 79, 5, 55, P_WALNUT_DEEP, 'wood');

    // Gilded brass corner foot-shoes on plinth (y = 0..3)
    const corners = [
        [6, 6], [78, 6], [6, 54], [78, 54],
    ];
    for (const [cx, cz] of corners) {
        paintBox(g, cx, 0, cz, cx + 3, 3, cz + 3, P_BRASS_MID, 'metal');
    }
    // Horizontal brass base molding strip at y = 3
    paintBox(g, 8, 3, 8, 79, 3, 8, P_BRASS_DARK, 'metal');
    paintBox(g, 8, 3, 55, 79, 3, 55, P_BRASS_DARK, 'metal');
    paintBox(g, 8, 3, 8, 8, 3, 55, P_BRASS_DARK, 'metal');
    paintBox(g, 79, 3, 8, 79, 3, 55, P_BRASS_DARK, 'metal');

    // Pedestal main shaft (X = 12..75, Z = 11..52, y = 6..42)
    paintBox(g, 12, 6, 11, 75, 42, 52, P_WALNUT_MID, 'wood');

    // Fluted corner pilasters with brass collars (X = 11..16 / 71..76, Z = 10..15 / 48..53)
    const pilasterCoords = [
        [11, 10], [71, 10], [11, 48], [71, 48],
    ];
    for (const [px, pz] of pilasterCoords) {
        paintBox(g, px, 6, pz, px + 5, 42, pz + 5, P_WALNUT_DEEP, 'wood');
        // Vertical carved flutes on outer pilaster faces
        for (let y = 9; y <= 39; y++) {
            setVox(g, px + 2, y, pz, P_WALNUT_LIGHT, 'wood');
            setVox(g, px + 2, y, pz + 5, P_WALNUT_LIGHT, 'wood');
            setVox(g, px, y, pz + 2, P_WALNUT_LIGHT, 'wood');
            setVox(g, px + 5, y, pz + 2, P_WALNUT_LIGHT, 'wood');
        }
        // Brass capitals & plinth rings
        paintBox(g, px, 6, pz, px + 5, 7, pz + 5, P_BRASS_MID, 'metal');
        paintBox(g, px, 40, pz, px + 5, 41, pz + 5, P_BRASS_BRIGHT, 'metal');
    }

    // Front & Back carved relief recessed panels with diamond walnut medallions (y = 10..34)
    for (const faceZ of [52, 11]) {
        const outDir = faceZ === 52 ? 1 : -1;
        // Recessed walnut panel reveal
        paintBox(g, 20, 10, faceZ, 67, 34, faceZ, P_WALNUT_DEEP, 'wood');
        // Gilded brass rectangular relief frame around panel
        paintBox(g, 19, 10, faceZ, 68, 10, faceZ, P_BRASS_MID, 'metal');
        paintBox(g, 19, 34, faceZ, 68, 34, faceZ, P_BRASS_MID, 'metal');
        paintBox(g, 19, 10, faceZ, 19, 34, faceZ, P_BRASS_MID, 'metal');
        paintBox(g, 68, 10, faceZ, 68, 34, faceZ, P_BRASS_MID, 'metal');
        // Raised carved walnut diamond & brass rosette relief in center
        for (let dx = -10; dx <= 10; dx++) {
            for (let dy = -8; dy <= 8; dy++) {
                const md = Math.abs(dx) * 0.8 + Math.abs(dy);
                if (md <= 8.5) {
                    const p = md <= 2.5 ? P_BRASS_BRIGHT : (md >= 7.0 ? P_BRASS_MID : P_WALNUT_LIGHT);
                    const m = md <= 2.5 || md >= 7.0 ? 'metal' : 'wood';
                    setVox(g, 44 + dx, 22 + dy, faceZ + outDir, p, m);
                }
            }
        }
    }

    // Left & Right side carved relief panels (X = 12 and X = 75, Z = 18..45, y = 10..34)
    for (const faceX of [12, 75]) {
        const outDir = faceX === 75 ? 1 : -1;
        paintBox(g, faceX, 10, 18, faceX, 34, 45, P_WALNUT_DEEP, 'wood');
        paintBox(g, faceX, 10, 18, faceX, 10, 45, P_BRASS_DARK, 'metal');
        paintBox(g, faceX, 34, 18, faceX, 34, 45, P_BRASS_DARK, 'metal');
        for (let dz = -6; dz <= 6; dz++) {
            for (let dy = -6; dy <= 6; dy++) {
                if (Math.abs(dz) + Math.abs(dy) <= 6) {
                    const isCenter = Math.abs(dz) + Math.abs(dy) <= 2;
                    setVox(g, faceX + outDir, 22 + dy, 32 + dz, isCenter ? P_BRASS_MID : P_WALNUT_LIGHT, isCenter ? 'metal' : 'wood');
                }
            }
        }
    }

    // Front engraved brass museum nameplate plaque (y = 36..41, Z = 53)
    paintBox(g, 31, 36, 53, 56, 41, 53, P_BRASS_MID, 'metal');
    paintBox(g, 32, 37, 53, 55, 40, 53, P_BRASS_BRIGHT, 'metal');
    // Subtle engraved lettering grooves on nameplate
    for (let x = 34; x <= 53; x += 2) {
        setVox(g, x, 38, 53, P_BRASS_DARK, 'metal');
        if (x % 4 === 0) setVox(g, x, 39, 53, P_BRASS_DARK, 'metal');
    }

    // Flared molded walnut exhibition tabletop & cornice (y = 43..48, X = 6..81, Z = 6..57)
    paintBox(g, 10, 43, 9, 77, 44, 54, P_WALNUT_DEEP, 'wood');
    paintBox(g, 8, 45, 7, 79, 46, 56, P_WALNUT_MID, 'wood');
    paintBox(g, 6, 47, 6, 81, 48, 57, P_WALNUT_LIGHT, 'wood');

    // Gilded brass edge inlay around exhibition tabletop (y = 48)
    paintBox(g, 6, 48, 6, 81, 48, 6, P_BRASS_MID, 'metal');
    paintBox(g, 6, 48, 57, 81, 48, 57, P_BRASS_MID, 'metal');
    paintBox(g, 6, 48, 6, 6, 48, 57, P_BRASS_MID, 'metal');
    paintBox(g, 81, 48, 6, 81, 48, 57, P_BRASS_MID, 'metal');

    // Deep-navy velvet exhibition runner pad atop pedestal (X = 16..71, Z = 14..51, y = 48)
    paintBox(g, 16, 48, 14, 71, 48, 51, P_VELVET_DEEP, 'wood');

    // -------------------------------------------------------------------------
    // 2. GILDED-TRIM ROSEWOOD ARTISAN CREST CASKET (y = 49..62, X = 18..69, Z = 16..49)
    // -------------------------------------------------------------------------
    // Rosewood base molding & casket walls
    paintBox(g, 18, 49, 16, 69, 50, 49, P_ROSEWOOD_DARK, 'wood');
    paintBox(g, 19, 51, 17, 68, 61, 48, P_ROSEWOOD_MID, 'wood');
    paintBox(g, 18, 61, 16, 69, 61, 49, P_ROSEWOOD_BRIGHT, 'wood');

    // Hollow out casket interior cavity (X = 21..66, Z = 19..46, y = 55..61)
    clearBox(g, 21, 55, 19, 66, 61, 46);

    // Plush deep-navy velvet cushion lining inside casket (y = 53..55)
    paintBox(g, 21, 53, 19, 66, 55, 46, P_VELVET_MID, 'wood');
    // Subtle raised velvet pillow contours inside each of the 6 compartments
    for (const cx of [29, 44, 58]) {
        for (const cz of [26, 39]) {
            paintBox(g, cx - 5, 55, cz - 4, cx + 5, 55, cz + 4, P_VELVET_BRIGHT, 'wood');
        }
    }

    // Gilded brass compartment grid dividers separating the 6 crest wells (y = 56..58)
    // Two internal vertical X dividers (x = 36 and x = 51)
    paintBox(g, 36, 56, 19, 36, 58, 46, P_BRASS_MID, 'metal');
    paintBox(g, 51, 56, 19, 51, 58, 46, P_BRASS_MID, 'metal');
    // One internal horizontal Z divider (z = 32..33)
    paintBox(g, 21, 56, 32, 66, 58, 33, P_BRASS_MID, 'metal');
    // Brass inner bezel lip along casket rim (y = 61)
    paintBox(g, 20, 61, 18, 67, 61, 18, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 20, 61, 47, 67, 61, 47, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 20, 61, 18, 20, 61, 47, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 67, 61, 18, 67, 61, 47, P_BRASS_BRIGHT, 'metal');

    // Gilded brass L-corner brackets on all 4 outer casket corners (y = 49..61)
    const casketCorners = [
        [18, 16, 1, 1],
        [69, 16, -1, 1],
        [18, 49, 1, -1],
        [69, 49, -1, -1],
    ];
    for (const [bx, bz, dx, dz] of casketCorners) {
        for (let y = 49; y <= 61; y++) {
            setVox(g, bx, y, bz, P_BRASS_BRIGHT, 'metal');
            setVox(g, bx + dx, y, bz, P_BRASS_MID, 'metal');
            setVox(g, bx, y, bz + dz, P_BRASS_MID, 'metal');
            if (y <= 51 || y >= 59) {
                setVox(g, bx + dx * 2, y, bz, P_BRASS_MID, 'metal');
                setVox(g, bx, y, bz + dz * 2, P_BRASS_MID, 'metal');
            }
        }
    }

    // Ornate front brass clasp hasp & keyhole escutcheon (Z = 49, X = 40..47, y = 53..61)
    paintBox(g, 41, 54, 49, 46, 61, 49, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 42, 55, 50, 45, 60, 50, P_BRASS_MID, 'metal');
    setVox(g, 43, 57, 50, P_EBONY, 'metal'); // keyhole
    setVox(g, 44, 57, 50, P_EBONY, 'metal');
    setVox(g, 43, 56, 50, P_EBONY, 'metal');

    // Twin rear brass hinge barrels along rear rim (Z = 16, y = 60..61)
    paintBox(g, 26, 60, 16, 32, 61, 16, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 55, 60, 16, 61, 61, 16, P_BRASS_BRIGHT, 'metal');

    // -------------------------------------------------------------------------
    // 3. SIX SCULPTED GUILD CRESTS IN THE 3x2 VELVET WELLS
    // -------------------------------------------------------------------------
    sculptSixGuildCrests(g);

    // -------------------------------------------------------------------------
    // 4. TWIN SLENDER BRASS GALLERY WARM-GLOW SPOTLIGHTS (-X and +X)
    // -------------------------------------------------------------------------
    sculptGallerySpotlight(g, -1);
    sculptGallerySpotlight(g, 1);

    return g;
}

// =============================================================================
// KINETIC CHILD GRID: ARTICULATED CRYSTAL-WINDOWED HINGED CASKET LID
// =============================================================================

function buildCasketLidGrid() {
    // Propped open vertically at rear hinge (localMinY = 0 -> worldMinY = wy(61))
    // Width = 52 (X = 0..51, matches casket X = 18..69), Height = 34 (Y = 0..33), Depth = 8 (Z = 0..7)
    const gw = 52;
    const gh = 34;
    const gd = 8;
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });

    // Outer rosewood lid frame (full height 0..33, depth 2..5)
    paintBox(g, 0, 0, 2, gw - 1, gh - 1, 5, P_ROSEWOOD_MID, 'wood');
    // Molded stepped rosewood cornice lip on front/back faces
    paintBox(g, 1, 1, 1, gw - 2, gh - 2, 6, P_ROSEWOOD_DARK, 'wood');

    // Hollow out the central crystal-glass viewing window (X = 6..45, Y = 5..28)
    clearBox(g, 6, 5, 1, gw - 7, gh - 6, 6);

    // Gilded brass inner window bezel & ornate filigree corner spandrels
    paintBox(g, 5, 4, 2, gw - 6, 4, 5, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 5, gh - 5, 2, gw - 6, gh - 5, 5, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 5, 4, 2, 5, gh - 5, 5, P_BRASS_BRIGHT, 'metal');
    paintBox(g, gw - 6, 4, 2, gw - 6, gh - 5, 5, P_BRASS_BRIGHT, 'metal');

    // Slender brass mullion bars framing the 3 crystal window panes + crystalline glint corners
    paintBox(g, 18, 5, 3, 18, gh - 6, 4, P_BRASS_MID, 'metal');
    paintBox(g, 33, 5, 3, 33, gh - 6, 4, P_BRASS_MID, 'metal');
    // Subtle beveled crystal corner facets anchored to brass bezel (100% 6-connected)
    const crystalCorners = [
        [6, 5, 1, 1], [17, 5, -1, 1], [6, gh - 6, 1, -1], [17, gh - 6, -1, -1],
        [19, 5, 1, 1], [32, 5, -1, 1], [19, gh - 6, 1, -1], [32, gh - 6, -1, -1],
        [34, 5, 1, 1], [45, 5, -1, 1], [34, gh - 6, 1, -1], [45, gh - 6, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of crystalCorners) {
        setVox(g, cx, cy, 3, P_CRYSTAL, 'metal');
        setVox(g, cx + dx, cy, 3, P_CRYSTAL, 'metal');
        setVox(g, cx, cy + dy, 3, P_CRYSTAL, 'metal');
    }

    // Gilded brass corner reinforcements on lid exterior
    const lidCorners = [
        [0, 0, 1, 1], [gw - 1, 0, -1, 1],
        [0, gh - 1, 1, -1], [gw - 1, gh - 1, -1, -1],
    ];
    for (const [lx, ly, dx, dy] of lidCorners) {
        for (let z = 1; z <= 6; z++) {
            setVox(g, lx, ly, z, P_BRASS_BRIGHT, 'metal');
            setVox(g, lx + dx, ly, z, P_BRASS_MID, 'metal');
            setVox(g, lx, ly + dy, z, P_BRASS_MID, 'metal');
            setVox(g, lx + dx * 2, ly, z, P_BRASS_MID, 'metal');
            setVox(g, lx, ly + dy * 2, z, P_BRASS_MID, 'metal');
        }
    }

    // Top-center brass lid handle clasp & bottom hinge knuckles
    paintBox(g, 22, gh - 1, 3, 29, gh - 1, 5, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 8, 0, 2, 14, 1, 5, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 37, 0, 2, 43, 1, 5, P_BRASS_BRIGHT, 'metal');

    return g;
}

// =============================================================================
// KINETIC CHILD ATTACHMENT HELPER (ZERO DOUBLE-OFFSET, VECTOR3 POSITION)
// =============================================================================

function attachKineticChild(handle, nodeName, grid, posArr, pivotArr, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}_${nodeName}`, grid, {
        roughness: 0.38,
        metalness: 0.45,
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
    const lidGrid = buildCasketLidGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lidGrid, LID_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.44,
        metalness: 0.36,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach hinged crystal-windowed rosewood casket lid at rear brass hinge (zero double-offset)
    attachKineticChild(
        handle,
        LID_NODE,
        lidGrid,
        [0, wy(LID_HINGE_Y), wz(LID_HINGE_Z)],
        [0, wy(LID_HINGE_Y), wz(LID_HINGE_Z)],
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
