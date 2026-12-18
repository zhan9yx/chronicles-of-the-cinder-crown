/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_behemoth_skull_plinth.js
 * Phase 5 (Wave P5B24) Hub Social Exhibit Furnishing Upgrade:
 * `c9_exh_behemoth_skull_plinth` (兽骨铭牌座 / Behemoth Skull Trophy Plinth).
 * Pack: `pack_c9_hub_social_exhibits_and_life`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

function _vec3(x = 0, y = 0, z = 0) {
  return { x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, clone() { return _vec3(this.x, this.y, this.z); } };
}
function _euler(x = 0, y = 0, z = 0, order = 'XYZ') {
  return { x, y, z, order, set(nx, ny, nz, no = this.order) { this.x = nx; this.y = ny; this.z = nz; this.order = no; return this; }, clone() { return _euler(this.x, this.y, this.z, this.order); } };
}
function _quat(x = 0, y = 0, z = 0, w = 1) {
  return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, clone() { return _quat(this.x, this.y, this.z, this.w); } };
}
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_behemoth_skull_plinth';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_behemoth_skull_plinth',
    name: '兽骨铭牌座',
    nameEn: 'Behemoth Skull Trophy Plinth',
    lore: '黑曜大理石镶铜浮雕博物展台基座，黄铜旋转托架巍然托举风化象牙白寒原巨兽双角巨颅骨，深邃眼窝、弯曲巨角与锯齿牙列纤毫毕现；座前嵌倾斜刻字黄铜讨伐功勋铭牌与四隅红绒隔离柱绳，四向暖光博物地灯于夜色中庄严耀目。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    actionId: 'read_hunt_trophy_plaque',
    tags: Object.freeze(['furnishing', 'hub_social', 'exhibit', 'monument_plinth', 'skull_plinth', 'c9']),
});

const VS = 0.025;
const GRID_W = 88;
const GRID_H = 92;
const GRID_D = 84;

// Exact occupied footprint envelope: X = 6..81 (1.90m), Z = 6..77 (1.80m)
const ENV_X0 = 6;
const ENV_X1 = 81;
const ENV_Z0 = 6;
const ENV_Z1 = 77;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 44.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 42.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SKULL_NODE = 'behemoth_skull_turntable';

const PALETTE = Object.freeze({
    obsidianDeep: 0x1b1e24,
    obsidianMid: 0x282d36,
    obsidianVein: 0x3e4552,
    slateBase: 0x333842,
    bronzeDark: 0x785620,
    brassMid: 0xb88934,
    brassGold: 0xe2b74c,
    copperRelief: 0x9e532b,
    ironCradle: 0x252930,
    velvetCrimson: 0x8f1a24,
    velvetBright: 0xb32531,
    velvetDeep: 0x5e0f17,
    boneIvory: 0xf0e8d5,
    boneWarm: 0xdfd2b8,
    boneAged: 0xc4b393,
    boneShadow: 0x8f7e63,
    socketVoid: 0x1d1b1a,
    hornBase: 0x9e8c6e,
    hornMid: 0x6e5c45,
    hornTip: 0x3d3226,
    toothWhite: 0xfaf5e8,
    amberCore: 0xffe380,
    amberWarm: 0xffb538,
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
    shortName: 'behemoth_skull_plinth',
    name: '兽骨铭牌座',
    nameEn: 'Behemoth Skull Trophy Plinth',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.95, y: 0, z: -0.9 }),
        max: Object.freeze({ x: 0.95, y: 2.18, z: 0.9 }),
    }),
    signals: Object.freeze(['exhibit', 'monument', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'decor',
    functionalSlotType: 'decor',
    interactionType: 'read_hunt_trophy_plaque',
    wallAffinity: false,
    footprintW: 2,
    footprintD: 2,
    lightRadiusM: 4.8,
    surfaceTopY: wy(35),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(43.5), z: wz(41.5), hx: 0.52, hz: 0.48 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c9_exh_behemoth_plaque',
            '前侧阅览讨伐功勋铭牌工位',
            [wx(43.5), 0, wz(90)],
            [wx(43.5), wy(22), wz(72)],
            [wx(43.5), 0, wz(94)],
        ),
        makeSocket(
            'sock_c9_exh_behemoth_skull',
            '巨兽双角颅骨旋转展台',
            [wx(43.5), 0, wz(86)],
            [wx(43.5), wy(56), wz(58)],
            [wx(43.5), 0, wz(90)],
            SKULL_NODE,
        ),
        makeSocket(
            'sock_c9_exh_behemoth_uplights',
            '展台四隅博物暖光地灯',
            [wx(69), 0, wz(82)],
            [wx(69), wy(11), wz(65)],
            [wx(69), 0, wz(86)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SKULL_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.25,
        phase: 0,
        pivot: Object.freeze([wx(43.5), wy(35), wz(41.5)]),
        label: '黄铜托架与寒原巨兽双角巨颅骨转盘',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'behemoth_trophy_plaque_station',
            kind: 'station',
            domain: 'museum_exhibit',
            socket: 'sock_c9_exh_behemoth_plaque',
            at: Object.freeze([wx(43.5), wy(22), wz(68)]),
        }),
        Object.freeze({
            id: 'behemoth_plinth_top_surface',
            kind: 'surface',
            socket: 'sock_c9_exh_behemoth_plaque',
            at: Object.freeze([wx(43.5), wy(35), wz(41.5)]),
            clearanceM: Object.freeze([1.2, 1.4, 1.0]),
            accepts: Object.freeze(['monster_skull', 'hunt_trophy', 'relic_bust', 'trophy', 'monster_part', 'relic']),
        }),
        Object.freeze({
            id: 'behemoth_skull_turntable_control',
            kind: 'control',
            node: SKULL_NODE,
            socket: 'sock_c9_exh_behemoth_skull',
            at: Object.freeze([wx(43.5), wy(37), wz(41.5)]),
        }),
        Object.freeze({
            id: 'plinth_museum_uplights_light',
            kind: 'light',
            socket: 'sock_c9_exh_behemoth_uplights',
            at: Object.freeze([wx(69), wy(10), wz(65)]),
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

function setCell(g, x, y, z, surface, baseHex, matKey = undefined) {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    const col = evalPaint(surface, baseHex, x, y, z);
    if (matKey) {
        g.set(x, y, z, col, matKey);
    } else {
        g.set(x, y, z, col);
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const ax = Math.max(0, Math.min(x0, x1));
    const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ay = Math.max(0, Math.min(y0, y1));
    const by = Math.min(g.dimY - 1, Math.max(y0, y1));
    const az = Math.max(0, Math.min(z0, z1));
    const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let z = az; z <= bz; z++) {
        for (let y = ay; y <= by; y++) {
            for (let x = ax; x <= bx; x++) {
                g.clear(x, y, z);
            }
        }
    }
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

function fillEmissiveBox(g, x0, y0, z0, x1, y1, z1, hexCore, hexOuter, matKey = 'emissive_glow') {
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
// KINETIC CHILD: ROTATING BRASS CRADLE & WEATHERED IVORY BEHEMOTH SKULL
// =============================================================================

function buildBehemothSkullGrid() {
    // 56 x 52 x 44 centered at (27.5, 21.5); localMinY === 0 (zero double-offset!)
    const pw = 56;
    const ph = 52;
    const pd = 44;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });
    const cx = 27.5;
    const cz = 21.5;

    // 1. Machined Circular Brass Turntable Platter & Velvet Ring (y = 0..3)
    fillCylinderY(pg, cx, 0, 1, cz, 14.5, 'metal', PALETTE.bronzeDark);
    fillCylinderY(pg, cx, 2, 2, cz, 13.8, 'metal', PALETTE.brassGold);
    fillCylinderY(pg, cx, 3, 3, cz, 12.2, 'silk', PALETTE.velvetCrimson);

    // 2. Heavy Forged-Iron & Brass Museum Skull-Support Cradle (y = 3..13)
    fillCylinderY(pg, cx, 3, 5, cz, 5.2, 'metal', PALETTE.ironCradle);
    fillBox(pg, 26, 5, 19, 29, 13, 24, 'metal', PALETTE.brassMid);
    // Angled twin brass cradle arms gripping cheekbones & rear cranium
    fillBox(pg, 19, 8, 17, 36, 10, 23, 'metal', PALETTE.bronzeDark);
    fillBox(pg, 18, 10, 18, 21, 16, 22, 'metal', PALETTE.brassGold);
    fillBox(pg, 34, 10, 18, 37, 16, 22, 'metal', PALETTE.brassGold);
    fillBox(pg, 25, 10, 11, 30, 16, 15, 'metal', PALETTE.brassMid);

    // 3. Colossal Weathered-Ivory Behemoth Cranium (y = 13..35, z = 8..39, facing +Z!)
    // 3a. Vaulted Braincase & Occipital Crest (ellipsoid at cx=27.5, cy=25, cz=17)
    for (let z = 7; z <= 28; z++) {
        for (let y = 13; y <= 36; y++) {
            for (let x = 15; x <= 40; x++) {
                const nx = (x - cx) / 11.5;
                const ny = (y - 24.5) / 10.5;
                const nz = (z - 17.5) / 10.5;
                const d = nx * nx + ny * ny + nz * nz;
                if (d <= 1.0) {
                    const tone = y >= 31
                        ? PALETTE.boneIvory
                        : (y <= 17 ? PALETTE.boneAged : ((x + y + z) % 7 === 0 ? PALETTE.boneShadow : PALETTE.boneWarm));
                    setCell(pg, x, y, z, 'plaster', tone);
                }
            }
        }
    }
    // Pronounced sagittal crest ridge along top center of cranium (y = 34..37)
    fillBox(pg, 26, 33, 9, 29, 36, 24, 'plaster', PALETTE.boneIvory);
    fillBox(pg, 27, 36, 11, 28, 37, 21, 'plaster', PALETTE.boneWarm);

    // 3b. Heavy Projecting Snout / Maxilla & Upper Jawbone (z = 24..40, y = 14..26)
    for (let z = 24; z <= 40; z++) {
        const tz = (z - 24) / 16; // 0 near eyes, 1 at snout tip
        const halfW = 9.0 - tz * 3.8;
        const topY = Math.round(27 - tz * 6.5);
        const botY = 14;
        for (let y = botY; y <= topY; y++) {
            for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
                const edgeDist = halfW - Math.abs(x - cx);
                if (y >= topY - 1 && edgeDist < 1.3) continue; // Chamfered nasal bridge
                const tone = y >= topY - 2 ? PALETTE.boneIvory : (y <= botY + 1 ? PALETTE.boneAged : PALETTE.boneWarm);
                setCell(pg, x, y, z, 'plaster', tone);
            }
        }
    }

    // 3c. Deep Hollow Eye Sockets (left x = 16..22, right x = 33..39, y = 21..28, z = 23..29)
    // Heavy overhanging brow ridges above each orbit
    fillBox(pg, 15, 28, 22, 23, 30, 28, 'plaster', PALETTE.boneIvory);
    fillBox(pg, 32, 28, 22, 40, 30, 28, 'plaster', PALETTE.boneIvory);
    // Carve menacing deep dark orbital hollows
    clearBox(pg, 17, 22, 24, 22, 27, 29);
    clearBox(pg, 33, 22, 24, 38, 27, 29);
    fillBox(pg, 17, 22, 22, 22, 27, 23, 'ashlar', PALETTE.socketVoid);
    fillBox(pg, 33, 22, 22, 38, 27, 23, 'ashlar', PALETTE.socketVoid);
    // Zygomatic cheekbone arches below eyes
    fillBox(pg, 16, 19, 20, 19, 21, 28, 'plaster', PALETTE.boneAged);
    fillBox(pg, 36, 19, 20, 39, 21, 28, 'plaster', PALETTE.boneAged);

    // 3d. Deep Twin Nasal Cavities at Front Snout Tip (z = 36..40, y = 17..20)
    clearBox(pg, 24, 17, 37, 26, 20, 40);
    clearBox(pg, 29, 17, 37, 31, 20, 40);
    fillBox(pg, 24, 17, 35, 26, 20, 36, 'ashlar', PALETTE.socketVoid);
    fillBox(pg, 29, 17, 35, 31, 20, 36, 'ashlar', PALETTE.socketVoid);
    // Thin central nasal septum bone divider
    fillBox(pg, 27, 17, 35, 28, 20, 39, 'plaster', PALETTE.boneIvory);

    // 3e. Fierce Serrated Ivory Fang & Tooth Row along Upper Jaw (y = 9..14)
    // Prominent long saber-like front canines at z = 36..38
    fillBox(pg, 23, 9, 36, 24, 14, 38, 'plaster', PALETTE.toothWhite);
    setCell(pg, 23, 8, 37, 'plaster', PALETTE.toothWhite);
    fillBox(pg, 31, 9, 36, 32, 14, 38, 'plaster', PALETTE.toothWhite);
    setCell(pg, 32, 8, 37, 'plaster', PALETTE.toothWhite);
    // Front incisors between canines
    for (const tx of [25, 27, 29]) {
        fillBox(pg, tx, 11, 39, tx, 14, 40, 'plaster', PALETTE.toothWhite);
    }
    // Serrated side molar/fang teeth running back along both sides of maxilla
    for (let tz = 26; tz <= 34; tz += 2) {
        const halfW = Math.round(8.5 - ((tz - 24) / 16) * 3.5);
        const toothLen = (tz % 4 === 0) ? 3 : 2;
        fillBox(pg, Math.round(cx - halfW), 14 - toothLen, tz, Math.round(cx - halfW), 14, tz, 'plaster', PALETTE.toothWhite);
        fillBox(pg, Math.round(cx + halfW), 14 - toothLen, tz, Math.round(cx + halfW), 14, tz, 'plaster', PALETTE.toothWhite);
    }

    // 4. Sweeping Twin Curved Behemoth Horns (reaching x = 1..54, y = 26..50!)
    for (const side of [-1, 1]) {
        const steps = 28;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps; // 0 at cranium temple, 1 at sharp curved horn tip
            // Sweep outward along X, dip slightly then curve dramatically upward & forward (+Z)
            const hx = cx + side * (9.5 + Math.sin(t * Math.PI * 0.72) * 16.5);
            const hy = 28.0 + Math.pow(t, 1.55) * 21.5 - Math.sin(t * Math.PI) * 2.2;
            const hz = 16.0 + Math.pow(t, 1.35) * 16.5;
            const hr = 3.6 * (1 - t * 0.78);
            const hornTone = t < 0.28
                ? PALETTE.hornBase
                : (t < 0.72 ? PALETTE.hornMid : PALETTE.hornTip);
            fillSphere(pg, hx, hy, hz, hr, 'ashlar', hornTone);
            // Decorative brass museum trophy clamp ring near horn base
            if (i === 4 || i === 5) {
                fillSphere(pg, hx, hy, hz, hr + 0.45, 'metal', PALETTE.brassGold);
            }
        }
    }

    return pg;
}

function attachRotatingSkullChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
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
        roughness: 0.62,
        metalness: 0.24,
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
        position: _vec3(px, py, pz),
        pivot: Object.freeze([px, py, pz]),
        rotation: _euler(0, 0, 0),
        quaternion: _quat(0, 0, 0, 1),
        scale: _vec3(1, 1, 1),
        buffers,
        children: [],
    };
    parentHandle.object3D.children = parentHandle.object3D.children || [];
    parentHandle.object3D.children.push(childGroup);
}

// =============================================================================
// REUSABLE MUSEUM UPLIGHT & VELVET ROPE STANCHION SCULPTORS
// =============================================================================

function sculptMuseumUplight(g, cx, yBase, cz) {
    // Low obsidian & brass museum floor uplight fixture (yBase..yBase+5)
    fillCylinderY(g, cx, yBase, yBase + 1, cz, 3.0, 'metal', PALETTE.bronzeDark);
    fillBox(g, cx - 2, yBase + 1, cz - 2, cx + 2, yBase + 2, cz + 2, 'metal', PALETTE.brassMid);
    // 3x3x3 solid emissive_glow warm amber museum beam core (yBase+2..yBase+4)
    fillEmissiveBox(g, cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 4, cz + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
    // Brass corner bezel posts open on all 4 sides for 360° glow
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        fillBox(g, cx + dx, yBase + 2, cz + dz, cx + dx, yBase + 5, cz + dz, 'metal', PALETTE.brassGold);
    }
}

function sculptVelvetRopeSpan(g, x0, z0, x1, z1, yTop) {
    // Catenary-sagging thick crimson velvet rope with brass clasps at both ends
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const rx = Math.round(x0 + (x1 - x0) * t);
        const rz = Math.round(z0 + (z1 - z0) * t);
        const sag = Math.round(Math.sin(t * Math.PI) * 6.5);
        const ry = yTop - sag;
        const isClasp = i <= 2 || i >= steps - 2;
        if (isClasp) {
            fillBox(g, rx, ry, rz, rx, ry + 1, rz, 'metal', PALETTE.brassGold);
        } else {
            fillBox(g, rx, ry, rz, rx, ry + 1, rz, 'silk', (i % 3 === 0) ? PALETTE.velvetBright : PALETTE.velvetCrimson);
        }
    }
}

// =============================================================================
// MAIN OBSIDIAN PLINTH, STANCHIONS & BRASS PLAQUE BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const CX = 43.5;
    const CZ = 41.5;

    // -------------------------------------------------------------------------
    // 1. STEPPED OBSIDIAN MARBLE MUSEUM PLINTH BASE (y = 0..34)
    // -------------------------------------------------------------------------
    // Broad lower obsidian marble platform (x = 12..75, z = 12..71, y = 0..6)
    fillBox(g, 12, 0, 12, 75, 3, 71, 'ashlar', PALETTE.obsidianDeep);
    fillBox(g, 14, 4, 14, 73, 6, 69, 'ashlar', PALETTE.obsidianMid);
    // Brass perimeter edge trim along lower marble steps
    fillBox(g, 12, 3, 12, 75, 3, 12, 'metal', PALETTE.bronzeDark);
    fillBox(g, 12, 3, 71, 75, 3, 71, 'metal', PALETTE.bronzeDark);
    fillBox(g, 12, 3, 12, 12, 3, 71, 'metal', PALETTE.bronzeDark);
    fillBox(g, 75, 3, 12, 75, 3, 71, 'metal', PALETTE.bronzeDark);
    fillBox(g, 14, 6, 14, 73, 6, 14, 'metal', PALETTE.brassMid);
    fillBox(g, 14, 6, 69, 73, 6, 69, 'metal', PALETTE.brassMid);

    // Central Monument Pedestal Core (x = 22..65, z = 20..61, y = 7..30)
    fillBox(g, 22, 7, 20, 65, 30, 61, 'ashlar', PALETTE.obsidianMid);
    // Subtle obsidian vein accents
    for (let y = 9; y <= 28; y += 5) {
        fillBox(g, 23, y, 20, 64, y, 20, 'ashlar', PALETTE.obsidianVein);
        fillBox(g, 23, y, 61, 64, y, 61, 'ashlar', PALETTE.obsidianVein);
    }

    // Fluted Brass Corner Pilasters on all 4 vertical edges of pedestal (y = 7..31)
    for (const [px, pz] of [[22, 20], [63, 20], [22, 59], [63, 59]]) {
        fillBox(g, px, 7, pz, px + 2, 31, pz + 2, 'metal', PALETTE.bronzeDark);
        fillBox(g, px + 1, 9, pz + 1, px + 1, 29, pz + 1, 'metal', PALETTE.brassGold);
    }

    // 360-Degree Bronze Bas-Relief Trophy Panels on Front, Rear, Left & Right Faces (y = 11..27)
    // Rear (-Z) & Front (+Z) bas-relief bronze panels
    for (const zFace of [20, 61]) {
        fillBox(g, 28, 11, zFace, 59, 27, zFace, 'metal', PALETTE.brassMid);
        fillBox(g, 30, 13, zFace, 57, 25, zFace, 'metal', PALETTE.copperRelief);
        // Sculpted crossed-spear & shield bronze relief motif on rear face
        if (zFace === 20) {
            for (let k = -5; k <= 5; k++) {
                setCell(g, Math.round(CX + k), 19 + k, zFace, 'metal', PALETTE.brassGold);
                setCell(g, Math.round(CX + k), 19 - k, zFace, 'metal', PALETTE.brassGold);
            }
            fillBox(g, 41, 17, zFace, 46, 21, zFace, 'metal', PALETTE.brassGold);
        }
    }
    // Left (-X) & Right (+X) bas-relief bronze panels
    for (const xFace of [22, 65]) {
        fillBox(g, xFace, 11, 26, xFace, 27, 55, 'metal', PALETTE.brassMid);
        fillBox(g, xFace, 13, 28, xFace, 25, 53, 'metal', PALETTE.copperRelief);
        fillBox(g, xFace, 18, 37, xFace, 20, 45, 'metal', PALETTE.brassGold);
        fillBox(g, xFace, 15, 40, xFace, 23, 42, 'metal', PALETTE.brassGold);
    }

    // Molded Obsidian & Gold Pedestal Cornice Crown (x = 19..68, z = 17..64, y = 31..34)
    fillBox(g, 20, 31, 18, 67, 32, 63, 'ashlar', PALETTE.obsidianDeep);
    fillBox(g, 19, 33, 17, 68, 34, 64, 'ashlar', PALETTE.obsidianMid);
    fillBox(g, 19, 33, 17, 68, 33, 17, 'metal', PALETTE.brassGold);
    fillBox(g, 19, 33, 64, 68, 33, 64, 'metal', PALETTE.brassGold);
    fillBox(g, 19, 33, 17, 19, 33, 64, 'metal', PALETTE.brassGold);
    fillBox(g, 68, 33, 17, 68, 33, 64, 'metal', PALETTE.brassGold);

    // Tufted Crimson Velvet Exhibition Pad on Top of Pedestal (y = 35, surrounding turntable bearing)
    fillBox(g, 22, 35, 20, 65, 35, 61, 'silk', PALETTE.velvetCrimson);
    fillBox(g, 23, 35, 21, 64, 35, 21, 'metal', PALETTE.brassMid);
    fillBox(g, 23, 35, 60, 64, 35, 60, 'metal', PALETTE.brassMid);
    fillCylinderY(g, CX, 35, 35, CZ, 16.0, 'metal', PALETTE.bronzeDark);

    // -------------------------------------------------------------------------
    // 2. FRONT SLANTED ENGRAVED BRASS TRIUMPH PLAQUE LECTERN (x = 30..57, z = 62..72, y = 7..25)
    // -------------------------------------------------------------------------
    // Obsidian & brass angled bracket projecting from front pedestal face
    fillBox(g, 35, 7, 62, 52, 16, 68, 'ashlar', PALETTE.obsidianDeep);
    fillBox(g, 33, 16, 62, 54, 18, 70, 'metal', PALETTE.bronzeDark);
    // Slanted wide brass inscription plaque (5 stepped rows rising from z = 71 back to z = 66)
    for (let s = 0; s < 6; s++) {
        const py = 18 + s;
        const pz = 71 - s;
        fillBox(g, 31, py, pz - 1, 56, py, pz, 'metal', PALETTE.brassGold);
        if (s >= 1 && s <= 4) {
            fillBox(g, 33, py, pz, 54, py, pz, 'metal', PALETTE.bronzeDark);
            // Engraved ivory-gold inscription text lines
            if (s === 2 || s === 4) {
                fillBox(g, 35, py, pz, 52, py, pz, 'plaster', PALETTE.boneIvory);
            }
        }
    }
    // Miniature golden skull-and-spear emblem topping the brass plaque
    fillBox(g, 42, 24, 65, 45, 26, 66, 'metal', PALETTE.brassGold);

    // -------------------------------------------------------------------------
    // 3. FOUR CORNER BRASS STANCHION BOLLARDS & CRIMSON VELVET BARRIER ROPES (HITTING ENV_X0=6..ENV_X1=81, ENV_Z0=6..ENV_Z1=77!)
    // -------------------------------------------------------------------------
    const stanchions = [
        [8, 8],   // Rear-Left
        [79, 8],  // Rear-Right
        [8, 75],  // Front-Left
        [79, 75], // Front-Right
    ];
    for (const [sx, sz] of stanchions) {
        // Weighted circular obsidian & brass stanchion base (r = 2.6, reaching ENV boundaries!)
        fillCylinderY(g, sx, 0, 2, sz, 2.6, 'ashlar', PALETTE.obsidianDeep);
        fillCylinderY(g, sx, 3, 4, sz, 2.0, 'metal', PALETTE.bronzeDark);
        // Turned brass stanchion column (y = 5..27)
        fillBox(g, sx, 5, sz, sx, 27, sz, 'metal', PALETTE.brassMid);
        // Brass rope-ring collar & spherical finial (y = 26..30)
        fillBox(g, sx - 1, 25, sz - 1, sx + 1, 26, sz + 1, 'metal', PALETTE.brassGold);
        fillBox(g, sx - 1, 28, sz - 1, sx + 1, 30, sz + 1, 'metal', PALETTE.brassGold);
    }
    // Draped crimson velvet barrier ropes spanning all 4 sides of the museum exhibit
    sculptVelvetRopeSpan(g, 9, 8, 78, 8, 25);   // Rear span
    sculptVelvetRopeSpan(g, 8, 9, 8, 74, 25);   // Left span
    sculptVelvetRopeSpan(g, 79, 9, 79, 74, 25); // Right span
    // Front span dips cleanly below the brass plaque so visitors can read the inscription unobstructed
    sculptVelvetRopeSpan(g, 9, 75, 78, 75, 23);

    // -------------------------------------------------------------------------
    // 4. FOUR-CORNER MUSEUM WARM UPLIGHTS (360° DRAMATIC NIGHT ILLUMINATION!)
    // -------------------------------------------------------------------------
    const uplights = [
        [18, 16], // Rear-Left
        [69, 16], // Rear-Right
        [18, 65], // Front-Left
        [69, 65], // Front-Right
    ];
    for (const [ux, uz] of uplights) {
        sculptMuseumUplight(g, ux, 7, uz);
    }

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const skullGrid = buildBehemothSkullGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(skullGrid, SKULL_NODE);

    // 4 warm museum uplight glass lens panes seated atop the 4 corner fixtures
    const uplightCoords = [
        [18, 16],
        [69, 16],
        [18, 65],
        [69, 65],
    ];
    const lensSize = Number((3.4 * VS).toFixed(4));
    const glassPanes = uplightCoords.map(([ux, uz]) => ({
        position: [wx(ux), wy(11.5), wz(uz)],
        size: [lensSize, lensSize],
        rotation: [-Math.PI * 0.5, 0, 0],
        tint: 0xffe6a0,
        opacity: 0.36,
    }));

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.58,
        metalness: 0.32,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Rotating bronze cradle & colossal horned behemoth skull centered at (43.5, 35, 41.5)
    attachRotatingSkullChild(handle, SKULL_NODE, skullGrid, [wx(43.5), wy(35), wz(41.5)], 27.5, 21.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
