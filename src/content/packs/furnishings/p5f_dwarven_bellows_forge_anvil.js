/**
 * @file src/content/packs/furnishings/p5f_dwarven_bellows_forge_anvil.js
 * Phase 5 (Wave P5B08) Pure-Hard-Voxel Furnishing Upgrade:
 * `c1_furn_dwarven_bellows_forge_anvil` (铜砧双风箱锻造铁砧台 / Copperanvil Twin-Bellows Smithing Forge and Anvil).
 * Pack: `pack_c1_furnishings_interior_fixtures`.
 *
 * Pure deterministic hard-voxel dwarven smithing forge & anvil workstation:
 * - Chamfered dark basalt fireproof hearth apron grounded strictly at y = 0
 * - Rear black basalt stone forge hearth, under-hearth coal bunker, copper-strapped smoke hood, and glowing ember bed
 * - Left riveted copper tuyere blast nozzle, twin-chamber pleated leather bellows, and kinetic rocker pump arm
 * - Front iron-banded oak stump carrying a twin-horn heavy steel anvil, glowing forged billet, and cross-peen hammer
 * - Right carved bluestone quenching trough (solid micro-voxel basin surface) and wrought-iron tongs & hammer rack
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
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_dwarven_bellows_forge_anvil';
export const ASSET_ID = entryId;
export const ITEM_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c1_furn_dwarven_bellows_forge_anvil',
    name: '铜砧双风箱锻造铁砧台',
    nameEn: 'Copperanvil Twin-Bellows Smithing Forge and Anvil',
    lore: '铺设倒角黑玄武岩防火地台的矮人锻造工位，铆铜铁箍老橡木墩上安放双角重型精钢铁砧与炽热铁坯，后侧石砌锻炉连接红铜风嘴、双室皮囊手压风箱与青石淬火槽。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'workbench_anvil',
    interactionActionId: 'forge_at_anvil',
    tags: Object.freeze(['furnishing', 'workbench_anvil', 'forge', 'anvil', 'bellows', 'commonwealth_copperanvil']),
});

const VS = 0.018;
const GRID_W = 128;
const GRID_H = 112;
const GRID_D = 88;

// Exact occupied footprint envelope: X = 6..121 (2.088m), Z = 6..81 (1.368m)
const ENV_X0 = 6;
const ENV_X1 = 121;
const ENV_Z0 = 6;
const ENV_Z1 = 81;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 64.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 44.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const BELLOWS_LEVER_NODE = 'forge_bellows_pump_lever';

const PALETTE = Object.freeze({
    basaltDeep: 0x1f2329,
    basaltMid: 0x343b45,
    basaltLight: 0x4e5764,
    bluestone: 0x44525e,
    bluestoneLight: 0x627382,
    firebrick: 0x6b2f26,
    sootBlack: 0x15181c,
    ironDark: 0x262b33,
    anvilSteel: 0x7e8a99,
    steelBright: 0xc3cfde,
    copperDark: 0x7d3f26,
    copperBright: 0xc96c3e,
    brassGold: 0xd6a542,
    oakDark: 0x472d1b,
    oakMid: 0x734a2d,
    oakEndgrain: 0x9c6d45,
    leatherOxblood: 0x5e2920,
    leatherMid: 0x7a3b2a,
    quenchDeep: 0x1e4a5c,
    quenchRipple: 0x3c7d94,
    quenchEdge: 0x67a6ba,
    emberCrimson: 0xd93814,
    emberOrange: 0xff7b1c,
    emberGold: 0xffcf4a,
    billetWhiteHot: 0xfff2a6,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_BASALT_DEEP = paint('ashlar', PALETTE.basaltDeep);
const P_BASALT_MID = paint('ashlar', PALETTE.basaltMid);
const P_BASALT_LIGHT = paint('ashlar', PALETTE.basaltLight);
const P_BLUESTONE = paint('ashlar', PALETTE.bluestone);
const P_BLUESTONE_LIGHT = paint('ashlar', PALETTE.bluestoneLight);
const P_FIREBRICK = paint('ashlar', PALETTE.firebrick);
const P_SOOT = paint('ashlar', PALETTE.sootBlack);
const P_IRON_DARK = paint('metal', PALETTE.ironDark);
const P_ANVIL_STEEL = paint('metal', PALETTE.anvilSteel);
const P_STEEL_BRIGHT = paint('metal', PALETTE.steelBright);
const P_COPPER_DARK = paint('metal', PALETTE.copperDark);
const P_COPPER_BRIGHT = paint('metal', PALETTE.copperBright);
const P_BRASS = paint('metal', PALETTE.brassGold);
const P_OAK_DARK = paint('timber', PALETTE.oakDark);
const P_OAK_MID = paint('timber', PALETTE.oakMid);
const P_OAK_ENDGRAIN = paint('endgrain', PALETTE.oakEndgrain);
const P_LEATHER_DARK = paint('fur', PALETTE.leatherOxblood);
const P_LEATHER_MID = paint('fur', PALETTE.leatherMid);
const P_QUENCH_DEEP = paint('glaze', PALETTE.quenchDeep);
const P_QUENCH_RIPPLE = paint('glaze', PALETTE.quenchRipple);
const P_QUENCH_EDGE = paint('glaze', PALETTE.quenchEdge);
const P_EMBER_CRIMSON = paint('ashlar', PALETTE.emberCrimson);
const P_EMBER_ORANGE = paint('ashlar', PALETTE.emberOrange);
const P_EMBER_GOLD = paint('ashlar', PALETTE.emberGold);
const P_BILLET_HOT = paint('metal', PALETTE.billetWhiteHot);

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
    shortName: 'dwarven_bellows_forge_anvil',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'fire']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.044, y: 0, z: -0.684 }),
        max: Object.freeze({ x: 1.044, y: 1.908, z: 0.684 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'dwarven_bellows_forge_anvil',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'forge_at_anvil',
    surfaceTopY: wy(50),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(59), z: wz(61), hx: 0.24, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_forge_anvil_smith', '铁砧正面锻打操作位', [wx(59), 0, wz(86)], [wx(59), wy(50), wz(68)], [wx(59), 0, wz(90)]),
        makeSocket('sock_forge_anvil_surface', '重型双角铁砧工作面', [wx(59), 0, wz(84)], [wx(59), wy(50), wz(61)], [wx(59), 0, wz(88)]),
        makeSocket('sock_forge_hearth_fuel', '玄武岩锻炉炭膛添煤位', [wx(59), 0, wz(52)], [wx(59), wy(46), wz(34)], [wx(59), 0, wz(56)]),
        makeSocket('sock_forge_bellows_lever', '左侧双皮囊风箱压臂', [wx(16), 0, wz(64)], [wx(18), wy(52), wz(44)], [wx(16), 0, wz(68)], BELLOWS_LEVER_NODE),
        makeSocket('sock_forge_hearth_light', '锻炉炽热炭床热源位', [wx(59), 0, wz(52)], [wx(59), wy(48), wz(26)], [wx(59), 0, wz(56)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: BELLOWS_LEVER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        speed: 2.6,
        amplitude: 0.14,
        pivot: Object.freeze([wx(22), wy(52), wz(29)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'dwarven_forge_station',
            kind: 'station',
            domain: 'smithing',
            socket: 'sock_forge_anvil_smith',
            at: Object.freeze([wx(59), wy(50), wz(61)]),
        }),
        Object.freeze({
            id: 'anvil_work_surface',
            kind: 'surface',
            socket: 'sock_forge_anvil_surface',
            at: Object.freeze([wx(59), wy(50), wz(61)]),
            clearanceM: Object.freeze([0.48, 0.34, 0.24]),
            accepts: Object.freeze(['iron_ingot', 'steel_billet', 'smithing_hammer', 'smith_hammer', 'crafting_tool', 'copperanvil', 'mithril', 'tool']),
        }),
        Object.freeze({
            id: 'forge_coal_fuel',
            kind: 'fuel',
            socket: 'sock_forge_hearth_fuel',
            at: Object.freeze([wx(59), wy(46), wz(26)]),
            slots: 2,
            accepts: Object.freeze(['coal_chunk', 'charcoal_bundle', 'coke_briquette']),
        }),
        Object.freeze({
            id: 'control_bellows_lever',
            kind: 'control',
            socket: 'sock_forge_bellows_lever',
            node: BELLOWS_LEVER_NODE,
            at: Object.freeze([wx(22), wy(52), wz(29)]),
        }),
        Object.freeze({
            id: 'light_forge_hearth',
            kind: 'light',
            socket: 'sock_forge_hearth_light',
            at: Object.freeze([wx(59), wy(48), wz(26)]),
        }),
    ]),
});

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'stone') {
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
// KINETIC CHILD: BELLOWS ROCKER PUMP LEVER ARM (mode: 'oscillate', axis: [0,0,1])
// =============================================================================

function buildBellowsLeverGrid() {
    // 28x14x8 subgrid: forged iron rocker beam, brass pivot collar, rear iron counterweight, front oak pump handle
    const sx = 28;
    const sy = 14;
    const sz = 8;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });

    // Central brass & iron pivot yoke (x = 12..16, y = 6..10, z = 2..5)
    paintBox(sub, 12, 6, 1, 16, 10, 6, P_COPPER_BRIGHT, 'metal');
    paintBox(sub, 13, 7, 0, 15, 9, 7, P_BRASS, 'metal');

    // Main sloping forged-iron rocker arm extending left (handle) and right (bellows pull link)
    for (let x = 2; x <= 25; x++) {
        const yMid = Math.round(8 + (x - 14) * 0.18);
        paintBox(sub, x, yMid - 1, 3, x, yMid + 1, 4, P_IRON_DARK, 'metal');
    }
    // Left turned oak pull-handle grip with brass end cap (x = 0..5, y = 4..7)
    paintBox(sub, 0, 4, 2, 5, 7, 5, P_OAK_MID, 'wood');
    paintBox(sub, 0, 5, 2, 1, 6, 5, P_BRASS, 'metal');
    // Right iron drop-link & copper clevis connecting down toward bellows upper board (x = 22..26, y = 0..11)
    paintBox(sub, 23, 0, 3, 25, 11, 4, P_IRON_DARK, 'metal');
    paintBox(sub, 22, 0, 2, 26, 2, 5, P_COPPER_DARK, 'metal');
    // Counterweight iron block near right end (x = 24..27, y = 9..13)
    paintBox(sub, 24, 9, 2, 27, 13, 5, P_IRON_DARK, 'metal');
    paintBox(sub, 25, 10, 2, 26, 12, 5, P_COPPER_BRIGHT, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.48,
        metalness: 0.62,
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

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. CHAMFERED BLACK BASALT FIREPROOF HEARTH APRON (Y = 0..4, FULL ENVELOPE)
    // =========================================================================
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 3, ENV_Z1, P_BASALT_DEEP, 'stone');
    paintBox(g, ENV_X0 + 2, 4, ENV_Z0 + 2, ENV_X1 - 2, 4, ENV_Z1 - 2, P_BASALT_MID, 'stone');
    // Dressed dwarven flagstone paving seams & copper corner bumper plates
    for (let x = ENV_X0 + 4; x <= ENV_X1 - 4; x += 12) {
        paintBox(g, x, 4, ENV_Z0 + 2, x, 4, ENV_Z1 - 2, P_BASALT_DEEP, 'stone');
    }
    for (let z = ENV_Z0 + 4; z <= ENV_Z1 - 4; z += 12) {
        paintBox(g, ENV_X0 + 2, 4, z, ENV_X1 - 2, 4, z, P_BASALT_DEEP, 'stone');
    }
    for (const [cx, cz] of [[ENV_X0, ENV_Z0], [ENV_X1 - 4, ENV_Z0], [ENV_X0, ENV_Z1 - 4], [ENV_X1 - 4, ENV_Z1 - 4]]) {
        paintBox(g, cx, 0, cz, cx + 4, 4, cz + 4, P_COPPER_DARK, 'metal');
        paintBox(g, cx + 1, 4, cz + 1, cx + 3, 4, cz + 3, P_BRASS, 'metal');
    }

    // =========================================================================
    // 2. BLACK BASALT DWARVEN FORGE HEARTH, COAL BUNKER, EMBER BED & SMOKE HOOD
    // =========================================================================
    // Solid dressed basalt hearth base (X = 36..82, Z = 10..42, Y = 4..42)
    paintBox(g, 36, 4, 10, 82, 41, 42, P_BASALT_MID, 'stone');
    // Battered lower stone plinth & carved ashlar corner quoins
    paintBox(g, 34, 4, 9, 84, 10, 43, P_BASALT_DEEP, 'stone');
    for (const qx of [36, 79]) {
        for (const qz of [10, 39]) {
            for (let y = 10; y <= 40; y += 6) {
                paintBox(g, qx, y, qz, qx + 3, y + 3, qz + 3, P_BASALT_LIGHT, 'stone');
            }
        }
    }
    // Riveted copper hearth collar band at table rim (Y = 38..42)
    paintBox(g, 35, 39, 9, 83, 42, 43, P_BASALT_DEEP, 'stone');
    paintBox(g, 35, 40, 9, 83, 41, 9, P_COPPER_DARK, 'metal');
    paintBox(g, 35, 40, 43, 83, 41, 43, P_COPPER_DARK, 'metal');
    paintBox(g, 35, 40, 9, 35, 41, 43, P_COPPER_DARK, 'metal');
    paintBox(g, 83, 40, 9, 83, 41, 43, P_COPPER_DARK, 'metal');
    for (let x = 37; x <= 81; x += 4) {
        g.set(x, 41, 43, P_BRASS(x, 41, 43), 'metal');
        g.set(x, 41, 9, P_BRASS(x, 41, 9), 'metal');
    }

    // Front arched under-hearth coal bunker (X = 46..72, Z = 26..42, Y = 5..26)
    clearBox(g, 46, 5, 24, 72, 22, 42);
    for (let x = 46; x <= 72; x++) {
        const dx = (x - 59) / 13;
        const archH = Math.round(22 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 6);
        clearBox(g, x, 22, 24, x, archH, 42);
        // Copper arch voussoir rim
        paintBox(g, x, archH + 1, 41, x, archH + 2, 42, P_COPPER_BRIGHT, 'metal');
    }
    // Heaped coal pile inside the under-hearth bunker
    for (let x = 47; x <= 71; x++) {
        for (let z = 25; z <= 40; z++) {
            const d = Math.hypot((x - 59) / 13, (z - 31) / 10);
            const h = Math.round(5 + Math.max(0, 1 - d * d) * 11 + ((x * 5 + z * 3) & 1));
            for (let y = 5; y <= h; y++) {
                g.set(x, y, z, P_SOOT(x, y, z), 'stone');
            }
        }
    }

    // Refractory firebrick hearth pan (X = 40..78, Z = 13..39, Y = 40..44)
    paintBox(g, 40, 40, 13, 78, 43, 39, P_FIREBRICK, 'stone');
    clearBox(g, 43, 42, 16, 75, 43, 37);

    // BRIGHT GLOWING FORGE EMBER & CHARCOAL BED (Y = 43..52, visible Front, Back, AND Side +90°!)
    for (let x = 43; x <= 75; x++) {
        for (let z = 16; z <= 37; z++) {
            const dx = (x - 59) / 16;
            const dz = (z - 26.5) / 10.5;
            const core = Math.max(0, 1 - (dx * dx * 0.78 + dz * dz * 0.78));
            const moundY = Math.round(44 + core * 8 + ((x * 7 + z * 11) % 2));
            for (let y = 43; y <= moundY; y++) {
                const isPeak = core > 0.58 && y >= moundY - 2;
                const isMid = core > 0.25 && y >= moundY - 2;
                const painter = isPeak ? P_EMBER_GOLD : (isMid ? P_EMBER_ORANGE : P_EMBER_CRIMSON);
                g.set(x, y, z, painter(x, y, z), 'emissive_glow');
            }
        }
    }
    // Glowing forged bar poking out of the coals toward the front-right
    paintBox(g, 62, 49, 32, 65, 51, 43, P_EMBER_GOLD, 'emissive_glow');
    paintBox(g, 63, 50, 39, 64, 51, 46, P_IRON_DARK, 'metal');

    // Four sturdy corner basalt & copper hood columns supporting the smoke hood (Y = 42..63)
    // Leaving wide open arches on Front (+Z), Left (-X), Right (+X), and a rear fire-draft window (-Z)!
    for (const [px, pz] of [[37, 11], [76, 11], [37, 36], [76, 36]]) {
        paintBox(g, px, 42, pz, px + 5, 63, pz + 5, P_BASALT_DEEP, 'stone');
        paintBox(g, px + 1, 44, pz + 1, px + 4, 61, pz + 4, P_BASALT_LIGHT, 'stone');
        paintBox(g, px, 51, pz, px + 5, 53, pz + 5, P_COPPER_BRIGHT, 'metal');
    }
    // Rear fireback wall with an arched glowing draft grate so Back 3/4 night view also shows bright forge embers
    paintBox(g, 42, 42, 11, 76, 63, 14, P_BASALT_MID, 'stone');
    clearBox(g, 51, 44, 11, 67, 54, 15);
    // Iron vertical grate bars across the rear fireback window + glowing ember backing
    for (let x = 53; x <= 65; x += 3) {
        paintBox(g, x, 44, 12, x, 54, 12, P_IRON_DARK, 'metal');
    }
    paintBox(g, 52, 44, 14, 66, 51, 15, P_EMBER_ORANGE, 'emissive_glow');

    // Tapered dwarven basalt & copper-strapped smoke hood (Y = 63..88)
    for (let y = 63; y <= 88; y++) {
        const t = (y - 63) / 25;
        const x0 = Math.round(36 + t * 13); // 36 -> 49
        const x1 = Math.round(82 - t * 13); // 82 -> 69
        const z0 = Math.round(10 + t * 7);  // 10 -> 17
        const z1 = Math.round(42 - t * 8);  // 42 -> 34
        paintBox(g, x0, y, z0, x1, y, z1, (y % 6 === 0) ? P_COPPER_DARK : P_BASALT_DEEP, (y % 6 === 0) ? 'metal' : 'stone');
        clearBox(g, x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
    }
    // Decorative brass-riveted copper hood brow fascia on front face (Y = 63..66, Z = 42..43)
    paintBox(g, 36, 63, 42, 82, 66, 43, P_COPPER_BRIGHT, 'metal');
    for (let x = 38; x <= 80; x += 4) {
        g.set(x, 65, 43, P_BRASS(x, 65, 43), 'metal');
    }

    // Upper square dwarven chimney stack (X = 49..69, Z = 17..34, Y = 88..106) with hollow flue
    paintBox(g, 49, 88, 17, 69, 104, 34, P_BASALT_MID, 'stone');
    paintBox(g, 47, 102, 15, 71, 106, 36, P_BASALT_DEEP, 'stone');
    paintBox(g, 48, 94, 16, 70, 96, 35, P_COPPER_DARK, 'metal');
    paintBox(g, 47, 105, 15, 71, 106, 36, P_COPPER_BRIGHT, 'metal');
    clearBox(g, 53, 88, 21, 65, 106, 30);

    // =========================================================================
    // 3. LEFT-FLANK RIVETED COPPER TUYERE & TWIN-CHAMBER LEATHER BELLOWS (X = 8..38)
    // =========================================================================
    // Grounded oak & iron bellows trestle frame (X = 11..32, Z = 16..42, Y = 4..55)
    for (const [lx, lz] of [[12, 17], [28, 17], [12, 39], [28, 39]]) {
        paintBox(g, lx, 4, lz, lx + 3, 28, lz + 3, P_OAK_DARK, 'wood');
        paintBox(g, lx - 1, 4, lz - 1, lx + 4, 7, lz + 4, P_IRON_DARK, 'metal');
    }
    paintBox(g, 12, 14, 18, 31, 16, 41, P_OAK_MID, 'wood');
    // Tall central bellows pivot yoke stanchions rising to Y = 54 to support the kinetic rocker lever
    paintBox(g, 20, 26, 17, 24, 54, 20, P_OAK_DARK, 'wood');
    paintBox(g, 20, 26, 38, 24, 54, 41, P_OAK_DARK, 'wood');
    paintBox(g, 21, 51, 20, 23, 53, 38, P_IRON_DARK, 'metal');

    // Riveted copper blast tuyere nozzle entering left hearth wall (X = 29..43, Y = 36..44, Z = 25..33)
    for (let x = 29; x <= 43; x++) {
        const rad = x < 34 ? 4.2 : 3.2;
        for (let y = 35; y <= 45; y++) {
            for (let z = 24; z <= 34; z++) {
                if (Math.hypot(y - 40, z - 29) <= rad) {
                    const isCollar = (x === 34 || x === 35 || x === 30);
                    g.set(x, y, z, (isCollar ? P_BRASS : P_COPPER_BRIGHT)(x, y, z), 'metal');
                }
            }
        }
    }

    // Twin-chamber pear-shaped oak & pleated oxblood-leather bellows (X = 10..33, Z = 18..40, Y = 24..46)
    for (let x = 10; x <= 32; x++) {
        const t = (x - 10) / 22; // 0 = wide back tail -> 1 = narrow nozzle front
        const halfZ = Math.round(10.5 - t * 6.5); // 10 -> 4
        const z0 = 29 - halfZ;
        const z1 = 29 + halfZ;
        // Bottom oak board (Y = 25..26), middle divider board (Y = 35..36), angled top oak board (Y = 44..45)
        paintBox(g, x, 25, z0, x, 26, z1, P_OAK_MID, 'wood');
        paintBox(g, x, 35, z0, x, 36, z1, P_OAK_DARK, 'wood');
        const yTop = Math.round(46 - t * 4);
        paintBox(g, x, yTop - 1, z0, x, yTop, z1, P_OAK_MID, 'wood');
        // Brass studs rimming the bellows boards
        if (x % 3 === 0) {
            g.set(x, yTop, z0, P_BRASS(x, yTop, z0), 'metal');
            g.set(x, yTop, z1, P_BRASS(x, yTop, z1), 'metal');
            g.set(x, 26, z0, P_BRASS(x, 26, z0), 'metal');
            g.set(x, 26, z1, P_BRASS(x, 26, z1), 'metal');
        }
        // Lower & upper pleated oxblood leather bellows chambers
        for (let y = 27; y <= yTop - 2; y++) {
            if (y === 35 || y === 36) continue;
            const pleatInset = (y % 2 === 0) ? 1 : 2;
            const lp = (y % 2 === 0) ? P_LEATHER_MID : P_LEATHER_DARK;
            paintBox(g, x, y, z0 + pleatInset, x, y, z1 - pleatInset, lp, 'wood');
        }
    }

    // =========================================================================
    // 4. FRONT IRON-BANDED OAK STUMP & TWIN-HORN HEAVY STEEL ANVIL (X = 44..74, Z = 50..72)
    // =========================================================================
    const ax = 59;
    const az = 61;
    // Cylindrical seasoned oak stump (Y = 4..34, radius 10.5) with twin iron hoops & brass rivets
    for (let y = 4; y <= 34; y++) {
        const isHoop = (y >= 10 && y <= 13) || (y >= 25 && y <= 28);
        const rad = y <= 7 ? 11.4 : (isHoop ? 10.9 : 10.3);
        for (let x = ax - 12; x <= ax + 12; x++) {
            for (let z = az - 12; z <= az + 12; z++) {
                const r = Math.hypot(x - ax, z - az);
                if (r <= rad) {
                    if (isHoop && r >= rad - 1.3) {
                        const isRivet = (y === 11 || y === 26) && (Math.abs(x - ax) <= 1 || Math.abs(z - az) <= 1);
                        g.set(x, y, z, (isRivet ? P_BRASS : P_IRON_DARK)(x, y, z), 'metal');
                    } else if (y === 34) {
                        g.set(x, y, z, P_OAK_ENDGRAIN(x, y, z), 'wood');
                    } else {
                        g.set(x, y, z, (r >= rad - 1.4 ? P_OAK_DARK : P_OAK_MID)(x, y, z), 'wood');
                    }
                }
            }
        }
    }
    // Four forged iron ground anchor cleats around the oak stump base (Y = 4..8)
    for (const [dx, dz] of [[-11, 0], [11, 0], [0, -11], [0, 11]]) {
        paintBox(g, ax + dx - 1, 4, az + dz - 1, ax + dx + 1, 8, az + dz + 1, P_IRON_DARK, 'metal');
    }

    // Twin-Horn Heavy Forged-Steel Dwarven Anvil (X = 43..75, Z = 54..68, Y = 35..50)
    // Splayed stepped anvil foot with copper inlay trim (Y = 35..38)
    paintBox(g, 50, 35, 54, 68, 37, 68, P_IRON_DARK, 'metal');
    paintBox(g, 52, 38, 56, 66, 39, 66, P_COPPER_DARK, 'metal');
    // Sculpted narrow steel waist (Y = 40..44)
    paintBox(g, 53, 40, 57, 65, 44, 65, P_ANVIL_STEEL, 'metal');
    // Broad flat mirror-ground steel working face (X = 51..67, Z = 55..67, Y = 45..50)
    paintBox(g, 51, 45, 55, 67, 49, 67, P_ANVIL_STEEL, 'metal');
    paintBox(g, 51, 50, 55, 67, 50, 67, P_STEEL_BRIGHT, 'metal');
    // Left conical round bick horn tapering to tip at X = 42 (Y = 45..50)
    for (let x = 42; x <= 51; x++) {
        const t = (x - 42) / 9;
        const rad = 1.1 + t * 4.1;
        for (let y = 44; y <= 50; y++) {
            for (let z = 56; z <= 66; z++) {
                if (Math.hypot((y - 48) * 1.15, z - az) <= rad) {
                    g.set(x, y, z, (y >= 49 ? P_STEEL_BRIGHT : P_ANVIL_STEEL)(x, y, z), 'metal');
                }
            }
        }
    }
    // Right pyramidal heel horn extending to X = 76 (Y = 46..50)
    for (let x = 67; x <= 76; x++) {
        const t = 1 - (x - 67) / 9;
        const hz = Math.max(1, Math.round(t * 5.2));
        const yBot = Math.round(45 + (1 - t) * 4);
        paintBox(g, x, yBot, az - hz, x, 50, az + hz, P_ANVIL_STEEL, 'metal');
        paintBox(g, x, 50, az - hz, x, 50, az + hz, P_STEEL_BRIGHT, 'metal');
    }
    // Square hardy hole & round pritchel hole punched into heel face
    clearBox(g, 65, 49, 60, 66, 50, 62);
    clearBox(g, 69, 49, 61, 69, 50, 61);

    // Glowing white-hot forged iron billet resting on the anvil face + cross-peen smithing hammer
    paintBox(g, 54, 51, 61, 63, 52, 63, P_EMBER_ORANGE, 'emissive_glow');
    paintBox(g, 56, 51, 61, 61, 52, 63, P_BILLET_HOT, 'emissive_glow');
    paintBox(g, 52, 51, 56, 57, 53, 58, P_IRON_DARK, 'metal'); // hammer head
    paintBox(g, 54, 51, 58, 55, 52, 66, P_OAK_MID, 'wood');   // hammer handle

    // =========================================================================
    // 5. RIGHT-FLANK BLUESTONE QUENCHING TROUGH (PURE HARD-VOXEL) & TOOL RACK
    // =========================================================================
    // Carved dwarven bluestone quenching trough (X = 88..117, Z = 16..46, Y = 4..36)
    paintBox(g, 88, 4, 16, 117, 36, 46, P_BLUESTONE, 'stone');
    // Stepped stone molding rim & copper corner clamps
    paintBox(g, 87, 33, 15, 118, 36, 47, P_BLUESTONE_LIGHT, 'stone');
    for (const [cx, cz] of [[87, 15], [116, 15], [87, 45], [116, 45]]) {
        paintBox(g, cx, 6, cz, cx + 2, 36, cz + 2, P_COPPER_DARK, 'metal');
        paintBox(g, cx, 34, cz, cx + 2, 36, cz + 2, P_BRASS, 'metal');
    }
    // Hollow stone basin interior down to Y = 12
    clearBox(g, 92, 12, 20, 113, 36, 42);
    // Solid deterministic hard-voxel quenching liquid surface at Y = 28..30 (zero fluid channels)
    for (let x = 92; x <= 113; x++) {
        for (let z = 20; z <= 42; z++) {
            const d = Math.hypot(x - 102.5, z - 31);
            const isRim = (x <= 93 || x >= 112 || z <= 21 || z >= 41);
            const isRipple = Math.abs(Math.sin(d * 0.75)) > 0.72;
            const painter = isRim ? P_QUENCH_EDGE : (isRipple ? P_QUENCH_RIPPLE : P_QUENCH_DEEP);
            paintBox(g, x, 12, z, x, 29, z, P_QUENCH_DEEP, 'stone');
            g.set(x, 30, z, painter(x, 30, z), 'stone');
        }
    }
    // Forged iron tongs resting across the front-left rim of the quenching trough
    paintBox(g, 90, 37, 36, 104, 38, 37, P_IRON_DARK, 'metal');
    paintBox(g, 90, 37, 39, 104, 38, 40, P_IRON_DARK, 'metal');
    paintBox(g, 96, 37, 36, 98, 38, 40, P_COPPER_BRIGHT, 'metal');

    // Wrought-iron smithing hammer & tongs rack (X = 88..116, Z = 54..74, Y = 4..58)
    paintBox(g, 90, 4, 56, 93, 56, 59, P_IRON_DARK, 'metal');
    paintBox(g, 111, 4, 56, 114, 56, 59, P_IRON_DARK, 'metal');
    paintBox(g, 89, 4, 54, 94, 7, 68, P_IRON_DARK, 'metal');
    paintBox(g, 110, 4, 54, 115, 7, 68, P_IRON_DARK, 'metal');
    // Crossbar shelf & copper finials
    paintBox(g, 89, 46, 55, 115, 49, 60, P_OAK_DARK, 'wood');
    paintBox(g, 89, 55, 56, 115, 58, 59, P_COPPER_BRIGHT, 'metal');
    // Hanging sledgehammer (X = 96), heavy fuller hammer (X = 102), and long forge tongs (X = 108)
    // Sledgehammer
    paintBox(g, 95, 22, 57, 97, 48, 58, P_OAK_MID, 'wood');
    paintBox(g, 93, 47, 55, 99, 51, 60, P_ANVIL_STEEL, 'metal');
    // Cross-peen hammer
    paintBox(g, 101, 26, 57, 103, 48, 58, P_OAK_MID, 'wood');
    paintBox(g, 100, 47, 56, 105, 50, 59, P_STEEL_BRIGHT, 'metal');
    // Long blacksmith tongs
    paintBox(g, 107, 16, 57, 109, 50, 58, P_IRON_DARK, 'metal');
    paintBox(g, 106, 42, 56, 110, 45, 59, P_COPPER_DARK, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const leverGrid = buildBellowsLeverGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(leverGrid, BELLOWS_LEVER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.58,
        metalness: 0.46,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic bellows rocker lever (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, BELLOWS_LEVER_NODE, leverGrid, [wx(22), wy(44), wz(29)], [wx(22), wy(52), wz(29)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
