/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_attire_turntable_dais.js
 * Phase 5 (Wave P5B23) Hub Social Exhibit Furnishing Upgrade:
 * `c9_exh_attire_turntable_dais` (礼服试衣座 / Ceremonial Attire Turntable Dais).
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

export const entryId = 'c9_exh_attire_turntable_dais';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_attire_turntable_dais',
    name: '礼服试衣座',
    nameEn: 'Ceremonial Attire Turntable Dais',
    lore: '双阶圆形大理石镶金红绒试衣展示台，台心黄铜转盘托举身着深蓝金绣王室礼服与绯红披风的旋转展示人台，后侧立三折镶金雕花穿衣镜屏风，台沿四向嵌入暖光黄铜地脚舞台射灯，昼夜皆显华贵典雅。',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    actionId: 'inspect_ceremonial_attire',
    tags: Object.freeze(['furnishing', 'hub_social', 'exhibit', 'attire_dais', 'display_stand', 'c9']),
});

const VS = 0.025;
const GRID_W = 88;
const GRID_H = 96;
const GRID_D = 88;

// Exact occupied footprint envelope: X = 6..81 (1.90m), Z = 6..81 (1.90m)
const ENV_X0 = 6;
const ENV_X1 = 81;
const ENV_Z0 = 6;
const ENV_Z1 = 81;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 44.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 44.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const TURNTABLE_NODE = 'attire_turntable_mannequin';

const PALETTE = Object.freeze({
    marbleCream: 0xf0ece2,
    marbleVein: 0xd6cfc2,
    marbleDark: 0xb5ada0,
    crimsonVelvet: 0x8f1926,
    crimsonBright: 0xb32434,
    crimsonDeep: 0x5e0e18,
    goldBright: 0xf0c954,
    goldMid: 0xd4a438,
    brassDark: 0x8c6320,
    walnutDark: 0x42291a,
    walnutMid: 0x633f28,
    mahoganyBack: 0x4f241f,
    royalNavyDeep: 0x112042,
    royalNavyMid: 0x1b3466,
    royalBlueBright: 0x284e94,
    goldEmbroidery: 0xf0c752,
    ivoryLace: 0xf6f0e2,
    rubyBrooch: 0xc92038,
    sashCrimson: 0x9e1b2c,
    mannequinLinen: 0xe2d2b5,
    mirrorSilver: 0xc8dce6,
    mirrorHighlight: 0xe4f1f7,
    mirrorDepth: 0x9ab8c7,
    amberCore: 0xffe48a,
    amberWarm: 0xffba42,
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
    shortName: 'attire_turntable_dais',
    name: '礼服试衣座',
    nameEn: 'Ceremonial Attire Turntable Dais',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.95, y: 0, z: -0.95 }),
        max: Object.freeze({ x: 0.95, y: 2.25, z: 0.95 }),
    }),
    signals: Object.freeze(['exhibit', 'station', 'light']),
});

export const furnishingMeta = Object.freeze({
    role: 'display_stand',
    functionalSlotType: 'display_shelf',
    interactionType: 'inspect_ceremonial_attire',
    wallAffinity: false,
    footprintW: 2,
    footprintD: 2,
    lightRadiusM: 4.8,
    surfaceTopY: wy(14),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(44), z: wz(44), hx: 0.56, hz: 0.56 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_c9_exh_attire_dais_front',
            '前侧鉴赏王室礼服工位',
            [wx(44), 0, wz(96)],
            [wx(44), wy(16), wz(78)],
            [wx(44), 0, wz(100)],
        ),
        makeSocket(
            'sock_c9_exh_attire_dais_turntable',
            '台心黄铜旋转展示人台',
            [wx(44), 0, wz(92)],
            [wx(44), wy(36), wz(60)],
            [wx(44), 0, wz(96)],
            TURNTABLE_NODE,
        ),
        makeSocket(
            'sock_c9_exh_attire_dais_spotlights',
            '台沿四向黄铜地脚舞台射灯',
            [wx(66), 0, wz(86)],
            [wx(66), wy(12), wz(66)],
            [wx(66), 0, wz(90)],
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: TURNTABLE_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.45,
        phase: 0,
        pivot: Object.freeze([wx(43.5), wy(14), wz(43.5)]),
        label: '旋转黄铜转盘与王室礼服人台',
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'attire_fitting_station',
            kind: 'station',
            domain: 'tailoring',
            socket: 'sock_c9_exh_attire_dais_front',
            at: Object.freeze([wx(43.5), wy(16), wz(43.5)]),
        }),
        Object.freeze({
            id: 'attire_dais_platter_surface',
            kind: 'surface',
            socket: 'sock_c9_exh_attire_dais_front',
            at: Object.freeze([wx(43.5), wy(14), wz(43.5)]),
            clearanceM: Object.freeze([0.85, 1.8, 0.85]),
            accepts: Object.freeze(['ceremonial_gown', 'cloak', 'tiara', 'jewelry_box']),
        }),
        Object.freeze({
            id: 'attire_turntable_control',
            kind: 'control',
            node: TURNTABLE_NODE,
            socket: 'sock_c9_exh_attire_dais_turntable',
            at: Object.freeze([wx(43.5), wy(16), wz(43.5)]),
        }),
        Object.freeze({
            id: 'dais_stage_spotlights_light',
            kind: 'light',
            socket: 'sock_c9_exh_attire_dais_spotlights',
            at: Object.freeze([wx(66), wy(11), wz(66)]),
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
// KINETIC CHILD: ROTATING BRASS TURNTABLE & ROYAL BLUE-GOLD GOWN MANNEQUIN
// =============================================================================

function buildTurntableMannequinGrid() {
    // 32 x 70 x 32 centered at (15.5, 15.5); localMinY === 0 (zero double-offset!)
    const pw = 32;
    const ph = 70;
    const pd = 32;
    const pg = new VoxelCraftGrid(pw, ph, pd, { voxelSizeMeters: VS });
    const cx = 15.5;
    const cz = 15.5;

    // 1. Rotating Circular Brass Turntable Platter (y = 0..3, r = 14.5)
    for (let z = 0; z < pd; z++) {
        for (let x = 0; x < pw; x++) {
            const dx = x - cx;
            const dz = z - cz;
            const r = Math.hypot(dx, dz);
            if (r <= 14.5) {
                setCell(pg, x, 0, z, 'metal', PALETTE.brassDark);
                setCell(pg, x, 1, z, 'metal', r >= 13.0 ? PALETTE.goldBright : PALETTE.goldMid);
                setCell(pg, x, 2, z, 'metal', r >= 12.2 ? PALETTE.goldBright : PALETTE.brassDark);
                if (r <= 12.2) {
                    // Plush crimson velvet turntable center carpet with golden compass rays
                    const isRay = Math.abs(dx) <= 0.8 || Math.abs(dz) <= 0.8;
                    setCell(pg, x, 3, z, isRay ? 'metal' : 'silk', isRay ? PALETTE.goldBright : PALETTE.crimsonVelvet);
                } else if (r <= 13.8) {
                    setCell(pg, x, 3, z, 'metal', PALETTE.goldMid);
                }
            }
        }
    }

    // 2. Central Fluted Brass Mannequin Stand Base (y = 4..8)
    fillCylinderY(pg, cx, 4, 5, cz, 4.5, 'metal', PALETTE.brassDark);
    fillCylinderY(pg, cx, 6, 8, cz, 2.2, 'metal', PALETTE.goldMid);

    // 3. Voluminous Pleated Royal Deep-Blue & Gold-Embroidered Ballgown Skirt (y = 6..38)
    for (let y = 6; y <= 38; y++) {
        const t = (y - 6) / 32; // 0 at hem, 1 at waist
        // Bell-curve couture flare: wide at bottom, cinched gracefully at waist
        const baseR = 4.6 + 8.6 * Math.pow(1 - t, 1.35);
        for (let z = 1; z < pd - 1; z++) {
            for (let x = 1; x < pw - 1; x++) {
                const dx = x - cx;
                const dz = z - cz;
                const r = Math.hypot(dx, dz);
                const ang = Math.atan2(dz, dx);
                // Sculpted radial gown pleats
                const pleat = Math.sin(ang * 10) * (0.9 * (1 - t));
                const effR = baseR + pleat;
                if (r <= effR && r >= Math.max(0, effR - 2.6)) {
                    // Front inverted-V ivory lace underskirt split (+Z face)
                    const frontSplitHalf = Math.max(0, (1 - t) * 4.2);
                    const isFrontSplit = dz > 0 && Math.abs(dx) <= frontSplitHalf;
                    // Gold embroidery trim along hem (y = 6..8) and front split edges
                    const isHemGold = y <= 8 && r >= effR - 1.5;
                    const isSplitGold = dz > 0 && Math.abs(Math.abs(dx) - frontSplitHalf) <= 1.0 && frontSplitHalf > 0.6;
                    const isMidGoldScroll = y >= 15 && y <= 17 && Math.sin(ang * 10) > 0.35;

                    if (isHemGold || isSplitGold || isMidGoldScroll) {
                        setCell(pg, x, y, z, 'metal', PALETTE.goldEmbroidery);
                    } else if (isFrontSplit) {
                        setCell(pg, x, y, z, 'silk', PALETTE.ivoryLace);
                    } else {
                        const pleatShade = Math.sin(ang * 10);
                        const blueHex = pleatShade > 0.35
                            ? PALETTE.royalBlueBright
                            : (pleatShade < -0.35 ? PALETTE.royalNavyDeep : PALETTE.royalNavyMid);
                        setCell(pg, x, y, z, 'silk', blueHex);
                    }
                } else if (y === 6 && r < effR - 2.6 && r <= 9.5) {
                    // Solid structural gown inner core at base for clean grounding
                    setCell(pg, x, y, z, 'silk', PALETTE.royalNavyDeep);
                }
            }
        }
    }

    // 4. Crimson Silk Waist Sash & Sculpted Rear Bow Ribbon (y = 37..40)
    fillCylinderY(pg, cx, 37, 39, cz, 5.2, 'silk', PALETTE.sashCrimson);
    fillCylinderY(pg, cx, 38, 38, cz, 5.4, 'metal', PALETTE.goldEmbroidery);
    // Front ruby waist clasp (+Z)
    fillBox(pg, 15, 37, 20, 16, 39, 21, 'metal', PALETTE.goldBright);
    setCell(pg, 15, 38, 21, 'glaze', PALETTE.rubyBrooch, 'glaze');
    setCell(pg, 16, 38, 21, 'glaze', PALETTE.rubyBrooch, 'glaze');

    // 5. Tailored Royal Corset Bodice & Puffed Shoulders (y = 40..56)
    for (let y = 40; y <= 55; y++) {
        const t = (y - 40) / 15;
        const rx = 4.6 + t * 2.2;
        const rz = 3.8 + t * 1.0;
        for (let z = 10; z <= 21; z++) {
            for (let x = 8; x <= 23; x++) {
                const nx = (x - cx) / rx;
                const nz = (z - cz) / rz;
                if (nx * nx + nz * nz <= 1.0) {
                    const isCenterGold = z >= 18 && Math.abs(x - cx) <= 1.1;
                    const isCollarLace = y >= 53 && z >= 16;
                    if (isCollarLace) {
                        setCell(pg, x, y, z, 'silk', PALETTE.ivoryLace);
                    } else if (isCenterGold) {
                        setCell(pg, x, y, z, 'metal', PALETTE.goldEmbroidery);
                    } else {
                        setCell(pg, x, y, z, 'silk', (y % 3 === 0) ? PALETTE.royalBlueBright : PALETTE.royalNavyMid);
                    }
                }
            }
        }
    }
    // Puffed royal velvet sleeves on left & right shoulders (y = 48..55)
    fillCylinderY(pg, 8.5, 49, 54, cz, 2.8, 'silk', PALETTE.royalBlueBright);
    fillCylinderY(pg, 22.5, 49, 54, cz, 2.8, 'silk', PALETTE.royalBlueBright);
    fillCylinderY(pg, 8.5, 48, 48, cz, 2.2, 'metal', PALETTE.goldEmbroidery);
    fillCylinderY(pg, 22.5, 48, 48, cz, 2.2, 'metal', PALETTE.goldEmbroidery);
    // Ruby & gold chest brooch on front bodice (+Z)
    fillBox(pg, 14, 50, 20, 17, 52, 21, 'metal', PALETTE.goldBright);
    fillBox(pg, 15, 51, 21, 16, 51, 21, 'glaze', PALETTE.rubyBrooch, 'glaze');

    // 6. Sweeping Regal Crimson-Lined Royal Cape cascading down the rear (-Z, y = 16..54)
    for (let y = 16; y <= 54; y++) {
        const t = (y - 16) / 38;
        const halfW = Math.round(9.5 - t * 3.5);
        const zCape = Math.round(4 + t * 6.5);
        for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
            const isEdge = x <= Math.round(cx - halfW) + 1 || x >= Math.round(cx + halfW) - 1 || y <= 18;
            // Outer royal-blue cape back (-Z face)
            setCell(pg, x, y, zCape, isEdge ? 'metal' : 'silk', isEdge ? PALETTE.goldEmbroidery : PALETTE.royalNavyDeep);
            // Rich crimson silk inner lining (+Z face of cape)
            setCell(pg, x, y, zCape + 1, 'silk', PALETTE.crimsonBright);
        }
    }

    // 7. Tailor's Linen Neck Form & Golden Royal Tiara Finial (y = 56..69)
    fillCylinderY(pg, cx, 56, 61, cz, 2.6, 'fur', PALETTE.mannequinLinen);
    fillCylinderY(pg, cx, 62, 64, cz, 3.0, 'metal', PALETTE.goldMid);
    // Crown tiara spikes & ruby jewel on top (y = 65..69)
    for (let a = 0; a < 6; a++) {
        const rad = (a / 6) * Math.PI * 2;
        const tx = Math.round(cx + Math.cos(rad) * 2.4);
        const tz = Math.round(cz + Math.sin(rad) * 2.4);
        fillBox(pg, tx, 65, tz, tx, 67, tz, 'metal', PALETTE.goldBright);
    }
    fillBox(pg, 15, 65, 15, 16, 69, 16, 'metal', PALETTE.goldBright);
    setCell(pg, 15, 66, 18, 'glaze', PALETTE.rubyBrooch, 'glaze');
    setCell(pg, 16, 66, 18, 'glaze', PALETTE.rubyBrooch, 'glaze');

    return pg;
}

function attachRotatingTurntableChild(parentHandle, nodeName, subGrid, worldPivot, pivotVoxelX, pivotVoxelZ, lodLevel) {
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
        metalness: 0.35,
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
// REUSABLE STAGE SPOTLIGHT & MIRROR SCREEN SCULPTORS
// =============================================================================

function sculptBrassSpotlight(g, cx, yBase, cz) {
    // Grounded brass stage footlight housing on lower marble tier (yBase..yBase+5)
    fillCylinderY(g, cx, yBase, yBase + 1, cz, 3.2, 'metal', PALETTE.brassDark);
    fillBox(g, cx - 2, yBase + 1, cz - 2, cx + 2, yBase + 2, cz + 2, 'metal', PALETTE.goldMid);
    // 3x3x3 solid emissive_glow warm golden stage spotlight core (yBase+2..yBase+4)
    fillEmissiveBox(g, cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 4, cz + 1, PALETTE.amberCore, PALETTE.amberWarm, 'emissive_glow');
    // Four slender brass corner guard posts around lamp core (open 360°!)
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        fillBox(g, cx + dx, yBase + 2, cz + dz, cx + dx, yBase + 5, cz + dz, 'metal', PALETTE.brassDark);
    }
    // Gilded brass top rim bezel with open center so beam shines up onto the gown!
    fillBox(g, cx - 2, yBase + 5, cz - 2, cx + 2, yBase + 5, cz - 2, 'metal', PALETTE.goldBright);
    fillBox(g, cx - 2, yBase + 5, cz + 2, cx + 2, yBase + 5, cz + 2, 'metal', PALETTE.goldBright);
    fillBox(g, cx - 2, yBase + 5, cz - 2, cx - 2, yBase + 5, cz + 2, 'metal', PALETTE.goldBright);
    fillBox(g, cx + 2, yBase + 5, cz - 2, cx + 2, yBase + 5, cz + 2, 'metal', PALETTE.goldBright);
}

// =============================================================================
// MAIN DAIS & THREE-FOLD GILDED DRESSING MIRROR SCREEN BUILDER
// =============================================================================

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    const CX = 43.5;
    const CZ = 43.5;

    // -------------------------------------------------------------------------
    // 1. TWO-TIER CIRCULAR MARBLE, GOLD-INLAID & CRIMSON-VELVET FITTING DAIS (y = 0..14)
    // -------------------------------------------------------------------------
    // Tier 1: Lower Circular Marble & Velvet Dais (y = 0..7, R = 37.5, hitting ENV_X0=6..ENV_X1=81, ENV_Z0=6..ENV_Z1=81!)
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const dx = x - CX;
            const dz = z - CZ;
            const r = Math.hypot(dx, dz);
            if (r <= 37.8) {
                const isOuter = r >= 35.6;
                const vein = ((x * 3 + z * 5) % 13 === 0) ? PALETTE.marbleVein : PALETTE.marbleCream;
                for (let y = 0; y <= 6; y++) {
                    if (y === 0) {
                        setCell(g, x, y, z, 'ashlar', PALETTE.marbleDark);
                    } else if (isOuter && (y === 1 || y === 6)) {
                        setCell(g, x, y, z, 'metal', PALETTE.goldMid);
                    } else {
                        setCell(g, x, y, z, 'ashlar', vein);
                    }
                }
                // Top surface of Tier 1 (y = 7): marble rim + inlaid gold ring + crimson velvet carpet
                if (r >= 35.2) {
                    setCell(g, x, 7, z, 'ashlar', PALETTE.marbleCream);
                } else if (r >= 33.8) {
                    setCell(g, x, 7, z, 'metal', PALETTE.goldBright);
                } else {
                    const velTone = ((x + z) % 7 === 0) ? PALETTE.crimsonBright : PALETTE.crimsonVelvet;
                    setCell(g, x, 7, z, 'silk', velTone);
                }
            }
        }
    }

    // Tier 2: Upper Circular Marble & Velvet Fitting Platform (y = 8..13, R = 26.5)
    for (let z = 16; z <= 71; z++) {
        for (let x = 16; x <= 71; x++) {
            const dx = x - CX;
            const dz = z - CZ;
            const r = Math.hypot(dx, dz);
            if (r <= 26.5) {
                const isOuter = r >= 24.6;
                const vein = ((x * 5 + z * 3) % 11 === 0) ? PALETTE.marbleVein : PALETTE.marbleCream;
                for (let y = 8; y <= 12; y++) {
                    if (isOuter && (y === 8 || y === 12)) {
                        setCell(g, x, y, z, 'metal', PALETTE.goldBright);
                    } else if (isOuter && Math.round(Math.atan2(dz, dx) * 12) % 2 === 0) {
                        setCell(g, x, y, z, 'ashlar', PALETTE.marbleVein);
                    } else {
                        setCell(g, x, y, z, 'ashlar', vein);
                    }
                }
                // Upper velvet platform deck (y = 13) + exposed brass bearing ring around center turntable
                if (r >= 24.4) {
                    setCell(g, x, 13, z, 'metal', PALETTE.goldMid);
                } else if (r <= 16.5 && r >= 14.5) {
                    setCell(g, x, 13, z, 'metal', PALETTE.brassDark);
                    setCell(g, x, 14, z, 'metal', PALETTE.goldBright);
                } else {
                    setCell(g, x, 13, z, 'silk', PALETTE.crimsonVelvet);
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // 2. FOUR-WAY RECESSED BRASS STAGE FLOOR SPOTLIGHTS (4 QUADRANTS, 360° NIGHT GLOW!)
    // -------------------------------------------------------------------------
    const spotlights = [
        [22, 22], // Rear-Left
        [65, 22], // Rear-Right
        [22, 65], // Front-Left
        [65, 65], // Front-Right
    ];
    for (const [sx, sz] of spotlights) {
        sculptBrassSpotlight(g, sx, 8, sz);
    }

    // -------------------------------------------------------------------------
    // 3. REAR THREE-FOLD GILDED CARVED DRESSING MIRROR SCREEN (y = 14..90, REAR -Z ARC)
    // -------------------------------------------------------------------------
    // 3a. Center Tall Arched Gilded Mirror Panel (x = 32..55, z = 19..22, y = 14..84)
    // Heavy gilded walnut base foot resting cleanly on Tier 2 deck (y = 14..17)
    fillBox(g, 31, 14, 18, 56, 17, 23, 'timber', PALETTE.walnutDark);
    fillBox(g, 32, 16, 18, 55, 17, 23, 'metal', PALETTE.goldMid);

    // Carved gilded frame pillars & lower wainscot dado (y = 18..82)
    fillBox(g, 32, 18, 19, 34, 82, 22, 'metal', PALETTE.goldMid);
    fillBox(g, 53, 18, 19, 55, 82, 22, 'metal', PALETTE.goldMid);
    fillBox(g, 33, 20, 22, 33, 80, 22, 'metal', PALETTE.goldBright);
    fillBox(g, 54, 20, 22, 54, 80, 22, 'metal', PALETTE.goldBright);
    // Top gilded cornice arch & lower rail
    fillBox(g, 32, 18, 19, 55, 23, 22, 'timber', PALETTE.mahoganyBack);
    fillBox(g, 33, 22, 22, 54, 23, 22, 'metal', PALETTE.goldBright);
    fillBox(g, 32, 79, 19, 55, 83, 22, 'metal', PALETTE.goldMid);
    fillBox(g, 33, 80, 22, 54, 81, 22, 'metal', PALETTE.goldBright);

    // Rear ornate mahogany & gold wainscot backing (z = 19..20) + silvered mirror surface (z = 21)
    for (let y = 24; y <= 78; y++) {
        for (let x = 35; x <= 52; x++) {
            // Back (-Z) luxury mahogany panel with gold inner trim
            const isBackGold = x === 37 || x === 50 || y === 27 || y === 75 || y === 51;
            setCell(g, x, y, 19, isBackGold ? 'metal' : 'timber', isBackGold ? PALETTE.goldMid : PALETTE.mahoganyBack);
            setCell(g, x, y, 20, 'timber', PALETTE.walnutDark);
            // Front (+Z) beveled silvered mirror face with diagonal specular reflection streaks
            const diag = (x + y) % 14;
            const mHex = (diag === 0 || diag === 1)
                ? PALETTE.mirrorHighlight
                : (x <= 36 || x >= 51 || y <= 25 || y >= 77 ? PALETTE.mirrorDepth : PALETTE.mirrorSilver);
            setCell(g, x, y, 21, 'glaze', mHex, 'glass');
        }
    }

    // Royal Gilded Scrollwork Crown Pediment atop center mirror (y = 83..90)
    fillBox(g, 36, 83, 19, 51, 85, 22, 'metal', PALETTE.goldMid);
    fillBox(g, 39, 86, 19, 48, 87, 22, 'metal', PALETTE.goldBright);
    fillBox(g, 42, 88, 20, 45, 90, 22, 'metal', PALETTE.goldBright);
    fillBox(g, 43, 85, 22, 44, 87, 22, 'glaze', PALETTE.rubyBrooch, 'glaze');

    // 3b. Left & Right Angled Folding Wing Mirror Panels (connecting seamlessly to center frame!)
    // Each wing steps outward by 12 columns along X and forward by 7 rows along +Z (~30 deg inward angle)
    for (const side of [-1, 1]) {
        // Heavy brass hinges linking wing to center frame
        const hingeX = side === -1 ? 31 : 56;
        fillBox(g, hingeX, 26, 20, hingeX, 30, 22, 'metal', PALETTE.goldBright);
        fillBox(g, hingeX, 66, 20, hingeX, 70, 22, 'metal', PALETTE.goldBright);

        for (let step = 0; step <= 13; step++) {
            const wxCol = side === -1 ? (31 - step) : (56 + step);
            const wzCol = 20 + Math.floor(step * 0.58);
            const isFrameCol = step <= 1 || step >= 12;

            // Grounded wing foot reaching Tier 1 / Tier 2 deck (y = 8..17)
            const footY0 = Math.hypot(wxCol - CX, wzCol - CZ) <= 26.2 ? 14 : 8;
            fillBox(g, wxCol, footY0, wzCol - 1, wxCol, 17, wzCol + 1, 'timber', PALETTE.walnutDark);
            fillBox(g, wxCol, 16, wzCol, wxCol, 17, wzCol + 1, 'metal', PALETTE.goldMid);

            for (let y = 18; y <= 76; y++) {
                const isFrameRow = y <= 22 || y >= 73;
                if (isFrameCol || isFrameRow) {
                    fillBox(g, wxCol, y, wzCol - 1, wxCol, y, wzCol + 1, 'metal', (y === 75 || step === 13) ? PALETTE.goldBright : PALETTE.goldMid);
                } else {
                    // Back mahogany panel (-Z) + front silvered mirror (+Z)
                    setCell(g, wxCol, y, wzCol - 1, 'timber', PALETTE.mahoganyBack);
                    setCell(g, wxCol, y, wzCol, 'timber', PALETTE.walnutDark);
                    const diag = (step + y) % 12;
                    const mHex = (diag === 0 || diag === 1) ? PALETTE.mirrorHighlight : PALETTE.mirrorSilver;
                    setCell(g, wxCol, y, wzCol + 1, 'glaze', mHex, 'glass');
                }
            }
            // Small gilded scroll finial atop each wing center
            if (step >= 5 && step <= 8) {
                fillBox(g, wxCol, 77, wzCol, wxCol, 79, wzCol + 1, 'metal', PALETTE.goldBright);
            }
        }
    }

    // -------------------------------------------------------------------------
    // 4. FRONT EXHIBIT LECTERN & VELVET TIARA ACCESSORY CUSHION (y = 8..25, +Z FOREGROUND)
    // -------------------------------------------------------------------------
    // Front-Right Slanted Brass Exhibit Nameplate Lectern (x = 52..58, z = 69..74, y = 8..24)
    fillCylinderY(g, 55, 8, 9, 71.5, 2.5, 'metal', PALETTE.brassDark);
    fillBox(g, 54, 10, 71, 55, 21, 72, 'metal', PALETTE.goldMid);
    fillBox(g, 52, 21, 70, 58, 24, 73, 'metal', PALETTE.goldBright);
    fillBox(g, 53, 22, 73, 57, 23, 73, 'silk', PALETTE.ivoryLace, 'fabric');

    // Front-Left Velvet Display Cushion with Silver-Gold Diadem & White Silk Gloves (x = 29..36, z = 68..74, y = 8..16)
    fillBox(g, 29, 8, 69, 36, 12, 74, 'timber', PALETTE.walnutDark);
    fillBox(g, 29, 12, 69, 36, 13, 74, 'metal', PALETTE.goldMid);
    fillBox(g, 30, 14, 70, 35, 15, 73, 'silk', PALETTE.crimsonBright);
    // Tiny golden diadem resting on cushion
    fillBox(g, 31, 16, 71, 34, 16, 72, 'metal', PALETTE.goldBright);
    setCell(g, 32, 17, 72, 'glaze', PALETTE.rubyBrooch, 'glaze');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const mannequinGrid = buildTurntableMannequinGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(mannequinGrid, TURNTABLE_NODE);

    // Center mirror translucent specular pane + 4 warm stage spotlight glass lenses
    const glassPanes = [
        {
            position: [wx(43.5), wy(51), wz(21.6)],
            size: [Number((18 * VS).toFixed(4)), Number((54 * VS).toFixed(4))],
            rotation: [0, 0, 0],
            tint: 0xdff2fa,
            opacity: 0.24,
        },
        {
            position: [wx(22), wy(11.5), wz(22)],
            size: [Number((3.4 * VS).toFixed(4)), Number((3.4 * VS).toFixed(4))],
            rotation: [-Math.PI * 0.5, 0, 0],
            tint: 0xffe8a6,
            opacity: 0.36,
        },
        {
            position: [wx(65), wy(11.5), wz(22)],
            size: [Number((3.4 * VS).toFixed(4)), Number((3.4 * VS).toFixed(4))],
            rotation: [-Math.PI * 0.5, 0, 0],
            tint: 0xffe8a6,
            opacity: 0.36,
        },
        {
            position: [wx(22), wy(11.5), wz(65)],
            size: [Number((3.4 * VS).toFixed(4)), Number((3.4 * VS).toFixed(4))],
            rotation: [-Math.PI * 0.5, 0, 0],
            tint: 0xffe8a6,
            opacity: 0.36,
        },
        {
            position: [wx(65), wy(11.5), wz(65)],
            size: [Number((3.4 * VS).toFixed(4)), Number((3.4 * VS).toFixed(4))],
            rotation: [-Math.PI * 0.5, 0, 0],
            tint: 0xffe8a6,
            opacity: 0.36,
        },
    ];

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.52,
        metalness: 0.36,
        groundOffsetY: 0,
        glassPanes,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Rotating brass turntable platter + royal gown mannequin centered at (43.5, 14, 43.5)
    attachRotatingTurntableChild(handle, TURNTABLE_NODE, mannequinGrid, [wx(43.5), wy(14), wz(43.5)], 15.5, 15.5, lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
