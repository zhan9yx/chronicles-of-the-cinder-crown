/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_miniature_estate_table.js
 * Phase 5 (Wave P5B26) Pure-Hard-Voxel Furnishing Upgrade:
 * `c9_exh_miniature_estate_table` (庄园沙盘桌 / Miniature Estate Blueprint Table).
 * Pack: `pack_c9_hub_social_exhibits_and_life`.
 *
 * Pure deterministic hard-voxel architectural estate sand-table:
 * - Carved mahogany grand diorama table with lion-paw cabriole legs, brass scroll drawers, and inlaid scale ruler markings
 * - Recessed tabletop diorama featuring a red-tiled white-walled lord's manor keep, twin turrets, stone arch bridge, solid blue-glaze stream, miniature orchard trees, stone estate walls, and red/blue survey flags
 * - Unrolled parchment blueprint scroll and brass architectural dividers resting along the mahogany rim
 * - Four-corner brass gooseneck diorama reading lamps (`emissive_glow`) illuminating the estate from every angle
 * - Kinetic oscillating brass magnifier swing-arm (`mode: 'oscillate', axis: [0, 1, 0]`)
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

export const entryId = 'c9_exh_miniature_estate_table';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_miniature_estate_table',
    name: '庄园沙盘桌',
    nameEn: 'Miniature Estate Blueprint Table',
    lore: '雕刻红木狮爪弧腿大沙盘桌，桌裙嵌黄铜卷轴抽屉与标尺刻度，桌面凹槽内精雕红瓦白墙领主堡、石拱小桥、蓝釉实体溪流、微缩果园翠树与红蓝旗标，桌边斜置羊皮蓝图卷轴与黄铜分规，四隅立黄铜鹅颈暖光阅读灯并配可摆动黄铜放大镜转臂。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'display_shelf',
    interactionActionId: 'inspect_estate_blueprint_model',
    tags: Object.freeze(['furnishings', 'hub_exhibit', 'blueprint', 'estate_model', 'display_shelf']),
});

const VS = 0.018;
const GRID_W = 122;
const GRID_H = 84;
const GRID_D = 84;

// Exact occupied footprint envelope: X = 6..115 (1.98m), Z = 6..77 (1.296m)
const ENV_X0 = 6;
const ENV_X1 = 115;
const ENV_Z0 = 6;
const ENV_Z1 = 77;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 61.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 42.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const MAGNIFIER_NODE = 'brass_magnifier_arm';
const MAG_X = 68;
const MAG_Y = 49;
const MAG_Z = 74;

const PALETTE = Object.freeze({
    mahoganyDeep: 0x3b1b14,
    mahoganyMid: 0x632d21,
    mahoganyLight: 0x87412e,
    ebonyFoot: 0x1d1a1c,
    brassDark: 0x855e22,
    brassMid: 0xc9993a,
    brassBright: 0xf2d16b,
    enamelGreen: 0x265242,
    meadowDark: 0x366634,
    meadowMid: 0x4d8742,
    meadowBright: 0x6ca852,
    soilPath: 0x9c8260,
    stoneDark: 0x616770,
    stoneMid: 0x8a919c,
    stoneLight: 0xb6bdc7,
    plasterIvory: 0xede6d5,
    roofRedDark: 0x8a2c24,
    roofRedBright: 0xb83e32,
    streamDeep: 0x246b99,
    streamMid: 0x3a94c4,
    streamFoam: 0xccebf7,
    treeDark: 0x29592b,
    treeMid: 0x3e7d3a,
    treeFruit: 0xd94836,
    flagRed: 0xc92a2a,
    flagBlue: 0x285bb5,
    parchment: 0xf0e3c2,
    inkBlue: 0x2c4f82,
    lensCrystal: 0xc4e8f7,
    lampAmber: 0xffc852,
    lampCore: 0xfff4bd,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_MAHOGANY_DEEP = paint('timber', PALETTE.mahoganyDeep);
const P_MAHOGANY_MID = paint('timber', PALETTE.mahoganyMid);
const P_MAHOGANY_LIGHT = paint('timber', PALETTE.mahoganyLight);
const P_EBONY = paint('timber', PALETTE.ebonyFoot);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_ENAMEL = paint('metal', PALETTE.enamelGreen);
const P_MEADOW_DARK = paint('scale', PALETTE.meadowDark);
const P_MEADOW_MID = paint('scale', PALETTE.meadowMid);
const P_MEADOW_BRIGHT = paint('scale', PALETTE.meadowBright);
const P_SOIL = paint('ashlar', PALETTE.soilPath);
const P_STONE_DARK = paint('ashlar', PALETTE.stoneDark);
const P_STONE_MID = paint('ashlar', PALETTE.stoneMid);
const P_STONE_LIGHT = paint('ashlar', PALETTE.stoneLight);
const P_PLASTER = paint('plaster', PALETTE.plasterIvory);
const P_ROOF_DARK = paint('tile', PALETTE.roofRedDark);
const P_ROOF_BRIGHT = paint('tile', PALETTE.roofRedBright);
const P_STREAM_DEEP = paint('glaze', PALETTE.streamDeep);
const P_STREAM_MID = paint('glaze', PALETTE.streamMid);
const P_STREAM_FOAM = paint('glaze', PALETTE.streamFoam);
const P_TREE_DARK = paint('scale', PALETTE.treeDark);
const P_TREE_MID = paint('scale', PALETTE.treeMid);
const P_TREE_FRUIT = paint('glaze', PALETTE.treeFruit);
const P_FLAG_RED = paint('silk', PALETTE.flagRed);
const P_FLAG_BLUE = paint('silk', PALETTE.flagBlue);
const P_PARCHMENT = paint('plaster', PALETTE.parchment);
const P_INK_BLUE = paint('plaster', PALETTE.inkBlue);
const P_LENS = paint('glaze', PALETTE.lensCrystal);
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
    shortName: 'miniature_estate_table',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'storage', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.99, y: 0, z: -0.648 }),
        max: Object.freeze({ x: 0.99, y: 1.404, z: 0.648 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'miniature_estate_table',
    functionalSlotType: 'display_shelf',
    interactionType: 'inspect_estate_blueprint_model',
    surfaceTopY: wy(48),
    storageProfile: Object.freeze({
        slots: 2,
        capacityKg: 30,
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: 0, z: 0, hx: 0.86, hz: 0.52 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_estate_front_inspect',
            '沙盘正面规划检视位',
            [0, 0, 1.08],
            [0, wy(50), 0.68],
            [0, 0, 1.28]
        ),
        makeSocket(
            'sock_estate_blueprint_drawer',
            '桌裙黄铜蓝图卷轴抽屉',
            [-0.42, 0, 1.02],
            [-0.42, wy(40), 0.66],
            [-0.42, 0, 1.22]
        ),
        makeSocket(
            'sock_estate_magnifier_arm',
            '黄铜测绘放大镜转臂',
            [wx(MAG_X), 0, 1.02],
            [wx(MAG_X), wy(MAG_Y + 6), wz(MAG_Z)],
            [wx(MAG_X), 0, 1.22],
            MAGNIFIER_NODE
        ),
        makeSocket(
            'sock_estate_corner_lamps',
            '四隅黄铜鹅颈阅读灯',
            [0.92, 0, 0.92],
            [wx(112), wy(74), wz(74)],
            [1.12, 0, 1.12]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: MAGNIFIER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.72,
        amplitude: 0.36,
        pivot: Object.freeze([wx(MAG_X), wy(MAG_Y), wz(MAG_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'estate_planning_station',
            kind: 'station',
            domain: 'estate_planning',
            socket: 'sock_estate_front_inspect',
            at: Object.freeze([0, wy(52), 0]),
        }),
        Object.freeze({
            id: 'miniature_estate_model_display',
            kind: 'display',
            socket: 'sock_estate_front_inspect',
            at: Object.freeze([0, wy(52), 0]),
            clearanceM: Object.freeze([1.60, 0.42, 0.90]),
            accepts: Object.freeze(['compass', 'astrolabe', 'document', 'scroll', 'artisan_curio', 'trophy']),
        }),
        Object.freeze({
            id: 'estate_blueprint_storage',
            kind: 'storage',
            socket: 'sock_estate_blueprint_drawer',
            at: Object.freeze([-0.42, wy(40), wz(74)]),
            slots: 2,
            accepts: Object.freeze(['estate_blueprint', 'survey_scroll', 'land_deed']),
        }),
        Object.freeze({
            id: 'control_brass_magnifier_arm',
            kind: 'control',
            socket: 'sock_estate_magnifier_arm',
            node: MAGNIFIER_NODE,
            at: Object.freeze([wx(MAG_X), wy(MAG_Y + 6), wz(MAG_Z)]),
        }),
        Object.freeze({
            id: 'light_estate_corner_lamps',
            kind: 'light',
            socket: 'sock_estate_corner_lamps',
            at: Object.freeze([wx(112), wy(74), wz(74)]),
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
 * Sculpt a carved mahogany lion-paw cabriole leg grounded flush at y = 0..38.
 * (sx, sz) = -1 or +1 indicating corner outward direction.
 */
function sculptLionPawLeg(g, cx, cz, sx, sz) {
    // Ebony plinth pad & gilded brass lion-paw foot (y = 0..4)
    paintBox(g, cx - 3, 0, cz - 3, cx + 3, 1, cz + 3, P_EBONY, 'wood');
    paintBox(g, cx - 2, 2, cz - 2, cx + 2, 4, cz + 2, P_BRASS_MID, 'metal');
    // Sculpted lion-paw toes jutting outward
    setVox(g, cx + sx * 3, 1, cz, P_BRASS_BRIGHT, 'metal');
    setVox(g, cx, 1, cz + sz * 3, P_BRASS_BRIGHT, 'metal');
    setVox(g, cx + sx * 3, 1, cz + sz * 3, P_BRASS_BRIGHT, 'metal');

    // Graceful S-curved cabriole shaft (y = 5..37)
    for (let y = 5; y <= 37; y++) {
        const t = (y - 5) / 32; // 0..1
        // Gentle cabriole bow outward at knee (t ~ 0.65)
        const bow = Math.round(Math.sin(t * Math.PI) * 1.6);
        const lx = cx + sx * bow;
        const lz = cz + sz * bow;
        const rad = y >= 24 && y <= 34 ? 3 : 2;
        paintBox(g, lx - rad, y, lz - rad, lx + rad, y, lz + rad, y % 4 === 0 ? P_MAHOGANY_LIGHT : P_MAHOGANY_MID, 'wood');
        // Brass knee acanthus collar at y = 29..30 and ankle ring at y = 6
        if (y === 6 || y === 29 || y === 30) {
            paintBox(g, lx - rad, y, lz - rad, lx + rad, y, lz + rad, P_BRASS_MID, 'metal');
        }
    }
}

/**
 * Sculpt a miniature orchard tree with oak trunk, layered green canopy, and tiny fruit accents.
 */
function sculptMiniTree(g, cx, by, cz, h = 9, hasFruit = true) {
    // Trunk anchored into meadow terrain
    for (let dy = 0; dy <= 3; dy++) {
        setVox(g, cx, by + dy, cz, P_MAHOGANY_DEEP, 'wood');
    }
    const crownBase = by + 3;
    const crownTop = by + h;
    const midY = (crownBase + crownTop) * 0.5;
    for (let y = crownBase; y <= crownTop; y++) {
        const ny = (y - midY) / ((crownTop - crownBase) * 0.55);
        const r = Math.max(1.0, 2.8 * Math.sqrt(Math.max(0, 1 - ny * ny)));
        for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
                const d = Math.hypot(dx, dz);
                if (d <= r) {
                    const isFruit = hasFruit && y === Math.round(midY) && d >= r - 0.8 && (dx + dz) % 2 === 0;
                    const p = isFruit ? P_TREE_FRUIT : (y > midY ? P_MEADOW_BRIGHT : (d > r - 0.9 ? P_TREE_MID : P_TREE_DARK));
                    setVox(g, cx + dx, y, cz + dz, p, 'wood');
                }
            }
        }
    }
}

/**
 * Sculpt a miniature red or blue wooden survey flag marker on the diorama terrain.
 */
function sculptSurveyFlag(g, fx, by, fz, flagPainter) {
    for (let dy = 0; dy <= 8; dy++) {
        setVox(g, fx, by + dy, fz, P_BRASS_MID, 'metal');
    }
    setVox(g, fx, by + 9, fz, P_BRASS_BRIGHT, 'metal');
    // Triangular waving pennant
    for (let dx = 1; dx <= 4; dx++) {
        const hSpan = dx <= 2 ? 2 : 1;
        for (let dy = 0; dy <= hSpan; dy++) {
            setVox(g, fx + dx, by + 8 - dy, fz, flagPainter, 'wood');
        }
    }
}

/**
 * Sculpt a corner brass gooseneck diorama reading lamp arching inward from table corner (cx, cz).
 * Each corner has a 3x3x3 warm amber/gold emissive_glow bulb visible from Front, Back, and Side +90°.
 */
function sculptCornerGooseneckLamp(g, cx, cz, inX, inZ) {
    // Turned brass corner mount plinth (y = 49..51)
    paintBox(g, cx - 2, 49, cz - 2, cx + 2, 50, cz + 2, P_BRASS_DARK, 'metal');
    paintBox(g, cx - 1, 51, cz - 1, cx + 1, 51, cz + 1, P_BRASS_BRIGHT, 'metal');

    // Vertical slender brass post (y = 52..68)
    for (let y = 52; y <= 68; y++) {
        const isRing = y === 58 || y === 66;
        setVox(g, cx, y, cz, isRing ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
        setVox(g, cx + inX, y, cz, P_BRASS_DARK, 'metal');
        if (isRing) {
            setVox(g, cx, y, cz + inZ, P_BRASS_BRIGHT, 'metal');
        }
    }

    // Graceful diagonal inward gooseneck curve (y = 69..77)
    const archSteps = [
        [0, 69], [1, 71], [2, 73], [3, 75], [4, 76], [5, 77], [6, 77], [7, 76], [8, 75],
    ];
    for (let i = 0; i < archSteps.length; i++) {
        const [step, y] = archSteps[i];
        const ax = cx + inX * step;
        const az = cz + inZ * step;
        setVox(g, ax, y, az, P_BRASS_MID, 'metal');
        setVox(g, ax, y + 1, az, P_BRASS_BRIGHT, 'metal');
        if (i > 0) {
            const [pStep, py] = archSteps[i - 1];
            // 6-connected bridge voxel between diagonal arch steps
            setVox(g, cx + inX * pStep, y, cz + inZ * pStep, P_BRASS_MID, 'metal');
            setVox(g, ax, py, cz + inZ * pStep, P_BRASS_MID, 'metal');
        }
    }

    // Flared green-enamel & brass lamp shade hood (centered at hoodX, hoodZ, y = 73..76)
    const hoodX = cx + inX * 8;
    const hoodZ = cz + inZ * 8;
    for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
            const md = Math.abs(dx) + Math.abs(dz);
            if (md <= 3) {
                setVox(g, hoodX + dx, 75, hoodZ + dz, P_ENAMEL, 'metal');
                if (md <= 1) setVox(g, hoodX + dx, 76, hoodZ + dz, P_BRASS_BRIGHT, 'metal');
                if (md >= 2) setVox(g, hoodX + dx, 74, hoodZ + dz, P_BRASS_MID, 'metal');
            }
        }
    }

    // Bright 3x3x3 warm amber/gold emissive_glow bulb beneath shade (y = 71..73)
    for (let y = 71; y <= 73; y++) {
        for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
                const isCore = y === 72 && dx === 0 && dz === 0;
                setVox(g, hoodX + dx, y, hoodZ + dz, isCore ? P_LAMP_CORE : P_LAMP_AMBER, 'emissive_glow');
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
    // 1. CARVED MAHOGANY GRAND TABLE FRAME, LION-PAW LEGS & SCROLL DRAWERS
    // -------------------------------------------------------------------------
    // Four lion-paw cabriole legs grounded flush at y = 0
    sculptLionPawLeg(g, 13, 13, -1, -1);
    sculptLionPawLeg(g, 108, 13, 1, -1);
    sculptLionPawLeg(g, 13, 70, -1, 1);
    sculptLionPawLeg(g, 108, 70, 1, 1);

    // Lower mahogany H-stretcher frame connecting legs (y = 11..14)
    paintBox(g, 13, 11, 13, 16, 14, 70, P_MAHOGANY_DEEP, 'wood');
    paintBox(g, 105, 11, 13, 108, 14, 70, P_MAHOGANY_DEEP, 'wood');
    paintBox(g, 14, 11, 40, 107, 14, 43, P_MAHOGANY_MID, 'wood');
    // Central carved brass compass hub on H-stretcher (X = 56..65, Z = 37..46, y = 11..15)
    for (let dx = -5; dx <= 5; dx++) {
        for (let dz = -5; dz <= 5; dz++) {
            const d = Math.hypot(dx, dz);
            if (d <= 5.2) {
                setVox(g, 61 + dx, 12, 42 + dz, P_MAHOGANY_DEEP, 'wood');
                setVox(g, 61 + dx, 13, 42 + dz, d <= 3.5 ? P_BRASS_MID : P_MAHOGANY_MID, d <= 3.5 ? 'metal' : 'wood');
                if (d <= 2.2) setVox(g, 61 + dx, 14, 42 + dz, P_BRASS_BRIGHT, 'metal');
            }
        }
    }

    // Carved mahogany apron skirt & under-table structural chassis (X = 9..112, Z = 9..74, y = 35..44)
    paintBox(g, 9, 35, 9, 112, 44, 74, P_MAHOGANY_DEEP, 'wood');
    // Hollow underside beneath diorama floor (y = 35..41 inside) to save vertices while keeping solid walls
    clearBox(g, 15, 35, 15, 106, 41, 68);
    // Molded brass apron lower bead trim (y = 35)
    paintBox(g, 9, 35, 9, 112, 35, 9, P_BRASS_DARK, 'metal');
    paintBox(g, 9, 35, 74, 112, 35, 74, P_BRASS_DARK, 'metal');
    paintBox(g, 9, 35, 9, 9, 35, 74, P_BRASS_DARK, 'metal');
    paintBox(g, 112, 35, 9, 112, 35, 74, P_BRASS_DARK, 'metal');

    // Front & Back brass-trimmed blueprint scroll drawers (Z = 74 & Z = 9, y = 37..43)
    for (const faceZ of [74, 9]) {
        const outDir = faceZ === 74 ? 1 : -1;
        for (const [dx0, dx1] of [[20, 56], [65, 101]]) {
            paintBox(g, dx0, 37, faceZ, dx1, 43, faceZ, P_MAHOGANY_MID, 'wood');
            paintBox(g, dx0, 37, faceZ, dx1, 37, faceZ, P_BRASS_MID, 'metal');
            paintBox(g, dx0, 43, faceZ, dx1, 43, faceZ, P_BRASS_MID, 'metal');
            paintBox(g, dx0, 37, faceZ, dx0, 43, faceZ, P_BRASS_MID, 'metal');
            paintBox(g, dx1, 37, faceZ, dx1, 43, faceZ, P_BRASS_MID, 'metal');
            // Ornate brass drawer bail handle
            const mx = Math.round((dx0 + dx1) * 0.5);
            paintBox(g, mx - 4, 40, faceZ + outDir, mx + 4, 41, faceZ + outDir, P_BRASS_BRIGHT, 'metal');
            setVox(g, mx - 3, 39, faceZ + outDir, P_BRASS_MID, 'metal');
            setVox(g, mx + 3, 39, faceZ + outDir, P_BRASS_MID, 'metal');
        }
    }

    // Wide beveled mahogany tabletop rim & recessed sand-table basin (X = 6..115, Z = 6..77, y = 44..48)
    paintBox(g, 6, 44, 6, 115, 48, 77, P_MAHOGANY_MID, 'wood');
    paintBox(g, 6, 48, 6, 115, 48, 77, P_MAHOGANY_LIGHT, 'wood');
    // Hollow recessed diorama basin (X = 12..109, Z = 12..71, y = 46..48)
    clearBox(g, 12, 46, 12, 109, 48, 71);

    // Brass mitered corner plates & inlaid brass architectural scale ruler ticks along outer rim (y = 48)
    for (const [bx, bz] of [[6, 6], [111, 6], [6, 73], [111, 73]]) {
        paintBox(g, bx, 47, bz, bx + 4, 48, bz + 4, P_BRASS_MID, 'metal');
    }
    for (let x = 14; x <= 107; x += 4) {
        const tickLen = x % 12 === 0 ? 2 : 1;
        for (let t = 0; t < tickLen; t++) {
            setVox(g, x, 48, 72 + t, P_BRASS_BRIGHT, 'metal');
            setVox(g, x, 48, 11 - t, P_BRASS_BRIGHT, 'metal');
        }
    }
    for (let z = 14; z <= 69; z += 4) {
        setVox(g, 11, 48, z, P_BRASS_BRIGHT, 'metal');
        setVox(g, 110, 48, z, P_BRASS_BRIGHT, 'metal');
    }

    // -------------------------------------------------------------------------
    // 2. MINIATURE LORD'S ESTATE DIORAMA INSIDE TABLETOP BASIN (y = 44..70)
    // -------------------------------------------------------------------------
    // Sculpt terraced rolling green meadow terrain & winding eastern stream bed
    const streamCenterX = (z) => 79 + Math.round(7 * Math.sin((z - 12) * 0.095));

    for (let x = 12; x <= 109; x++) {
        for (let z = 12; z <= 71; z++) {
            const scx = streamCenterX(z);
            const distStream = Math.abs(x - scx);
            if (distStream <= 4) {
                // Solid blue-glaze meandering stream (y = 44..45)
                setVox(g, x, 44, z, P_STREAM_DEEP, 'stone');
                const isFoam = distStream >= 3 || ((x + z) % 7 === 0 && distStream <= 1);
                setVox(g, x, 45, z, isFoam ? P_STREAM_FOAM : (distStream <= 1 ? P_STREAM_DEEP : P_STREAM_MID), 'metal');
                continue;
            }
            // Rolling elevation: gently higher plateau under the western manor keep
            let elev = 46;
            if (x <= 66 && z >= 16 && z <= 54) elev = 47;
            if (x >= 20 && x <= 60 && z >= 18 && z <= 46) elev = 48;
            if (x >= 94 && z <= 32) elev = 47; // orchard knoll

            for (let y = 44; y <= elev; y++) {
                const isBank = distStream === 5 && y === elev;
                const isPath = Math.abs(z - 40) <= 2 && x >= 56 && x <= 96 && y === elev;
                let p = y < elev ? P_SOIL : ((x + z) % 3 === 0 ? P_MEADOW_BRIGHT : ((x * 3 + z) % 4 === 0 ? P_MEADOW_DARK : P_MEADOW_MID));
                if (isBank) p = P_STONE_MID;
                else if (isPath) p = P_STONE_LIGHT;
                setVox(g, x, y, z, p, isBank || isPath ? 'stone' : 'wood');
            }
        }
    }

    // Miniature Stone Arch Bridge spanning the blue-glaze stream (X = 72..88, Z = 37..43, y = 45..52)
    const bridgeCx = streamCenterX(40); // ~82
    for (let x = bridgeCx - 8; x <= bridgeCx + 8; x++) {
        const dx = x - bridgeCx;
        const archLift = Math.round(3.2 * Math.max(0, 1 - (dx * dx) / 64));
        const deckY = 47 + archLift;
        for (let z = 37; z <= 43; z++) {
            const isParapet = z === 37 || z === 43;
            // Solid stone abutments at both ends, arched opening over center stream
            const minFillY = Math.abs(dx) >= 5 ? 45 : deckY - 1;
            for (let y = minFillY; y <= deckY; y++) {
                setVox(g, x, y, z, y === deckY ? P_STONE_LIGHT : P_STONE_MID, 'stone');
            }
            if (isParapet) {
                setVox(g, x, deckY + 1, z, P_STONE_MID, 'stone');
                if (Math.abs(dx) % 4 === 0) setVox(g, x, deckY + 2, z, P_STONE_LIGHT, 'stone');
            }
        }
    }

    // Miniature Limestone Courtyard Perimeter Wall enclosing the Lord's Manor (X = 18..64, Z = 16..55)
    for (let x = 18; x <= 64; x++) {
        for (const wzWall of [16, 55]) {
            if (wzWall === 55 && x >= 38 && x <= 44) continue; // front courtyard gate opening
            paintBox(g, x, 47, wzWall, x, 50, wzWall, x % 3 === 0 ? P_STONE_LIGHT : P_STONE_MID, 'stone');
            if (x % 2 === 0) setVox(g, x, 51, wzWall, P_STONE_LIGHT, 'stone'); // crenellations
        }
    }
    for (let z = 16; z <= 55; z++) {
        for (const wxWall of [18, 64]) {
            if (wxWall === 64 && z >= 38 && z <= 42) continue; // eastern bridge gate opening
            paintBox(g, wxWall, 47, z, wxWall, 50, z, z % 3 === 0 ? P_STONE_LIGHT : P_STONE_MID, 'stone');
            if (z % 2 === 0) setVox(g, wxWall, 51, z, P_STONE_LIGHT, 'stone');
        }
    }
    // Corner gatehouse piers
    for (const [px, pz] of [[18, 16], [64, 16], [18, 55], [64, 55], [64, 37], [64, 43]]) {
        paintBox(g, px - 1, 47, pz - 1, px + 1, 52, pz + 1, P_STONE_DARK, 'stone');
        setVox(g, px, 53, pz, P_ROOF_BRIGHT, 'stone');
    }

    // -------------------------------------------------------------------------
    // RED-TILED WHITE-WALLED LORD'S MANOR CASTLE (X = 25..57, Z = 21..45, y = 48..70)
    // -------------------------------------------------------------------------
    // Main limestone-plaster manor hall (X = 27..55, Z = 25..41, y = 48..57)
    paintBox(g, 27, 48, 25, 55, 50, 41, P_STONE_MID, 'stone'); // stone foundation
    paintBox(g, 27, 51, 25, 55, 57, 41, P_PLASTER, 'stone'); // white plaster walls
    // Dark timber framing & recessed miniature mullioned windows
    for (let x = 30; x <= 52; x += 4) {
        paintBox(g, x, 51, 25, x, 57, 25, P_MAHOGANY_DEEP, 'wood');
        paintBox(g, x, 51, 41, x, 57, 41, P_MAHOGANY_DEEP, 'wood');
        if (x <= 50) {
            paintBox(g, x + 1, 53, 41, x + 2, 55, 41, P_BRASS_BRIGHT, 'metal'); // sunlit window glass
            paintBox(g, x + 1, 53, 25, x + 2, 55, 25, P_BRASS_BRIGHT, 'metal');
        }
    }
    // Grand arched front entrance portico (X = 39..43, Z = 42..44, y = 48..55)
    paintBox(g, 38, 48, 42, 44, 55, 44, P_STONE_LIGHT, 'stone');
    paintBox(g, 40, 49, 43, 42, 53, 44, P_MAHOGANY_DEEP, 'wood');

    // Steep red-tiled hipped roof over main manor hall (y = 58..64)
    for (let dy = 0; dy <= 6; dy++) {
        const y = 58 + dy;
        const inset = dy;
        paintBox(
            g,
            26 + inset,
            y,
            24 + inset,
            56 - inset,
            y,
            42 - inset,
            dy % 2 === 0 ? P_ROOF_BRIGHT : P_ROOF_DARK,
            'stone'
        );
    }
    // Gilded ridge crest along manor roof peak (y = 65)
    paintBox(g, 32, 65, 33, 50, 65, 33, P_BRASS_BRIGHT, 'metal');

    // Twin Corner Octagonal Manor Turrets with Conical Red Spires (y = 48..70)
    const turrets = [
        [27, 25],
        [55, 25],
    ];
    for (const [tx, tz] of turrets) {
        for (let y = 48; y <= 62; y++) {
            for (let dx = -3; dx <= 3; dx++) {
                for (let dz = -3; dz <= 3; dz++) {
                    if (Math.abs(dx) + Math.abs(dz) <= 4) {
                        const isBand = y === 50 || y === 62;
                        setVox(g, tx + dx, y, tz + dz, isBand ? P_STONE_DARK : (y <= 51 ? P_STONE_MID : P_PLASTER), 'stone');
                    }
                }
            }
        }
        // Conical red-tiled turret spire (y = 63..69) + gilded finial (y = 70)
        for (let dy = 0; dy <= 6; dy++) {
            const r = Math.max(0, 3.6 - dy * 0.55);
            for (let dx = -4; dx <= 4; dx++) {
                for (let dz = -4; dz <= 4; dz++) {
                    if (Math.hypot(dx, dz) <= r) {
                        setVox(g, tx + dx, 63 + dy, tz + dz, dy % 2 === 0 ? P_ROOF_BRIGHT : P_ROOF_DARK, 'stone');
                    }
                }
            }
        }
        setVox(g, tx, 70, tz, P_BRASS_BRIGHT, 'metal');
    }

    // Miniature Orchard & Garden Trees across the estate grounds
    sculptMiniTree(g, 96, 47, 22, 10, true);
    sculptMiniTree(g, 103, 47, 30, 9, true);
    sculptMiniTree(g, 95, 47, 34, 8, true);
    sculptMiniTree(g, 98, 46, 54, 10, false);
    sculptMiniTree(g, 104, 46, 62, 8, true);
    sculptMiniTree(g, 23, 47, 63, 9, false);
    sculptMiniTree(g, 52, 47, 64, 8, true);

    // Red & Blue Wooden Estate Survey Flags
    sculptSurveyFlag(g, 33, 48, 49, P_FLAG_RED);
    sculptSurveyFlag(g, 53, 48, 49, P_FLAG_RED);
    sculptSurveyFlag(g, 92, 47, 45, P_FLAG_BLUE);
    sculptSurveyFlag(g, 70, 46, 62, P_FLAG_BLUE);

    // -------------------------------------------------------------------------
    // 3. TABLE-EDGE PARCHMENT BLUEPRINT SCROLL & BRASS ARCHITECTURAL DIVIDERS
    // -------------------------------------------------------------------------
    // Unrolled parchment estate blueprint scroll resting on front-left mahogany rim (X = 16..42, Z = 72..76, y = 49..51)
    paintBox(g, 18, 49, 72, 40, 49, 76, P_PARCHMENT, 'stone');
    // Blue blueprint ink lines on parchment
    for (let x = 21; x <= 37; x += 4) {
        setVox(g, x, 49, 73, P_INK_BLUE, 'stone');
        setVox(g, x + 1, 49, 75, P_INK_BLUE, 'stone');
    }
    paintBox(g, 24, 49, 74, 34, 49, 74, P_INK_BLUE, 'stone');
    // Rolled scroll cylinder ends (X = 16..18 and X = 40..42, y = 49..51)
    for (const sx of [17, 41]) {
        paintBox(g, sx - 1, 49, 72, sx + 1, 51, 76, P_PARCHMENT, 'stone');
        setVox(g, sx, 50, 71, P_MAHOGANY_DEEP, 'wood');
        setVox(g, sx, 50, 77, P_MAHOGANY_DEEP, 'wood');
    }

    // Brass architectural dividers (黄铜分规) resting on front-right rim (X = 86..101, Z = 72..76, y = 49..50)
    paintBox(g, 87, 49, 74, 89, 50, 74, P_BRASS_BRIGHT, 'metal'); // hinge head
    for (let i = 0; i <= 11; i++) {
        setVox(g, 89 + i, 49, 74 - Math.floor(i * 0.18), P_BRASS_MID, 'metal');
        setVox(g, 89 + i, 49, 74 + Math.floor(i * 0.18), P_BRASS_MID, 'metal');
    }
    setVox(g, 100, 49, 72, P_STONE_LIGHT, 'metal'); // steel needle tips
    setVox(g, 100, 49, 76, P_STONE_LIGHT, 'metal');

    // Brass swivel turret base on front-center-right rim for kinetic magnifier arm (MAG_X = 68, MAG_Z = 74)
    paintBox(g, MAG_X - 2, 48, MAG_Z - 2, MAG_X + 2, 49, MAG_Z + 2, P_BRASS_DARK, 'metal');

    // -------------------------------------------------------------------------
    // 4. FOUR-CORNER BRASS GOOSENECK DIORAMA READING LAMPS
    // -------------------------------------------------------------------------
    sculptCornerGooseneckLamp(g, 9, 9, 1, 1);
    sculptCornerGooseneckLamp(g, 112, 9, -1, 1);
    sculptCornerGooseneckLamp(g, 9, 74, 1, -1);
    sculptCornerGooseneckLamp(g, 112, 74, -1, -1);

    return g;
}

// =============================================================================
// KINETIC CHILD GRID: OSCILLATING BRASS MAGNIFIER SWING-ARM
// =============================================================================

function buildMagnifierArmGrid() {
    // Centered on X = 8, Z = 18 -> wait: finish/buildCraftAssetHandle centers on occupied X/Z!
    // To guarantee pivot is strictly at the vertical swivel post with zero double-offset,
    // make the occupied X/Z footprint symmetric around the swivel post at (9, y, 9)!
    // Put swivel post at (9, y, 9), forward magnifier lens ring extending toward -Z (Z = 1..8),
    // and a matching brass counterweight finial arm extending toward +Z (Z = 10..17) so X=5..13, Z=1..17 is 100% symmetric!
    const gw = 19;
    const gh = 16;
    const gd = 19;
    const cx = 9;
    const cz = 9;
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });

    // Vertical brass swivel post (y = 0..11) at exact center (cx, cz)
    for (let y = 0; y <= 11; y++) {
        setVox(g, cx, y, cz, y === 0 || y === 11 ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
    }
    paintBox(g, cx - 1, 0, cz - 1, cx + 1, 1, cz + 1, P_BRASS_DARK, 'metal');
    paintBox(g, cx - 1, 9, cz - 1, cx + 1, 10, cz + 1, P_BRASS_BRIGHT, 'metal');

    // Horizontal balanced brass arm spanning Z = 7..17 at y = 10
    for (let z = 7; z <= 16; z++) {
        setVox(g, cx, 10, z, P_BRASS_MID, 'metal');
    }
    // Rear brass counterweight sphere at Z = 16..17 (balances lens ring for exact center symmetry)
    paintBox(g, cx - 1, 9, 15, cx + 1, 11, 17, P_BRASS_BRIGHT, 'metal');

    // Circular brass-rimmed magnifying glass lens ring centered at (cx = 9, y = 10, z = 4) spanning X = 5..13, Z = 1..7
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            const d = Math.hypot(dx, dz);
            if (d <= 3.4) {
                const isRim = d >= 2.2;
                setVox(g, cx + dx, 10, 4 + dz, isRim ? P_BRASS_BRIGHT : P_LENS, 'metal');
                if (isRim) setVox(g, cx + dx, 11, 4 + dz, P_BRASS_MID, 'metal');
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
    const magGrid = buildMagnifierArmGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(magGrid, MAGNIFIER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.46,
        metalness: 0.34,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach symmetric balanced brass magnifier swing-arm (zero double-offset)
    attachKineticChild(
        handle,
        MAGNIFIER_NODE,
        magGrid,
        [wx(MAG_X), wy(MAG_Y), wz(MAG_Z)],
        [wx(MAG_X), wy(MAG_Y), wz(MAG_Z)],
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
