/**
 * @file src/content/packs/furnishings/p5f_carved_guild_standing_signboard.js
 * Phase 5 (Wave P5B08) Furnishing Upgrade:
 * `c1_furn_carved_guild_standing_signboard` (双面浮雕立式商铺字号牌 / Double-Sided Carved Guild Standing Shop Signboard).
 * Pack: `pack_c1_furnishings_interior_fixtures`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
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

export const entryId = 'c1_furn_carved_guild_standing_signboard';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '双面浮雕立式商铺字号牌',
    nameEn: 'Double-Sided Carved Guild Standing Shop Signboard',
    lore: '阶梯青石底墩与锻铁铆钉锚座稳托胡桃木雕花双立柱与人字青瓦防雨小檐，檐下双盏暖光铁艺小宫灯映照铁链悬吊的绯红底嵌金双面浮雕齿轮麦穗天平商徽字号牌。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    tags: Object.freeze(['furnishing', 'decor', 'signboard', 'guild', 'shopfront', 'kingdom_morningstar', 'phase5']),
});

const VS = 0.016; // 16mm fine micro-voxel
const GRID_W = 84;  // 1.344m
const GRID_H = 128; // 2.048m
const GRID_D = 54;  // 0.864m

const ENV_X0 = 8;
const ENV_X1 = 75;
const ENV_Z0 = 6;
const ENV_Z1 = 47;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 42.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.0

const PIVOT_Y_VOX = 93;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));

const PLAQUE_NODE = 'guild_signboard_plaque';

const PAL = Object.freeze({
    stoneDeep: 0x3b424c,
    stoneDark: 0x4f5866,
    stoneMid: 0x677282,
    stoneLight: 0x8692a3,
    stoneMoss: 0x4b5e47,
    slateDeep: 0x2c3c4c,
    slateMid: 0x3f5469,
    slateLight: 0x577087,
    walnutDeep: 0x2f1d12,
    walnutDark: 0x472c1b,
    walnutMid: 0x633f27,
    walnutWarm: 0x805536,
    ironDeep: 0x1a1e26,
    ironMid: 0x323947,
    brassDark: 0x997024,
    brassBright: 0xd9ab45,
    goldLeaf: 0xf2c85b,
    crimsonDeep: 0x5e161b,
    crimsonField: 0x851e25,
    crimsonBright: 0xa32931,
    ivoryScroll: 0xdccaa4,
    scrollInk: 0x3b2618,
    lanternAmber: 0xffc65c,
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
    shortName: 'carved_guild_standing_signboard',
    packId: 'pack_c1_furnishings_interior_fixtures',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'furnishing',
    functionalSlotType: 'decor',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.98,
    purchaseCostGp: 58,
    requiresFrontAccessClearance: false,
    voxelSizeM: VS,
    signals: Object.freeze(['station']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'decor',
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_signboard_front',
            '正面商号浮雕牌观览位',
            [0, 0, 0.86],
            [0, 0, 0.56],
            [0, 0, 0.96],
        ),
        makeSocket(
            'sock_signboard_back',
            '背面商号浮雕牌观览位',
            [0, 0, -0.86],
            [0, 0, -0.56],
            [0, 0, -0.96],
        ),
        makeSocket(
            'sock_signboard_plaque_sway',
            '铁链悬挂字号牌摆动位',
            [0, 0, 0.86],
            [0, 1.05, 0.32],
            [0, 0, 0.96],
            PLAQUE_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: PLAQUE_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.08,
        speed: 1.15,
        phase: 0,
        pivot: Object.freeze([0, wy(PIVOT_Y_VOX), 0]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'guild_signboard_front_station',
            kind: 'station',
            domain: 'shop_signage',
            socket: 'sock_signboard_front',
            at: Object.freeze([0, 1.05, 0.42]),
        }),
        Object.freeze({
            id: 'guild_signboard_back_station',
            kind: 'station',
            domain: 'shop_signage',
            socket: 'sock_signboard_back',
            at: Object.freeze([0, 1.05, -0.42]),
        }),
        Object.freeze({
            id: 'control_guild_signboard_plaque',
            kind: 'control',
            socket: 'sock_signboard_plaque_sway',
            node: PLAQUE_NODE,
            at: Object.freeze([0, 1.05, 0]),
        }),
        Object.freeze({
            id: 'light_guild_signboard_lantern_left',
            kind: 'light',
            socket: 'sock_signboard_front',
            at: Object.freeze([wx(12), wy(85), 0]),
        }),
        Object.freeze({
            id: 'light_guild_signboard_lantern_right',
            kind: 'light',
            socket: 'sock_signboard_front',
            at: Object.freeze([wx(71), wy(85), 0]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC PAINT & VOXEL PRIMITIVES
// =============================================================================

const _paintCache = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _paintCache.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _paintCache.set(key, fn);
    }
    return fn(x, y, z);
}

function setVox(g, x, y, z, surface, hex, mat = 'timber') {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    g.set(x, y, z, evalPaint(surface, hex, x, y, z), mat);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, hexOrFn, mat = 'timber') {
    const lx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const lx1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ly0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const ly1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const lz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const lz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof hexOrFn === 'function';
    for (let y = ly0; y <= ly1; y++) {
        for (let z = lz0; z <= lz1; z++) {
            for (let x = lx0; x <= lx1; x++) {
                const c = isFn ? hexOrFn(x, y, z) : hexOrFn;
                if (c) g.set(x, y, z, evalPaint(surface, c, x, y, z), mat);
            }
        }
    }
}

function attachTopPivotedKineticChild(parentHandle, nodeName, childGrid, worldPos, worldPivot, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.68,
        metalness: 0.28,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    let maxLocalY = -Infinity;
    for (const b of rawBufs) {
        const pos = b?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
            if (pos[i] > maxLocalY) maxLocalY = pos[i];
        }
    }
    const shiftY = Number.isFinite(maxLocalY) ? maxLocalY : 0;

    const buffers = rawBufs.map((b) => {
        const oldPos = b.positions;
        const shiftedPos = new Float32Array(oldPos.length);
        for (let i = 0; i < oldPos.length; i += 3) {
            shiftedPos[i] = oldPos[i];
            shiftedPos[i + 1] = oldPos[i + 1] - shiftY;
            shiftedPos[i + 2] = oldPos[i + 2];
        }
        return {
            ...b,
            positions: shiftedPos,
            name: b.materialKey || b.name || 'timber',
        };
    });

    const node = {
        name: nodeName,
        isBone: true,
        position: new Vector3(worldPos[0], worldPos[1], worldPos[2]),
        pivot: [worldPivot[0], worldPivot[1], worldPivot[2]],
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
    };
    if (!Array.isArray(parentHandle.object3D.children)) parentHandle.object3D.children = [];
    parentHandle.object3D.children.push(node);
    return node;
}

// =============================================================================
// KINETIC CHILD: DOUBLE-SIDED CARVED WALNUT & GILDED EMBLEM SIGNBOARD PLAQUE
// =============================================================================

function buildHangingSignboardPlaqueGrid() {
    const cw = 40;
    const ch = 58;
    const cd = 12;
    const g = new VoxelCraftGrid(cw, ch, cd, { voxelSizeMeters: VS });

    // 1. Twin Forged Iron Suspension Chains (Y = 47..57) aligned to lintel hooks
    const chainXs = [6, 32];
    for (const cx of chainXs) {
        // Upper hook collar at y = 55..57
        paintBox(g, cx, 55, 5, cx + 1, 57, 6, 'metal', PAL.ironDeep, 'metal');
        // Alternating forged chain links (solidly connected, zero detached cells)
        for (let y = 47; y <= 54; y++) {
            const linkPhase = (y - 47) % 4;
            if (linkPhase === 0 || linkPhase === 1) {
                paintBox(g, cx, y, 5, cx + 1, y, 6, 'metal', PAL.ironMid, 'metal');
            } else {
                paintBox(g, cx, y, 4, cx + 1, y, 7, 'metal', PAL.ironDeep, 'metal');
            }
        }
        // Heavy iron suspension strap clasping top of signboard (Y = 42..47)
        paintBox(g, cx - 1, 42, 3, cx + 2, 46, 8, 'metal', PAL.ironDeep, 'metal');
        // Brass mounting rivets on front & back of strap
        setVox(g, cx, 44, 9, 'metal', PAL.brassBright, 'metal');
        setVox(g, cx + 1, 44, 9, 'metal', PAL.brassBright, 'metal');
        setVox(g, cx, 44, 2, 'metal', PAL.brassBright, 'metal');
        setVox(g, cx + 1, 44, 2, 'metal', PAL.brassBright, 'metal');
    }

    // 2. Sculpted Walnut Outer Frame & Crest Pediment (X = 2..37, Y = 3..46, Z = 3..8)
    paintBox(g, 2, 4, 3, 37, 45, 8, 'timber', (x, y, z) => {
        const isEdge = x <= 3 || x >= 36 || y <= 5 || y >= 44;
        if (isEdge) return PAL.walnutDeep;
        if (z === 3 || z === 8) return ((x + y) % 5 === 0 ? PAL.walnutMid : PAL.walnutDark);
        return PAL.walnutMid;
    }, 'wood');

    // Chamfered corners on signboard outer corners
    for (const cx of [2, 37]) {
        for (const cy of [4, 45]) {
            for (let z = 3; z <= 8; z++) g.clear(cx, cy, z);
        }
    }

    // Upper central arched pediment crest (X = 11..28, Y = 46..49)
    paintBox(g, 11, 46, 4, 28, 46, 7, 'timber', PAL.walnutDark, 'wood');
    paintBox(g, 14, 47, 4, 25, 47, 7, 'timber', PAL.walnutMid, 'wood');
    paintBox(g, 17, 48, 4, 22, 48, 7, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 19, 49, 5, 20, 50, 6, 'metal', PAL.goldLeaf, 'metal');

    // Lower sculpted ogee skirt & brass pendant drop (X = 10..29, Y = 0..3)
    paintBox(g, 10, 3, 4, 29, 3, 7, 'timber', PAL.walnutDark, 'wood');
    paintBox(g, 14, 2, 4, 25, 2, 7, 'timber', PAL.walnutDeep, 'wood');
    paintBox(g, 18, 0, 5, 21, 1, 6, 'metal', PAL.brassBright, 'metal');

    // Wrought-iron corner reinforcing L-brackets with brass rivets (4 corners, front & back)
    const corners = [
        [3, 5, 1, 1],
        [36, 5, -1, 1],
        [3, 44, 1, -1],
        [36, 44, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
        for (let i = 0; i <= 4; i++) {
            paintBox(g, cx + dx * i, cy, 2, cx + dx * i, cy + dy, 9, 'metal', PAL.ironDeep, 'metal');
            paintBox(g, cx, cy + dy * i, 2, cx + dx, cy + dy * i, 9, 'metal', PAL.ironDeep, 'metal');
        }
        setVox(g, cx + dx * 2, cy + dy, 9, 'metal', PAL.brassBright, 'metal');
        setVox(g, cx + dx * 2, cy + dy, 2, 'metal', PAL.brassBright, 'metal');
        setVox(g, cx + dx, cy + dy * 3, 9, 'metal', PAL.brassBright, 'metal');
        setVox(g, cx + dx, cy + dy * 3, 2, 'metal', PAL.brassBright, 'metal');
    }

    // 3. Recessed Crimson Lacquered Field Panel (X = 6..33, Y = 8..41, Z = 4..7)
    for (let y = 8; y <= 41; y++) {
        for (let x = 6; x <= 33; x++) {
            g.clear(x, y, 3);
            g.clear(x, y, 8);
            const isBorder = x === 6 || x === 33 || y === 8 || y === 41;
            const col = isBorder
                ? PAL.crimsonDeep
                : ((x + y) % 7 === 0 ? PAL.crimsonBright : PAL.crimsonField);
            for (let z = 4; z <= 7; z++) {
                setVox(g, x, y, z, 'glaze', col, 'wood');
            }
        }
    }

    // Gilded inner pinstripe moulding around crimson field (both faces Z = 3 and Z = 8)
    for (let x = 6; x <= 33; x++) {
        setVox(g, x, 8, 8, 'metal', PAL.goldLeaf, 'metal');
        setVox(g, x, 41, 8, 'metal', PAL.goldLeaf, 'metal');
        setVox(g, x, 8, 3, 'metal', PAL.goldLeaf, 'metal');
        setVox(g, x, 41, 3, 'metal', PAL.goldLeaf, 'metal');
    }
    for (let y = 8; y <= 41; y++) {
        setVox(g, 6, y, 8, 'metal', PAL.goldLeaf, 'metal');
        setVox(g, 33, y, 8, 'metal', PAL.goldLeaf, 'metal');
        setVox(g, 6, y, 3, 'metal', PAL.goldLeaf, 'metal');
        setVox(g, 33, y, 3, 'metal', PAL.goldLeaf, 'metal');
    }

    // 4. Double-Sided 3D Sculpted Gilded Guild Emblem (Front Z = 8..10, Back Z = 1..3)
    const stampRelief = (x, y, depth, surface, hex, mat = 'metal') => {
        for (let d = 0; d < depth; d++) {
            setVox(g, x, y, 8 + d, surface, hex, mat);
            setVox(g, x, y, 3 - d, surface, hex, mat);
        }
    };

    const emCx = 19.5;
    const emCy = 26.5;

    // 4a. Interlocking Gilded Gear Ring (radius 7.6..11.1 with 12 distinct teeth)
    for (let y = 14; y <= 39; y++) {
        for (let x = 7; x <= 32; x++) {
            const dx = x - emCx;
            const dy = y - emCy;
            const r = Math.hypot(dx, dy);
            const ang = Math.atan2(dy, dx);
            const toothWave = Math.cos(ang * 12);
            const inRing = r >= 7.6 && r <= 9.4;
            const inTooth = r > 9.4 && r <= 11.1 && toothWave > 0.35;
            if (inRing || inTooth) {
                const col = inTooth ? PAL.goldLeaf : PAL.brassBright;
                stampRelief(x, y, 2, 'metal', col, 'metal');
            }
        }
    }

    // 4b. Sculpted Merchant Balance Scale inside the Gear Ring
    for (let y = 19; y <= 34; y++) {
        stampRelief(19, y, 2, 'metal', PAL.goldLeaf, 'metal');
        stampRelief(20, y, 2, 'metal', PAL.goldLeaf, 'metal');
    }
    for (let x = 16; x <= 23; x++) {
        stampRelief(x, 19, 2, 'metal', PAL.brassDark, 'metal');
        if (x >= 17 && x <= 22) stampRelief(x, 20, 2, 'metal', PAL.brassBright, 'metal');
    }
    for (let x = 13; x <= 26; x++) {
        stampRelief(x, 32, 3, 'metal', PAL.goldLeaf, 'metal');
    }
    stampRelief(19, 35, 3, 'metal', PAL.goldLeaf, 'metal');
    stampRelief(20, 35, 3, 'metal', PAL.goldLeaf, 'metal');
    for (const px of [14, 25]) {
        for (let y = 26; y <= 31; y++) {
            stampRelief(px, y, 2, 'metal', PAL.brassBright, 'metal');
        }
        for (let ox = -2; ox <= 2; ox++) {
            stampRelief(px + ox, 25, 3, 'metal', PAL.goldLeaf, 'metal');
        }
        for (let ox = -1; ox <= 1; ox++) {
            stampRelief(px + ox, 24, 2, 'metal', PAL.brassDark, 'metal');
        }
    }

    // 4c. Flanking Twin Golden Wheat Ears
    for (let step = 0; step < 9; step++) {
        const wyPos = 18 + step * 2;
        const curve = Math.round(Math.sin((step / 8) * Math.PI) * 1.5);
        const lx = 9 - curve;
        stampRelief(lx, wyPos, 2, 'metal', PAL.goldLeaf, 'metal');
        stampRelief(lx - 1, wyPos + 1, 2, 'metal', PAL.brassBright, 'metal');
        stampRelief(lx + 1, wyPos + 1, 1, 'metal', PAL.goldLeaf, 'metal');
        const rx = 30 + curve;
        stampRelief(rx, wyPos, 2, 'metal', PAL.goldLeaf, 'metal');
        stampRelief(rx + 1, wyPos + 1, 2, 'metal', PAL.brassBright, 'metal');
        stampRelief(rx - 1, wyPos + 1, 1, 'metal', PAL.goldLeaf, 'metal');
    }

    // 4d. Lower Carved Ivory-Gold Guild Motto Ribbon Banner (X = 9..30, Y = 10..13)
    for (let y = 10; y <= 13; y++) {
        for (let x = 9; x <= 30; x++) {
            const isNotch = (y === 11 || y === 12) && x >= 11 && x <= 28 && (x % 3 !== 0);
            const col = isNotch ? PAL.scrollInk : PAL.ivoryScroll;
            stampRelief(x, y, isNotch ? 1 : 2, 'plaster', col, 'wood');
        }
    }
    for (const tx of [8, 31]) {
        stampRelief(tx, 10, 1, 'metal', PAL.brassDark, 'metal');
        stampRelief(tx, 12, 1, 'metal', PAL.brassDark, 'metal');
    }

    return g;
}

// =============================================================================
// ROOT STATIC FRAME: BLUESTONE PLINTH, WALNUT TWIN POSTS, GABLE ROOF & LANTERNS
// =============================================================================

function buildBaseFrameGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Stepped Bluestone Plinth Base (Y = 0..15, solidly grounded at Y = 0)
    paintBox(g, 8, 0, 11, 75, 5, 42, 'ashlar', (x, y, z) => {
        if (y === 0) return PAL.stoneDeep;
        const seamX = (x - 8) % 11 === 0;
        const seamZ = (z - 11) % 10 === 0;
        if (seamX || seamZ) return PAL.stoneDeep;
        if (y === 5 && (x === 8 || x === 75 || z === 11 || z === 42)) return PAL.stoneLight;
        if (y === 1 && ((x + z) % 13 === 0)) return PAL.stoneMoss;
        return ((x + y * 3 + z) % 9 === 0) ? PAL.stoneDark : PAL.stoneMid;
    }, 'stone');
    for (const cx of [8, 75]) {
        for (const cz of [11, 42]) {
            for (let y = 0; y <= 5; y++) g.clear(cx, y, cz);
        }
    }

    // Second stepped bluestone plinth tier (X = 11..72, Z = 14..39, Y = 6..10)
    paintBox(g, 11, 6, 14, 72, 10, 39, 'ashlar', (x, y, z) => {
        if (y === 10 && (x <= 12 || x >= 71 || z <= 15 || z >= 38)) return PAL.stoneLight;
        if ((x - 11) % 9 === 0 || (z - 14) % 8 === 0) return PAL.stoneDeep;
        return PAL.stoneMid;
    }, 'stone');

    // Central carved guild threshold keystone & brass milestone plate (X = 25..58, Z = 21..32, Y = 11..14)
    paintBox(g, 25, 11, 21, 58, 13, 32, 'ashlar', (x, y) =>
        (y === 13 ? PAL.stoneLight : PAL.stoneDark), 'stone');
    paintBox(g, 33, 14, 23, 50, 14, 30, 'metal', (x, y, z) =>
        (x === 33 || x === 50 || z === 23 || z === 30 ? PAL.brassDark : PAL.brassBright), 'metal');

    // Twin Bluestone Column Anchor Piers (Left X = 13..24, Right X = 59..70, Z = 18..35, Y = 11..15)
    for (const [px0, px1] of [[13, 24], [59, 70]]) {
        paintBox(g, px0, 11, 18, px1, 15, 35, 'ashlar', (x, y, z) =>
            (y === 15 ? PAL.stoneLight : ((x + z) % 7 === 0 ? PAL.stoneDeep : PAL.stoneDark)), 'stone');
    }

    // 2. Wrought-Iron Anchor Shoes, Rivets & Front/Back Knee-Braces (Y = 16..23)
    for (const [cx0, cx1] of [[16, 21], [62, 67]]) {
        paintBox(g, cx0 - 1, 16, 23, cx1 + 1, 22, 30, 'metal', PAL.ironDeep, 'metal');
        for (const by of [17, 20]) {
            for (const bx of [cx0, cx1]) {
                setVox(g, bx, by, 22, 'metal', PAL.brassBright, 'metal');
                setVox(g, bx, by, 31, 'metal', PAL.brassBright, 'metal');
            }
            for (const bz of [25, 28]) {
                setVox(g, cx0 - 2, by, bz, 'metal', PAL.brassBright, 'metal');
                setVox(g, cx1 + 2, by, bz, 'metal', PAL.brassBright, 'metal');
            }
        }
        // Forged iron front & back diagonal buttress braces anchoring columns to stone piers
        for (let step = 0; step <= 7; step++) {
            const by = 16 + step;
            const zFront = 34 - Math.floor(step * 0.65);
            const zBack = 19 + Math.floor(step * 0.65);
            paintBox(g, cx0 + 1, by, zFront - 1, cx1 - 1, by, zFront, 'metal', PAL.ironMid, 'metal');
            paintBox(g, cx0 + 1, by, zBack, cx1 - 1, by, zBack + 1, 'metal', PAL.ironMid, 'metal');
        }
        paintBox(g, cx0, 16, 19, cx1, 16, 34, 'metal', PAL.ironDeep, 'metal');
    }

    // 3. Twin Carved Fluted Walnut Posts (Left X = 16..21, Right X = 62..67, Z = 24..29, Y = 15..102)
    for (const [cx0, cx1] of [[16, 21], [62, 67]]) {
        paintBox(g, cx0, 15, 24, cx1, 102, 29, 'timber', (x, y, z) => {
            const onFaceZ = z === 24 || z === 29;
            const onFaceX = x === cx0 || x === cx1;
            if (y >= 28 && y <= 84) {
                if (onFaceZ && (x === cx0 + 2 || x === cx1 - 2)) return PAL.walnutDeep;
                if (onFaceX && (z === 26 || z === 27)) return PAL.walnutDeep;
            }
            return ((y + x) % 6 === 0) ? PAL.walnutWarm : PAL.walnutMid;
        }, 'wood');

        for (const [my0, my1] of [[24, 26], [86, 88], [98, 101]]) {
            paintBox(g, cx0 - 1, my0, 23, cx1 + 1, my1, 30, 'timber', PAL.walnutDark, 'wood');
        }
        paintBox(g, cx0 - 1, 26, 23, cx1 + 1, 26, 30, 'metal', PAL.brassBright, 'metal');
        paintBox(g, cx0 - 1, 88, 23, cx1 + 1, 88, 30, 'metal', PAL.brassBright, 'metal');
    }

    // Lower Carved Walnut Tie-Rail (X = 22..61, Y = 22..25, Z = 25..28)
    paintBox(g, 22, 22, 25, 61, 25, 28, 'timber', (x, y) =>
        (y === 25 ? PAL.walnutWarm : PAL.walnutDark), 'wood');
    for (let x = 25; x <= 58; x += 6) {
        setVox(g, x, 24, 24, 'metal', PAL.brassBright, 'metal');
        setVox(g, x, 24, 29, 'metal', PAL.brassBright, 'metal');
    }

    // Upper Heavy Carved Walnut Lintel Crossbeam (X = 13..70, Y = 95..101, Z = 23..30)
    paintBox(g, 13, 95, 23, 70, 101, 30, 'timber', (x, y, z) => {
        if (y === 95 || y === 101) return PAL.walnutDeep;
        if (x <= 15 || x >= 68) return PAL.walnutWarm;
        return ((x + z) % 5 === 0) ? PAL.walnutDark : PAL.walnutMid;
    }, 'wood');
    paintBox(g, 13, 96, 24, 13, 100, 29, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 70, 96, 24, 70, 100, 29, 'metal', PAL.brassBright, 'metal');

    // Carved Walnut Corner Corbel Brackets under lintel
    for (let step = 0; step < 7; step++) {
        const y = 88 + step;
        const reach = 2 + step;
        paintBox(g, 22, y, 25, Math.min(28, 21 + reach), y, 28, 'timber', PAL.walnutDark, 'wood');
        paintBox(g, Math.max(55, 62 - reach), y, 25, 61, y, 28, 'timber', PAL.walnutDark, 'wood');
    }

    // Wrought-Iron Suspension Anchor Eyes bolted under lintel at X = 28..29 and X = 54..55
    for (const hx of [28, 54]) {
        paintBox(g, hx - 1, 93, 25, hx + 2, 95, 28, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, hx, 92, 26, hx + 1, 93, 27, 'metal', PAL.ironMid, 'metal');
        setVox(g, hx, 94, 24, 'metal', PAL.brassBright, 'metal');
        setVox(g, hx, 94, 29, 'metal', PAL.brassBright, 'metal');
    }

    // 4. Gabled Blue-Slate Tile Rain Canopy (X = 8..75, Z = 6..47, Y = 101..123)
    for (let z = 6; z <= 47; z++) {
        const distFromRidge = Math.min(Math.abs(z - 26), Math.abs(z - 27));
        const roofBaseY = 118 - Math.floor(distFromRidge * 0.85);

        paintBox(g, 9, roofBaseY - 1, z, 74, roofBaseY, z, 'timber', (x) =>
            ((x - 9) % 6 === 0 ? PAL.walnutDeep : PAL.walnutDark), 'wood');

        for (let x = 8; x <= 75; x++) {
            const isBarge = x <= 9 || x >= 74;
            if (isBarge) {
                setVox(g, x, roofBaseY + 1, z, 'timber', PAL.walnutWarm, 'wood');
                setVox(g, x, roofBaseY, z, 'timber', PAL.walnutDeep, 'wood');
            } else {
                const isRib = (x - 10) % 3 === 0;
                const course = distFromRidge % 4 === 0;
                const tileCol = isRib
                    ? PAL.slateLight
                    : (course ? PAL.slateDeep : PAL.slateMid);
                setVox(g, x, roofBaseY + 1, z, 'tile', tileCol, 'stone');
                if (isRib) {
                    setVox(g, x, roofBaseY + 2, z, 'tile', PAL.slateLight, 'stone');
                }
            }
        }
    }

    // Gable triangular timber infill panels on East & West ends connecting posts to ridge
    for (let z = 14; z <= 39; z++) {
        const distFromRidge = Math.min(Math.abs(z - 26), Math.abs(z - 27));
        const roofBaseY = 118 - Math.floor(distFromRidge * 0.85);
        if (roofBaseY > 101) {
            paintBox(g, 16, 102, z, 21, roofBaseY - 1, z, 'timber', PAL.walnutMid, 'wood');
            paintBox(g, 62, 102, z, 67, roofBaseY - 1, z, 'timber', PAL.walnutMid, 'wood');
        }
    }
    paintBox(g, 14, 102, 24, 69, 105, 29, 'timber', PAL.walnutDark, 'wood');
    paintBox(g, 39, 106, 25, 44, 117, 28, 'timber', PAL.walnutMid, 'wood');

    for (let x = 10; x <= 73; x += 6) {
        setVox(g, x, 102, 47, 'metal', PAL.brassBright, 'metal');
        setVox(g, x, 102, 6, 'metal', PAL.brassBright, 'metal');
    }

    // Sculpted Roof Ridge Beam & Upturned Brass Finials (Y = 119..123)
    paintBox(g, 8, 119, 25, 75, 120, 28, 'tile', (x, y) =>
        (y === 120 ? PAL.slateLight : PAL.slateDeep), 'stone');
    paintBox(g, 9, 121, 26, 74, 121, 27, 'metal', PAL.brassDark, 'metal');
    for (const fx of [9, 73]) {
        paintBox(g, fx, 121, 25, fx + 1, 122, 28, 'metal', PAL.brassBright, 'metal');
        paintBox(g, fx, 123, 26, fx + 1, 123, 27, 'metal', PAL.goldLeaf, 'metal');
    }
    paintBox(g, 40, 121, 25, 43, 122, 28, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 41, 123, 26, 42, 123, 27, 'metal', PAL.goldLeaf, 'metal');

    // 5. Twin Eave-Hung Warm-Glow Wrought-Iron Palace Lanterns (Left X = 10..14, Right X = 69..73, Z = 24..29, Y = 78..97)
    const lanterns = [
        { cx: 12, postX: 16, dir: -1 },
        { cx: 71, postX: 67, dir: 1 },
    ];
    for (const { cx, postX, dir } of lanterns) {
        const bx0 = Math.min(cx, postX);
        const bx1 = Math.max(cx, postX);
        paintBox(g, bx0, 95, 26, bx1, 97, 27, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, postX + dir, 92, 26, postX + dir * 2, 94, 27, 'metal', PAL.ironMid, 'metal');
        paintBox(g, cx, 93, 26, cx, 95, 27, 'metal', PAL.brassBright, 'metal');

        paintBox(g, cx - 2, 89, 24, cx + 2, 90, 29, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, cx - 1, 91, 25, cx + 1, 92, 28, 'metal', PAL.brassDark, 'metal');

        // Warm Amber 5x7x6 Emissive Palace Lantern Core (visible Front, Back, and Side/Night)
        paintBox(g, cx - 2, 82, 24, cx + 2, 88, 29, 'tile', PAL.lanternAmber, 'emissive_glow');

        // Corner wrought-iron cage muntins only at extreme corners so all 4 faces glow brightly
        for (const ox of [-2, 2]) {
            for (const oz of [24, 29]) {
                paintBox(g, cx + ox, 82, oz, cx + ox, 88, oz, 'metal', PAL.ironDeep, 'metal');
            }
        }

        paintBox(g, cx - 2, 80, 24, cx + 2, 81, 29, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, cx - 1, 79, 25, cx + 1, 79, 28, 'metal', PAL.brassDark, 'metal');
        paintBox(g, cx, 78, 26, cx, 78, 27, 'metal', PAL.goldLeaf, 'metal');
    }

    return g;
}

// =============================================================================
// EXPORTED BUILD ENTRYPOINT
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseFrameGrid();
    const plaqueGrid = buildHangingSignboardPlaqueGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(plaqueGrid, PLAQUE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.28,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    const pivotY = wy(PIVOT_Y_VOX);
    attachTopPivotedKineticChild(
        handle,
        PLAQUE_NODE,
        plaqueGrid,
        [0, pivotY, 0],
        [0, pivotY, 0],
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
