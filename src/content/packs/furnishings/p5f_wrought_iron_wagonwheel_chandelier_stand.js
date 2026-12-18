/**
 * @file src/content/packs/furnishings/p5f_wrought_iron_wagonwheel_chandelier_stand.js
 * Phase 5 (Wave P5B09) Interior Fixture Upgrade:
 * `c5_furn_wrought_iron_wagonwheel_chandelier_stand` (锻铁车轮八盏暖烛拱架落地吊灯 / Wrought-Iron Wagonwheel Eight-Candle Arch Pavilion Standing Chandelier).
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

export const entryId = 'c5_furn_wrought_iron_wagonwheel_chandelier_stand';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c5_furn_wrought_iron_wagonwheel_chandelier_stand',
    name: '锻铁车轮八盏暖烛拱架落地吊灯',
    nameEn: 'Wrought-Iron Wagonwheel Eight-Candle Arch Pavilion Standing Chandelier',
    lore: '八角青石重型配重基座托起四柱锻铁拱形落地吊灯架与卷花穹顶，四道铁链悬吊铁箍橡木大车轮灯盘，轮辋均匀立八盏黄铜防风烛托与厚蜂蜡暖烛。',
    category: 'furnishing',
    functionalSlotType: 'lighting',
    actionId: 'tend_wagonwheel_chandelier',
    tags: Object.freeze(['furnishing', 'lighting', 'stepped_chandelier', 'wagonwheel', 'wrought_iron']),
});

const VS = 0.02;
const GRID_W = 77;
const GRID_H = 116;
const GRID_D = 77;

// Exact occupied footprint envelope: X = 4..72 (1.38m), Z = 4..72 (1.38m)
const ENV_X0 = 4;
const ENV_X1 = 72;
const ENV_Z0 = 4;
const ENV_Z1 = 72;
const CX = 38;
const CZ = 38;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 38.5 -> wx(38) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 38.5 -> wz(38) === 0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const WHEEL_NODE = 'wagonwheel_chandelier_ring';
const HOOK_Y = 102;

const PALETTE = Object.freeze({
    stoneDark: 0x454b54,
    stoneMid: 0x5f6773,
    stoneLight: 0x808996,
    stoneJoint: 0x31363d,
    ironDark: 0x22262c,
    ironMid: 0x383e47,
    ironLight: 0x555e6b,
    brassGold: 0xd9aa45,
    brassDeep: 0x946f26,
    oakDark: 0x472e1d,
    oakMid: 0x6d472c,
    oakLight: 0x916441,
    waxCream: 0xf2ebd4,
    waxWarm: 0xe3d6b4,
    flameCore: 0xffe28a,
    flameGold: 0xffb83d,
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
    shortName: 'wrought_iron_wagonwheel_chandelier_stand',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.69, y: 0, z: -0.69 }),
        max: Object.freeze({ x: 0.69, y: 2.30, z: 0.69 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'lighting',
    interactionType: 'tend_wagonwheel_chandelier',
    wallAffinity: false,
    lightRadiusM: 8.5,
    interactionSockets: Object.freeze([
        makeSocket('sock_chandelier_tend_front', '前侧添烛照料位', [0, 0, 1.06], [0, wy(58), 0.72], [0, 0, 1.18]),
        makeSocket('sock_chandelier_tend_back', '后侧添烛照料位', [0, 0, -1.06], [0, wy(58), -0.72], [0, 0, -1.18]),
        makeSocket('sock_chandelier_wheel', '悬吊橡木车轮灯盘', [0.96, 0, 0], [0.46, wy(64), 0], [1.12, 0, 0], WHEEL_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WHEEL_NODE,
        mode: 'oscillate',
        axis: Object.freeze([1, 0, 0]),
        speed: 0.65,
        amplitude: 0.045,
        pivot: Object.freeze([0, wy(HOOK_Y), 0]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_wagonwheel_chandelier',
            kind: 'station',
            domain: 'lighting',
            socket: 'sock_chandelier_tend_front',
            at: Object.freeze([0, wy(68), 0]),
        }),
        Object.freeze({
            id: 'control_chandelier_sway_ring',
            kind: 'control',
            socket: 'sock_chandelier_wheel',
            node: WHEEL_NODE,
            at: Object.freeze([0, wy(HOOK_Y), 0]),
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

function stampLine3D(g, x0, y0, z0, x1, y1, z1, radius, surface, hexA, hexB, mat = 'forged_metal') {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    const r0 = Math.floor(-radius);
    const r1 = Math.ceil(radius);
    for (let i = 0; i <= dist; i++) {
        const t = i / dist;
        const px = Math.round(x0 + (x1 - x0) * t);
        const py = Math.round(y0 + (y1 - y0) * t);
        const pz = Math.round(z0 + (z1 - z0) * t);
        const hex = (i % 3 === 0) ? hexB : hexA;
        for (let dy = r0; dy <= r1; dy++) {
            for (let dz = r0; dz <= r1; dz++) {
                for (let dx = r0; dx <= r1; dx++) {
                    if (Math.hypot(dx, dy, dz) <= radius + 0.35) {
                        setPainted(g, px + dx, py + dy, pz + dz, surface, hex, mat);
                    }
                }
            }
        }
    }
}

function buildOctagonalStoneBase(g, isLod1) {
    // 1. Lower heavy octagonal bluestone slab (y = 0..4, X/Z = 4..72)
    for (let y = 0; y <= 4; y++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            for (let x = ENV_X0; x <= ENV_X1; x++) {
                const dx = Math.abs(x - CX);
                const dz = Math.abs(z - CZ);
                if (dx + dz > 48) continue;
                const isRim = dx === 34 || dz === 34 || dx + dz >= 47;
                const isJoint = !isLod1 && y === 4 && ((dx % 8 === 0) || (dz % 8 === 0));
                const hex = isJoint
                    ? PALETTE.stoneJoint
                    : (isRim && y === 4 ? PALETTE.stoneLight : ((Math.floor(dx / 8) + Math.floor(dz / 8)) % 2 === 0 ? PALETTE.stoneMid : PALETTE.stoneDark));
                setPainted(g, x, y, z, 'ashlar', hex, 'default');
            }
        }
    }

    // 2. Stepped upper octagonal molded plinth (y = 5..7)
    for (let y = 5; y <= 7; y++) {
        for (let z = CZ - 30; z <= CZ + 30; z++) {
            for (let x = CX - 30; x <= CX + 30; x++) {
                const dx = Math.abs(x - CX);
                const dz = Math.abs(z - CZ);
                if (dx + dz > 42) continue;
                const isBevel = y === 7 && (dx === 30 || dz === 30 || dx + dz >= 41);
                const hex = isBevel ? PALETTE.stoneLight : PALETTE.stoneMid;
                setPainted(g, x, y, z, 'ashlar', hex, 'default');
            }
        }
    }

    // 3. Central recessed octagonal floor medallion with brass compass ring (y = 7..8)
    for (let dz = -12; dz <= 12; dz++) {
        for (let dx = -12; dx <= 12; dx++) {
            const d = Math.hypot(dx, dz);
            if (d <= 12 && d >= 10.2) {
                setPainted(g, CX + dx, 8, CZ + dz, 'metal', PALETTE.brassDeep, 'forged_metal');
            } else if (d < 10.2) {
                const hex = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) ? PALETTE.stoneLight : PALETTE.stoneDark;
                setPainted(g, CX + dx, 8, CZ + dz, 'ashlar', hex, 'default');
            }
        }
    }

    // 4. Four heavy octagonal bluestone counterweight corner piers (y = 5..14)
    const corners = [
        [CX - 22, CZ - 22],
        [CX + 22, CZ - 22],
        [CX - 22, CZ + 22],
        [CX + 22, CZ + 22],
    ];
    for (const [px, pz] of corners) {
        for (let y = 5; y <= 14; y++) {
            const lim = y >= 13 ? 4 : 5;
            const manh = y >= 13 ? 6 : 7;
            for (let dz = -lim; dz <= lim; dz++) {
                for (let dx = -lim; dx <= lim; dx++) {
                    if (Math.abs(dx) + Math.abs(dz) > manh) continue;
                    const hex = y === 14 ? PALETTE.stoneLight : (y % 3 === 0 ? PALETTE.stoneDark : PALETTE.stoneMid);
                    setPainted(g, px + dx, y, pz + dz, 'ashlar', hex, 'default');
                }
            }
        }
        // Forged-iron bolted column base shoe + brass corner bolts (y = 15..16)
        fillPaintedBox(g, px - 3, 15, pz - 3, px + 3, 16, pz + 3, 'metal', PALETTE.ironDark, 'forged_metal');
        for (const [bx, bz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
            setPainted(g, px + bx, 17, pz + bz, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }
}

function buildWroughtIronArchPavilionAndDome(g, isLod1) {
    const corners = [
        [CX - 22, CZ - 22],
        [CX + 22, CZ - 22],
        [CX - 22, CZ + 22],
        [CX + 22, CZ + 22],
    ];

    // 1. Four vertical wrought-iron columns (y = 17..86) with turned brass collars & lower S-scroll buttresses
    for (const [px, pz] of corners) {
        fillPaintedBox(g, px - 1, 17, pz - 1, px + 1, 86, pz + 1, 'metal', PALETTE.ironDark, 'forged_metal');
        // Vertical highlight fluting ribs
        for (let y = 18; y <= 85; y++) {
            if (y % 2 === 0) {
                setPainted(g, px, y, pz - 2, 'metal', PALETTE.ironMid, 'forged_metal');
                setPainted(g, px, y, pz + 2, 'metal', PALETTE.ironMid, 'forged_metal');
                setPainted(g, px - 2, y, pz, 'metal', PALETTE.ironMid, 'forged_metal');
                setPainted(g, px + 2, y, pz, 'metal', PALETTE.ironMid, 'forged_metal');
            }
        }
        // Turned brass ornamental collars along each column
        for (const cy of [32, 56, 80]) {
            fillPaintedBox(g, px - 2, cy, pz - 2, px + 2, cy + 1, pz + 2, 'metal', PALETTE.brassGold, 'forged_metal');
        }
        // Column capital plinth & brass finial spire at y = 86..91
        fillPaintedBox(g, px - 2, 85, pz - 2, px + 2, 87, pz + 2, 'metal', PALETTE.ironMid, 'forged_metal');
        fillPaintedBox(g, px - 1, 88, pz - 1, px + 1, 89, pz + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        setPainted(g, px, 90, pz, 'metal', PALETTE.brassGold, 'forged_metal');

        // Forged-iron inward base scroll buttress anchoring column to stone pier
        const sx = px < CX ? 1 : -1;
        const sz = pz < CZ ? 1 : -1;
        stampLine3D(g, px + sx * 2, 16, pz + sz * 2, px + sx * 5, 22, pz + sz * 5, 0.8, 'metal', PALETTE.ironMid, PALETTE.ironLight, 'forged_metal');
        stampLine3D(g, px + sx * 5, 22, pz + sz * 5, px + sx * 1, 28, pz + sz * 1, 0.8, 'metal', PALETTE.ironDark, PALETTE.ironMid, 'forged_metal');
    }

    // 2. Four perimeter wrought-iron tie-beams & gothic ogive arches (y = 82..94)
    const edges = [
        [CX - 22, CZ - 22, CX + 22, CZ - 22],
        [CX - 22, CZ + 22, CX + 22, CZ + 22],
        [CX - 22, CZ - 22, CX - 22, CZ + 22],
        [CX + 22, CZ - 22, CX + 22, CZ + 22],
    ];
    for (const [x0, z0, x1, z1] of edges) {
        // Upper perimeter cornice rail (y = 85..87)
        stampLine3D(g, x0, 86, z0, x1, 86, z1, 1.0, 'metal', PALETTE.ironDark, PALETTE.ironMid, 'forged_metal');
        // Curved arch springing from y = 74 at columns up to y = 86 at midpoint
        const steps = 28;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const ax = Math.round(x0 + (x1 - x0) * t);
            const az = Math.round(z0 + (z1 - z0) * t);
            const archY = Math.round(74 + Math.sin(t * Math.PI) * 12);
            fillPaintedBox(g, ax - 1, archY - 1, az - 1, ax + 1, archY, az + 1, 'metal', PALETTE.ironMid, 'forged_metal');
            // Decorative wrought-iron vertical scrollwork pickets in spandrels
            if (!isLod1 && i % 4 === 0 && i > 2 && i < steps - 2 && archY < 85) {
                fillPaintedBox(g, ax, archY, az, ax, 85, az, 'metal', PALETTE.ironLight, 'forged_metal');
            }
        }
    }

    // 3. Vaulted Scrolled Wrought-Iron Dome Crown (y = 86..109)
    // 4 diagonal main ribs curving gracefully from the 4 capitals (CX±22, CZ±22, y=86) to crown boss (CX, CZ, y=107)
    for (const [px, pz] of corners) {
        const steps = 32;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const rx = Math.round(px + (CX - px) * t);
            const rz = Math.round(pz + (CZ - pz) * t);
            const ry = Math.round(86 + Math.sin(t * Math.PI * 0.5) * 21);
            fillPaintedBox(g, rx - 1, ry - 1, rz - 1, rx + 1, ry + 1, rz + 1, 'metal', (i % 4 === 0 ? PALETTE.ironLight : PALETTE.ironDark), 'forged_metal');
        }
        // Decorative C-scroll volute nested below each diagonal dome rib
        if (!isLod1) {
            const mx = Math.round((px + CX) * 0.5);
            const mz = Math.round((pz + CZ) * 0.5);
            stampLine3D(g, px + (px < CX ? 5 : -5), 88, pz + (pz < CZ ? 5 : -5), mx, 96, mz, 0.85, 'metal', PALETTE.brassDeep, PALETTE.brassGold, 'forged_metal');
        }
    }

    // 4 cardinal secondary dome ribs curving from side midpoints up to crown boss
    const midpoints = [
        [CX, CZ - 22],
        [CX, CZ + 22],
        [CX - 22, CZ],
        [CX + 22, CZ],
    ];
    for (const [mx, mz] of midpoints) {
        const steps = 26;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const rx = Math.round(mx + (CX - mx) * t);
            const rz = Math.round(mz + (CZ - mz) * t);
            const ry = Math.round(86 + Math.sin(t * Math.PI * 0.5) * 21);
            fillPaintedBox(g, rx - 1, ry, rz - 1, rx + 1, ry + 1, rz + 1, 'metal', PALETTE.ironMid, 'forged_metal');
        }
    }

    // Mid-dome wrought-iron compression ring tying all 8 ribs together (y = 97..98, R = 14)
    for (let a = 0; a < 96; a++) {
        const ang = (a / 96) * Math.PI * 2;
        const rx = Math.round(CX + Math.cos(ang) * 14);
        const rz = Math.round(CZ + Math.sin(ang) * 14);
        fillPaintedBox(g, rx, 97, rz, rx, 98, rz, 'metal', (a % 6 === 0 ? PALETTE.brassGold : PALETTE.ironLight), 'forged_metal');
    }

    // Central ornate brass crown boss, top spire finial (y = 104..114) & lower iron suspension eye (y = 102..104)
    fillPaintedBox(g, CX - 4, 105, CZ - 4, CX + 4, 108, CZ + 4, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, CX - 3, 109, CZ - 3, CX + 3, 110, CZ + 3, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, CX - 1, 111, CZ - 1, CX + 1, 113, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    setPainted(g, CX, 114, CZ, 'metal', PALETTE.brassGold, 'forged_metal');
    // Suspension eye collar hanging directly at HOOK_Y = 102
    fillPaintedBox(g, CX - 2, HOOK_Y, CZ - 2, CX + 2, 104, CZ + 2, 'metal', PALETTE.ironDark, 'forged_metal');
}

function buildWagonwheelChandelierGrid() {
    // Symmetric 43x50x43 sub-grid:
    // Top swivel hook at (21, 49, 21) -> world (0, wy(HOOK_Y), 0)
    // 4 forged-iron suspension chains -> iron-hooped oak wagonwheel (y = 6..13) -> 8 brass cups + candles + warm flames (y = 13..27)
    const sg = new VoxelCraftGrid(43, 50, 43, { voxelSizeMeters: VS });
    const cx = 21;
    const cz = 21;

    // 1. Top forged-iron swivel hook & brass chain spreader collar (y = 44..49)
    fillPaintedBox(sg, cx - 1, 47, cz - 1, cx + 1, 49, cz + 1, 'metal', PALETTE.ironDark, 'forged_metal');
    fillPaintedBox(sg, cx - 2, 44, cz - 2, cx + 2, 46, cz + 2, 'metal', PALETTE.brassGold, 'forged_metal');

    // 2. Four taut forged-iron suspension chains from top collar down to 4 diagonal rim clevises (y = 12..45)
    const chainAnchors = [
        [cx - 11, cz - 11],
        [cx + 11, cz - 11],
        [cx - 11, cz + 11],
        [cx + 11, cz + 11],
    ];
    for (const [ax, az] of chainAnchors) {
        stampLine3D(sg, cx, 45, cz, ax, 13, az, 0.75, 'metal', PALETTE.ironDark, PALETTE.ironLight, 'forged_metal');
        // Brass chain clevis shackle bolted onto the wagonwheel rim
        fillPaintedBox(sg, ax - 1, 12, az - 1, ax + 1, 14, az + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 3. Iron-hooped oak wagonwheel felloe rim, 8 spokes & central hub with drop finial (y = 0..14)
    for (let dz = -17; dz <= 17; dz++) {
        for (let dx = -17; dx <= 17; dx++) {
            const r = Math.hypot(dx, dz);
            const vx = cx + dx;
            const vz = cz + dz;

            // Wagonwheel felloe rim (r = 12.2..16.8, y = 7..12)
            if (r >= 12.2 && r <= 16.8) {
                for (let y = 7; y <= 12; y++) {
                    const isIronTire = r >= 15.8 || y === 7 || y === 12;
                    if (isIronTire) {
                        const isRivet = r >= 15.8 && y === 9 && ((dx + dz) % 4 === 0);
                        setPainted(sg, vx, y, vz, 'metal', isRivet ? PALETTE.brassGold : PALETTE.ironDark, 'forged_metal');
                    } else {
                        const grain = ((Math.round(Math.atan2(dz, dx) * 8) + y) % 2 === 0) ? PALETTE.oakMid : PALETTE.oakLight;
                        setPainted(sg, vx, y, vz, 'timber', grain, 'default');
                    }
                }
            }

            // Central turned oak & brass wheel hub (r <= 4.3, y = 4..14)
            if (r <= 4.3) {
                for (let y = 5; y <= 13; y++) {
                    const isBand = y === 5 || y === 9 || y === 13;
                    if (isBand) {
                        setPainted(sg, vx, y, vz, 'metal', y === 9 ? PALETTE.brassGold : PALETTE.ironDark, 'forged_metal');
                    } else {
                        setPainted(sg, vx, y, vz, 'timber', PALETTE.oakDark, 'default');
                    }
                }
            }
        }
    }

    // Lower forged-iron & brass drop finial beneath the central wheel hub (y = 0..4)
    fillPaintedBox(sg, cx - 2, 3, cz - 2, cx + 2, 4, cz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(sg, cx - 1, 1, cz - 1, cx + 1, 2, cz + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    setPainted(sg, cx, 0, cz, 'metal', PALETTE.brassGold, 'forged_metal');

    // 8 radial oak spokes connecting central hub to the wagonwheel rim (y = 8..11)
    for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const sx = Math.round(cx + Math.cos(ang) * 13);
        const sz = Math.round(cz + Math.sin(ang) * 13);
        stampLine3D(sg, cx, 9, cz, sx, 9, sz, 0.9, 'timber', PALETTE.oakMid, PALETTE.oakDark, 'default');
        stampLine3D(sg, cx, 10, cz, sx, 10, sz, 0.9, 'timber', PALETTE.oakLight, PALETTE.oakMid, 'default');
    }

    // 4. Eight brass wind-shield candle holders, thick cream beeswax candles & warm-gold emissive flames
    for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + Math.PI / 8; // Offset 22.5 deg from chains so all 8 candles sit cleanly unobstructed!
        const kx = Math.round(cx + Math.cos(ang) * 14.5);
        const kz = Math.round(cz + Math.sin(ang) * 14.5);

        // Brass drip saucer & scalloped wind-shield cup (y = 13..16)
        fillPaintedBox(sg, kx - 2, 13, kz - 2, kx + 2, 14, kz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');
        for (let dz = -2; dz <= 2; dz++) {
            for (let dx = -2; dx <= 2; dx++) {
                if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
                    if (Math.abs(dx) + Math.abs(dz) <= 3) {
                        setPainted(sg, kx + dx, 15, kz + dz, 'metal', PALETTE.brassGold, 'forged_metal');
                    }
                }
            }
        }

        // Thick cream beeswax pillar candle (y = 15..22, 3x3 cross-section)
        const candleH = (i % 2 === 0) ? 22 : 21;
        fillPaintedBox(sg, kx - 1, 15, kz - 1, kx + 1, candleH, kz + 1, 'plaster', PALETTE.waxCream, 'default');
        // Subtle warm melted wax rim at top of candle
        setPainted(sg, kx + 1, candleH - 1, kz, 'plaster', PALETTE.waxWarm, 'default');

        // Bright warm-gold emissive flame (2x4x2 >= 2x2x2 per flame, 360-degree night brilliance)
        fillPaintedBox(sg, kx - 1, candleH + 1, kz - 1, kx, candleH + 3, kz, 'tile', PALETTE.flameGold, 'emissive_glow');
        fillPaintedBox(sg, kx - 1, candleH + 2, kz - 1, kx, candleH + 4, kz, 'tile', PALETTE.flameCore, 'emissive_glow');
    }

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.45,
        metalness: 0.62,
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

    buildOctagonalStoneBase(g, isLod1);
    buildWroughtIronArchPavilionAndDome(g, isLod1);

    const wheelGrid = buildWagonwheelChandelierGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(wheelGrid, WHEEL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.58,
        metalness: 0.56,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Pivot-centered pendulum attachment at crown suspension hook (ZERO double offset)
    attachKineticChild(
        handle,
        WHEEL_NODE,
        wheelGrid,
        [0, wy(HOOK_Y), 0],
        +(49.0 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
