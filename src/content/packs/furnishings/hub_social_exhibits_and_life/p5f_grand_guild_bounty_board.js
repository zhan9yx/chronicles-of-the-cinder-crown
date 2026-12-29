/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_grand_guild_bounty_board.js
 * Phase 5 (Wave P5B25) Hub Social Exhibit Furnishing Upgrade:
 * `c9_exh_grand_guild_bounty_board` (公会大悬赏榜 / Grand Guild Roofed Bounty Board).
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

export const entryId = 'c9_exh_grand_guild_bounty_board';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_grand_guild_bounty_board',
    name: '公会大悬赏榜',
    nameEn: 'Grand Guild Roofed Bounty Board',
    lore: '双坡蓝灰石板瓦雨檐冒险者公会大悬赏榜，条石底座承托包铁橡木大立柱，宽阔软木公告板密布红金蓝三阶火漆羊皮悬赏令与斜钉榜角的精钢短匕；檐下横梁正中嵌鎏金双剑盾牌公会徽记，下沿设领赏回执格与印泥匣，两侧悬微摆暖光铁艺玻璃提灯，昼夜皆可揭榜。',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    actionId: 'browse_guild_bounties',
    tags: Object.freeze(['furnishing', 'hub_social', 'exhibit', 'bulletin_board', 'bounty_board', 'c9']),
});

const VS = 0.025;
const GRID_W = 104;
const GRID_H = 104;
const GRID_D = 44;

// Exact occupied footprint envelope: X = 6..97 (2.30m), Z = 6..37 (0.80m)
const ENV_X0 = 6;
const ENV_X1 = 97;
const ENV_Z0 = 6;
const ENV_Z1 = 37;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 22.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LANTERN_NODE = 'bounty_board_hanging_lantern';

const PALETTE = Object.freeze({
    stoneDeep: 0x52565c,
    stoneMid: 0x6c7178,
    stoneLight: 0x878d96,
    oakDeep: 0x3a2416,
    oakDark: 0x543520,
    oakMid: 0x734a2d,
    oakWarm: 0x91613d,
    corkDark: 0x6b4b31,
    corkLight: 0x876242,
    slateDeep: 0x2d3845,
    slateMid: 0x405063,
    slateLight: 0x586b82,
    ridgeCopper: 0x4d736b,
    ironBlack: 0x21242b,
    ironMid: 0x383e4a,
    steelBlade: 0xcad4de,
    brassDark: 0x855e20,
    brassMid: 0xc29236,
    brassGold: 0xebc252,
    parchmentCream: 0xf2e6cc,
    parchmentAged: 0xdfd0ad,
    parchmentIvory: 0xf8f2e4,
    inkDark: 0x2b2420,
    waxCrimson: 0xc92626,
    waxGold: 0xe6b432,
    waxSapphire: 0x25599c,
    ribbonRed: 0xa31f24,
    amberCore: 0xffe178,
    amberWarm: 0xffae33,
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
    shortName: 'grand_guild_bounty_board',
    name: '公会大悬赏榜',
    nameEn: 'Grand Guild Roofed Bounty Board',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.15, y: 0, z: -0.4 }),
        max: Object.freeze({ x: 1.15, y: 2.52, z: 0.4 }),
    }),
    signals: Object.freeze(['exhibit', 'station', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'display_shelf',
    functionalSlotType: 'display_shelf',
    interactionType: 'browse_guild_bounties',
    wallAffinity: false,
    footprintW: 3,
    footprintD: 1,
    lightRadiusM: 5.2,
    surfaceTopY: wy(25),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(51.5), z: wz(27.5), hx: 0.72, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c9_exh_bounty_board_front',
            '前侧查阅公会悬赏榜工位',
            [wx(51.5), 0, wz(52)],
            [wx(51.5), wy(46), wz(34)],
            [wx(51.5), 0, wz(56)],
        ),
        makeSocket(
            'sock_c9_exh_bounty_board_lantern',
            '右檐微摆铁艺玻璃提灯',
            [wx(92), 0, wz(44)],
            [wx(92), wy(61), wz(26)],
            [wx(92), 0, wz(48)],
            LANTERN_NODE,
        ),
        makeSocket(
            'sock_c9_exh_bounty_board_light',
            '檐角双侧暖光铁艺提灯',
            [wx(11), 0, wz(44)],
            [wx(11), wy(61), wz(26)],
            [wx(11), 0, wz(48)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LANTERN_NODE,
        mode: 'wind',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.14,
        speed: 1.4,
        phase: 0,
        pivot: Object.freeze([wx(92.5), wy(55), wz(21.5)]),
        label: '右檐微摆暖光铁艺玻璃提灯',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'guild_bounty_browse_station',
            kind: 'station',
            domain: 'guild_bounties',
            socket: 'sock_c9_exh_bounty_board_front',
            at: Object.freeze([wx(51.5), wy(46), wz(26)]),
        }),
        Object.freeze({
            id: 'bounty_receipt_ledge_surface',
            kind: 'surface',
            socket: 'sock_c9_exh_bounty_board_front',
            at: Object.freeze([wx(51.5), wy(25), wz(27.5)]),
            clearanceM: Object.freeze([1.3, 0.25, 0.24]),
            accepts: Object.freeze(['bounty_slip', 'wax_seal', 'inkwell', 'coin_pouch']),
        }),
        Object.freeze({
            id: 'bounty_eave_lantern_control',
            kind: 'control',
            node: LANTERN_NODE,
            socket: 'sock_c9_exh_bounty_board_lantern',
            at: Object.freeze([wx(92.5), wy(61), wz(21.5)]),
        }),
        Object.freeze({
            id: 'bounty_board_lanterns_light',
            kind: 'light',
            socket: 'sock_c9_exh_bounty_board_light',
            at: Object.freeze([wx(11), wy(61), wz(21.5)]),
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

function setCell(g, x, y, z, surface, baseHex, matKey = undefined) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    if (matKey) {
        g.set(x, y, z, col, matKey);
    } else {
        g.set(x, y, z, col, surface);
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let z = az; z <= bz; z++) {
        for (let y = ay; y <= by; y++) {
            for (let x = ax; x <= bx; x++) {
                g.clear(x, y, z);
            }
        }
    }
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
// KINETIC CHILD: WIND-SWAYING WROUGHT-IRON GLASS EAVE LANTERN (RIGHT SIDE)
// =============================================================================

function buildHangingLanternGrid() {
    // 8 x 15 x 8 wrought-iron glass lantern with 4x5x4 warm emissive_glow core; localMinY === 0!
    const pw = 8;
    const ph = 15;
    const pd = 8;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Lower finial & lantern base saucer (y = 0..2)
    fillBox(pg, 3, 0, 3, 4, 1, 4, 'metal', PALETTE.ironBlack);
    fillBox(pg, 1, 2, 1, 6, 3, 6, 'metal', PALETTE.ironBlack);
    fillBox(pg, 2, 3, 2, 5, 3, 5, 'metal', PALETTE.brassDark);

    // 4x5x4 solid emissive_glow warm amber lantern core (x = 2..5, y = 4..8, z = 2..5)
    fillEmissiveBox(pg, 2, 4, 2, 5, 8, 5, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');

    // Four slender wrought-iron corner cage struts (open 360°!)
    for (const [rx, rz] of [[1, 1], [6, 1], [1, 6], [6, 6]]) {
        fillBox(pg, rx, 3, rz, rx, 9, rz, 'metal', PALETTE.ironBlack);
    }

    // Stepped iron pagoda lantern cap & brass suspension bail (y = 9..14)
    fillBox(pg, 0, 9, 0, 7, 10, 7, 'metal', PALETTE.ironMid);
    fillBox(pg, 1, 11, 1, 6, 11, 6, 'metal', PALETTE.ironBlack);
    fillBox(pg, 2, 12, 2, 5, 12, 5, 'metal', PALETTE.brassMid);
    fillBox(pg, 3, 13, 3, 4, 14, 4, 'metal', PALETTE.brassGold);

    return pg;
}

function attachSwayingLanternChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
    let minX = subGrid.dimX;
    let maxX = -1;
    let minZ = subGrid.dimZ;
    let maxZ = -1;
    for (let z = 0; z < subGrid.dimZ; z++) {
        for (let y = 0; y < subGrid.dimY; y++) {
            for (let x = 0; x < subGrid.dimX; x++) {
                if (subGrid.get(x, y, z) !== 0) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (z < minZ) minZ = z;
                    if (z > maxZ) maxZ = z;
                }
            }
        }
    }
    const occMidX = (minX + maxX + 1) * 0.5;
    const occMidZ = (minZ + maxZ + 1) * 0.5;
    const shiftX = Number(((pivotVoxelX + 0.5 - occMidX) * VS).toFixed(5));
    const shiftZ = Number(((pivotVoxelZ + 0.5 - occMidZ) * VS).toFixed(5));

    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.48,
        metalness: 0.58,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 0; i < pos.length; i += 3) {
                pos[i] -= shiftX;
                pos[i + 2] -= shiftZ;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.x = Number((buf.bounds.min.x - shiftX).toFixed(5));
            buf.bounds.max.x = Number((buf.bounds.max.x - shiftX).toFixed(5));
            buf.bounds.min.z = Number((buf.bounds.min.z - shiftZ).toFixed(5));
            buf.bounds.max.z = Number((buf.bounds.max.z - shiftZ).toFixed(5));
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
// REUSABLE BOUNTY POSTER & HERALDIC SHIELD SCULPTORS
// =============================================================================

function sculptBountyPoster(g, x0, y0, w, h, zFace, dirZ, paperHex, sealHex, hasIllustration = false) {
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    fillBox(g, x0, y0, zFace, x1, y1, zFace, 'silk', paperHex, 'fabric');
    // Brass tack at top center
    const mx = Math.floor((x0 + x1) * 0.5);
    setCell(g, mx, y1 - 1, zFace + dirZ, 'metal', PALETTE.brassGold);
    // Ink title bar & written bounty text lines
    if (w >= 7 && h >= 9) {
        fillBox(g, x0 + 2, y1 - 3, zFace, x1 - 2, y1 - 3, zFace, 'silk', PALETTE.inkDark, 'fabric');
        if (hasIllustration && h >= 13) {
            // Monster silhouette sketch box on major wanted poster
            fillBox(g, x0 + 2, y0 + 5, zFace, x1 - 2, y1 - 5, zFace, 'silk', PALETTE.parchmentAged, 'fabric');
            fillBox(g, x0 + 3, y0 + 6, zFace, x1 - 3, y1 - 6, zFace, 'silk', PALETTE.inkDark, 'fabric');
            setCell(g, mx, y0 + 8, zFace, 'glaze', PALETTE.waxCrimson);
        } else {
            for (let ly = y0 + 3; ly <= y1 - 5; ly += 2) {
                fillBox(g, x0 + 2, ly, zFace, x1 - 3, ly, zFace, 'silk', PALETTE.inkDark, 'fabric');
            }
        }
    }
    // Raised wax seal stamp at lower-right corner
    fillBox(g, x1 - 2, y0 + 1, zFace, x1 - 1, y0 + 2, zFace + dirZ, 'glaze', sealHex);
}

// =============================================================================
// MAIN GRAND GUILD BOUNTY BOARD BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // -------------------------------------------------------------------------
    // 1. CUT-STONE TWIN PLINTHS & GROUNDED CURB SILL (y = 0..12)
    // -------------------------------------------------------------------------
    // Left & right massive chamfered ashlar stone post plinths
    fillBox(g, 12, 0, 14, 25, 4, 29, 'ashlar', PALETTE.stoneDeep);
    fillBox(g, 13, 5, 15, 24, 11, 28, 'ashlar', PALETTE.stoneMid);
    fillBox(g, 14, 11, 16, 23, 12, 27, 'ashlar', PALETTE.stoneLight);

    fillBox(g, 78, 0, 14, 91, 4, 29, 'ashlar', PALETTE.stoneDeep);
    fillBox(g, 79, 5, 15, 90, 11, 28, 'ashlar', PALETTE.stoneMid);
    fillBox(g, 80, 11, 16, 89, 12, 27, 'ashlar', PALETTE.stoneLight);

    // Connecting cut-stone foundation curb between plinths (y = 0..5)
    fillBox(g, 26, 0, 17, 77, 4, 26, 'ashlar', PALETTE.stoneMid);
    fillBox(g, 26, 5, 18, 77, 5, 25, 'ashlar', PALETTE.stoneLight);

    // -------------------------------------------------------------------------
    // 2. TWIN IRON-BOUND HEAVY OAK POSTS & ROOF KNEE BRACES (y = 12..82)
    // -------------------------------------------------------------------------
    for (const [px0, px1] of [[15, 22], [81, 88]]) {
        fillBox(g, px0, 12, 18, px1, 79, 25, 'timber', PALETTE.oakMid);
        // Dark chamfered vertical edge trims
        fillBox(g, px0, 12, 18, px0, 79, 18, 'timber', PALETTE.oakDeep);
        fillBox(g, px1, 12, 18, px1, 79, 18, 'timber', PALETTE.oakDeep);
        fillBox(g, px0, 12, 25, px0, 79, 25, 'timber', PALETTE.oakDeep);
        fillBox(g, px1, 12, 25, px1, 79, 25, 'timber', PALETTE.oakDeep);
        // Riveted wrought-iron reinforcement collars along post height
        for (const by of [14, 34, 56, 74]) {
            fillBox(g, px0 - 1, by, 17, px1 + 1, by + 1, 26, 'metal', PALETTE.ironBlack);
            setCell(g, px0 + 2, by, 26, 'metal', PALETTE.brassMid);
            setCell(g, px1 - 2, by, 26, 'metal', PALETTE.brassMid);
        }
    }

    // Heavy horizontal oak main header beam & lower sill beam (x = 15..88)
    fillBox(g, 14, 68, 17, 89, 75, 26, 'timber', PALETTE.oakDark);
    fillBox(g, 14, 23, 18, 89, 27, 25, 'timber', PALETTE.oakDark);

    // Curved timber knee braces linking posts to roof eaves (front & back, left & right)
    for (let s = 0; s < 8; s++) {
        // Inner braces under header beam
        fillBox(g, 23 + s, 61 + s, 20, 24 + s, 62 + s, 23, 'timber', PALETTE.oakDeep);
        fillBox(g, 80 - s, 61 + s, 20, 79 - s, 62 + s, 23, 'timber', PALETTE.oakDeep);
    }

    // -------------------------------------------------------------------------
    // 3. WIDE DOUBLE-SIDED DARK-CORK BOUNTY BOARD, POSTERS & STABBED DAGGER (y = 27..68)
    // -------------------------------------------------------------------------
    // Outer oak molding surround & cork bulletin core
    fillBox(g, 23, 27, 19, 80, 68, 24, 'timber', PALETTE.oakWarm);
    fillBox(g, 25, 29, 20, 78, 66, 23, 'timber', PALETTE.corkDark);
    // Subtle cork board vertical plank seams
    for (let cx = 33; cx <= 71; cx += 12) {
        fillBox(g, cx, 29, 20, cx, 66, 23, 'timber', PALETTE.corkLight);
    }
    // Wrought-iron corner reinforcement plates on board frame
    for (const [bx, by] of [[23, 27], [77, 27], [23, 65], [77, 65]]) {
        fillBox(g, bx, by, 18, bx + 3, by + 3, 25, 'metal', PALETTE.ironBlack);
    }

    // FRONT FACE (+Z, z = 24): Staggered mosaic of 9 parchment bounty posters!
    // Top Row (y = 49..65)
    sculptBountyPoster(g, 27, 51, 11, 14, 24, 1, PALETTE.parchmentCream, PALETTE.waxCrimson, true);
    sculptBountyPoster(g, 40, 48, 12, 16, 24, 1, PALETTE.parchmentIvory, PALETTE.waxCrimson, true); // Center hero S-rank poster!
    sculptBountyPoster(g, 54, 52, 10, 13, 24, 1, PALETTE.parchmentAged, PALETTE.waxGold, false);
    sculptBountyPoster(g, 66, 50, 11, 14, 24, 1, PALETTE.parchmentCream, PALETTE.waxSapphire, true);

    // Bottom Row (y = 31..48)
    sculptBountyPoster(g, 26, 32, 10, 15, 24, 1, PALETTE.parchmentAged, PALETTE.waxGold, false);
    sculptBountyPoster(g, 38, 31, 10, 14, 24, 1, PALETTE.parchmentCream, PALETTE.waxSapphire, false);
    sculptBountyPoster(g, 50, 32, 12, 15, 24, 1, PALETTE.parchmentIvory, PALETTE.waxCrimson, true);
    sculptBountyPoster(g, 64, 31, 12, 15, 24, 1, PALETTE.parchmentAged, PALETTE.waxGold, false);

    // HERO DETAIL: Forged-steel adventurer's dagger stabbed diagonally into upper-right corner of center poster!
    // Blade enters board at (51, 61, 24) and projects diagonally outward & upward to (54, 65, 29)
    fillBox(g, 50, 61, 24, 51, 62, 26, 'metal', PALETTE.steelBlade);
    fillBox(g, 51, 62, 26, 52, 63, 27, 'metal', PALETTE.steelBlade);
    // Brass dagger crossguard
    fillBox(g, 50, 62, 27, 54, 64, 28, 'metal', PALETTE.brassGold);
    // Leather-wrapped dagger grip & brass pommel
    fillBox(g, 52, 63, 28, 53, 64, 30, 'silk', PALETTE.ribbonRed);
    fillBox(g, 53, 64, 30, 54, 65, 31, 'metal', PALETTE.brassGold);

    // REAR FACE (-Z, z = 19): Secondary guild town notices & oak cross-braces for 360° polish!
    sculptBountyPoster(g, 29, 44, 12, 15, 19, -1, PALETTE.parchmentAged, PALETTE.waxGold, false);
    sculptBountyPoster(g, 46, 42, 12, 16, 19, -1, PALETTE.parchmentCream, PALETTE.waxSapphire, true);
    sculptBountyPoster(g, 63, 45, 11, 14, 19, -1, PALETTE.parchmentIvory, PALETTE.waxCrimson, false);
    // Horizontal rear oak ledger rail
    fillBox(g, 25, 36, 19, 78, 38, 19, 'timber', PALETTE.oakDark);

    // -------------------------------------------------------------------------
    // 4. LOWER BOUNTY RECEIPT CUBBIES & WAX-SEAL INKPAD BOX (y = 15..27, z = 25..31)
    // -------------------------------------------------------------------------
    // Projecting oak receipt counter ledge (y = 24..25)
    fillBox(g, 23, 23, 25, 80, 25, 31, 'timber', PALETTE.oakWarm);
    fillBox(g, 23, 25, 31, 80, 25, 31, 'metal', PALETTE.brassMid);
    // Under-ledge 4-compartment wooden receipt cubby box (y = 15..22, z = 25..30)
    fillBox(g, 25, 15, 24, 78, 22, 30, 'timber', PALETTE.oakDark);
    for (const [cx0, cx1] of [[27, 37], [40, 50], [53, 63], [66, 76]]) {
        clearBox(g, cx0, 17, 26, cx1, 21, 30);
        // Rolled white bounty claim receipt slips tucked inside each cubby
        fillBox(g, cx0 + 1, 17, 26, cx0 + 4, 19, 29, 'silk', PALETTE.parchmentCream, 'fabric');
        fillBox(g, cx1 - 3, 17, 26, cx1 - 1, 18, 29, 'silk', PALETTE.parchmentAged, 'fabric');
    }
    // Red wax-seal inkpad box, brass guild stamp & stacked blank slips resting on counter top (y = 26..28)
    fillBox(g, 28, 26, 26, 35, 27, 30, 'timber', PALETTE.oakDeep);
    fillBox(g, 29, 27, 27, 34, 28, 29, 'glaze', PALETTE.waxCrimson);
    fillBox(g, 37, 26, 27, 39, 28, 29, 'metal', PALETTE.brassGold);
    fillBox(g, 66, 26, 26, 75, 27, 30, 'silk', PALETTE.parchmentIvory, 'fabric');

    // -------------------------------------------------------------------------
    // 5. GILDED CROSSED-SWORDS HERALDIC GUILD SHIELD CREST (CENTER UNDER EAVE, y = 67..81)
    // -------------------------------------------------------------------------
    // Diagonal crossed gilded steel longswords behind the shield (front z = 26, rear z = 17)
    for (let k = -7; k <= 7; k++) {
        fillBox(g, 51 + k, 74 + k, 26, 52 + k, 74 + k, 26, 'metal', Math.abs(k) >= 5 ? PALETTE.brassGold : PALETTE.steelBlade);
        fillBox(g, 51 + k, 74 - k, 26, 52 + k, 74 - k, 26, 'metal', Math.abs(k) >= 5 ? PALETTE.brassGold : PALETTE.steelBlade);
    }
    // Pointed heraldic guild shield mounted front-center (x = 46..57, y = 68..79, z = 27..28)
    for (let sy = 0; sy <= 10; sy++) {
        const halfW = sy < 4 ? Math.max(1, Math.floor(sy * 1.4) + 1) : 5;
        const y = 68 + sy;
        fillBox(g, 52 - halfW, y, 27, 51 + halfW, y, 28, 'metal', PALETTE.brassGold);
        if (halfW >= 2 && sy >= 2 && sy <= 8) {
            fillBox(g, 52 - halfW + 1, y, 28, 51 + halfW - 1, y, 28, 'silk', PALETTE.waxSapphire);
        }
    }
    // Golden guild star/cross on shield center
    fillBox(g, 51, 71, 28, 52, 76, 28, 'metal', PALETTE.brassGold);
    fillBox(g, 49, 73, 28, 54, 74, 28, 'metal', PALETTE.brassGold);
    // Rear bronze guild crest medallion on back header beam (z = 16)
    fillBox(g, 47, 69, 16, 56, 75, 16, 'metal', PALETTE.brassMid);
    fillBox(g, 49, 70, 16, 54, 74, 16, 'silk', PALETTE.ribbonRed);
    fillBox(g, 51, 71, 16, 52, 73, 16, 'metal', PALETTE.brassGold);

    // -------------------------------------------------------------------------
    // 6. DOUBLE-PITCHED BLUE-GREY SLATE TILE ROOF CANOPY (x = 6..97, y = 76..101, z = 6..37!)
    // -------------------------------------------------------------------------
    // Twin triangular timber gable infill walls at left (x = 15..22) and right (x = 81..88)
    // Plus overhanging pitched roof rafters & staggered blue-grey slate tiles (hitting ENV_X0..ENV_X1 & ENV_Z0..ENV_Z1!)
    const ridgeZ = 21.5;
    for (let dz = 0; dz <= 16; dz++) {
        const yRoof = 97 - Math.floor(dz * 1.15); // Slopes cleanly from y = 97 at ridge down to y = 78 at eave edge!
        const zFront = Math.min(ENV_Z1, Math.round(ridgeZ + dz));
        const zBack = Math.max(ENV_Z0, Math.round(ridgeZ - dz));

        // Timber soffit / roof deck underside
        fillBox(g, ENV_X0 + 1, yRoof - 1, zFront, ENV_X1 - 1, yRoof, zFront, 'timber', PALETTE.oakDark);
        fillBox(g, ENV_X0 + 1, yRoof - 1, zBack, ENV_X1 - 1, yRoof, zBack, 'timber', PALETTE.oakDark);

        // Overlapping blue-grey slate roof tiles on top surface
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const tilePattern = ((Math.floor(x / 4) + dz) % 3);
            const tileHex = tilePattern === 0
                ? PALETTE.slateLight
                : (tilePattern === 1 ? PALETTE.slateMid : PALETTE.slateDeep);
            // Carved oak bargeboards at extreme left & right gable ends
            if (x <= ENV_X0 + 1 || x >= ENV_X1 - 1) {
                fillBox(g, x, yRoof, zFront, x, yRoof + 1, zFront, 'timber', PALETTE.oakWarm);
                fillBox(g, x, yRoof, zBack, x, yRoof + 1, zBack, 'timber', PALETTE.oakWarm);
            } else {
                fillBox(g, x, yRoof + 1, zFront, x, yRoof + 2, zFront, 'tile', tileHex);
                fillBox(g, x, yRoof + 1, zBack, x, yRoof + 2, zBack, 'tile', tileHex);
            }
        }

        // Solid oak gable end walls beneath the roof slope (x = 16..21 and x = 82..87)
        if (dz <= 11) {
            fillBox(g, 16, 76, zBack, 21, yRoof - 1, zFront, 'timber', PALETTE.oakMid);
            fillBox(g, 82, 76, zBack, 87, yRoof - 1, zFront, 'timber', PALETTE.oakMid);
        }
    }

    // Verdigris-copper roof ridge crest & twin finial spires (y = 98..102)
    fillBox(g, ENV_X0, 99, 20, ENV_X1, 100, 23, 'metal', PALETTE.ridgeCopper);
    fillBox(g, ENV_X0 + 2, 100, 21, ENV_X1 - 2, 101, 22, 'metal', PALETTE.brassMid);
    fillBox(g, ENV_X0 + 1, 101, 21, ENV_X0 + 2, 103, 22, 'metal', PALETTE.brassGold);
    fillBox(g, ENV_X1 - 2, 101, 21, ENV_X1 - 1, 103, 22, 'metal', PALETTE.brassGold);

    // -------------------------------------------------------------------------
    // 7. WROUGHT-IRON EAVE BRACKETS, LEFT HANGING LANTERN & UNDER-EAVE BOARD SCONCES (360° NIGHT GLOW!)
    // -------------------------------------------------------------------------
    // Left wrought-iron lantern arm (x = 9..15, y = 70..72, z = 21..22)
    fillBox(g, 9, 71, 21, 15, 72, 22, 'metal', PALETTE.ironBlack);
    fillBox(g, 12, 68, 21, 14, 70, 22, 'metal', PALETTE.ironMid);
    // Left static wrought-iron glass lantern hanging from bracket (x = 8..14, y = 55..70, z = 18..24)
    fillBox(g, 10, 69, 21, 12, 71, 22, 'metal', PALETTE.brassGold);
    fillBox(g, 8, 65, 18, 14, 67, 24, 'metal', PALETTE.ironMid);
    fillBox(g, 9, 68, 19, 13, 68, 23, 'metal', PALETTE.ironBlack);
    // 3x5x3 solid emissive_glow warm amber lantern core on left eave (x = 10..12, y = 59..64, z = 20..22)
    fillEmissiveBox(g, 10, 59, 20, 12, 64, 22, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
    for (const [rx, rz] of [[9, 19], [13, 19], [9, 23], [13, 23]]) {
        fillBox(g, rx, 58, rz, rx, 65, rz, 'metal', PALETTE.ironBlack);
    }
    fillBox(g, 9, 57, 19, 13, 58, 23, 'metal', PALETTE.ironBlack);
    fillBox(g, 10, 55, 20, 12, 56, 22, 'metal', PALETTE.ironBlack);

    // Right wrought-iron lantern arm (supports the wind-swaying kinetic lantern at x = 92.5, y = 55..70!)
    fillBox(g, 88, 71, 21, 94, 72, 22, 'metal', PALETTE.ironBlack);
    fillBox(g, 89, 68, 21, 91, 70, 22, 'metal', PALETTE.ironMid);
    fillBox(g, 92, 69, 21, 93, 71, 22, 'metal', PALETTE.brassGold);

    // Front & Rear under-eave warm brass floodlight sconces illuminating both faces of the notice board!
    for (const sz of [14, 28]) {
        const dir = sz > 21 ? 1 : -1;
        // Brass mounting hood attached to roof underside
        fillBox(g, 33, 76, sz - 1, 37, 78, sz + 1, 'metal', PALETTE.brassDark);
        fillBox(g, 66, 76, sz - 1, 70, 78, sz + 1, 'metal', PALETTE.brassDark);
        // 3x3x3 warm emissive_glow cores bathing front & back posters
        fillEmissiveBox(g, 34, 73, sz - 1, 36, 75, sz + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
        fillEmissiveBox(g, 67, 73, sz - 1, 69, 75, sz + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
        // Tiny brass shade lip
        fillBox(g, 34, 76, sz + dir, 36, 76, sz + dir, 'metal', PALETTE.brassGold);
        fillBox(g, 67, 76, sz + dir, 69, 76, sz + dir, 'metal', PALETTE.brassGold);
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const lanternGrid = buildHangingLanternGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lanternGrid, LANTERN_NODE);

    // 4 translucent warm-amber lantern glass panes framing the left static iron eave lantern
    const lCx = wx(11);
    const lCy = wy(61.5);
    const lCz = wz(21);
    const pW = Number((4.0 * VS).toFixed(4));
    const pH = Number((5.2 * VS).toFixed(4));
    const pOff = Number((2.1 * VS).toFixed(4));

    const glassPanes = [
        {
            position: [lCx, lCy, Number((lCz + pOff).toFixed(4))],
            size: [pW, pH],
            rotation: [0, 0, 0],
            tint: 0xffe4a0,
            opacity: 0.34,
        },
        {
            position: [lCx, lCy, Number((lCz - pOff).toFixed(4))],
            size: [pW, pH],
            rotation: [0, Math.PI, 0],
            tint: 0xffe4a0,
            opacity: 0.34,
        },
        {
            position: [Number((lCx + pOff).toFixed(4)), lCy, lCz],
            size: [pW, pH],
            rotation: [0, Math.PI * 0.5, 0],
            tint: 0xffe4a0,
            opacity: 0.34,
        },
        {
            position: [Number((lCx - pOff).toFixed(4)), lCy, lCz],
            size: [pW, pH],
            rotation: [0, -Math.PI * 0.5, 0],
            tint: 0xffe4a0,
            opacity: 0.34,
        },
    ];

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.68,
        metalness: 0.26,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Wind-swaying wrought-iron lantern hanging beneath right eave bracket (x=92.5, y=55, z=21.5; local center 3.5, 3.5)
    attachSwayingLanternChild(handle, LANTERN_NODE, lanternGrid, [wx(92.5), wy(55), wz(21.5)], 3.5, 3.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
