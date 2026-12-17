/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_tactical_sand_table.js
 * Phase 5 (Wave P5B21) Interior Guild Room Furnishing Upgrade:
 * `c8_shop_furn_tactical_sand_table` (地图沙盘桌 / Guild Tactical Relief Sand Table).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_tactical_sand_table';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_tactical_sand_table',
    name: '地图沙盘桌',
    nameEn: 'Guild Tactical Relief Sand Table',
    lore: '厚重深橡木镶黄铜罗盘角饰的大型公会指挥沙盘桌，盘内精雕翠绿丘陵、灰岩雪峰、蔚蓝实雕河流、微型城堡与红蓝兵棋旗帜，桌沿置指挥推杆、黄铜分规与羊皮卷轴地图，桌角设可旋转黄铜风向罗盘仪与双角暖光黄铜作战灯。',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    actionId: 'plan_expedition_route',
    tags: Object.freeze(['premises', 'furnishing', 'guild_room', 'dining_table', 'sand_table']),
});

const VS = 0.018;
const GRID_W = 137;
const GRID_H = 74;
const GRID_D = 89;

// Exact occupied footprint envelope: X = 4..132 (2.322m), Z = 4..84 (1.458m)
const ENV_X0 = 4;
const ENV_X1 = 132;
const ENV_Z0 = 4;
const ENV_Z1 = 84;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 68.5 -> wx(68) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 44.5 -> wz(44) === 0

// Rotating brass wind-vane compass orrery on front-left table corner
const COMPASS_X = 10;
const COMPASS_Z = 78;
const COMPASS_PIVOT_Y = 56;
const COMPASS_NODE = 'compass_vane_rotor';

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PALETTE = Object.freeze({
    oakDeep: 0x332014,
    oakMid: 0x4f3320,
    oakLight: 0x704a30,
    oakTrim: 0x8a5e3e,
    ironDark: 0x22262e,
    ironMid: 0x3b414d,
    brassDeep: 0x8f6b24,
    brassGold: 0xd9a743,
    brassBright: 0xf7d26c,
    sandBase: 0xc9b180,
    sandBank: 0xdcc799,
    grassLow: 0x497d3f,
    grassHigh: 0x62994c,
    pineDark: 0x284d2a,
    rockDark: 0x525761,
    rockMid: 0x747b87,
    rockLight: 0x9aa2ad,
    snowPeak: 0xe6ecf2,
    riverDeep: 0x22699c,
    riverMid: 0x3589bd,
    riverFoam: 0x7dc3e0,
    castleStone: 0xa69f91,
    castleRoof: 0x8c342b,
    redBanner: 0xc92a2a,
    redBright: 0xeb4b4b,
    blueBanner: 0x2456b3,
    blueBright: 0x4882eb,
    parchment: 0xede0c2,
    parchmentEdge: 0xd1be94,
    inkDark: 0x2e2620,
    lampShade: 0x1e7a4b,
    lampShadeRim: 0x2fa366,
    amberGlow: 0xffd166,
    bulbCore: 0xffec9e,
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
    shortName: 'tactical_sand_table',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    footprintW: 3,
    footprintD: 2,
    heightM: 1.28,
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.17, y: 0, z: -0.73 }),
        max: Object.freeze({ x: 1.17, y: 1.28, z: 0.73 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'guild_strategy_table',
    interactionType: 'plan_expedition_route',
    wallAffinity: false,
    surfaceTopY: wy(49),
    lightRadiusM: 4.5,
    storageProfile: Object.freeze({
        slots: 6,
        acceptsTags: Object.freeze(['map_scroll', 'wargame_piece', 'compass', 'campaign_order']),
    }),
    supportRects: Object.freeze([
        Object.freeze({
            id: 'sand_table_rim_front',
            xMin: -0.95,
            xMax: 0.95,
            zMin: 0.56,
            zMax: 0.71,
            y: wy(50),
        }),
        Object.freeze({
            id: 'lower_scroll_shelf',
            xMin: -0.68,
            xMax: 0.68,
            zMin: -0.22,
            zMax: 0.22,
            y: wy(16),
        }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_commander_south',
            'Commander South Briefing Side',
            [0, 0, 1.12],
            [0, wy(49), 0.74],
            [0, 0, 1.18]
        ),
        makeSocket(
            'sock_tactician_north',
            'Tactician North Overview Side',
            [0, 0, -1.12],
            [0, wy(49), -0.74],
            [0, 0, -1.18]
        ),
        makeSocket(
            'sock_compass_vane',
            'Brass Wind-Vane Compass Orrery',
            [wx(COMPASS_X) - 0.28, 0, wz(COMPASS_Z) + 0.36],
            [wx(COMPASS_X), wy(COMPASS_PIVOT_Y), wz(COMPASS_Z)],
            [wx(COMPASS_X) - 0.34, 0, wz(COMPASS_Z) + 0.42],
            COMPASS_NODE
        ),
        makeSocket(
            'sock_scroll_shelf',
            'Lower Campaign Scroll Rack',
            [0, 0, 0.96],
            [0, wy(16), 0.26],
            [0, 0, 1.04]
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: COMPASS_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speedRadPerSec: 0.65,
        pivotLocal: Object.freeze({
            x: wx(COMPASS_X),
            y: wy(COMPASS_PIVOT_Y),
            z: wz(COMPASS_Z),
        }),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_guild_sand_map',
            kind: 'station',
            domain: 'commerce',
            socket: 'sock_commander_south',
            at: Object.freeze([0, wy(49), 0.74]),
        }),
        Object.freeze({
            id: 'storage_campaign_scrolls',
            kind: 'storage',
            socket: 'sock_scroll_shelf',
            at: Object.freeze([0, wy(16), 0.26]),
            accepts: Object.freeze(['map_scroll', 'wargame_piece', 'compass', 'campaign_order']),
            slots: 6,
        }),
        Object.freeze({
            id: 'surface_oak_chart_rim',
            kind: 'surface',
            socket: 'sock_commander_south',
            at: Object.freeze([0.42, wy(50), 0.62]),
            clearanceM: Object.freeze([0.75, 0.35, 0.24]),
            accepts: Object.freeze(['map_scroll', 'lantern', 'inkwell', 'book']),
        }),
        Object.freeze({
            id: 'control_compass_vane_rotor',
            kind: 'control',
            socket: 'sock_compass_vane',
            node: COMPASS_NODE,
            at: Object.freeze([wx(COMPASS_X), wy(COMPASS_PIVOT_Y), wz(COMPASS_Z)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setVox(g, x, y, z, surface, hex, mat = 'default') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, paint(surface, hex)(ix, iy, iz), mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = 'default') {
    const painter = paint(surface, hex);
    const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const az = Math.max(0, Math.floor(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = ay; y <= by; y++) {
        for (let z = az; z <= bz; z++) {
            for (let x = ax; x <= bx; x++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

function fillCylY(g, cx, cz, y0, y1, r, surface, hex, mat = 'default') {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                if (dx * dx + dz * dz <= r2) {
                    setVox(g, cx + dx, y, cz + dz, surface, hex, mat);
                }
            }
        }
    }
}

// =============================================================================
// GEOMETRY BUILDERS
// =============================================================================

function buildTableStructure(g, isLod1) {
    // 1. Four heavy stepped oak legs with forged-iron shoes & brass rings
    const legCenters = [
        [12, 12],
        [124, 12],
        [12, 76],
        [124, 76],
    ];
    for (const [lx, lz] of legCenters) {
        fillBox(g, lx - 5, 0, lz - 5, lx + 5, 1, lz + 5, 'metal', PALETTE.ironDark, 'forged_metal');
        fillBox(g, lx - 4, 2, lz - 4, lx + 4, 3, lz + 4, 'metal', PALETTE.ironMid, 'forged_metal');
        fillBox(g, lx - 4, 4, lz - 4, lx + 4, 5, lz + 4, 'metal', PALETTE.brassGold, 'forged_metal');
        fillBox(g, lx - 4, 6, lz - 4, lx + 4, 11, lz + 4, 'timber', PALETTE.oakDeep);
        fillBox(g, lx - 3, 12, lz - 3, lx + 3, 29, lz + 3, 'timber', PALETTE.oakMid);
        fillBox(g, lx - 4, 30, lz - 4, lx + 4, 32, lz + 4, 'timber', PALETTE.oakDeep);
        fillBox(g, lx - 4, 33, lz - 4, lx + 4, 34, lz + 4, 'metal', PALETTE.brassGold, 'forged_metal');

        if (!isLod1) {
            for (let y = 13; y <= 28; y++) {
                setVox(g, lx - 3, y, lz - 3, 'timber', PALETTE.oakLight);
                setVox(g, lx + 3, y, lz - 3, 'timber', PALETTE.oakLight);
                setVox(g, lx - 3, y, lz + 3, 'timber', PALETTE.oakLight);
                setVox(g, lx + 3, y, lz + 3, 'timber', PALETTE.oakLight);
            }
        }
    }

    // 2. Heavy H-stretcher frame & lower campaign-scroll shelf (y = 10..15)
    fillBox(g, 10, 10, 16, 14, 14, 72, 'timber', PALETTE.oakDeep);
    fillBox(g, 122, 10, 16, 126, 14, 72, 'timber', PALETTE.oakDeep);
    fillBox(g, 14, 10, 32, 122, 13, 36, 'timber', PALETTE.oakMid);
    fillBox(g, 14, 10, 52, 122, 13, 56, 'timber', PALETTE.oakMid);
    fillBox(g, 24, 14, 31, 112, 15, 57, 'timber', PALETTE.oakLight);
    fillBox(g, 15, 10, 32, 17, 13, 36, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(g, 119, 10, 32, 121, 13, 36, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(g, 15, 10, 52, 17, 13, 56, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(g, 119, 10, 52, 121, 13, 56, 'metal', PALETTE.brassDeep, 'forged_metal');

    // Rolled parchment campaign scrolls & brass map canister on lower shelf
    if (!isLod1) {
        const scrollRows = [
            { z: 36, y: 16, x0: 32, x1: 62 },
            { z: 42, y: 16, x0: 34, x1: 64 },
            { z: 48, y: 16, x0: 30, x1: 60 },
            { z: 39, y: 20, x0: 35, x1: 61 },
            { z: 45, y: 20, x0: 33, x1: 59 },
        ];
        for (const sc of scrollRows) {
            const midX = Math.floor((sc.x0 + sc.x1) * 0.5);
            for (let x = sc.x0; x <= sc.x1; x++) {
                const isTie = (x === midX || x === midX + 1);
                for (let dy = 0; dy <= 3; dy++) {
                    for (let dz = -1; dz <= 2; dz++) {
                        if ((dy === 0 || dy === 3) && (dz === -1 || dz === 2)) continue;
                        const hex = isTie ? PALETTE.redBanner : ((x === sc.x0 || x === sc.x1) ? PALETTE.parchmentEdge : PALETTE.parchment);
                        setVox(g, x, sc.y + dy, sc.z + dz, 'plaster', hex);
                    }
                }
            }
        }
        for (let x = 74; x <= 104; x++) {
            const isCap = (x <= 77 || x >= 101 || x === 89);
            for (let dy = 0; dy <= 4; dy++) {
                for (let dz = -2; dz <= 2; dz++) {
                    if (Math.abs(dy - 2) + Math.abs(dz) > 3) continue;
                    setVox(
                        g,
                        x,
                        16 + dy,
                        44 + dz,
                        'metal',
                        isCap ? PALETTE.brassGold : PALETTE.oakDeep,
                        isCap ? 'forged_metal' : 'default'
                    );
                }
            }
        }
    }

    // 3. Deep Apron Box & Sand-Tray Floor (y = 35..44)
    fillBox(g, 7, 35, 7, 129, 44, 81, 'timber', PALETTE.oakMid);
    fillBox(g, 6, 35, 6, 130, 36, 82, 'timber', PALETTE.oakDeep);
    for (const [cx0, cx1] of [[6, 12], [124, 130]]) {
        for (const [cz0, cz1] of [[6, 12], [76, 82]]) {
            fillBox(g, cx0, 36, cz0, cx1, 44, cz1, 'metal', PALETTE.brassDeep, 'forged_metal');
        }
    }

    // Front & Back Wargame Token Drawers
    for (const faceZ of [6, 82]) {
        const inward = faceZ === 6 ? 1 : -1;
        for (const [dx0, dx1] of [[24, 58], [78, 112]]) {
            fillBox(g, dx0, 37, faceZ, dx1, 43, faceZ, 'timber', PALETTE.oakDeep);
            fillBox(g, dx0 + 2, 38, faceZ, dx1 - 2, 42, faceZ, 'timber', PALETTE.oakLight);
            const mx = Math.floor((dx0 + dx1) * 0.5);
            fillBox(g, mx - 4, 40, faceZ - inward, mx + 4, 40, faceZ, 'metal', PALETTE.brassGold, 'forged_metal');
            setVox(g, mx - 4, 41, faceZ - inward, 'metal', PALETTE.brassBright, 'forged_metal');
            setVox(g, mx + 4, 41, faceZ - inward, 'metal', PALETTE.brassBright, 'forged_metal');
        }
    }

    // 4. Wide Beveled Tabletop Rim Frame (y = 45..49, X = 4..132, Z = 4..84)
    fillBox(g, ENV_X0, 45, ENV_Z0, ENV_X1, 49, ENV_Z1, 'timber', PALETTE.oakMid);
    fillBox(g, ENV_X0, 48, ENV_Z0, ENV_X1, 49, ENV_Z1, 'timber', PALETTE.oakLight);
    // Outer brass edge inlay band at y = 47
    fillBox(g, ENV_X0, 47, ENV_Z0, ENV_X1, 47, ENV_Z0, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, ENV_X0, 47, ENV_Z1, ENV_X1, 47, ENV_Z1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, ENV_X0, 47, ENV_Z0, ENV_X0, 47, ENV_Z1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, ENV_X1, 47, ENV_Z0, ENV_X1, 47, ENV_Z1, 'metal', PALETTE.brassGold, 'forged_metal');

    // Carve out recessed sand-table basin (X = 14..122, Z = 14..74, y = 45..49)
    g.clearBox(14, 45, 14, 122, 49, 74);
    // Inner brass retaining bevel lip around the basin edge
    fillBox(g, 13, 49, 13, 123, 49, 13, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, 13, 49, 75, 123, 49, 75, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, 13, 49, 13, 13, 49, 75, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, 123, 49, 13, 123, 49, 75, 'metal', PALETTE.brassGold, 'forged_metal');

    // Four Corner Brass Compass-Rose Plates (y = 49)
    const corners = [
        [ENV_X0 + 1, ENV_Z0 + 1, ENV_X0 + 8, ENV_Z0 + 8],
        [ENV_X1 - 8, ENV_Z0 + 1, ENV_X1 - 1, ENV_Z0 + 8],
        [ENV_X0 + 1, ENV_Z1 - 8, ENV_X0 + 8, ENV_Z1 - 1],
        [ENV_X1 - 8, ENV_Z1 - 8, ENV_X1 - 1, ENV_Z1 - 1],
    ];
    for (const [x0, z0, x1, z1] of corners) {
        fillBox(g, x0, 49, z0, x1, 49, z1, 'metal', PALETTE.brassDeep, 'forged_metal');
        const mx = Math.floor((x0 + x1) * 0.5);
        const mz = Math.floor((z0 + z1) * 0.5);
        fillBox(g, mx - 2, 49, mz, mx + 2, 49, mz, 'metal', PALETTE.brassBright, 'forged_metal');
        fillBox(g, mx, 49, mz - 2, mx, 49, mz + 2, 'metal', PALETTE.brassBright, 'forged_metal');
        setVox(g, mx, 50, mz, 'metal', PALETTE.brassGold, 'forged_metal');
    }
}

function buildMiniatureTerrain(g, isLod1) {
    const riverCenterZ = (x) => {
        const t = (x - 14) / 108;
        return 26 + 34 * t + 7 * Math.sin(t * Math.PI * 2.1);
    };

    const terrainH = (x, z) => {
        const rz = riverCenterZ(x);
        const dRiver = Math.abs(z - rz);
        if (dRiver < 3.4) return 45;

        let h = 46.2;
        const dMtn1 = Math.hypot((x - 36) * 0.85, (z - 25) * 1.15);
        if (dMtn1 < 22) h += (1 - dMtn1 / 22) * 14.5;

        const dMtn2 = Math.hypot((x - 58) * 0.9, (z - 22) * 1.25);
        if (dMtn2 < 17) h += (1 - dMtn2 / 17) * 11.0;

        const dCitadel = Math.hypot((x - 99) * 0.9, (z - 29) * 1.0);
        if (dCitadel < 18) h += Math.min(5.0, (1 - dCitadel / 18) * 7.5);

        const dHillSW = Math.hypot((x - 32) * 0.8, (z - 57) * 1.0);
        if (dHillSW < 20) h += (1 - dHillSW / 20) * 5.2;

        const dHillSE = Math.hypot((x - 102) * 0.85, (z - 62) * 1.1);
        if (dHillSE < 16) h += (1 - dHillSE / 16) * 4.2;

        h += 0.65 * Math.sin(x * 0.23) * Math.cos(z * 0.27);

        if (dRiver < 7.0) {
            const blend = (dRiver - 3.4) / 3.6;
            h = 46 + (h - 46) * blend;
        }
        return Math.max(45, Math.min(60, Math.round(h)));
    };

    for (let z = 14; z <= 74; z++) {
        for (let x = 14; x <= 122; x++) {
            const rz = riverCenterZ(x);
            const dRiver = Math.abs(z - rz);
            const topY = terrainH(x, z);

            if (dRiver < 3.4) {
                const isCenter = dRiver < 1.5;
                const isFoam = !isLod1 && Math.abs(Math.sin(x * 0.55 + z * 0.35)) > 0.86;
                const waterHex = isFoam ? PALETTE.riverFoam : (isCenter ? PALETTE.riverDeep : PALETTE.riverMid);
                setVox(g, x, 45, z, 'tile', waterHex);
            } else {
                for (let y = 45; y <= topY; y++) {
                    let surf = 'ashlar';
                    let hex = PALETTE.sandBase;
                    if (y === topY) {
                        if (dRiver < 5.0 && topY <= 47) {
                            surf = 'plaster';
                            hex = PALETTE.sandBank;
                        } else if (topY >= 57) {
                            surf = 'plaster';
                            hex = PALETTE.snowPeak;
                        } else if (topY >= 53) {
                            surf = 'ashlar';
                            hex = PALETTE.rockLight;
                        } else if (topY >= 50 && z < 38 && x < 72) {
                            surf = 'ashlar';
                            hex = PALETTE.rockMid;
                        } else if (topY >= 48) {
                            surf = 'plaster';
                            hex = PALETTE.grassHigh;
                        } else {
                            surf = 'plaster';
                            hex = PALETTE.grassLow;
                        }
                    } else {
                        hex = y >= 50 ? PALETTE.rockDark : PALETTE.sandBase;
                    }
                    setVox(g, x, y, z, surf, hex);
                }
            }
        }
    }

    // Miniature Stone Arch Bridge crossing the central river ford
    const bridgeX = 67;
    const bridgeZ = Math.round(riverCenterZ(bridgeX));
    for (let dz = -5; dz <= 5; dz++) {
        const archY = Math.abs(dz) <= 2 ? 47 : 46;
        for (let dx = -2; dx <= 2; dx++) {
            setVox(g, bridgeX + dx, archY, bridgeZ + dz, 'ashlar', PALETTE.castleStone);
            if (Math.abs(dz) >= 3) {
                setVox(g, bridgeX + dx, 45, bridgeZ + dz, 'ashlar', PALETTE.rockDark);
            }
        }
        setVox(g, bridgeX - 2, archY + 1, bridgeZ + dz, 'ashlar', PALETTE.rockLight);
        setVox(g, bridgeX + 2, archY + 1, bridgeZ + dz, 'ashlar', PALETTE.rockLight);
    }

    // Miniature Stone Frontier Citadel on the Northeast Plateau
    const citBaseY = 50;
    fillBox(g, 93, 46, 23, 105, citBaseY, 35, 'ashlar', PALETTE.rockDark);
    fillBox(g, 94, citBaseY + 1, 24, 104, citBaseY + 4, 34, 'ashlar', PALETTE.castleStone);
    g.clearBox(96, citBaseY + 2, 26, 102, citBaseY + 4, 32);
    fillBox(g, 97, citBaseY + 1, 27, 101, citBaseY + 7, 31, 'ashlar', PALETTE.castleStone);
    fillBox(g, 97, citBaseY + 8, 27, 101, citBaseY + 8, 31, 'tile', PALETTE.castleRoof);
    fillBox(g, 98, citBaseY + 9, 28, 100, citBaseY + 9, 30, 'tile', PALETTE.castleRoof);
    for (const [tx, tz] of [[93, 23], [103, 23], [93, 33], [103, 33]]) {
        fillBox(g, tx, citBaseY + 1, tz, tx + 2, citBaseY + 6, tz + 2, 'ashlar', PALETTE.castleStone);
        setVox(g, tx + 1, citBaseY + 7, tz + 1, 'tile', PALETTE.castleRoof);
    }
    for (let y = citBaseY + 10; y <= citBaseY + 14; y++) {
        setVox(g, 99, y, 29, 'metal', PALETTE.brassGold, 'forged_metal');
    }
    fillBox(g, 100, citBaseY + 12, 29, 103, citBaseY + 14, 29, 'plaster', PALETTE.redBanner);

    // Western Frontier Outpost Fort
    const fortBaseY = 50;
    fillBox(g, 27, 46, 53, 35, fortBaseY, 61, 'ashlar', PALETTE.rockDark);
    fillBox(g, 28, fortBaseY + 1, 54, 34, fortBaseY + 4, 60, 'ashlar', PALETTE.castleStone);
    g.clearBox(30, fortBaseY + 2, 56, 32, fortBaseY + 4, 58);
    fillBox(g, 28, fortBaseY + 5, 54, 30, fortBaseY + 7, 56, 'ashlar', PALETTE.castleStone);
    for (let y = fortBaseY + 8; y <= fortBaseY + 12; y++) {
        setVox(g, 29, y, 55, 'metal', PALETTE.brassGold, 'forged_metal');
    }
    fillBox(g, 30, fortBaseY + 10, 55, 33, fortBaseY + 12, 55, 'plaster', PALETTE.blueBanner);

    // Pure-Voxel Miniature Pine Clusters
    if (!isLod1) {
        const pineSpots = [
            [22, 44], [25, 47], [46, 63], [50, 65],
            [82, 22], [85, 25], [112, 46], [115, 49],
        ];
        for (const [px, pz] of pineSpots) {
            const by = terrainH(px, pz);
            setVox(g, px, by + 1, pz, 'timber', PALETTE.oakDeep);
            fillBox(g, px - 1, by + 2, pz - 1, px + 1, by + 2, pz + 1, 'plaster', PALETTE.pineDark);
            setVox(g, px, by + 3, pz, 'plaster', PALETTE.grassHigh);
            setVox(g, px, by + 4, pz, 'plaster', PALETTE.pineDark);
        }
    }

    // Red & Blue Wargame Regiment Blocks + Miniature Battle Flags
    const pieces = [
        { x: 84, z: 42, color: PALETTE.redBanner, bright: PALETTE.redBright, flag: true },
        { x: 92, z: 50, color: PALETTE.redBanner, bright: PALETTE.redBright, flag: true },
        { x: 78, z: 32, color: PALETTE.redBanner, bright: PALETTE.redBright, flag: false },
        { x: 105, z: 58, color: PALETTE.redBanner, bright: PALETTE.redBright, flag: true },
        { x: 48, z: 46, color: PALETTE.blueBanner, bright: PALETTE.blueBright, flag: true },
        { x: 56, z: 54, color: PALETTE.blueBanner, bright: PALETTE.blueBright, flag: true },
        { x: 40, z: 38, color: PALETTE.blueBanner, bright: PALETTE.blueBright, flag: false },
        { x: 60, z: 64, color: PALETTE.blueBanner, bright: PALETTE.blueBright, flag: true },
    ];
    for (const p of pieces) {
        const by = terrainH(p.x, p.z);
        fillBox(g, p.x - 1, by + 1, p.z - 1, p.x + 1, by + 1, p.z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        fillBox(g, p.x - 1, by + 2, p.z - 1, p.x + 1, by + 3, p.z + 1, 'plaster', p.color);
        setVox(g, p.x, by + 4, p.z, 'plaster', p.bright);
        if (p.flag && !isLod1) {
            for (let dy = 5; dy <= 9; dy++) {
                setVox(g, p.x, by + dy, p.z, 'metal', PALETTE.brassBright, 'forged_metal');
            }
            fillBox(g, p.x + 1, by + 7, p.z, p.x + 3, by + 9, p.z, 'plaster', p.color);
            setVox(g, p.x + 4, by + 8, p.z, 'plaster', p.bright);
        }
    }
}

function buildRimToolsAndMaps(g, isLod1) {
    // 1. Tactical Command Push-Stick along front oak rim
    fillBox(g, 24, 50, 79, 60, 50, 80, 'timber', PALETTE.oakDeep);
    fillBox(g, 22, 50, 79, 24, 51, 80, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, 60, 50, 76, 62, 51, 83, 'metal', PALETTE.brassGold, 'forged_metal');
    if (!isLod1) {
        fillBox(g, 61, 51, 77, 61, 51, 82, 'metal', PALETTE.brassBright, 'forged_metal');
    }

    // 2. Unrolled Parchment Campaign Scroll on front-right rim
    fillBox(g, 78, 50, 76, 108, 50, 83, 'plaster', PALETTE.parchment);
    fillBox(g, 76, 50, 76, 78, 52, 83, 'plaster', PALETTE.parchmentEdge);
    fillBox(g, 108, 50, 76, 110, 52, 83, 'plaster', PALETTE.parchmentEdge);
    if (!isLod1) {
        for (let x = 82; x <= 102; x += 2) {
            const z = 79 + Math.round(Math.sin(x * 0.4));
            setVox(g, x, 50, z, 'plaster', PALETTE.inkDark);
        }
        fillBox(g, 100, 51, 77, 103, 52, 80, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 3. Brass Dividers / Calipers resting on right oak rim
    fillBox(g, 127, 50, 36, 129, 51, 38, 'metal', PALETTE.brassBright, 'forged_metal');
    for (let i = 0; i <= 14; i++) {
        const z = 39 + i;
        const spread = Math.round(i * 0.22);
        const hex = i >= 12 ? PALETTE.ironMid : PALETTE.brassGold;
        setVox(g, 128 - spread, 50, z, 'metal', hex, 'forged_metal');
        setVox(g, 128 + spread, 50, z, 'metal', hex, 'forged_metal');
    }

    // 4. Rolled Map Scroll on left oak rim
    if (!isLod1) {
        for (let z = 34; z <= 56; z++) {
            const isRibbon = (z === 45 || z === 46);
            fillBox(g, 7, 50, z, 10, 52, z, 'plaster', isRibbon ? PALETTE.redBanner : PALETTE.parchment);
        }
    }
}

function buildCompassPedestal(g) {
    fillCylY(g, COMPASS_X, COMPASS_Z, 50, 51, 4.2, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillCylY(g, COMPASS_X, COMPASS_Z, 52, 53, 3.3, 'metal', PALETTE.brassGold, 'forged_metal');
    fillCylY(g, COMPASS_X, COMPASS_Z, 54, 54, 3.6, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(g, COMPASS_X, 54, COMPASS_Z - 3, 'plaster', PALETTE.redBanner);
    fillBox(g, COMPASS_X, 55, COMPASS_Z, COMPASS_X, 56, COMPASS_Z, 'metal', PALETTE.brassBright, 'forged_metal');
}

function buildTwinTacticalLamps(g, isLod1) {
    const lampCoords = [
        [10, 10],
        [126, 10],
    ];
    for (const [lx, lz] of lampCoords) {
        fillCylY(g, lx, lz, 50, 51, 3.6, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillCylY(g, lx, lz, 52, 52, 2.5, 'metal', PALETTE.brassGold, 'forged_metal');
        fillBox(g, lx - 1, 53, lz - 1, lx + 1, 57, lz + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        fillBox(g, lx - 2, 58, lz - 2, lx + 2, 59, lz + 2, 'metal', PALETTE.brassDeep, 'forged_metal');

        for (const dx of [-3, 3]) {
            for (const dz of [-3, 3]) {
                fillBox(g, lx + dx, 59, lz + dz, lx + dx, 65, lz + dz, 'metal', PALETTE.brassGold, 'forged_metal');
            }
        }
        fillBox(g, lx - 3, 59, lz - 3, lx + 3, 59, lz + 3, 'metal', PALETTE.brassDeep, 'forged_metal');

        // Warm 5x5x5 emissive core clearly visible from front, back, and both sides
        fillBox(g, lx - 2, 60, lz - 2, lx + 2, 64, lz + 2, 'plaster', PALETTE.amberGlow, 'emissive_glow');
        if (!isLod1) {
            fillBox(g, lx - 1, 61, lz - 1, lx + 1, 63, lz + 1, 'plaster', PALETTE.bulbCore, 'emissive_glow');
        }

        fillBox(g, lx - 4, 65, lz - 4, lx + 4, 66, lz + 4, 'metal', PALETTE.brassGold, 'forged_metal');
        fillBox(g, lx - 4, 67, lz - 4, lx + 4, 67, lz + 4, 'tile', PALETTE.lampShade);
        fillBox(g, lx - 3, 68, lz - 3, lx + 3, 68, lz + 3, 'tile', PALETTE.lampShadeRim);
        fillBox(g, lx - 2, 69, lz - 2, lx + 2, 69, lz + 2, 'tile', PALETTE.lampShade);
        fillBox(g, lx - 1, 70, lz - 1, lx + 1, 70, lz + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        setVox(g, lx, 71, lz, 'metal', PALETTE.brassBright, 'forged_metal');
    }
}

function buildCompassVaneGrid() {
    // Centered odd grid (13x11x13, center = 6,6) so buildCraftAssetHandle auto-centering has ZERO offset
    const sg = new VoxelCraftGrid(13, 11, 13, { voxelSizeMeters: VS });
    const C = 6;

    // Central brass hub (y = 0..9)
    fillBox(sg, C - 1, 0, C - 1, C + 1, 2, C + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(sg, C, 3, C, C, 8, C, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(sg, C, 9, C, 'metal', PALETTE.brassGold, 'forged_metal');

    // Long cardinal compass needle along Z (symmetric extent Z = 0..12)
    fillBox(sg, C, 2, 1, C, 3, 11, 'metal', PALETTE.brassBright, 'forged_metal');
    fillBox(sg, C - 1, 2, 2, C + 1, 3, 2, 'plaster', PALETTE.redBright);
    setVox(sg, C, 2, 0, 'plaster', PALETTE.redBanner);
    setVox(sg, C, 3, 0, 'plaster', PALETTE.redBright);
    fillBox(sg, C, 2, 9, C, 6, 12, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(sg, C, 3, 10, C, 5, 11, 'plaster', PALETTE.blueBright);

    // East-West crossarm with brass balancing spheres (symmetric extent X = 1..11)
    fillBox(sg, 2, 2, C, 10, 2, C, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(sg, 1, 1, C - 1, 2, 3, C + 1, 'metal', PALETTE.brassBright, 'forged_metal');
    fillBox(sg, 10, 1, C - 1, 11, 3, C + 1, 'metal', PALETTE.brassBright, 'forged_metal');

    // Upper miniature armillary arch ring (y = 5..8)
    for (let dx = -3; dx <= 3; dx++) {
        setVox(sg, C + dx, 8, C, 'metal', PALETTE.brassGold, 'forged_metal');
    }
    fillBox(sg, C - 3, 5, C, C - 3, 7, C, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(sg, C + 3, 5, C, C + 3, 7, C, 'metal', PALETTE.brassGold, 'forged_metal');

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.36,
        metalness: 0.80,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        if (shiftY !== 0) {
            const pos = buf.positions;
            if (pos) {
                for (let i = 1; i < pos.length; i += 3) {
                    pos[i] += shiftY;
                }
            }
            if (buf.bounds?.min && buf.bounds?.max) {
                buf.bounds.min.y = +(buf.bounds.min.y + shiftY).toFixed(5);
                buf.bounds.max.y = +(buf.bounds.max.y + shiftY).toFixed(5);
            }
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
    buildTableStructure(g, isLod1);
    buildMiniatureTerrain(g, isLod1);
    buildRimToolsAndMaps(g, isLod1);
    buildCompassPedestal(g);
    buildTwinTacticalLamps(g, isLod1);

    const vaneGrid = buildCompassVaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(vaneGrid, COMPASS_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.52,
        metalness: 0.48,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachKineticChild(
        handle,
        COMPASS_NODE,
        vaneGrid,
        [wx(COMPASS_X), wy(COMPASS_PIVOT_Y), wz(COMPASS_Z)],
        0,
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
