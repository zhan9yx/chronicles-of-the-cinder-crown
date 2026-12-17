/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_claypot_geranium_box.js
 * Phase 5 (Wave P5B03) Furnishing Upgrade:
 * `c10_urb_claypot_geranium_box` (陶盆天竺葵花箱 / Terracotta Window Geranium Trough).
 * Pack: `pack_c10_urban_streets_lanterns_and_clutter`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_claypot_geranium_box';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '陶盆天竺葵花箱',
    nameEn: 'Terracotta Window Geranium Trough',
    lore: '红褐粗陶长花槽架在雕纹青石矮托脚上，腰身箍以锻铁铜铆护带，湿润黑土中簇拥着绯红与粉白双色天竺葵花球、锯齿绿叶与一盏暖黄黄铜园艺插灯。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    defaultPolityId: 'kingdom_morningstar',
    tags: Object.freeze(['furnishing', 'urban_clutter', 'planter', 'geranium', 'terracotta', 'phase5']),
});

const VS = 0.012; // 12mm micro-voxel
const GRID_W = 84; // 1.008m
const GRID_H = 66; // 0.792m
const GRID_D = 46; // 0.552m

const ENV_X0 = 4;
const ENV_X1 = 79;
const ENV_Z0 = 7;
const ENV_Z1 = 38;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 42.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 23.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PAL = Object.freeze({
    stoneDeep: 0x3b444f,
    stoneMid: 0x525d6b,
    stoneLight: 0x6f7c8c,
    mossDamp: 0x3f6143,
    clayDeep: 0x8a3a22,
    clayMid: 0xb55432,
    clayWarm: 0xcf6b43,
    clayRim: 0xde8257,
    limeStreak: 0xc7b69d,
    ironDark: 0x20242c,
    ironMid: 0x3b424f,
    brassGold: 0xd6a749,
    soilDeep: 0x2b2019,
    soilMid: 0x3d2d22,
    soilWarm: 0x4f3b2d,
    pebblePale: 0x8f887d,
    stemDark: 0x2a5228,
    stemMid: 0x3c6e35,
    leafDeep: 0x1f4a24,
    leafMid: 0x2f6932,
    leafBright: 0x478a43,
    leafTip: 0x62a854,
    scarletDeep: 0xa61c2a,
    scarletMid: 0xd92b3c,
    scarletBright: 0xf54e5d,
    pinkMid: 0xf285ad,
    pinkLight: 0xffbfd5,
    creamWhite: 0xfff0f4,
    stamenGold: 0xffcf66,
    lampAmber: 0xffc454,
});

function makeSocket(id, label, approach, contact, exit) {
    return Object.freeze({
        id,
        label,
        approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
    });
}

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
    id: entryId,
    shortName: 'claypot_geranium_box',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    category: 'furnishing',
    functionalSlotType: 'decor',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    footprintW: 2,
    footprintD: 1,
    purchaseCostGp: 14,
    minY: 0,
});

export const furnishingMeta = Object.freeze({
    category: 'urban_decor_planter',
    interactionSockets: Object.freeze([
        makeSocket('sock_tend_geraniums', '照料与采摘天竺葵花球', [0, 0, 0.56], [0, 0.52, 0.22], [0, 0, 0.62]),
        makeSocket('sock_garden_lantern', '点亮或熄灭黄铜园艺插灯', [0.34, 0, -0.46], [wx(70.5), wy(46), wz(14.5)], [0.38, 0, -0.52]),
        makeSocket('sock_planter_plaque', '查看陶槽街景花名铜牌', [0, 0, 0.52], [0, wy(20), wz(37)], [0, 0, 0.58]),
    ]),
});

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'resource_geranium_blossoms',
            kind: 'resource',
            socket: 'sock_tend_geraniums',
            at: Object.freeze([0, wy(48), 0]),
        }),
        Object.freeze({
            id: 'light_garden_stake_lantern',
            kind: 'light',
            socket: 'sock_garden_lantern',
            at: Object.freeze([wx(70.5), wy(46), wz(14.5)]),
        }),
        Object.freeze({
            id: 'clue_botanical_plaque',
            kind: 'clue',
            socket: 'sock_planter_plaque',
            at: Object.freeze([0, wy(20), wz(37)]),
        }),
    ]),
});

const _PAINTER_CACHE = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _PAINTER_CACHE.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _PAINTER_CACHE.set(key, fn);
    }
    return fn(x, y, z);
}

function hash3(x, y, z) {
    let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) & 255;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) continue;
                const hex = fn ? fn(x, y, z) : colorOrFn;
                g.set(x, y, z, evalPaint(surface, hex, x, y, z), matKey);
            }
        }
    }
}

function paintEllipsoid(g, cx, cy, cz, rx, ry, rz, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(GRID_W - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(GRID_H - 1, Math.ceil(cy + ry));
    const z0 = Math.max(0, Math.floor(cz - rz));
    const z1 = Math.min(GRID_D - 1, Math.ceil(cz + rz));
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                const nx = (x - cx) / rx;
                const ny = (y - cy) / ry;
                const nz = (z - cz) / rz;
                if (nx * nx + ny * ny + nz * nz <= 1.0) {
                    const hex = fn ? fn(x, y, z) : colorOrFn;
                    g.set(x, y, z, evalPaint(surface, hex, x, y, z), matKey);
                }
            }
        }
    }
}

function paintStem(g, x0, y0, z0, x1, y1, z1, radius = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = Math.round(x0 + (x1 - x0) * t);
        const py = Math.round(y0 + (y1 - y0) * t);
        const pz = Math.round(z0 + (z1 - z0) * t);
        paintBox(
            g,
            px - radius, py - Math.min(1, radius), pz - radius,
            px + radius, py + Math.min(1, radius), pz + radius,
            'timber',
            (x, y, z) => ((y & 1) === 0 ? PAL.stemDark : PAL.stemMid),
            'timber',
        );
    }
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Two Carved Bluestone Low Plinth Feet (y = 0..7, left & right)
    for (const [fx0, fx1] of [[12, 24], [59, 71]]) {
        // Wide grounded base (y = 0..2)
        paintBox(g, fx0, 0, 11, fx1, 2, 34, 'ashlar', (x, y, z) => {
            const h = hash3(x, y, z);
            if (y <= 1 && h < 36) return PAL.mossDamp;
            return y === 0 ? PAL.stoneDeep : PAL.stoneMid;
        }, 'ashlar');
        // Tapered carved neck (y = 3..5)
        paintBox(g, fx0 + 1, 3, 12, fx1 - 1, 5, 33, 'ashlar', (x, y, z) =>
            (x === fx0 + 1 || x === fx1 - 1) ? PAL.stoneDeep : PAL.stoneMid,
            'ashlar',
        );
        // Upper saddle cap supporting trough (y = 6..7)
        paintBox(g, fx0, 6, 11, fx1, 7, 34, 'ashlar', PAL.stoneLight, 'ashlar');
    }

    // 2. Tapered Ribbed Terracotta Long Planter Trough (y = 8..31)
    for (let y = 8; y <= 31; y++) {
        let insetX = 0;
        let insetZ = 0;
        if (y <= 11) {
            insetX = 9;
            insetZ = 11;
        } else if (y <= 17) {
            insetX = 8;
            insetZ = 10;
        } else if (y <= 25) {
            insetX = 7;
            insetZ = 9;
        } else if (y <= 27) {
            insetX = 6;
            insetZ = 8;
        } else {
            // Rolled overhanging terracotta lip collar (y = 28..31)
            insetX = 5;
            insetZ = 7;
        }
        const x0 = insetX;
        const x1 = GRID_W - 1 - insetX;
        const z0 = insetZ;
        const z1 = GRID_D - 1 - insetZ;

        // Solid bottom floor (y = 8..11) and hollow wall shell (y = 12..31)
        for (let x = x0; x <= x1; x++) {
            for (let z = z0; z <= z1; z++) {
                const wallThick = y >= 28 ? 4 : 3;
                const isShell = y <= 11 || x < x0 + wallThick || x > x1 - wallThick || z < z0 + wallThick || z > z1 - wallThick;
                if (!isShell) continue;
                const h = hash3(Math.floor(x / 3), Math.floor(y / 2), Math.floor(z / 3));
                let tone = PAL.clayMid;
                if (y >= 29) tone = PAL.clayRim;
                else if (y === 27 || y === 12) tone = PAL.clayDeep;
                else if (y <= 11 && h < 34) tone = PAL.limeStreak;
                else if (h < 72) tone = PAL.clayDeep;
                else if (h > 196) tone = PAL.clayWarm;
                g.set(x, y, z, evalPaint('plaster', tone, x, y, z), 'plaster');
            }
        }
    }

    // Sculpted terracotta vertical pilasters & central brass botanical plaque on front/back faces
    for (const mx of [21, 41, 61]) {
        paintBox(g, mx, 13, 36, mx + 2, 26, 37, 'plaster', PAL.clayWarm, 'plaster');
        paintBox(g, mx, 13, 8, mx + 2, 26, 9, 'plaster', PAL.clayWarm, 'plaster');
    }
    // Front brass botanical name plaque (x = 36..47, y = 17..22, z = 36..37)
    paintBox(g, 36, 17, 36, 47, 22, 37, 'metal', (x, y, z) =>
        (x === 36 || x === 47 || y === 17 || y === 22) ? PAL.ironDark : PAL.brassGold,
        'metal',
    );

    // Wrought-iron reinforcement waist straps & forged side ring handles
    for (const sy of [14, 24]) {
        const sx0 = sy === 14 ? 7 : 6;
        const sx1 = GRID_W - 1 - sx0;
        const sz0 = sy === 14 ? 9 : 8;
        const sz1 = GRID_D - 1 - sz0;
        paintBox(g, sx0, sy, sz0, sx1, sy + 1, sz0, 'metal', PAL.ironDark, 'metal');
        paintBox(g, sx0, sy, sz1, sx1, sy + 1, sz1, 'metal', PAL.ironDark, 'metal');
        paintBox(g, sx0, sy, sz0, sx0, sy + 1, sz1, 'metal', PAL.ironDark, 'metal');
        paintBox(g, sx1, sy, sz0, sx1, sy + 1, sz1, 'metal', PAL.ironDark, 'metal');
        // Brass rivets at corners
        for (const [rx, rz] of [[sx0, sz0], [sx1, sz0], [sx0, sz1], [sx1, sz1]]) {
            g.set(rx, sy, rz, evalPaint('metal', PAL.brassGold, rx, sy, rz), 'metal');
        }
    }
    // Forged side carrying handles (left x = 4..6, right x = 77..79, y = 19..23, z = 19..26)
    for (const [hx0, hx1] of [[4, 6], [77, 79]]) {
        paintBox(g, hx0, 22, 19, hx1, 23, 26, 'metal', PAL.ironMid, 'metal');
        paintBox(g, hx0, 19, 19, hx0, 22, 20, 'metal', PAL.ironDark, 'metal');
        paintBox(g, hx0, 19, 25, hx0, 22, 26, 'metal', PAL.ironDark, 'metal');
        paintBox(g, hx0, 19, 19, hx0, 19, 26, 'metal', PAL.ironMid, 'metal');
    }

    // 3. Mounded Rich Humus Soil Bed inside Trough (y = 12..30)
    for (let x = 10; x <= 73; x++) {
        for (let z = 12; z <= 33; z++) {
            const dx = (x - 41.5) / 34;
            const dz = (z - 22.5) / 13;
            const crown = Math.round(2.6 * Math.max(0, 1 - 0.55 * (dx * dx + dz * dz)));
            const topY = 27 + crown;
            for (let y = 12; y <= topY; y++) {
                const h = hash3(x, y, z);
                let tone = PAL.soilMid;
                if (y === topY && h < 18) tone = PAL.pebblePale;
                else if (h < 95) tone = PAL.soilDeep;
                else if (h > 205) tone = PAL.soilWarm;
                g.set(x, y, z, evalPaint('plaster', tone, x, y, z), 'plaster');
            }
        }
    }

    // 4. Pure Hard-Voxel Sculpted Geranium Stems, Scalloped Foliage & 5 Umbel Flower Clusters
    // Lush layered foliage cushion mounds anchored solidly into soil bed (y = 28..44)
    const leafMounds = [
        [20, 35, 22, 10, 7, 10],
        [32, 36, 25, 11, 8, 10],
        [43, 37, 21, 12, 8, 11],
        [55, 36, 25, 11, 8, 10],
        [63, 34, 24, 9, 7, 9],
        // Cascading front/back rim foliage overhanging terracotta lip
        [24, 33, 34, 7, 5, 4],
        [42, 33, 35, 8, 5, 4],
        [58, 33, 34, 7, 5, 4],
        [34, 34, 11, 8, 5, 4],
        [52, 34, 11, 8, 5, 4],
    ];
    for (const [cx, cy, cz, rx, ry, rz] of leafMounds) {
        paintEllipsoid(g, cx, cy, cz, rx, ry, rz, 'timber', (x, y, z) => {
            const h = hash3(Math.floor(x / 2), y, Math.floor(z / 2));
            if (y <= 32 || h < 55) return PAL.leafDeep;
            if (h < 155) return PAL.leafMid;
            if (h < 225) return PAL.leafBright;
            return PAL.leafTip;
        }, 'timber');
    }

    // Five sculpted geranium flower umbels (3 scarlet-crimson, 2 blush-pink/cream) on solid branching stems
    const umbels = [
        { bx: 21, bz: 23, tx: 18, ty: 50, tz: 24, rx: 7, ry: 6, rz: 7, kind: 'scarlet' },
        { bx: 33, bz: 24, tx: 31, ty: 56, tz: 26, rx: 8, ry: 7, rz: 8, kind: 'pink' },
        { bx: 44, bz: 22, tx: 44, ty: 58, tz: 21, rx: 9, ry: 7, rz: 8, kind: 'scarlet' },
        { bx: 55, bz: 25, tx: 56, ty: 54, tz: 27, rx: 8, ry: 6, rz: 7, kind: 'pink' },
        { bx: 61, bz: 22, tx: 63, ty: 49, tz: 23, rx: 7, ry: 6, rz: 7, kind: 'scarlet' },
    ];
    for (const u of umbels) {
        // Thick 6-connected woody-green stem from soil up into blossom center
        paintStem(g, u.bx, 28, u.bz, u.tx, u.ty - 2, u.tz, 1);
        // Sculpted umbel flower dome with multi-petal color variation
        paintEllipsoid(g, u.tx, u.ty, u.tz, u.rx, u.ry, u.rz, 'silk', (x, y, z) => {
            const h = hash3(x, y, z);
            if (u.kind === 'scarlet') {
                if (y >= u.ty + 3 && h > 215) return PAL.stamenGold;
                if (h < 68) return PAL.scarletDeep;
                if (h < 185) return PAL.scarletMid;
                return PAL.scarletBright;
            }
            if (y >= u.ty + 3 && h > 210) return PAL.stamenGold;
            if (h < 85) return PAL.pinkMid;
            if (h < 190) return PAL.pinkLight;
            return PAL.creamWhite;
        }, 'silk');
    }

    // Two smaller rising scarlet blossom buds for organic silhouette asymmetry
    paintStem(g, 28, 30, 17, 26, 46, 15, 1);
    paintEllipsoid(g, 26, 48, 15, 4, 4, 4, 'silk', (x, y, z) =>
        (hash3(x, y, z) < 120 ? PAL.scarletDeep : PAL.scarletBright),
        'silk',
    );
    paintStem(g, 50, 30, 29, 50, 45, 32, 1);
    paintEllipsoid(g, 50, 47, 32, 4, 4, 4, 'silk', (x, y, z) =>
        (hash3(x, y, z) < 120 ? PAL.pinkMid : PAL.creamWhite),
        'silk',
    );

    // 5. Brass-Framed Garden Stake Lantern anchored in Right-Rear Soil Bed (emissive_glow 4x5x4)
    // Iron stake post grounded into trough soil & floor (x = 70..71, y = 12..42, z = 14..15)
    paintBox(g, 70, 12, 14, 71, 42, 15, 'metal', PAL.ironDark, 'metal');
    // Brass lantern base collar (x = 68..73, y = 42..43, z = 12..17)
    paintBox(g, 68, 42, 12, 73, 43, 17, 'metal', PAL.brassGold, 'metal');
    // Warm amber glowing lantern core (4x5x4, clearly visible from Front, Back, and Side/Night)
    paintBox(g, 69, 44, 13, 72, 48, 16, 'tile', PAL.lampAmber, 'emissive_glow');
    // Four slender iron corner cage ribs around lantern
    for (const [cx, cz] of [[68, 12], [73, 12], [68, 17], [73, 17]]) {
        paintBox(g, cx, 44, cz, cx, 48, cz, 'metal', PAL.ironDark, 'metal');
    }
    // Peaked brass lantern hood & finial (y = 49..53)
    paintBox(g, 68, 49, 12, 73, 50, 17, 'metal', PAL.brassGold, 'metal');
    paintBox(g, 69, 51, 13, 72, 51, 16, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 70, 52, 14, 71, 53, 15, 'metal', PAL.brassGold, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };

    const g = buildBaseGrid();
    effectiveCtx?.inspectGrid?.(g, 'root');

    return finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.18,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
    });
}

export const buildVisual = build;
export default build;
