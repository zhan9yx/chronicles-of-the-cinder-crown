/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_timber_livestock_pen.js
 * Phase 5 (Wave P5B16) Pure-Hard-Voxel Furnishing Upgrade:
 * `c6_home_timber_livestock_pen` (木栅畜栏 / Split-Oak Rail Livestock Paddock Pen).
 * Pack: `pack_c6_isekai_slow_life_homestead`.
 *
 * Pure deterministic hard-voxel homestead livestock paddock:
 * - Grounded packed-earth, gravel & scattered golden straw floor pad strictly at y = 0
 * - Split-oak rail perimeter fence with mossy post footings and a front double timber gate (right leaf kinetic `actuator` `rotate`)
 * - Rear-left sloped hay manger brimming with golden hay & orange carrots beneath a terracotta-shingled rain shelter
 * - Rear-right hollowed-log drinking trough (pure solid micro-voxel turquoise liquid surface) & pink mineral salt-lick stand
 * - Front-right tall corner post & shelter eave storm lanterns (`emissive_glow`) illuminating front, back, and side night angles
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

export const entryId = 'c6_home_timber_livestock_pen';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c6_home_timber_livestock_pen',
    name: '木栅畜栏',
    nameEn: 'Split-Oak Rail Livestock Paddock Pen',
    lore: '硬土砾石与散落金黄麦秸铺底的方形原木横栏畜栏，前设铁铰链对开木栅小门，内配斜坡干草胡萝卜食槽、挖空原木饮水槽、盐砖座与角柱暖光防风马灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'pet_bed',
    interactionActionId: 'tend_paddock_livestock',
    tags: Object.freeze(['homestead', 'ranch', 'livestock_pen', 'paddock', 'neutral_steppe_nomad_khanate']),
});

const VS = 0.018;
const GRID_W = 136;
const GRID_H = 88;
const GRID_D = 94;

// Exact occupied footprint envelope: X = 6..129 (2.232m), Z = 6..87 (1.476m)
const ENV_X0 = 6;
const ENV_X1 = 129;
const ENV_Z0 = 6;
const ENV_Z1 = 87;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 68.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 47.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const GATE_NODE = 'paddock_fence_gate_right';

const PALETTE = Object.freeze({
    earthDark: 0x54402e,
    earthMid: 0x735940,
    gravelStone: 0x827d75,
    strawGold: 0xdec052,
    strawDeep: 0xb59134,
    strawBright: 0xf2d974,
    mossPatch: 0x4d7038,
    oakBark: 0x452d1d,
    oakMid: 0x754e31,
    oakLight: 0x9e6e46,
    oakEndgrain: 0xb5865a,
    roofTileRed: 0x8f432e,
    roofTileDark: 0x6b3021,
    ironBlack: 0x22262e,
    brassMid: 0xc4953b,
    brassBright: 0xe8be58,
    saltPink: 0xe8c4bc,
    carrotOrange: 0xe86b24,
    carrotTop: 0x4b8736,
    troughDeep: 0x25697d,
    troughMid: 0x4297ad,
    troughFoam: 0x7cc5d6,
    lanternAmber: 0xffc852,
    lanternCore: 0xfff3ba,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_EARTH_DARK = paint('ashlar', PALETTE.earthDark);
const P_EARTH_MID = paint('ashlar', PALETTE.earthMid);
const P_GRAVEL = paint('ashlar', PALETTE.gravelStone);
const P_STRAW_GOLD = paint('thatch', PALETTE.strawGold);
const P_STRAW_DEEP = paint('thatch', PALETTE.strawDeep);
const P_STRAW_BRIGHT = paint('thatch', PALETTE.strawBright);
const P_MOSS = paint('ashlar', PALETTE.mossPatch);
const P_OAK_BARK = paint('timber', PALETTE.oakBark);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_OAK_LIGHT = paint('timber', PALETTE.oakLight);
const P_OAK_END = paint('endgrain', PALETTE.oakEndgrain);
const P_TILE_RED = paint('tile', PALETTE.roofTileRed);
const P_TILE_DARK = paint('tile', PALETTE.roofTileDark);
const P_IRON = paint('metal', PALETTE.ironBlack);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_SALT = paint('ashlar', PALETTE.saltPink);
const P_CARROT = paint('plaster', PALETTE.carrotOrange);
const P_CARROT_TOP = paint('ashlar', PALETTE.carrotTop);
const P_TROUGH_DEEP = paint('glaze', PALETTE.troughDeep);
const P_TROUGH_MID = paint('glaze', PALETTE.troughMid);
const P_TROUGH_FOAM = paint('glaze', PALETTE.troughFoam);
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
    shortName: 'timber_livestock_pen',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.116, y: 0, z: -0.738 }),
        max: Object.freeze({ x: 1.116, y: 1.512, z: 0.738 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'timber_livestock_pen',
    functionalSlotType: 'pet_bed',
    interactionType: 'tend_paddock_livestock',
    surfaceTopY: wy(30),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(34), z: wz(23), hx: 0.32, hz: 0.16 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_pen_tend_gate', '木栅畜栏前门照料位', [wx(68), 0, wz(94)], [wx(68), wy(30), wz(84)], [wx(68), 0, wz(100)]),
        makeSocket('sock_pen_hay_manger', '栏内斜坡干草胡萝卜食槽', [wx(34), 0, wz(42)], [wx(34), wy(28), wz(24)], [wx(34), 0, wz(48)]),
        makeSocket('sock_pen_gate_right', '前侧铁铰链木栅右门', [wx(78), 0, wz(94)], [wx(78), wy(28), wz(84)], [wx(78), 0, wz(100)], GATE_NODE),
        makeSocket('sock_pen_lantern', '畜栏角柱防风马灯', [wx(124), 0, wz(94)], [wx(124), wy(70), wz(83)], [wx(124), 0, wz(100)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: GATE_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 1.05,
        pivot: Object.freeze([wx(87), wy(26), wz(83)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'livestock_pen_station',
            kind: 'station',
            domain: 'ranching',
            socket: 'sock_pen_tend_gate',
            at: Object.freeze([wx(68), wy(30), wz(82)]),
        }),
        Object.freeze({
            id: 'hay_manger_surface',
            kind: 'surface',
            socket: 'sock_pen_hay_manger',
            at: Object.freeze([wx(34), wy(28), wz(24)]),
            clearanceM: Object.freeze([0.64, 0.3, 0.34]),
            accepts: Object.freeze(['hay_bundle', 'carrot_bunch', 'feed_bucket', 'wooden_bucket', 'herb_bundle']),
        }),
        Object.freeze({
            id: 'control_paddock_gate',
            kind: 'control',
            socket: 'sock_pen_gate_right',
            node: GATE_NODE,
            at: Object.freeze([wx(78), wy(28), wz(83)]),
        }),
        Object.freeze({
            id: 'light_barn_lantern',
            kind: 'light',
            socket: 'sock_pen_lantern',
            at: Object.freeze([wx(124), wy(70), wz(82)]),
        }),
    ]),
});

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'wood') {
    const fn = typeof painterOrHex === 'function' ? painterOrHex : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.set(x, y, z, fn ? fn(x, y, z) : painterOrHex, matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: RIGHT SWINGING TIMBER FENCE GATE (mode: 'actuator', travel: 'rotate')
// =============================================================================

function buildRightGateGrid() {
    // 18x38x4 subgrid: split-oak gate stiles, 3 horizontal rails, diagonal Z-brace, iron strap hinges & latch handle
    const sx = 18;
    const sy = 38;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    // Left (latch side) & right (hinge side) vertical stiles
    paintBox(sub, 0, 0, 1, 2, sy - 1, 2, P_OAK_MID, 'wood');
    paintBox(sub, sx - 3, 0, 1, sx - 1, sy - 1, 2, P_OAK_BARK, 'wood');
    // Three horizontal split-oak rails
    for (const ry of [4, 17, 30]) {
        paintBox(sub, 0, ry, 1, sx - 1, ry + 3, 2, P_OAK_LIGHT, 'wood');
    }
    // Diagonal Z-brace spanning from lower-right hinge corner up to upper-left latch corner
    for (let i = 0; i <= 15; i++) {
        const bx = sx - 2 - i;
        const by = Math.round(6 + (i / 15) * 25);
        paintBox(sub, bx, by, 1, Math.min(sx - 1, bx + 1), by + 2, 2, P_OAK_MID, 'wood');
    }
    // Twin forged-iron strap hinges on right hinge stile (x = 11..17)
    for (const hy of [6, 30]) {
        paintBox(sub, 10, hy, 0, sx - 1, hy + 2, 3, P_IRON, 'metal');
        sub.set(12, hy + 1, 3, P_BRASS_BRIGHT(12, hy + 1, 3), 'metal');
    }
    // Iron sliding latch bar & brass knob on left edge (x = 0..4, y = 20..22)
    paintBox(sub, 0, 20, 0, 4, 22, 3, P_IRON, 'metal');
    paintBox(sub, 1, 20, 3, 2, 22, 3, P_BRASS_BRIGHT, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.68,
        metalness: 0.22,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        buf.materialKey = nodeName;
        buf.name = nodeName;
    }
    const [px, py, pz] = worldPos;
    const childGroup = {
        isObject3D: true,
        isGroup: true,
        isBone: true,
        type: 'Group',
        name: nodeName,
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([...pivotLocal]),
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(0, 0, 0, 1),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
        userData: Object.freeze({
            kineticNode: nodeName,
            localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
        }),
    };
    if (!Array.isArray(handle.object3D.children)) {
        handle.object3D.children = [];
    }
    handle.object3D.children.push(childGroup);
    handle.object3D.getObjectByName = (name) => {
        if (name === handle.object3D.name) return handle.object3D;
        return handle.object3D.children.find((c) => c && c.name === name) || null;
    };
}

function drawStormLantern(g, lx, lyBot, lz) {
    // Brass & iron storm lantern (6x12x6) with bright 4x6x4 warm amber emissive_glow core
    paintBox(g, lx - 2, lyBot, lz - 2, lx + 3, lyBot + 1, lz + 3, P_IRON, 'metal');
    paintBox(g, lx - 2, lyBot + 9, lz - 2, lx + 3, lyBot + 10, lz + 3, P_BRASS_MID, 'metal');
    paintBox(g, lx - 1, lyBot + 11, lz - 1, lx + 2, lyBot + 12, lz + 2, P_IRON, 'metal');
    for (const [cx, cz] of [[lx - 2, lz - 2], [lx + 3, lz - 2], [lx - 2, lz + 3], [lx + 3, lz + 3]]) {
        paintBox(g, cx, lyBot + 2, cz, cx, lyBot + 8, cz, P_BRASS_BRIGHT, 'metal');
    }
    paintBox(g, lx - 1, lyBot + 2, lz - 1, lx + 2, lyBot + 8, lz + 2, P_LANTERN_AMBER, 'emissive_glow');
    paintBox(g, lx, lyBot + 3, lz, lx + 1, lyBot + 7, lz + 1, P_LANTERN_CORE, 'emissive_glow');
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. PACKED EARTH, GRAVEL & SCATTERED GOLDEN STRAW PADDOCK FLOOR (Y = 0..3)
    // =========================================================================
    for (let x = ENV_X0; x <= ENV_X1; x++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            paintBox(g, x, 0, z, x, 2, z, P_EARTH_DARK, 'stone');
            const h = ((x * 37 + z * 53) & 31);
            const inBeddingZone = (x >= 14 && x <= 74 && z >= 16 && z <= 70);
            let topPainter = P_EARTH_MID;
            if (inBeddingZone && h < 14) {
                topPainter = (h < 5) ? P_STRAW_BRIGHT : ((h < 10) ? P_STRAW_GOLD : P_STRAW_DEEP);
            } else if (h >= 27) {
                topPainter = P_GRAVEL;
            } else if ((x <= 12 || x >= 122 || z <= 12 || z >= 81) && h % 5 === 0) {
                topPainter = P_MOSS;
            }
            g.set(x, 3, z, topPainter(x, 3, z), 'stone');
        }
    }

    // =========================================================================
    // 2. SPLIT-OAK RAIL FENCE PERIMETER & LEFT GATE LEAF (Y = 3..52)
    // =========================================================================
    // Fence posts ringing X = 8..126, Z = 8..85 (leaving front gate opening X = 48..88)
    const posts = [
        [9, 9, 68], [46, 9, 68], [86, 9, 50], [122, 9, 50],
        [9, 46, 50], [122, 46, 50],
        [9, 81, 50], [46, 81, 52], [87, 81, 52], [122, 81, 82], // front-right post is tall lantern post!
    ];
    for (const [px, pz, ph] of posts) {
        paintBox(g, px, 3, pz, px + 4, ph, pz + 4, P_OAK_BARK, 'wood');
        paintBox(g, px + 1, ph, pz + 1, px + 3, ph, pz + 3, P_OAK_END, 'wood');
        // Mossy base collars hugging the grounded post feet
        paintBox(g, px - 1, 3, pz - 1, px + 5, 5, pz + 5, P_MOSS, 'stone');
        // Iron cap bands near top of gateposts
        if (ph >= 52 && ph <= 54) {
            paintBox(g, px, ph - 3, pz, px + 4, ph - 2, pz + 4, P_IRON, 'metal');
        }
    }

    // Three horizontal split-oak rail tiers around Back, Left, Right, and Front-flank walls
    for (const ry of [14, 28, 41]) {
        // Back wall (Z = 10..12, X = 12..123)
        paintBox(g, 12, ry, 10, 123, ry + 3, 12, P_OAK_MID, 'wood');
        // Left wall (X = 10..12, Z = 12..82)
        paintBox(g, 10, ry, 12, 12, ry + 3, 82, P_OAK_MID, 'wood');
        // Right wall (X = 123..125, Z = 12..82)
        paintBox(g, 123, ry, 12, 125, ry + 3, 82, P_OAK_MID, 'wood');
        // Front left flank (X = 12..47, Z = 82..84)
        paintBox(g, 12, ry, 82, 47, ry + 3, 84, P_OAK_MID, 'wood');
        // Front right flank (X = 90..123, Z = 82..84)
        paintBox(g, 90, ry, 82, 123, ry + 3, 84, P_OAK_MID, 'wood');
    }

    // Front-left static gate leaf (X = 51..68, Z = 82..84, Y = 10..47) paired with kinetic right leaf
    paintBox(g, 51, 10, 82, 53, 47, 83, P_OAK_BARK, 'wood');
    paintBox(g, 66, 10, 82, 68, 47, 83, P_OAK_MID, 'wood');
    for (const ry of [14, 27, 40]) {
        paintBox(g, 51, ry, 82, 68, ry + 3, 83, P_OAK_LIGHT, 'wood');
    }
    // Diagonal timber brace & iron strap hinges on left gate leaf
    for (let i = 0; i <= 15; i++) {
        const bx = 52 + i;
        const by = Math.round(16 + (i / 15) * 25);
        paintBox(g, bx, by, 82, Math.min(68, bx + 1), by + 2, 83, P_OAK_MID, 'wood');
    }
    for (const hy of [16, 40]) {
        paintBox(g, 49, hy, 81, 57, hy + 2, 84, P_IRON, 'metal');
        g.set(55, hy + 1, 84, P_BRASS_BRIGHT(55, hy + 1, 84), 'metal');
    }

    // =========================================================================
    // 3. REAR-LEFT SLOPED HAY MANGER (HAY + CARROTS) & TERRACOTTA RAIN SHELTER
    // =========================================================================
    // Two front shelter support posts at X = 11..14 and X = 48..51, Z = 32..35 (Y = 3..58)
    for (const sx of [11, 48]) {
        paintBox(g, sx, 3, 32, sx + 3, 58, 35, P_OAK_BARK, 'wood');
    }
    // Sloped terracotta-tile rain-shelter canopy over the hay manger (X = 8..58, Z = 8..37, Y = 56..74)
    for (let z = 8; z <= 37; z++) {
        const t = (z - 8) / 29; // high at back (Y = 72) -> sloping forward/down or vice versa: pitch high at front Z=37 (68) down to back Z=8 (58)
        const roofY = Math.round(72 - t * 14); // high at rear Z=8 (Y=72) -> low at front Z=37 (Y=58)
        paintBox(g, 9, roofY - 2, z, 57, roofY - 1, z, P_OAK_BARK, 'wood');
        for (let x = 8; x <= 58; x++) {
            const tileStripe = (Math.floor(x / 4) + Math.floor(z / 3)) % 2;
            const tp = tileStripe === 0 ? P_TILE_RED : P_TILE_DARK;
            g.set(x, roofY, z, tp(x, roofY, z), 'stone');
            if (x % 4 === 0) g.set(x, roofY + 1, z, P_TILE_RED(x, roofY + 1, z), 'stone');
        }
    }

    // Sloped timber hay manger / feed trough (X = 15..52, Z = 14..32, Y = 3..32)
    paintBox(g, 15, 3, 14, 52, 16, 30, P_OAK_MID, 'wood');
    clearBox(g, 17, 10, 16, 50, 16, 28);
    // Sloped hay-rack slats rising behind trough (Y = 16..34)
    for (let x = 16; x <= 51; x += 4) {
        for (let y = 16; y <= 33; y++) {
            const sz = Math.round(28 - ((y - 16) / 17) * 9);
            paintBox(g, x, y, sz, x + 1, y, sz + 1, P_OAK_LIGHT, 'wood');
        }
    }
    // Heaped golden hay inside manger & rack (Y = 11..34)
    for (let x = 17; x <= 50; x++) {
        for (let z = 16; z <= 28; z++) {
            const peakY = Math.round(22 + Math.sin(x * 0.25) * 4 + (28 - z) * 0.7);
            for (let y = 11; y <= peakY; y++) {
                const hp = ((x + y + z) % 3 === 0) ? P_STRAW_BRIGHT : (((x + y) % 2 === 0) ? P_STRAW_GOLD : P_STRAW_DEEP);
                g.set(x, y, z, hp(x, y, z), 'stone');
            }
        }
    }
    // Fresh bright orange carrots with leafy green tops tucked along the front manger ledge!
    for (const cx of [22, 31, 41, 46]) {
        paintBox(g, cx, 22, 26, cx + 4, 24, 29, P_CARROT, 'stone');
        paintBox(g, cx + 4, 23, 27, cx + 6, 25, 29, P_CARROT_TOP, 'stone');
    }

    // Twin twine-bound golden hay bales stacked in front-left corner (X = 16..36, Z = 48..72, Y = 3..24)
    paintBox(g, 16, 3, 52, 36, 15, 68, P_STRAW_GOLD, 'stone');
    paintBox(g, 21, 3, 52, 22, 15, 68, P_OAK_BARK, 'wood'); // twine band
    paintBox(g, 30, 3, 52, 31, 15, 68, P_OAK_BARK, 'wood'); // twine band
    paintBox(g, 18, 16, 54, 33, 24, 65, P_STRAW_BRIGHT, 'stone');
    paintBox(g, 25, 16, 54, 26, 24, 65, P_OAK_BARK, 'wood');

    // =========================================================================
    // 4. REAR-RIGHT HOLLOWED-LOG DRINKING TROUGH (SOLID TURQUOISE LIQUID) & SALT LICK
    // =========================================================================
    // Twin notched oak cradle chocks grounded at Y = 3..9
    paintBox(g, 83, 3, 17, 88, 9, 35, P_OAK_BARK, 'wood');
    paintBox(g, 111, 3, 17, 116, 9, 35, P_OAK_BARK, 'wood');
    // Carved hollowed-log oak drinking trough (X = 78..119, Z = 17..35, Y = 8..24)
    for (let x = 78; x <= 119; x++) {
        for (let y = 8; y <= 24; y++) {
            for (let z = 17; z <= 35; z++) {
                const r = Math.hypot(y - 23, z - 26);
                if (r <= 9.5) {
                    const isHoop = (x === 84 || x === 85 || x === 112 || x === 113);
                    g.set(x, y, z, (isHoop ? P_IRON : P_OAK_BARK)(x, y, z), isHoop ? 'metal' : 'wood');
                }
            }
        }
    }
    // Hollow out log interior cleanly with clearBox
    clearBox(g, 82, 14, 20, 115, 24, 32);
    // Pure deterministic hard-voxel clear turquoise drinking liquid surface (Y = 14..21, zero fluid channel!)
    for (let x = 82; x <= 115; x++) {
        for (let z = 20; z <= 32; z++) {
            const d = Math.hypot((x - 98.5) * 0.7, z - 26);
            const isRim = (x <= 83 || x >= 114 || z <= 21 || z >= 31);
            const isRipple = Math.abs(Math.sin(d * 0.85)) > 0.75;
            paintBox(g, x, 14, z, x, 20, z, P_TROUGH_DEEP, 'stone');
            g.set(x, 21, z, (isRim ? P_TROUGH_FOAM : (isRipple ? P_TROUGH_MID : P_TROUGH_DEEP))(x, 21, z), 'stone');
        }
    }

    // Pink mineral salt-lick block on a grounded oak stump stand (X = 104..116, Z = 46..58, Y = 3..21)
    paintBox(g, 105, 3, 47, 115, 13, 57, P_OAK_BARK, 'wood');
    paintBox(g, 107, 14, 49, 113, 21, 55, P_SALT, 'stone');

    // =========================================================================
    // 5. WARM FARM STORM LANTERNS (FRONT-RIGHT CORNER POST & SHELTER EAVE!)
    // =========================================================================
    // Forged-iron curved lantern bracket extending from tall front-right corner post (X = 122..126, Y = 78..83, Z = 81..85)
    paintBox(g, 115, 79, 82, 126, 81, 84, P_IRON, 'metal');
    paintBox(g, 115, 75, 82, 117, 79, 84, P_IRON, 'metal');
    // Main tall corner barn storm lantern (X = 114..119, Y = 63..75, Z = 80..85) — visible 360°!
    drawStormLantern(g, 116, 63, 82);

    // Secondary warm barn storm lantern suspended beneath the shelter front eave (X = 52..57, Y = 45..57, Z = 32..37)
    paintBox(g, 54, 56, 33, 55, 60, 35, P_IRON, 'metal');
    drawStormLantern(g, 54, 45, 34);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const rightGateGrid = buildRightGateGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(rightGateGrid, GATE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.18,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic right fence gate (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, GATE_NODE, rightGateGrid, [wx(78), wy(10), wz(82.5)], [wx(87), wy(26), wz(83)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
