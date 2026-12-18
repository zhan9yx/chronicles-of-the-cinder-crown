/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_wrought_seaview_bench.js
 * Phase 5 (Wave P5B27) Pure-Hard-Voxel Furnishing Upgrade:
 * `c9_exh_wrought_seaview_bench` (铁艺观海椅 / Wrought-Iron Seaview Double Bench).
 * Pack: `pack_c9_hub_social_exhibits_and_life`.
 *
 * Pure deterministic hard-voxel seaside promenade double bench:
 * - Sculpted wrought-iron wave-scroll legs and arched armrests grounded flush at Y = 0
 * - Warm moisture-resistant teak slatted seat and openwork seagull-and-compass high iron backrest
 * - Plump navy-blue gold-tasseled brocade cushion on the left seat; open hardcover travelogue and telescoping brass maritime spyglass on the right seat
 * - Integrated fluted cast-iron scroll lamppost with a warm-glow seaside storm lantern (`emissive_glow`)
 * - Kinetic wind-swaying nautical brass wind-chime (`mode: 'wind', axis: [1, 0, 0]`) hanging from the lamppost scroll arm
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

export const entryId = 'c9_exh_wrought_seaview_bench';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_wrought_seaview_bench',
    name: '铁艺观海椅',
    nameEn: 'Wrought-Iron Seaview Double Bench',
    lore: '海滨长廊古典双人铁艺观海长椅，左右铸锻铁卷草海浪纹椅腿与圆弧扶手，温润防潮柚木条板座面配镂空海鸥铁艺高靠背，左铺海军蓝金穗织锦软垫，右置翻开精装游记与黄铜单筒望远镜，椅侧连铸铁卷草灯柱与暖光防风提灯及海风铜铃。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'bed_rest',
    interactionActionId: 'sit',
    tags: Object.freeze(['furnishings', 'hub_exhibit', 'seaview_bench', 'wrought_iron', 'promenade']),
});

const VS = 0.016;
const GRID_W = 124;
const GRID_H = 104;
const GRID_D = 54;

// Exact occupied footprint envelope: X = 6..117 (1.792m), Z = 6..47 (0.672m)
const ENV_X0 = 6;
const ENV_X1 = 117;
const ENV_Z0 = 6;
const ENV_Z1 = 47;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 62.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const CHIME_NODE = 'seaside_wind_chime';
const CHIME_X = 113;
const CHIME_Z = 27;
const CHIME_BASE_Y = 66;
const CHIME_PIVOT_Y = 82;

const PALETTE = Object.freeze({
    ironDeep: 0x1e2229,
    ironMid: 0x333945,
    ironHighlight: 0x525b6b,
    teakDark: 0x59341e,
    teakMid: 0x87512d,
    teakLight: 0xb57443,
    brassDark: 0x855e22,
    brassMid: 0xc9993a,
    brassBright: 0xf2d16b,
    navyDeep: 0x162b4d,
    navyMid: 0x224273,
    navyBright: 0x345e9e,
    bookCrimson: 0x8f222e,
    pageIvory: 0xf2e8cf,
    inkDark: 0x2a2421,
    leatherBrown: 0x6b3a24,
    lensAzure: 0x62b8db,
    gullWhite: 0xe6ecf2,
    lanternAmber: 0xffc64d,
    lanternCore: 0xfff3ba,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_IRON_DEEP = paint('metal', PALETTE.ironDeep);
const P_IRON_MID = paint('metal', PALETTE.ironMid);
const P_IRON_HI = paint('metal', PALETTE.ironHighlight);
const P_TEAK_DARK = paint('timber', PALETTE.teakDark);
const P_TEAK_MID = paint('timber', PALETTE.teakMid);
const P_TEAK_LIGHT = paint('timber', PALETTE.teakLight);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_NAVY_DEEP = paint('silk', PALETTE.navyDeep);
const P_NAVY_MID = paint('silk', PALETTE.navyMid);
const P_NAVY_BRIGHT = paint('silk', PALETTE.navyBright);
const P_BOOK_RED = paint('silk', PALETTE.bookCrimson);
const P_PAGE = paint('plaster', PALETTE.pageIvory);
const P_INK = paint('plaster', PALETTE.inkDark);
const P_LEATHER = paint('fur', PALETTE.leatherBrown);
const P_LENS = paint('glaze', PALETTE.lensAzure);
const P_GULL = paint('metal', PALETTE.gullWhite);
const P_LANTERN_AMBER = paint('metal', PALETTE.lanternAmber);
const P_LANTERN_CORE = paint('metal', PALETTE.lanternCore);

function makeSocket(id, label, approach, contact, exit, { actionId = null, part = null } = {}) {
    const base = {
        id,
        label,
        approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
    };
    if (actionId) base.actionId = actionId;
    if (part) base.part = part;
    return Object.freeze(base);
}

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
    id: entryId,
    shortName: 'wrought_seaview_bench',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['seat', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.896, y: 0, z: -0.336 }),
        max: Object.freeze({ x: 0.896, y: 1.632, z: 0.336 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'wrought_seaview_bench',
    functionalSlotType: 'bed_rest',
    interactionType: 'sit',
    surfaceTopY: wy(30),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(53), z: wz(28), hx: 0.62, hz: 0.22 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_seaview_sit_west',
            '铁艺观海椅左侧织锦软垫坐席',
            [wx(33), 0, wz(64)],
            [wx(33), wy(31), wz(29)],
            [wx(33), 0, wz(70)],
            { actionId: 'sit' }
        ),
        makeSocket(
            'sock_seaview_sit_east',
            '铁艺观海椅右侧观海坐席',
            [wx(71), 0, wz(64)],
            [wx(71), wy(31), wz(29)],
            [wx(71), 0, wz(70)],
            { actionId: 'sit' }
        ),
        makeSocket(
            'sock_seaview_wind_chime',
            '灯柱悬垂海风黄铜风铃',
            [wx(CHIME_X), 0, wz(56)],
            [wx(CHIME_X), wy(CHIME_BASE_Y + 8), wz(CHIME_Z)],
            [wx(CHIME_X), 0, wz(62)],
            { part: CHIME_NODE }
        ),
        makeSocket(
            'sock_seaview_storm_lantern',
            '铸铁灯柱海滨防风暖光提灯',
            [wx(102), 0, wz(56)],
            [wx(102), wy(88), wz(27)],
            [wx(102), 0, wz(62)]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: CHIME_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        speed: 2.2,
        amplitude: 0.22,
        pivot: Object.freeze([wx(CHIME_X), wy(CHIME_PIVOT_Y), wz(CHIME_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'seaview_seat_west',
            kind: 'seat',
            socket: 'sock_seaview_sit_west',
            at: Object.freeze([wx(33), wy(31), wz(29)]),
        }),
        Object.freeze({
            id: 'seaview_seat_east',
            kind: 'seat',
            socket: 'sock_seaview_sit_east',
            at: Object.freeze([wx(71), wy(31), wz(29)]),
        }),
        Object.freeze({
            id: 'control_seaside_wind_chime',
            kind: 'control',
            socket: 'sock_seaview_wind_chime',
            node: CHIME_NODE,
            at: Object.freeze([wx(CHIME_X), wy(CHIME_BASE_Y + 8), wz(CHIME_Z)]),
        }),
        Object.freeze({
            id: 'light_seaview_storm_lantern',
            kind: 'light',
            socket: 'sock_seaview_storm_lantern',
            at: Object.freeze([wx(102), wy(88), wz(27)]),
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
 * Sculpt one wrought-iron wave-scroll end frame (legs, wave volutes, and curved teak-capped armrest).
 * Anchored flush at y = 0..45 across Z = 8..45.
 */
function sculptWroughtSideFrame(g, x0, x1) {
    const xMid = Math.round((x0 + x1) * 0.5);

    // Front & rear flared iron claw feet grounded flush at y = 0..3
    paintBox(g, x0 - 1, 0, 41, x1 + 1, 2, 46, P_IRON_DEEP, 'metal');
    paintBox(g, x0 - 1, 0, 8, x1 + 1, 2, 13, P_IRON_DEEP, 'metal');
    // Ground-level scroll foot tips
    paintBox(g, x0, 0, 46, x1, 1, 47, P_IRON_MID, 'metal');
    paintBox(g, x0, 0, 6, x1, 1, 8, P_IRON_MID, 'metal');

    // Front curved leg rising from Z = 43 (y = 3) to Z = 41 (y = 28)
    for (let y = 3; y <= 28; y++) {
        const zLeg = Math.round(43 - 2 * Math.sin(((y - 3) / 25) * Math.PI * 0.7));
        paintBox(g, x0, y, zLeg - 1, x1, y, zLeg + 1, y % 5 === 0 ? P_IRON_HI : P_IRON_DEEP, 'metal');
    }
    // Rear curved leg rising from Z = 10 (y = 3) up into backrest stanchion (y = 58)
    for (let y = 3; y <= 58; y++) {
        const zLeg = y <= 28
            ? Math.round(10 + 2 * Math.sin(((y - 3) / 25) * Math.PI * 0.6))
            : Math.round(12 - ((y - 28) / 30) * 3.5);
        paintBox(g, x0, y, zLeg - 1, x1, y, zLeg + 1, y % 6 === 0 ? P_IRON_HI : P_IRON_DEEP, 'metal');
    }

    // Horizontal seat-support iron rail (Z = 11..43, y = 25..28)
    paintBox(g, x0, 25, 11, x1, 27, 43, P_IRON_MID, 'metal');

    // Sculpted S-scroll wave-curl iron filigree under seat (y = 10..24, Z = 14..40)
    for (let z = 14; z <= 40; z++) {
        const t = (z - 14) / 26;
        const wyScroll = Math.round(17 + 6.5 * Math.sin(t * Math.PI * 2));
        paintBox(g, xMid - 1, wyScroll - 1, z, xMid + 1, wyScroll + 1, z, P_IRON_MID, 'metal');
        // Vertical bridge to top rail at wave crests
        if (wyScroll >= 22) {
            paintBox(g, xMid, wyScroll, z, xMid, 25, z, P_IRON_DEEP, 'metal');
        }
    }
    // Brass wave-scroll rosette medallion in center of side leg frame (y = 17, Z = 27)
    paintBox(g, x0, 15, 25, x1, 19, 29, P_BRASS_MID, 'metal');
    paintBox(g, x0 - 1, 16, 26, x1 + 1, 18, 28, P_BRASS_BRIGHT, 'metal');
    // Lower iron tie-arch connecting wave scroll to both legs (y = 12..14)
    paintBox(g, xMid, 12, 12, xMid, 14, 42, P_IRON_DEEP, 'metal');

    // Sweeping arched wrought-iron armrest & curled front volute (y = 28..43, Z = 11..44)
    for (let z = 11; z <= 43; z++) {
        const t = (z - 11) / 32;
        const armY = Math.round(41 + 2.5 * Math.sin(t * Math.PI) - (t > 0.85 ? (t - 0.85) * 28 : 0));
        paintBox(g, x0, armY - 1, z, x1, armY, z, P_IRON_DEEP, 'metal');
        // Smooth dark-teak curved handrest cap atop armrest (Z = 15..39)
        if (z >= 15 && z <= 39) {
            paintBox(g, x0 - 1, armY + 1, z, x1 + 1, armY + 2, z, P_TEAK_MID, 'wood');
        }
    }
    // Vertical curved front armrest support stanchion (Z = 40..43, y = 27..39)
    paintBox(g, x0, 27, 40, x1, 39, 42, P_IRON_MID, 'metal');
    // Decorative iron scroll ring inside armrest opening (y = 33..37, Z = 26..30)
    for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
            const d = Math.hypot(dy, dz);
            if (d >= 2.0 && d <= 3.3) {
                setVox(g, xMid, 34 + dy, 28 + dz, P_IRON_HI, 'metal');
            }
        }
    }
    paintBox(g, xMid, 27, 27, xMid, 32, 29, P_IRON_DEEP, 'metal');
    paintBox(g, xMid, 37, 27, xMid, 42, 29, P_IRON_DEEP, 'metal');
}

// =============================================================================
// MAIN STATIC GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // -------------------------------------------------------------------------
    // 1. WROUGHT-IRON SIDE FRAMES, CENTER BRACKET & TIE-BAR (X = 10..94)
    // -------------------------------------------------------------------------
    sculptWroughtSideFrame(g, 11, 14);
    sculptWroughtSideFrame(g, 89, 92);

    // Subtle ground-level left decorative iron foot scroll to reach X = 6..10 for symmetric envelope
    paintBox(g, 6, 0, 24, 11, 3, 30, P_IRON_DEEP, 'metal');
    paintBox(g, 7, 3, 25, 11, 6, 29, P_IRON_MID, 'metal');
    paintBox(g, 8, 6, 26, 11, 14, 28, P_IRON_MID, 'metal');
    paintBox(g, 8, 12, 26, 12, 14, 28, P_BRASS_MID, 'metal');

    // Under-seat forged iron structural cross-brace & center seat support bracket (X = 13..90)
    paintBox(g, 13, 14, 26, 90, 16, 28, P_IRON_DEEP, 'metal');
    paintBox(g, 50, 15, 13, 53, 27, 41, P_IRON_MID, 'metal');
    // Hollow center arch under middle bracket for lighter silhouette
    clearBox(g, 50, 15, 17, 53, 22, 37);

    // -------------------------------------------------------------------------
    // 2. WARM MOISTURE-RESISTANT TEAK SLATTED SEAT (X = 10..93, Z = 13..43, y = 27..30)
    // -------------------------------------------------------------------------
    const seatSlatsZ = [
        [14, 17, 28],
        [19, 22, 28],
        [24, 27, 28],
        [29, 32, 28],
        [34, 37, 28],
        [39, 42, 27], // gently rolled ergonomic front bullnose slat
    ];
    for (let i = 0; i < seatSlatsZ.length; i++) {
        const [z0, z1, sy] = seatSlatsZ[i];
        const pSlat = i % 2 === 0 ? P_TEAK_MID : P_TEAK_LIGHT;
        paintBox(g, 10, sy, z0, 93, sy + 1, z1, pSlat, 'wood');
        // Brass carriage-bolt rivets anchoring each slat to the left, center, and right iron rails
        for (const bx of [12, 51, 90]) {
            setVox(g, bx, sy + 1, Math.round((z0 + z1) * 0.5), P_BRASS_BRIGHT, 'metal');
        }
    }

    // -------------------------------------------------------------------------
    // 3. OPENWORK SEAGULL & WAVE WROUGHT-IRON HIGH BACKREST (X = 11..92, y = 29..66)
    // -------------------------------------------------------------------------
    // Two lower teak lumbar backrest slats (y = 33..36 and y = 39..42)
    paintBox(g, 12, 33, 11, 91, 36, 13, P_TEAK_MID, 'wood');
    paintBox(g, 12, 39, 10, 91, 42, 12, P_TEAK_LIGHT, 'wood');
    // Backrest lower iron frame rail (y = 43..44)
    paintBox(g, 11, 43, 9, 92, 44, 11, P_IRON_DEEP, 'metal');

    // Graceful arched top wrought-iron crest rail (y = 58 at sides -> y = 66 at center X = 52)
    for (let x = 11; x <= 92; x++) {
        const nx = (x - 51.5) / 40.5;
        const archY = Math.round(58 + 7.5 * (1 - nx * nx));
        paintBox(g, x, archY - 1, 8, x, archY, 10, P_IRON_DEEP, 'metal');
        if (x % 6 === 0) setVox(g, x, archY + 1, 9, P_BRASS_MID, 'metal'); // subtle brass crest beads
    }

    // Center Gilded-Brass Harbor Compass & Soaring Seagull Medallion (X = 43..60, y = 44..62)
    for (let x = 43; x <= 60; x++) {
        for (let y = 45; y <= 62; y++) {
            const dx = x - 51.5;
            const dy = y - 53.5;
            const d = Math.hypot(dx, dy);
            if (d >= 7.2 && d <= 8.8) {
                paintBox(g, x, y, 8, x, y, 10, P_BRASS_MID, 'metal');
            }
        }
    }
    // Bridge medallion firmly to lower rail and upper crest rail
    paintBox(g, 50, 44, 8, 53, 46, 10, P_IRON_DEEP, 'metal');
    paintBox(g, 50, 61, 8, 53, 65, 10, P_BRASS_BRIGHT, 'metal');
    // Sculpted soaring white-metal seagull wings inside center medallion
    for (let dx = -6; dx <= 6; dx++) {
        const wingY = Math.round(53 + Math.abs(dx) * 0.55 - (dx * dx) * 0.08);
        paintBox(g, Math.round(51.5 + dx), wingY, 8, Math.round(51.5 + dx), wingY + 1, 10, P_GULL, 'metal');
    }
    // Golden harbor sun/compass rose rays below seagull inside medallion
    for (let dx = -5; dx <= 5; dx++) {
        setVox(g, Math.round(51.5 + dx), 50, 9, P_BRASS_BRIGHT, 'metal');
    }
    paintBox(g, 51, 46, 9, 52, 53, 9, P_BRASS_BRIGHT, 'metal');

    // Left & Right symmetrical wrought-iron wave-scrolls & gull-wing filigree (X = 14..42 & 61..89, y = 44..59)
    for (const [xStart, xEnd] of [[15, 42], [61, 88]]) {
        const xMid = Math.round((xStart + xEnd) * 0.5);
        for (let x = xStart; x <= xEnd; x++) {
            const t = (x - xStart) / (xEnd - xStart);
            const yWave = Math.round(51 + 6 * Math.sin(t * Math.PI * 2));
            paintBox(g, x, yWave - 1, 9, x, yWave, 10, P_IRON_MID, 'metal');
            // Vertical iron baluster struts connecting wave to rails at peaks/troughs
            if (x === xStart + 4 || x === xMid || x === xEnd - 4) {
                const nx = (x - 51.5) / 40.5;
                const topY = Math.round(58 + 7.5 * (1 - nx * nx));
                paintBox(g, x, 44, 9, x, topY - 1, 10, P_IRON_DEEP, 'metal');
            }
        }
        // Small stylized silver-iron soaring gull accent atop each wave
        for (let dx = -4; dx <= 4; dx++) {
            const gy = Math.round(54 + Math.abs(dx) * 0.5 - (dx * dx) * 0.08);
            setVox(g, xMid + dx, gy, 9, P_GULL, 'metal');
        }
    }

    // -------------------------------------------------------------------------
    // 4. NAVY-BLUE GOLD-TASSELED BROCADE CUSHION + OPEN TRAVELOGUE + BRASS SPYGLASS
    // -------------------------------------------------------------------------
    // Left Seat: Plump Navy-Blue Brocade Cushion with Gold Piping & Tassels (X = 18..47, Z = 17..39, y = 30..34)
    for (let x = 18; x <= 47; x++) {
        for (let z = 17; z <= 39; z++) {
            const isEdge = x === 18 || x === 47 || z === 17 || z === 39;
            const nx = (x - 32.5) / 14.5;
            const nz = (z - 28.0) / 11.0;
            const puff = Math.round(3.2 * Math.sqrt(Math.max(0, 1 - (nx * nx + nz * nz) * 0.55)));
            for (let dy = 0; dy <= Math.max(1, puff); dy++) {
                const isPiping = isEdge && dy === 1;
                const isDiamond = dy === Math.max(1, puff) && ((Math.abs(x - 32) + Math.abs(z - 28)) % 6 === 0);
                const p = isPiping || isDiamond
                    ? P_BRASS_BRIGHT
                    : (dy === Math.max(1, puff) ? P_NAVY_BRIGHT : (dy === 0 ? P_NAVY_DEEP : P_NAVY_MID));
                setVox(g, x, 30 + dy, z, p, isPiping || isDiamond ? 'metal' : 'wood');
            }
        }
    }
    // Four golden corner tassels draping neatly onto the teak slats
    for (const [tx, tz] of [[17, 16], [48, 16], [17, 40], [48, 40]]) {
        paintBox(g, tx, 29, tz, tx, 31, tz, P_BRASS_BRIGHT, 'metal');
    }

    // Right Seat: Open Hardcover Travelogue Book (X = 56..72, Z = 22..36, y = 30..34)
    paintBox(g, 56, 30, 22, 72, 30, 36, P_BOOK_RED, 'wood'); // crimson hardcover boards
    // Arched open ivory parchment pages (left & right page blocks)
    for (let x = 57; x <= 71; x++) {
        const distSpine = Math.abs(x - 64);
        const pageH = distSpine === 0 ? 1 : (distSpine <= 4 ? 3 : 2);
        for (let z = 23; z <= 35; z++) {
            for (let dy = 1; dy <= pageH; dy++) {
                const isInk = dy === pageH && distSpine >= 2 && distSpine <= 6 && z % 3 === 0;
                setVox(g, x, 30 + dy, z, isInk ? P_INK : P_PAGE, 'stone');
            }
        }
    }
    // Burgundy silk bookmark ribbon trailing forward over book edge
    paintBox(g, 64, 31, 35, 64, 31, 38, P_BOOK_RED, 'wood');
    setVox(g, 64, 30, 38, P_BRASS_BRIGHT, 'metal');

    // Right Seat: Telescoping Brass & Leather Maritime Spyglass (X = 76..88, Z = 20..36, y = 30..34)
    for (let i = 0; i <= 12; i++) {
        const sx = 77 + Math.round(i * 0.75);
        const sz = 22 + i;
        const rad = i <= 4 ? 1.8 : (i <= 9 ? 1.4 : 1.0);
        const isLeather = i >= 2 && i <= 7;
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = 0; dy <= 3; dy++) {
                if (Math.hypot(dx, dy - 1.5) <= rad) {
                    const p = i === 0 ? P_LENS : (isLeather ? P_LEATHER : (i % 4 === 0 ? P_BRASS_BRIGHT : P_BRASS_MID));
                    setVox(g, sx + dx, 30 + dy, sz, p, isLeather ? 'wood' : 'metal');
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 5. INTEGRATED CAST-IRON SCROLL LAMPPOST & WARM-GLOW SEASIDE STORM LANTERN
    //    Located seamlessly on right side of bench (X = 93..117, Z = 22..32, y = 0..102)
    // -------------------------------------------------------------------------
    // Heavy ground-level forged iron tie-bar linking lamppost base to bench right leg
    paintBox(g, 91, 0, 24, 102, 3, 30, P_IRON_DEEP, 'metal');

    // Fluted octagonal cast-iron lamppost plinth base (X = 97..107, Z = 22..32, y = 0..18)
    for (let y = 0; y <= 18; y++) {
        const r = y <= 3 ? 5.2 : (y <= 12 ? 3.8 : (y <= 15 ? 4.4 : 2.8));
        for (let dx = -5; dx <= 5; dx++) {
            for (let dz = -5; dz <= 5; dz++) {
                if (Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.71) <= r) {
                    const isCollar = y === 3 || y === 14 || y === 18;
                    setVox(g, 102 + dx, y, 27 + dz, isCollar ? P_BRASS_MID : P_IRON_DEEP, 'metal');
                }
            }
        }
    }

    // Tapered cast-iron lamppost shaft rising from y = 19..81 (centered at X = 102, Z = 27)
    for (let y = 19; y <= 81; y++) {
        const isRing = y === 38 || y === 58 || y === 78;
        const rad = isRing ? 2 : 1;
        paintBox(
            g,
            102 - rad,
            y,
            27 - rad,
            102 + rad,
            y,
            27 + rad,
            isRing ? P_BRASS_MID : (y % 4 === 0 ? P_IRON_HI : P_IRON_DEEP),
            'metal'
        );
    }

    // Forged-iron scroll side bracket connecting bench right arm to lamppost (y = 35..43, X = 92..100)
    paintBox(g, 92, 40, 26, 100, 42, 28, P_IRON_MID, 'metal');
    paintBox(g, 95, 36, 27, 98, 40, 27, P_BRASS_DARK, 'metal');

    // Main Warm-Glow Seaside Storm Lantern perched atop lamppost (X = 98..106, Z = 23..31, y = 81..101)
    // Lower brass gallery saucer (y = 81..83)
    paintBox(g, 99, 81, 24, 105, 82, 30, P_BRASS_DARK, 'metal');
    paintBox(g, 98, 83, 23, 106, 83, 31, P_BRASS_MID, 'metal');

    // Glowing 5x8x5 seaside storm lantern chamber (y = 84..91) framed by 4 wrought-iron corner ribs
    // Completely unobstructed in Front (+Z), Back (-Z), and Side (+90°) night views!
    for (let y = 84; y <= 91; y++) {
        for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
                const isCorner = Math.abs(dx) === 3 && Math.abs(dz) === 3;
                if (isCorner) {
                    setVox(g, 102 + dx, y, 27 + dz, P_IRON_DEEP, 'metal');
                } else if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && y >= 85 && y <= 90) {
                    setVox(g, 102 + dx, y, 27 + dz, P_LANTERN_CORE, 'emissive_glow');
                } else if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2 && y >= 84 && y <= 91) {
                    setVox(g, 102 + dx, y, 27 + dz, P_LANTERN_AMBER, 'emissive_glow');
                }
            }
        }
    }

    // Stepped domed copper-brass storm hood & spire finial (y = 92..101)
    for (let y = 92; y <= 98; y++) {
        const r = Math.max(1, 4 - Math.floor((y - 92) * 0.6));
        for (let dx = -r; dx <= r; dx++) {
            for (let dz = -r; dz <= r; dz++) {
                if (Math.abs(dx) + Math.abs(dz) <= r + 1) {
                    setVox(g, 102 + dx, y, 27 + dz, y === 92 ? P_IRON_DEEP : (y % 2 === 0 ? P_BRASS_MID : P_BRASS_DARK), 'metal');
                }
            }
        }
    }
    paintBox(g, 102, 99, 27, 102, 101, 27, P_BRASS_BRIGHT, 'metal');

    // Outward scroll hook arm on +X side of lamppost (X = 103..117, Z = 27, y = 78..85)
    // Suspends the kinetic brass seaside wind-chime at CHIME_X = 113, CHIME_PIVOT_Y = 82
    for (let x = 103; x <= 116; x++) {
        const lift = x >= 107 && x <= 112 ? 1 : 0;
        paintBox(g, x, 82 + lift, 26, x, 83 + lift, 28, P_IRON_MID, 'metal');
    }
    // Outer curled scroll tip at X = 117 (exact symmetric envelope X = 6..117)
    paintBox(g, 116, 83, 27, 117, 85, 27, P_BRASS_BRIGHT, 'metal');
    // Diagonal scroll brace below hook arm (X = 103..110, y = 75..82)
    for (let i = 0; i <= 7; i++) {
        setVox(g, 103 + i, 75 + i, 27, P_IRON_DEEP, 'metal');
        setVox(g, 103 + i, 76 + i, 27, P_IRON_MID, 'metal');
    }

    return g;
}

// =============================================================================
// KINETIC CHILD GRID: WIND-SWAYING NAUTICAL BRASS WIND-CHIME
// =============================================================================

function buildSeasideWindChimeGrid() {
    // Centered at (4, y, 4), height 16 (y = 0..15); top hook at y = 15 -> world y = CHIME_PIVOT_Y (82)
    const gw = 9;
    const gh = 16;
    const gd = 9;
    const cx = 4;
    const cz = 4;
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });

    // Suspension loop & brass crown disc (y = 11..15)
    setVox(g, cx, 15, cz, P_BRASS_DARK, 'metal');
    setVox(g, cx, 14, cz, P_BRASS_MID, 'metal');
    for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
            if (Math.hypot(dx, dz) <= 2.4) {
                setVox(g, cx + dx, 12, cz + dz, P_BRASS_BRIGHT, 'metal');
                setVox(g, cx + dx, 13, cz + dz, P_BRASS_MID, 'metal');
            }
        }
    }

    // 4 graduated hanging brass chime tubes around perimeter (y = 4..11)
    const tubes = [
        [2, 0, 5],
        [-2, 0, 4],
        [0, 2, 6],
        [0, -2, 3],
    ];
    for (const [dx, dz, bottomY] of tubes) {
        for (let y = bottomY; y <= 11; y++) {
            setVox(g, cx + dx, y, cz + dz, y % 3 === 0 ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
        }
    }

    // Central striker cord & nautical brass wind-catcher sail at bottom (y = 0..11)
    for (let y = 3; y <= 11; y++) {
        setVox(g, cx, y, cz, P_BRASS_DARK, 'metal');
    }
    paintBox(g, cx - 1, 0, cz, cx + 1, 3, cz, P_NAVY_BRIGHT, 'metal');
    setVox(g, cx, 1, cz, P_BRASS_BRIGHT, 'metal');

    return g;
}

// =============================================================================
// KINETIC CHILD ATTACHMENT HELPER (ZERO DOUBLE-OFFSET, VECTOR3 POSITION)
// =============================================================================

function attachKineticChild(handle, nodeName, grid, posArr, pivotArr, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}_${nodeName}`, grid, {
        roughness: 0.34,
        metalness: 0.76,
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
    const chimeGrid = buildSeasideWindChimeGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(chimeGrid, CHIME_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.44,
        metalness: 0.42,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach wind-driven seaside brass wind-chime (zero double-offset)
    attachKineticChild(
        handle,
        CHIME_NODE,
        chimeGrid,
        [wx(CHIME_X), wy(CHIME_BASE_Y), wz(CHIME_Z)],
        [wx(CHIME_X), wy(CHIME_PIVOT_Y), wz(CHIME_Z)],
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
