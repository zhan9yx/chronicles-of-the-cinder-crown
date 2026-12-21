/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_tavern_tankard_signrack.js
 * Phase 5 (Wave P5B26) Hub Social Exhibit Furnishing Upgrade:
 * `c9_exh_tavern_tankard_signrack` (酒馆木幌架 / Swivel Tavern Tankard Signpost).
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

export const entryId = 'c9_exh_tavern_tankard_signrack';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_tavern_tankard_signrack',
    name: '酒馆木幌架',
    nameEn: 'Swivel Tavern Tankard Signpost',
    lore: '橡木酒桶花坛底座承托包铁雕花高挑木桩，桩脚斜倚带铜龙头的小麦酒桶与鲜花香草盆景，中段挂今日特饮麦酒小黑板；顶部卷草黑铁悬臂下垂挂双面彩绘浮雕溢沫金啤酒杯木幌牌，悬臂前端悬暖琥珀色铁艺玻璃酒馆风灯，夜色中倍显温馨热闹。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    actionId: 'spin_tavern_ale_sign',
    tags: Object.freeze(['furnishing', 'hub_social', 'exhibit', 'wrought_signpost', 'tavern_signrack', 'c9']),
});

const VS = 0.022;
const GRID_W = 86;
const GRID_H = 122;
const GRID_D = 54;

// Exact occupied footprint envelope: X = 6..79 (1.63m), Z = 8..45 (0.84m)
const ENV_X0 = 6;
const ENV_X1 = 79;
const ENV_Z0 = 8;
const ENV_Z1 = 45;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 43.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const SIGN_NODE = 'tavern_tankard_signboard';

const PALETTE = Object.freeze({
    oakDeep: 0x3a2315,
    oakDark: 0x54341f,
    oakMid: 0x764c2d,
    oakWarm: 0x96643d,
    oakLight: 0xb58052,
    barrelStave: 0x694225,
    ironBlack: 0x20232a,
    ironMid: 0x393f4a,
    brassDark: 0x825c20,
    brassMid: 0xc29034,
    brassGold: 0xebc252,
    copperSpigot: 0xb85d35,
    soilDark: 0x3d2b1f,
    herbGreenDeep: 0x25572c,
    herbGreenMid: 0x387a3d,
    herbGreenBright: 0x549e4c,
    flowerRed: 0xd63638,
    flowerGold: 0xf2c438,
    flowerCream: 0xf7f0dc,
    chalkSlate: 0x22292e,
    chalkWhite: 0xf0ece0,
    chalkAmber: 0xf0bc54,
    signBurgundy: 0x6e1a24,
    signCream: 0xf2e6cc,
    aleGold: 0xe8a825,
    foamCream: 0xfaf6eb,
    foamWarm: 0xebe2cc,
    amberCore: 0xffe178,
    amberWarm: 0xffa82e,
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
    shortName: 'tavern_tankard_signrack',
    name: '酒馆木幌架',
    nameEn: 'Swivel Tavern Tankard Signpost',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.81, y: 0, z: -0.42 }),
        max: Object.freeze({ x: 0.81, y: 2.64, z: 0.42 }),
    }),
    signals: Object.freeze(['exhibit', 'signpost', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'decor',
    functionalSlotType: 'decor',
    interactionType: 'spin_tavern_ale_sign',
    wallAffinity: false,
    footprintW: 1,
    footprintD: 1,
    lightRadiusM: 4.8,
    surfaceTopY: wy(17),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(26), z: wz(27), hx: 0.34, hz: 0.34 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c9_exh_tavern_sign_chalkboard',
            '前侧阅览今日麦酒价目小黑板',
            [wx(26), 0, wz(54)],
            [wx(26), wy(55), wz(36)],
            [wx(26), 0, wz(58)],
        ),
        makeSocket(
            'sock_c9_exh_tavern_sign_board',
            '随风轻摆双面金酒杯彩绘木幌牌',
            [wx(49), 0, wz(52)],
            [wx(49), wy(71), wz(30)],
            [wx(49), 0, wz(56)],
            SIGN_NODE,
        ),
        makeSocket(
            'sock_c9_exh_tavern_sign_lantern',
            '悬臂前端暖琥珀酒馆风灯',
            [wx(73.5), 0, wz(50)],
            [wx(73.5), wy(74), wz(27)],
            [wx(73.5), 0, wz(54)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SIGN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.16,
        speed: 1.3,
        phase: 0,
        pivot: Object.freeze([wx(49), wy(57), wz(27)]),
        label: '随风轻摆溢沫金啤酒杯双面彩绘木幌牌',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'tavern_menu_board_station',
            kind: 'station',
            domain: 'tavern_signage',
            socket: 'sock_c9_exh_tavern_sign_chalkboard',
            at: Object.freeze([wx(26), wy(55), wz(34)]),
        }),
        Object.freeze({
            id: 'tavern_keg_top_surface',
            kind: 'surface',
            socket: 'sock_c9_exh_tavern_sign_chalkboard',
            at: Object.freeze([wx(12), wy(19), wz(27)]),
            clearanceM: Object.freeze([0.28, 0.25, 0.28]),
            accepts: Object.freeze(['ale_tankard', 'chalk_stick', 'coin_cup', 'coin_pouch', 'lantern_small']),
        }),
        Object.freeze({
            id: 'tavern_swaying_sign_control',
            kind: 'control',
            node: SIGN_NODE,
            socket: 'sock_c9_exh_tavern_sign_board',
            at: Object.freeze([wx(49), wy(72), wz(27)]),
        }),
        Object.freeze({
            id: 'tavern_wind_lantern_light',
            kind: 'light',
            socket: 'sock_c9_exh_tavern_sign_lantern',
            at: Object.freeze([wx(73.5), wy(74.5), wz(27)]),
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
// KINETIC CHILD: WIND-SWAYING DOUBLE-SIDED RELIEF GOLDEN TANKARD SIGNBOARD
// =============================================================================

function buildTankardSignboardGrid() {
    // 28 x 30 x 6 scalloped oak & iron tavern signboard with double-sided 3D overflowing beer mug relief
    // localMinY === 0 (zero double-offset!)
    const pw = 28;
    const ph = 30;
    const pd = 6;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });

    // Lower decorative scalloped wrought-iron finial (y = 0..2)
    fillBox(pg, 12, 0, 2, 15, 1, 3, 'metal', PALETTE.ironBlack);
    fillBox(pg, 8, 2, 2, 19, 3, 3, 'metal', PALETTE.ironBlack);

    // Main scalloped dark-oak & wrought-iron signboard slab (y = 3..26, z = 2..3)
    fillBox(pg, 1, 4, 2, 26, 25, 3, 'timber', PALETTE.oakDark);
    // Wrought-iron perimeter frame + corner brass rivets
    fillBox(pg, 0, 5, 1, 1, 24, 4, 'metal', PALETTE.ironBlack);
    fillBox(pg, 26, 5, 1, 27, 24, 4, 'metal', PALETTE.ironBlack);
    fillBox(pg, 1, 3, 1, 26, 4, 4, 'metal', PALETTE.ironBlack);
    fillBox(pg, 1, 25, 1, 26, 26, 4, 'metal', PALETTE.ironBlack);
    for (const [rx, ry] of [[2, 5], [25, 5], [2, 24], [25, 24]]) {
        fillBox(pg, rx, ry, 1, rx, ry, 4, 'metal', PALETTE.brassGold);
    }

    // Twin iron suspension eyelets at top (y = 27..29, x = 5..7 & x = 20..22)
    fillBox(pg, 5, 27, 2, 7, 29, 3, 'metal', PALETTE.ironMid);
    fillBox(pg, 20, 27, 2, 22, 29, 3, 'metal', PALETTE.ironMid);

    // Double-sided painted burgundy background & cream inner border (z = 1 on -Z, z = 4 on +Z)
    for (const zFace of [1, 4]) {
        const zRelief = zFace === 4 ? 5 : 0;
        fillBox(pg, 2, 5, zFace, 25, 24, zFace, 'silk', PALETTE.signBurgundy);
        // Cream & gold decorative corner frame
        fillBox(pg, 3, 6, zFace, 24, 6, zFace, 'plaster', PALETTE.signCream);
        fillBox(pg, 3, 23, zFace, 24, 23, zFace, 'plaster', PALETTE.signCream);
        fillBox(pg, 3, 6, zFace, 3, 23, zFace, 'plaster', PALETTE.signCream);
        fillBox(pg, 24, 6, zFace, 24, 23, zFace, 'plaster', PALETTE.signCream);

        // 3D-Relief Sculpted Overflowing Golden Beer Tankard!
        // Tankard body (x = 9..17, y = 8..18)
        fillBox(pg, 9, 8, zFace, 17, 18, zRelief, 'metal', PALETTE.aleGold);
        // Gleaming brass barrel bands around tankard
        fillBox(pg, 9, 9, zRelief, 17, 9, zRelief, 'metal', PALETTE.brassGold);
        fillBox(pg, 9, 17, zRelief, 17, 17, zRelief, 'metal', PALETTE.brassGold);
        // Curved brass tankard handle on right side (x = 18..20, y = 10..16)
        fillBox(pg, 18, 16, zFace, 20, 16, zRelief, 'metal', PALETTE.brassMid);
        fillBox(pg, 20, 10, zFace, 20, 16, zRelief, 'metal', PALETTE.brassMid);
        fillBox(pg, 18, 10, zFace, 20, 10, zRelief, 'metal', PALETTE.brassMid);

        // Fluffy Overflowing Cream-White Beer Foam Crown & Drips (y = 18..22)
        fillBox(pg, 8, 18, zFace, 18, 20, zRelief, 'plaster', PALETTE.foamCream);
        fillBox(pg, 10, 21, zFace, 16, 22, zRelief, 'plaster', PALETTE.foamCream);
        // Foam drip trickling down front of tankard
        fillBox(pg, 11, 15, zRelief, 12, 17, zRelief, 'plaster', PALETTE.foamWarm);
        setCell(pg, 15, 16, zRelief, 'plaster', PALETTE.foamWarm);

        // Flanking golden wheat-ear motif on left of tankard (x = 5..7, y = 9..19)
        fillBox(pg, 6, 9, zFace, 6, 18, zFace, 'metal', PALETTE.brassGold);
        setCell(pg, 5, 13, zFace, 'metal', PALETTE.brassGold);
        setCell(pg, 7, 15, zFace, 'metal', PALETTE.brassGold);
        setCell(pg, 5, 17, zFace, 'metal', PALETTE.brassGold);
    }

    return pg;
}

function attachSwayingSignChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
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
        roughness: 0.58,
        metalness: 0.34,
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
// MAIN TAVERN SIGNPOST, BARREL PLANTER & WIND-LANTERN BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const POST_CX = 26;
    const POST_CZ = 27;

    // -------------------------------------------------------------------------
    // 1. OAK BARREL PLANTER BASE, BLOOMING FLOWERS & LEANING WHEAT-ALE KEG (y = 0..25)
    // -------------------------------------------------------------------------
    // Main round oak half-barrel flower planter base (cx=26, cz=27, r=14, y=0..16)
    for (let y = 0; y <= 16; y++) {
        const bulge = Math.sin((y / 16) * Math.PI) * 1.1;
        const rOuter = 13.5 + bulge;
        for (let z = 11; z <= 43; z++) {
            for (let x = 10; x <= 42; x++) {
                const dx = x - POST_CX;
                const dz = z - POST_CZ;
                const r = Math.hypot(dx, dz);
                if (r <= rOuter) {
                    if (y === 16 && r < rOuter - 2.0) {
                        setCell(g, x, y, z, 'fur', PALETTE.soilDark);
                    } else if ((y === 3 || y === 4 || y === 13 || y === 14) && r >= rOuter - 1.3) {
                        setCell(g, x, y, z, 'metal', PALETTE.ironBlack);
                    } else {
                        const staveTone = (Math.round(Math.atan2(dz, dx) * 10) % 2 === 0) ? PALETTE.barrelStave : PALETTE.oakMid;
                        setCell(g, x, y, z, 'timber', staveTone);
                    }
                }
            }
        }
    }

    // Sculpted solid micro-voxel mint/rosemary herb tufts & bright blossoms ringing the barrel planter (y = 17..23)
    for (let a = 0; a < 12; a++) {
        const rad = (a / 12) * Math.PI * 2;
        const hx = Math.round(POST_CX + Math.cos(rad) * 9.5);
        const hz = Math.round(POST_CZ + Math.sin(rad) * 9.5);
        const hTop = 19 + (a % 3);
        fillBox(g, hx - 2, 17, hz - 2, hx + 2, hTop, hz + 2, 'fur', (a % 2 === 0) ? PALETTE.herbGreenMid : PALETTE.herbGreenDeep);
        fillBox(g, hx - 1, hTop + 1, hz - 1, hx + 1, hTop + 1, hz + 1, 'fur', PALETTE.herbGreenBright);
        // Colorful tavern blossoms atop every second herb cluster
        const bloomColors = [PALETTE.flowerRed, PALETTE.flowerGold, PALETTE.flowerCream];
        setCell(g, hx, hTop + 2, hz, 'plaster', bloomColors[a % 3]);
        setCell(g, hx + 1, hTop + 1, hz, 'plaster', bloomColors[(a + 1) % 3]);
    }

    // Leaning Wheat-Ale Barrel with Copper Spigot nestled on left of planter (x = 6..18, z = 20..34, y = 0..19, HITTING ENV_X0 = 6!)
    fillBox(g, 8, 0, 22, 16, 2, 32, 'timber', PALETTE.oakDeep); // Wooden cask chocks
    for (let y = 2; y <= 18; y++) {
        const bulge = Math.sin(((y - 2) / 16) * Math.PI) * 1.1;
        const rKeg = 5.4 + bulge;
        for (let z = 20; z <= 34; z++) {
            for (let x = ENV_X0; x <= 19; x++) {
                const dx = x - 12.2;
                const dz = z - 27;
                const r = Math.hypot(dx, dz);
                if (r <= rKeg) {
                    if ((y === 5 || y === 15) && r >= rKeg - 1.2) {
                        setCell(g, x, y, z, 'metal', PALETTE.ironBlack);
                    } else {
                        setCell(g, x, y, z, 'timber', (y === 18) ? PALETTE.oakWarm : PALETTE.oakMid);
                    }
                }
            }
        }
    }
    // Gleaming copper tap spigot projecting from front of wheat-ale barrel (+Z)
    fillBox(g, 11, 8, 33, 13, 10, 36, 'metal', PALETTE.copperSpigot);
    fillBox(g, 12, 11, 34, 12, 12, 35, 'metal', PALETTE.brassGold);
    fillBox(g, 12, 6, 35, 12, 8, 36, 'metal', PALETTE.copperSpigot);

    // Front & Rear Terracotta/Oak Herb Pots hitting ENV_Z0 = 8 & ENV_Z1 = 45 cleanly!
    for (const potZ of [11, 42]) {
        fillCylinderY(g, POST_CX, 0, 7, potZ, 3.6, 'timber', PALETTE.oakDark);
        fillCylinderY(g, POST_CX, 2, 2, potZ, 3.8, 'metal', PALETTE.ironBlack);
        fillCylinderY(g, POST_CX, 6, 6, potZ, 3.8, 'metal', PALETTE.ironBlack);
        fillCylinderY(g, POST_CX, 8, 10, potZ, 3.2, 'fur', PALETTE.herbGreenMid);
        fillBox(g, POST_CX - 1, 11, potZ - 1, POST_CX + 1, 12, potZ + 1, 'plaster', potZ === 42 ? PALETTE.flowerRed : PALETTE.flowerGold);
    }

    // -------------------------------------------------------------------------
    // 2. TALL CARVED IRON-BOUND OAK SIGNPOST & GILDED FINIAL (y = 14..120)
    // -------------------------------------------------------------------------
    fillBox(g, 23, 14, 24, 29, 112, 30, 'timber', PALETTE.oakMid);
    // Chamfered dark-oak corner moldings
    fillBox(g, 23, 14, 24, 23, 112, 24, 'timber', PALETTE.oakDeep);
    fillBox(g, 29, 14, 24, 29, 112, 24, 'timber', PALETTE.oakDeep);
    fillBox(g, 23, 14, 30, 23, 112, 30, 'timber', PALETTE.oakDeep);
    fillBox(g, 29, 14, 30, 29, 112, 30, 'timber', PALETTE.oakDeep);
    // Riveted black-iron reinforcement bands along post height
    for (const by of [24, 42, 69, 88, 106]) {
        fillBox(g, 22, by, 23, 30, by + 2, 31, 'metal', PALETTE.ironBlack);
        setCell(g, 26, by + 1, 31, 'metal', PALETTE.brassGold);
        setCell(g, 26, by + 1, 23, 'metal', PALETTE.brassGold);
    }
    // Carved stepped oak capital & gilded acorn/wheat finial atop post (y = 112..120)
    fillBox(g, 21, 112, 22, 31, 114, 32, 'timber', PALETTE.oakDark);
    fillBox(g, 23, 115, 24, 29, 116, 30, 'metal', PALETTE.brassMid);
    fillBox(g, 25, 117, 26, 27, 120, 28, 'metal', PALETTE.brassGold);

    // -------------------------------------------------------------------------
    // 3. MID-POST DAILY ALE-SPECIALS CHALKBOARD (+Z) & REAR TAVERN BELL (-Z) (y = 44..67)
    // -------------------------------------------------------------------------
    // Front Chalkboard Frame & Writing Slate (x = 18..34, y = 45..66, z = 31..34)
    fillBox(g, 18, 45, 31, 34, 66, 33, 'timber', PALETTE.oakWarm);
    fillBox(g, 20, 47, 33, 32, 64, 33, 'ashlar', PALETTE.chalkSlate);
    // Chalk header, daily ale menu lines & miniature mug sketch
    fillBox(g, 22, 62, 33, 30, 62, 33, 'plaster', PALETTE.chalkAmber);
    fillBox(g, 21, 59, 33, 28, 59, 33, 'plaster', PALETTE.chalkWhite);
    fillBox(g, 21, 56, 33, 30, 56, 33, 'plaster', PALETTE.chalkWhite);
    fillBox(g, 21, 53, 33, 27, 53, 33, 'plaster', PALETTE.chalkWhite);
    fillBox(g, 29, 49, 33, 31, 52, 33, 'plaster', PALETTE.chalkAmber);
    // Small bottom chalk ledge tray (z = 34)
    fillBox(g, 19, 45, 34, 33, 46, 34, 'timber', PALETTE.oakDark);
    fillBox(g, 22, 47, 34, 24, 47, 34, 'plaster', PALETTE.chalkWhite);

    // Rear Brass Tavern Bell on Bracket (-Z, y = 52..62, z = 19..23)
    fillBox(g, 25, 60, 19, 27, 61, 23, 'metal', PALETTE.ironBlack);
    fillCylinderY(g, 26, 55, 59, 20, 2.2, 'metal', PALETTE.brassGold);
    fillCylinderY(g, 26, 54, 55, 20, 2.8, 'metal', PALETTE.brassMid);

    // -------------------------------------------------------------------------
    // 4. LEFT POST-SIDE WARM BRASS COACH SCONCE (360° NIGHT FILL ON LEFT & REAR!)
    // -------------------------------------------------------------------------
    fillBox(g, 15, 79, 26, 22, 81, 28, 'metal', PALETTE.ironBlack);
    fillBox(g, 14, 75, 25, 18, 76, 29, 'metal', PALETTE.brassDark);
    fillEmissiveBox(g, 15, 71, 26, 17, 74, 28, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
    fillBox(g, 14, 70, 25, 18, 70, 29, 'metal', PALETTE.ironBlack);

    // -------------------------------------------------------------------------
    // 5. ORNATE SCROLLWORK WROUGHT-IRON CANTILEVER ARM & GILDED WHEAT ACCENTS (x = 30..79, y = 86..108)
    // -------------------------------------------------------------------------
    // Heavy main horizontal iron beam extending from post rightwards to x = 79 (ENV_X1!)
    fillBox(g, 30, 91, 26, ENV_X1, 94, 28, 'metal', PALETTE.ironBlack);
    fillBox(g, 30, 94, 27, ENV_X1 - 2, 95, 27, 'metal', PALETTE.ironMid);
    // Curved decorative iron upper scroll crest & golden wheat-ear ironwork along cantilever top
    for (let dx = 0; dx <= 42; dx++) {
        const sx = 31 + dx;
        const archY = Math.round(96 + Math.sin((dx / 42) * Math.PI) * 9);
        fillBox(g, sx, archY, 26, sx, archY + 1, 28, 'metal', PALETTE.ironBlack);
        if (dx % 8 === 4) {
            setCell(g, sx, archY + 2, 27, 'metal', PALETTE.brassGold);
        }
    }
    // Lower sweeping S-scroll iron support strut linking post (y=74) to cantilever (x=46, y=91)
    for (let s = 0; s <= 16; s++) {
        const bx = 30 + s;
        const by = Math.round(74 + s * 1.05);
        fillBox(g, bx, by, 26, bx + 1, by + 1, 28, 'metal', PALETTE.ironBlack);
    }
    // Decorative brass scroll volute rings inside bracket
    fillBox(g, 34, 84, 26, 37, 87, 28, 'metal', PALETTE.brassMid);
    fillBox(g, 35, 85, 26, 36, 86, 28, 'metal', PALETTE.ironBlack);

    // Twin short wrought-iron suspension chains dropping to the swaying signboard eyelets (x = 41 & x = 56, y = 86..91)
    fillBox(g, 41, 86, 26, 42, 91, 28, 'metal', PALETTE.ironMid);
    fillBox(g, 56, 86, 26, 57, 91, 28, 'metal', PALETTE.ironMid);

    // -------------------------------------------------------------------------
    // 6. CANTILEVER-TIP WARM-AMBER WROUGHT-IRON GLASS TAVERN WIND-LANTERN (x = 69..78, y = 67..91)
    // -------------------------------------------------------------------------
    // Hanging iron hook & chain at cantilever tip (x = 73..74, y = 85..91)
    fillBox(g, 73, 85, 26, 74, 91, 28, 'metal', PALETTE.brassGold);
    // Stepped pagoda iron lantern hood (y = 80..85)
    fillBox(g, 69, 80, 22, 78, 82, 32, 'metal', PALETTE.ironBlack);
    fillBox(g, 71, 83, 24, 76, 84, 30, 'metal', PALETTE.ironMid);
    // 4x6x4 solid emissive_glow warm amber tavern wind-lantern core (x = 72..75, y = 73..78, z = 25..28)
    fillEmissiveBox(g, 72, 73, 25, 75, 78, 28, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
    // Four slender wrought-iron corner cage bars (open 360°!)
    for (const [rx, rz] of [[70, 23], [77, 23], [70, 31], [77, 31]]) {
        fillBox(g, rx, 71, rz, rx, 80, rz, 'metal', PALETTE.ironBlack);
    }
    // Lower iron lantern bowl & hanging drop finial (y = 67..72)
    fillBox(g, 70, 71, 23, 77, 72, 31, 'metal', PALETTE.ironBlack);
    fillBox(g, 72, 69, 25, 75, 70, 29, 'metal', PALETTE.brassDark);
    fillBox(g, 73, 67, 26, 74, 68, 28, 'metal', PALETTE.brassGold);

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const signGrid = buildTankardSignboardGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(signGrid, SIGN_NODE);

    // 4 warm-amber translucent lantern glass panes around the cantilever-tip tavern wind-lantern
    const lCx = wx(73.5);
    const lCy = wy(75.5);
    const lCz = wz(27);
    const pW = Number((5.8 * VS).toFixed(4));
    const pH = Number((7.2 * VS).toFixed(4));
    const pOff = Number((3.2 * VS).toFixed(4));

    const glassPanes = [
        {
            position: [lCx, lCy, Number((lCz + pOff).toFixed(4))],
            size: [pW, pH],
            rotation: [0, 0, 0],
            tint: 0xffdf96,
            opacity: 0.34,
        },
        {
            position: [lCx, lCy, Number((lCz - pOff).toFixed(4))],
            size: [pW, pH],
            rotation: [0, Math.PI, 0],
            tint: 0xffdf96,
            opacity: 0.34,
        },
        {
            position: [Number((lCx + pOff).toFixed(4)), lCy, lCz],
            size: [pW, pH],
            rotation: [0, Math.PI * 0.5, 0],
            tint: 0xffdf96,
            opacity: 0.34,
        },
        {
            position: [Number((lCx - pOff).toFixed(4)), lCy, lCz],
            size: [pW, pH],
            rotation: [0, -Math.PI * 0.5, 0],
            tint: 0xffdf96,
            opacity: 0.34,
        },
    ];

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.66,
        metalness: 0.28,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Wind-swaying double-sided relief golden tankard signboard hanging from cantilever (x=49, y=57, z=27; local center 13.5, 2.5)
    attachSwayingSignChild(handle, SIGN_NODE, signGrid, [wx(49), wy(57), wz(27)], 13.5, 2.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c9_exh_tavern_tankard_signrack_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 240,
    "floorY": 0.479,
    "rimY": 2.263,
    "innerBoundsM": {
      "min": [
        -0.586,
        0.479,
        -0.301
      ],
      "max": [
        0.586,
        2.263,
        0.301
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        2.263,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.256
    },
    "pourPort": {
      "localPos": [
        0.527,
        2.263,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.105
    }
  }),
]);
