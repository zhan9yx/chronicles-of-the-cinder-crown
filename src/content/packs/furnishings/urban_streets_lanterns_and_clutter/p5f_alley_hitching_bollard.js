/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_alley_hitching_bollard.js
 * Phase 5 (Wave P5B02) Furnishing/Prop Upgrade:
 * `c10_urb_alley_hitching_bollard` (防撞拴马石 / Carved Stone Hitching Bollard).
 * Pack: `pack_c10_urban_streets_lanterns_and_clutter`.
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

export const entryId = 'c10_urb_alley_hitching_bollard';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_urb_alley_hitching_bollard',
    name: '防撞拴马石',
    nameEn: 'Carved Stone Hitching Bollard',
    lore: '立于窄巷转角护住墙砖的青石防撞方柱，顶端雕蹲兽石首，腰部横穿熟铁系绳扣并缠着一截棕麻缰绳。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    interactionActionId: 'hitch_mount_tether',
    tags: Object.freeze(['furnishing', 'urban', 'hitching_post', 'bollard', 'stone']),
});

const VS = 0.015;
const GRID_W = 68;
const GRID_H = 78;
const GRID_D = 56;

// Exact occupied footprint envelope: X = 4..63 (0.90m), Z = 6..49 (0.66m)
const ENV_X0 = 4;
const ENV_X1 = 63;
const ENV_Z0 = 6;
const ENV_Z1 = 49;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 34.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 28.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const RING_NODE = 'bollard_iron_hitching_ring';

const PALETTE = Object.freeze({
    cobbleDark: 0x45494f,
    cobbleMid: 0x5c626a,
    cobbleLight: 0x767d87,
    cobbleJoint: 0x2f3338,
    bluestoneDark: 0x4f5866,
    bluestoneMid: 0x6b7585,
    bluestoneLight: 0x8d97a8,
    granitePale: 0xb2bac6,
    mossCrevice: 0x4e664b,
    ironDark: 0x242830,
    ironMid: 0x434a57,
    brassGold: 0xd4a846,
    brassDeep: 0x8f6a22,
    darkOak: 0x593d24,
    beechWood: 0x8f663c,
    woodLight: 0xb08452,
    hempRope: 0xb89660,
    hempDark: 0x8a6d40,
    dryHay: 0xc9a34c,
    wheatGold: 0xdec06a,
    carrotOrange: 0xd6642b,
    amberGlow: 0xffc666,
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
    shortName: 'alley_hitching_bollard',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.45, y: 0, z: -0.33 }),
        max: Object.freeze({ x: 0.45, y: 1.14, z: 0.33 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'hitching_bollard',
    interactionType: 'hitch_mount_tether',
    wallAffinity: true,
    surfaceTopY: wy(26),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(48), z: wz(28), hx: 0.14, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_hitch_ring',
            '熟铁拴马系绳环',
            [wx(22), 0, wz(56)],
            [wx(22), wy(36), wz(38)],
            [wx(22), 0, wz(60)],
            RING_NODE,
        ),
        makeSocket(
            'sock_feed_trough',
            '侧置橡木草料食槽',
            [wx(48), 0, wz(56)],
            [wx(48), wy(25), wz(38)],
            [wx(48), 0, wz(60)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: RING_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.22,
        speed: 1.4,
        pivot: Object.freeze([wx(22), wy(39.5), wz(38.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'control_hitch_ring',
            kind: 'control',
            socket: 'sock_hitch_ring',
            node: RING_NODE,
            at: Object.freeze([wx(22), wy(39.5), wz(38.5)]),
        }),
        Object.freeze({
            id: 'station_feed_trough',
            kind: 'station',
            domain: 'stables',
            socket: 'sock_feed_trough',
            at: Object.freeze([wx(48), wy(25), wz(28)]),
        }),
    ]),
});

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function cobbleTone(x, y, z) {
    if (y === 4 && ((x % 7 === 0) || (z % 6 === 0))) return PALETTE.cobbleJoint;
    const n = hash3(x, y, z);
    if (n > 0.86) return PALETTE.mossCrevice;
    if (n < 0.32) return PALETTE.cobbleDark;
    if (n > 0.68) return PALETTE.cobbleLight;
    return PALETTE.cobbleMid;
}

function bluestoneTone(x, y, z) {
    const n = hash3(x, y, z);
    if (n < 0.3) return PALETTE.bluestoneDark;
    if (n > 0.74) return PALETTE.bluestoneLight;
    return PALETTE.bluestoneMid;
}

function woodTone(x, y, z) {
    const grain = ((x + y * 2) % 5) === 0;
    if (grain) return PALETTE.darkOak;
    const n = hash3(x, y, z);
    return n > 0.68 ? PALETTE.woodLight : PALETTE.beechWood;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = 'default') {
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof colorOrFn === 'function';
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                const baseHex = isFn ? colorOrFn(x, y, z) : colorOrFn;
                const col = paint(surface, baseHex)(x, y, z);
                g.set(x, y, z, col, matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    g.clearBox(
        Math.max(0, Math.floor(Math.min(x0, x1))),
        Math.max(0, Math.floor(Math.min(y0, y1))),
        Math.max(0, Math.floor(Math.min(z0, z1))),
        Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1))),
        Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1))),
        Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1))),
    );
}

function paintEllipsoid(g, cx, cy, cz, rx, ry, rz, surface, colorOrFn, matKey = 'default') {
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
    const z0 = Math.max(0, Math.floor(cz - rz));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
    const isFn = typeof colorOrFn === 'function';
    for (let y = y0; y <= y1; y++) {
        const dy = (y - cy) / ry;
        for (let z = z0; z <= z1; z++) {
            const dz = (z - cz) / rz;
            for (let x = x0; x <= x1; x++) {
                const dx = (x - cx) / rx;
                if (dx * dx + dy * dy + dz * dz <= 1.0) {
                    const baseHex = isFn ? colorOrFn(x, y, z) : colorOrFn;
                    const col = paint(surface, baseHex)(x, y, z);
                    g.set(x, y, z, col, matKey);
                }
            }
        }
    }
}

function paintRopeSegment(g, p0, p1, radius) {
    const steps = Math.max(12, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 2.5));
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = p0[0] + (p1[0] - p0[0]) * t;
        const cy = p0[1] + (p1[1] - p0[1]) * t;
        const cz = p0[2] + (p1[2] - p0[2]) * t;
        const hex = (i & 2) === 0 ? PALETTE.hempRope : PALETTE.hempDark;
        paintEllipsoid(g, cx, cy, cz, radius, radius, radius, 'timber', hex, 'timber');
    }
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Cobblestone Corner Guard Apron (exact envelope X=4..63, Z=6..49, y=0..4)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 4, ENV_Z1, 'ashlar', cobbleTone, 'stone');
    // Iron-rimmed wheel-guard curb strip along front +Z edge
    paintBox(g, ENV_X0 + 1, 4, ENV_Z1 - 1, ENV_X1 - 1, 5, ENV_Z1 - 1, 'metal', PALETTE.ironDark, 'forged_metal');

    // 2. Left: Chamfered Bluestone Hitching Bollard (center px=22, pz=28)
    const px = 22;
    const pz = 28;
    // Heavy octagonal stepped base plinth (y=5..12)
    for (let y = 5; y <= 12; y++) {
        const r = y < 9 ? 11 : 10;
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                if (Math.abs(dx) + Math.abs(dz) <= Math.round(r * 1.45)) {
                    const col = paint('ashlar', PALETTE.bluestoneDark)(px + dx, y, pz + dz);
                    g.set(px + dx, y, pz + dz, col, 'stone');
                }
            }
        }
    }
    // Main chamfered square bluestone shaft (y=13..50)
    paintBox(g, px - 8, 13, pz - 8, px + 8, 50, pz + 8, 'ashlar', bluestoneTone, 'stone');
    for (const sx of [-8, 8]) {
        for (const sz of [-8, 8]) {
            clearBox(g, px + sx, 14, pz + sz, px + sx, 49, pz + sz);
        }
    }
    // Recessed relief flutes on the 4 faces
    clearBox(g, px - 3, 18, pz + 8, px + 3, 30, pz + 8);
    clearBox(g, px - 3, 18, pz - 8, px + 3, 30, pz - 8);
    clearBox(g, px - 8, 18, pz - 3, px - 8, 30, pz + 3);
    clearBox(g, px + 8, 18, pz - 3, px + 8, 30, pz + 3);

    // Mid-height forged-iron reinforcement belly hoop & brass corner studs (y=32..35)
    paintBox(g, px - 9, 32, pz - 9, px + 9, 35, pz + 9, 'metal', PALETTE.ironDark, 'forged_metal');
    for (const sx of [-9, 9]) {
        for (const sz of [-5, 5]) {
            paintBox(g, px + sx, 33, pz + sz, px + sx, 34, pz + sz, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // Carved stepped lotus granite capital collar (y=51..56)
    paintBox(g, px - 9, 51, pz - 9, px + 9, 52, pz + 9, 'ashlar', PALETTE.bluestoneLight, 'stone');
    paintBox(g, px - 10, 53, pz - 10, px + 10, 56, pz + 10, 'ashlar', PALETTE.granitePale, 'stone');

    // 3. Sculpted Crouching Stone Guardian Lion Finial atop Bollard (y=57..75)
    paintEllipsoid(g, px, 62, pz - 1, 6.5, 5.5, 7.5, 'ashlar', PALETTE.bluestoneLight, 'stone');
    paintEllipsoid(g, px, 69, pz + 2, 6.0, 5.5, 6.0, 'ashlar', PALETTE.granitePale, 'stone');
    // Mane curls, carved ears, eyes, and crouched forepaws
    for (const s of [-1, 1]) {
        paintEllipsoid(g, px + s * 4.5, 73, pz + 1, 2.0, 2.5, 2.0, 'ashlar', PALETTE.bluestoneMid, 'stone');
        paintBox(g, px + s * 3, 57, pz + 4, px + s * 5, 62, pz + 8, 'ashlar', PALETTE.bluestoneLight, 'stone');
        paintBox(g, px + s * 2, 70, pz + 7, px + s * 3, 71, pz + 8, 'metal', PALETTE.ironDark, 'forged_metal');
    }
    // Gleaming brass brocade ball held beneath the lion's front paws
    paintEllipsoid(g, px, 59, pz + 6.5, 2.8, 2.8, 2.8, 'metal', PALETTE.brassGold, 'forged_metal');

    // 4. Forged-Iron Transverse Tie-Bar, Front Ring Eye & Braided Hemp Tether Rope
    paintBox(g, px - 12, 38, pz - 2, px + 12, 41, pz + 2, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, px - 12, 38, pz - 2, px - 11, 41, pz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
    paintBox(g, px + 11, 38, pz - 2, px + 12, 41, pz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
    // Front iron mounting eye for kinetic RING_NODE (centered at px=22, y=39..40, z=37..39)
    paintBox(g, px - 2, 38, pz + 8, px + 2, 41, pz + 11, 'metal', PALETTE.ironMid, 'forged_metal');

    // Coiled braided hemp tether rope wrapped around upper waist (y=42..45) & draping down to cobbles
    paintBox(g, px - 9, 43, pz - 9, px + 9, 45, pz + 9, 'timber', (x, y, z) => ((x + z) & 1) === 0 ? PALETTE.hempRope : PALETTE.hempDark, 'timber');
    clearBox(g, px - 7, 43, pz - 7, px + 7, 45, pz + 7);
    paintBox(g, px - 7, 43, pz - 7, px + 7, 45, pz + 7, 'ashlar', bluestoneTone, 'stone');
    // Draped rope tail from right tie-bar end down onto the cobblestone apron
    paintRopeSegment(g, [px + 10, 39, pz + 2], [px + 12, 26, pz + 8], 1.7);
    paintRopeSegment(g, [px + 12, 26, pz + 8], [px + 13, 14, pz + 12], 1.7);
    paintRopeSegment(g, [px + 13, 14, pz + 12], [px + 11, 6, pz + 15], 1.8);
    paintRopeSegment(g, [px + 11, 6, pz + 15], [px + 4, 5.5, pz + 17], 1.8);

    // 5. Right: Iron-Banded Oak Hay-and-Oats Feed Trough (X=36..60, Z=14..41, y=5..28)
    for (const [lx, lz] of [[37, 15], [56, 15], [37, 37], [56, 37]]) {
        paintBox(g, lx, 5, lz, lx + 3, 27, lz + 3, 'timber', PALETTE.darkOak, 'timber');
    }
    paintBox(g, 36, 12, 14, 60, 26, 41, 'timber', woodTone, 'timber');
    // Forged-iron reinforcement bands around feed trough
    paintBox(g, 35, 14, 13, 61, 16, 42, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 35, 24, 13, 61, 25, 42, 'metal', PALETTE.ironMid, 'forged_metal');
    // Hollow trough cavity & fill with heaped golden hay + feed carrots
    clearBox(g, 39, 16, 17, 57, 27, 38);
    paintBox(g, 39, 16, 17, 57, 23, 38, 'plaster', (x, y, z) => (((x + y + z) & 2) === 0 ? PALETTE.wheatGold : PALETTE.dryHay), 'plaster');
    paintEllipsoid(g, 48, 24, 27.5, 7.5, 3.2, 7.0, 'plaster', (x, y, z) => (((x * 3 + z) & 2) === 0 ? PALETTE.wheatGold : PALETTE.dryHay), 'plaster');
    // Feed carrots tucked into the hay
    paintRopeSegment(g, [43, 26, 24], [48, 27, 29], 1.4);
    paintRopeSegment(g, [51, 26, 23], [55, 27, 28], 1.4);
    paintBox(g, 44, 26, 25, 47, 27, 28, 'tile', PALETTE.carrotOrange, 'tile');
    paintBox(g, 52, 26, 24, 54, 27, 27, 'tile', PALETTE.carrotOrange, 'tile');

    // 6. Grounded Wrought-Iron Alley Corner Watch-Lantern on Front-Right Post (emissive_glow 2x3x2 >= 2x2x2)
    paintBox(g, 56, 28, 37, 59, 29, 40, 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, 57, 30, 38, 58, 32, 39, 'plaster', PALETTE.amberGlow, 'emissive_glow');
    paintBox(g, 56, 33, 37, 59, 34, 40, 'metal', PALETTE.ironMid, 'forged_metal');
    paintBox(g, 57, 35, 38, 58, 35, 39, 'metal', PALETTE.brassGold, 'forged_metal');

    return g;
}

function buildHitchingRingGrid() {
    // 10 x 10 x 4 wrought-iron ring; top pivot at y=8..9, ring hanging down to y=0
    const g = new VoxelCraftGrid(10, 10, 4, { voxelSizeMeters: VS });
    const cx = 4.5;
    const cy = 4.5;
    for (let y = 0; y < 10; y++) {
        for (let x = 0; x < 10; x++) {
            const r = Math.hypot(x - cx, y - cy);
            if (r >= 2.6 && r <= 4.5) {
                paintBox(g, x, y, 1, x, y, 2, 'metal', (y >= 7 ? PALETTE.brassDeep : PALETTE.ironDark), 'forged_metal');
            }
        }
    }
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.78,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 1; i < pos.length; i += 3) {
                pos[i] -= pivotLocalY;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y - pivotLocalY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y - pivotLocalY).toFixed(5);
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

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const ringGrid = buildHitchingRingGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(ringGrid, RING_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.25,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Pivot-centered kinetic hitching ring (ZERO double offset)
    attachKineticChild(handle, RING_NODE, ringGrid, [wx(22), wy(39.5), wz(38.5)], +(8.5 * VS).toFixed(5), lodLevel);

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
