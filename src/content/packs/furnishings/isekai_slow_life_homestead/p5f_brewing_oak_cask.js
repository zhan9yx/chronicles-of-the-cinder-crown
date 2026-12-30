/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_brewing_oak_cask.js
 * Phase 5 (Wave P5B14) Furnishing Upgrade:
 * `c6_home_brewing_oak_cask` (酿酒橡木桶 / Toasted-Oak Cellar Brewing Cask).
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

export const entryId = 'c6_home_brewing_oak_cask';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '酿酒橡木桶',
    nameEn: 'Toasted-Oak Cellar Brewing Cask',
    lore: '老青石酒窖地坪与斜撑硬木双座摇篮稳托横卧烤焦橡木大果酒陈酿桶，桶身束四道铆钉黑铁箍，顶置木塞压石，前端装可旋转黄铜放酒龙头，旁设盛满紫红苹果浆果的藤编果篮、陶酒壶、木杯与铁艺暖光酒窖灯柱。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    tags: Object.freeze(['homestead', 'furnishing', 'brewing', 'oak_cask', 'cellar', 'phase5']),
});

const VS = 0.016; // 16mm fine micro-voxel
const GRID_W = 104; // 1.664m
const GRID_H = 104; // 1.664m
const GRID_D = 78;  // 1.248m

const ENV_X0 = 8;
const ENV_X1 = 95;
const ENV_Z0 = 6;
const ENV_Z1 = 71;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 39.0

const CASK_CX = 44;
const CASK_CY = 46;
const CASK_Z0 = 10;
const CASK_Z1 = 58;
const CASK_ZMID = 34;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SPIGOT_NODE = 'brass_spigot_valve';

const PAL = Object.freeze({
    stoneDeep: 0x3a414a,
    stoneDark: 0x515966,
    stoneMid: 0x6b7482,
    stoneLight: 0x8992a0,
    stoneMoss: 0x4b6144,
    oakCharred: 0x2c1b10,
    oakDeep: 0x452b19,
    oakMid: 0x664126,
    oakWarm: 0x875936,
    cedarRack: 0x54341e,
    corkTan: 0xb89462,
    wickerDark: 0x7d5c32,
    wickerLight: 0xb58d53,
    ironDeep: 0x191d24,
    ironMid: 0x313845,
    brassDark: 0x997024,
    brassBright: 0xdca944,
    goldLeaf: 0xf4cc5b,
    appleRed: 0xb8252a,
    appleWarm: 0xd94b36,
    berryPurple: 0x541d5c,
    berryRuby: 0x7d1a38,
    wineRuby: 0x6e1426,
    clayDeep: 0x7d3a22,
    clayMid: 0xa85232,
    clayWarm: 0xc96e47,
    lampAmber: 0xffc65c,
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
    shortName: 'brewing_oak_cask',
    packId: 'pack_c6_isekai_slow_life_homestead',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.54,
    purchaseCostGp: 88,
    requiresFrontAccessClearance: true,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'storage_chest',
    storageProfile: Object.freeze({
        kind: 'aging_wine_cask',
        slots: 8,
    }),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_cask_tap_front',
            '酒桶前端放酒与接酒位',
            [wx(CASK_CX), 0, 0.96],
            [wx(CASK_CX), wy(32), wz(65)],
            [wx(CASK_CX), 0, 1.08],
        ),
        makeSocket(
            'sock_cask_tasting_bench',
            '东侧果篮与酒壶品鉴位',
            [0.64, 0, 0.88],
            [wx(82), wy(28), wz(46)],
            [0.74, 0, 1.0],
        ),
        makeSocket(
            'sock_cask_spigot_valve',
            '黄铜放酒龙头阀柄旋转位',
            [wx(CASK_CX), 0, 0.92],
            [wx(CASK_CX), wy(35), wz(63)],
            [wx(CASK_CX), 0, 1.04],
            SPIGOT_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SPIGOT_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 1.57,
        speed: 2.6,
        pivot: Object.freeze([wx(CASK_CX), wy(35), wz(63)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'storage_brewing_cask',
            kind: 'storage',
            socket: 'sock_cask_tap_front',
            slots: 8,
            accepts: Object.freeze(['fruit', 'berry', 'wine', 'cider', 'yeast']),
            at: Object.freeze([wx(CASK_CX), wy(46), wz(CASK_ZMID)]),
        }),
        Object.freeze({
            id: 'brewing_cask_station',
            kind: 'station',
            domain: 'fermentation_brewing',
            socket: 'sock_cask_tap_front',
            at: Object.freeze([wx(CASK_CX), wy(34), wz(62)]),
        }),
        Object.freeze({
            id: 'cask_tasting_bench_surface',
            kind: 'surface',
            socket: 'sock_cask_tasting_bench',
            at: Object.freeze([wx(82), wy(24), wz(44)]),
            clearanceM: Object.freeze([0.36, 0.32, 0.5]),
            accepts: Object.freeze(['mug', 'jug', 'basket']),
        }),
        Object.freeze({
            id: 'control_brass_spigot_valve',
            kind: 'control',
            socket: 'sock_cask_spigot_valve',
            node: SPIGOT_NODE,
            at: Object.freeze([wx(CASK_CX), wy(35), wz(63)]),
        }),
        Object.freeze({
            id: 'light_cellar_lantern_post',
            kind: 'light',
            socket: 'sock_cask_tasting_bench',
            at: Object.freeze([wx(76), wy(77), wz(16)]),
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

function attachCenteredKineticChild(parentHandle, nodeName, childGrid, worldPos, worldPivot, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.76,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    let minY = Infinity;
    let maxY = -Infinity;
    for (const b of rawBufs) {
        const pos = b?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
            if (pos[i] < minY) minY = pos[i];
            if (pos[i] > maxY) maxY = pos[i];
        }
    }
    const shiftY = (Number.isFinite(minY) && Number.isFinite(maxY)) ? -(minY + maxY) * 0.5 : 0;

    const buffers = rawBufs.map((b) => {
        const oldPos = b.positions;
        const shiftedPos = new Float32Array(oldPos.length);
        for (let i = 0; i < oldPos.length; i += 3) {
            shiftedPos[i] = oldPos[i];
            shiftedPos[i + 1] = oldPos[i + 1] + shiftY;
            shiftedPos[i + 2] = oldPos[i + 2];
        }
        return {
            ...b,
            positions: shiftedPos,
            name: b.materialKey || b.name || 'metal',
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
// KINETIC CHILD: ARTICULATED BRASS SPIGOT T-VALVE HANDLE
// =============================================================================

function buildSpigotValveHandleGrid() {
    const cw = 9;
    const ch = 7;
    const cd = 3;
    const g = new VoxelCraftGrid(cw, ch, cd, { voxelSizeMeters: VS });

    // Vertical valve stem collar at center (x = 3..5, y = 0..4, z = 0..2)
    paintBox(g, 3, 0, 0, 5, 4, 2, 'metal', PAL.brassDark, 'metal');
    // Ornate winged T-bar handle crosspiece (x = 0..8, y = 4..6, z = 0..2)
    paintBox(g, 0, 4, 0, 8, 5, 2, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 0, 5, 0, 1, 6, 2, 'metal', PAL.goldLeaf, 'metal');
    paintBox(g, 7, 5, 0, 8, 6, 2, 'metal', PAL.goldLeaf, 'metal');
    setVox(g, 4, 6, 1, 'metal', PAL.goldLeaf, 'metal');

    return g;
}

// =============================================================================
// ROOT STATIC CASK ASSEMBLY: BLUESTONE APRON, CRADLE, OAK BARREL, PROPS & LAMP
// =============================================================================

function buildBaseCaskGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const caskRadiusAtZ = (z) => {
        const dz = (z - CASK_ZMID) / 24;
        return 25.0 - 4.0 * dz * dz;
    };

    // 1. Weathered Bluestone Cellar Paving Slab (Y = 0..4, X = 8..95, Z = 6..71)
    paintBox(g, 8, 0, 6, 95, 4, 71, 'ashlar', (x, y, z) => {
        if (y === 0) return PAL.stoneDeep;
        const seamX = (x - 8) % 12 === 0;
        const seamZ = (z - 6) % 11 === 0;
        if (seamX || seamZ) return PAL.stoneDeep;
        if (y === 4 && ((x + z) % 19 === 0) && (x < 16 || x > 86 || z < 14)) return PAL.stoneMoss;
        return ((x * 7 + z * 13) & 15) < 5 ? PAL.stoneDark : PAL.stoneMid;
    }, 'stone');

    // Front Dry-Carved Stone Drip Basin & Small Iron-Banded Wooden Drip Tub under Spigot
    clearBox(g, 35, 3, 60, 53, 4, 69);
    paintBox(g, 35, 2, 60, 53, 2, 69, 'ashlar', PAL.stoneDeep, 'stone');
    // Small oak catch tub (centered at x = 44, z = 64, radius 5.5, Y = 3..10)
    for (let y = 3; y <= 10; y++) {
        for (let z = 59; z <= 69; z++) {
            for (let x = 38; x <= 50; x++) {
                const r = Math.hypot(x - CASK_CX, z - 64);
                if (r <= 5.6) {
                    if (y <= 4) {
                        setVox(g, x, y, z, 'timber', PAL.oakDeep, 'wood');
                    } else if (r >= 4.2) {
                        const isHoop = y === 5 || y === 9;
                        setVox(g, x, y, z, isHoop ? 'metal' : 'timber', isHoop ? PAL.ironDeep : PAL.oakMid, isHoop ? 'metal' : 'wood');
                    } else if (y <= 8) {
                        // Solid ruby cider surface inside drip tub (pure hard-voxel)
                        setVox(g, x, y, z, 'glaze', PAL.wineRuby, 'stone');
                    }
                }
            }
        }
    }

    // 2. Braced Hardwood Twin Saddle-Cradle Rack (X = 18..70, Z = 14..54, Y = 5..36)
    // Two heavy mortised oak saddle piers at Z = 16..22 and Z = 46..52
    for (const [sz0, sz1] of [[16, 22], [46, 52]]) {
        const rHere = caskRadiusAtZ((sz0 + sz1) * 0.5);
        for (let y = 5; y <= 36; y++) {
            for (let x = 18; x <= 70; x++) {
                const dist = Math.hypot(x - CASK_CX, y - CASK_CY);
                // Carve concave saddle cradle hugging barrel lower arc cleanly
                if (dist >= rHere - 0.8 && (y <= 25 || Math.abs(x - CASK_CX) >= 16)) {
                    for (let z = sz0; z <= sz1; z++) {
                        const isEdge = x <= 19 || x >= 69 || y === 5;
                        setVox(g, x, y, z, 'timber', isEdge ? PAL.oakCharred : PAL.cedarRack, 'wood');
                    }
                }
            }
        }
        // Forged iron reinforcing corner straps & brass bolts on saddle piers
        paintBox(g, 18, 5, sz0, 21, 13, sz1, 'metal', PAL.ironDeep, 'metal');
        paintBox(g, 67, 5, sz0, 70, 13, sz1, 'metal', PAL.ironDeep, 'metal');
        setVox(g, 19, 9, sz1 + 1, 'metal', PAL.brassBright, 'metal');
        setVox(g, 69, 9, sz1 + 1, 'metal', PAL.brassBright, 'metal');
        setVox(g, 19, 9, sz0 - 1, 'metal', PAL.brassBright, 'metal');
        setVox(g, 69, 9, sz0 - 1, 'metal', PAL.brassBright, 'metal');
    }

    // Longitudinal tie-beams & diagonal knee braces linking the twin saddle piers
    paintBox(g, 21, 7, 22, 26, 13, 46, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 62, 7, 22, 67, 13, 46, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 26, 8, 32, 62, 12, 36, 'timber', PAL.oakMid, 'wood');
    for (let step = 0; step < 8; step++) {
        paintBox(g, 22, 14 + step, 22 + step, 25, 15 + step, 24 + step, 'timber', PAL.cedarRack, 'wood');
        paintBox(g, 63, 14 + step, 22 + step, 66, 15 + step, 24 + step, 'timber', PAL.cedarRack, 'wood');
        paintBox(g, 22, 14 + step, 44 - step, 25, 15 + step, 46 - step, 'timber', PAL.cedarRack, 'wood');
        paintBox(g, 63, 14 + step, 44 - step, 66, 15 + step, 46 - step, 'timber', PAL.cedarRack, 'wood');
    }

    // 3. Horizontal Toasted-Oak Aging Cask (CASK_CX = 44, CASK_CY = 46, Z = 10..58)
    const hoopZs = new Set([12, 13, 14, 23, 24, 25, 43, 44, 45, 54, 55, 56]);
    for (let z = CASK_Z0; z <= CASK_Z1; z++) {
        const outerR = caskRadiusAtZ(z);
        const innerR = outerR - 3.2;
        const isChime = z === CASK_Z0 || z === CASK_Z1;
        const isHead = z === CASK_Z0 + 1 || z === CASK_Z0 + 2 || z === CASK_Z1 - 2 || z === CASK_Z1 - 1;
        const isHoop = hoopZs.has(z);

        for (let y = CASK_CY - 27; y <= CASK_CY + 27; y++) {
            for (let x = CASK_CX - 27; x <= CASK_CX + 27; x++) {
                const dx = x - CASK_CX;
                const dy = y - CASK_CY;
                const r = Math.hypot(dx, dy);

                if (isHoop && r >= outerR - 0.85 && r <= outerR + 0.55) {
                    const ang = Math.atan2(dy, dx);
                    const rivet = (z === 13 || z === 24 || z === 44 || z === 55) && Math.abs(Math.sin(ang * 8)) < 0.08;
                    setVox(g, x, y, z, 'metal', rivet ? PAL.brassBright : PAL.ironDeep, 'metal');
                    continue;
                }

                if (isHead && r <= outerR - 0.6) {
                    // Front & rear recessed barrel heads with vertical plank seams
                    const isPlankSeam = (x - CASK_CX) % 6 === 0;
                    const col = isPlankSeam ? PAL.oakCharred : PAL.oakWarm;
                    setVox(g, x, y, z, 'timber', col, 'wood');
                    continue;
                }

                if (r <= outerR && (r >= innerR || !isChime)) {
                    if (r >= innerR) {
                        // Barrel stave shell with charred longitudinal stave grooves
                        const ang = Math.atan2(dy, dx);
                        const staveIndex = Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 24);
                        const isSeam = Math.abs((((ang + Math.PI) / (2 * Math.PI)) * 24) - staveIndex - 0.5) > 0.43;
                        const col = isSeam
                            ? PAL.oakCharred
                            : (staveIndex % 3 === 0 ? PAL.oakDeep : (staveIndex % 2 === 0 ? PAL.oakMid : PAL.oakWarm));
                        setVox(g, x, y, z, 'timber', col, 'wood');
                    }
                }
            }
        }
    }

    // Vintage Gilded Brass Crest Plaque on Front Barrel Head (X = 39..49, Y = 46..54, Z = 58)
    paintBox(g, 39, 46, 58, 49, 54, 58, 'metal', (x, y) =>
        (x === 39 || x === 49 || y === 46 || y === 54 ? PAL.brassDark : PAL.brassBright), 'metal');
    paintBox(g, 42, 48, 58, 46, 52, 58, 'metal', PAL.goldLeaf, 'metal');

    // Top Oak Bung Stopper & Weighted Bluestone Pressing Stone (X = 39..49, Z = 29..39, Y = 70..78)
    paintBox(g, 41, 70, 31, 47, 71, 37, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 42, 71, 32, 46, 74, 36, 'timber', PAL.corkTan, 'wood');
    for (let y = 74; y <= 78; y++) {
        const rr = y === 78 ? 3.2 : 4.5;
        for (let z = 29; z <= 39; z++) {
            for (let x = 39; x <= 49; x++) {
                if (Math.hypot(x - CASK_CX, z - CASK_ZMID) <= rr) {
                    setVox(g, x, y, z, 'ashlar', y === 78 ? PAL.stoneLight : PAL.stoneMid, 'stone');
                }
            }
        }
    }
    paintBox(g, 43, 79, 33, 45, 79, 35, 'metal', PAL.ironMid, 'metal');

    // Front Brass Spigot Escutcheon, Horizontal Barrel & Pouring Nozzle (Z = 58..65, Y = 28..35)
    paintBox(g, 41, 30, 58, 47, 36, 58, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 43, 32, 59, 45, 34, 65, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 43, 28, 64, 45, 31, 65, 'metal', PAL.brassDark, 'metal');
    // Vertical brass stem rising into articulated valve handle at (44, 35, 63)
    paintBox(g, 43, 34, 62, 45, 35, 64, 'metal', PAL.brassBright, 'metal');

    // 4. East Oak Tasting Bench with Fruit Basket, Terracotta Wine Jug & Oak Mug (X = 72..93, Z = 32..65, Y = 5..38)
    // Bench four legs & plank tabletop (Y = 5..22)
    for (const lx of [73, 90]) {
        for (const lz of [34, 61]) {
            paintBox(g, lx, 5, lz, lx + 2, 19, lz + 2, 'timber', PAL.oakDeep, 'wood');
        }
    }
    paintBox(g, 73, 12, 35, 92, 14, 36, 'timber', PAL.cedarRack, 'wood');
    paintBox(g, 73, 12, 61, 92, 14, 62, 'timber', PAL.cedarRack, 'wood');
    paintBox(g, 72, 20, 32, 93, 22, 65, 'timber', (x, y) =>
        (x % 5 === 0 ? PAL.oakDeep : (y === 22 ? PAL.oakWarm : PAL.oakMid)), 'wood');

    // 4a. Wicker Fruit Basket overflowing with Crimson Apples & Purple-Red Berries (X = 74..91, Z = 46..63, Y = 23..35)
    for (let y = 23; y <= 31; y++) {
        const rad = 6.2 + (y - 23) * 0.22;
        for (let z = 46; z <= 63; z++) {
            for (let x = 74; x <= 91; x++) {
                const r = Math.hypot(x - 82.5, z - 54.5);
                if (r <= rad && (y === 23 || r >= rad - 1.5)) {
                    const weave = (x + y + z) % 2 === 0;
                    setVox(g, x, y, z, 'timber', weave ? PAL.wickerLight : PAL.wickerDark, 'wood');
                } else if (r < rad - 1.5 && y >= 24 && y <= 31) {
                    setVox(g, x, y, z, 'timber', PAL.oakDeep, 'wood');
                }
            }
        }
    }
    // Pure hard-voxel crimson apples & dark-purple/ruby berry clusters heaped in basket (Y = 29..36)
    const apples = [
        [79, 32, 52, PAL.appleRed],
        [85, 32, 51, PAL.appleWarm],
        [82, 32, 55, PAL.appleRed],
        [78, 31, 57, PAL.appleWarm],
        [86, 31, 57, PAL.appleRed],
    ];
    for (const [ax, ay, az, col] of apples) {
        paintBox(g, ax - 1, ay - 1, az - 1, ax + 1, ay + 1, az + 1, 'glaze', col, 'foliage');
        setVox(g, ax, ay + 2, az, 'timber', PAL.oakCharred, 'wood');
    }
    // Purple & ruby berry clusters tucked between apples
    const berries = [
        [82, 31, 50, PAL.berryPurple],
        [83, 32, 51, PAL.berryRuby],
        [77, 32, 54, PAL.berryPurple],
        [87, 32, 54, PAL.berryPurple],
        [82, 32, 59, PAL.berryRuby],
        [84, 33, 58, PAL.berryPurple],
    ];
    for (const [bx, by, bz, col] of berries) {
        paintBox(g, bx, by, bz, bx + 1, by + 1, bz + 1, 'glaze', col, 'foliage');
    }

    // 4b. Glazed Terracotta Wine Pitcher (centered at X = 78, Z = 38, Y = 23..38)
    for (let y = 23; y <= 37; y++) {
        const t = (y - 23) / 14;
        const rad = y < 32 ? (3.0 + Math.sin(t * Math.PI) * 1.4) : (y < 35 ? 1.8 : 2.3);
        for (let z = 33; z <= 43; z++) {
            for (let x = 73; x <= 83; x++) {
                if (Math.hypot(x - 78, z - 38) <= rad) {
                    const col = y % 4 === 0 ? PAL.clayDeep : (y > 31 ? PAL.clayWarm : PAL.clayMid);
                    setVox(g, x, y, z, 'glaze', col, 'stone');
                }
            }
        }
    }
    // Pitcher handle & cork stopper
    paintBox(g, 73, 28, 38, 74, 35, 38, 'glaze', PAL.clayDeep, 'stone');
    paintBox(g, 77, 38, 37, 79, 39, 39, 'timber', PAL.corkTan, 'wood');

    // 4c. Iron-Banded Oak Drinking Mug with Solid Ruby Wine Fill (X = 85..91, Z = 35..41, Y = 23..31)
    for (let y = 23; y <= 31; y++) {
        for (let z = 35; z <= 41; z++) {
            for (let x = 85; x <= 91; x++) {
                const r = Math.hypot(x - 88, z - 38);
                if (r <= 3.1) {
                    if (y === 23 || r >= 2.0) {
                        const isBand = y === 25 || y === 30;
                        setVox(g, x, y, z, isBand ? 'metal' : 'timber', isBand ? PAL.ironDeep : PAL.oakWarm, isBand ? 'metal' : 'wood');
                    } else if (y <= 29) {
                        setVox(g, x, y, z, 'glaze', PAL.wineRuby, 'stone');
                    }
                }
            }
        }
    }
    paintBox(g, 91, 25, 38, 92, 29, 38, 'timber', PAL.oakDeep, 'wood');

    // 5. Tall Wrought-Iron Cellar Warm Lantern Post on NE Corner (X = 73..88, Z = 10..22, Y = 5..95)
    paintBox(g, 78, 5, 11, 88, 10, 21, 'ashlar', PAL.stoneDark, 'stone');
    paintBox(g, 80, 11, 13, 86, 13, 19, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 82, 14, 15, 84, 91, 17, 'metal', (x, y) =>
        (y % 14 === 0 ? PAL.brassBright : PAL.ironMid), 'metal');
    // Overhanging iron lantern arm & scroll brace reaching west toward cask (X = 75..84, Y = 87..91)
    paintBox(g, 75, 88, 15, 84, 90, 17, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 79, 85, 16, 81, 87, 16, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 82, 92, 15, 84, 95, 17, 'metal', PAL.brassBright, 'metal');
    // Suspended cellar lantern hood, 5x7x5 glowing amber core & iron corner muntins (Y = 72..87)
    paintBox(g, 76, 85, 16, 76, 87, 16, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 74, 82, 14, 78, 84, 18, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 74, 75, 14, 78, 81, 18, 'tile', PAL.lampAmber, 'emissive_glow');
    for (const ox of [74, 78]) {
        for (const oz of [14, 18]) {
            paintBox(g, ox, 75, oz, ox, 81, oz, 'metal', PAL.ironDeep, 'metal');
        }
    }
    paintBox(g, 74, 73, 14, 78, 74, 18, 'metal', PAL.ironDeep, 'metal');
    setVox(g, 76, 72, 16, 'metal', PAL.brassBright, 'metal');

    // 5b. Secondary West-Flank Bluestone Cellar Oil Lamp Pier (X = 9..15, Z = 31..37, Y = 5..34)
    paintBox(g, 9, 5, 31, 15, 22, 37, 'ashlar', PAL.stoneDark, 'stone');
    paintBox(g, 10, 23, 32, 14, 24, 36, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 11, 25, 33, 13, 30, 35, 'tile', PAL.lampAmber, 'emissive_glow');
    paintBox(g, 10, 31, 32, 14, 32, 36, 'metal', PAL.ironDeep, 'metal');
    setVox(g, 12, 33, 34, 'metal', PAL.brassBright, 'metal');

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

    const g = buildBaseCaskGrid();
    const spigotGrid = buildSpigotValveHandleGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(spigotGrid, SPIGOT_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.28,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachCenteredKineticChild(
        handle,
        SPIGOT_NODE,
        spigotGrid,
        [wx(CASK_CX), wy(35), wz(63)],
        [wx(CASK_CX), wy(35), wz(63)],
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
