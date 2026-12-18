/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p4s2_half_collapsed_cloister.js
 * Session 5 Unified Variant B (Wave U1F01 / Seat 1) In-Place 6.25cm Refinement Upgrade:
 * `c10_run_half_collapsed_cloister` (半塌拱回廊 / Half-Collapsed Vaulted Stone Cloister).
 * Pack: `pack_c10_ancient_ruins_and_shrines`.
 *
 * Independent upgrade module at 0.0625m (1/16m) resolution with ArchitecturalRelief
 * (`wallFrame`, `archRing`, `steppedPier`) and `paint()` surface craft.
 * Zero side effects at module top-level.
 */

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_half_collapsed_cloister';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    ownerNum: 1003,
    id: 'c10_run_half_collapsed_cloister',
    name: '半塌拱回廊',
    nameEn: 'Half-Collapsed Vaulted Stone Cloister',
    lore: '连绵砂岩拱券仅存半壁残廊，倾颓拱顶裸露楔形老砖，阴湿墙根铺满厚绒青苔与碎瓦。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    buildingRole: 'ruin_enclave',
    tags: Object.freeze(['ancient_ruins', 'half_collapsed_cloister', 'vaulted_arcade', 'lavabo_fountain']),
});

const VS = 0.0625;
const SCALE = 1.6;
const sc = (v) => Math.round(v * SCALE);

const GRID_W = 196;
const GRID_H = 136;
const GRID_D = 168;

// Exact occupied footprint envelope at 0.0625m: X = 16..178 (10.1875m), Z = 16..149 (8.375m)
const ENV_X0 = 16;
const ENV_X1 = 178;
const ENV_Z0 = 16;
const ENV_Z1 = 149;
const BODY_X0 = 26;
const BODY_X1 = 168;
const BODY_Z0 = 26;
const BODY_Z1 = 134;
const GRADE = 0;
const FLOOR1 = 8;
const PLATE = 74;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 97.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 83.0

// Maps original 0.1m voxel coordinates into 0.0625m world-space meters cleanly
const wx = (vx) => Number(((vx * SCALE + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy * SCALE - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz * SCALE + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const BELL_NODE = 'cloister_verdigris_bell';
const CENSER_NODE = 'cloister_sanctuary_censer';
const VANE_NODE = 'cloister_weathervane_finial';

const PALETTE = Object.freeze({
    sandstoneDeep: 0x564a3d,
    sandstoneDark: 0x6b5d4d,
    sandstoneMid: 0x8c7b66,
    sandstoneLight: 0xae9c84,
    sandstoneTrim: 0xc5b49b,
    sandstoneKeystone: 0xd4c4aa,
    sandstoneDamp: 0x4e4a3d,
    sandstoneShadow: 0x5c5042,
    mortarDark: 0x453b31,
    brickVault: 0x9c4e38,
    brickDark: 0x7b3b29,
    terracottaTile: 0xa6543a,
    terracottaRidge: 0xb86245,
    slateWeather: 0x454d59,
    slateDark: 0x353c47,
    mossDark: 0x355c37,
    mossMid: 0x4f7d46,
    mossBright: 0x6ea055,
    ironDark: 0x25282e,
    ironEdge: 0x424854,
    verdigrisMid: 0x4b7f71,
    verdigrisBright: 0x649e8d,
    bronzeGold: 0xc49a4c,
    bronzeDark: 0x8d6c32,
    cedarDark: 0x473122,
    cedarMid: 0x6c4c34,
    cedarEnd: 0x825e42,
    bannerCrimson: 0x7d2926,
    bannerOchre: 0xb8893b,
    lampAmber: 0xffbc52,
    shrineCyan: 0x68dcff,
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
    shortName: 'half_collapsed_cloister',
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: Object.freeze([BODY_X0, BODY_X1, BODY_Z0, BODY_Z1]),
    minY: 0,
});

export const facadePlan = Object.freeze({
    a: BODY_X0,
    b: BODY_X1,
    c: BODY_Z0,
    d: BODY_Z1,
    grade: GRADE,
    plate: PLATE,
    voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([Number(((PLATE - FLOOR1) * VS).toFixed(4))]),
    door: Object.freeze({
        x: wx(60.5),
        y: wy(5),
        z: wz(84),
        widthMeters: Number((35 * VS).toFixed(4)),
        heightMeters: Number((44 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'cloister_courtyard_ambulatory',
            name: '半塌砂岩拱廊与中庭净手池',
            story: 1,
            floorY: wy(5),
            bounds: Object.freeze({
                minX: wx(20),
                maxX: wx(101),
                minZ: wz(20),
                maxZ: wz(78),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'ruin_enclave',
    storageProfile: Object.freeze({
        kind: 'abbey_reliquary_chest',
        slots: 16,
    }),
    interactionSockets: Object.freeze([
        makeSocket('sock_cloister_south', '南侧残拱圣堂入口', [wx(60.5), wy(5), wz(90)], [wx(60.5), wy(5), wz(84)], [wx(60.5), wy(5), wz(74)]),
        makeSocket('sock_verdigris_bell', '西北钟楼铜绿古钟', [wx(26), wy(5), wz(40)], [wx(25), wy(56), wz(25)], [wx(26), wy(5), wz(44)], BELL_NODE),
        makeSocket('sock_sanctuary_censer', '拱廊悬垂铜制长明香炉', [wx(31), wy(5), wz(48)], [wx(31), wy(25), wz(40)], [wx(31), wy(5), wz(52)], CENSER_NODE),
        makeSocket('sock_weathervane', '西北塔顶铜绿风向标', [wx(25), wy(5), wz(42)], [wx(25), wy(76), wz(25)], [wx(25), wy(5), wz(46)], VANE_NODE),
        makeSocket('sock_vigil_shrine', '西北圣龛守夜祭坛', [wx(30), wy(5), wz(34)], [wx(26), wy(12), wz(26)], [wx(32), wy(5), wz(38)]),
        makeSocket('sock_cloister_bench', '北廊抄经石凳', [wx(63), wy(5), wz(32)], [wx(63), wy(9), wz(25)], [wx(63), wy(5), wz(36)]),
        makeSocket('sock_abbey_reliquary', '北廊圣物储藏箱', [wx(44), wy(5), wz(32)], [wx(44), wy(11), wz(25)], [wx(44), wy(5), wz(36)]),
        makeSocket('sock_lavabo_fountain', '中庭八角砂岩净手泉池', [wx(74), wy(5), wz(76)], [wx(74), wy(10), wz(72)], [wx(74), wy(5), wz(78)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: BELL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.2,
        speed: 1.1,
        pivot: Object.freeze([wx(25), wy(66), wz(25)]),
    }),
    Object.freeze({
        node: CENSER_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.18,
        speed: 1.3,
        pivot: Object.freeze([wx(31), wy(35), wz(40)]),
    }),
    Object.freeze({
        node: VANE_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(25), wy(76), wz(25)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_cloister_south',
            kind: 'door',
            socket: 'sock_cloister_south',
            at: Object.freeze([wx(60.5), wy(18), wz(84)]),
        }),
        Object.freeze({
            id: 'control_verdigris_bell',
            kind: 'control',
            socket: 'sock_verdigris_bell',
            node: BELL_NODE,
            at: Object.freeze([wx(25), wy(56), wz(25)]),
        }),
        Object.freeze({
            id: 'control_sanctuary_censer',
            kind: 'control',
            socket: 'sock_sanctuary_censer',
            node: CENSER_NODE,
            at: Object.freeze([wx(31), wy(25), wz(40)]),
        }),
        Object.freeze({
            id: 'control_weathervane',
            kind: 'control',
            socket: 'sock_weathervane',
            node: VANE_NODE,
            at: Object.freeze([wx(25), wy(76), wz(25)]),
        }),
        Object.freeze({
            id: 'station_vigil_shrine',
            kind: 'station',
            domain: 'shrine',
            socket: 'sock_vigil_shrine',
            at: Object.freeze([wx(26), wy(12), wz(26)]),
        }),
        Object.freeze({
            id: 'seat_cloister_bench',
            kind: 'seat',
            socket: 'sock_cloister_bench',
            at: Object.freeze([wx(63), wy(9), wz(25)]),
        }),
        Object.freeze({
            id: 'storage_abbey_reliquary',
            kind: 'storage',
            slots: 16,
            accepts: Object.freeze(['relic', 'scroll', 'herb', 'candle']),
            socket: 'sock_abbey_reliquary',
            at: Object.freeze([wx(44), wy(11), wz(25)]),
        }),
        Object.freeze({
            id: 'water_lavabo_fountain',
            kind: 'water',
            socket: 'sock_lavabo_fountain',
            at: Object.freeze([wx(74), wy(10), wz(64)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // West intact cloister facade lancet stained windows
    Object.freeze({ position: Object.freeze([wx(17), wy(24), wz(32)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(17), wy(24), wz(52)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9ec8b2, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(17), wy(24), wz(70)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0xe6c178, opacity: 0.44 }),
    // North intact cloister facade lancet stained windows
    Object.freeze({ position: Object.freeze([wx(36), wy(24), wz(17)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(60.5), wy(24), wz(17)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x9ec8b2, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(84), wy(24), wz(17)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xe6c178, opacity: 0.44 }),
    // South intact west-bay window & NW belfry turret lancet
    Object.freeze({ position: Object.freeze([wx(30), wy(24), wz(83)]), size: Object.freeze([0.85, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xe6c178, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(25), wy(46), wz(33)]), size: Object.freeze([0.75, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4cc7a, opacity: 0.48 }),
]);

export const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([wx(45), wy(33), wz(85.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([wx(76), wy(31), wz(85.6)]), size: Object.freeze([0.85, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.bannerOchre, pin: 'top', amplitude: 0.08, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([wx(48), wy(35), wz(14.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerCrimson, pin: 'top', amplitude: 0.08, phase: 2.3 }),
    Object.freeze({ position: Object.freeze([wx(73), wy(35), wz(14.6)]), size: Object.freeze([0.85, 1.85]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.bannerOchre, pin: 'top', amplitude: 0.08, phase: 3.1 }),
]);



function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

// =============================================================================
// 6.25CM PAINT() MATERIAL CRAFT PAINTERS
// =============================================================================

function makePainters() {
    const stoneDeep = paint('ashlar', PALETTE.sandstoneDeep);
    const stoneDark = paint('ashlar', PALETTE.sandstoneDark);
    const stoneMid = paint('ashlar', PALETTE.sandstoneMid);
    const stoneLight = paint('ashlar', PALETTE.sandstoneLight);
    const stoneTrim = paint('ashlar', PALETTE.sandstoneTrim);
    const stoneKey = paint('ashlar', PALETTE.sandstoneKeystone);
    const stoneDamp = paint('ashlar', PALETTE.sandstoneDamp);
    const stoneShadow = paint('ashlar', PALETTE.sandstoneShadow);
    const mortar = paint('plaster', PALETTE.mortarDark);
    const brick = paint('ashlar', PALETTE.brickVault);
    const brickDark = paint('ashlar', PALETTE.brickDark);
    const tileTerra = paint('tile', PALETTE.terracottaTile);
    const tileRidge = paint('tile', PALETTE.terracottaRidge);
    const tileSlate = paint('tile', PALETTE.slateWeather);
    const tileSlateDark = paint('tile', PALETTE.slateDark);
    const mossDark = paint('thatch', PALETTE.mossDark);
    const mossMid = paint('thatch', PALETTE.mossMid);
    const mossBright = paint('thatch', PALETTE.mossBright);
    const ironDark = paint('metal', PALETTE.ironDark);
    const ironEdge = paint('metal', PALETTE.ironEdge);
    const verdigris = paint('metal', PALETTE.verdigrisMid);
    const verdigrisBright = paint('metal', PALETTE.verdigrisBright);
    const bronzeGold = paint('metal', PALETTE.bronzeGold);
    const bronzeDark = paint('metal', PALETTE.bronzeDark);
    const cedarDark = paint('timber', PALETTE.cedarDark);
    const cedarMid = paint('timber', PALETTE.cedarMid);
    const cedarEnd = paint('endgrain', PALETTE.cedarEnd);

    /**
     * Multi-course weathered sandstone ashlar with damp rising ground-line,
     * mossy lower joints, and under-eave ambient darkening.
     */
    const wallAshlar = (allowMoss = true, eaveY = PLATE) => (x, y, z) => {
        const course = Math.floor(y / 5);
        const bx = Math.floor((x + (course & 1) * 4) / 9);
        const bz = Math.floor((z + (course & 1) * 4) / 9);
        const h = hash3(bx, course, bz);
        // Under-eave shadow band
        if (eaveY > 0 && y >= eaveY - 5 && y <= eaveY - 2) {
            return h < 90 ? stoneDeep(x, y, z) : stoneShadow(x, y, z);
        }
        // Wall-base dampness & moss creep (lowest ~1.4m)
        if (allowMoss && y <= 22) {
            const mh = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3));
            if (y <= 14 && mh < 58) return mh < 26 ? mossDark(x, y, z) : mossMid(x, y, z);
            if (y <= 22 && mh < 26) return mossDark(x, y, z);
            if (y <= 16 && h < 140) return stoneDamp(x, y, z);
        }
        if (h < 72) return stoneDark(x, y, z);
        if (h < 188) return stoneMid(x, y, z);
        return stoneLight(x, y, z);
    };

    const flagstone = (x, y, z) => {
        const tx = Math.floor(x / 6);
        const tz = Math.floor(z / 6);
        const isJoint = (x % 6 === 0) || (z % 6 === 0);
        const h = hash3(tx, 8, tz);
        if (isJoint) {
            return h < 95 ? mossDark(x, y, z) : mortar(x, y, z);
        }
        if (h < 38) return mossMid(x, y, z);
        if (h < 130) return stoneDark(x, y, z);
        return h < 210 ? stoneMid(x, y, z) : stoneLight(x, y, z);
    };

    const roofTile = (x, y, z) => {
        const isRib = ((x + z) % 3 === 0);
        const h = hash3(Math.floor(x / 4), y, Math.floor(z / 4));
        if (h < 22) return mossDark(x, y, z);
        if (isRib) return h < 145 ? tileRidge(x, y, z) : tileTerra(x, y, z);
        return h < 135 ? tileSlate(x, y, z) : tileSlateDark(x, y, z);
    };

    return {
        stoneDeep,
        stoneDark,
        stoneMid,
        stoneLight,
        stoneTrim,
        stoneKey,
        stoneDamp,
        stoneShadow,
        mortar,
        brick,
        brickDark,
        tileTerra,
        tileRidge,
        tileSlate,
        tileSlateDark,
        mossDark,
        mossMid,
        mossBright,
        ironDark,
        ironEdge,
        verdigris,
        verdigrisBright,
        bronzeGold,
        bronzeDark,
        cedarDark,
        cedarMid,
        cedarEnd,
        wallAshlar,
        flagstone,
        roofTile,
    };
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let x = ax; x <= bx; x++) {
        for (let y = ay; y <= by; y++) {
            for (let z = az; z <= bz; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

/**
 * Clears the semicircular void under an arch opening so archRing voussoirs
 * frame a genuine open vaulted passage or window embrasure.
 */
function clearArchVoid(g, face, plane, center, spring, radius, dMin, dMax) {
    const side = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;
    for (let u = -radius + 1; u <= radius - 1; u++) {
        const maxV = Math.floor(Math.sqrt(Math.max(0, (radius - 0.5) ** 2 - u * u)));
        for (let v = 0; v <= maxV; v++) {
            for (let d = dMin; d <= dMax; d++) {
                const x = side ? plane + sign * d : center + u;
                const y = spring + v;
                const z = side ? center + u : plane + sign * d;
                if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
                    g.clear(x, y, z);
                }
            }
        }
    }
}

// =============================================================================
// SCALED 6.25CM KINETIC SUB-GRIDS (IDENTICAL NODE NAMES & WORLD PROPORTIONS)
// =============================================================================

function buildVerdigrisBellGrid(P) {
    const sx = 12;
    const sy = 16;
    const sz = 12;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    // Forged iron yoke & suspension crown
    sub.box(4, 12, 4, 7, 15, 7, P.ironDark, 'metal');
    sub.box(3, 13, 5, 8, 14, 6, P.ironEdge, 'metal');
    // Upper bell shoulder & inscribed bronze waist
    sub.box(3, 7, 3, 8, 11, 8, P.verdigris, 'metal');
    sub.box(3, 9, 3, 8, 9, 8, P.bronzeGold, 'metal');
    // Flared verdigris skirt & gilded sound-bow lip
    sub.box(2, 3, 2, 9, 6, 9, P.verdigris, 'metal');
    sub.box(1, 1, 1, 10, 2, 10, P.verdigrisBright, 'metal');
    sub.box(0, 0, 0, 11, 1, 11, P.bronzeGold, 'metal');
    // Hollow bell interior + iron clapper
    clearBox(sub, 2, 0, 2, 9, 5, 9);
    sub.box(5, 0, 5, 6, 4, 6, P.ironDark, 'metal');
    sub.box(4, 0, 4, 7, 1, 7, P.ironEdge, 'metal');
    return sub;
}

function buildSanctuaryCenserGrid(P) {
    const sx = 10;
    const sy = 16;
    const sz = 10;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    // Suspension chain & tri-hook canopy
    sub.box(4, 9, 4, 5, 15, 5, P.ironDark, 'metal');
    sub.box(2, 8, 2, 7, 9, 7, P.bronzeDark, 'metal');
    // Pierced bronze ember basket
    sub.box(1, 3, 1, 8, 7, 8, P.bronzeGold, 'metal');
    clearBox(sub, 2, 4, 1, 7, 6, 8);
    clearBox(sub, 1, 4, 2, 8, 6, 7);
    // Warm sanctuary ember core
    sub.box(3, 4, 3, 6, 6, 6, PALETTE.lampAmber, 'emissive_glow');
    // Fluted verdigris bowl & pendant finial
    sub.box(2, 1, 2, 7, 2, 7, P.verdigris, 'metal');
    sub.box(4, 0, 4, 5, 1, 5, P.bronzeGold, 'metal');
    return sub;
}

function buildWeathervaneGrid(P) {
    const sx = 20;
    const sy = 13;
    const sz = 6;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    // Central wrought-iron spindle & cardinal collar
    sub.box(9, 0, 2, 10, 12, 3, P.ironDark, 'metal');
    sub.box(8, 3, 1, 11, 4, 4, P.bronzeDark, 'metal');
    // Gilded directional arrow shaft
    sub.box(1, 7, 2, 18, 8, 3, P.bronzeGold, 'metal');
    // Swallowtail verdigris vane fin (left)
    sub.box(0, 5, 2, 4, 10, 3, P.verdigris, 'metal');
    clearBox(sub, 0, 7, 2, 1, 8, 3);
    // Spearhead pointer (right) & finial orb
    sub.box(15, 6, 2, 17, 9, 3, P.bronzeGold, 'metal');
    sub.box(18, 7, 2, 19, 8, 3, P.bronzeGold, 'metal');
    sub.box(9, 11, 2, 10, 12, 3, P.verdigrisBright, 'metal');
    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.56,
        metalness: 0.54,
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

// =============================================================================
// MAIN 6.25CM CLOISTER BUILDER WITH ARCHITECTURAL RELIEF
// =============================================================================

function buildBaseGrid(P) {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
    const stoneWall = P.wallAshlar(true, PLATE);
    const stoneUpper = P.wallAshlar(false, 0);

    // -------------------------------------------------------------------------
    // 1. Grounded Stepped Weathered Sandstone Plinth (y = 0..7, X = 16..178, Z = 19..141)
    // -------------------------------------------------------------------------
    g.box(ENV_X0, 0, 19, ENV_X1, 5, 141, P.wallAshlar(true, 0), 'stone');
    g.box(ENV_X0 + 1, 6, 20, ENV_X1 - 1, 7, 140, (x, y, z) =>
        y === 7 && (x === ENV_X0 + 1 || x === ENV_X1 - 1 || z === 20 || z === 140)
            ? P.stoneTrim(x, y, z)
            : P.wallAshlar(true, 0)(x, y, z),
        'stone',
    );
    // South ceremonial stepped entrance stairs (z = 141..149) & North sanctuary terrace apron (z = 16..19)
    g.box(74, 0, 141, 120, 5, 143, P.wallAshlar(true, 0), 'stone');
    g.box(74, 5, 143, 120, 5, 143, P.stoneTrim, 'stone');
    g.box(74, 0, 144, 120, 3, 146, P.wallAshlar(true, 0), 'stone');
    g.box(74, 3, 146, 120, 3, 146, P.stoneTrim, 'stone');
    g.box(74, 0, 147, 120, 1, ENV_Z1, P.wallAshlar(true, 0), 'stone');
    g.box(74, 1, ENV_Z1, 120, 1, ENV_Z1, P.stoneTrim, 'stone');
    // Flanking low stair cheek walls
    g.box(72, 0, 141, 74, 7, 147, P.stoneTrim, 'stone');
    g.box(120, 0, 141, 122, 7, 147, P.stoneTrim, 'stone');
    // North terrace apron
    g.box(74, 0, ENV_Z0, 120, 5, 19, P.wallAshlar(true, 0), 'stone');
    g.box(74, 5, ENV_Z0, 120, 5, ENV_Z0 + 1, P.stoneTrim, 'stone');

    // Courtyard garth mossy flagstone pavement (y = 7)
    g.box(29, 7, 29, 165, 7, 131, P.flagstone, 'stone');

    // -------------------------------------------------------------------------
    // 2. Intact West Exterior Wall (x = 26..32) & North Exterior Wall (z = 26..32)
    // -------------------------------------------------------------------------
    g.box(BODY_X0, FLOOR1, BODY_Z0, 32, PLATE, BODY_Z1, stoneWall, 'stone');
    g.box(BODY_X0, FLOOR1, BODY_Z0, BODY_X1, PLATE, 32, stoneWall, 'stone');

    // Molded water-table plinth base (y = 8..11), dado stringcourse (y = 26..27) & eave cornice (y = 71..74)
    g.box(BODY_X0 - 1, FLOOR1, BODY_Z0 - 1, BODY_X0, 10, BODY_Z1 + 1, P.stoneTrim, 'stone');
    g.box(BODY_X0 - 1, FLOOR1, BODY_Z0 - 1, BODY_X1 + 1, 10, BODY_Z0, P.stoneTrim, 'stone');
    g.box(BODY_X0 - 1, 26, BODY_Z0 - 1, BODY_X0, 27, BODY_Z1, P.stoneTrim, 'stone');
    g.box(BODY_X0 - 1, 26, BODY_Z0 - 1, BODY_X1, 27, BODY_Z0, P.stoneTrim, 'stone');
    // Projecting cornice & dentil corbel band under eaves
    g.box(BODY_X0 - 2, PLATE - 2, BODY_Z0 - 2, 33, PLATE, BODY_Z1 + 1, P.stoneTrim, 'stone');
    g.box(BODY_X0 - 2, PLATE - 2, BODY_Z0 - 2, BODY_X1 + 1, PLATE, 33, P.stoneTrim, 'stone');
    for (let z = BODY_Z0; z <= BODY_Z1; z += 4) {
        g.box(BODY_X0 - 2, PLATE - 4, z, BODY_X0 - 1, PLATE - 3, z + 1, P.stoneKey, 'stone');
    }
    for (let x = BODY_X0; x <= BODY_X1; x += 4) {
        g.box(x, PLATE - 4, BODY_Z0 - 2, x + 1, PLATE - 3, BODY_Z0 - 1, P.stoneKey, 'stone');
    }

    // Alternating long-and-short sandstone corner quoins on intact NW, SW, NE corners
    for (let y = 12; y <= PLATE - 5; y += 6) {
        const longArm = ((y / 6) & 1) === 0 ? 5 : 3;
        const shortArm = 8 - longArm;
        // NW corner
        g.box(BODY_X0 - 1, y, BODY_Z0 - 1, BODY_X0 + longArm, y + 3, BODY_Z0, P.stoneKey, 'stone');
        g.box(BODY_X0 - 1, y, BODY_Z0 - 1, BODY_X0, y + 3, BODY_Z0 + shortArm, P.stoneKey, 'stone');
        // SW corner
        g.box(BODY_X0 - 1, y, BODY_Z1, BODY_X0 + longArm, y + 3, BODY_Z1 + 1, P.stoneKey, 'stone');
        g.box(BODY_X0 - 1, y, BODY_Z1 - shortArm, BODY_X0, y + 3, BODY_Z1 + 1, P.stoneKey, 'stone');
        // NE corner
        g.box(BODY_X1 - longArm, y, BODY_Z0 - 1, BODY_X1 + 1, y + 3, BODY_Z0, P.stoneKey, 'stone');
        g.box(BODY_X1, y, BODY_Z0 - 1, BODY_X1 + 1, y + 3, BODY_Z0 + shortArm, P.stoneKey, 'stone');
    }

    // -------------------------------------------------------------------------
    // 3. Half-Collapsed South Perimeter Wall (z = 128..134) & East Ruined Wall (x = 162..168)
    // -------------------------------------------------------------------------
    // West-side intact south bay (x = 26..78, y = 8..70)
    g.box(BODY_X0, FLOOR1, 128, 78, 70, BODY_Z1, stoneWall, 'stone');
    g.box(BODY_X0 - 1, FLOOR1, BODY_Z1, 78, 10, BODY_Z1 + 1, P.stoneTrim, 'stone');
    g.box(BODY_X0 - 1, 26, BODY_Z1, 78, 27, BODY_Z1 + 1, P.stoneTrim, 'stone');
    g.box(BODY_X0 - 1, 69, 128, 78, 70, BODY_Z1 + 1, P.stoneTrim, 'stone');

    // South-east fractured sanctuary wall (x = 115..168, z = 128..134) stepping organically from y = 58 down to y = 29
    for (let x = 115; x <= BODY_X1; x++) {
        const ruinTop = Math.max(29, 58 - Math.floor((x - 115) * 0.54) + ((x % 7 === 0) ? 3 : 0));
        g.box(x, FLOOR1, 128, x, ruinTop - 2, BODY_Z1, stoneWall, 'stone');
        g.box(x, Math.max(FLOOR1, ruinTop - 1), 128, x, ruinTop, BODY_Z1, (px, py, pz) =>
            ((px + pz) & 1) === 0 ? P.brick(px, py, pz) : P.brickDark(px, py, pz),
            'stone',
        );
    }

    // East ruined wall (x = 162..168, z = 32..128) stepping from intact north (y = 74) down to low ruin (y = 29)
    for (let z = 32; z <= 128; z++) {
        const ruinTop = z < 70 ? PLATE : Math.max(29, 70 - Math.floor((z - 70) * 0.71) + ((z % 8 === 0) ? 2 : 0));
        g.box(162, FLOOR1, z, BODY_X1, ruinTop - (z >= 70 ? 2 : 0), z, stoneWall, 'stone');
        if (z >= 70) {
            g.box(162, Math.max(FLOOR1, ruinTop - 1), z, BODY_X1, ruinTop, z, (px, py, pz) =>
                ((px + pz) & 1) === 0 ? P.brick(px, py, pz) : P.brickDark(px, py, pz),
                'stone',
            );
        }
    }

    // South Portal Header Bridge & Grand ArchitecturalRelief Portal Arch + Flanking Stepped Piers
    g.box(74, 56, 128, 120, 62, BODY_Z1 + 1, (x, y, z) =>
        y >= 61 ? P.brick(x, y, z) : P.stoneTrim(x, y, z),
        'stone',
    );
    const southFrame = wallFrame(g, 'front', BODY_Z1);
    steppedPier(southFrame, { center: 76, base: FLOOR1, spring: 44, half: 3, stone: P.stoneMid, trim: P.stoneTrim });
    steppedPier(southFrame, { center: 118, base: FLOOR1, spring: 44, half: 3, stone: P.stoneMid, trim: P.stoneTrim });
    archRing(southFrame, {
        center: 97,
        spring: 42,
        radius: 17,
        thickness: 4,
        depth: 4,
        stone: P.stoneTrim,
        joint: P.mortar,
        key: P.stoneKey,
    });
    // Glowing sanctuary rune plaque embedded at portal crown keystone
    g.box(95, 58, BODY_Z1 + 1, 99, 61, BODY_Z1 + 3, PALETTE.shrineCyan, 'emissive_rune');
    // Unobstructed south main portal opening (x = 80..114, y = 8..42, plus open semicircle up to y = 58)
    clearBox(g, 80, FLOOR1, 125, 114, 42, 139);
    clearArchVoid(g, 'front', BODY_Z1, 97, 42, 17, -6, 3);

    // -------------------------------------------------------------------------
    // 4. Inner L-Wing Vaulted Colonnade Arcade (with ArchitecturalRelief piers & arches)
    // -------------------------------------------------------------------------
    // West arcade wall (x = 69..74, z = 70..128) facing +X into the open courtyard
    g.box(69, FLOOR1, 70, 74, 70, 128, stoneWall, 'stone');
    g.box(69, 68, 70, 75, 70, 128, P.stoneTrim, 'stone');
    const westArcadeFrame = wallFrame(g, 'right', 74);
    for (const pu of [74, 98, 122]) {
        steppedPier(westArcadeFrame, { center: pu, base: FLOOR1, spring: 38, half: 3, stone: P.stoneMid, trim: P.stoneTrim });
    }
    for (const au of [86, 110]) {
        archRing(westArcadeFrame, {
            center: au,
            spring: 38,
            radius: 8,
            thickness: 3,
            depth: 4,
            stone: P.stoneLight,
            joint: P.mortar,
            key: P.stoneKey,
        });
        clearBox(g, 68, FLOOR1, au - 8, 76, 38, au + 8);
        clearArchVoid(g, 'right', 74, au, 38, 8, -6, 2);
    }

    // North arcade wall (x = 69..162, z = 69..74) facing +Z into the open courtyard
    g.box(69, FLOOR1, 69, 162, 70, 74, stoneWall, 'stone');
    g.box(69, 68, 69, 162, 70, 75, P.stoneTrim, 'stone');
    const northArcadeFrame = wallFrame(g, 'front', 74);
    for (const pu of [77, 105, 133, 160]) {
        steppedPier(northArcadeFrame, { center: pu, base: FLOOR1, spring: 38, half: 3, stone: P.stoneMid, trim: P.stoneTrim });
    }
    for (const [au, rad] of [[91, 8], [119, 8], [147, 7]]) {
        archRing(northArcadeFrame, {
            center: au,
            spring: 38,
            radius: rad,
            thickness: 3,
            depth: 4,
            stone: P.stoneLight,
            joint: P.mortar,
            key: P.stoneKey,
        });
        clearBox(g, au - rad, FLOOR1, 68, au + rad, 38, 76);
        clearArchVoid(g, 'front', 74, au, 38, rad, -6, 2);
    }

    // -------------------------------------------------------------------------
    // 5. Intact L-Wing Vaulted Roof -> Half-Collapsed Exposed Brick Ribs & Cedar Rafters
    // -------------------------------------------------------------------------
    // North wing pitched roof (x = 22..154, z = 22..77, y = 75..98)
    for (let step = 0; step <= 23; step++) {
        const y = 75 + step;
        const z0 = 22 + step;
        const z1 = 77 - step;
        if (z0 > z1) break;
        const x1 = Math.max(93, 154 - step * 2);
        // Shell roof edges & ridge to save hidden core verts while keeping solid eaves
        const isRidge = (z1 - z0) <= 3;
        if (isRidge) {
            g.box(22, y, z0, x1, y, z1, P.tileRidge, 'slate');
        } else {
            g.box(22, y, z0, x1, y, z0 + 2, (px, py, pz) =>
                px >= x1 - 3 ? P.brick(px, py, pz) : P.roofTile(px, py, pz),
                'slate',
            );
            g.box(22, y, z1 - 2, x1, y, z1, (px, py, pz) =>
                px >= x1 - 3 ? P.brick(px, py, pz) : P.roofTile(px, py, pz),
                'slate',
            );
            // West gable infill at x = 22..24 and exposed jagged brick rib at fracture x1-3..x1
            g.box(22, y, z0 + 2, 24, y, z1 - 2, stoneUpper, 'stone');
            g.box(x1 - 3, y, z0 + 2, x1, y, z1 - 2, P.brick, 'stone');
        }
    }

    // West wing pitched roof (x = 22..77, z = 74..131, y = 75..98)
    for (let step = 0; step <= 23; step++) {
        const y = 75 + step;
        const x0 = 22 + step;
        const x1 = 77 - step;
        if (x0 > x1) break;
        const z1 = Math.max(86, 131 - step * 2);
        const isRidge = (x1 - x0) <= 3;
        if (isRidge) {
            g.box(x0, y, 74, x1, y, z1, P.tileRidge, 'slate');
        } else {
            g.box(x0, y, 74, x0 + 2, y, z1, (px, py, pz) =>
                pz >= z1 - 3 ? P.brick(px, py, pz) : P.roofTile(px, py, pz),
                'slate',
            );
            g.box(x1 - 2, y, 74, x1, y, z1, (px, py, pz) =>
                pz >= z1 - 3 ? P.brick(px, py, pz) : P.roofTile(px, py, pz),
                'slate',
            );
            g.box(x0 + 2, y, z1 - 3, x1 - 2, y, z1, P.brick, 'stone');
        }
    }

    // Exposed cedar roof rafters spanning the fractured east/south ceiling bays (anchored to masonry)
    for (const rx of [99, 118, 138, 152]) {
        g.box(rx, 72, 29, rx + 2, 74, 72, P.cedarMid, 'wood');
        g.box(rx, 72, 28, rx + 2, 74, 28, P.cedarEnd, 'wood');
        g.box(rx, 72, 73, rx + 2, 74, 73, P.cedarEnd, 'wood');
    }
    for (const rz of [93, 112, 124]) {
        g.box(29, 72, rz, 72, 74, rz + 2, P.cedarMid, 'wood');
        g.box(28, 72, rz, 28, 74, rz + 2, P.cedarEnd, 'wood');
        g.box(73, 72, rz, 73, 74, rz + 2, P.cedarEnd, 'wood');
    }

    // -------------------------------------------------------------------------
    // 6. NW Abbey Bell-Turret Pinnacle (x = 26..54, z = 26..54, y = 74..122)
    // -------------------------------------------------------------------------
    g.box(26, 74, 26, 54, 107, 54, (x, y, z) =>
        (y === 86 || y === 87 || y === 106 || y === 107) ? P.stoneTrim(x, y, z) : stoneUpper(x, y, z),
        'stone',
    );
    // Projecting belfry belt-course & cornice
    g.box(25, 86, 25, 55, 87, 55, P.stoneTrim, 'stone');
    g.box(25, 106, 25, 55, 107, 55, P.stoneTrim, 'stone');
    // Hollow interior belfry chamber
    clearBox(g, 32, 88, 32, 48, 104, 48);

    // Four arched belfry openings with ArchitecturalRelief archRings on all 4 turret faces
    const turretFaces = [
        { face: 'front', plane: 54 },
        { face: 'rear', plane: 26 },
        { face: 'left', plane: 26 },
        { face: 'right', plane: 54 },
    ];
    for (const tf of turretFaces) {
        const frame = wallFrame(g, tf.face, tf.plane);
        archRing(frame, {
            center: 40,
            spring: 97,
            radius: 5,
            thickness: 2,
            depth: 3,
            stone: P.stoneTrim,
            joint: P.mortar,
            key: P.stoneKey,
        });
    }
    clearBox(g, 35, 89, 48, 45, 97, 56);
    clearBox(g, 35, 89, 24, 45, 97, 32);
    clearBox(g, 24, 89, 35, 32, 97, 45);
    clearBox(g, 48, 89, 35, 56, 97, 45);
    for (const tf of turretFaces) {
        clearArchVoid(g, tf.face, tf.plane, 40, 97, 5, -6, 2);
    }

    // Stepped terracotta & verdigris hipped pyramid spire cap (y = 108..120)
    for (let s = 0; s <= 12; s++) {
        const y = 108 + s;
        const x0 = 26 + s;
        const x1 = 54 - s;
        const z0 = 26 + s;
        const z1 = 54 - s;
        if (x0 > x1 || z0 > z1) break;
        const col = (s & 1) === 0 ? P.tileTerra : P.verdigris;
        g.box(x0, y, z0, x1, y, z1, col, 'slate');
        if (x1 - x0 >= 6 && z1 - z0 >= 6) {
            clearBox(g, x0 + 2, y, z0 + 2, x1 - 2, y, z1 - 2);
        }
    }
    // Gilded bronze pinnacle finial base (y = 120..122, height = 123 * 0.0625 = 7.6875m)
    g.box(38, 120, 38, 42, 122, 42, P.bronzeGold, 'metal');

    // -------------------------------------------------------------------------
    // 7. Lancet Window Embrasures, Mullions, Sills & ArchRings (matching 8 glassPanes)
    // -------------------------------------------------------------------------
    const westWallFrame = wallFrame(g, 'left', BODY_X0);
    for (const wzOrig of [32, 52, 70]) {
        const cz = sc(wzOrig);
        archRing(westWallFrame, {
            center: cz,
            spring: 44,
            radius: 5,
            thickness: 2,
            depth: 3,
            stone: P.stoneTrim,
            joint: P.mortar,
            key: P.stoneKey,
        });
        clearBox(g, 24, 29, cz - 5, 33, 44, cz + 5);
        clearArchVoid(g, 'left', BODY_X0, cz, 44, 5, -7, 2);
        // Molded projecting window sill & slender center stone mullion
        g.box(24, 27, cz - 7, 26, 28, cz + 7, P.stoneKey, 'stone');
        g.box(28, 29, cz, 29, 48, cz, P.stoneTrim, 'stone');
    }

    const northWallFrame = wallFrame(g, 'rear', BODY_Z0);
    for (const [wxOrig, rad] of [[36, 5], [60.5, 6], [84, 5]]) {
        const cx = sc(wxOrig);
        archRing(northWallFrame, {
            center: cx,
            spring: 44,
            radius: rad,
            thickness: 2,
            depth: 3,
            stone: P.stoneTrim,
            joint: P.mortar,
            key: P.stoneKey,
        });
        clearBox(g, cx - rad, 29, 24, cx + rad, 44, 33);
        clearArchVoid(g, 'rear', BODY_Z0, cx, 44, rad, -7, 2);
        g.box(cx - rad - 2, 27, 24, cx + rad + 2, 28, 26, P.stoneKey, 'stone');
        g.box(cx, 29, 28, cx, 44 + rad - 1, 29, P.stoneTrim, 'stone');
    }

    // South-west intact bay lancet window (x ~ 48, z = 128..134)
    const swCx = sc(30);
    archRing(southFrame, {
        center: swCx,
        spring: 44,
        radius: 5,
        thickness: 2,
        depth: 3,
        stone: P.stoneTrim,
        joint: P.mortar,
        key: P.stoneKey,
    });
    clearBox(g, swCx - 5, 29, 127, swCx + 5, 44, 136);
    clearArchVoid(g, 'front', BODY_Z1, swCx, 44, 5, -7, 2);
    g.box(swCx - 7, 27, BODY_Z1, swCx + 7, 28, BODY_Z1 + 2, P.stoneKey, 'stone');
    g.box(swCx, 29, 131, swCx, 48, 132, P.stoneTrim, 'stone');

    // NW turret lower lancet window (x = 40, z = 51..54, y = 67..80)
    clearBox(g, 36, 67, 49, 44, 80, 55);
    g.box(35, 66, 54, 45, 67, 55, P.stoneKey, 'stone');

    // -------------------------------------------------------------------------
    // 8. Courtyard Garth Dry-Masonry Octagonal-Shouldered Lavabo Fountain (zero baked water)
    // -------------------------------------------------------------------------
    // Matches waterLayout pool: x = 102..134, z = 90..115, bottomY = 0.6m (y=9), rimY = 1.1m (y=17)
    g.box(99, 8, 86, 138, 9, 118, P.wallAshlar(true, 0), 'stone');
    // Four perimeter rim walls with chamfered coping stone
    g.box(99, 10, 86, 101, 16, 118, P.wallAshlar(true, 0), 'stone');
    g.box(136, 10, 86, 138, 16, 118, P.wallAshlar(true, 0), 'stone');
    g.box(99, 10, 86, 138, 16, 89, P.wallAshlar(true, 0), 'stone');
    g.box(99, 10, 116, 138, 16, 118, P.wallAshlar(true, 0), 'stone');
    // Molded coping rim at y = 17
    g.box(98, 17, 85, 102, 17, 119, P.stoneTrim, 'stone');
    g.box(135, 17, 85, 139, 17, 119, P.stoneTrim, 'stone');
    g.box(98, 17, 85, 139, 17, 89, P.stoneTrim, 'stone');
    g.box(98, 17, 115, 139, 17, 119, P.stoneTrim, 'stone');
    // Central moss-draped lavabo pedestal + glowing spring rune core + bronze spouts
    g.box(114, 10, 98, 122, 21, 106, P.wallAshlar(true, 0), 'stone');
    g.box(115, 22, 99, 121, 26, 105, PALETTE.shrineCyan, 'emissive_rune');
    g.box(114, 27, 98, 122, 31, 106, P.verdigris, 'metal');
    g.box(112, 28, 101, 124, 30, 103, P.bronzeGold, 'metal');

    // -------------------------------------------------------------------------
    // 9. Cloister Ambulatory Furnishings & Grounded Fallen Ruin Rubble
    // -------------------------------------------------------------------------
    // NW Vigil Shrine Altar + glowing shrine niche
    g.box(35, FLOOR1, 35, 50, 19, 46, P.stoneTrim, 'stone');
    g.box(34, 19, 34, 51, 20, 47, P.stoneKey, 'stone');
    g.box(38, 21, 35, 44, 25, 37, PALETTE.shrineCyan, 'emissive_rune');
    // North cloister 16-slot Abbey Reliquary Chest & Stone Reading Bench
    g.box(64, FLOOR1, 35, 77, 19, 45, P.cedarDark, 'wood');
    g.box(64, 19, 35, 77, 21, 45, P.verdigris, 'metal');
    g.box(69, 16, 45, 72, 18, 45, P.bronzeGold, 'metal');
    g.box(91, FLOOR1, 35, 110, 14, 43, P.stoneLight, 'stone');
    g.box(90, 14, 34, 111, 15, 44, P.stoneTrim, 'stone');
    // Open-sky stone vigil brazier in west cloister bay
    g.box(45, FLOOR1, 93, 54, 18, 102, P.stoneDark, 'stone');
    g.box(44, 17, 92, 55, 18, 103, P.stoneTrim, 'stone');
    g.box(48, 19, 96, 51, 22, 99, PALETTE.lampAmber, 'emissive_glow');
    // Grounded fallen masonry & moss-covered terracotta debris piles in SE ruin corner
    g.box(144, FLOOR1, 109, 157, 13, 122, (x, y, z) =>
        ((x + z) % 4 === 0) ? P.tileTerra(x, y, z) : P.stoneDark(x, y, z),
        'stone',
    );
    g.box(147, 14, 112, 154, 18, 119, P.mossBright, 'foliage');

    // -------------------------------------------------------------------------
    // 10. Exterior Stepped Buttresses (ArchitecturalRelief steppedPier), Lanterns & Crossbars
    // -------------------------------------------------------------------------
    for (const wu of [42, 74, 102, 130]) {
        steppedPier(westWallFrame, { center: wu, base: FLOOR1, spring: 64, half: 3, stone: P.stoneMid, trim: P.stoneTrim });
    }
    for (const nu of [42, 80, 118, 158]) {
        steppedPier(northWallFrame, { center: nu, base: FLOOR1, spring: 64, half: 3, stone: P.stoneMid, trim: P.stoneTrim });
    }

    // Forged iron & amber shrine lanterns flanking South portal and North sanctuary
    const lanterns = [
        [74, 35, 137, 134, 139],
        [117, 35, 137, 134, 139],
        [72, 35, 21, 21, 26],
        [118, 35, 21, 21, 26],
    ];
    for (const [lx, ly, lz, bz0, bz1] of lanterns) {
        g.box(lx, ly - 3, bz0, lx + 3, ly - 1, bz1, P.ironDark, 'metal');
        g.box(lx, ly, lz, lx + 3, ly + 4, lz + 3, PALETTE.lampAmber, 'emissive_glow');
        g.box(lx - 1, ly + 5, lz - 1, lx + 4, ly + 5, lz + 4, P.bronzeGold, 'metal');
    }

    // Banner crossbars anchored solidly to masonry walls
    g.box(66, 67, 134, 78, 69, 138, P.bronzeGold, 'metal');
    g.box(115, 53, 134, 128, 55, 138, P.bronzeGold, 'metal');
    for (const bx of [77, 117]) {
        g.box(bx - 6, 70, 22, bx + 6, 72, 26, P.bronzeGold, 'metal');
    }

    return g;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "cloister_lavabo_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 1785,
    spillRimY: 1.1,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "cloister_lavabo_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 1.3375,
          y: 1.1,
          z: 1.2438,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.68,
      }),
      Object.freeze({
        id: "cloister_lavabo_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 1.3375,
          y: 1.25,
          z: 0.5438,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "cloister_lavabo_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 1.3375,
      y: 1.35,
      z: 1.2438,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const P = makePainters();
    const g = buildBaseGrid(P);
    const bellGrid = buildVerdigrisBellGrid(P);
    const censerGrid = buildSanctuaryCenserGrid(P);
    const vaneGrid = buildWeathervaneGrid(P);

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(bellGrid, BELL_NODE);
    effectiveCtx?.inspectGrid?.(censerGrid, CENSER_NODE);
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.86,
        metalness: 0.16,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        clothParts,
        kineticParts,
    });

    attachKineticChild(handle, BELL_NODE, bellGrid, [wx(25), wy(56), wz(25)], [wx(25), wy(66), wz(25)], lodLevel);
    attachKineticChild(handle, CENSER_NODE, censerGrid, [wx(31), wy(25), wz(40)], [wx(31), wy(35), wz(40)], lodLevel);
    attachKineticChild(handle, VANE_NODE, vaneGrid, [wx(25), wy(76), wz(25)], [wx(25), wy(76), wz(25)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,7.75,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.1,"hz":3.35,"floorY":0,"ceiling":6.5875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
