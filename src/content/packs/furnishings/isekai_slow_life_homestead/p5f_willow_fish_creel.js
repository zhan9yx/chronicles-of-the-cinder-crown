/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_willow_fish_creel.js
 * Phase 5 (Wave P5B16) Homestead Riverside Furnishing Upgrade:
 * `c6_home_willow_fish_creel` (柳编鱼篓 / Woven Willow Fish Creel & Angler Gear).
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

export const entryId = 'c6_home_willow_fish_creel';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c6_home_willow_fish_creel',
    name: '柳编鱼篓',
    nameEn: 'Woven Willow Fish Creel & Angler Gear',
    lore: '河岸青石与浅木栈板矮底座上立一只饱满精致的田园柳条编织背篓式鱼篓，配皮革肩带与铜扣柳编掀盖，篓口露银蓝溪鱼与翠绿水草，旁倚竹制钓竿、木柄抄网、浮漂饵盒及渔人暖光铜油灯。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    actionId: 'inspect_willow_fish_creel',
    tags: Object.freeze(['furnishing', 'homestead', 'fishing', 'willow_creel', 'storage']),
});

const VS = 0.014;
const GRID_W = 81;
const GRID_H = 88;
const GRID_D = 65;

// Exact occupied footprint envelope: X = 4..76 (1.022m), Z = 4..60 (0.798m)
const ENV_X0 = 4;
const ENV_X1 = 76;
const ENV_Z0 = 4;
const ENV_Z1 = 60;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 40.5 -> wx(40) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 32.5 -> wz(32) === 0

const CREEL_CX = 28;
const CREEL_CZ = 32;
const LID_HINGE_Y = 39;
const LID_HINGE_Z = CREEL_CZ - 11.5;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LID_NODE = 'willow_creel_lid';

const PALETTE = Object.freeze({
    stoneDark: 0x4b535c,
    stoneMid: 0x67707a,
    stoneLight: 0x86909c,
    pebbleWarm: 0x7a766d,
    cedarPale: 0xc29b6b,
    cedarMid: 0x9c7448,
    cedarDark: 0x6e4e2e,
    willowLight: 0xd9b36c,
    willowMid: 0xb88b44,
    willowDark: 0x8a6128,
    leatherDark: 0x4f2d1b,
    leatherMid: 0x784629,
    brassGold: 0xdba944,
    brassDeep: 0x8f6b24,
    copperDark: 0x874527,
    copperMid: 0xba663c,
    fishBlue: 0x4b7ea6,
    fishSilver: 0xc2d5e3,
    fishDark: 0x2a455c,
    weedDark: 0x2f6b36,
    weedBright: 0x4d9448,
    bambooLight: 0xb0a856,
    bambooGreen: 0x7d8f44,
    bambooNode: 0x574c28,
    netCord: 0xd6c8a5,
    bobberRed: 0xc9322c,
    bobberWhite: 0xf0ead8,
    amberGlow: 0xffd26e,
    lanternCore: 0xffea9c,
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
    shortName: 'willow_fish_creel',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.52, y: 0, z: -0.40 }),
        max: Object.freeze({ x: 0.52, y: 1.20, z: 0.40 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'storage_chest',
    interactionType: 'inspect_willow_fish_creel',
    wallAffinity: false,
    surfaceTopY: wy(42),
    lightRadiusM: 4.0,
    storageProfile: Object.freeze({
        slots: 10,
        acceptsTags: Object.freeze(['fish', 'bait', 'fishing_tackle', 'river_catch']),
    }),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(54), z: wz(42), hx: 0.14, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_creel_front', '前侧鱼篓开盖取鱼位', [wx(CREEL_CX), 0, wz(68)], [wx(CREEL_CX), wy(34), wz(46)], [wx(CREEL_CX), 0, wz(74)], LID_NODE),
        makeSocket('sock_creel_tackle', '右侧饵盒与钓具整理位', [wx(60), 0, wz(66)], [wx(56), wy(18), wz(44)], [wx(60), 0, wz(72)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LID_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        rangeRad: -1.1,
        speed: 1.8,
        pivot: Object.freeze([wx(CREEL_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'storage_willow_fish_creel',
            kind: 'storage',
            socket: 'sock_creel_front',
            node: LID_NODE,
            at: Object.freeze([wx(CREEL_CX), wy(26), wz(CREEL_CZ)]),
            accepts: Object.freeze(['fresh_fish', 'river_trout', 'bait_jar', 'fishing_tackle']),
            slots: 10,
        }),
        Object.freeze({
            id: 'surface_tackle_dock_ledge',
            kind: 'surface',
            socket: 'sock_creel_tackle',
            at: Object.freeze([wx(54), wy(6), wz(42)]),
            clearanceM: Object.freeze([0.28, 0.32, 0.28]),
            accepts: Object.freeze(['bait_box', 'oil_lantern', 'fishing_float', 'lantern_small', 'lantern', 'coin_pouch', 'rope_coil']),
        }),
        Object.freeze({
            id: 'control_willow_creel_lid',
            kind: 'control',
            socket: 'sock_creel_front',
            node: LID_NODE,
            at: Object.freeze([wx(CREEL_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setPainted(g, x, y, z, surface, baseHex, mat = 'default') {
    if (x < 0 || y < 0 || z < 0 || x >= g.dimX || y >= g.dimY || z >= g.dimZ) return;
    g.set(x, y, z, paint(surface, baseHex)(x, y, z), mat);
}

function fillPaintedBox(g, x0, y0, z0, x1, y1, z1, surface, baseHex, mat = 'default') {
    const painter = paint(surface, baseHex);
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

function stampLine3D(g, x0, y0, z0, x1, y1, z1, radius, surface, hexA, hexB, mat = 'default') {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
    const r0 = Math.floor(-radius);
    const r1 = Math.ceil(radius);
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = Math.round(x0 + (x1 - x0) * t);
        const py = Math.round(y0 + (y1 - y0) * t);
        const pz = Math.round(z0 + (z1 - z0) * t);
        const hex = (i % 7 === 0) ? hexB : hexA;
        for (let dy = r0; dy <= r1; dy++) {
            for (let dz = r0; dz <= r1; dz++) {
                for (let dx = r0; dx <= r1; dx++) {
                    if (Math.hypot(dx, dy, dz) <= radius + 0.3) {
                        setPainted(g, px + dx, py + dy, pz + dz, surface, hex, mat);
                    }
                }
            }
        }
    }
}

function buildRiversideStoneAndCedarBase(g, isLod1) {
    // 1. Grounded riverside bluestone & pebble apron (y = 0..2, X = 4..76, Z = 4..60)
    for (let y = 0; y <= 2; y++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            for (let x = ENV_X0; x <= ENV_X1; x++) {
                const isJoint = !isLod1 && y === 2 && ((x % 9 === 0) || (z % 9 === 0));
                const hex = isJoint ? PALETTE.stoneDark : ((Math.floor(x / 9) + Math.floor(z / 9)) % 2 === 0 ? PALETTE.stoneMid : PALETTE.stoneLight);
                setPainted(g, x, y, z, 'ashlar', hex, 'default');
            }
        }
    }

    // Smooth solid-voxel river cobbles resting around front & side stone edges (y = 3..4)
    for (const [px, pz, rad] of [[9, 53, 2.2], [15, 56, 1.8], [68, 10, 2.4], [72, 54, 2.0]]) {
        for (let dz = -3; dz <= 3; dz++) {
            for (let dx = -3; dx <= 3; dx++) {
                if (Math.hypot(dx, dz) <= rad) {
                    setPainted(g, px + dx, 3, pz + dz, 'ashlar', PALETTE.pebbleWarm, 'default');
                    if (Math.hypot(dx, dz) <= rad - 0.8) {
                        setPainted(g, px + dx, 4, pz + dz, 'ashlar', PALETTE.stoneLight, 'default');
                    }
                }
            }
        }
    }

    // 2. Low slatted pale-cedar lakeside pier duckboard platform (X = 10..70, Z = 10..52, y = 3..5)
    // Two dark cedar runner skids
    fillPaintedBox(g, 11, 3, 14, 69, 4, 18, 'timber', PALETTE.cedarDark);
    fillPaintedBox(g, 11, 3, 44, 69, 4, 48, 'timber', PALETTE.cedarDark);
    // Slatted top cedar planks (y = 5)
    for (let x = 10; x <= 70; x++) {
        const isGap = (x % 6 === 0);
        if (isGap) continue;
        const tone = (Math.floor(x / 6) % 2 === 0) ? PALETTE.cedarPale : PALETTE.cedarMid;
        fillPaintedBox(g, x, 5, 10, x, 5, 52, 'timber', tone);
    }
}

function buildWovenWillowCreelAndCatch(g) {
    // 1. Plump oval-waisted woven golden-willow backpack fish creel (cx = 28, cz = 32, y = 6..38)
    for (let y = 6; y <= 38; y++) {
        const t = (y - 6) / 32;
        const bulge = Math.sin(t * Math.PI) * 2.6;
        const rx = 12.6 + bulge;
        const rz = 10.2 + bulge * 0.85;
        const isRimCollar = y >= 36;

        for (let dz = -14; dz <= 14; dz++) {
            for (let dx = -16; dx <= 16; dx++) {
                const norm = Math.hypot(dx / rx, dz / rz);
                const innerNorm = Math.hypot(dx / (rx - 2.1), dz / (rz - 2.1));
                const vx = CREEL_CX + dx;
                const vz = CREEL_CZ + dz;

                if (norm <= 1.0 && (y <= 8 || innerNorm >= 1.0)) {
                    // Authentic crisscross warp-and-weft willow wicker weave pattern
                    const ang = Math.atan2(dz, dx);
                    const ribIdx = Math.round((ang + Math.PI) * 9);
                    const weave = ((ribIdx + Math.floor(y / 2)) % 2 === 0);
                    const hex = isRimCollar
                        ? ((ribIdx % 2 === 0) ? PALETTE.willowDark : PALETTE.willowLight)
                        : (weave ? PALETTE.willowLight : (y % 4 === 0 ? PALETTE.willowDark : PALETTE.willowMid));
                    setPainted(g, vx, y, vz, 'timber', hex, 'default');
                }
            }
        }
    }

    // 2. Tanned leather shoulder carry strap, brass D-rings & front buckle strap
    // Front vertical leather buckle strap (x = 26..30, z = 44..45, y = 26..38)
    fillPaintedBox(g, CREEL_CX - 2, 27, CREEL_CZ + 11, CREEL_CX + 2, 38, CREEL_CZ + 13, 'timber', PALETTE.leatherDark);
    fillPaintedBox(g, CREEL_CX - 2, 30, CREEL_CZ + 13, CREEL_CX + 2, 33, CREEL_CZ + 14, 'metal', PALETTE.brassGold, 'forged_metal');
    // Side brass D-rings & draped leather shoulder strap along left & rear flanks
    for (const dir of [-1, 1]) {
        const sx = CREEL_CX + dir * 15;
        fillPaintedBox(g, sx, 28, CREEL_CZ - 2, sx + dir, 33, CREEL_CZ + 2, 'timber', PALETTE.leatherMid);
        fillPaintedBox(g, sx + dir, 27, CREEL_CZ - 1, sx + dir, 30, CREEL_CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    }
    // Draped shoulder strap looping cleanly down left side onto cedar duckboard (100% connected!)
    stampLine3D(g, CREEL_CX - 16, 27, CREEL_CZ, CREEL_CX - 18, 14, CREEL_CZ + 4, 1.0, 'timber', PALETTE.leatherDark, PALETTE.leatherMid, 'default');
    stampLine3D(g, CREEL_CX - 18, 14, CREEL_CZ + 4, CREEL_CX - 14, 6, CREEL_CZ + 9, 1.0, 'timber', PALETTE.leatherMid, PALETTE.leatherDark, 'default');
    stampLine3D(g, CREEL_CX - 14, 6, CREEL_CZ + 9, CREEL_CX - 8, 6, CREEL_CZ + 12, 1.0, 'timber', PALETTE.leatherDark, PALETTE.leatherMid, 'default');

    // 3. Lush Solid-Voxel Emerald River Pondweed & Two Silver-Blue Brook Trout peeking out of creel mouth!
    // Interior pondweed bed inside hollow creel (y = 26..38)
    for (let dz = -8; dz <= 8; dz++) {
        for (let dx = -10; dx <= 10; dx++) {
            if (Math.hypot(dx / 10, dz / 8) <= 1.0) {
                const topH = 34 + ((dx * 5 + dz * 7 + 100) % 4);
                for (let y = 26; y <= topH; y++) {
                    const hex = ((dx + y + dz) % 2 === 0) ? PALETTE.weedDark : PALETTE.weedBright;
                    setPainted(g, CREEL_CX + dx, y, CREEL_CZ + dz, 'plaster', hex, 'default');
                }
            }
        }
    }

    // Two plump silver-blue stream fish nestled cleanly in the center drop-slot opening (y = 33..46, zero lid clipping!)
    // Fish 1: angled slightly upward-left, shimmering blue-silver body + forked tail peeking at y = 43..46
    stampLine3D(g, CREEL_CX - 4, 34, CREEL_CZ + 1, CREEL_CX - 2, 44, CREEL_CZ + 2, 1.6, 'plaster', PALETTE.fishSilver, PALETTE.fishBlue, 'default');
    fillPaintedBox(g, CREEL_CX - 4, 44, CREEL_CZ + 1, CREEL_CX - 3, 46, CREEL_CZ + 2, 'plaster', PALETTE.fishBlue);
    fillPaintedBox(g, CREEL_CX - 1, 44, CREEL_CZ + 2, CREEL_CX, 46, CREEL_CZ + 3, 'plaster', PALETTE.fishBlue);
    // Fish 2: angled slightly upward-right, dark blue dorsal + silver flank
    stampLine3D(g, CREEL_CX + 3, 34, CREEL_CZ, CREEL_CX + 4, 43, CREEL_CZ + 1, 1.5, 'plaster', PALETTE.fishBlue, PALETTE.fishSilver, 'default');
    fillPaintedBox(g, CREEL_CX + 3, 43, CREEL_CZ, CREEL_CX + 5, 45, CREEL_CZ + 2, 'plaster', PALETTE.fishDark);
}

function buildRodNetTackleAndOilLantern(g) {
    // 1. Cedar notched rod-rest fork & Leaning Bamboo Fishing Rod (y = 6..84)
    fillPaintedBox(g, 51, 6, 18, 53, 18, 20, 'timber', PALETTE.cedarDark);
    fillPaintedBox(g, 50, 18, 18, 54, 21, 20, 'timber', PALETTE.cedarMid);
    g.clearBox(51, 19, 18, 53, 21, 20);

    // Segmented bamboo fishing rod leaning from (54, 6, 19) up to (41, 84, 19)
    stampLine3D(g, 54, 6, 19, 41, 84, 19, 0.9, 'timber', PALETTE.bambooLight, PALETTE.bambooNode, 'default');
    // Wrapped leather handle grip & brass spinning reel near bottom of rod (y = 12..22)
    fillPaintedBox(g, 51, 13, 18, 54, 20, 20, 'timber', PALETTE.leatherDark);
    fillPaintedBox(g, 50, 16, 20, 53, 19, 23, 'metal', PALETTE.brassGold, 'forged_metal');

    // 2. Wooden-Handled Landing Net leaning beside the bamboo rod (y = 6..62)
    // Turned wooden handle from (62, 6, 20) up to (56, 44, 21)
    stampLine3D(g, 62, 6, 20, 56, 44, 21, 0.95, 'timber', PALETTE.cedarMid, PALETTE.cedarDark, 'default');
    // Oval bent-willow landing net hoop (center x = 54, y = 53, z = 21, rx = 6.5, ry = 8.5)
    for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
            const norm = Math.hypot(dx / 6.6, dy / 8.6);
            const nx = 54 + dx;
            const ny = 53 + dy;
            if (norm <= 1.0 && norm >= 0.78) {
                setPainted(g, nx, ny, 21, 'timber', PALETTE.willowDark, 'default');
                setPainted(g, nx, ny, 22, 'timber', PALETTE.willowMid, 'default');
            } else if (norm < 0.78) {
                // Solid 6-connected crisscross twine net lattice (strictly connected to hoop!)
                if (dx % 3 === 0 || dy % 3 === 0) {
                    setPainted(g, nx, ny, 21, 'plaster', PALETTE.netCord, 'default');
                }
            }
        }
    }

    // 3. Open Wooden Tackle & Bait Box with Colorful Red-and-White Bobbers (X = 45..57, Z = 36..48, y = 6..13)
    fillPaintedBox(g, 45, 6, 36, 57, 11, 48, 'timber', PALETTE.cedarMid);
    g.clearBox(47, 8, 38, 55, 11, 46);
    // Internal wooden compartment divider
    fillPaintedBox(g, 51, 8, 38, 51, 10, 46, 'timber', PALETTE.cedarDark);
    // Two plump red-and-white fishing bobbers resting inside left compartment
    fillPaintedBox(g, 48, 8, 39, 50, 9, 41, 'plaster', PALETTE.bobberWhite);
    fillPaintedBox(g, 48, 10, 39, 50, 11, 41, 'plaster', PALETTE.bobberRed);
    fillPaintedBox(g, 48, 8, 43, 50, 9, 45, 'plaster', PALETTE.bobberWhite);
    fillPaintedBox(g, 48, 10, 43, 50, 11, 45, 'plaster', PALETTE.bobberRed);
    // Brass hook tin inside right compartment
    fillPaintedBox(g, 52, 8, 40, 55, 11, 44, 'metal', PALETTE.brassGold, 'forged_metal');

    // 4. Fisherman's Warm-Glow Copper Oil Storm-Lantern at front-right corner (lx = 64, lz = 44, y = 6..32)
    const lx = 64;
    const lz = 44;
    // Domed hammered-copper oil reservoir base (y = 6..12)
    for (let y = 6; y <= 12; y++) {
        const r = y <= 10 ? 5.2 - (y - 6) * 0.2 : 3.8;
        for (let dz = -6; dz <= 6; dz++) {
            for (let dx = -6; dx <= 6; dx++) {
                if (Math.hypot(dx, dz) <= r) {
                    const hex = (y === 6 || y === 12) ? PALETTE.brassGold : PALETTE.copperMid;
                    setPainted(g, lx + dx, y, lz + dz, 'metal', hex, 'forged_metal');
                }
            }
        }
    }
    // Bright warm-amber emissive oil-lantern core (4x9x4 >> 2x2x2, open all 4 sides for front/rear night glow!)
    fillPaintedBox(g, lx - 2, 13, lz - 2, lx + 2, 22, lz + 2, 'tile', PALETTE.amberGlow, 'emissive_glow');
    fillPaintedBox(g, lx - 1, 15, lz - 1, lx + 1, 20, lz + 1, 'tile', PALETTE.lanternCore, 'emissive_glow');
    // 4 slender brass storm-cage guard bars framing the glowing core (y = 13..23)
    for (const [rx, rz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
        fillPaintedBox(g, lx + rx, 13, lz + rz, lx + rx, 23, lz + rz, 'metal', PALETTE.brassDeep, 'forged_metal');
    }
    // Stepped copper chimney hood & top brass carrying ring (y = 23..32)
    for (let y = 23; y <= 28; y++) {
        const r = Math.max(1.8, 5.2 - (y - 23) * 0.65);
        for (let dz = -6; dz <= 6; dz++) {
            for (let dx = -6; dx <= 6; dx++) {
                if (Math.hypot(dx, dz) <= r) {
                    const hex = (y === 23 || y === 28) ? PALETTE.brassGold : PALETTE.copperDark;
                    setPainted(g, lx + dx, y, lz + dz, 'metal', hex, 'forged_metal');
                }
            }
        }
    }
    fillPaintedBox(g, lx - 2, 29, lz, lx - 2, 31, lz, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, lx + 2, 29, lz, lx + 2, 31, lz, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, lx - 2, 32, lz, lx + 2, 32, lz, 'metal', PALETTE.brassGold, 'forged_metal');
}

function buildCreelHingedLidGrid() {
    // Oval woven-willow hinged lid with traditional open fish-drop slot in center (29x4x23)
    const sg = new VoxelCraftGrid(29, 4, 23, { voxelSizeMeters: VS });
    const cx = 14;
    const cz = 11;

    for (let z = 0; z < 23; z++) {
        for (let x = 0; x < 29; x++) {
            const dx = x - cx;
            const dz = z - cz;
            const norm = Math.hypot(dx / 13.8, dz / 10.8);
            if (norm > 1.0) continue;

            // Leave traditional central oval catch drop-slot open so fish & pondweed peek cleanly through!
            const inDropSlot = Math.abs(dx) <= 6 && dz >= -2 && dz <= 4;
            if (inDropSlot) continue;

            for (let y = 0; y <= 2; y++) {
                const isRim = norm >= 0.85;
                const weave = ((x + z + y) % 2 === 0);
                const hex = isRim ? PALETTE.willowDark : (weave ? PALETTE.willowLight : PALETTE.willowMid);
                setPainted(sg, x, y, z, 'timber', hex, 'default');
            }
        }
    }

    // Two rear tanned-leather strap hinges at z = 0..2
    fillPaintedBox(sg, 8, 2, 0, 10, 3, 2, 'timber', PALETTE.leatherDark);
    fillPaintedBox(sg, 18, 2, 0, 20, 3, 2, 'timber', PALETTE.leatherDark);
    // Front brass clasp tab at z = 21..22
    fillPaintedBox(sg, 12, 1, 21, 16, 3, 22, 'metal', PALETTE.brassGold, 'forged_metal');

    return sg;
}

function attachHingedLidChild(parentHandle, nodeName, subGrid, worldPivot, shiftZ, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.74,
        metalness: 0.18,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 2; i < pos.length; i += 3) {
                pos[i] += shiftZ;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.z = +(buf.bounds.min.z + shiftZ).toFixed(5);
            buf.bounds.max.z = +(buf.bounds.max.z + shiftZ).toFixed(5);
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
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([px, py, pz]),
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(0, 0, 0, 1),
        scale: new Vector3(1, 1, 1),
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

    buildRiversideStoneAndCedarBase(g, isLod1);
    buildWovenWillowCreelAndCatch(g);
    buildRodNetTackleAndOilLantern(g);

    const lidGrid = buildCreelHingedLidGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lidGrid, LID_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.24,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Rear-hinged woven willow creel lid aligned flush atop creel rim (ZERO double offset)
    attachHingedLidChild(
        handle,
        LID_NODE,
        lidGrid,
        [wx(CREEL_CX), wy(LID_HINGE_Y), wz(LID_HINGE_Z)],
        +(11.5 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
