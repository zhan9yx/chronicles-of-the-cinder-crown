/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p5f_geothermal_slag_brazier_lamp.js
 * Phase 5 (Wave P5B10) Copperanvil Culture Fixture Upgrade:
 * `c3_ca_furn_geothermal_slag_brazier_lamp` (地热熔渣黄铜栅格暖炉灯柱 / Geothermal Slag Brass-Grille Brazier Lamp Pillar).
 * Pack: `pack_c3_culture_commonwealth_copperanvil`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_ca_furn_geothermal_slag_brazier_lamp';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c3_ca_furn_geothermal_slag_brazier_lamp',
    name: '地热熔渣黄铜栅格暖炉灯柱',
    nameEn: 'Geothermal Slag Brass-Grille Brazier Lamp Pillar',
    lore: '黑玄武岩八角矮人符文重型基座托举铆接红铜导热管柱身与镂空黄铜栅格火盆腔，腔内盛放炽热地热熔渣矿块，顶部伞形散热铜罩与侧置风门手轮可随心调温照明。',
    category: 'furnishing',
    functionalSlotType: 'lighting',
    actionId: 'stoke_geothermal_brazier_valve',
    tags: Object.freeze(['culture', 'commonwealth_copperanvil', 'furnishing', 'lighting', 'geothermal_brazier']),
});

const VS = 0.016;
const GRID_W = 55;
const GRID_H = 110;
const GRID_D = 55;

// Exact occupied footprint envelope: X = 4..50 (0.752m), Z = 4..50 (0.752m)
const ENV_X0 = 4;
const ENV_X1 = 50;
const ENV_Z0 = 4;
const ENV_Z1 = 50;
const CX = 27;
const CZ = 27;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 27.5 -> wx(27) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 27.5 -> wz(27) === 0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const WHEEL_NODE = 'brazier_damper_handwheel';
const VALVE_X = CX + 15;
const VALVE_Y = 42;

const PALETTE = Object.freeze({
    basaltDeep: 0x24262b,
    basaltMid: 0x373a42,
    basaltLight: 0x505561,
    basaltJoint: 0x1a1c20,
    ironDark: 0x262930,
    ironMid: 0x404652,
    copperDark: 0x7d3f24,
    copperMid: 0xb35f36,
    copperBright: 0xd97d4c,
    brassDeep: 0x8f6b24,
    brassGold: 0xd9aa42,
    brassBright: 0xf0c965,
    slagCrust: 0x3b221e,
    emberRed: 0xff511c,
    emberOrange: 0xff9426,
    emberCore: 0xffe26e,
    runeGlow: 0xff7b29,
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
    shortName: 'geothermal_slag_brazier_lamp',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.38, y: 0, z: -0.38 }),
        max: Object.freeze({ x: 0.38, y: 1.73, z: 0.38 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'lighting',
    interactionType: 'stoke_geothermal_brazier_valve',
    wallAffinity: false,
    lightRadiusM: 7.5,
    interactionSockets: Object.freeze([
        makeSocket('sock_brazier_warm_front', '前侧烤火取暖位', [0, 0, 0.86], [0, wy(58), 0.42], [0, 0, 0.98]),
        makeSocket('sock_brazier_damper_wheel', '右侧风门调节手轮', [0.78, 0, 0], [wx(VALVE_X), wy(VALVE_Y), 0], [0.92, 0, 0], WHEEL_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WHEEL_NODE,
        mode: 'actuator',
        travel: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        rangeRad: 1.5708,
        speed: 1.2,
        pivot: Object.freeze([wx(VALVE_X), wy(VALVE_Y), 0]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_geothermal_brazier',
            kind: 'station',
            domain: 'lighting',
            socket: 'sock_brazier_warm_front',
            at: Object.freeze([0, wy(70), 0]),
        }),
        Object.freeze({
            id: 'control_brazier_damper_wheel',
            kind: 'control',
            socket: 'sock_brazier_damper_wheel',
            node: WHEEL_NODE,
            at: Object.freeze([wx(VALVE_X), wy(VALVE_Y), 0]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function resolveCanonicalMat(surface, mat) {
    if (mat && mat !== 'default') return mat;
    if (surface === 'metal') return 'forged_metal';
    if (surface === 'ashlar' || surface === 'tile' || surface === 'stone' || surface === 'iron' || surface === 'brass' || surface === 'timber') {
        return surface;
    }
    return 'stone';
}

function setPainted(g, x, y, z, surface, baseHex, mat = null) {
    if (x < 0 || y < 0 || z < 0 || x >= g.dimX || y >= g.dimY || z >= g.dimZ) return;
    g.set(x, y, z, paint(surface, baseHex)(x, y, z), resolveCanonicalMat(surface, mat));
}

function fillPaintedBox(g, x0, y0, z0, x1, y1, z1, surface, baseHex, mat = null) {
    const painter = paint(surface, baseHex);
    const resolvedMat = resolveCanonicalMat(surface, mat);
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                g.set(x, y, z, painter(x, y, z), resolvedMat);
            }
        }
    }
}

function inOctagon(dx, dz, rad, cut) {
    const adx = Math.abs(dx);
    const adz = Math.abs(dz);
    return adx <= rad && adz <= rad && (adx + adz) <= cut;
}

function buildBasaltDwarvenRuneBase(g, isLod1) {
    // 1. Heavy lower octagonal black-basalt plinth (y = 0..6, R = 23, cut = 32 -> X/Z = 4..50)
    for (let y = 0; y <= 6; y++) {
        const rad = y >= 5 ? 21 : 23;
        const cut = y >= 5 ? 29 : 32;
        for (let dz = -rad; dz <= rad; dz++) {
            for (let dx = -rad; dx <= rad; dx++) {
                if (!inOctagon(dx, dz, rad, cut)) continue;
                const isRim = Math.abs(dx) === rad || Math.abs(dz) === rad || (Math.abs(dx) + Math.abs(dz)) >= cut - 1;
                const isJoint = !isLod1 && (y === 3 || (Math.abs(dx) % 7 === 0 && y === 6));
                const hex = isJoint ? PALETTE.basaltJoint : (isRim && y >= 5 ? PALETTE.basaltLight : (y % 2 === 0 ? PALETTE.basaltDeep : PALETTE.basaltMid));
                setPainted(g, CX + dx, y, CZ + dz, 'ashlar', hex, 'ashlar');
            }
        }
    }

    // 4 forged-bronze diagonal anchor claws bolting the plinth corners (y = 1..8)
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        fillPaintedBox(g, CX + sx * 14, 1, CZ + sz * 14, CX + sx * 17, 7, CZ + sz * 17, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillPaintedBox(g, CX + sx * 13, 7, CZ + sz * 13, CX + sx * 15, 9, CZ + sz * 15, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 2. Middle octagonal basalt rune drum (y = 7..20, R = 16, cut = 22)
    for (let y = 7; y <= 20; y++) {
        for (let dz = -16; dz <= 16; dz++) {
            for (let dx = -16; dx <= 16; dx++) {
                if (!inOctagon(dx, dz, 16, 22)) continue;
                const isCornerTrim = Math.abs(dx) + Math.abs(dz) >= 21 && (y === 8 || y === 19);
                const hex = isCornerTrim ? PALETTE.basaltLight : (y % 4 === 0 ? PALETTE.basaltDeep : PALETTE.basaltMid);
                setPainted(g, CX + dx, y, CZ + dz, 'ashlar', hex, 'ashlar');
            }
        }
    }

    // 4 cardinal glowing dwarven rune plaques inset on front/back/left/right faces (emissive_rune >= 2x2x2 each)
    for (const [rx, rz, isXFace] of [
        [CX, CZ + 15, false],
        [CX, CZ - 15, false],
        [CX + 15, CZ, true],
        [CX - 15, CZ, true],
    ]) {
        if (!isXFace) {
            // Brass frame around rune recess
            fillPaintedBox(g, rx - 5, 10, rz, rx + 5, 17, rz + (rz > CZ ? 1 : -1), 'metal', PALETTE.brassDeep, 'forged_metal');
            // Glowing dwarven rune core (6x4x2 >= 2x2x2)
            fillPaintedBox(g, rx - 3, 12, rz, rx + 3, 15, rz + (rz > CZ ? 1 : -1), 'tile', PALETTE.runeGlow, 'emissive_rune');
        } else {
            fillPaintedBox(g, rx, 10, rz - 5, rx + (rx > CX ? 1 : -1), 17, rz + 5, 'metal', PALETTE.brassDeep, 'forged_metal');
            fillPaintedBox(g, rx, 12, rz - 3, rx + (rx > CX ? 1 : -1), 15, rz + 3, 'tile', PALETTE.runeGlow, 'emissive_rune');
        }
    }

    // 3. Upper molded basalt & riveted brass transition collar (y = 21..25)
    for (let y = 21; y <= 25; y++) {
        const rad = y <= 22 ? 15 : 13;
        const cut = y <= 22 ? 21 : 18;
        const isBrass = y === 23 || y === 25;
        for (let dz = -rad; dz <= rad; dz++) {
            for (let dx = -rad; dx <= rad; dx++) {
                if (!inOctagon(dx, dz, rad, cut)) continue;
                setPainted(
                    g,
                    CX + dx,
                    y,
                    CZ + dz,
                    isBrass ? 'metal' : 'ashlar',
                    isBrass ? PALETTE.brassGold : PALETTE.basaltLight,
                    isBrass ? 'forged_metal' : 'ashlar',
                );
            }
        }
    }
}

function buildRivetedCopperPillarAndPipes(g) {
    // Central riveted red-copper thermal core column (y = 26..56, R = 8.5)
    for (let y = 26; y <= 56; y++) {
        const isSeam = y === 34 || y === 46;
        for (let dz = -9; dz <= 9; dz++) {
            for (let dx = -9; dx <= 9; dx++) {
                if (Math.hypot(dx, dz) <= 8.5) {
                    const hex = isSeam ? PALETTE.copperDark : ((Math.abs(dx) + Math.abs(dz)) % 3 === 0 ? PALETTE.copperBright : PALETTE.copperMid);
                    setPainted(g, CX + dx, y, CZ + dz, 'metal', hex, 'forged_metal');
                }
            }
        }
    }

    // 4 external diagonal red-copper geothermal conduit pipes (y = 23..58)
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const px = CX + sx * 8;
        const pz = CZ + sz * 8;
        for (let y = 23; y <= 58; y++) {
            for (let dz = -2; dz <= 2; dz++) {
                for (let dx = -2; dx <= 2; dx++) {
                    if (Math.hypot(dx, dz) <= 2.4) {
                        const hex = (y % 6 === 0) ? PALETTE.brassGold : PALETTE.copperMid;
                        setPainted(g, px + dx, y, pz + dz, 'metal', hex, 'forged_metal');
                    }
                }
            }
        }
    }

    // 3 heavy bolted brass clamp-collar flanges binding pillar & pipes (y = 30..31, 41..42, 52..53)
    for (const fy of [30, 41, 52]) {
        for (let dz = -12; dz <= 12; dz++) {
            for (let dx = -12; dx <= 12; dx++) {
                if (!inOctagon(dx, dz, 12, 17)) continue;
                const d = Math.hypot(dx, dz);
                if (d >= 8.0) {
                    const isRivet = d >= 11.2 && ((dx + dz) % 3 === 0);
                    const hex = isRivet ? PALETTE.brassBright : PALETTE.brassDeep;
                    setPainted(g, CX + dx, fy, CZ + dz, 'metal', hex, 'forged_metal');
                    setPainted(g, CX + dx, fy + 1, CZ + dz, 'metal', PALETTE.brassGold, 'forged_metal');
                }
            }
        }
    }

    // Right-side machined brass damper valve boss & stem projecting to VALVE_X = CX + 15 at y = 42
    fillPaintedBox(g, CX + 8, VALVE_Y - 3, CZ - 3, CX + 12, VALVE_Y + 3, CZ + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, CX + 12, VALVE_Y - 1, CZ - 1, VALVE_X, VALVE_Y + 1, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
}

function buildBrassGrilleBrazierAndSlagCore(g) {
    // 1. Flared octagonal cast-iron & brass lower ash-pan bowl (y = 56..62)
    for (let y = 56; y <= 62; y++) {
        const t = (y - 56) / 6;
        const rad = Math.round(11 + t * 6.5);
        const cut = Math.round(rad * 1.41);
        for (let dz = -rad; dz <= rad; dz++) {
            for (let dx = -rad; dx <= rad; dx++) {
                if (!inOctagon(dx, dz, rad, cut)) continue;
                const isRim = y === 62 && (Math.abs(dx) >= rad - 1 || Math.abs(dz) >= rad - 1);
                const hex = isRim ? PALETTE.brassGold : (y % 2 === 0 ? PALETTE.ironDark : PALETTE.ironMid);
                setPainted(g, CX + dx, y, CZ + dz, 'metal', hex, 'forged_metal');
            }
        }
    }

    // Dark basalt cinder bed floor inside bowl (y = 61..62)
    for (let dz = -11; dz <= 11; dz++) {
        for (let dx = -11; dx <= 11; dx++) {
            if (Math.hypot(dx, dz) <= 11.2) {
                setPainted(g, CX + dx, 62, CZ + dz, 'ashlar', PALETTE.slagCrust, 'stone');
            }
        }
    }

    // 2. Incandescent Geothermal Slag Ore Mound (emissive_glow, >> 4x4x4, visible 360 degrees!)
    for (let dz = -10; dz <= 10; dz++) {
        for (let dx = -10; dx <= 10; dx++) {
            const r = Math.hypot(dx, dz);
            if (r > 10.2) continue;
            const jag = ((dx * 7 + dz * 11 + 100) % 5) * 0.85;
            const peakH = Math.round(79 - r * 1.35 + jag);
            for (let y = 63; y <= peakH; y++) {
                // Dark slag crust flakes only near very bottom outer rim; vivid glowing magma core everywhere else
                const isCrust = y <= 65 && r >= 8.2 && ((dx + dz + y) % 3 === 0);
                if (isCrust) {
                    setPainted(g, CX + dx, y, CZ + dz, 'ashlar', PALETTE.slagCrust, 'stone');
                } else {
                    const glowHex = (y >= 73 && r <= 5.5)
                        ? PALETTE.emberCore
                        : ((y + dx + dz) % 3 === 0 ? PALETTE.emberRed : PALETTE.emberOrange);
                    setPainted(g, CX + dx, y, CZ + dz, 'tile', glowHex, 'emissive_glow');
                }
            }
        }
    }

    // 3. Open-work Octagonal Brass Grille Cage (y = 62..84) with wide open sightlines
    // 8 evenly spaced vertical brass grille ribs at R = 15.5 (angles 22.5, 67.5, ... so cardinal faces stay wide open!)
    for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + Math.PI / 8;
        const bx = Math.round(CX + Math.cos(ang) * 15.5);
        const bz = Math.round(CZ + Math.sin(ang) * 15.5);
        const isMainStrut = i % 2 === 0;
        fillPaintedBox(
            g,
            bx - (isMainStrut ? 1 : 0),
            62,
            bz - (isMainStrut ? 1 : 0),
            bx + 1,
            85,
            bz + 1,
            'metal',
            isMainStrut ? PALETTE.brassGold : PALETTE.brassDeep,
            'forged_metal',
        );
    }

    // Horizontal brass upper & mid grille rings tying the 8 vertical bars together (y = 73, y = 83..84)
    for (const ry of [73, 83, 84]) {
        for (let dz = -17; dz <= 17; dz++) {
            for (let dx = -17; dx <= 17; dx++) {
                const r = Math.hypot(dx, dz);
                if (r >= 14.3 && r <= 16.5) {
                    setPainted(g, CX + dx, ry, CZ + dz, 'metal', ry === 84 ? PALETTE.brassBright : PALETTE.brassGold, 'forged_metal');
                }
            }
        }
    }
}

function buildUmbrellaCopperHood(g) {
    // 1. Wide stepped octagonal hammered red-copper umbrella heat-reflector canopy (y = 85..96)
    for (let y = 85; y <= 96; y++) {
        const t = (y - 85) / 11;
        const rad = Math.round(22 - t * 14);
        const cut = Math.round(rad * 1.41);
        for (let dz = -rad; dz <= rad; dz++) {
            for (let dx = -rad; dx <= rad; dx++) {
                if (!inOctagon(dx, dz, rad, cut)) continue;
                const d = Math.hypot(dx, dz);
                // Hollow underside of umbrella canopy so glowing heat reflects cleanly
                if (y <= 88 && d < rad - 3.2) continue;
                const isEaveRim = y === 85 && d >= rad - 1.8;
                // 8 raised radial brass cooling ribs along the canopy slope
                const ang = Math.atan2(dz, dx);
                const ribDist = Math.abs(Math.sin(ang * 4));
                const isRib = ribDist < 0.14 && d >= 5;
                const hex = isEaveRim
                    ? PALETTE.brassGold
                    : (isRib ? PALETTE.brassGold : (y % 2 === 0 ? PALETTE.copperMid : PALETTE.copperDark));
                setPainted(g, CX + dx, y, CZ + dz, 'metal', hex, 'forged_metal');
            }
        }
    }

    // 2. Vented cylindrical brass & copper chimney-flue crown (y = 97..103)
    for (let y = 97; y <= 103; y++) {
        for (let dz = -6; dz <= 6; dz++) {
            for (let dx = -6; dx <= 6; dx++) {
                const d = Math.hypot(dx, dz);
                if (d > 6.2) continue;
                // Louvered exhaust vents on sides at y = 99..101
                const isVent = y >= 99 && y <= 101 && d >= 4.0 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
                if (isVent) continue;
                const hex = (y === 97 || y === 103) ? PALETTE.brassGold : PALETTE.copperDark;
                setPainted(g, CX + dx, y, CZ + dz, 'metal', hex, 'forged_metal');
            }
        }
    }

    // 3. Pointed dwarven octagonal brass finial spire (y = 104..107)
    fillPaintedBox(g, CX - 3, 104, CZ - 3, CX + 3, 104, CZ + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillPaintedBox(g, CX - 2, 105, CZ - 2, CX + 2, 105, CZ + 2, 'metal', PALETTE.brassGold, 'forged_metal');
    fillPaintedBox(g, CX - 1, 106, CZ - 1, CX + 1, 106, CZ + 1, 'metal', PALETTE.brassBright, 'forged_metal');
    setPainted(g, CX, 107, CZ, 'metal', PALETTE.brassBright, 'forged_metal');
}

function buildDamperHandwheelGrid() {
    // 4-spoke red-copper & brass valve handwheel centered in 5x17x17 (rotation axis = X)
    const sg = new VoxelCraftGrid(5, 17, 17, { voxelSizeMeters: VS });
    const cy = 8;
    const cz = 8;

    for (let y = 0; y < 17; y++) {
        for (let z = 0; z < 17; z++) {
            const dy = y - cy;
            const dz = z - cz;
            const r = Math.hypot(dy, dz);

            // Outer knurled brass wheel rim (r = 5.6..7.8)
            if (r >= 5.6 && r <= 7.8) {
                for (let x = 1; x <= 3; x++) {
                    const hex = x === 2 ? PALETTE.brassGold : PALETTE.copperMid;
                    setPainted(sg, x, y, z, 'metal', hex, 'forged_metal');
                }
            }
            // Central valve hub (r <= 2.4)
            if (r <= 2.4) {
                for (let x = 0; x <= 4; x++) {
                    setPainted(sg, x, y, z, 'metal', x === 4 ? PALETTE.brassBright : PALETTE.brassDeep, 'forged_metal');
                }
            }
            // 4 radial spokes connecting hub to rim
            if (r > 2.0 && r < 6.0 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1)) {
                setPainted(sg, 2, y, z, 'metal', PALETTE.copperBright, 'forged_metal');
            }
        }
    }

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.38,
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
        position: { x: px, y: py, z: pz },
        pivot: Object.freeze([px, py, pz]),
        rotation: { x: 0, y: 0, z: 0 },
        quaternion: { x: 0, y: 0, z: 0, w: 1 },
        scale: { x: 1, y: 1, z: 1 },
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

    buildBasaltDwarvenRuneBase(g, isLod1);
    buildRivetedCopperPillarAndPipes(g);
    buildBrassGrilleBrazierAndSlagCore(g);
    buildUmbrellaCopperHood(g);

    const wheelGrid = buildDamperHandwheelGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(wheelGrid, WHEEL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.48,
        metalness: 0.68,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Pivot-centered damper handwheel on right-side valve stem (ZERO double offset)
    attachKineticChild(
        handle,
        WHEEL_NODE,
        wheelGrid,
        [wx(VALVE_X), wy(VALVE_Y), 0],
        +(8.5 * VS).toFixed(5),
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
