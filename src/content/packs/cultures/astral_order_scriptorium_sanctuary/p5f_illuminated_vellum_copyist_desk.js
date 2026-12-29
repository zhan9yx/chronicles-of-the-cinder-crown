/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/p5f_illuminated_vellum_copyist_desk.js
 * Phase 5 (Wave P5B11) Culture Furnishing Upgrade:
 * `c4_as_furn_illuminated_vellum_copyist_desk` (斜板羽毛笔金箔泥金抄经案 / Sloped Quill and Gold-Leaf Illumination Copyist Desk).
 * Pack: `pack_c4_culture_astral_order_scriptorium_sanctuary`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_as_furn_illuminated_vellum_copyist_desk';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c4_as_furn_illuminated_vellum_copyist_desk',
    name: '斜板羽毛笔金箔泥金抄经案',
    nameEn: 'Sloped Quill and Gold-Leaf Illumination Copyist Desk',
    lore: '深胡桃木与靛蓝星纹镶边高背抄经斜案，连体配酒红垫褥抄经木凳，倾斜桌面摊开绘有青金石星图与泥金首字母的羊皮经卷，旁置白鹅毛笔架、朱砂群青金箔颜料罐与可推拉颜料抽屉，案顶高悬星象黄铜双枝暖光抄经灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    actionId: 'scribe_illuminated_codex',
    tags: Object.freeze(['cultures', 'neutral_astral_monastic_order', 'furnishing', 'workbench_anvil', 'copyist_desk']),
});

const VS = 0.02;
const GRID_W = 84;
const GRID_H = 104;
const GRID_D = 68;

// Exact occupied footprint envelope: X = 6..77 (1.44m), Z = 6..61 (1.12m)
const ENV_X0 = 6;
const ENV_X1 = 77;
const ENV_Z0 = 6;
const ENV_Z1 = 61;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 42.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 34.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const DRAWER_NODE = 'copyist_pigment_drawer';

const PALETTE = Object.freeze({
    walnutDeep: 0x3d2417,
    walnutDark: 0x54321f,
    walnutMid: 0x6b4128,
    walnutWarm: 0x855333,
    walnutLight: 0x9e6a44,
    indigoDeep: 0x1e2b54,
    indigoMid: 0x2d4382,
    lapisBright: 0x4263b8,
    brassDark: 0x8f6626,
    brassMid: 0xc2933a,
    goldLeaf: 0xe3b852,
    ironDark: 0x2a2e36,
    vellumCream: 0xf2e7ce,
    vellumWarm: 0xe3d1ae,
    vellumRoll: 0xcab58c,
    vermilion: 0xb82b24,
    ultramarine: 0x1d48a8,
    ironGallInk: 0x1b1d22,
    quillWhite: 0xf5f2e8,
    quillShaft: 0xd8d0be,
    burgundyVelvet: 0x6b202e,
    burgundyLight: 0x8c2c3c,
    amberCore: 0xffcc55,
    amberWarm: 0xffaa33,
    astralRuneCore: 0x78c8ff,
    astralRuneEdge: 0x4aa0f0,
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
    shortName: 'illuminated_vellum_copyist_desk',
    name: '斜板羽毛笔金箔泥金抄经案',
    nameEn: 'Sloped Quill and Gold-Leaf Illumination Copyist Desk',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.72, y: 0, z: -0.56 }),
        max: Object.freeze({ x: 0.72, y: 2.0, z: 0.56 }),
    }),
    signals: Object.freeze(['station', 'light', 'craft']),
});

export const furnishingMeta = Object.freeze({
    role: 'workbench_anvil',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'scribe_illuminated_codex',
    wallAffinity: true,
    footprintW: 2,
    footprintD: 1,
    lightRadiusM: 4.0,
    surfaceTopY: wy(44),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(42), z: wz(25), hx: 0.56, hz: 0.24 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c4_as_copyist_desk_scribe',
            '抄经木凳与斜板主工位',
            [wx(42), 0, wz(70)],
            [wx(42), wy(32), wz(52)],
            [wx(42), 0, wz(74)],
        ),
        makeSocket(
            'sock_c4_as_copyist_desk_drawer',
            '金箔与矿物颜料抽屉',
            [wx(42), 0, wz(68)],
            [wx(42), wy(33), wz(38)],
            [wx(42), 0, wz(72)],
            DRAWER_NODE,
        ),
        makeSocket(
            'sock_c4_as_copyist_desk_lamp',
            '星象黄铜双枝暖光抄经灯',
            [wx(42), 0, wz(68)],
            [wx(42), wy(82), wz(22)],
            [wx(42), 0, wz(72)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: DRAWER_NODE,
        mode: 'actuator',
        travel: 'translate',
        axis: Object.freeze([0, 0, 1]),
        range: Object.freeze([0, 0.26]),
        speed: 0.55,
        phase: 0,
        pivot: Object.freeze([wx(41.5), wy(29), wz(27)]),
        label: '金箔与矿物颜料抽屉',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'illuminated_copyist_station',
            kind: 'station',
            domain: 'scribing',
            socket: 'sock_c4_as_copyist_desk_scribe',
            at: Object.freeze([wx(36), wy(45), wz(26)]),
        }),
        Object.freeze({
            id: 'vellum_manuscript_surface',
            kind: 'surface',
            socket: 'sock_c4_as_copyist_desk_scribe',
            at: Object.freeze([wx(36), wy(46), wz(25)]),
            clearanceM: Object.freeze([0.78, 0.34, 0.42]),
            accepts: Object.freeze(['parchment_sheet', 'codex_book', 'ink_pot', 'gold_leaf', 'parchment', 'scroll', 'inkwell', 'ledger_book', 'almanac_tome']),
        }),
        Object.freeze({
            id: 'pigment_drawer_control',
            kind: 'control',
            node: DRAWER_NODE,
            socket: 'sock_c4_as_copyist_desk_drawer',
            at: Object.freeze([wx(41.5), wy(33), wz(37)]),
        }),
        Object.freeze({
            id: 'twin_astrolabe_copyist_lamp',
            kind: 'light',
            socket: 'sock_c4_as_copyist_desk_lamp',
            at: Object.freeze([wx(41.5), wy(82), wz(22)]),
        }),
    ]),
});

// =============================================================================
// IMMEDIATE-EVALUATED SURFACE PAINTING HELPERS
// =============================================================================

const _paintFnCache = new Map();
function evalPaint(surface, baseHex, x, y, z) {
    const key = `${surface}:${baseHex}`;
    let fn = _paintFnCache.get(key);
    if (!fn) {
        fn = paint(surface, baseHex);
        _paintFnCache.set(key, fn);
    }
    return fn(x, y, z);
}

function setCell(g, x, y, z, surface, baseHex, matKey = surface) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    g.set(x, y, z, col, matKey);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, baseHex, matKey = undefined) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let z = az; z <= bz; z++) {
        for (let y = ay; y <= by; y++) {
            for (let x = ax; x <= bx; x++) {
                setCell(g, x, y, z, surface, baseHex, matKey);
            }
        }
    }
}

function fillCylinderY(g, cx, y0, y1, cz, radius, surface, baseHex, matKey = undefined) {
    const r2 = radius * radius;
    const x0 = Math.floor(cx - radius - 1);
    const x1 = Math.ceil(cx + radius + 1);
    const z0 = Math.floor(cz - radius - 1);
    const z1 = Math.ceil(cz + radius + 1);
    for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
            for (let x = x0; x <= x1; x++) {
                const dx = x - cx;
                const dz = z - cz;
                if (dx * dx + dz * dz <= r2) {
                    setCell(g, x, y, z, surface, baseHex, matKey);
                }
            }
        }
    }
}

function fillEmissiveBox(g, x0, y0, z0, x1, y1, z1, hexCore, hexOuter, matKey = 'emissive_glow') {
    for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
                const isEdge = x === x0 || x === x1 || y === y0 || y === y1 || z === z0 || z === z1;
                setCell(g, x, y, z, 'plaster', isEdge ? hexOuter : hexCore, matKey);
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: SLIDING GOLD-LEAF & MINERAL PIGMENT DRAWER (AXIS: [0, 0, 1])
// =============================================================================

function buildPigmentDrawerGrid() {
    // Fits under desk in X = 21..62 (42v), Y = 29..36 (8v), Z = 17..37 (21v)
    // localMinY === 0 (zero double-offset!)
    const pw = 42;
    const ph = 8;
    const pd = 21;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Walnut drawer floor & side/back walls
    fillBox(pg, 0, 0, 0, pw - 1, 1, pd - 1, 'timber', PALETTE.walnutDeep);
    fillBox(pg, 0, 2, 0, 1, 6, pd - 3, 'timber', PALETTE.walnutDark);
    fillBox(pg, pw - 2, 2, 0, pw - 1, 6, pd - 3, 'timber', PALETTE.walnutDark);
    fillBox(pg, 2, 2, 0, pw - 3, 6, 1, 'timber', PALETTE.walnutDark);

    // Indigo-inlaid walnut drawer front panel (z = pd - 2..pd - 1)
    fillBox(pg, 0, 0, pd - 2, pw - 1, 7, pd - 1, 'timber', PALETTE.walnutMid);
    fillBox(pg, 3, 2, pd - 1, pw - 4, 5, pd - 1, 'plaster', PALETTE.indigoDeep);
    // Brass border trim & ornate brass ring pull handle
    fillBox(pg, 2, 1, pd - 1, pw - 3, 1, pd - 1, 'metal', PALETTE.brassMid);
    fillBox(pg, 2, 6, pd - 1, pw - 3, 6, pd - 1, 'metal', PALETTE.brassMid);
    fillBox(pg, 18, 3, pd - 1, 23, 4, pd - 1, 'metal', PALETTE.goldLeaf);

    // Interior compartment dividers & precious illumination materials:
    fillBox(pg, 14, 2, 2, 14, 5, pd - 3, 'timber', PALETTE.walnutWarm);
    fillBox(pg, 27, 2, 2, 27, 5, pd - 3, 'timber', PALETTE.walnutWarm);
    // Left bay: gold-leaf tissue booklets
    fillBox(pg, 3, 2, 4, 12, 5, 16, 'metal', PALETTE.goldLeaf);
    fillBox(pg, 4, 5, 5, 11, 6, 15, 'silk', PALETTE.vellumCream, 'fabric');
    // Center bay: lapis lazuli pigment cakes
    fillBox(pg, 16, 2, 4, 25, 5, 16, 'ashlar', PALETTE.ultramarine);
    // Right bay: cinnabar vermilion & bone burnishers
    fillBox(pg, 29, 2, 4, 38, 5, 11, 'ashlar', PALETTE.vermilion);
    fillBox(pg, 29, 2, 13, 39, 4, 15, 'feather', PALETTE.quillShaft, 'feather');

    return pg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.65,
        metalness: 0.28,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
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
        position: { x: px, y: py, z: pz },
        pivot: Object.freeze([px, py, pz]),
        rotation: { x: 0, y: 0, z: 0 },
        quaternion: { x: 0, y: 0, z: 0, w: 1 },
        scale: { x: 1, y: 1, z: 1 },
        buffers,
        children: [],
    };
    parentHandle.object3D.children = parentHandle.object3D.children || [];
    parentHandle.object3D.children.push(childGroup);
}

// =============================================================================
// MAIN GRID BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const DESK_L0 = 8;
    const DESK_L1 = 12;
    const DESK_R0 = 71;
    const DESK_R1 = 75;

    // -------------------------------------------------------------------------
    // 1. WALNUT FLOOR RUNNERS, INTEGRATED STOOL FRAME & SIDE CHEEK STANDARDS
    // -------------------------------------------------------------------------

    // 1a. Grounded walnut floor runner skids (X = 6..12 & 71..77, Z = 6..61, Y = 0..3)
    fillBox(g, ENV_X0, 0, ENV_Z0, DESK_L1, 3, ENV_Z1, 'timber', PALETTE.walnutDeep);
    fillBox(g, DESK_R0, 0, ENV_Z0, ENV_X1, 3, ENV_Z1, 'timber', PALETTE.walnutDeep);
    // Brass runner foot caps at all 4 corners (hitting ENV_X0, ENV_X1, ENV_Z0, ENV_Z1!)
    fillBox(g, ENV_X0, 0, ENV_Z0, ENV_X0 + 3, 2, ENV_Z0 + 3, 'metal', PALETTE.brassDark);
    fillBox(g, ENV_X1 - 3, 0, ENV_Z0, ENV_X1, 2, ENV_Z0 + 3, 'metal', PALETTE.brassDark);
    fillBox(g, ENV_X0, 0, ENV_Z1 - 3, ENV_X0 + 3, 2, ENV_Z1, 'metal', PALETTE.brassDark);
    fillBox(g, ENV_X1 - 3, 0, ENV_Z1 - 3, ENV_X1, 2, ENV_Z1, 'metal', PALETTE.brassDark);

    // Transverse floor cross-beams uniting left/right runners & stool base (y = 0..3)
    fillBox(g, DESK_L1 + 1, 0, 10, DESK_R0 - 1, 3, 14, 'timber', PALETTE.walnutDark);
    fillBox(g, DESK_L1 + 1, 0, 50, DESK_R0 - 1, 3, 54, 'timber', PALETTE.walnutDark);

    // 1b. Side Cheek Standards with Indigo Star-Inlay Panels & Glowing Side Runes (y = 4..72)
    for (const [cx0, cx1, outerX] of [[DESK_L0, DESK_L1, DESK_L0], [DESK_R0, DESK_R1, DESK_R1]]) {
        // Lower cheek pedestal (z = 8..37, y = 4..41)
        fillBox(g, cx0, 4, 8, cx1, 41, 37, 'timber', PALETTE.walnutDark);
        // Indigo decorative recessed panel on outer face
        fillBox(g, outerX, 12, 13, outerX, 34, 32, 'plaster', PALETTE.indigoDeep);
        // Brass perimeter inlay frame around indigo panel
        fillBox(g, outerX, 11, 12, outerX, 11, 33, 'metal', PALETTE.brassMid);
        fillBox(g, outerX, 35, 12, outerX, 35, 33, 'metal', PALETTE.brassMid);
        // Glowing astral star-rune pip on outer cheek panel (visible in Left & Right night views!)
        fillEmissiveBox(g, outerX, 21, 21, outerX, 24, 24, PALETTE.astralRuneCore, PALETTE.astralRuneEdge, 'emissive_rune');

        // Upper hutch cheek walls rising to cornice (z = 6..16, y = 42..72)
        fillBox(g, cx0, 42, ENV_Z0, cx1, 72, 16, 'timber', PALETTE.walnutMid);
        // Stepped decorative cheek scroll tapering forward from hutch to desk surface
        for (let step = 0; step < 10; step++) {
            fillBox(g, cx0, 42, 17 + step, cx1, 51 - Math.floor(step * 0.7), 17 + step, 'timber', PALETTE.walnutWarm);
        }
    }

    // 1c. Under-Desk Footrest Crossbar with Brass Tread & Drawer Housing Bay
    fillBox(g, DESK_L1 + 1, 9, 25, DESK_R0 - 1, 12, 29, 'timber', PALETTE.walnutMid);
    fillBox(g, DESK_L1 + 4, 12, 26, DESK_R0 - 4, 12, 28, 'metal', PALETTE.brassMid);

    // Back modesty panel (z = 8..10, y = 4..48)
    fillBox(g, DESK_L1 + 1, 4, 8, DESK_R0 - 1, 48, 10, 'timber', PALETTE.walnutDeep);
    // Indigo & gold-leaf star panel on back face of desk so Rear (-Z) view is richly detailed
    fillBox(g, 20, 16, 8, 63, 40, 8, 'plaster', PALETTE.indigoDeep);
    fillBox(g, 19, 15, 8, 64, 15, 8, 'metal', PALETTE.brassMid);
    fillBox(g, 19, 41, 8, 64, 41, 8, 'metal', PALETTE.brassMid);
    fillEmissiveBox(g, 39, 26, 8, 44, 30, 8, PALETTE.astralRuneCore, PALETTE.astralRuneEdge, 'emissive_rune');

    // Drawer bay framing rails (drawer slides inside X = 21..62, Y = 29..36, Z = 17..37)
    fillBox(g, DESK_L1 + 1, 27, 11, DESK_R0 - 1, 28, 37, 'timber', PALETTE.walnutDark);
    fillBox(g, DESK_L1 + 1, 37, 11, DESK_R0 - 1, 38, 37, 'timber', PALETTE.walnutDark);
    fillBox(g, DESK_L1 + 1, 29, 11, 20, 36, 36, 'timber', PALETTE.walnutMid);
    fillBox(g, 63, 29, 11, DESK_R0 - 1, 36, 36, 'timber', PALETTE.walnutMid);

    // -------------------------------------------------------------------------
    // 2. SLOPED COPYIST WRITING DESK & ILLUMINATED VELLUM MANUSCRIPT
    // -------------------------------------------------------------------------

    // 2a. Sloped walnut desk deck (X = 13..56 sloped; X = 57..70 flat inkwell wing)
    for (let z = 11; z <= 38; z++) {
        const t = (38 - z) / (38 - 11); // 0 at front (z=38), 1 at back (z=11)
        const topY = Math.round(40 + t * 9); // rises from y=40 to y=49
        fillBox(g, DESK_L1 + 1, 38, z, 57, topY, z, 'timber', PALETTE.walnutMid);
        // Indigo & gold border inlay strip along left/right edges of sloped writing area
        setCell(g, DESK_L1 + 2, topY, z, 'plaster', PALETTE.indigoMid);
        setCell(g, 56, topY, z, 'plaster', PALETTE.indigoMid);
    }
    // Front brass-trimmed scroll retention ledge (z = 37..38, y = 40..42)
    fillBox(g, DESK_L1 + 1, 41, 37, 57, 42, 38, 'timber', PALETTE.walnutWarm);
    fillBox(g, DESK_L1 + 1, 42, 38, 57, 42, 38, 'metal', PALETTE.brassMid);

    // 2b. Unrolled Illuminated Vellum Codex / Scroll on Sloped Desk (X = 18..53, Z = 15..35)
    for (let z = 15; z <= 35; z++) {
        const t = (38 - z) / (38 - 11);
        const sy = Math.round(40 + t * 9) + 1;
        for (let x = 19; x <= 52; x++) {
            const isGoldBorder = x === 19 || x === 52 || z === 15 || z === 35;
            const isDropCap = x >= 21 && x <= 26 && z >= 17 && z <= 22;
            const isStarMedallion = Math.hypot(x - 44, z - 25) <= 4.3;
            const isStarPip = (x === 44 && z === 25) || (x === 42 && z === 23) || (x === 46 && z === 27) || (x === 46 && z === 23);
            const isRubric = z === 18 && x >= 28 && x <= 48;
            const isScriptLine = !isDropCap && !isStarMedallion && z >= 21 && z <= 33 && z % 2 === 1 && x >= 21 && x <= 50 && (x % 6 !== 0);

            let surface = 'silk';
            let matKey = 'fabric';
            let col = PALETTE.vellumCream;
            if (isGoldBorder || isStarPip) {
                surface = 'metal';
                matKey = 'metal';
                col = PALETTE.goldLeaf;
            } else if (isDropCap) {
                const inner = x >= 22 && x <= 25 && z >= 18 && z <= 21;
                surface = inner ? 'metal' : 'plaster';
                matKey = inner ? 'metal' : 'fabric';
                col = inner ? PALETTE.goldLeaf : PALETTE.vermilion;
            } else if (isStarMedallion) {
                col = PALETTE.ultramarine;
            } else if (isRubric) {
                col = PALETTE.vermilion;
            } else if (isScriptLine) {
                col = PALETTE.ironGallInk;
            }
            setCell(g, x, sy, z, surface, col, matKey);
        }
        // Rolled vellum scroll bolsters at left (x=17..18) and right (x=53..54) edges
        fillBox(g, 17, sy, z, 18, sy + 1, z, 'silk', PALETTE.vellumRoll, 'fabric');
        fillBox(g, 53, sy, z, 54, sy + 1, z, 'silk', PALETTE.vellumRoll, 'fabric');
    }
    // Twin brass scroll ruler weights holding top & bottom margins
    fillBox(g, 20, 49, 15, 34, 50, 16, 'metal', PALETTE.brassMid);
    fillBox(g, 38, 43, 34, 51, 44, 35, 'metal', PALETTE.brassMid);

    // -------------------------------------------------------------------------
    // 3. RIGHT FLAT INKWELL WING, WHITE GOOSE QUILLS, PIGMENT POTS & MAGNIFIER
    // -------------------------------------------------------------------------
    // Flat stepped right wing (X = 58..70, Z = 12..37, Y = 38..44)
    fillBox(g, 58, 38, 12, DESK_R0 - 1, 44, 37, 'timber', PALETTE.walnutWarm);
    fillBox(g, 58, 44, 12, DESK_R0 - 1, 44, 13, 'metal', PALETTE.brassDark);
    fillBox(g, 58, 44, 36, DESK_R0 - 1, 44, 37, 'metal', PALETTE.brassDark);

    // Three vivid pigment pots (Vermilion, Ultramarine, Gold Leaf) + Iron-Gall Inkwell
    const pots = [
        [61, 18, PALETTE.vermilion],
        [67, 18, PALETTE.ultramarine],
        [61, 25, PALETTE.goldLeaf],
        [67, 25, PALETTE.ironGallInk],
    ];
    for (const [px, pz, pigHex] of pots) {
        fillCylinderY(g, px, 45, 47, pz, 2.2, 'metal', PALETTE.brassDark);
        fillCylinderY(g, px, 47, 48, pz, 1.5, 'plaster', pigHex);
    }

    // Brass quill stand & pair of sculpted pure white goose-feather quills (X = 60..69, Z = 30..34)
    fillCylinderY(g, 64, 45, 48, 32, 2.4, 'metal', PALETTE.brassMid);
    // Quill 1 rising toward +X/+Y
    for (let step = 0; step <= 13; step++) {
        const qx = 64 + Math.round(step * 0.45);
        const qy = 48 + step;
        const qz = 32 - Math.round(step * 0.15);
        setCell(g, qx, qy, qz, 'feather', PALETTE.quillShaft, 'feather');
        if (step >= 4) {
            setCell(g, qx + 1, qy, qz, 'feather', PALETTE.quillWhite, 'feather');
            setCell(g, qx, qy, qz + 1, 'feather', PALETTE.quillWhite, 'feather');
            if (step >= 6 && step <= 11) {
                setCell(g, qx + 2, qy, qz, 'feather', PALETTE.quillWhite, 'feather');
            }
        }
    }
    // Quill 2 rising toward -Z/+Y
    for (let step = 0; step <= 11; step++) {
        const qx = 63 - Math.round(step * 0.2);
        const qy = 48 + step;
        const qz = 31 - Math.round(step * 0.3);
        setCell(g, qx, qy, qz, 'feather', PALETTE.quillShaft, 'feather');
        if (step >= 3) {
            setCell(g, qx - 1, qy, qz, 'feather', PALETTE.quillWhite, 'feather');
            setCell(g, qx, qy, qz - 1, 'feather', PALETTE.quillWhite, 'feather');
        }
    }

    // Compact brass magnifier stand on left desk edge (x = 13..16, z = 23..28, y = 45..55)
    fillBox(g, 13, 45, 24, 15, 46, 26, 'metal', PALETTE.brassDark);
    fillBox(g, 14, 47, 25, 14, 53, 25, 'metal', PALETTE.brassMid);
    fillBox(g, 14, 53, 25, 18, 53, 25, 'metal', PALETTE.goldLeaf);

    // -------------------------------------------------------------------------
    // 4. HIGH-BACK SCRIPTORIUM HUTCH, CODEX PIGEONHOLES & ASTRAL RUNE CREST
    // -------------------------------------------------------------------------
    // Back hutch wall (z = 6..8, y = 49..73)
    fillBox(g, DESK_L1 + 1, 49, ENV_Z0, DESK_R0 - 1, 73, 8, 'timber', PALETTE.walnutDark);
    // Horizontal pigeonhole shelves (y = 50, y = 61, y = 72)
    fillBox(g, DESK_L1 + 1, 50, 9, DESK_R0 - 1, 51, 15, 'timber', PALETTE.walnutWarm);
    fillBox(g, DESK_L1 + 1, 61, 9, DESK_R0 - 1, 62, 15, 'timber', PALETTE.walnutWarm);
    fillBox(g, DESK_L0 - 1, 72, ENV_Z0, DESK_R1 + 1, 75, 17, 'timber', PALETTE.walnutMid);
    // Brass cornice fillet along hutch top
    fillBox(g, DESK_L0 - 1, 75, 17, DESK_R1 + 1, 75, 17, 'metal', PALETTE.goldLeaf);
    fillBox(g, DESK_L0 - 1, 75, ENV_Z0, DESK_R1 + 1, 75, ENV_Z0, 'metal', PALETTE.goldLeaf);

    // Vertical pigeonhole dividers
    for (const dx of [26, 41, 56]) {
        fillBox(g, dx, 52, 9, dx + 1, 71, 14, 'timber', PALETTE.walnutMid);
    }

    // Stocked leather-bound celestial codices & rolled scrolls in pigeonholes (y = 52..71)
    const bookColors = [
        PALETTE.burgundyVelvet,
        PALETTE.indigoMid,
        PALETTE.walnutWarm,
        PALETTE.vermilion,
        PALETTE.ultramarine,
        PALETTE.burgundyLight,
    ];
    for (let bi = 0; bi < 10; bi++) {
        const bx = 15 + bi * 2 + (bi >= 5 ? 5 : 0);
        if (bx >= 25 && bx <= 28) continue;
        const bh = 6 + (bi % 3);
        const col = bookColors[bi % bookColors.length];
        fillBox(g, bx, 52, 9, bx + 1, 52 + bh, 14, 'timber', col);
        setCell(g, bx, 54, 14, 'metal', PALETTE.goldLeaf);
    }
    // Upper shelf books & rolled vellum tubes
    for (let bi = 0; bi < 6; bi++) {
        const bx = 15 + bi * 2;
        const col = bookColors[(bi + 2) % bookColors.length];
        fillBox(g, bx, 63, 9, bx + 1, 69 + (bi % 2), 14, 'timber', col);
    }
    // Rolled vellum scroll stack in right upper pigeonhole (x = 58..69, y = 63..69)
    for (let sy = 63; sy <= 67; sy += 2) {
        fillBox(g, 59, sy, 9, 69, sy + 1, 14, 'silk', sy === 65 ? PALETTE.vellumCream : PALETTE.vellumRoll, 'fabric');
    }

    // Pointed Astral Scriptorium Arch Crest above hutch (x = 28..55, z = 6..15, y = 76..84)
    for (let dy = 0; dy <= 7; dy++) {
        const span = 13 - dy;
        fillBox(g, 42 - span, 76 + dy, 7, 41 + span, 76 + dy, 13, 'timber', PALETTE.walnutDark);
        setCell(g, 42 - span, 76 + dy, 14, 'metal', PALETTE.goldLeaf);
        setCell(g, 41 + span, 76 + dy, 14, 'metal', PALETTE.goldLeaf);
    }
    // Indigo & glowing astral star-rose medallion visible on BOTH Front (+Z) and Back (-Z) of crest!
    fillBox(g, 37, 76, 7, 46, 81, 13, 'plaster', PALETTE.indigoDeep);
    fillEmissiveBox(g, 40, 77, 12, 43, 80, 14, PALETTE.astralRuneCore, PALETTE.astralRuneEdge, 'emissive_rune');
    fillEmissiveBox(g, 40, 77, 6, 43, 80, 8, PALETTE.astralRuneCore, PALETTE.astralRuneEdge, 'emissive_rune');

    // -------------------------------------------------------------------------
    // 5. INTEGRATED CUSHIONED COPYIST STOOL (X = 27..56, Z = 44..60, Y = 0..31)
    // -------------------------------------------------------------------------
    const stoolLegs = [
        [28, 30, 45, 47],
        [53, 55, 45, 47],
        [28, 30, 57, 59],
        [53, 55, 57, 59],
    ];
    for (const [lx0, lx1, lz0, lz1] of stoolLegs) {
        fillBox(g, lx0, 0, lz0, lx1, 25, lz1, 'timber', PALETTE.walnutDark);
        fillBox(g, lx0, 0, lz0, lx1, 2, lz1, 'metal', PALETTE.brassDark);
    }
    // Stool side & cross stretchers uniting stool legs onto the floor cross-beam
    fillBox(g, 28, 10, 46, 55, 12, 47, 'timber', PALETTE.walnutMid);
    fillBox(g, 28, 10, 57, 55, 12, 58, 'timber', PALETTE.walnutMid);
    fillBox(g, 29, 10, 47, 30, 12, 57, 'timber', PALETTE.walnutMid);
    fillBox(g, 53, 10, 47, 54, 12, 57, 'timber', PALETTE.walnutMid);
    // Solid beveled walnut seat board (y = 25..27)
    fillBox(g, 26, 25, 44, 57, 27, 60, 'timber', PALETTE.walnutWarm);
    // Plush solid-voxel burgundy velvet seat cushion with gold trim (y = 28..31)
    fillBox(g, 28, 28, 46, 55, 30, 58, 'fur', PALETTE.burgundyVelvet);
    fillBox(g, 30, 31, 48, 53, 31, 56, 'silk', PALETTE.burgundyLight);
    // Gold-braid corner tassels on cushion corners
    for (const [tx, tz] of [[28, 46], [55, 46], [28, 58], [55, 58]]) {
        setCell(g, tx, 29, tz, 'metal', PALETTE.goldLeaf);
    }

    // -------------------------------------------------------------------------
    // 6. TWIN-ARM BRASS ASTROLABE WARM-GLOW COPYIST LAMPS (Y = 78..100)
    // -------------------------------------------------------------------------
    // Central brass astrolabe mast rising from hutch crest (x = 41..42, z = 9..11, y = 83..99)
    fillBox(g, 41, 83, 9, 42, 99, 11, 'metal', PALETTE.brassMid);
    // Decorative brass astrolabe armillary ring at finial (y = 92..100)
    for (let a = 0; a < 20; a++) {
        const ang = (a / 20) * Math.PI * 2;
        const rx = Math.round(41.5 + Math.cos(ang) * 4.5);
        const ry = Math.round(95.5 + Math.sin(ang) * 4.2);
        setCell(g, rx, ry, 10, 'metal', PALETTE.goldLeaf);
    }

    // Twin graceful swan-neck brass arms arching left (x = 22) and right (x = 61) forward to z = 22
    for (const targetX of [22, 61]) {
        const dir = targetX < 42 ? -1 : 1;
        for (let step = 0; step <= 20; step++) {
            const t = step / 20;
            const ax = Math.round(41.5 + dir * t * 19.5);
            const az = Math.round(10 + t * 12);
            const ay = Math.round(91 + Math.sin(t * Math.PI) * 5);
            fillBox(g, ax, ay, az, ax, ay + 1, az + 1, 'metal', PALETTE.brassMid);
        }
        // Vertical brass pendant stem down to lamp shade (y = 87..92)
        fillBox(g, targetX, 87, 21, targetX + 1, 92, 22, 'metal', PALETTE.brassDark);
        // Conical flared brass lantern shade (y = 84..87)
        fillCylinderY(g, targetX + 0.5, 86, 87, 21.5, 2.8, 'metal', PALETTE.goldLeaf);
        fillCylinderY(g, targetX + 0.5, 84, 85, 21.5, 4.5, 'metal', PALETTE.brassMid);
        // 4x4x4 solid emissive_glow warm amber lantern core (y = 80..83)
        fillEmissiveBox(g, targetX - 1, 80, 20, targetX + 2, 83, 23, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
        // Four slender brass cage ribs & bottom brass finial ring (y = 78..84)
        for (const [bx, bz] of [[targetX - 2, 19], [targetX + 3, 19], [targetX - 2, 24], [targetX + 3, 24]]) {
            fillBox(g, bx, 79, bz, bx, 84, bz, 'metal', PALETTE.brassDark);
        }
        fillBox(g, targetX - 2, 79, 19, targetX + 3, 79, 24, 'metal', PALETTE.goldLeaf);
        fillBox(g, targetX, 78, 21, targetX + 1, 78, 22, 'metal', PALETTE.brassDark);
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const drawerGrid = buildPigmentDrawerGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(drawerGrid, DRAWER_NODE);

    const glassPanes = [];
    const paneW = Number((4.6 * VS).toFixed(4));
    const paneH = Number((4.4 * VS).toFixed(4));
    const paneOff = Number((2.5 * VS).toFixed(4));
    for (const targetX of [22, 61]) {
        const lcx = wx(targetX + 0.5);
        const lcy = wy(81.5);
        const lcz = wz(21.5);
        glassPanes.push(
            {
                position: [lcx, lcy, Number((lcz + paneOff).toFixed(4))],
                size: [paneW, paneH],
                rotation: [0, 0, 0],
                tint: 0xffe8b0,
                opacity: 0.34,
            },
            {
                position: [lcx, lcy, Number((lcz - paneOff).toFixed(4))],
                size: [paneW, paneH],
                rotation: [0, Math.PI, 0],
                tint: 0xffe8b0,
                opacity: 0.34,
            },
            {
                position: [Number((lcx + paneOff).toFixed(4)), lcy, lcz],
                size: [paneW, paneH],
                rotation: [0, Math.PI * 0.5, 0],
                tint: 0xffe8b0,
                opacity: 0.34,
            },
            {
                position: [Number((lcx - paneOff).toFixed(4)), lcy, lcz],
                size: [paneW, paneH],
                rotation: [0, -Math.PI * 0.5, 0],
                tint: 0xffe8b0,
                opacity: 0.34,
            },
        );
    }

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.66,
        metalness: 0.28,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Pigment drawer centered in X = 21..62 (mid 41.5), Z = 17..37 (mid 27), bottom Y = 29
    attachKineticChild(handle, DRAWER_NODE, drawerGrid, [wx(41.5), wy(29), wz(27)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
