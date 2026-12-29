/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/p5p_matted_white_saltmound.js
 * Phase 5 (Wave P5B29) Coastal Saltmarsh Prop Upgrade:
 * `c10_cst_matted_white_saltmound` (竹席白盐垛 / Bamboo-Matted White Salt Mound).
 * Pack: `pack_c10_coastal_saltmarsh_and_reefs`.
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

export const entryId = 'c10_cst_matted_white_saltmound';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_cst_matted_white_saltmound',
    name: '竹席白盐垛',
    nameEn: 'Bamboo-Matted White Salt Mound',
    lore: '海滨盐田晒场上规整堆起的洁白晶莹圆锥形大粗盐垛，底圈围木栏板防散落，垛顶半掀开披覆人字纹黄褐防雨编织竹席并以麻绳系鹅卵石压角；露出的白盐坡斜插长柄木盐耙，旁置盛满粗盐的竹箩筐与挂暖光值夜马灯的盐场标号木牌，昼夜皆显盐场生机。',
    category: 'prop',
    functionalSlotType: 'storage_pile',
    actionId: 'harvest_matted_sea_salt',
    tags: Object.freeze(['maritime', 'coastal_saltmarsh', 'saltpan_tools', 'salt_mound', 'c10']),
});

const VS = 0.025;
const GRID_W = 86;
const GRID_H = 74;
const GRID_D = 84;

// Exact occupied footprint envelope: X = 6..79 (1.85m), Z = 6..77 (1.80m)
const ENV_X0 = 6;
const ENV_X1 = 79;
const ENV_Z0 = 6;
const ENV_Z1 = 77;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 43.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 42.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LANTERN_NODE = 'saltworker_night_lantern';

const PALETTE = Object.freeze({
    saltPure: 0xfafcff,
    saltCrystal: 0xeef3f8,
    saltShadow: 0xd6e1eb,
    saltWarmBase: 0xe8e4d8,
    bambooGold: 0xc99f54,
    bambooWarm: 0xb0833c,
    bambooDark: 0x875f26,
    bambooRim: 0x6b491c,
    driftwoodDeep: 0x473628,
    driftwoodMid: 0x69523d,
    driftwoodLight: 0x8a7055,
    pineHandle: 0xa87c4a,
    signRedInk: 0xa82a2a,
    signCream: 0xf0e4c8,
    hempRope: 0xb89968,
    cobbleDark: 0x4e545c,
    cobbleMid: 0x6b727a,
    cobbleLight: 0x889099,
    ironBlack: 0x242830,
    brassMid: 0xc29236,
    brassGold: 0xe8be50,
    amberCore: 0xffe17a,
    amberWarm: 0xffa930,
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
    shortName: 'matted_white_saltmound',
    name: '竹席白盐垛',
    nameEn: 'Bamboo-Matted White Salt Mound',
    category: 'prop',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.925, y: 0, z: -0.9 }),
        max: Object.freeze({ x: 0.925, y: 1.6, z: 0.9 }),
    }),
    signals: Object.freeze(['storage', 'harvest', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'storage_pile',
    functionalSlotType: 'storage_pile',
    interactionType: 'harvest_matted_sea_salt',
    wallAffinity: false,
    footprintW: 2,
    footprintD: 2,
    lightRadiusM: 4.6,
    surfaceTopY: wy(18),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(19), z: wz(62), hx: 0.24, hz: 0.24 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c10_cst_saltmound_harvest',
            '前侧铲取海盐与竹箩工位',
            [wx(44), 0, wz(86)],
            [wx(44), wy(20), wz(66)],
            [wx(44), 0, wz(90)],
        ),
        makeSocket(
            'sock_c10_cst_saltmound_lantern',
            '盐场标号牌值夜暖光马灯',
            [wx(73), 0, wz(82)],
            [wx(73), wy(48), wz(64)],
            [wx(73), 0, wz(86)],
            LANTERN_NODE,
        ),
        makeSocket(
            'sock_c10_cst_saltmound_rear_lamp',
            '盐垛后侧值夜马灯',
            [wx(14), 0, wz(4)],
            [wx(14), wy(36), wz(14)],
            [wx(14), 0, wz(0)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LANTERN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.16,
        speed: 1.5,
        phase: 0,
        pivot: Object.freeze([wx(72.5), wy(41), wz(64.5)]),
        label: '海风轻晃盐工值夜暖光马灯',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'saltmound_harvest_station',
            kind: 'station',
            domain: 'salt_harvest',
            socket: 'sock_c10_cst_saltmound_harvest',
            at: Object.freeze([wx(44), wy(20), wz(60)]),
        }),
        Object.freeze({
            id: 'salt_basket_surface',
            kind: 'surface',
            socket: 'sock_c10_cst_saltmound_harvest',
            at: Object.freeze([wx(19), wy(18), wz(62)]),
            clearanceM: Object.freeze([0.36, 0.35, 0.36]),
            accepts: Object.freeze(['salt_scoop', 'salt_sack', 'wooden_bucket']),
        }),
        Object.freeze({
            id: 'saltworker_lantern_control',
            kind: 'control',
            node: LANTERN_NODE,
            socket: 'sock_c10_cst_saltmound_lantern',
            at: Object.freeze([wx(72.5), wy(48), wz(64.5)]),
        }),
        Object.freeze({
            id: 'saltpan_watch_lantern_light',
            kind: 'light',
            socket: 'sock_c10_cst_saltmound_rear_lamp',
            at: Object.freeze([wx(14), wy(36), wz(14)]),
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

function setCell(g, x, y, z, surface, baseHex, matKey = surface) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    g.set(x, y, z, col, matKey || surface);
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

function fillCylinderY(g, cx, y0, y1, cz, radius, surface, baseHex, matKey = undefined) {
    const r2 = radius * radius;
    const x0 = Math.floor(cx - radius - 1);
    const x1 = Math.ceil(cx + radius + 1);
    const z0 = Math.floor(cz - radius - 1);
    const z1 = Math.ceil(cz + radius + 1);
    for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
            for (let x = x0; x <= x1; x++) {
                const dx = x - cx;
                const dz = z - cz;
                if (dx * dx + dz * dz <= r2) {
                    setCell(g, x, y, z, surface, baseHex, matKey);
                }
            }
        }
    }
}

function fillSphere(g, cx, cy, cz, radius, surface, baseHex) {
    const r2 = radius * radius;
    const x0 = Math.floor(cx - radius - 1);
    const x1 = Math.ceil(cx + radius + 1);
    const y0 = Math.floor(cy - radius - 1);
    const y1 = Math.ceil(cy + radius + 1);
    const z0 = Math.floor(cz - radius - 1);
    const z1 = Math.ceil(cz + radius + 1);
    for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
                const dx = x - cx;
                const dy = y - cy;
                const dz = z - cz;
                if (dx * dx + dy * dy + dz * dz <= r2) {
                    setCell(g, x, y, z, surface, baseHex);
                }
            }
        }
    }
}

function fillEmissiveBox(g, x0, y0, z0, x1, y1, z1, hexCore, hexOuter, matKey = 'emissive_rune') {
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
// KINETIC CHILD: WIND-SWAYING SALTWORKER NIGHT-WATCH STORM LANTERN
// =============================================================================

function buildNightLanternGrid() {
    // 8 x 15 x 8 classic brass & iron storm lantern with 4x5x4 warm emissive_rune core; localMinY === 0!
    const pw = 8;
    const ph = 15;
    const pd = 8;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Weighted brass oil reservoir base (y = 0..3)
    fillBox(pg, 1, 0, 1, 6, 2, 6, 'metal', PALETTE.ironBlack);
    fillBox(pg, 2, 3, 2, 5, 3, 5, 'metal', PALETTE.brassMid);

    // 4x5x4 solid emissive_rune warm amber storm-lantern flame core (x = 2..5, y = 4..8, z = 2..5)
    fillEmissiveBox(pg, 2, 4, 2, 5, 8, 5, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');

    // Four slender iron guard struts around globe (open 360°!)
    for (const [rx, rz] of [[1, 1], [6, 1], [1, 6], [6, 6]]) {
        fillBox(pg, rx, 3, rz, rx, 9, rz, 'metal', PALETTE.ironBlack);
    }

    // Domed iron storm hood & brass hanging bail (y = 9..14)
    fillBox(pg, 0, 9, 0, 7, 10, 7, 'metal', PALETTE.ironBlack);
    fillBox(pg, 1, 11, 1, 6, 11, 6, 'metal', PALETTE.brassDark ?? PALETTE.brassMid);
    fillBox(pg, 2, 12, 2, 5, 12, 5, 'metal', PALETTE.brassGold);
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
        roughness: 0.52,
        metalness: 0.48,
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
// MAIN SALT MOUND, BAMBOO MAT, SALT RAKE & WATCH LANTERN BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const CX = 41.0;
    const CZ = 39.0;

    // -------------------------------------------------------------------------
    // 1. SALTPAN DRAINAGE STONE CURB, TIMBER RETAINING FENCE & STAKES (y = 0..12)
    // -------------------------------------------------------------------------
    // Broad grounded cobble saltpan drying floor pad beneath mound (y = 0..2)
    for (let z = 9; z <= 69; z++) {
        for (let x = 11; x <= 71; x++) {
            const r = Math.hypot(x - CX, z - CZ);
            if (r <= 30.5) {
                const cTone = ((x * 3 + z * 5) % 7 === 0) ? PALETTE.cobbleLight : ((x + z) % 2 === 0 ? PALETTE.cobbleMid : PALETTE.cobbleDark);
                fillBox(g, x, 0, z, x, 1, z, 'ashlar', cTone);
                // Spilled white coarse salt crystals frosting the outer stone rim
                if (r >= 27.0 && ((x * 5 + z * 3) % 4 === 0)) {
                    setCell(g, x, 2, z, 'plaster', PALETTE.saltCrystal);
                }
            }
        }
    }

    // Circular weathered timber retaining curb planks (r = 25.0..27.4, y = 2..9)
    for (let y = 2; y <= 9; y++) {
        for (let z = 11; z <= 67; z++) {
            for (let x = 13; x <= 69; x++) {
                const r = Math.hypot(x - CX, z - CZ);
                if (r >= 24.8 && r <= 27.4) {
                    const plankTone = (y === 2 || y === 6 || y === 9) ? PALETTE.driftwoodDeep : PALETTE.driftwoodMid;
                    setCell(g, x, y, z, 'timber', plankTone);
                }
            }
        }
    }
    // 10 stout perimeter retaining wooden stakes bracing the outside of the plank ring (y = 0..12)
    for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const sx = Math.round(CX + Math.cos(ang) * 28.0);
        const sz = Math.round(CZ + Math.sin(ang) * 28.0);
        fillBox(g, sx - 1, 0, sz - 1, sx + 1, 11, sz + 1, 'timber', PALETTE.driftwoodDeep);
        setCell(g, sx, 12, sz, 'timber', PALETTE.driftwoodLight);
    }

    // -------------------------------------------------------------------------
    // 2. SNOW-WHITE CRYSTALLINE CONICAL SEA SALT MOUND & HALF-DRAPED BAMBOO MAT (y = 2..49)
    // -------------------------------------------------------------------------
    for (let y = 2; y <= 49; y++) {
        const ty = (y - 2) / 47.0;
        // Crisp conical salt heap tapering smoothly to a peak at y = 49
        const baseR = Math.max(0.8, 25.2 * (1.0 - ty * 0.96) + Math.sin(ty * Math.PI) * 1.4);
        for (let z = 13; z <= 65; z++) {
            for (let x = 15; x <= 67; x++) {
                const dx = x - CX;
                const dz = z - CZ;
                const r = Math.hypot(dx, dz);
                if (r <= baseR) {
                    // Determine if this surface voxel lies under the half-draped bamboo rain mat!
                    // Mat drapes over the rear & left-rear half (dz < 4 || dx < -2), rolled back on front-right!
                    const isSurface = r >= baseR - 2.1 || y >= 47;
                    const diagLine = dx * 0.72 + dz * 0.69; // Positive on front-right exposed salt slope
                    const underMat = isSurface && y >= 10 && diagLine <= 3.5;

                    if (underMat) {
                        // Rolled-back thicker bamboo mat fold edge along the diagonal reveal seam
                        const isFoldEdge = diagLine >= 0.8 && diagLine <= 3.5;
                        // Authentic herringbone woven bamboo pattern!
                        const herring = ((Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) % 3);
                        let matHex = herring === 0
                            ? PALETTE.bambooGold
                            : (herring === 1 ? PALETTE.bambooWarm : PALETTE.bambooDark);
                        if (isFoldEdge) matHex = PALETTE.bambooRim;
                        setCell(g, x, y, z, 'timber', matHex, 'thatch');
                        // Add raised outer mat thickness voxel on the fold edge & mat cap
                        if (isFoldEdge && y <= 46) {
                            setCell(g, x, y + 1, z, 'timber', PALETTE.bambooGold, 'thatch');
                        }
                    } else {
                        // Glistening snow-white coarse sea salt crystals!
                        const sparkle = (x * 7 + y * 13 + z * 5) % 11;
                        const saltHex = sparkle <= 4
                            ? PALETTE.saltPure
                            : (sparkle <= 8 ? PALETTE.saltCrystal : PALETTE.saltShadow);
                        setCell(g, x, y, z, 'plaster', saltHex);
                    }
                }
            }
        }
    }

    // Hemp anchor ropes crisscrossing the bamboo rain mat & tied to heavy coastal wind-weight cobblestones!
    const anchorAngles = [-Math.PI * 0.95, -Math.PI * 0.65, -Math.PI * 0.35, -Math.PI * 0.08, Math.PI * 0.72];
    for (const ang of anchorAngles) {
        // Rope line running from mound crown down mat slope to edge cobblestone
        for (let step = 4; step <= 26; step++) {
            const t = step / 26.0;
            const rx = Math.round(CX + Math.cos(ang) * (step * 0.96));
            const rz = Math.round(CZ + Math.sin(ang) * (step * 0.96));
            const ry = Math.round(48 - t * 37.5);
            setCell(g, rx, ry + 1, rz, 'fur', PALETTE.hempRope, 'fabric');
            setCell(g, rx, ry, rz, 'fur', PALETTE.hempRope, 'fabric');
        }
        // Heavy wind-weight coastal cobblestone tied to bottom edge of bamboo mat (y = 10..13)
        const sx = Math.round(CX + Math.cos(ang) * 25.0);
        const sz = Math.round(CZ + Math.sin(ang) * 25.0);
        fillSphere(g, sx, 11.5, sz, 2.3, 'ashlar', PALETTE.cobbleMid);
        setCell(g, sx, 13, sz, 'fur', PALETTE.hempRope, 'fabric');
    }

    // -------------------------------------------------------------------------
    // 3. LONG-HANDLED WOODEN SALT RAKE STABBED INTO EXPOSED FRONT-RIGHT WHITE SALT SLOPE
    // -------------------------------------------------------------------------
    // Flat wooden salt-raking scraper blade seated visibly on the front-right slope (x = 49..57, y = 16..20, z = 49..52)
    fillBox(g, 49, 16, 49, 57, 20, 52, 'timber', PALETTE.driftwoodLight);
    fillBox(g, 49, 16, 49, 57, 17, 52, 'timber', PALETTE.driftwoodDeep);
    // Solid continuous wooden rake handle leaning naturally along the exposed white salt slope (y = 20..42)
    for (let s = 0; s <= 22; s++) {
        const t = s / 22;
        const rx = Math.round(53 - t * 5);
        const ry = 20 + s;
        const rz = Math.round(51 - t * 5);
        fillBox(g, rx, ry, rz, rx + 1, ry + 1, rz + 1, 'timber', PALETTE.pineHandle);
    }
    // Small wooden cross T-grip at top of rake handle (y = 42..43)
    fillBox(g, 47, 42, 46, 50, 43, 47, 'timber', PALETTE.driftwoodDeep);

    // -------------------------------------------------------------------------
    // 4. WOVEN BAMBOO BASKET BRIMMING WITH WHITE SEA SALT (FRONT-LEFT, x = 11..27, z = 54..70, y = 0..20)
    // -------------------------------------------------------------------------
    const bx = 19.0;
    const bz = 62.0;
    for (let y = 0; y <= 14; y++) {
        const rb = 5.4 + (y / 14) * 2.2;
        for (let z = 54; z <= 70; z++) {
            for (let x = 11; x <= 27; x++) {
                const r = Math.hypot(x - bx, z - bz);
                if (r <= rb) {
                    if (y >= 11 && r < rb - 1.5) {
                        setCell(g, x, y, z, 'plaster', PALETTE.saltPure);
                    } else if (y === 14 && r >= rb - 1.5) {
                        setCell(g, x, y, z, 'timber', PALETTE.bambooRim, 'thatch');
                    } else {
                        const weave = ((x + y + z) % 2 === 0) ? PALETTE.bambooGold : PALETTE.bambooDark;
                        setCell(g, x, y, z, 'timber', weave, 'thatch');
                    }
                }
            }
        }
    }
    // Heaped snow-white coarse sea salt dome overflowing the bamboo basket (y = 14..19)
    for (let y = 14; y <= 19; y++) {
        const rs = Math.max(1.2, 6.2 - (y - 14) * 1.1);
        fillCylinderY(g, bx, y, y, bz, rs, 'plaster', y >= 17 ? PALETTE.saltPure : PALETTE.saltCrystal);
    }
    // Twin curved bamboo basket carry handles
    fillBox(g, 11, 14, 61, 12, 16, 63, 'timber', PALETTE.bambooRim);
    fillBox(g, 26, 14, 61, 27, 16, 63, 'timber', PALETTE.bambooRim);
    // Small wooden salt scoop tucked into the basket salt heap
    fillBox(g, 18, 18, 63, 21, 19, 66, 'timber', PALETTE.pineHandle);
    fillBox(g, 21, 19, 66, 23, 21, 68, 'timber', PALETTE.driftwoodLight);

    // -------------------------------------------------------------------------
    // 5. FRONT SALTPAN LOT-NUMBER SIGNPOST & KINETIC WATCH LANTERN ARM (HITTING ENV_X1 = 79 & ENV_Z1 = 77!)
    // -------------------------------------------------------------------------
    // Grounded stone collar & spare salt sack at front-right corner (x = 64..79, z = 60..77)
    fillCylinderY(g, 67, 0, 5, 64, 5.5, 'ashlar', PALETTE.cobbleDark);
    fillCylinderY(g, 67, 6, 8, 64, 3.8, 'ashlar', PALETTE.cobbleMid);
    // Tied burlap sea-salt sack leaning against signpost base (reaching ENV_X1 = 79 & ENV_Z1 = 77!)
    fillBox(g, 71, 0, 68, ENV_X1, 10, ENV_Z1, 'fur', PALETTE.saltWarmBase, 'fabric');
    fillBox(g, 73, 11, 70, ENV_X1 - 2, 13, ENV_Z1 - 2, 'fur', PALETTE.hempRope, 'fabric');
    fillBox(g, 72, 14, 69, ENV_X1 - 1, 15, ENV_Z1 - 1, 'fur', PALETTE.saltWarmBase, 'fabric');

    // Sturdy saltpan signpost rising to y = 62 (x = 66..68, z = 63..65)
    fillBox(g, 66, 4, 63, 68, 62, 65, 'timber', PALETTE.driftwoodMid);
    fillBox(g, 65, 61, 62, 69, 63, 66, 'timber', PALETTE.driftwoodDeep);
    // Saltpan Lot-Number Wooden Plaque mounted on front of post (y = 30..43, z = 66..67)
    fillBox(g, 61, 30, 66, 73, 43, 67, 'timber', PALETTE.driftwoodDeep);
    fillBox(g, 62, 31, 67, 72, 42, 67, 'plaster', PALETTE.signCream);
    // Bold crimson saltpan lot numeral & salt-field mark on plaque
    fillBox(g, 64, 39, 67, 70, 40, 67, 'plaster', PALETTE.signRedInk);
    fillBox(g, 66, 33, 67, 68, 39, 67, 'plaster', PALETTE.signRedInk);
    fillBox(g, 64, 33, 67, 70, 34, 67, 'plaster', PALETTE.signRedInk);
    // Top horizontal wooden lantern crossarm extending to x = 75 (suspends kinetic storm lantern at x=72.5, y=41..56!)
    fillBox(g, 64, 56, 63, 75, 58, 65, 'timber', PALETTE.driftwoodDeep);
    fillBox(g, 72, 55, 64, 73, 56, 65, 'metal', PALETTE.brassGold);

    // -------------------------------------------------------------------------
    // 6. REAR-LEFT WATCH LANTERN STAKE & SPARE ROLLED BAMBOO MAT (HITTING ENV_X0 = 6 & ENV_Z0 = 6!)
    // -------------------------------------------------------------------------
    // Spare rolled bamboo rain mat resting on stone chocks at rear-left (x = 6..18, z = 6..12, y = 0..7)
    fillBox(g, ENV_X0, 0, ENV_Z0, 18, 5, 11, 'timber', PALETTE.bambooWarm, 'thatch');
    fillBox(g, ENV_X0 + 3, 0, ENV_Z0, ENV_X0 + 4, 5, 11, 'fur', PALETTE.hempRope, 'fabric');
    fillBox(g, 14, 0, ENV_Z0, 15, 5, 11, 'fur', PALETTE.hempRope, 'fabric');
    // Rear-left saltworker night-watch lantern stake (x = 13..15, z = 13..15, y = 0..46)
    fillCylinderY(g, 14, 0, 5, 14, 4.0, 'ashlar', PALETTE.cobbleDark);
    fillBox(g, 13, 4, 13, 15, 44, 15, 'timber', PALETTE.driftwoodMid);
    fillBox(g, 12, 42, 13, 18, 44, 15, 'timber', PALETTE.driftwoodDeep);
    // Static warm-amber storm lantern hanging from rear-left stake (x = 15..19, y = 30..42, z = 12..16, 360° REAR GLOW!)
    fillBox(g, 16, 40, 13, 18, 42, 15, 'metal', PALETTE.ironBlack);
    fillBox(g, 14, 38, 11, 20, 39, 17, 'metal', PALETTE.ironBlack);
    fillEmissiveBox(g, 16, 33, 13, 18, 37, 15, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_rune');
    for (const [rx, rz] of [[15, 12], [19, 12], [15, 16], [19, 16]]) {
        fillBox(g, rx, 32, rz, rx, 38, rz, 'metal', PALETTE.ironBlack);
    }
    fillBox(g, 15, 31, 12, 19, 32, 16, 'metal', PALETTE.ironBlack);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const lanternGrid = buildNightLanternGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lanternGrid, LANTERN_NODE);

    // 4 translucent warm-amber storm lantern panes framing the rear-left static watch lantern
    const lCx = wx(17);
    const lCy = wy(35);
    const lCz = wz(14);
    const pW = Number((3.8 * VS).toFixed(4));
    const pH = Number((5.0 * VS).toFixed(4));
    const pOff = Number((2.1 * VS).toFixed(4));

    const glassPanes = [
        {
            position: [lCx, lCy, Number((lCz + pOff).toFixed(4))],
            size: [pW, pH],
            rotation: [0, 0, 0],
            tint: 0xffe296,
            opacity: 0.34,
        },
        {
            position: [lCx, lCy, Number((lCz - pOff).toFixed(4))],
            size: [pW, pH],
            rotation: [0, Math.PI, 0],
            tint: 0xffe296,
            opacity: 0.34,
        },
        {
            position: [Number((lCx + pOff).toFixed(4)), lCy, lCz],
            size: [pW, pH],
            rotation: [0, Math.PI * 0.5, 0],
            tint: 0xffe296,
            opacity: 0.34,
        },
        {
            position: [Number((lCx - pOff).toFixed(4)), lCy, lCz],
            size: [pW, pH],
            rotation: [0, -Math.PI * 0.5, 0],
            tint: 0xffe296,
            opacity: 0.34,
        },
    ];

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.74,
        metalness: 0.16,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Wind-swaying saltworker storm lantern suspended from front signpost crossarm (x=72.5, y=41, z=64.5)
    attachSwayingLanternChild(handle, LANTERN_NODE, lanternGrid, [wx(72.5), wy(41), wz(64.5)], 3.5, 3.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
