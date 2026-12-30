/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_sloped_wood_henhouse.js
 * Phase 5 (Wave P5B16) Furnishing Upgrade:
 * `c6_home_sloped_wood_henhouse` (斜顶木鸡舍 / Sloped-Roof Timber Courtyard Henhouse).
 * Pack: `pack_c6_isekai_slow_life_homestead`.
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
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_sloped_wood_henhouse';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '斜顶木鸡舍',
    nameEn: 'Sloped-Roof Timber Courtyard Henhouse',
    lore: '高脚防腐木架托起单坡深红棕木瓦斜顶原木田园鸡舍，正面横条木坡道直通拱门鸡窝，东侧外挂双格带可掀木盖产蛋箱，下层铁网围栏活动区配金黄干草窝与白褐鸡蛋、食谷木槽、陶水盆，檐角挂防狐暖光铁艺小油灯。',
    category: 'furnishing',
    functionalSlotType: 'pet_bed',
    tags: Object.freeze(['homestead', 'furnishing', 'henhouse', 'livestock', 'woodwork', 'phase5']),
});

const VS = 0.018; // 18mm micro-voxel
const GRID_W = 112; // 2.016m
const GRID_H = 104; // 1.872m
const GRID_D = 88;  // 1.584m

const ENV_X0 = 8;
const ENV_X1 = 96;
const ENV_Z0 = 6;
const ENV_Z1 = 79;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 43.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LID_NODE = 'nesting_box_lid';

const PAL = Object.freeze({
    stoneDark: 0x4f5661,
    stoneMid: 0x6b7380,
    earthDark: 0x4d3826,
    earthWarm: 0x694d35,
    cedarDeep: 0x3b2416,
    cedarDark: 0x54341f,
    pineMid: 0x855a36,
    pineWarm: 0xa67446,
    pineLight: 0xc28f5b,
    shingleDeep: 0x4a1f18,
    shingleRed: 0x6e2e23,
    shingleWarm: 0x8c3f30,
    strawWarm: 0xc99c42,
    strawGold: 0xe6be5c,
    grainGold: 0xf2ce5e,
    eggWhite: 0xf2ece1,
    eggBrown: 0xc28a63,
    clayMid: 0xa85232,
    clayWarm: 0xc96e47,
    bowlAqua: 0x5c9ec2,
    ironDeep: 0x1b2028,
    ironWire: 0x363e4a,
    brassBright: 0xd9a844,
    lampAmber: 0xffc85c,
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
    shortName: 'sloped_wood_henhouse',
    packId: 'pack_c6_isekai_slow_life_homestead',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'furnishing',
    functionalSlotType: 'pet_bed',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.73,
    purchaseCostGp: 112,
    requiresFrontAccessClearance: true,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'pet_bed',
    storageProfile: Object.freeze({
        kind: 'egg_nesting_box',
        slots: 6,
    }),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_henhouse_front_care',
            '鸡舍正面添谷与照料位',
            [-0.14, 0, 1.04],
            [wx(45), wy(24), wz(74)],
            [-0.14, 0, 1.18],
        ),
        makeSocket(
            'sock_nesting_box_lid',
            '东侧产蛋箱掀盖拾蛋位',
            [1.06, 0, -0.14],
            [wx(88), wy(52), wz(35)],
            [1.2, 0, -0.14],
            LID_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LID_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        amplitude: -1.15,
        speed: 2.0,
        pivot: Object.freeze([wx(87), wy(50), wz(23.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'storage_egg_nesting_box',
            kind: 'storage',
            socket: 'sock_henhouse_front_care',
            slots: 6,
            accepts: Object.freeze(['egg', 'feather', 'straw']),
            at: Object.freeze([wx(87.5), wy(44), wz(35)]),
        }),
        Object.freeze({
            id: 'henhouse_coop_station',
            kind: 'station',
            domain: 'poultry_keeping',
            socket: 'sock_henhouse_front_care',
            at: Object.freeze([wx(45), wy(36), wz(58)]),
        }),
        Object.freeze({
            id: 'control_nesting_box_lid',
            kind: 'control',
            socket: 'sock_nesting_box_lid',
            node: LID_NODE,
            at: Object.freeze([wx(87.5), wy(52), wz(35)]),
        }),
        Object.freeze({
            id: 'light_foxguard_eave_lantern',
            kind: 'light',
            socket: 'sock_henhouse_front_care',
            at: Object.freeze([wx(10.5), wy(74), wz(61.5)]),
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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const lx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const lx1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ly0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const ly1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const lz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const lz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = ly0; y <= ly1; y++) {
        for (let z = lz0; z <= lz1; z++) {
            for (let x = lx0; x <= lx1; x++) {
                g.clear(x, y, z);
            }
        }
    }
}

function attachNorthHingedLidChild(parentHandle, nodeName, childGrid, worldPos, worldPivot, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.78,
        metalness: 0.18,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    let minZ = Infinity;
    for (const b of rawBufs) {
        const pos = b?.positions;
        if (!pos) continue;
        for (let i = 2; i < pos.length; i += 3) {
            if (pos[i] < minZ) minZ = pos[i];
        }
    }
    // Shift Z so the north hinge edge sits exactly at localZ = 0 (zero double-offset!)
    const shiftZ = Number.isFinite(minZ) ? -minZ : 0;

    const buffers = rawBufs.map((b) => {
        const oldPos = b.positions;
        const shiftedPos = new Float32Array(oldPos.length);
        for (let i = 0; i < oldPos.length; i += 3) {
            shiftedPos[i] = oldPos[i];
            shiftedPos[i + 1] = oldPos[i + 1];
            shiftedPos[i + 2] = oldPos[i + 2] + shiftZ;
        }
        return {
            ...b,
            positions: shiftedPos,
            name: b.materialKey || b.name || 'wood',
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
// KINETIC CHILD: HINGED SHINGLED NESTING-BOX WOODEN LID
// =============================================================================

function buildNestingBoxLidGrid() {
    const cw = 21; // covers x = 77..97
    const ch = 6;  // sloped lid height
    const cd = 25; // covers z = 23..47
    const g = new VoxelCraftGrid(cw, ch, cd, { voxelSizeMeters: VS });

    // Solid timber lid frame & slightly sloped shingle rain-cap
    for (let x = 0; x < cw; x++) {
        const topY = x < 7 ? 5 : (x < 14 ? 4 : 3);
        paintBox(g, x, 0, 0, x, topY - 1, cd - 1, 'timber', PAL.cedarDark, 'wood');
        for (let z = 0; z < cd; z++) {
            const isBorder = z === 0 || z === cd - 1 || x === cw - 1;
            const col = isBorder
                ? PAL.cedarDeep
                : (((Math.floor(z / 3) + x) % 3 === 0) ? PAL.shingleWarm : PAL.shingleRed);
            setVox(g, x, topY, z, isBorder ? 'timber' : 'tile', col, isBorder ? 'wood' : 'stone');
        }
    }
    // Forged iron hinge straps along the north hinge edge (z = 0..5)
    for (const hx of [4, 14]) {
        paintBox(g, hx, 0, 0, hx + 1, 5, 5, 'metal', PAL.ironDeep, 'metal');
        setVox(g, hx, 5, 2, 'metal', PAL.brassBright, 'metal');
    }
    // Brass lift handle at south-east front edge (x = 18..20, z = cd-2..cd-1)
    paintBox(g, 16, 1, cd - 1, 19, 2, cd - 1, 'metal', PAL.brassBright, 'metal');

    return g;
}

// =============================================================================
// ROOT STATIC HENHOUSE: STILTS, RUN FENCE, PROPS, CABIN, RAMP, ROOF & LANTERNS
// =============================================================================

function buildBaseHenhouseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Grounded Treated-Timber Sill Frame, Cobble Footings & Packed-Earth Run Floor (Y = 0..3)
    paintBox(g, 10, 0, 10, 96, 2, 76, 'plaster', (x, y, z) => {
        if (y === 0) return PAL.earthDark;
        if ((x * 13 + z * 17) % 19 === 0) return PAL.strawWarm;
        return ((x + z) % 5 === 0) ? PAL.earthDark : PAL.earthWarm;
    }, 'soil');
    // Outer treated-cedar perimeter sill beams
    paintBox(g, 10, 0, 10, 80, 3, 13, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 10, 0, 73, 80, 3, 76, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 10, 0, 10, 13, 3, 76, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 77, 0, 10, 80, 3, 76, 'timber', PAL.cedarDeep, 'wood');
    // Corner cobblestone foundation blocks
    for (const cx of [10, 77]) {
        for (const cz of [10, 54, 73]) {
            paintBox(g, cx - 1, 0, cz - 1, cx + 4, 4, cz + 4, 'ashlar', (x, y) =>
                (y === 4 ? PAL.stoneMid : PAL.stoneDark), 'stone');
        }
    }

    // 2. Elevated Coop Corner Stilts & Lower Run Fence Framing (Y = 4..32)
    // Four main coop corner stilts (Left x=12..15, Right x=75..78; Back z=12..15, Mid-Front z=54..57)
    for (const px of [12, 75]) {
        for (const pz of [12, 54]) {
            paintBox(g, px, 4, pz, px + 3, 34, pz + 3, 'timber', PAL.cedarDark, 'wood');
        }
        // Front yard run corner posts (z = 72..75)
        paintBox(g, px, 4, 72, px + 3, 31, 75, 'timber', PAL.cedarDark, 'wood');
    }
    // Lower run top timber rails (Y = 29..31)
    paintBox(g, 12, 29, 12, 15, 31, 75, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 75, 29, 12, 78, 31, 75, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 12, 29, 12, 78, 31, 15, 'timber', PAL.cedarDeep, 'wood');
    // Front run top rail split around ramp opening (x = 12..36 and x = 54..78)
    paintBox(g, 12, 29, 72, 36, 31, 75, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 54, 29, 72, 78, 31, 75, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 34, 4, 72, 36, 31, 75, 'timber', PAL.cedarDark, 'wood');
    paintBox(g, 54, 4, 72, 56, 31, 75, 'timber', PAL.cedarDark, 'wood');

    // Wrought-Iron Chicken-Wire Lattice Fence around Lower Run (Y = 4..28)
    // West (x = 13) & East (x = 77) sides
    for (const fx of [13, 77]) {
        for (let z = 16; z <= 71; z += 4) {
            paintBox(g, fx, 4, z, fx, 28, z, 'metal', PAL.ironWire, 'metal');
        }
        for (let y = 8; y <= 24; y += 5) {
            paintBox(g, fx, y, 15, fx, y, 72, 'metal', PAL.ironWire, 'metal');
        }
    }
    // Back (z = 13)
    for (let x = 16; x <= 74; x += 4) {
        paintBox(g, x, 4, 13, x, 28, 13, 'metal', PAL.ironWire, 'metal');
    }
    for (let y = 8; y <= 24; y += 5) {
        paintBox(g, 15, y, 13, 75, y, 13, 'metal', PAL.ironWire, 'metal');
    }
    // Front left & right panels (z = 74)
    for (const [fx0, fx1] of [[16, 33], [57, 74]]) {
        for (let x = fx0; x <= fx1; x += 4) {
            paintBox(g, x, 4, 74, x, 28, 74, 'metal', PAL.ironWire, 'metal');
        }
        for (let y = 8; y <= 24; y += 5) {
            paintBox(g, fx0 - 1, y, 74, fx1 + 1, y, 74, 'metal', PAL.ironWire, 'metal');
        }
    }

    // 3. Lower Run Interior Props (100% pure hard-voxel, grounded at Y = 3)
    // 3a. Golden Straw Nest with White & Brown Eggs under Coop (centered at X = 26, Z = 32, Y = 3..10)
    for (let y = 3; y <= 8; y++) {
        const rad = y <= 5 ? 8.0 : 8.5;
        for (let z = 23; z <= 41; z++) {
            for (let x = 17; x <= 35; x++) {
                const r = Math.hypot(x - 26, z - 32);
                if (r <= rad && (y <= 5 || r >= 5.2)) {
                    setVox(g, x, y, z, 'thatch', (x + y + z) % 2 === 0 ? PAL.strawGold : PAL.strawWarm, 'thatch');
                }
            }
        }
    }
    const runEggs = [
        [23, 6, 30, PAL.eggWhite],
        [28, 6, 30, PAL.eggBrown],
        [26, 6, 34, PAL.eggWhite],
        [22, 6, 34, PAL.eggBrown],
        [29, 6, 34, PAL.eggWhite],
    ];
    for (const [ex, ey, ez, col] of runEggs) {
        paintBox(g, ex - 1, ey, ez - 1, ex + 1, ey + 1, ez + 1, 'plaster', col, 'plaster');
        setVox(g, ex, ey + 2, ez, 'plaster', col, 'plaster');
    }

    // 3b. Wooden Grain Feed Trough in Front-East Run (X = 58..73, Z = 58..68, Y = 3..11)
    paintBox(g, 58, 3, 59, 73, 5, 67, 'timber', PAL.cedarDark, 'wood');
    paintBox(g, 58, 6, 59, 73, 10, 60, 'timber', PAL.pineMid, 'wood');
    paintBox(g, 58, 6, 66, 73, 10, 67, 'timber', PAL.pineMid, 'wood');
    paintBox(g, 58, 6, 59, 59, 10, 67, 'timber', PAL.pineMid, 'wood');
    paintBox(g, 72, 6, 59, 73, 10, 67, 'timber', PAL.pineMid, 'wood');
    // Heaped golden grain inside trough (pure hard-voxel)
    paintBox(g, 60, 6, 61, 71, 9, 65, 'thatch', (x, y, z) =>
        ((x + z) % 2 === 0 ? PAL.grainGold : PAL.strawGold), 'thatch');
    paintBox(g, 62, 10, 62, 69, 10, 64, 'thatch', PAL.grainGold, 'thatch');

    // 3c. Glazed Terracotta Water Bowl in Front-West Run (centered at X = 24, Z = 63, Y = 3..9)
    for (let y = 3; y <= 8; y++) {
        for (let z = 58; z <= 68; z++) {
            for (let x = 19; x <= 29; x++) {
                const r = Math.hypot(x - 24, z - 63);
                if (r <= 4.8) {
                    if (y <= 4 || r >= 3.5) {
                        setVox(g, x, y, z, 'glaze', y === 8 ? PAL.clayWarm : PAL.clayMid, 'stone');
                    } else if (y <= 7) {
                        // Solid ceramic-toned water fill (pure hard-voxel, zero fluid channels)
                        setVox(g, x, y, z, 'glaze', PAL.bowlAqua, 'stone');
                    }
                }
            }
        }
    }

    // 4. Elevated Single-Slope Timber Henhouse Cabin (X = 12..78, Z = 12..58, Y = 32..88)
    // Floor deck
    paintBox(g, 12, 32, 12, 78, 34, 58, 'timber', PAL.cedarDark, 'wood');
    // Cabin walls trimmed to single-slope roofline (high at front Z=58 -> Y=86, lower at back Z=12 -> Y=70)
    const wallTopAtZ = (z) => Math.round(70 + ((z - 12) / 46) * 16);
    for (let z = 12; z <= 58; z++) {
        const topY = wallTopAtZ(z);
        for (let y = 35; y <= topY; y++) {
            const isPlankGap = y % 5 === 0;
            const col = isPlankGap ? PAL.cedarDark : ((y % 10 < 5) ? PAL.pineWarm : PAL.pineMid);
            // West wall (X = 12..14) & East wall (X = 76..78)
            paintBox(g, 12, y, z, 14, y, z, 'timber', col, 'wood');
            paintBox(g, 76, y, z, 78, y, z, 'timber', col, 'wood');
            // Back wall (Z = 12..14) & Front wall (Z = 56..58)
            if (z <= 14 || z >= 56) {
                paintBox(g, 15, y, z, 75, y, z, 'timber', col, 'wood');
            }
        }
    }
    // Corner dark timber trim boards on cabin
    for (const cx of [12, 76]) {
        paintBox(g, cx, 34, 12, cx + 2, 70, 14, 'timber', PAL.cedarDeep, 'wood');
        paintBox(g, cx, 34, 56, cx + 2, 86, 58, 'timber', PAL.cedarDeep, 'wood');
    }

    // Front Arched Chicken Pop-Hole Doorway (X = 39..51, Y = 35..52, Z = 55..59)
    for (let y = 35; y <= 52; y++) {
        const halfW = y <= 46 ? 6 : Math.max(2, 6 - (y - 46));
        clearBox(g, 45 - halfW, y, 55, 45 + halfW, y, 59);
    }
    // Dark timber arch doorframe around pop-hole
    paintBox(g, 37, 35, 58, 38, 50, 59, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 52, 35, 58, 53, 50, 59, 'timber', PAL.cedarDeep, 'wood');
    paintBox(g, 37, 51, 58, 53, 53, 59, 'timber', PAL.cedarDeep, 'wood');
    // Interior straw bedding & roosting perch visible inside pop-hole
    paintBox(g, 20, 35, 20, 70, 36, 54, 'thatch', PAL.strawWarm, 'thatch');
    paintBox(g, 14, 44, 34, 76, 46, 36, 'timber', PAL.cedarDark, 'wood');

    // Front Horizontal-Cleated Wooden Climbing Ramp (X = 40..50, Z = 58..78, Y = 3..34)
    for (let z = 58; z <= 78; z++) {
        const t = (z - 58) / 20;
        const ry = Math.round(33 - t * 30);
        paintBox(g, 40, Math.max(3, ry - 2), z, 50, ry, z, 'timber', PAL.pineWarm, 'wood');
        // Raised horizontal wooden climbing cleats every 3 voxels
        if ((z - 58) % 3 === 0 && z < 77) {
            paintBox(g, 40, ry + 1, z, 50, ry + 1, z, 'timber', PAL.cedarDark, 'wood');
        }
    }
    // Ramp landing foot block grounded at Y = 3
    paintBox(g, 39, 3, 76, 51, 4, 79, 'timber', PAL.cedarDeep, 'wood');

    // Front Shuttered Ventilation Windows flanking Pop-Hole (Left X=21..31, Right X=59..69, Y=58..69)
    for (const [wx0, wx1] of [[21, 31], [59, 69]]) {
        clearBox(g, wx0, 59, 55, wx1, 68, 59);
        paintBox(g, wx0 - 1, 58, 58, wx1 + 1, 58, 59, 'timber', PAL.cedarDeep, 'wood');
        paintBox(g, wx0 - 1, 69, 58, wx1 + 1, 69, 59, 'timber', PAL.cedarDeep, 'wood');
        paintBox(g, wx0 - 1, 58, 58, wx0 - 1, 69, 59, 'timber', PAL.cedarDeep, 'wood');
        paintBox(g, wx1 + 1, 58, 58, wx1 + 1, 69, 59, 'timber', PAL.cedarDeep, 'wood');
        // Iron mesh bars across window
        for (let x = wx0 + 2; x <= wx1 - 2; x += 3) {
            paintBox(g, x, 59, 57, x, 68, 57, 'metal', PAL.ironWire, 'metal');
        }
        paintBox(g, wx0, 63, 57, wx1, 64, 57, 'metal', PAL.ironWire, 'metal');
    }

    // 5. East Side-Mounted Dual-Cubby Nesting Box with Straw & Eggs (X = 78..96, Z = 24..46, Y = 34..49)
    // Twin diagonal timber support brackets anchoring box to east wall (Y = 24..34)
    for (const bz of [27, 42]) {
        for (let step = 0; step < 10; step++) {
            paintBox(g, 78, 24 + step, bz, 79 + Math.floor(step * 1.4), 25 + step, bz + 1, 'timber', PAL.cedarDeep, 'wood');
        }
    }
    // Nesting box floor & 3 outer walls (top left open for hinged lid at Y = 50!)
    paintBox(g, 78, 34, 24, 96, 36, 46, 'timber', PAL.cedarDark, 'wood');
    paintBox(g, 94, 37, 24, 96, 49, 46, 'timber', PAL.pineWarm, 'wood');
    paintBox(g, 78, 37, 24, 96, 49, 25, 'timber', PAL.pineMid, 'wood');
    paintBox(g, 78, 37, 45, 96, 49, 46, 'timber', PAL.pineMid, 'wood');
    // Center cubby divider wall
    paintBox(g, 79, 37, 34, 93, 47, 36, 'timber', PAL.cedarDark, 'wood');
    // Straw bedding & nestled eggs inside both nesting cubbies
    paintBox(g, 79, 37, 26, 93, 39, 33, 'thatch', PAL.strawGold, 'thatch');
    paintBox(g, 79, 37, 37, 93, 39, 44, 'thatch', PAL.strawGold, 'thatch');
    paintBox(g, 84, 40, 29, 86, 41, 31, 'plaster', PAL.eggWhite, 'plaster');
    paintBox(g, 88, 40, 28, 90, 41, 30, 'plaster', PAL.eggBrown, 'plaster');
    paintBox(g, 85, 40, 39, 87, 41, 41, 'plaster', PAL.eggBrown, 'plaster');
    paintBox(g, 89, 40, 40, 91, 41, 42, 'plaster', PAL.eggWhite, 'plaster');
    // Interior opening through east wall into nesting box
    clearBox(g, 76, 37, 26, 78, 46, 33);
    clearBox(g, 76, 37, 37, 78, 46, 44);

    // 6. Single-Slope Deep Reddish-Brown Wood-Shingle Roof (X = 8..84, Z = 6..64, Y = 67..95)
    for (let z = 6; z <= 64; z++) {
        const roofBaseY = Math.round(68 + ((z - 6) / 58) * 20); // 68 at back -> 88 at front
        // Dark timber roof sheathing & exposed rafter beams
        paintBox(g, 9, roofBaseY - 2, z, 83, roofBaseY, z, 'timber', (x) =>
            ((x - 9) % 7 === 0 ? PAL.cedarDeep : PAL.cedarDark), 'wood');
        // Staggered deep reddish-brown wood shingles
        const course = Math.floor((z - 6) / 4);
        const stepOffset = (course % 2) * 3;
        for (let x = 8; x <= 84; x++) {
            const isBarge = x <= 9 || x >= 83;
            if (isBarge) {
                setVox(g, x, roofBaseY + 1, z, 'timber', PAL.cedarDeep, 'wood');
                setVox(g, x, roofBaseY + 2, z, 'timber', PAL.cedarDark, 'wood');
            } else {
                const isSeam = (x + stepOffset) % 6 === 0 || (z - 6) % 4 === 0;
                const col = isSeam
                    ? PAL.shingleDeep
                    : (((x + course * 5) % 3 === 0) ? PAL.shingleWarm : PAL.shingleRed);
                setVox(g, x, roofBaseY + 1, z, 'tile', col, 'stone');
                if ((z - 6) % 4 === 1) {
                    setVox(g, x, roofBaseY + 2, z, 'tile', col, 'stone');
                }
            }
        }
    }
    // Front high-edge cedar fascia trim & brass roof-cap studs (Z = 64)
    paintBox(g, 8, 86, 64, 84, 90, 64, 'timber', PAL.cedarDeep, 'wood');
    for (let x = 14; x <= 78; x += 16) {
        setVox(g, x, 88, 65, 'metal', PAL.brassBright, 'metal');
    }

    // 7. Twin Eave-Corner Fox-Guard Warm-Glow Wrought-Iron Oil Lanterns
    // Primary Front-West Eave Lantern (X = 8..13, Z = 58..63, Y = 67..86)
    paintBox(g, 10, 84, 57, 13, 86, 62, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 10, 81, 61, 11, 84, 62, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 8, 78, 59, 13, 80, 64, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 9, 71, 60, 12, 77, 63, 'tile', PAL.lampAmber, 'emissive_glow');
    for (const lx of [9, 12]) {
        for (const lz of [60, 63]) {
            paintBox(g, lx, 71, lz, lx, 77, lz, 'metal', PAL.ironDeep, 'metal');
        }
    }
    paintBox(g, 8, 69, 59, 13, 70, 64, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 10, 68, 61, 11, 68, 62, 'metal', PAL.brassBright, 'metal');

    // Secondary Back-East Eave Lantern (X = 79..83, Z = 8..12, Y = 54..70) so Back/East Night glows warmly!
    paintBox(g, 77, 68, 10, 82, 70, 13, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 80, 65, 10, 81, 68, 11, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 79, 63, 8, 83, 64, 12, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 79, 57, 8, 83, 62, 12, 'tile', PAL.lampAmber, 'emissive_glow');
    for (const lx of [79, 83]) {
        for (const lz of [8, 12]) {
            paintBox(g, lx, 57, lz, lx, 62, lz, 'metal', PAL.ironDeep, 'metal');
        }
    }
    paintBox(g, 79, 55, 8, 83, 56, 12, 'metal', PAL.ironDeep, 'metal');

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

    const g = buildBaseHenhouseGrid();
    const lidGrid = buildNestingBoxLidGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lidGrid, LID_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.18,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachNorthHingedLidChild(
        handle,
        LID_NODE,
        lidGrid,
        [wx(87), wy(50), wz(23.5)],
        [wx(87), wy(50), wz(23.5)],
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
