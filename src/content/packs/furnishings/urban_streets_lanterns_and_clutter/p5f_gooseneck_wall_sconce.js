/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_gooseneck_wall_sconce.js
 * Phase 5 (Wave P5B04) Pure-Hard-Voxel Furnishing Upgrade:
 * `c10_urb_gooseneck_wall_sconce` (鹅颈铁壁灯 / Gooseneck Wrought Wall Lamp).
 * Pack: `pack_c10_urban_streets_lanterns_and_clutter`.
 *
 * Pure deterministic hard-voxel urban sconce:
 * - Grounded bluestone-and-brick corner pilaster pier (y = 0, groundOffsetY = 0)
 * - Ornate cast-iron scroll backplate with brass rivets & twin riveted pipe clamps
 * - Double-curved wrought-iron gooseneck arm with forged C-scroll diagonal brace
 * - Vented metal smoke cap, flared black-and-gold umbrella hood, tiered brass lantern cage,
 *   4 faceted amber glassPanes, and a bright 6x10x6 emissive_glow core visible from all angles
 * - Two pivot-centered kinetic assemblies (brass oil shutoff valve actuator + oscillating finial drop)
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

export const entryId = 'c10_urb_gooseneck_wall_sconce';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_urb_gooseneck_wall_sconce',
    name: '鹅颈铁壁灯',
    nameEn: 'Gooseneck Wrought Wall Lamp',
    lore: '贴墙立式青石砖垛嵌锻铁曲臂挂架，黑金伞形铁帽下垂防风琥珀玻璃灯罩，适合安置在巷道转角门侧。',
    category: 'furnishing',
    functionalSlotType: 'lighting',
    interactionActionId: 'toggle_corner_wall_sconce',
    tags: Object.freeze(['furnishing', 'urban', 'lighting', 'wall_lamp', 'alley']),
});

const VS = 0.018;
const GRID_W = 46;
const GRID_H = 114;
const GRID_D = 58;

// Exact occupied footprint envelope: X = 6..39 (0.612m), Z = 4..52 (0.882m)
const ENV_X0 = 6;
const ENV_X1 = 39;
const ENV_Z0 = 4;
const ENV_Z1 = 52;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 23.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 28.5

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const VALVE_NODE = 'sconce_oil_valve';
const FINIAL_NODE = 'sconce_lantern_finial';

const PALETTE = Object.freeze({
    bluestoneDeep: 0x3b424d,
    bluestoneMid: 0x566070,
    bluestoneLight: 0x7b8698,
    quoinPale: 0x9aa4b4,
    brickDark: 0x5c2e26,
    brickMid: 0x824236,
    ironDeep: 0x1b1f26,
    ironMid: 0x353c48,
    ironLight: 0x555f70,
    brassDark: 0x75551e,
    brassMid: 0xb58632,
    brassBright: 0xe6b84c,
    copperCap: 0x8c5234,
    amberGlow: 0xffc857,
    flameCore: 0xfff0a6,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_STONE_DEEP = paint('ashlar', PALETTE.bluestoneDeep);
const P_STONE_MID = paint('ashlar', PALETTE.bluestoneMid);
const P_STONE_LIGHT = paint('ashlar', PALETTE.bluestoneLight);
const P_QUOIN = paint('ashlar', PALETTE.quoinPale);
const P_BRICK_DARK = paint('ashlar', PALETTE.brickDark);
const P_BRICK_MID = paint('ashlar', PALETTE.brickMid);
const P_IRON_DEEP = paint('metal', PALETTE.ironDeep);
const P_IRON_MID = paint('metal', PALETTE.ironMid);
const P_IRON_LIGHT = paint('metal', PALETTE.ironLight);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_COPPER = paint('metal', PALETTE.copperCap);
const P_AMBER_GLOW = paint('metal', PALETTE.amberGlow);
const P_FLAME_CORE = paint('metal', PALETTE.flameCore);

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
    shortName: 'gooseneck_wall_sconce',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.306, y: 0, z: -0.441 }),
        max: Object.freeze({ x: 0.306, y: 1.962, z: 0.441 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'gooseneck_wall_sconce',
    interactionType: 'toggle_corner_wall_sconce',
    wallAffinity: true,
    lightRadiusM: 6.0,
    interactionSockets: Object.freeze([
        makeSocket('sock_sconce_light', '鹅颈壁灯灯罩点熄位', [wx(22.5), 0, wz(56)], [wx(22.5), wy(74), wz(42)], [wx(22.5), 0, wz(60)]),
        makeSocket('sock_oil_valve', '壁柱黄铜供油旋阀', [wx(22.5), 0, wz(42)], [wx(22.5), wy(52), wz(23)], [wx(22.5), 0, wz(48)], VALVE_NODE),
        makeSocket('sock_oil_reservoir', '壁柱黄铜储油罐注油口', [wx(22.5), 0, wz(42)], [wx(22.5), wy(45), wz(22)], [wx(22.5), 0, wz(48)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: VALVE_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 1.57,
        speed: 2.0,
        pivot: Object.freeze([wx(22.5), wy(52), wz(22.5)]),
    }),
    Object.freeze({
        node: FINIAL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.16,
        speed: 1.25,
        pivot: Object.freeze([wx(22.5), wy(64), wz(42)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'light_wall_sconce',
            kind: 'light',
            socket: 'sock_sconce_light',
            at: Object.freeze([wx(22.5), wy(75), wz(42)]),
        }),
        Object.freeze({
            id: 'control_oil_valve',
            kind: 'control',
            socket: 'sock_oil_valve',
            node: VALVE_NODE,
            at: Object.freeze([wx(22.5), wy(52), wz(23)]),
        }),
        Object.freeze({
            id: 'fuel_oil_reservoir',
            kind: 'fuel',
            slots: 1,
            accepts: Object.freeze(['fuel', 'oil']),
            socket: 'sock_oil_reservoir',
            at: Object.freeze([wx(22.5), wy(46), wz(21)]),
        }),
    ]),
});

// 4 faceted amber glass panes centered around lantern cage (x = 18..27, y = 70..81, z = 37..47)
export const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(22.5), wy(75.5), wz(46.8)]), size: Object.freeze([0.16, 0.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(22.5), wy(75.5), wz(37.2)]), size: Object.freeze([0.16, 0.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffd27a, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(17.8), wy(75.5), wz(42.0)]), size: Object.freeze([0.16, 0.2]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xffd27a, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(27.2), wy(75.5), wz(42.0)]), size: Object.freeze([0.16, 0.2]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0xffd27a, opacity: 0.42 }),
]);

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function brickTone(x, y, z) {
    const course = Math.floor(y / 3);
    const bx = Math.floor((x + (course & 1) * 3) / 5);
    const bz = Math.floor((z + (course & 1) * 3) / 5);
    const h = hash3(bx, course, bz);
    return h < 110 ? P_BRICK_DARK(x, y, z) : P_BRICK_MID(x, y, z);
}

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

function buildOilValveGrid() {
    const sx = 6;
    const sy = 6;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    // Stem + brass T-handle valve wheel
    paintBox(sub, 2, 2, 0, 3, 3, 2, P_IRON_MID, 'metal');
    paintBox(sub, 0, 2, 2, 5, 3, 3, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, 2, 0, 2, 3, 5, 3, P_BRASS_MID, 'metal');
    return sub;
}

function buildLanternFinialGrid() {
    const sx = 4;
    const sy = 6;
    const sz = 4;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    paintBox(sub, 1, 4, 1, 2, 5, 2, P_IRON_MID, 'metal');
    paintBox(sub, 0, 2, 0, 3, 3, 3, P_BRASS_MID, 'metal');
    paintBox(sub, 1, 0, 1, 2, 1, 2, P_BRASS_BRIGHT, 'metal');
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.45,
        metalness: 0.68,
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
    // 1. GROUNDED BLUESTONE & WEATHERED BRICK PILASTER PIER (Y = 0..107)
    // =========================================================================
    // Wide stepped bluestone plinth base (X = 6..39, Z = 4..23, Y = 0..10)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 5, 23, P_STONE_DEEP, 'stone');
    paintBox(g, 8, 6, 5, 37, 8, 22, P_STONE_MID, 'stone');
    paintBox(g, 10, 9, 5, 35, 10, 21, P_QUOIN, 'stone');

    // Dressed bluestone quoin & redbrick pilaster shaft (X = 11..34, Z = 5..20, Y = 11..96)
    paintBox(g, 11, 11, 5, 34, 96, 20, (x, y, z) => {
        const isCorner = (x <= 14 || x >= 31) && (z <= 8 || z >= 17);
        if (isCorner) return ((Math.floor(y / 6) & 1) === 0) ? P_QUOIN(x, y, z) : P_STONE_MID(x, y, z);
        if (y === 48 || y === 49 || y === 50) return P_QUOIN(x, y, z);
        return brickTone(x, y, z);
    }, 'stone');
    // Projecting belt-course collar at mid-height (y = 48..50)
    paintBox(g, 10, 48, 4, 35, 50, 21, P_STONE_LIGHT, 'stone');

    // Stepped bluestone coping cap & bronze cap finial (Y = 97..106)
    paintBox(g, 9, 97, 4, 36, 99, 22, P_STONE_MID, 'stone');
    paintBox(g, 11, 100, 5, 34, 102, 21, P_QUOIN, 'stone');
    paintBox(g, 17, 103, 9, 28, 104, 17, P_IRON_MID, 'metal');
    paintBox(g, 21, 105, 12, 24, 107, 14, P_BRASS_MID, 'metal');

    // Brass oil reservoir cylinder & vertical iron feed conduit on pilaster front (Y = 42..64, Z = 20..22)
    paintBox(g, 19, 42, 20, 26, 47, 22, P_BRASS_DARK, 'metal');
    paintBox(g, 20, 43, 21, 25, 46, 23, P_BRASS_MID, 'metal');
    paintBox(g, 22, 48, 20, 23, 62, 22, P_IRON_DEEP, 'metal');

    // =========================================================================
    // 2. ORNATE CAST-IRON WALL BACKPLATE & RIVETED PIPE CLAMPS (Z = 20..23, Y = 58..92)
    // =========================================================================
    // Main cast-iron shield plate
    paintBox(g, 17, 62, 20, 28, 88, 22, P_IRON_DEEP, 'metal');
    paintBox(g, 19, 64, 22, 26, 86, 22, P_IRON_MID, 'metal');
    // Top & bottom ornate tapered scroll finials
    paintBox(g, 19, 89, 20, 26, 90, 22, P_IRON_DEEP, 'metal');
    paintBox(g, 21, 91, 20, 24, 92, 22, P_BRASS_MID, 'metal');
    paintBox(g, 19, 60, 20, 26, 61, 22, P_IRON_DEEP, 'metal');
    paintBox(g, 21, 58, 20, 24, 59, 22, P_BRASS_MID, 'metal');
    // Four corner hammered-brass anchor bolts/rivets
    for (const rx of [18, 27]) {
        for (const ry of [64, 85]) {
            paintBox(g, rx, ry, 22, rx, ry + 1, 23, P_BRASS_BRIGHT, 'metal');
        }
    }
    // Twin riveted iron mounting clamps (y = 68..70, y = 78..80)
    for (const cy of [68, 78]) {
        paintBox(g, 19, cy, 22, 26, cy + 2, 24, P_IRON_LIGHT, 'metal');
        paintBox(g, 20, cy + 1, 24, 20, cy + 1, 24, P_BRASS_BRIGHT, 'metal');
        paintBox(g, 25, cy + 1, 24, 25, cy + 1, 24, P_BRASS_BRIGHT, 'metal');
    }

    // =========================================================================
    // 3. DOUBLE-CURVED WROUGHT-IRON GOOSENECK ARM & FORGED C-SCROLL BRACE
    // =========================================================================
    // Vertical rising stem inside clamps (z = 22..24, y = 66..84)
    paintBox(g, 21, 66, 22, 24, 84, 24, P_IRON_DEEP, 'metal');
    // Smooth double-curved gooseneck arch rising from (z=23, y=84) to apex (z=35, y=107) and descending to lantern neck (z=42, y=97)
    const gooseneckPts = [];
    for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        // Cubic Bezier curve: P0=(23,84), P1=(23,108), P2=(42,110), P3=(42,96)
        const mt = 1 - t;
        const z = Math.round(mt * mt * mt * 23 + 3 * mt * mt * t * 23 + 3 * mt * t * t * 42 + t * t * t * 42);
        const y = Math.round(mt * mt * mt * 84 + 3 * mt * mt * t * 108 + 3 * mt * t * t * 110 + t * t * t * 96);
        gooseneckPts.push([y, z]);
    }
    for (let i = 0; i < gooseneckPts.length; i++) {
        const [y, z] = gooseneckPts[i];
        paintBox(g, 21, y - 1, z - 1, 24, y + 1, z + 1, P_IRON_DEEP, 'metal');
        if (i % 10 === 5) {
            // Decorative brass pipe-joint band along the gooseneck curve
            paintBox(g, 21, y - 1, z - 1, 24, y + 1, z + 1, P_BRASS_MID, 'metal');
        }
    }

    // Forged C-scroll diagonal support strut from lower backplate (z=23, y=67) to gooseneck underside (z=36, y=96)
    for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const z = Math.round(23 + t * 13);
        const y = Math.round(67 + t * 29 + Math.sin(t * Math.PI) * 5);
        paintBox(g, 22, y - 1, z - 1, 23, y + 1, z + 1, P_IRON_MID, 'metal');
    }
    // Decorative brass scroll-rosette at strut midpoint
    paintBox(g, 21, 84, 29, 24, 86, 31, P_BRASS_BRIGHT, 'metal');

    // =========================================================================
    // 4. VENTED METAL SMOKE CAP, FLARED BLACK-GOLD HOOD & TIERED BRASS LANTERN
    // =========================================================================
    const LCX = 22.5;
    const LCZ = 42.0;

    // Vented metal smoke chimney cap & brass suspension collar (Y = 91..98)
    paintBox(g, 20, 95, 40, 25, 97, 44, P_BRASS_MID, 'metal');
    paintBox(g, 19, 93, 39, 26, 94, 45, P_IRON_DEEP, 'metal');
    // Vented copper-and-iron lantern neck with 4 air ports
    paintBox(g, 18, 91, 38, 27, 92, 46, P_COPPER, 'metal');
    paintBox(g, 21, 91, 37, 24, 92, 37, P_IRON_LIGHT, 'metal');
    paintBox(g, 21, 91, 47, 24, 92, 47, P_IRON_LIGHT, 'metal');

    // Flared octagonal umbrella black-iron & gold-trimmed hood (Y = 84..90, extending to Z = 52!)
    for (let layer = 0; layer <= 6; layer++) {
        const y = 90 - layer;
        const rad = 5.2 + layer * 0.82; // reaches ~10.1 at layer=6 -> z = 32..52, x = 13..32
        const isRim = (layer === 6);
        const isGoldBand = (layer === 5);
        for (let x = 12; x <= 33; x++) {
            for (let z = 31; z <= 52; z++) {
                const dx = Math.abs(x - LCX);
                const dz = Math.abs(z - LCZ);
                const octR = Math.max(dx, dz, (dx + dz) * 0.72);
                if (octR <= rad && (layer <= 2 || octR >= rad - 2.2)) {
                    const p = isRim ? P_BRASS_BRIGHT : (isGoldBand ? P_BRASS_MID : P_IRON_DEEP);
                    g.set(x, y, z, p(x, y, z), 'metal');
                }
            }
        }
    }

    // Upper tiered brass lamp gallery & reflector bowl (Y = 81..84)
    paintBox(g, 18, 82, 37, 27, 84, 47, P_BRASS_MID, 'metal');
    paintBox(g, 19, 81, 38, 26, 81, 46, P_BRASS_BRIGHT, 'metal');

    // Four slender forged-iron & brass lantern cage mullions framing the 4 glassPanes (Y = 69..81)
    for (const mx of [18, 27]) {
        for (const mz of [37, 47]) {
            paintBox(g, mx, 69, mz, mx, 81, mz, P_IRON_DEEP, 'metal');
            paintBox(g, mx, 75, mz, mx, 76, mz, P_BRASS_BRIGHT, 'metal');
        }
    }

    // Multi-tiered brass lower lamp base cup & socket ring (Y = 64..69)
    paintBox(g, 18, 68, 37, 27, 69, 47, P_BRASS_MID, 'metal');
    paintBox(g, 19, 66, 38, 26, 67, 46, P_BRASS_DARK, 'metal');
    paintBox(g, 21, 64, 40, 24, 65, 44, P_BRASS_BRIGHT, 'metal');

    // Bright Warm Emissive Lantern Core (6x10x6 emissive_glow anchored solidly between y = 70..80)
    // Solid brass burner pedestal connecting core to base cup (y = 70)
    paintBox(g, 20, 70, 39, 25, 70, 44, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 20, 71, 39, 25, 80, 44, P_AMBER_GLOW, 'emissive_glow');
    // Brighter golden inner flame heart (4x6x4)
    paintBox(g, 21, 73, 40, 24, 78, 43, P_FLAME_CORE, 'emissive_glow');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const valveGrid = buildOilValveGrid();
    const finialGrid = buildLanternFinialGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(valveGrid, VALVE_NODE);
    effectiveCtx?.inspectGrid?.(finialGrid, FINIAL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.56,
        metalness: 0.48,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        kineticParts,
    });

    // Attach pivot-centered kinetic assemblies (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, VALVE_NODE, valveGrid, [wx(22.5), wy(50), wz(22)], [wx(22.5), wy(52), wz(22.5)], lodLevel);
    attachKineticChild(handle, FINIAL_NODE, finialGrid, [wx(22.5), wy(58), wz(42)], [wx(22.5), wy(64), wz(42)], lodLevel);

    handle.voxelSizeMeters = VS;
    handle.metrics = Object.freeze({
        ...handle.stats,
        voxelSizeMeters: VS,
        minY: handle.bounds?.min?.y ?? 0,
        bounds: handle.bounds,
    });

    return handle;
}

export const buildVisual = build;
export default build;
