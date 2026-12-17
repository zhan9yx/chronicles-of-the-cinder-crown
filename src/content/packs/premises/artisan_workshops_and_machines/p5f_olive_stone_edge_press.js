/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_olive_stone_edge_press.js
 * Phase 5 (Wave P5B06) Furnishing/Machine Upgrade:
 * `c11_mch_olive_stone_edge_press` (橄榄石碾油槽 / Twin Edge-Runner Stone Olive Oil Mill).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_olive_stone_edge_press';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '橄榄石碾油槽',
    nameEn: 'Twin Edge-Runner Stone Olive Oil Mill',
    lore: '厚重花岗岩圆形高边碾油大石槽与石砌排油嘴，槽内铺满青紫橄榄果泥，中央立式铁箍橡木主转轴带动双立式巨型花岗岩石碾轮与推杆公转碾压，槽旁设双耳粗陶油瓮、橄榄果筐与铁架暖光工坊灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    tags: Object.freeze(['premises', 'workshop', 'oil_press', 'olive_mill', 'stonework', 'phase5']),
});

const VS = 0.02; // 20mm micro-voxel
const GRID_W = 116; // 2.32m
const GRID_H = 84;  // 1.68m
const GRID_D = 86;  // 1.72m

const ENV_X0 = 8;
const ENV_X1 = 106;
const ENV_Z0 = 9;
const ENV_Z1 = 77;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 57.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 43.5

const MILL_CX = 44;
const MILL_CZ = 43;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const RUNNER_NODE = 'olive_mill_runner_assembly';

const PAL = Object.freeze({
    graniteDeep: 0x3b4048,
    graniteDark: 0x505660,
    graniteMid: 0x6c737f,
    graniteLight: 0x8d95a3,
    limestoneCap: 0xb5ab98,
    oakDeep: 0x3c2718,
    oakDark: 0x543722,
    oakMid: 0x734e32,
    oakWarm: 0x916742,
    wickerLight: 0xb08a58,
    ironDeep: 0x1d2129,
    ironMid: 0x383f4d,
    brassGold: 0xd4a448,
    oliveGreen: 0x567530,
    oliveBright: 0x749640,
    olivePurple: 0x422d4a,
    mashDark: 0x3e4a26,
    oilGold: 0xc9a832,
    clayDeep: 0x7d3a22,
    clayMid: 0xab5232,
    clayWarm: 0xc96c47,
    lampAmber: 0xffc454,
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
    shortName: 'olive_stone_edge_press',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    footprintW: 2,
    footprintD: 2,
    purchaseCostGp: 95,
    signals: Object.freeze(['station']),
    minY: 0,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'workbench_anvil',
    interactionSockets: Object.freeze([
        makeSocket('sock_c11_mch_olive_stone_edge_press_operator', '南侧石碾推杆操作位', [wx(MILL_CX), 0, 1.06], [wx(MILL_CX), wy(40), 0.44], [wx(MILL_CX), 0, 1.14]),
        makeSocket('sock_c11_mch_olive_stone_edge_press_assistant', '东侧接油陶瓮与果筐装卸位', [0.84, 0, -0.82], [wx(92), wy(26), wz(43)], [0.92, 0, -0.9]),
        makeSocket('sock_olive_mill_runners', '双立式石碾轮与主转轴控制位', [wx(MILL_CX), 0, -1.04], [wx(MILL_CX), wy(42), wz(MILL_CZ)], [wx(MILL_CX), 0, -1.12], RUNNER_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: RUNNER_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(MILL_CX), wy(27), wz(MILL_CZ)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'olive_mill_station',
            kind: 'station',
            domain: 'oil_pressing',
            socket: 'sock_c11_mch_olive_stone_edge_press_operator',
            at: Object.freeze([wx(MILL_CX), wy(40), wz(MILL_CZ)]),
        }),
        Object.freeze({
            id: 'oil_jar_surface',
            kind: 'surface',
            socket: 'sock_c11_mch_olive_stone_edge_press_assistant',
            at: Object.freeze([wx(94), wy(26), wz(43)]),
            clearanceM: Object.freeze([0.46, 0.34, 0.46]),
            accepts: Object.freeze(['olive_basket', 'oil_amphora', 'press_mat']),
        }),
        Object.freeze({
            id: 'control_mill_runners',
            kind: 'control',
            socket: 'sock_olive_mill_runners',
            node: RUNNER_NODE,
            at: Object.freeze([wx(MILL_CX), wy(42), wz(MILL_CZ)]),
        }),
        Object.freeze({
            id: 'light_mill_workshop_lantern',
            kind: 'light',
            socket: 'sock_c11_mch_olive_stone_edge_press_operator',
            at: Object.freeze([wx(92), wy(65), wz(67)]),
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

function graniteTone(x, y, z) {
    const c = Math.floor(y / 4);
    const h = hash3(Math.floor(x / 5), c, Math.floor(z / 5));
    if (h < 68) return PAL.graniteDark;
    if (h < 188) return PAL.graniteMid;
    return PAL.graniteLight;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
                const hex = fn ? fn(x, y, z) : colorOrFn;
                g.set(x, y, z, evalPaint(surface, hex, x, y, z), matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
                g.clear(x, y, z);
            }
        }
    }
}

function paintCylinderY(g, cx, y0, y1, cz, r, surface, colorOrFn, matKey = surface) {
    const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + r));
    const z0 = Math.max(0, Math.floor(cz - r));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + r));
    for (let x = x0; x <= x1; x++) {
        for (let z = z0; z <= z1; z++) {
            if (Math.hypot(x - cx, z - cz) <= r) {
                for (let y = y0; y <= y1; y++) {
                    const hex = fn ? fn(x, y, z) : colorOrFn;
                    g.set(x, y, z, evalPaint(surface, hex, x, y, z), matKey);
                }
            }
        }
    }
}

function buildMillRunnerAssemblyGrid() {
    // Rotating assembly: iron-banded oak kingpost + twin massive vertical granite edge-runner wheels + oak push pole
    // Centered cleanly at (cx = 28, cz = 28), localMinY = 0 (sits at worldY = wy(27))
    const sx = 57;
    const sy = 44;
    const sz = 57;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const cx = 28;
    const cz = 28;

    // 1. Central iron-banded oak vertical kingpost shaft (y = 0..42)
    paintCylinderY(sub, cx, 0, 41, cz, 4.2, 'timber', (x, y, z) =>
        ((y === 6 || y === 22 || y === 36) ? PAL.ironDeep : PAL.oakMid),
        'timber',
    );
    // Iron hoop bands & brass finial cap on kingpost
    for (const by of [6, 22, 36]) {
        paintCylinderY(sub, cx, by, by + 1, cz, 4.6, 'metal', PAL.ironDeep, 'metal');
    }
    paintCylinderY(sub, cx, 42, 43, cz, 3.2, 'metal', PAL.brassGold, 'metal');

    // 2. Heavy horizontal oak cross-axle beam through kingpost (y = 13..17, x = 4..52)
    paintBox(sub, 4, 13, cz - 2, 52, 17, cz + 2, 'timber', (x, y, z) =>
        (y === 13 || y === 17) ? PAL.oakDark : PAL.oakWarm,
        'timber',
    );
    // Iron axle sleeve pins at ends
    paintBox(sub, 4, 12, cz - 1, 5, 18, cz + 1, 'metal', PAL.ironMid, 'metal');
    paintBox(sub, 51, 12, cz - 1, 52, 18, cz + 1, 'metal', PAL.ironMid, 'metal');

    // 3. Twin Massive Vertical Granite Edge-Runner Millstones (radius = 15, thickness = 8 along X)
    // Mounted symmetrically at x = 9..16 (west wheel) and x = 40..47 (east wheel), center y = 15, z = cz
    for (const [wx0, wx1] of [[9, 16], [40, 47]]) {
        for (let y = 0; y <= 30; y++) {
            for (let z = cz - 15; z <= cz + 15; z++) {
                const r = Math.hypot(y - 15, z - cz);
                if (r <= 15.0) {
                    for (let x = wx0; x <= wx1; x++) {
                        let tone = graniteTone(x, y, z);
                        if (r > 13.6) tone = PAL.graniteDeep; // oil-darkened grinding rim
                        else if (r < 4.2) tone = PAL.ironMid; // iron hub bushing
                        else if (Math.abs(y - 15) < 1.2 || Math.abs(z - cz) < 1.2) tone = PAL.graniteLight;
                        sub.set(x, y, z, evalPaint(r < 4.2 ? 'metal' : 'ashlar', tone, x, y, z), r < 4.2 ? 'metal' : 'ashlar');
                    }
                }
            }
        }
    }

    // 4. Sweeping Oak Push-Pole / Draft Lever extending along +Z (z = cz..55, y = 26..29)
    paintBox(sub, cx - 2, 26, cz, cx + 2, 29, 53, 'timber', PAL.oakMid, 'timber');
    // Diagonal timber brace from kingpost up to push-pole
    for (let i = 0; i < 8; i++) {
        paintBox(sub, cx - 1, 19 + i, cz + 4 + i, cx + 1, 20 + i, cz + 6 + i, 'timber', PAL.oakDark, 'timber');
    }
    // Iron end collar & vertical oak push-handle bar at pole tip
    paintBox(sub, cx - 2, 25, 51, cx + 2, 30, 53, 'metal', PAL.ironDeep, 'metal');
    paintBox(sub, cx - 1, 16, 53, cx + 1, 33, 55, 'timber', PAL.oakWarm, 'timber');
    paintBox(sub, cx - 1, 27, 55, cx + 1, 28, 56, 'metal', PAL.brassGold, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.72,
        metalness: 0.32,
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

    // 1. Grounded Heavy Circular Granite Mill Trough Plinth & Rim (CX = 44, CZ = 43, Y = 0..34)
    // Stepped basal foot (y = 0..5, r = 35.5)
    paintCylinderY(g, MILL_CX, 0, 5, MILL_CZ, 35.5, 'ashlar', (x, y, z) =>
        (y === 0 ? PAL.graniteDeep : graniteTone(x, y, z)),
        'ashlar',
    );
    // Main solid granite trough body & grinding bed (y = 6..23, r = 34.0)
    paintCylinderY(g, MILL_CX, 6, 23, MILL_CZ, 34.0, 'ashlar', (x, y, z) => graniteTone(x, y, z), 'ashlar');

    // High circular granite outer rim wall (y = 24..34, r = 28..34)
    for (let x = MILL_CX - 35; x <= MILL_CX + 35; x++) {
        for (let z = MILL_CZ - 35; z <= MILL_CZ + 35; z++) {
            const r = Math.hypot(x - MILL_CX, z - MILL_CZ);
            if (r >= 28.0 && r <= 34.0) {
                for (let y = 24; y <= 34; y++) {
                    const tone = y >= 33 ? PAL.limestoneCap : graniteTone(x, y, z);
                    g.set(x, y, z, evalPaint('ashlar', tone, x, y, z), 'ashlar');
                }
            }
            // Forged iron reinforcement hoops clamping outer stone basin at y = 14..15 and y = 27..28
            if (r > 33.6 && r <= 35.0) {
                for (const hy of [14, 15, 27, 28]) {
                    const bolt = (Math.abs(x - MILL_CX) <= 1 || Math.abs(z - MILL_CZ) <= 1);
                    g.set(x, hy, z, evalPaint('metal', bolt ? PAL.brassGold : PAL.ironDeep, x, hy, z), 'metal');
                }
            }
        }
    }

    // Central granite kingpost hub pedestal & iron bearing collar (r <= 7.5, y = 24..31)
    paintCylinderY(g, MILL_CX, 24, 30, MILL_CZ, 7.5, 'ashlar', PAL.graniteDark, 'ashlar');
    paintCylinderY(g, MILL_CX, 30, 31, MILL_CZ, 6.2, 'metal', PAL.ironDeep, 'metal');

    // 2. Pure Hard-Voxel Crushed Green & Purple Olive Mash Bed inside Trough (r = 7.6..27.9, y = 24..26)
    for (let x = MILL_CX - 28; x <= MILL_CX + 28; x++) {
        for (let z = MILL_CZ - 28; z <= MILL_CZ + 28; z++) {
            const r = Math.hypot(x - MILL_CX, z - MILL_CZ);
            if (r > 7.5 && r < 28.0) {
                const h = hash3(x, 25, z);
                const wheelTrack = Math.abs(r - 17.5) < 3.5;
                const topY = wheelTrack ? 25 : (h > 140 ? 26 : 25);
                for (let y = 24; y <= topY; y++) {
                    let tone = PAL.mashDark;
                    if (wheelTrack && h > 165) tone = PAL.oilGold;
                    else if (h < 58) tone = PAL.olivePurple;
                    else if (h < 145) tone = PAL.oliveGreen;
                    else if (h < 210) tone = PAL.oliveBright;
                    else tone = PAL.oilGold;
                    g.set(x, y, z, evalPaint('plaster', tone, x, y, z), 'plaster');
                }
            }
        }
    }

    // 3. Carved Stone Oil Runoff Spout projecting from East Rim (X = 74..86, Z = 40..46, Y = 22..27)
    // Open notch through east rim wall
    clearBox(g, 72, 24, 42, 79, 28, 44);
    paintBox(g, 74, 21, 40, 86, 23, 46, 'ashlar', PAL.limestoneCap, 'ashlar');
    paintBox(g, 74, 24, 40, 86, 26, 41, 'ashlar', PAL.graniteMid, 'ashlar');
    paintBox(g, 74, 24, 45, 86, 26, 46, 'ashlar', PAL.graniteMid, 'ashlar');
    // Pure hard-voxel golden olive oil glaze channel inside spout
    paintBox(g, 72, 24, 42, 85, 24, 44, 'tile', PAL.oilGold, 'tile');

    // 4. East Side Stepped Stone Stand, Twin-Handled Terracotta Oil Amphorae & Olive Harvest Basket
    // Grounded stone platform beneath jars (X = 81..106, Z = 32..68, Y = 0..4)
    paintBox(g, 81, 0, 32, 106, 4, 68, 'ashlar', (x, y, z) =>
        (y === 4 ? PAL.limestoneCap : graniteTone(x, y, z)),
        'ashlar',
    );

    // 4a. Primary Twin-Handled Terracotta Oil Amphora directly under spout (cx = 92, cz = 43, y = 5..24)
    for (let y = 5; y <= 24; y++) {
        let r = 6.5;
        if (y <= 7) r = 4.6 + (y - 5) * 0.8;
        else if (y <= 15) r = 7.4 - Math.abs(y - 11.5) * 0.25;
        else if (y <= 21) r = 4.2 - (y - 16) * 0.2;
        else r = 4.6; // flared lip
        paintCylinderY(g, 92, y, y, 43, r, 'plaster', (x, py, z) =>
            (py >= 22 ? PAL.clayWarm : (py % 4 === 0 ? PAL.clayDeep : PAL.clayMid)),
            'plaster',
        );
    }
    // Golden olive oil surface inside amphora mouth
    paintCylinderY(g, 92, 23, 24, 43, 2.8, 'tile', PAL.oilGold, 'tile');
    // Twin curved terracotta handles on north & south sides of amphora
    for (const hz of [36, 49]) {
        paintBox(g, 91, 13, hz, 93, 21, hz + 1, 'plaster', PAL.clayWarm, 'plaster');
        paintBox(g, 91, 13, hz < 43 ? 38 : 47, 93, 14, hz < 43 ? 39 : 48, 'plaster', PAL.clayDeep, 'plaster');
        paintBox(g, 91, 20, hz < 43 ? 38 : 47, 93, 21, hz < 43 ? 39 : 48, 'plaster', PAL.clayDeep, 'plaster');
    }

    // 4b. Second Corked Terracotta Oil Jar (cx = 98, cz = 58, y = 5..21)
    for (let y = 5; y <= 20; y++) {
        const r = y <= 14 ? 5.6 - Math.abs(y - 10) * 0.25 : 3.4;
        paintCylinderY(g, 98, y, y, 58, r, 'plaster', (x, py, z) =>
            (py % 4 === 0 ? PAL.clayDeep : PAL.clayMid),
            'plaster',
        );
    }
    paintCylinderY(g, 98, 21, 22, 58, 2.4, 'timber', PAL.oakWarm, 'timber');

    // 4c. Woven Wicker Harvest Basket heaped with Green & Purple Olives (cx = 93, cz = 19, y = 0..17)
    for (let y = 0; y <= 13; y++) {
        const r = 6.2 + y * 0.22;
        paintCylinderY(g, 93, y, y, 19, r, 'timber', (x, py, z) =>
            (((Math.floor(x / 2) + py + Math.floor(z / 2)) & 1) === 0 ? PAL.wickerLight : PAL.oakMid),
            'timber',
        );
    }
    // Heaped fresh olives mounded inside basket (y = 13..17)
    for (let x = 85; x <= 101; x++) {
        for (let z = 11; z <= 27; z++) {
            const d = Math.hypot(x - 93, z - 19);
            if (d <= 7.6) {
                const topY = 14 + Math.round(3.2 * Math.max(0, 1 - (d / 7.8) ** 2));
                for (let y = 13; y <= topY; y++) {
                    const h = hash3(x, y, z);
                    const tone = h < 95 ? PAL.olivePurple : (h < 185 ? PAL.oliveGreen : PAL.oliveBright);
                    g.set(x, y, z, evalPaint('plaster', tone, x, y, z), 'plaster');
                }
            }
        }
    }

    // 5. Tall Wrought-Iron & Brass Workshop Lantern Standard on SE Corner (X = 88..98, Z = 62..72, Y = 5..76)
    paintBox(g, 90, 5, 65, 96, 8, 71, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 92, 9, 67, 94, 73, 69, 'metal', (x, y, z) =>
        (y % 12 === 0 ? PAL.brassGold : PAL.ironMid),
        'metal',
    );
    // Overhanging iron lamp bracket arm toward mill trough (x = 87..94, y = 71..73)
    paintBox(g, 87, 72, 67, 94, 73, 69, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 85, 69, 65, 91, 71, 71, 'metal', PAL.brassGold, 'metal');
    // Warm amber 5x6x5 glowing workshop lantern globe (clearly visible in Front, Back, and Side/Night!)
    paintBox(g, 86, 63, 66, 90, 68, 70, 'tile', PAL.lampAmber, 'emissive_glow');
    // Iron lower lantern collar & finial
    paintBox(g, 86, 62, 66, 90, 62, 70, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 87, 74, 67, 89, 76, 69, 'metal', PAL.brassGold, 'metal');

    // 5b. Secondary West-Rim Forged Iron Torch/Lamp Cresset (X = 8..13, Z = 41..45, Y = 33..47)
    paintBox(g, 9, 33, 41, 13, 38, 45, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 10, 39, 42, 12, 43, 44, 'tile', PAL.lampAmber, 'emissive_glow');
    paintBox(g, 9, 44, 41, 13, 45, 45, 'metal', PAL.brassGold, 'metal');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const runnerGrid = buildMillRunnerAssemblyGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(runnerGrid, RUNNER_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.78,
        metalness: 0.24,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachKineticChild(handle, RUNNER_NODE, runnerGrid, [wx(MILL_CX), wy(27), wz(MILL_CZ)], [wx(MILL_CX), wy(27), wz(MILL_CZ)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
