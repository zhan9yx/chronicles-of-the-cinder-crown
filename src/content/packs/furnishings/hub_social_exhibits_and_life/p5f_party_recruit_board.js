/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_party_recruit_board.js
 * Phase 5 (Wave P5B26) Hub Plaza Social Life Furnishing Upgrade:
 * `c9_exh_party_recruit_board` (小队招募板 / Tavern Party Recruitment Board).
 * Pack: `pack_c9_hub_social_exhibits_and_life`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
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

export const entryId = 'c9_exh_party_recruit_board';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_party_recruit_board',
    name: '小队招募板',
    nameEn: 'Tavern Party Recruitment Board',
    lore: '酒馆门口与广场常见的双面深橡木合作小队招募立板，人字木撑稳固贴地并覆木瓦遮雨檐；板面分三列精雕职业彩色木牌、红蜡印组队羊皮纸与木栓集结签到槽，侧挂可摆动黄铜集结摇铃，檐下悬双盏暖光铁艺小提灯，下沿设粉笔槽与招募留言本。',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    actionId: 'browse_party_recruitment_board',
    tags: Object.freeze(['furnishings', 'hub_plaza', 'display_shelf', 'party_recruit', 'noticeboard']),
});

const VS = 0.017;
const GRID_W = 121;
const GRID_H = 128;
const GRID_D = 57;

// Exact occupied footprint envelope: X = 6..114 (1.853m), Z = 4..52 (0.833m)
const ENV_X0 = 6;
const ENV_X1 = 114;
const ENV_Z0 = 4;
const ENV_Z1 = 52;
const CX = 60;
const CZ = 28;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 60.5 -> wx(60) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 28.5 -> wz(28) === 0

// Oscillating brass party-rally bell on right side bracket
const BELL_X = 112;
const BELL_Z = CZ;
const BELL_PIVOT_Y = 73;
const BELL_NODE = 'party_rally_brass_bell';

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PALETTE = Object.freeze({
    oakDeep: 0x382316,
    oakMid: 0x593923,
    oakLight: 0x7d5334,
    corkWarm: 0xb08253,
    corkLight: 0xc49768,
    shingleDark: 0x452b1c,
    shingleMid: 0x633f28,
    ironDark: 0x22262e,
    ironMid: 0x3b424f,
    steelLight: 0xc7d1de,
    brassDeep: 0x8f6b24,
    brassGold: 0xdba944,
    brassBright: 0xf7d46c,
    parchmentCream: 0xf0e4c8,
    parchmentTan: 0xd9c59c,
    inkDark: 0x2b241f,
    waxRed: 0xc72424,
    classBlue: 0x2658b5,
    classViolet: 0x6e36a8,
    classGreen: 0x2c7d3b,
    classAmber: 0xd48e24,
    ribbonRed: 0xd62929,
    chalkWhite: 0xf2f2ed,
    chalkYellow: 0xf2d974,
    amberGlow: 0xffd166,
    bulbCore: 0xffefad,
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
    shortName: 'party_recruit_board',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    footprintW: 2,
    footprintD: 1,
    heightM: 2.12,
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.94, y: 0, z: -0.42 }),
        max: Object.freeze({ x: 0.94, y: 2.12, z: 0.42 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'party_recruit_board',
    interactionType: 'browse_party_recruitment_board',
    wallAffinity: false,
    surfaceTopY: wy(41),
    lightRadiusM: 4.5,
    storageProfile: Object.freeze({
        slots: 4,
        acceptsTags: Object.freeze(['quest_flyer', 'role_tag', 'chalk', 'party_roster']),
    }),
    supportRects: Object.freeze([
        Object.freeze({
            id: 'front_roster_chalk_ledge',
            xMin: -0.72,
            xMax: 0.72,
            zMin: 0.06,
            zMax: 0.19,
            y: wy(42),
        }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_recruit_front',
            'Browse Party Notices (Front)',
            [0, 0, 0.88],
            [0, wy(68), 0.16],
            [0, 0, 0.96]
        ),
        makeSocket(
            'sock_recruit_back',
            'Browse Party Notices (Rear)',
            [0, 0, -0.88],
            [0, wy(68), -0.16],
            [0, 0, -0.96]
        ),
        makeSocket(
            'sock_rally_bell',
            'Ring Party Rallying Bell',
            [wx(BELL_X) + 0.36, 0, 0.44],
            [wx(BELL_X), wy(BELL_PIVOT_Y - 5), wz(BELL_Z)],
            [wx(BELL_X) + 0.42, 0, 0.50],
            BELL_NODE
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: BELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitudeRad: 0.24,
        speedRadPerSec: 1.65,
        pivotLocal: Object.freeze({
            x: wx(BELL_X),
            y: wy(BELL_PIVOT_Y),
            z: wz(BELL_Z),
        }),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_party_recruitment',
            kind: 'station',
            domain: 'social',
            socket: 'sock_recruit_front',
            at: Object.freeze([0, wy(68), 0.16]),
        }),
        Object.freeze({
            id: 'storage_role_tags_and_flyers',
            kind: 'storage',
            socket: 'sock_recruit_front',
            at: Object.freeze([-0.42, wy(68), 0.10]),
            accepts: Object.freeze(['quest_flyer', 'role_tag', 'chalk', 'party_roster']),
            slots: 4,
        }),
        Object.freeze({
            id: 'surface_roster_sign_in_ledge',
            kind: 'surface',
            socket: 'sock_recruit_front',
            at: Object.freeze([0, wy(42), 0.14]),
            clearanceM: Object.freeze([0.75, 0.28, 0.20]),
            accepts: Object.freeze(['book', 'inkwell', 'chalk', 'quest_flyer']),
        }),
        Object.freeze({
            id: 'control_party_rally_bell',
            kind: 'control',
            socket: 'sock_rally_bell',
            node: BELL_NODE,
            at: Object.freeze([wx(BELL_X), wy(BELL_PIVOT_Y), wz(BELL_Z)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setVox(g, x, y, z, surface, hex, mat = 'default') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, paint(surface, hex)(ix, iy, iz), mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = 'default') {
    const painter = paint(surface, hex);
    const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const az = Math.max(0, Math.floor(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = ay; y <= by; y++) {
        for (let z = az; z <= bz; z++) {
            for (let x = ax; x <= bx; x++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

// =============================================================================
// GEOMETRY BUILDERS
// =============================================================================

function buildAFrameTrestleAndOakFrame(g, isLod1) {
    // 1. Left & Right Iron-Shod Oak Ground Skids (X = 12..17 & X = 103..108, Z = 4..52, y = 0..5)
    for (const [lx0, lx1] of [[12, 17], [103, 108]]) {
        fillBox(g, lx0, 0, ENV_Z0, lx1, 4, ENV_Z1, 'timber', PALETTE.oakDeep);
        fillBox(g, lx0 + 1, 5, ENV_Z0 + 2, lx1 - 1, 5, ENV_Z1 - 2, 'timber', PALETTE.oakMid);
        // Forged-iron skid shoes at front & back ends
        fillBox(g, lx0, 0, ENV_Z0, lx1, 4, ENV_Z0 + 3, 'metal', PALETTE.ironDark, 'forged_metal');
        fillBox(g, lx0, 0, ENV_Z1 - 3, lx1, 4, ENV_Z1, 'metal', PALETTE.ironDark, 'forged_metal');

        // A-frame angled trestle struts rising from Z=9 & Z=47 up to main post at Z=28 (y = 5..39)
        for (let y = 5; y <= 39; y++) {
            const t = (y - 5) / 34;
            const zFront = Math.round(47 - t * 18);
            const zBack = Math.round(9 + t * 18);
            fillBox(g, lx0 + 1, y, zFront - 2, lx1 - 1, y, zFront + 1, 'timber', PALETTE.oakMid);
            fillBox(g, lx0 + 1, y, zBack - 1, lx1 - 1, y, zBack + 2, 'timber', PALETTE.oakMid);
        }
        // Horizontal side brace between A-frame legs (y = 16..19)
        fillBox(g, lx0 + 1, 16, 15, lx1 - 1, 19, 41, 'timber', PALETTE.oakDeep);

        // Main vertical board posts rising straight from y = 5 to y = 104 (Z = 25..31)
        fillBox(g, lx0, 5, 25, lx1, 104, 31, 'timber', PALETTE.oakMid);
        fillBox(g, lx0, 38, 24, lx1, 41, 32, 'metal', PALETTE.ironDark, 'forged_metal');
        fillBox(g, lx0, 94, 24, lx1, 97, 32, 'metal', PALETTE.ironDark, 'forged_metal');
    }

    // Lower longitudinal oak stretcher beam linking left & right trestles (y = 15..19, Z = 26..30)
    fillBox(g, 17, 15, 26, 103, 19, 30, 'timber', PALETTE.oakDeep);
    fillBox(g, 18, 16, 26, 21, 18, 30, 'metal', PALETTE.ironMid, 'forged_metal');
    fillBox(g, 99, 16, 26, 102, 18, 30, 'metal', PALETTE.ironMid, 'forged_metal');

    // 2. Main Double-Sided Framed Oak Noticeboard (X = 12..108, y = 38..98, Z = 25..31)
    // Top & bottom oak frame rails
    fillBox(g, 12, 38, 24, 108, 43, 32, 'timber', PALETTE.oakDeep);
    fillBox(g, 12, 93, 24, 108, 98, 32, 'timber', PALETTE.oakDeep);
    // Warm cork backing core (X = 18..102, y = 44..92, Z = 26..30)
    for (let y = 44; y <= 92; y++) {
        for (let x = 18; x <= 102; x++) {
            const grain = ((x * 3 + y * 5) % 7 === 0) ? PALETTE.corkLight : PALETTE.corkWarm;
            fillBox(g, x, y, 26, x, y, 30, 'plaster', grain);
        }
    }

    // Two slender oak & brass column divider strips dividing board into 3 columns on both faces
    for (const dx of [45, 75]) {
        fillBox(g, dx, 44, 25, dx + 1, 92, 31, 'timber', PALETTE.oakDeep);
        if (!isLod1) {
            setVox(g, dx, 68, 31, 'metal', PALETTE.brassGold, 'forged_metal');
            setVox(g, dx, 68, 25, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // Forged-iron L-brackets & brass rivets at board corners
    for (const [bx, bz] of [[12, 24], [106, 24], [12, 32], [106, 32]]) {
        setVox(g, bx + 1, 40, bz, 'metal', PALETTE.brassGold, 'forged_metal');
        setVox(g, bx + 1, 96, bz, 'metal', PALETTE.brassGold, 'forged_metal');
    }
}

function buildThreeColumnBoardContents(g, isLod1) {
    // Populate BOTH Front (faceZ = 31, out = +1) and Back (faceZ = 25, out = -1) so it's richly double-sided!
    const faces = [
        { z: 31, out: 1 },
        { z: 25, out: -1 },
    ];

    for (const { z, out } of faces) {
        // --- LEFT COLUMN (X = 19..43): Four Colored Class Wooden Plaques on Brass Hooks ---
        const plaques = [
            { y0: 80, y1: 89, bg: PALETTE.classBlue, sym: PALETTE.steelLight, type: 'shield' },
            { y0: 69, y1: 77, bg: PALETTE.classViolet, sym: PALETTE.brassBright, type: 'staff' },
            { y0: 58, y1: 66, bg: PALETTE.classGreen, sym: PALETTE.parchmentCream, type: 'bow' },
            { y0: 47, y1: 55, bg: PALETTE.classAmber, sym: PALETTE.classGreen, type: 'herb' },
        ];
        for (const pl of plaques) {
            // Brass peg hook
            setVox(g, 31, pl.y1 + 1, z, 'metal', PALETTE.brassGold, 'forged_metal');
            // Colored wooden plaque body
            fillBox(g, 21, pl.y0, z, 41, pl.y1, z, 'timber', pl.bg);
            // Brass corner studs
            setVox(g, 22, pl.y1 - 1, z + out, 'metal', PALETTE.brassBright, 'forged_metal');
            setVox(g, 40, pl.y1 - 1, z + out, 'metal', PALETTE.brassBright, 'forged_metal');

            if (!isLod1) {
                const my = Math.floor((pl.y0 + pl.y1) * 0.5);
                if (pl.type === 'shield') {
                    // Heater shield + sword hilt motif
                    fillBox(g, 24, pl.y0 + 2, z + out, 28, pl.y1 - 2, z + out, 'metal', pl.sym, 'forged_metal');
                    fillBox(g, 32, my, z + out, 38, my, z + out, 'metal', PALETTE.brassBright, 'forged_metal');
                } else if (pl.type === 'staff') {
                    // Arcanist staff + golden star
                    fillBox(g, 24, my, z + out, 36, my, z + out, 'metal', pl.sym, 'forged_metal');
                    fillBox(g, 35, my - 1, z + out, 37, my + 1, z + out, 'metal', PALETTE.brassBright, 'forged_metal');
                } else if (pl.type === 'bow') {
                    // Curved bow + arrow
                    fillBox(g, 25, pl.y0 + 1, z + out, 26, pl.y1 - 1, z + out, 'plaster', pl.sym);
                    fillBox(g, 27, my, z + out, 37, my, z + out, 'plaster', PALETTE.brassBright);
                } else {
                    // Herbal cross / leaf motif
                    fillBox(g, 29, pl.y0 + 1, z + out, 33, pl.y1 - 1, z + out, 'plaster', pl.sym);
                    fillBox(g, 26, my - 1, z + out, 36, my + 1, z + out, 'plaster', pl.sym);
                }
            }
        }

        // --- CENTER COLUMN (X = 47..73): Layered Recruitment Parchment Notices with Red Wax Seals ---
        const flyers = [
            { x0: 48, x1: 59, y0: 74, y1: 89, bg: PALETTE.parchmentCream, sealX: 54, sealY: 76, urgent: false },
            { x0: 61, x1: 72, y0: 76, y1: 90, bg: PALETTE.parchmentTan, sealX: 67, sealY: 78, urgent: true },
            { x0: 49, x1: 62, y0: 57, y1: 71, bg: PALETTE.parchmentTan, sealX: 56, sealY: 59, urgent: false },
            { x0: 63, x1: 73, y0: 55, y1: 72, bg: PALETTE.parchmentCream, sealX: 68, sealY: 57, urgent: false },
            { x0: 51, x1: 69, y0: 46, y1: 54, bg: PALETTE.parchmentCream, sealX: 60, sealY: 48, urgent: true },
        ];
        for (const fl of flyers) {
            fillBox(g, fl.x0, fl.y0, z, fl.x1, fl.y1, z, 'plaster', fl.bg);
            // Brass pin at top center
            setVox(g, Math.floor((fl.x0 + fl.x1) * 0.5), fl.y1, z + out, 'metal', PALETTE.brassBright, 'forged_metal');
            // Red wax seal
            fillBox(g, fl.sealX - 1, fl.sealY, z + out, fl.sealX, fl.sealY + 1, z + out, 'plaster', PALETTE.waxRed);
            if (!isLod1) {
                if (fl.urgent) {
                    fillBox(g, fl.x0, fl.y1, z, fl.x1, fl.y1, z, 'plaster', PALETTE.ribbonRed);
                }
                // Inked text lines on parchment
                for (let ly = fl.y1 - 3; ly >= fl.y0 + 3; ly -= 3) {
                    fillBox(g, fl.x0 + 2, ly, z, fl.x1 - 2, ly, z, 'plaster', PALETTE.inkDark);
                }
            }
        }

        // --- RIGHT COLUMN (X = 77..100): "Gathering Now" Header & Wooden Peg Sign-In Slots ---
        // Crimson & gold header plaque
        fillBox(g, 78, 84, z, 99, 90, z, 'timber', PALETTE.ribbonRed);
        fillBox(g, 80, 86, z + out, 97, 88, z + out, 'metal', PALETTE.brassBright, 'forged_metal');

        // Four horizontal oak sign-in slot rails with colored wooden adventuring pegs
        const railRows = [
            { y: 76, pegs: [PALETTE.classBlue, PALETTE.classGreen, PALETTE.classAmber] },
            { y: 67, pegs: [PALETTE.classViolet, PALETTE.classBlue, PALETTE.ribbonRed, PALETTE.classGreen] },
            { y: 58, pegs: [PALETTE.classAmber, PALETTE.classBlue] },
            { y: 49, pegs: [PALETTE.classGreen, PALETTE.classViolet, PALETTE.classAmber] },
        ];
        for (const row of railRows) {
            fillBox(g, 78, row.y, z, 99, row.y + 3, z, 'timber', PALETTE.oakDeep);
            fillBox(g, 79, row.y + 1, z, 98, row.y + 2, z, 'timber', PALETTE.oakLight);
            for (let i = 0; i < row.pegs.length; i++) {
                const px = 81 + i * 5;
                fillBox(g, px, row.y + 1, z + out, px + 2, row.y + 2, z + out, 'timber', row.pegs[i]);
                if (!isLod1) {
                    setVox(g, px + 1, row.y + 2, z + out * 2, 'metal', PALETTE.brassBright, 'forged_metal');
                }
            }
        }
    }
}

function buildChalkLedgeAndRosterBook(g, isLod1) {
    // Front projecting oak chalk tray & sign-in ledge (X = 18..102, y = 38..41, Z = 32..39)
    fillBox(g, 18, 39, 32, 102, 41, 39, 'timber', PALETTE.oakMid);
    fillBox(g, 18, 41, 39, 102, 42, 39, 'timber', PALETTE.oakDeep); // front lip
    // Support corbels beneath front ledge
    for (const cx of [24, 60, 96]) {
        fillBox(g, cx - 1, 35, 31, cx + 1, 38, 37, 'timber', PALETTE.oakDeep);
    }
    // Narrow rear chalk ledge (Z = 21..24)
    fillBox(g, 18, 39, 21, 102, 41, 24, 'timber', PALETTE.oakMid);

    // Open Recruitment Sign-In Roster Book on front ledge (X = 48..70, y = 42..44, Z = 32..38)
    fillBox(g, 48, 42, 32, 70, 42, 38, 'timber', PALETTE.oakDeep);
    fillBox(g, 49, 43, 33, 58, 43, 37, 'plaster', PALETTE.parchmentCream);
    fillBox(g, 60, 43, 33, 69, 43, 37, 'plaster', PALETTE.parchmentCream);
    // Red ribbon bookmark hanging over front lip
    fillBox(g, 59, 41, 38, 59, 43, 39, 'plaster', PALETTE.ribbonRed);
    fillBox(g, 59, 38, 40, 59, 41, 40, 'plaster', PALETTE.ribbonRed);

    if (!isLod1) {
        // Inkpot & white feather quill to the right of the book (X = 74..78)
        fillBox(g, 74, 42, 34, 76, 44, 36, 'metal', PALETTE.ironDark, 'forged_metal');
        setVox(g, 75, 45, 35, 'plaster', PALETTE.chalkWhite);
        setVox(g, 76, 46, 35, 'plaster', PALETTE.chalkWhite);
        setVox(g, 77, 47, 35, 'plaster', PALETTE.chalkWhite);
        setVox(g, 77, 48, 35, 'plaster', PALETTE.chalkWhite);

        // White & yellow chalk sticks in the left chalk groove (X = 24..39)
        fillBox(g, 24, 42, 36, 30, 42, 37, 'plaster', PALETTE.chalkWhite);
        fillBox(g, 33, 42, 36, 39, 42, 37, 'plaster', PALETTE.chalkYellow);
    }
}

function buildShingledRainHoodCrestAndLanterns(g, isLod1) {
    // 1. Pitched Wood-Shingle Rain Hood (X = 6..114, Z = 12..44, ridge at CZ = 28, y = 119)
    const ridgeY = 119;
    for (let z = 12; z <= 44; z++) {
        const dz = Math.abs(z - CZ); // 0..16
        const slopeY = ridgeY - Math.round(dz * 1.15);
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const isShingleEdge = ((x + z * 2) % 5 === 0);
            const hex = isShingleEdge ? PALETTE.shingleDark : PALETTE.shingleMid;
            setVox(g, x, slopeY - 1, z, 'timber', PALETTE.oakDeep);
            setVox(g, x, slopeY, z, 'timber', hex);
            setVox(g, x, slopeY + 1, z, 'timber', hex);
        }
    }
    // Solid gable end rafters connecting hood down to vertical posts (X = 12..17 & X = 103..108)
    for (const [gx0, gx1] of [[12, 17], [103, 108]]) {
        for (let z = 16; z <= 40; z++) {
            const dz = Math.abs(z - CZ);
            const topY = ridgeY - Math.round(dz * 1.15);
            fillBox(g, gx0, 98, z, gx1, Math.max(98, topY - 1), z, 'timber', PALETTE.oakDeep);
        }
    }
    // Brass ridge cap beam (y = 120..122, X = 6..114, Z = 27..29)
    fillBox(g, ENV_X0, 120, CZ - 1, ENV_X1, 121, CZ + 1, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(g, ENV_X0 + 2, 122, CZ, ENV_X1 - 2, 122, CZ, 'metal', PALETTE.brassGold, 'forged_metal');
    // End ridge finials
    fillBox(g, ENV_X0, 122, CZ, ENV_X0 + 1, 124, CZ, 'metal', PALETTE.brassBright, 'forged_metal');
    fillBox(g, ENV_X1 - 1, 122, CZ, ENV_X1, 124, CZ, 'metal', PALETTE.brassBright, 'forged_metal');

    // 2. Central Heraldic Crest Plaque (Crossed Swords & Crimson Shield) on front & back gable
    for (const czFace of [33, 23]) {
        const out = czFace === 33 ? 1 : -1;
        // Connect plaque solidly back into gable underside
        fillBox(g, CX - 6, 98, Math.min(czFace, CZ), CX + 6, 108, Math.max(czFace, CZ), 'timber', PALETTE.oakDeep);
        // Brass shield frame
        fillBox(g, CX - 5, 99, czFace, CX + 5, 108, czFace, 'metal', PALETTE.brassGold, 'forged_metal');
        // Crimson shield face
        fillBox(g, CX - 4, 100, czFace + out, CX + 4, 107, czFace + out, 'plaster', PALETTE.waxRed);
        // Crossed steel swords pixel-relief
        if (!isLod1) {
            for (let i = -3; i <= 3; i++) {
                setVox(g, CX + i, 104 + i, czFace + out, 'metal', PALETTE.steelLight, 'forged_metal');
                setVox(g, CX + i, 104 - i, czFace + out, 'metal', PALETTE.steelLight, 'forged_metal');
            }
            setVox(g, CX, 104, czFace + out * 2, 'metal', PALETTE.brassBright, 'forged_metal');
        }
    }

    // 3. Twin Warm-Glow Wrought-Iron Hanging Lanterns under left (X = 9) & right (X = 111) eaves (visible front & back!)
    for (const lx of [9, 111]) {
        // Vertical iron hanger rod anchored into eave underside at y = 104
        fillBox(g, lx, 98, CZ, lx, 114, CZ, 'metal', PALETTE.ironDark, 'forged_metal');
        // Horizontal brace connecting lantern rod to main oak post so zero wobble
        const bx0 = Math.min(lx, lx < CX ? 12 : 108);
        const bx1 = Math.max(lx, lx < CX ? 12 : 108);
        fillBox(g, bx0, 102, CZ, bx1, 103, CZ, 'metal', PALETTE.ironMid, 'forged_metal');

        // Iron lantern cap (y = 95..98)
        fillBox(g, lx - 2, 97, CZ - 2, lx + 2, 98, CZ + 2, 'metal', PALETTE.ironDark, 'forged_metal');
        fillBox(g, lx - 3, 95, CZ - 3, lx + 3, 96, CZ + 3, 'metal', PALETTE.ironMid, 'forged_metal');

        // Four corner wrought-iron cage ribs (y = 88..94)
        for (const dx of [-2, 2]) {
            for (const dz of [-2, 2]) {
                fillBox(g, lx + dx, 88, CZ + dz, lx + dx, 94, CZ + dz, 'metal', PALETTE.ironDark, 'forged_metal');
            }
        }

        // Warm 3x5x3 emissive lantern core (y = 89..93) glowing brightly from front, back & sides!
        fillBox(g, lx - 1, 89, CZ - 1, lx + 1, 93, CZ + 1, 'plaster', PALETTE.amberGlow, 'emissive_glow');
        if (!isLod1) {
            fillBox(g, lx - 1, 90, CZ - 1, lx + 1, 92, CZ + 1, 'plaster', PALETTE.bulbCore, 'emissive_glow');
        }

        // Bottom lantern cap & brass tip
        fillBox(g, lx - 3, 87, CZ - 3, lx + 3, 88, CZ + 3, 'metal', PALETTE.ironDark, 'forged_metal');
        setVox(g, lx, 86, CZ, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 4. Right-Side Wrought-Iron Bracket for Kinetic Brass Party-Rallying Bell (X = 108..113, y = 73..76, Z = CZ)
    fillBox(g, 108, 74, CZ - 1, 113, 76, CZ + 1, 'metal', PALETTE.ironDark, 'forged_metal');
    fillBox(g, 108, 69, CZ, 110, 73, CZ, 'metal', PALETTE.ironMid, 'forged_metal');
    setVox(g, BELL_X, 73, CZ, 'metal', PALETTE.brassGold, 'forged_metal');
}

function buildRallyBellGrid() {
    // Centered odd grid (9 x 13 x 9, center = 4, 4, top shackle at y = 11..12)
    const sg = new VoxelCraftGrid(9, 13, 9, { voxelSizeMeters: VS });
    const C = 4;

    // Top iron suspension shackle (y = 11..12)
    fillBox(sg, C, 11, C, C, 12, C, 'metal', PALETTE.ironDark, 'forged_metal');
    // Flared brass bell dome (y = 5..10)
    fillBox(sg, C - 1, 10, C - 1, C + 1, 10, C + 1, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(sg, C - 2, 7, C - 2, C + 2, 9, C + 2, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(sg, C - 3, 5, C - 3, C + 3, 6, C + 3, 'metal', PALETTE.brassBright, 'forged_metal');
    // Hollow bell underside cavity around clapper
    sg.clearBox(C - 2, 5, C - 2, C + 2, 6, C + 2);
    // Brass clapper & crimson pull cord tassel (y = 0..6)
    fillBox(sg, C, 4, C, C, 7, C, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(sg, C, 1, C, C, 3, C, 'plaster', PALETTE.ribbonRed);
    setVox(sg, C, 0, C, 'metal', PALETTE.brassBright, 'forged_metal');

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.36,
        metalness: 0.80,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        if (shiftY !== 0) {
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
        position: _vec3(px, py, pz),
        pivot: Object.freeze([px, py, pz]),
        rotation: _euler(0, 0, 0),
        quaternion: _quat(0, 0, 0, 1),
        scale: _vec3(1, 1, 1),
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
    buildAFrameTrestleAndOakFrame(g, isLod1);
    buildThreeColumnBoardContents(g, isLod1);
    buildChalkLedgeAndRosterBook(g, isLod1);
    buildShingledRainHoodCrestAndLanterns(g, isLod1);

    const bellGrid = buildRallyBellGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(bellGrid, BELL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.54,
        metalness: 0.44,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachKineticChild(
        handle,
        BELL_NODE,
        bellGrid,
        [wx(BELL_X), wy(BELL_PIVOT_Y), wz(BELL_Z)],
        +(-11.5 * VS).toFixed(5),
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
